"""
NLP Text Preprocessing & Feature Engineering Utilities
Shared between model training and live prediction to guarantee identical preprocessing.
"""

import html
import re
from typing import Dict, Any

# Common URL, email, phone, and HTML regex patterns
HTML_TAG_RE = re.compile(r"<[^>]+>")
URL_RE = re.compile(r"https?://\S+|www\.\S+", re.IGNORECASE)
EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
PHONE_RE = re.compile(r"\b(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}\b")
NON_ALPHA_RE = re.compile(r"[^a-zA-Z\s]")
WHITESPACE_RE = re.compile(r"\s+")


def clean_text(text: Any) -> str:
    """
    Clean and normalize raw job posting text:
    1. Handle None / NaN safely
    2. Unescape HTML entities & strip HTML tags
    3. Normalize URLs, emails, and phone numbers to semantic tokens
    4. Lowercase and remove non-alphabetic noise
    5. Collapse extra whitespace
    """
    if text is None or (isinstance(text, float) and text != text):
        return ""
    s = str(text)
    s = html.unescape(s)
    s = HTML_TAG_RE.sub(" ", s)
    s = URL_RE.sub(" tokenurl ", s)
    s = EMAIL_RE.sub(" tokenemail ", s)
    s = PHONE_RE.sub(" tokenphone ", s)
    s = s.lower()
    s = NON_ALPHA_RE.sub(" ", s)
    s = WHITESPACE_RE.sub(" ", s).strip()
    return s


def build_combined_text(record: Dict[str, Any]) -> str:
    """
    Combine structured and unstructured job posting fields into a unified NLP document.
    Works identically for EMSCAD dataset rows and live API prediction payloads.
    """
    parts = [
        clean_text(record.get("title", "")),
        clean_text(record.get("location", "")),
        clean_text(record.get("department", "")),
        clean_text(record.get("company_profile", "") or record.get("companyName", "")),
        clean_text(record.get("description", "")),
        clean_text(record.get("requirements", "")),
        clean_text(record.get("benefits", "")),
        clean_text(record.get("employment_type", "")),
        clean_text(record.get("required_experience", "")),
        clean_text(record.get("required_education", "")),
        clean_text(record.get("industry", "")),
        clean_text(record.get("function", "")),
    ]

    # Add explicit metadata tokens so TF-IDF captures missingness / structure signals
    has_company = 1 if str(record.get("company_profile", "") or record.get("companyName", "")).strip() else 0
    has_reqs = 1 if str(record.get("requirements", "")).strip() else 0
    has_salary = 1 if str(record.get("salary_range", "") or record.get("salaryRange", "")).strip() else 0
    telecommuting = int(bool(record.get("telecommuting", 0)))
    has_logo = int(bool(record.get("has_company_logo", 0)))

    meta_tokens = [
        f"meta_has_company_{has_company}",
        f"meta_has_reqs_{has_reqs}",
        f"meta_has_salary_{has_salary}",
        f"meta_telecommuting_{telecommuting}",
        f"meta_has_logo_{has_logo}",
    ]

    combined = " ".join([p for p in parts if p] + meta_tokens)
    return WHITESPACE_RE.sub(" ", combined).strip()
