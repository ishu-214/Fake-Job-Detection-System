"""
EMSCAD Machine Learning Training & Evaluation Pipeline
Implements the complete 15-step ML workflow:
  1. Dataset download/load (EMSCAD)
  2. Inspection & missing-value handling
  3. Duplicate removal
  4. NLP text cleaning & feature engineering
  5. Stratified train-test split BEFORE fitting TF-IDF (zero data leakage)
  6. TF-IDF Vectorization (unigrams + bigrams, sublinear TF)
  7. Model training & hyperparameter tuning across 4 algorithms:
     - Logistic Regression (balanced)
     - Multinomial Naive Bayes (tuned alpha)
     - Random Forest (balanced)
     - Support Vector Machine (Calibrated LinearSVC, balanced)
  8. Evaluation with Accuracy, Precision, Recall, F1 (fraudulent & macro), ROC-AUC, Confusion Matrix
  9. Best model selection based on F1-score (fraudulent class) & ROC-AUC
  10. Serialization (joblib) + JSON evaluation report + Matplotlib charts
"""

import json
import os
import time
import joblib
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import LinearSVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    roc_curve,
)

from download_dataset import download_dataset
from nlp_utils import build_combined_text

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")
REPORTS_DIR = os.path.join(BASE_DIR, "reports")


def load_and_clean_data(csv_path: str) -> tuple[pd.DataFrame, dict]:
    df = pd.read_csv(csv_path)
    raw_rows = len(df)
    raw_cols = df.shape[1]

    # Drop exact duplicate rows (excluding job_id if present)
    dedup_cols = [c for c in df.columns if c != "job_id"]
    duplicates_removed = int(df.duplicated(subset=dedup_cols).sum())
    df = df.drop_duplicates(subset=dedup_cols).reset_index(drop=True)

    # Missing value handling: fill text columns with empty string, binary flags with 0
    text_cols = [
        "title", "location", "department", "salary_range", "company_profile",
        "description", "requirements", "benefits", "employment_type",
        "required_experience", "required_education", "industry", "function"
    ]
    for col in text_cols:
        if col in df.columns:
            df[col] = df[col].fillna("")

    for col in ["telecommuting", "has_company_logo", "has_questions"]:
        if col in df.columns:
            df[col] = df[col].fillna(0).astype(int)

    df["fraudulent"] = df["fraudulent"].astype(int)

    # Build unified cleaned text representation
    df["combined_text"] = [build_combined_text(row) for row in df.to_dict(orient="records")]
    df = df[df["combined_text"].str.len() > 0].reset_index(drop=True)

    class_counts = df["fraudulent"].value_counts().to_dict()
    stats = {
        "dataset_name": "Employment Scam Aegean Dataset (EMSCAD)",
        "raw_rows": raw_rows,
        "raw_columns": raw_cols,
        "duplicates_removed": duplicates_removed,
        "cleaned_rows": len(df),
        "real_count": int(class_counts.get(0, 0)),
        "fake_count": int(class_counts.get(1, 0)),
        "fake_percentage": round((class_counts.get(1, 0) / len(df)) * 100, 2),
    }
    return df, stats


def generate_eda_charts(df: pd.DataFrame, stats: dict) -> None:
    os.makedirs(REPORTS_DIR, exist_ok=True)
    sns.set_theme(style="whitegrid")

    # 1. Class distribution chart
    fig, ax = plt.subplots(figsize=(6.5, 4.2))
    labels = ["Real Jobs (0)", "Fake Jobs (1)"]
    values = [stats["real_count"], stats["fake_count"]]
    colors = ["#0f766e", "#dc2626"]
    bars = ax.bar(labels, values, color=colors, width=0.5)
    ax.set_title("EMSCAD Class Distribution (After Deduplication)", fontsize=12, fontweight="bold")
    ax.set_ylabel("Number of Job Postings")
    for bar, val in zip(bars, values):
        pct = (val / stats["cleaned_rows"]) * 100
        ax.text(bar.get_x() + bar.get_width() / 2, val + 250, f"{val:,}\n({pct:.2f}%)",
                ha="center", va="bottom", fontsize=10, fontweight="bold")
    ax.set_ylim(0, max(values) * 1.18)
    plt.tight_layout()
    plt.savefig(os.path.join(REPORTS_DIR, "eda_class_distribution.png"), dpi=200)
    plt.close(fig)


