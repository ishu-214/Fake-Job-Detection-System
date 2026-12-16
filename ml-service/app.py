"""
Python ML Prediction & Explainability Microservice (Flask REST API)
Runs independently of the Node.js backend on port 5001 (configurable via ML_PORT).
Endpoints:
  GET  /health         - Service & model readiness check
  GET  /model-metrics  - Returns trained model comparison & dataset statistics
  POST /predict        - Predicts REAL/FAKE, probabilities, ML token contributions,
                         rule-based risk indicators, and model limitations.
"""

import json
import os
import joblib
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

from nlp_utils import build_combined_text
from risk_analyzer import analyze_risk_indicators

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")
REPORTS_DIR = os.path.join(BASE_DIR, "reports")

app = Flask(__name__)
CORS(app)

_model = None
_vectorizer = None
_explainer_lr = None
_eval_report = None


def load_artifacts():
    global _model, _vectorizer, _explainer_lr, _eval_report
    model_path = os.path.join(MODELS_DIR, "best_model.joblib")
    vec_path = os.path.join(MODELS_DIR, "tfidf_vectorizer.joblib")
    lr_path = os.path.join(MODELS_DIR, "explainer_lr.joblib")
    report_path = os.path.join(REPORTS_DIR, "evaluation_report.json")

    if not os.path.exists(model_path) or not os.path.exists(vec_path):
        raise FileNotFoundError(
            "Model artifacts not found. Run `python train_models.py` first."
        )

    _model = joblib.load(model_path)
    _vectorizer = joblib.load(vec_path)
    if os.path.exists(lr_path):
        _explainer_lr = joblib.load(lr_path)
    if os.path.exists(report_path):
        with open(report_path, "r", encoding="utf-8") as f:
            _eval_report = json.load(f)


def get_top_ml_tokens(vec_row, top_k: int = 8) -> dict:
    """
    Compute top positive (toward FAKE) and negative (toward REAL) TF-IDF token
    contributions using the linear explainer coefficients.
    """
    if _explainer_lr is None or _vectorizer is None:
        return {"fake_signals": [], "real_signals": []}

    feature_names = _vectorizer.get_feature_names_out()
    coefs = _explainer_lr.coef_[0]
    row_arr = vec_row.toarray()[0]
    nonzero_idx = np.where(row_arr > 0)[0]

    contributions = []
    for idx in nonzero_idx:
        token = feature_names[idx]
        if token.startswith("meta_"):
            continue
        score = float(row_arr[idx] * coefs[idx])
        contributions.append({"token": token, "contribution": round(score, 4)})

    fake_signals = sorted([c for c in contributions if c["contribution"] > 0],
                          key=lambda x: x["contribution"], reverse=True)[:top_k]
    real_signals = sorted([c for c in contributions if c["contribution"] < 0],
                          key=lambda x: x["contribution"])[:top_k]

    return {
        "fake_signals": fake_signals,
        "real_signals": real_signals,
    }


@app.route("/health", methods=["GET"])
def health():
    ready = _model is not None and _vectorizer is not None
    return jsonify({
        "status": "ok" if ready else "not_ready",
        "service": "JobShield AI Python ML Service",
        "best_model": _eval_report.get("best_model") if _eval_report else None,
    }), 200 if ready else 503


@app.route("/model-metrics", methods=["GET"])
def model_metrics():
    if _eval_report is None:
        return jsonify({"error": "Evaluation report not available"}), 404
    return jsonify(_eval_report), 200


