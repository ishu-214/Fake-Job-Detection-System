"""
Unit & Integration Tests for the Python ML Service
"""
import os
import sys
import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from nlp_utils import clean_text, build_combined_text
from risk_analyzer import analyze_risk_indicators
import app as ml_app


def test_clean_text_removes_html_and_normalizes_urls():
    raw = "<p>Apply at https://evil.xyz/job or email hr@gmail.com</p>"
    cleaned = clean_text(raw)
    assert "<p>" not in cleaned
    assert "tokenurl" in cleaned
    assert "tokenemail" in cleaned


def test_risk_analyzer_flags_upfront_fee_and_gmail():
    payload = {
        "title": "Data Entry Clerk",
        "companyName": "Acme Corp",
        "contactEmail": "recruiter123@gmail.com",
        "applicationUrl": "http://bit.ly/apply-now",
        "salaryRange": "$2000 per day",
        "description": "No experience needed! Pay a $50 registration fee and provide your SSN.",
        "requirements": "",
    }
    res = analyze_risk_indicators(payload)
    assert res["rule_risk_score"] >= 60
    titles = [i["title"] for i in res["indicators"]]
    assert any("Upfront Payment" in t for t in titles)
    assert any("Sensitive Personal Information" in t for t in titles)
    assert any("Free Webmail Domain" in t for t in titles)
    assert any("URL Shortener" in t for t in titles)


def test_flask_predict_endpoint_real_vs_fake():
    ml_app.load_artifacts()
    client = ml_app.app.test_client()

    health_resp = client.get("/health")
    assert health_resp.status_code == 200
    assert health_resp.get_json()["status"] == "ok"

    # Fake job sample
    fake_resp = client.post("/predict", json={
        "title": "Work From Home Data Entry Typist - Earn $3000 Weekly",
        "companyName": "",
        "contactEmail": "fastcash@yahoo.com",
        "applicationUrl": "http://bit.ly/fast-hire",
        "salaryRange": "$3000/week",
        "description": "Immediate start without interview! No experience needed. Send bank account details and pay a $45 processing fee for training kit.",
        "requirements": "",
    })
    assert fake_resp.status_code == 200
    fake_data = fake_resp.get_json()
    assert fake_data["risk_level"] == "HIGH"
    assert fake_data["fake_probability"] + fake_data["real_probability"] == pytest.approx(100.0, abs=0.2)

    # Real job sample
    real_resp = client.post("/predict", json={
        "title": "Senior Backend Software Engineer",
        "companyName": "CloudScale Technologies",
        "location": "Austin, TX",
        "salaryRange": "$135,000 - $160,000 / year",
        "contactEmail": "careers@cloudscale.io",
        "applicationUrl": "https://careers.cloudscale.io/jobs/backend-engineer",
        "company_profile": "CloudScale Technologies builds enterprise distributed storage and observability platforms for Fortune 500 engineering teams.",
        "description": "We are looking for a Senior Backend Engineer to design scalable REST APIs and microservices in Node.js and Python, collaborate with product teams, and maintain CI/CD pipelines.",
        "requirements": "Bachelor's degree in Computer Science, 5+ years of experience with Node.js, Python, PostgreSQL or MongoDB, Docker, and Kubernetes.",
        "benefits": "Health, dental, vision insurance, 401k matching, and flexible PTO.",
    })
    assert real_resp.status_code == 200
    real_data = real_resp.get_json()
    assert real_data["prediction"] == "REAL"
    assert real_data["real_probability"] > 50.0