def evaluate_model(name: str, model, X_test_vec, y_test) -> tuple[dict, np.ndarray, tuple]:
    y_pred = model.predict(X_test_vec)
    if hasattr(model, "predict_proba"):
        y_prob = model.predict_proba(X_test_vec)[:, 1]
    else:
        scores = model.decision_function(X_test_vec)
        y_prob = 1 / (1 + np.exp(-scores))

    cm = confusion_matrix(y_test, y_pred)
    tn, fp, fn, tp = cm.ravel()

    metrics = {
        "model": name,
        "accuracy": round(float(accuracy_score(y_test, y_pred)) * 100, 2),
        "precision_fake": round(float(precision_score(y_test, y_pred, pos_label=1, zero_division=0)) * 100, 2),
        "recall_fake": round(float(recall_score(y_test, y_pred, pos_label=1, zero_division=0)) * 100, 2),
        "f1_fake": round(float(f1_score(y_test, y_pred, pos_label=1, zero_division=0)) * 100, 2),
        "f1_macro": round(float(f1_score(y_test, y_pred, average="macro", zero_division=0)) * 100, 2),
        "roc_auc": round(float(roc_auc_score(y_test, y_prob)) * 100, 2),
        "confusion_matrix": {
            "tn": int(tn), "fp": int(fp),
            "fn": int(fn), "tp": int(tp),
        },
    }
    fpr, tpr, _ = roc_curve(y_test, y_prob)
    return metrics, cm, (fpr, tpr)


def generate_evaluation_charts(results: list[dict], roc_data: dict, best_cm: np.ndarray, best_name: str) -> None:
    os.makedirs(REPORTS_DIR, exist_ok=True)
    sns.set_theme(style="whitegrid")

    # 1. Model comparison bar chart (Accuracy, Precision, Recall, F1-Fake, ROC-AUC)
    df_res = pd.DataFrame(results)
    metrics_to_plot = ["accuracy", "precision_fake", "recall_fake", "f1_fake", "roc_auc"]
    metric_labels = ["Accuracy", "Precision (Fake)", "Recall (Fake)", "F1-Score (Fake)", "ROC-AUC"]

    x = np.arange(len(df_res))
    width = 0.15
    fig, ax = plt.subplots(figsize=(10, 5.2))
    palette = ["#1e3a8a", "#0284c7", "#0d9488", "#d97706", "#7c3aed"]
    for idx, (col, lbl, color) in enumerate(zip(metrics_to_plot, metric_labels, palette)):
        offset = (idx - 2) * width
        bars = ax.bar(x + offset, df_res[col], width, label=lbl, color=color)
        for b in bars:
            h = b.get_height()
            ax.text(b.get_x() + b.get_width() / 2, h + 0.6, f"{h:.1f}", ha="center", va="bottom", fontsize=7.5)

    ax.set_xticks(x)
    ax.set_xticklabels(df_res["model"], fontsize=10, fontweight="bold")
    ax.set_ylim(0, 112)
    ax.set_ylabel("Score (%)")
    ax.set_title("Model Performance Comparison on EMSCAD Test Set", fontsize=12, fontweight="bold")
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.10), ncol=5, frameon=False)
    plt.tight_layout()
    plt.savefig(os.path.join(REPORTS_DIR, "model_comparison.png"), dpi=200, bbox_inches="tight")
    plt.close(fig)

    # 2. ROC Curves
    fig, ax = plt.subplots(figsize=(6.8, 5.0))
    for r in results:
        mname = r["model"]
        fpr, tpr = roc_data[mname]
        ax.plot(fpr, tpr, lw=2, label=f"{mname} (AUC = {r['roc_auc']:.2f}%)")
    ax.plot([0, 1], [0, 1], "k--", lw=1, alpha=0.6, label="Random Baseline")
    ax.set_xlabel("False Positive Rate")
    ax.set_ylabel("True Positive Rate")
    ax.set_title("ROC Curves Across Evaluated Classifiers", fontsize=12, fontweight="bold")
    ax.legend(loc="lower right", fontsize=9)
    plt.tight_layout()
    plt.savefig(os.path.join(REPORTS_DIR, "roc_curves.png"), dpi=200)
    plt.close(fig)

    # 3. Best Model Confusion Matrix
    fig, ax = plt.subplots(figsize=(5.5, 4.5))
    sns.heatmap(
        best_cm,
        annot=True,
        fmt="d",
        cmap="Blues",
        xticklabels=["Predicted Real", "Predicted Fake"],
        yticklabels=["Actual Real", "Actual Fake"],
        ax=ax,
        annot_kws={"size": 12, "weight": "bold"},
    )
    ax.set_title(f"Confusion Matrix — {best_name}", fontsize=12, fontweight="bold")
    plt.tight_layout()
    plt.savefig(os.path.join(REPORTS_DIR, "best_confusion_matrix.png"), dpi=200)
    plt.close(fig)


