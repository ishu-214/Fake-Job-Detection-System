"""
Generates a 22-slide Final Year Project PowerPoint Presentation (PPTX)
for JobShield AI — AI-Based Fake Job Detection System.
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DIAG_DIR = os.path.join(BASE_DIR, "diagrams")
PPT_OUT = os.path.join(BASE_DIR, "jobshield_ai_Presentation.pptx")

NAVY = RGBColor(30, 58, 138)
DARK = RGBColor(15, 23, 42)
SLATE = RGBColor(51, 65, 85)
EMERALD = RGBColor(5, 150, 105)
WHITE = RGBColor(255, 255, 255)
LIGHT_BG = RGBColor(248, 250, 252)


def add_header_bar(slide, title_text, slide_num):
    bar = slide.shapes.add_shape(1, Inches(0), Inches(0), Inches(13.333), Inches(1.05))
    bar.fill.solid()
    bar.fill.fore_color.rgb = NAVY
    bar.line.fill.background()

    tb = slide.shapes.add_textbox(Inches(0.6), Inches(0.22), Inches(11.0), Inches(0.65))
    tf = tb.text_frame
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = title_text
    r.font.size = Pt(24)
    r.font.bold = True
    r.font.color.rgb = WHITE

    fn = slide.shapes.add_textbox(Inches(12.0), Inches(0.3), Inches(1.0), Inches(0.4))
    p_num = fn.text_frame.paragraphs[0]
    p_num.alignment = PP_ALIGN.RIGHT
    rn = p_num.add_run()
    rn.text = f"{slide_num} / 22"
    rn.font.size = Pt(12)
    rn.font.color.rgb = RGBColor(203, 213, 225)


def add_bullets(slide, items, left=0.7, top=1.4, width=11.8, height=5.5, font_size=17):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(12)
        if ":" in item and not item.startswith("http") and not item.startswith("["):
            head, rest = item.split(":", 1)
            r1 = p.add_run()
            r1.text = "• " + head + ":"
            r1.bold = True
            r1.font.size = Pt(font_size)
            r1.font.color.rgb = NAVY
            r2 = p.add_run()
            r2.text = rest
            r2.font.size = Pt(font_size)
            r2.font.color.rgb = SLATE
        else:
            r = p.add_run()
            r.text = "• " + item
            r.font.size = Pt(font_size)
            r.font.color.rgb = SLATE


def build_ppt():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]

    # 1. Title Slide
    s1 = prs.slides.add_slide(blank)
    bg = s1.shapes.add_shape(1, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
    bg.fill.solid()
    bg.fill.fore_color.rgb = DARK
    bg.line.fill.background()

    tb = s1.shapes.add_textbox(Inches(1.0), Inches(1.6), Inches(11.3), Inches(4.5))
    tf = tb.text_frame
    tf.word_wrap = True
    p0 = tf.paragraphs[0]
    p0.alignment = PP_ALIGN.CENTER
    r0 = p0.add_run()
    r0.text = "FINAL YEAR PROJECT PRESENTATION\n"
    r0.font.size = Pt(15)
    r0.font.bold = True
    r0.font.color.rgb = RGBColor(52, 211, 153)

    p1 = tf.add_paragraph()
    p1.alignment = PP_ALIGN.CENTER
    p1.space_before = Pt(14)
    r1 = p1.add_run()
    r1.text = "JobShield AI: AI-Based Fake Job Detection System\nUsing NLP, Machine Learning & Explainable Risk Analysis"
    r1.font.size = Pt(34)
    r1.font.bold = True
    r1.font.color.rgb = WHITE

    p2 = tf.add_paragraph()
    p2.alignment = PP_ALIGN.CENTER
    p2.space_before = Pt(28)
    r2 = p2.add_run()
    r2.text = "Department of Computer Science and Engineering\nSubmitted by: Student Researchers 1, 2 & 3 | Guided by: Dr. Project Supervisor\nAcademic Year 2026–2027"
    r2.font.size = Pt(16)
    r2.font.color.rgb = RGBColor(203, 213, 225)

    # Slides 2-21
    slides_spec = [
        (2, "Introduction", [
            "Online Recruitment Fraud (ORF): Fraudsters exploit job boards to harvest PII and collect advance fees.",
            "Scale of Impact: Victims lose money to fake training/equipment deposits and suffer identity theft.",
            "Role of AI & NLP: Automated text classification detects linguistic scam patterns in real time.",
            "JobShield AI: Full-stack React, Node.js/Express, MongoDB, and Python ML platform for job verification."
        ]),
        (3, "Problem Statement", [
            "Reactive Moderation: Job boards remove scam listings only after candidates report losses.",
            "Class Imbalance Challenge: Fraudulent listings are <5% of postings; accuracy alone is misleading.",
            "Data Leakage in Prototypes: Prior scripts often fit TF-IDF before train-test splitting.",
            "Black-Box Outputs: Users need transparent explanations and actionable risk indicators."
        ]),
        (4, "Existing System & Limitations", [
            "Manual User Reporting: Slow response time leaves early applicants vulnerable.",
            "Keyword Blacklists: Easily bypassed by rephrased scam templates.",
            "Standalone Notebooks: Lack authentication, history, admin review, and downloadable reports.",
            "Unverified Claims: Many demos fail to distinguish ML probability from company verification."
        ]),
        (5, "Proposed System (JobShield AI)", [
            "Decoupled Microservices: React UI -> Node.js/Express API -> Python Flask ML Service.",
            "Leakage-Safe ML Pipeline: 80/20 stratified split before TF-IDF vectorization (15,000 features).",
            "Explainable Hybrid Risk Engine: Pairs Calibrated SVM probabilities with rule-based fraud checks.",
            "Production Features: JWT auth, RBAC, MongoDB history, scam reporting, PDF/TXT export, Swagger."
        ]),
        (6, "Project Objectives", [
            "Curate & Clean EMSCAD: Handle missing values, deduplicate 17,880 rows to 17,599 unique records.",
            "Benchmark 4 Classifiers: Logistic Regression, Multinomial NB, Random Forest, and Calibrated SVM.",
            "Explainable Risk Scoring: Surface TF-IDF token signals and explicit red-flag rules.",
            "Full-Stack Delivery & QA: Verify all modules with pytest, Jest/Supertest, and live E2E tests."
        ]),
        (7, "Technology Stack", [
            "Frontend: React 18, Vite, Tailwind CSS, Axios, React Router v6, Recharts, Lucide Icons.",
            "Backend: Node.js 24, Express.js 4, Mongoose 8, JWT, bcryptjs, express-validator, Swagger.",
            "Database: MongoDB 9.0 (Users, JobAnalyses, ReportedJobs, AdminActivities).",
            "AI / ML Service: Python 3.14, Flask, Scikit-learn 1.10, Pandas, NumPy, Joblib."
        ]),
    ]

    for num, title, bullets in slides_spec:
        s = prs.slides.add_slide(blank)
        add_header_bar(s, title, num)
        add_bullets(s, bullets)

    # 8. System Architecture (with diagram)
    s8 = prs.slides.add_slide(blank)
    add_header_bar(s8, "System Architecture", 8)
    s8.shapes.add_picture(os.path.join(DIAG_DIR, "fig_layered_architecture.png"), Inches(1.8), Inches(1.25), width=Inches(9.6))

    # 9. Module Descriptions
    s9 = prs.slides.add_slide(blank)
    add_header_bar(s9, "Core Module Descriptions", 9)
    add_bullets(s9, [
        "User Auth & RBAC: Secure registration/login, bcrypt hashing, JWT tokens, forgot/reset password.",
        "Job Analysis & Risk Dashboard: Submits job attributes to ML service; visualizes probabilities & red flags.",
        "Job History & Reporting: Search/filter/delete past scans; report suspicious postings to admins.",
        "Admin Console: Monitor system stats, toggle user status, review scam reports, inspect ML metrics."
    ])

    # 10. Dataset Details (with EDA chart)
    s10 = prs.slides.add_slide(blank)
    add_header_bar(s10, "Dataset Details — EMSCAD", 10)
    add_bullets(s10, [
        "Source: Employment Scam Aegean Dataset (University of the Aegean, Vidros et al.).",
        "Raw Corpus: 17,880 job postings across 18 attributes (title, company_profile, description, etc.).",
        "After Deduplication: 17,599 unique rows (281 exact duplicates removed).",
        "Class Imbalance: 16,743 Real (95.14%) vs. 856 Fraudulent (4.86%)."
    ], left=0.6, top=1.5, width=6.2)
    s10.shapes.add_picture(os.path.join(DIAG_DIR, "eda_class_distribution.png"), Inches(7.0), Inches(1.5), width=Inches(5.7))

    # 11. ML Methodology (with split diagram)
    s11 = prs.slides.add_slide(blank)
    add_header_bar(s11, "Machine Learning Methodology (Zero-Leakage)", 11)
    add_bullets(s11, [
        "Text Cleaning: HTML tag removal, URL/email/phone normalization, metadata token injection.",
        "Leakage Prevention: 80/20 stratified split (14,079 train / 3,520 test) BEFORE TF-IDF fitting.",
        "Vectorization: 15,000 unigram & bigram TF-IDF features with sublinear TF scaling.",
        "Imbalance Mitigation: Balanced class weights across Logistic Regression, RF, and LinearSVC."
    ], left=0.6, top=1.35, width=12.0, height=2.8, font_size=16)
    s11.shapes.add_picture(os.path.join(DIAG_DIR, "fig_stratified_split.png"), Inches(1.5), Inches(4.3), width=Inches(10.2))

    # 12. Algorithms Used
    s12 = prs.slides.add_slide(blank)
    add_header_bar(s12, "Classification Algorithms Evaluated", 12)
    add_bullets(s12, [
        "Logistic Regression: Linear probabilistic baseline with GridSearchCV-tuned C=5.0 & balanced weights.",
        "Multinomial Naive Bayes: Fast generative text classifier with tuned smoothing alpha=0.05.",
        "Random Forest: 200-tree ensemble (max_depth=40) with balanced_subsample weighting.",
        "Calibrated SVM (Best): LinearSVC (C=1.0, balanced) + Platt sigmoid calibration for probabilities."
    ])

    # 13. Explainable AI & Risk Analysis
    s13 = prs.slides.add_slide(blank)
    add_header_bar(s13, "Explainable AI & Rule-Based Risk Analysis", 13)
    add_bullets(s13, [
        "ML Feature Attribution: Highlights top TF-IDF terms pushing predictions toward FAKE or REAL.",
        "Financial & PII Rules: Flags upfront registration fees, wire/gift-card demands, SSN/bank requests.",
        "Contact & Link Checks: Detects free webmail domains (Gmail/Yahoo), bit.ly shorteners, raw IPs.",
        "Transparent Scope: Explicitly notes that no external corporate registry API is integrated."
    ])

    # 14. Database Design (with MongoDB diagram)
    s14 = prs.slides.add_slide(blank)
    add_header_bar(s14, "MongoDB Database Design", 14)
    s14.shapes.add_picture(os.path.join(DIAG_DIR, "fig_mongodb.png"), Inches(1.2), Inches(1.4), width=Inches(10.8))
    add_bullets(s14, [
        "4 Mongoose Collections: users, jobanalyses (with text index), reportedjobs, adminactivities.",
        "Relational References: JobAnalysis and ReportedJob reference User ObjectIds with timestamps."
    ], left=0.8, top=5.3, width=11.6, height=1.8, font_size=16)

    # 15. Implementation & UI Wireframe
    s15 = prs.slides.add_slide(blank)
    add_header_bar(s15, "Implementation & Dashboard Architecture", 15)
    s15.shapes.add_picture(os.path.join(DIAG_DIR, "fig_wireframe.png"), Inches(1.8), Inches(1.3), width=Inches(9.6))

    # 16. Model Evaluation Results (with chart)
    s16 = prs.slides.add_slide(blank)
    add_header_bar(s16, "Model Evaluation Results (EMSCAD Test Set, n = 3,520)", 16)
    s16.shapes.add_picture(os.path.join(DIAG_DIR, "model_comparison.png"), Inches(0.5), Inches(1.4), width=Inches(7.3))
    s16.shapes.add_picture(os.path.join(DIAG_DIR, "best_confusion_matrix.png"), Inches(8.0), Inches(1.6), width=Inches(4.8))

    # 17. Testing Results
    s17 = prs.slides.add_slide(blank)
    add_header_bar(s17, "Testing & Verification Results", 17)
    add_bullets(s17, [
        "Python ML Tests (pytest): 3/3 passed (3.78s) — NLP cleaning, risk rules, Flask /predict.",
        "Backend API Tests (Jest + Supertest): 7/7 passed (9.34s) — Auth, RBAC, history, reports.",
        "Live E2E Integration: Fake sample -> FAKE (95.18%, HIGH risk, 9 indicators); Real -> REAL (91.37%, LOW).",
        "Frontend Production Build: Vite compiled 2,070 modules cleanly with zero errors."
    ])

    # 18. Advantages
    s18 = prs.slides.add_slide(blank)
    add_header_bar(s18, "Key Advantages", 18)
    add_bullets(s18, [
        "High Precision & AUC: Calibrated SVM achieves 96.55% precision (fake) and 99.50% ROC-AUC.",
        "Zero Data Leakage: Strict separation of training and test splits before TF-IDF fitting.",
        "Actionable Explainability: Combines ML token weights with human-readable safety advice.",
        "Production-Ready Stack: Modular Express REST API, Swagger docs, RBAC, and MongoDB."
    ])

    # 19. Future Enhancements
    s19 = prs.slides.add_slide(blank)
    add_header_bar(s19, "Future Enhancements", 19)
    add_bullets(s19, [
        "Transformer Models: Fine-tune RoBERTa / DeBERTa on modern multilingual job postings.",
        "External Verification: Integrate live WHOIS domain-age and corporate registry APIs.",
        "Browser Extension: One-click fraud scanning directly inside LinkedIn, Indeed, and Naukri."
    ])

    # 20. Conclusion
    s20 = prs.slides.add_slide(blank)
    add_header_bar(s20, "Conclusion", 20)
    add_bullets(s20, [
        "Delivered JobShield AI, a complete, secure, and tested AI-Based Fake Job Detection System.",
        "Demonstrated that Calibrated SVM with leakage-safe TF-IDF outperforms NB and RF on EMSCAD.",
        "Bridged the gap between statistical ML predictions and transparent user-facing risk analysis."
    ])

    # 21. References
    s21 = prs.slides.add_slide(blank)
    add_header_bar(s21, "IEEE & Academic References", 21)
    add_bullets(s21, [
        "[1] S. Vidros et al., \"Automatic Detection of Online Recruitment Frauds,\" Future Internet, 2017.",
        "[2] \"Reveal: Online Fake Job Advert Detection Application,\" IEEE DELCON 2022, DOI: 10.1109/DELCON54057.2022.9752784.",
        "[3] \"Effective Identification of Spam Jobs Postings,\" IEEE ICAIC 2022, DOI: 10.1109/ICAIC53980.2022.9897059.",
        "[4] \"Recruitment Scam Detection Using GRU,\" IEEE R10-HTC 2022, DOI: 10.1109/R10-HTC54060.2022.9929928.",
        "[5] \"Online Recruitment Fraud Detection,\" IEEE Access 2022, DOI: 10.1109/ACCESS.2022.3197225."
    ], font_size=15)

    # 22. Thank You Slide
    s22 = prs.slides.add_slide(blank)
    bg2 = s22.shapes.add_shape(1, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
    bg2.fill.solid()
    bg2.fill.fore_color.rgb = DARK
    bg2.line.fill.background()
    tb2 = s22.shapes.add_textbox(Inches(1.5), Inches(2.5), Inches(10.3), Inches(2.5))
    p_ty = tb2.text_frame.paragraphs[0]
    p_ty.alignment = PP_ALIGN.CENTER
    r_ty = p_ty.add_run()
    r_ty.text = "THANK YOU\n"
    r_ty.font.size = Pt(44)
    r_ty.font.bold = True
    r_ty.font.color.rgb = RGBColor(52, 211, 153)
    p_q = tb2.text_frame.add_paragraph()
    p_q.alignment = PP_ALIGN.CENTER
    r_q = p_q.add_run()
    r_q.text = "Questions & Live Demonstration"
    r_q.font.size = Pt(22)
    r_q.font.color.rgb = WHITE

    prs.save(PPT_OUT)
    print(f"[SUCCESS] Generated PPTX presentation: {PPT_OUT}")


if __name__ == "__main__":
    build_ppt()

