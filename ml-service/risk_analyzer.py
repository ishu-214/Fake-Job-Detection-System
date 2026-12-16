"""
Explainable AI & Rule-Based Risk Analysis Module
Clearly separates:
  1. ML Model Explainability (top TF-IDF token contributions from the trained model)
  2. Rule-Based Fraud Risk Indicators (heuristic checks on salary, payment requests,
     contact email, application URL, missing requirements, sensitive PII, etc.)

Note: No external corporate registry or domain-ownership verification API is integrated;
company legitimacy is never claimed as "verified".
"""

import re
from typing import Dict, Any, List
from urllib.parse import urlparse

FREE_EMAIL_DOMAINS = {
    "gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "aol.com",
    "protonmail.com", "proton.me", "mail.com", "yandex.com", "zoho.com",
    "icloud.com", "live.com", "gmx.com"
}

URL_SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd",
    "buff.ly", "adf.ly", "shorturl.at", "rb.gy", "cutt.ly"
}

SUSPICIOUS_TLDS = {".xyz", ".top", ".click", ".loan", ".work", ".gq", ".tk", ".ml", ".cf"}

PAYMENT_PATTERNS = [
    r"\bupfront\s+(?:fee|payment|deposit|charge)\b",
    r"\bregistration\s+fee\b",
    r"\bprocessing\s+fee\b",
    r"\btraining\s+(?:fee|cost|kit)\b",
    r"\bsecurity\s+deposit\b",
    r"\bpay\s+(?:to|for)\s+(?:apply|start|equipment|laptop|software)\b",
    r"\bwire\s+transfer\b",
    r"\bwestern\s+union\b",
    r"\bmoneygram\b",
    r"\bgift\s+card\b",
    r"\bcrypto(?:currency)?\s+(?:payment|wallet|deposit)\b",
]

PII_PATTERNS = [
    r"\bsocial\s+security\s+(?:number|no|#)\b",
    r"\bssn\b",
    r"\bbank\s+account\s+(?:number|details|routing)\b",
    r"\bcredit\s+card\b",
    r"\bdebit\s+card\b",
    r"\bcvv\b",
    r"\bpin\s+number\b",
    r"\baadhaar\b",
    r"\bpan\s+card\b",
    r"\bpassport\s+(?:copy|number|scan)\b",
    r"\bdriver'?s?\s+license\s+(?:number|front\s+and\s+back)\b",
    r"\bone[- ]time\s+password\b|\botp\b",
]

MISLEADING_PHRASES = [
    r"\bno\s+experience\s+(?:needed|required)\b",
    r"\bguaranteed\s+(?:income|earnings|weekly\s+pay)\b",
    r"\bearn\s+\$?\d{3,5}\s*(?:per|a|/)\s*(?:day|week)\b",
    r"\bimmediate\s+(?:start|hiring)\s+without\s+interview\b",
    r"\bno\s+interview\b",
    r"\bwork\s+from\s+home\s+(?:and\s+)?earn\s+fast\b",
    r"\bget\s+rich\b",
    r"\bunlimited\s+earning\s+potential\b",
    r"\bkindly\s+contact\s+(?:via|on)\s+(?:whatsapp|telegram)\b",
    r"\btelegram\s+(?:only|id|handle)\b",
    r"\bwhatsapp\s+only\b",
]


def _extract_numeric_salaries(salary_text: str) -> List[float]:
    if not salary_text:
        return []
    cleaned = salary_text.replace(",", "")
    nums = re.findall(r"\d+(?:\.\d+)?", cleaned)
    return [float(n) for n in nums if float(n) > 0]


