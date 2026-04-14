"""
Train a Random Forest classifier on the UCI Student Dropout and Academic Success dataset.
Run: python -m backend.ml.train_model  (from project root)
     or: python train_model.py          (from backend/ml/)
"""

import json
import os
import sys

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
THIS_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(THIS_DIR, "dataset.csv")
MODEL_PATH = os.path.join(THIS_DIR, "model.joblib")
FEATURE_NAMES_PATH = os.path.join(THIS_DIR, "feature_names.json")

# ---------------------------------------------------------------------------
# Target encoding
# ---------------------------------------------------------------------------
TARGET_MAP = {"Graduate": 0, "Enrolled": 1, "Dropout": 2}
TARGET_INV = {v: k for k, v in TARGET_MAP.items()}


def load_data(csv_path: str) -> pd.DataFrame:
    """Load the UCI dataset. Tries semicolon separator first (official format)."""
    try:
        df = pd.read_csv(csv_path, sep=";")
        if df.shape[1] < 5:
            df = pd.read_csv(csv_path, sep=",")
    except Exception:
        df = pd.read_csv(csv_path)
    print(f"Loaded dataset: {df.shape[0]} rows, {df.shape[1]} columns")
    return df


def preprocess(df: pd.DataFrame):
    """Clean, encode target, split features/target."""
    df = df.dropna()
    print(f"After dropping NaN rows: {df.shape[0]} rows")

    # Detect target column (case-insensitive)
    target_col = None
    for col in df.columns:
        if col.strip().lower() == "target":
            target_col = col
            break
    if target_col is None:
        raise ValueError("No 'Target' column found in dataset.")

    # Encode target
    df[target_col] = df[target_col].map(TARGET_MAP)
    if df[target_col].isna().any():
        raise ValueError(
            "Unknown values in Target column after mapping. "
            "Expected: Graduate, Enrolled, Dropout"
        )

    X = df.drop(columns=[target_col])
    y = df[target_col].astype(int)

    # Normalise column names: strip whitespace
    X.columns = [c.strip() for c in X.columns]
    return X, y


def train(X_train, y_train) -> Pipeline:
    """Build and train scaler + Random Forest pipeline."""
    numeric_cols = X_train.select_dtypes(include=[np.number]).columns.tolist()

    scaler = StandardScaler()
    X_train_scaled = X_train.copy()
    X_train_scaled[numeric_cols] = scaler.fit_transform(X_train[numeric_cols])

    clf = RandomForestClassifier(
        n_estimators=200,
        max_depth=None,
        min_samples_split=2,
        random_state=42,
        class_weight="balanced",
    )
    clf.fit(X_train_scaled, y_train)

    # Wrap into a pipeline for atomic serialisation
    # We store numeric_cols inside the pipeline via a custom object
    pipeline = {
        "scaler": scaler,
        "model": clf,
        "numeric_cols": numeric_cols,
    }
    return pipeline


def evaluate(pipeline, X_test, y_test):
    """Print comprehensive metrics."""
    numeric_cols = pipeline["numeric_cols"]
    scaler = pipeline["scaler"]
    clf = pipeline["model"]

    X_test_scaled = X_test.copy()
    X_test_scaled[numeric_cols] = scaler.transform(X_test[numeric_cols])

    y_pred = clf.predict(X_test_scaled)
    y_proba = clf.predict_proba(X_test_scaled)

    class_names = ["Graduate", "Enrolled", "Dropout"]

    print("\n" + "=" * 60)
    print("MODEL EVALUATION")
    print("=" * 60)
    print(f"Accuracy : {accuracy_score(y_test, y_pred):.4f}")
    print(f"Precision: {precision_score(y_test, y_pred, average='weighted', zero_division=0):.4f}")
    print(f"Recall   : {recall_score(y_test, y_pred, average='weighted', zero_division=0):.4f}")
    print(f"F1 Score : {f1_score(y_test, y_pred, average='weighted', zero_division=0):.4f}")

    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=class_names, zero_division=0))

    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))

    try:
        roc_auc = roc_auc_score(
            y_test, y_proba, multi_class="ovr", average="weighted"
        )
        print(f"\nROC AUC Score (weighted, OvR): {roc_auc:.4f}")
    except Exception as exc:
        print(f"ROC AUC could not be computed: {exc}")

    # Feature importances
    importances = clf.feature_importances_
    feature_names = list(X_test.columns)
    importance_pairs = sorted(
        zip(feature_names, importances), key=lambda x: x[1], reverse=True
    )
    print("\nTop 15 Feature Importances:")
    for rank, (feat, imp) in enumerate(importance_pairs[:15], 1):
        print(f"  {rank:2d}. {feat:<50s} {imp:.4f}")


def save_artifacts(pipeline, feature_names: list):
    """Persist model pipeline and feature names."""
    joblib.dump(pipeline, MODEL_PATH)
    print(f"\nModel saved to: {MODEL_PATH}")

    with open(FEATURE_NAMES_PATH, "w") as f:
        json.dump(feature_names, f, indent=2)
    print(f"Feature names saved to: {FEATURE_NAMES_PATH}")
    print("\nTraining complete.")


def main():
    if not os.path.exists(CSV_PATH):
        print(
            f"ERROR: Dataset not found at {CSV_PATH}\n"
            "Download from https://archive.ics.uci.edu/dataset/697/"
            "predict+students+dropout+and+academic+success\n"
            "and place the CSV as backend/ml/dataset.csv"
        )
        sys.exit(1)

    df = load_data(CSV_PATH)
    X, y = preprocess(df)

    feature_names = list(X.columns)
    print(f"Features ({len(feature_names)}): {feature_names[:5]} ... (truncated)")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"Train: {X_train.shape[0]}  Test: {X_test.shape[0]}")

    pipeline = train(X_train, y_train)
    evaluate(pipeline, X_test, y_test)
    save_artifacts(pipeline, feature_names)


if __name__ == "__main__":
    main()