@app.route("/predict", methods=["POST"])
def predict():
    if _model is None or _vectorizer is None:
        return jsonify({"error": "ML model is not loaded"}), 503

    payload = request.get_json(silent=True)
    if not payload or not isinstance(payload, dict):
        return jsonify({"error": "Invalid JSON payload"}), 400

    title = str(payload.get("title", "") or "").strip()
    description = str(payload.get("description", "") or "").strip()
    if not title or not description:
        return jsonify({"error": "Both 'title' and 'description' are required for analysis."}), 400

    # 1. NLP Preprocessing + TF-IDF Vectorization
    combined_text = build_combined_text(payload)
    vec = _vectorizer.transform([combined_text])

    # 2. ML Classification Prediction
    if hasattr(_model, "predict_proba"):
        probs = _model.predict_proba(vec)[0]
        real_prob = float(probs[0])
        fake_prob = float(probs[1])
    else:
        pred_class = int(_model.predict(vec)[0])
        fake_prob = 0.85 if pred_class == 1 else 0.15
        real_prob = 1.0 - fake_prob

    # 3. Rule-Based Risk Analysis (kept distinct from ML probability)
    risk_result = analyze_risk_indicators(payload)
    rule_score = risk_result["rule_risk_score"]

    # Overall Risk Level combines ML fake probability + rule-based red flags
    ml_fake_pct = round(fake_prob * 100, 2)
    combined_risk = max(ml_fake_pct, (ml_fake_pct * 0.55) + (rule_score * 0.45))
    if rule_score >= 60:
        combined_risk = max(combined_risk, float(rule_score))

    if combined_risk >= 65 or rule_score >= 55:
        risk_level = "HIGH"
    elif combined_risk >= 40 or rule_score >= 30:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    # Hybrid verdict: flagged as FAKE if either ML text classifier OR severe rule-based fraud indicators trigger
    hybrid_fake_pct = round(max(ml_fake_pct, combined_risk if rule_score >= 45 else ml_fake_pct), 2)
    hybrid_real_pct = round(100.0 - hybrid_fake_pct, 2)
    prediction = "FAKE" if (hybrid_fake_pct >= 50.0 or rule_score >= 55) else "REAL"
    confidence = round(max(hybrid_fake_pct, hybrid_real_pct), 2)

    # 4. Token-level ML explainability
    ml_explainability = get_top_ml_tokens(vec)

    # 5. Summary & Safety Recommendations
    if prediction == "FAKE" or risk_level == "HIGH":
        summary = (
            f"Flagged as FAKE ({hybrid_fake_pct}% overall fraud risk; ML text score {ml_fake_pct}%, "
            f"rule-based risk {rule_score}/100) with {risk_result['indicator_count']} warning indicator(s)."
        )
        recommendations = [
            "Do not pay any registration, training, or equipment fees.",
            "Do not share bank details, SSN/Aadhaar, passport scans, or OTPs.",
            "Verify the job directly on the official company career page.",
            "Report this posting if you encountered it on a public job board.",
        ]
    elif risk_level == "MEDIUM":
        summary = (
            f"Predicted REAL ({hybrid_real_pct}% confidence; ML text score {ml_fake_pct}% fake), however "
            f"{risk_result['indicator_count']} moderate risk indicator(s) were detected. Exercise caution."
        )
        recommendations = [
            "Confirm the recruiter's email domain matches the official company website.",
            "Request a formal video/in-person interview before sharing personal documents.",
            "Search the company name alongside 'scam' or 'reviews' before proceeding.",
        ]
    else:
        summary = (
            f"Predicted REAL ({hybrid_real_pct}% confidence) with minimal rule-based risk indicators detected."
        )
        recommendations = [
            "Still verify the application URL uses HTTPS and belongs to the official employer.",
            "Never share sensitive financial information prior to a signed offer.",
        ]

    return jsonify({
        "prediction": prediction,
        "fake_probability": hybrid_fake_pct,
        "real_probability": hybrid_real_pct,
        "confidence": confidence,
        "risk_level": risk_level,
        "rule_risk_score": rule_score,
        "combined_risk_score": round(combined_risk, 2),
        "model_used": _eval_report.get("best_model", "Trained Classifier") if _eval_report else "Trained Classifier",
        "ml_explainability": ml_explainability,
        "risk_indicators": risk_result["indicators"],
        "analysis_summary": summary,
        "safety_recommendations": recommendations,
        "model_limitations": _eval_report.get("limitations", []) if _eval_report else [],
    }), 200


if __name__ == "__main__":
    load_artifacts()
    port = int(os.environ.get("ML_PORT", 5001))
    print(f"[INFO] Starting JobShield AI ML Service on http://127.0.0.1:{port}")
    app.run(host="127.0.0.1", port=port, debug=False)