def train_and_evaluate():
    start = time.time()
    os.makedirs(MODELS_DIR, exist_ok=True)
    os.makedirs(REPORTS_DIR, exist_ok=True)

    csv_path = download_dataset()
    df, dataset_stats = load_and_clean_data(csv_path)
    print(f"[INFO] Cleaned dataset: {dataset_stats}")
    generate_eda_charts(df, dataset_stats)

    # Stratified train-test split BEFORE vectorization (prevents data leakage)
    X_train_text, X_test_text, y_train, y_test = train_test_split(
        df["combined_text"],
        df["fraudulent"],
        test_size=0.20,
        random_state=42,
        stratify=df["fraudulent"],
    )

    # Fit TF-IDF ONLY on training split
    vectorizer = TfidfVectorizer(
        max_features=15000,
        ngram_range=(1, 2),
        sublinear_tf=True,
        min_df=2,
        stop_words="english",
    )
    X_train_vec = vectorizer.fit_transform(X_train_text)
    X_test_vec = vectorizer.transform(X_test_text)

    print(f"[INFO] TF-IDF vocabulary size: {len(vectorizer.vocabulary_)}")
    print(f"[INFO] Train samples: {X_train_vec.shape[0]} | Test samples: {X_test_vec.shape[0]}")

    # 1. Logistic Regression with GridSearchCV on C (optimizing F1)
    print("[INFO] Training & tuning Logistic Regression...")
    lr_grid = GridSearchCV(
        LogisticRegression(class_weight="balanced", max_iter=1000, random_state=42),
        param_grid={"C": [0.5, 1.0, 2.5, 5.0]},
        scoring="f1",
        cv=3,
        n_jobs=-1,
    )
    lr_grid.fit(X_train_vec, y_train)
    best_lr = lr_grid.best_estimator_

    # 2. Multinomial Naive Bayes with GridSearchCV on alpha
    print("[INFO] Training & tuning Multinomial Naive Bayes...")
    nb_grid = GridSearchCV(
        MultinomialNB(),
        param_grid={"alpha": [0.05, 0.1, 0.5, 1.0]},
        scoring="f1",
        cv=3,
        n_jobs=-1,
    )
    nb_grid.fit(X_train_vec, y_train)
    best_nb = nb_grid.best_estimator_

    # 3. Random Forest (balanced_subsample)
    print("[INFO] Training Random Forest...")
    rf = RandomForestClassifier(
        n_estimators=200,
        max_depth=40,
        min_samples_split=4,
        class_weight="balanced_subsample",
        random_state=42,
        n_jobs=-1,
    )
    rf.fit(X_train_vec, y_train)

    # 4. Support Vector Machine (LinearSVC + Probability Calibration)
    print("[INFO] Training Calibrated Support Vector Machine (LinearSVC)...")
    base_svc = LinearSVC(C=1.0, class_weight="balanced", random_state=42, max_iter=3000)
    svm = CalibratedClassifierCV(base_svc, cv=3, method="sigmoid")
    svm.fit(X_train_vec, y_train)

    candidates = [
        ("Logistic Regression", best_lr, {"C": lr_grid.best_params_["C"], "class_weight": "balanced"}),
        ("Multinomial Naive Bayes", best_nb, {"alpha": nb_grid.best_params_["alpha"]}),
        ("Random Forest", rf, {"n_estimators": 200, "max_depth": 40, "class_weight": "balanced_subsample"}),
        ("Support Vector Machine", svm, {"kernel": "linear (calibrated)", "C": 1.0, "class_weight": "balanced"}),
    ]

    results = []
    roc_data = {}
    cms = {}
    trained_models = {}

    for name, clf, params in candidates:
        metrics, cm, roc = evaluate_model(name, clf, X_test_vec, y_test)
        metrics["hyperparameters"] = params
        results.append(metrics)
        roc_data[name] = roc
        cms[name] = cm
        trained_models[name] = clf
        print(f"  -> {name}: Acc={metrics['accuracy']}%, Prec={metrics['precision_fake']}%, "
              f"Rec={metrics['recall_fake']}%, F1={metrics['f1_fake']}%, AUC={metrics['roc_auc']}%")

    # Select best model by F1-score on the minority (fraudulent) class, tie-breaking by ROC-AUC
    best_entry = max(results, key=lambda r: (r["f1_fake"], r["roc_auc"]))
    best_name = best_entry["model"]
    best_model = trained_models[best_name]

    print(f"\n[SUCCESS] Best Model Selected: {best_name} (F1-Fake={best_entry['f1_fake']}%, ROC-AUC={best_entry['roc_auc']}%)")

    # Serialize best model, vectorizer, and also Logistic Regression for linear token explainability if needed
    joblib.dump(best_model, os.path.join(MODELS_DIR, "best_model.joblib"))
    joblib.dump(vectorizer, os.path.join(MODELS_DIR, "tfidf_vectorizer.joblib"))
    joblib.dump(best_lr, os.path.join(MODELS_DIR, "explainer_lr.joblib"))

    generate_evaluation_charts(results, roc_data, cms[best_name], best_name)

    evaluation_report = {
        "dataset": dataset_stats,
        "split": {
            "train_size": int(X_train_vec.shape[0]),
            "test_size": int(X_test_vec.shape[0]),
            "test_ratio": 0.20,
            "stratified": True,
            "random_state": 42,
            "tfidf_features": int(X_train_vec.shape[1]),
        },
        "best_model": best_name,
        "best_metrics": best_entry,
        "model_comparison": results,
        "limitations": [
            "Trained on EMSCAD (2012-2014 English job postings); modern scam phrasing may evolve over time.",
            "Class imbalance (approx. 4.8% fraudulent) is mitigated via balanced class weights, yet borderline postings require human review.",
            "No external corporate registry or live domain WHOIS verification is integrated.",
        ],
        "training_duration_seconds": round(time.time() - start, 2),
    }

    report_path = os.path.join(REPORTS_DIR, "evaluation_report.json")
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(evaluation_report, f, indent=2)

    print(f"[INFO] Saved model artifacts to {MODELS_DIR} and report to {report_path}")


if __name__ == "__main__":
    train_and_evaluate()