def analyze_risk_indicators(payload: Dict[str, Any]) -> Dict[str, Any]:
    """
    Evaluate rule-based fraud indicators on a job posting payload.
    Returns structured indicators with severity, category, title, explanation, and rule_score.
    """
    title = str(payload.get("title", "") or "").strip()
    company = str(payload.get("companyName", "") or payload.get("company_profile", "") or "").strip()
    recruiter = str(payload.get("recruiterName", "") or "").strip()
    salary = str(payload.get("salaryRange", "") or payload.get("salary_range", "") or "").strip()
    location = str(payload.get("location", "") or "").strip()
    app_url = str(payload.get("applicationUrl", "") or "").strip()
    contact_email = str(payload.get("contactEmail", "") or "").strip()
    description = str(payload.get("description", "") or "").strip()
    requirements = str(payload.get("requirements", "") or "").strip()

    full_text = " ".join([title, company, recruiter, salary, description, requirements]).lower()
    indicators: List[Dict[str, Any]] = []
    rule_points = 0

    # 1. Upfront payment / fee requests
    payment_hits = [p for p in PAYMENT_PATTERNS if re.search(p, full_text, re.IGNORECASE)]
    if payment_hits:
        rule_points += 35
        indicators.append({
            "category": "Financial Red Flag",
            "severity": "HIGH",
            "title": "Upfront Payment or Fee Request Detected",
            "explanation": (
                "The posting mentions upfront fees, deposits, equipment purchases, or wire/gift-card "
                "transfers. Legitimate employers do not require candidates to pay to apply or start work."
            ),
        })

    # 2. Sensitive personal information requests
    pii_hits = [p for p in PII_PATTERNS if re.search(p, full_text, re.IGNORECASE)]
    if pii_hits:
        rule_points += 30
        indicators.append({
            "category": "Privacy & Identity Risk",
            "severity": "HIGH",
            "title": "Request for Sensitive Personal Information",
            "explanation": (
                "The job description requests highly sensitive data (such as bank details, SSN, passport, "
                "or government ID) prior to formal onboarding."
            ),
        })

    # 3. Suspicious contact information
    if contact_email:
        email_lower = contact_email.lower()
        if "@" in email_lower:
            domain = email_lower.split("@")[-1].strip()
            if domain in FREE_EMAIL_DOMAINS:
                rule_points += 15
                indicators.append({
                    "category": "Contact Verification",
                    "severity": "MEDIUM",
                    "title": f"Free Webmail Domain Used for Recruiting ({domain})",
                    "explanation": (
                        f"The contact email uses a free consumer provider ({domain}) rather than an "
                        "official corporate domain, which is common in recruitment scams."
                    ),
                })
            elif company:
                # Check if company name words appear in email domain
                comp_tokens = [w for w in re.findall(r"[a-z]{3,}", company.lower()) if w not in {"inc", "llc", "ltd", "corp", "pvt", "the"}]
                if comp_tokens and not any(tok in domain for tok in comp_tokens):
                    rule_points += 10
                    indicators.append({
                        "category": "Contact Verification",
                        "severity": "LOW",
                        "title": "Contact Email Domain Differs from Company Name",
                        "explanation": (
                            f"The email domain '{domain}' does not clearly match the stated company name "
                            f"'{company}'. Verify the recruiter's identity independently."
                        ),
                    })
    else:
        if "whatsapp" in full_text or "telegram" in full_text:
            rule_points += 20
            indicators.append({
                "category": "Contact Verification",
                "severity": "HIGH",
                "title": "Messaging-App-Only Recruitment Channel",
                "explanation": (
                    "The posting directs applicants to WhatsApp or Telegram instead of an official "
                    "corporate email or applicant tracking system."
                ),
            })

    # 4. Suspicious application links
    if app_url:
        try:
            parsed = urlparse(app_url if "://" in app_url else f"http://{app_url}")
            host = (parsed.hostname or "").lower()
            if parsed.scheme == "http":
                rule_points += 10
                indicators.append({
                    "category": "Link Security",
                    "severity": "MEDIUM",
                    "title": "Unencrypted Application URL (HTTP)",
                    "explanation": "The application link does not use HTTPS encryption, exposing submitted applicant data."
                })
            if host in URL_SHORTENERS:
                rule_points += 20
                indicators.append({
                    "category": "Link Security",
                    "severity": "HIGH",
                    "title": f"URL Shortener Used ({host})",
                    "explanation": "Shortened URLs obscure the true destination domain and are frequently used in phishing."
                })
            if re.match(r"^\d{1,3}(\.\d{1,3}){3}$", host):
                rule_points += 25
                indicators.append({
                    "category": "Link Security",
                    "severity": "HIGH",
                    "title": "Raw IP Address Used in Application URL",
                    "explanation": "Legitimate employers host career portals on registered domains, not raw IP addresses."
                })
            if any(host.endswith(tld) for tld in SUSPICIOUS_TLDS):
                rule_points += 15
                indicators.append({
                    "category": "Link Security",
                    "severity": "MEDIUM",
                    "title": "High-Risk Top-Level Domain in Application Link",
                    "explanation": f"The domain '{host}' uses a TLD commonly associated with disposable or fraudulent sites."
                })
        except Exception:
            rule_points += 10
            indicators.append({
                "category": "Link Security",
                "severity": "MEDIUM",
                "title": "Malformed Application URL",
                "explanation": "The provided application URL could not be parsed cleanly."
            })

    # 5. Unrealistic salary claims
    sal_lower = (salary + " " + description).lower()
    if any(k in sal_lower for k in ["per day", "/day", "daily", "per week", "/week", "weekly"]):
        nums = _extract_numeric_salaries(salary or description)
        if any(n >= 800 for n in nums):
            rule_points += 20
            indicators.append({
                "category": "Compensation Anomaly",
                "severity": "HIGH",
                "title": "Unusually High Daily or Weekly Salary Claim",
                "explanation": (
                    "The posting advertises unusually high daily/weekly payouts, a common lure in "
                    "work-from-home and reshipping/money-mule scams."
                ),
            })
    elif salary:
        nums = _extract_numeric_salaries(salary)
        if any(n >= 500000 for n in nums) and any(k in title.lower() for k in ["data entry", "clerk", "assistant", "intern", "typist"]):
            rule_points += 20
            indicators.append({
                "category": "Compensation Anomaly",
                "severity": "HIGH",
                "title": "Salary Mismatch for Stated Role",
                "explanation": "The advertised compensation appears disproportionately high for an entry-level or clerical role."
            })

    # 6. Misleading / urgent scam language
    misleading_hits = [p for p in MISLEADING_PHRASES if re.search(p, full_text, re.IGNORECASE)]
    if misleading_hits:
        rule_points += min(25, 10 * len(misleading_hits))
        indicators.append({
            "category": "Linguistic Red Flag",
            "severity": "MEDIUM" if len(misleading_hits) == 1 else "HIGH",
            "title": "Misleading or High-Pressure Recruitment Phrases",
            "explanation": (
                "Detected phrases such as 'no experience needed', 'guaranteed income', or 'no interview', "
                "which are statistically overrepresented in fraudulent job ads."
            ),
        })

    # 7. Missing job requirements or company details
    if not requirements and len(description.split()) < 45:
        rule_points += 10
        indicators.append({
            "category": "Completeness Check",
            "severity": "LOW",
            "title": "Missing Job Requirements & Brief Description",
            "explanation": (
                "No specific qualifications or requirements were provided and the description is unusually brief."
            ),
        })

    if not company:
        rule_points += 15
        indicators.append({
            "category": "Company Transparency",
            "severity": "MEDIUM",
            "title": "Missing Company Name or Profile",
            "explanation": (
                "No company name or profile was supplied. Note: this system does not integrate an external "
                "corporate registry API, so company existence cannot be independently verified."
            ),
        })
    else:
        # Always include a transparent disclaimer note about verification scope
        indicators.append({
            "category": "Verification Scope Note",
            "severity": "INFO",
            "title": "Company Identity Not Externally Verified",
            "explanation": (
                f"'{company}' is evaluated using ML text patterns and heuristic rules only. "
                "No external corporate registry or domain-ownership verification source is integrated."
            ),
        })

    rule_risk_score = min(100, rule_points)
    return {
        "rule_risk_score": rule_risk_score,
        "indicator_count": len([i for i in indicators if i["severity"] != "INFO"]),
        "indicators": indicators,
    }
