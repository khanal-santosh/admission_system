"""
Benchmark comparison: Logistic Regression vs Decision Tree vs Random Forest
Dataset: UCI Student Dropout and Academic Success
"""

import warnings
warnings.filterwarnings("ignore")

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score,
    f1_score, roc_auc_score, classification_report
)
from sklearn.preprocessing import label_binarize

# ─── Paths ────────────────────────────────────────────────────────────────────
DATASET_PATH = r"e:\dessertation\admission_system\backend\ml\dataset.csv"
OUTPUT_PATH  = r"e:\dessertation\admission_system\backend\ml\benchmark_results.txt"

# ─── 1. Load dataset ──────────────────────────────────────────────────────────
print("=" * 70)
print("LOADING DATASET")
print("=" * 70)
df = pd.read_csv(DATASET_PATH, sep=";")
print(f"  Shape            : {df.shape}")
print(f"  Target counts    : {df['Target'].value_counts().to_dict()}")

# ─── 2. Encode target ─────────────────────────────────────────────────────────
label_map = {"Graduate": 0, "Enrolled": 1, "Dropout": 2}
df["Target"] = df["Target"].map(label_map)

X = df.drop(columns=["Target"]).values
y = df["Target"].values

CLASS_NAMES = ["Graduate", "Enrolled", "Dropout"]
N_CLASSES   = 3

# ─── 3. Train/test split (stratified, 80/20) ──────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)
print(f"\n  Train size : {X_train.shape[0]}")
print(f"  Test  size : {X_test.shape[0]}")

# ─── 4. StandardScaler (fit on train only) ────────────────────────────────────
scaler  = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test  = scaler.transform(X_test)

# ─── 5. Define classifiers ────────────────────────────────────────────────────
models = {
    "Logistic Regression": LogisticRegression(
        max_iter=1000, class_weight="balanced", random_state=42
    ),
    "Decision Tree": DecisionTreeClassifier(
        class_weight="balanced", random_state=42
    ),
    "Random Forest": RandomForestClassifier(
        n_estimators=200, class_weight="balanced",
        random_state=42, n_jobs=-1
    ),
}

# ─── Helper: compute all metrics ──────────────────────────────────────────────
def evaluate(model, X_tr, y_tr, X_te, y_te):
    model.fit(X_tr, y_tr)
    y_pred  = model.predict(X_te)
    y_proba = model.predict_proba(X_te)

    # One-vs-rest binarisation for ROC AUC
    y_bin = label_binarize(y_te, classes=[0, 1, 2])

    acc       = accuracy_score(y_te, y_pred)
    prec_w    = precision_score(y_te, y_pred, average="weighted", zero_division=0)
    rec_w     = recall_score(y_te, y_pred,    average="weighted", zero_division=0)
    f1_w      = f1_score(y_te, y_pred,        average="weighted", zero_division=0)
    roc_auc   = roc_auc_score(y_bin, y_proba, multi_class="ovr", average="weighted")

    per_class_rec = recall_score(y_te, y_pred, average=None, zero_division=0)

    return {
        "accuracy":      acc,
        "precision_w":   prec_w,
        "recall_w":      rec_w,
        "f1_w":          f1_w,
        "roc_auc_w":     roc_auc,
        "recall_graduate": per_class_rec[0],
        "recall_enrolled": per_class_rec[1],
        "recall_dropout":  per_class_rec[2],
        "y_pred":          y_pred,
    }

# ─── Helper: cross-validation ────────────────────────────────────────────────
def cross_val(model, X_tr, y_tr):
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    scores = cross_val_score(
        model, X_tr, y_tr,
        cv=cv, scoring="f1_weighted", n_jobs=-1
    )
    return scores.mean(), scores.std()

# ─── 6-9. Train, evaluate, cross-validate ─────────────────────────────────────
print("\n" + "=" * 70)
print("TRAINING AND EVALUATING MODELS")
print("=" * 70)

results  = {}
cv_stats = {}

for name, model in models.items():
    print(f"\n  >> {name} ...")
    results[name]  = evaluate(model, X_train, y_train, X_test, y_test)
    cv_mean, cv_std = cross_val(model, X_train, y_train)
    cv_stats[name] = (cv_mean, cv_std)
    print(f"    Accuracy : {results[name]['accuracy']:.4f}  |  "
          f"F1 (weighted) : {results[name]['f1_w']:.4f}  |  "
          f"CV F1 : {cv_mean:.4f} ± {cv_std:.4f}")

# ─── 8. Build output text ─────────────────────────────────────────────────────
sep    = "=" * 70
thin   = "-" * 70
header = f"\n{'METRIC':<35} {'LR':>10} {'DT':>10} {'RF':>10}"
divider = "-" * 65

def row(label, key, fmt=".4f"):
    vals = [results[m][key] for m in models]
    return f"{label:<35} {vals[0]:>10{fmt}} {vals[1]:>10{fmt}} {vals[2]:>10{fmt}}"

output_lines = [
    sep,
    "STUDENT DROPOUT PREDICTION — CLASSIFIER BENCHMARK REPORT",
    sep,
    "",
    "Dataset : UCI Student Dropout and Academic Success (4424 samples)",
    "Split   : 80% train / 20% test  |  random_state=42  |  stratified",
    "Scaler  : StandardScaler (fit on train only)",
    "",
    sep,
    "OVERALL TEST-SET METRICS",
    sep,
    header,
    divider,
    row("Accuracy",                 "accuracy"),
    row("Weighted Precision",        "precision_w"),
    row("Weighted Recall",           "recall_w"),
    row("Weighted F1 Score",         "f1_w"),
    row("ROC AUC (OvR, weighted)",   "roc_auc_w"),
    divider,
    "",
    sep,
    "PER-CLASS RECALL (TEST SET)",
    sep,
    header,
    divider,
    row("Recall — Graduate (class 0)", "recall_graduate"),
    row("Recall — Enrolled (class 1)", "recall_enrolled"),
    row("Recall — Dropout  (class 2)", "recall_dropout"),
    divider,
    "",
    sep,
    "5-FOLD STRATIFIED CROSS-VALIDATION (weighted F1, training data only)",
    sep,
]

cv_header = f"\n{'MODEL':<35} {'Mean F1':>10} {'Std Dev':>10}"
output_lines += [cv_header, divider]
for name in models:
    mean, std = cv_stats[name]
    short = {"Logistic Regression": "LR", "Decision Tree": "DT", "Random Forest": "RF"}
    output_lines.append(
        f"{name:<35} {mean:>10.4f} {std:>10.4f}"
    )
output_lines.append(divider)

# ─── Full classification reports ──────────────────────────────────────────────
output_lines += [
    "",
    sep,
    "FULL CLASSIFICATION REPORTS (per-class precision, recall, F1)",
    sep,
]
for name, model in models.items():
    y_pred = results[name]["y_pred"]
    report = classification_report(
        y_test, y_pred,
        target_names=CLASS_NAMES,
        zero_division=0
    )
    output_lines += [f"\n{name}", thin, report]

output_lines += [sep, "END OF REPORT", sep]

full_text = "\n".join(output_lines)

# ─── Print to terminal ────────────────────────────────────────────────────────
print("\n\n")
print(full_text)

# ─── 10. Save to file ─────────────────────────────────────────────────────────
with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
    f.write(full_text)

print(f"\n\nResults saved to: {OUTPUT_PATH}")
