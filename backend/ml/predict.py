"""
Prediction module — loaded once at startup.
Usage:
    from backend.ml.predict import predict_application
    result = predict_application({"age_at_enrollment": 20, ...})
"""

import json
import os
from typing import Any

import joblib
import numpy as np
import pandas as pd

THIS_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(THIS_DIR, "model.joblib")
FEATURE_NAMES_PATH = os.path.join(THIS_DIR, "feature_names.json")

# ---------------------------------------------------------------------------
# Load artefacts once at import time
# ---------------------------------------------------------------------------
_pipeline = None
_feature_names: list[str] = []
_feature_importances: dict[str, float] = {}

TARGET_LABELS = ["Graduate", "Enrolled", "Dropout"]


def _load():
    global _pipeline, _feature_names, _feature_importances

    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"Model not found at {MODEL_PATH}. "
            "Run backend/ml/train_model.py first."
        )
    if not os.path.exists(FEATURE_NAMES_PATH):
        raise FileNotFoundError(
            f"Feature names not found at {FEATURE_NAMES_PATH}. "
            "Run backend/ml/train_model.py first."
        )

    _pipeline = joblib.load(MODEL_PATH)

    with open(FEATURE_NAMES_PATH) as f:
        _feature_names = json.load(f)

    clf = _pipeline["model"]
    _feature_importances = {
        name: float(imp)
        for name, imp in zip(_feature_names, clf.feature_importances_)
    }


try:
    _load()
    _MODEL_READY = True
except FileNotFoundError as _load_err:
    _MODEL_READY = False
    _LOAD_ERR_MSG = str(_load_err)


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def predict_application(data: dict[str, Any]) -> dict[str, Any]:
    """
    Predict outcome for a single application.

    Parameters
    ----------
    data : dict
        Feature values keyed by feature name.

    Returns
    -------
    dict with keys:
        predicted_class  : "Graduate" | "Enrolled" | "Dropout"
        probabilities    : {"Graduate": float, "Enrolled": float, "Dropout": float}
        risk_score       : int 0-100  (100 = best outcome)
        risk_label       : "High Potential" | "Needs Review" | "High Risk"
        top_features     : list of {"feature": str, "importance": float}
    """
    if not _MODEL_READY:
        raise RuntimeError(f"ML model not loaded: {_LOAD_ERR_MSG}")

    scaler = _pipeline["scaler"]
    clf = _pipeline["model"]
    numeric_cols = _pipeline["numeric_cols"]

    # Build a single-row DataFrame aligned to training feature order
    row = {feat: data.get(feat, 0) for feat in _feature_names}
    df = pd.DataFrame([row])

    # Scale numeric columns
    cols_to_scale = [c for c in numeric_cols if c in df.columns]
    df[cols_to_scale] = scaler.transform(df[cols_to_scale])

    proba = clf.predict_proba(df)[0]  # shape (3,)
    pred_idx = int(np.argmax(proba))
    predicted_class = TARGET_LABELS[pred_idx]

    prob_graduate = float(proba[0])
    prob_enrolled = float(proba[1])
    prob_dropout = float(proba[2])

    # Risk score: 0 = certain dropout, 100 = certain graduate
    # Formula: weighted sum giving graduate=100, enrolled=50, dropout=0
    risk_score = int(round(prob_graduate * 100 + prob_enrolled * 50))
    risk_score = max(0, min(100, risk_score))

    if predicted_class == "Graduate":
        risk_label = "High Potential"
    elif predicted_class == "Enrolled":
        risk_label = "Needs Review"
    else:
        risk_label = "High Risk"

    # Top 10 features by importance
    top_features = sorted(
        [{"feature": k, "importance": round(v, 6)} for k, v in _feature_importances.items()],
        key=lambda x: x["importance"],
        reverse=True,
    )[:10]

    return {
        "predicted_class": predicted_class,
        "probabilities": {
            "Graduate": round(prob_graduate, 4),
            "Enrolled": round(prob_enrolled, 4),
            "Dropout": round(prob_dropout, 4),
        },
        "risk_score": risk_score,
        "risk_label": risk_label,
        "top_features": top_features,
    }


def is_model_ready() -> bool:
    return _MODEL_READY


def reload_model():
    """Re-load model from disk (e.g. after retraining)."""
    _load()
