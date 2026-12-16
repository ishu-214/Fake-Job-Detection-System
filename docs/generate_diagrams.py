"""
Generates crisp vector-style architectural, DFD, UML, split, and wireframe diagrams
for the VeriHire AI Project Documentation (PDF/DOCX) and PowerPoint Presentation.
"""

import os
import shutil
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DIAG_DIR = os.path.join(BASE_DIR, "diagrams")
ML_REPORTS_DIR = os.path.join(os.path.dirname(BASE_DIR), "ml-service", "reports")

os.makedirs(DIAG_DIR, exist_ok=True)


def copy_ml_charts():
    for fname in [
        "eda_class_distribution.png",
        "model_comparison.png",
        "roc_curves.png",
        "best_confusion_matrix.png",
    ]:
        src = os.path.join(ML_REPORTS_DIR, fname)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(DIAG_DIR, fname))


def draw_box(ax, x, y, w, h, text, facecolor, edgecolor="none", textcolor="white", fontsize=9.5, bold=True):
    box = mpatches.FancyBboxPatch(
        (x, y), w, h,
        boxstyle="round,pad=0.02,rounding_size=0.03",
        facecolor=facecolor, edgecolor=edgecolor, linewidth=1.5
    )
    ax.add_patch(box)
    ax.text(
        x + w / 2, y + h / 2, text,
        ha="center", va="center", color=textcolor,
        fontsize=fontsize, fontweight="bold" if bold else "normal",
        wrap=True
    )


def draw_arrow(ax, x1, y1, x2, y2, color="#334155"):
    ax.annotate(
        "", xy=(x2, y2), xytext=(x1, y1),
        arrowprops=dict(arrowstyle="-|>,head_width=0.25,head_length=0.4", color=color, lw=1.6)
    )


def make_layered_architecture():
    fig, ax = plt.subplots(figsize=(9, 6.2))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 7.6)
    ax.axis("off")

    layers = [
        (6.4, "#1e3a8a", "PRESENTATION LAYER — React 18 + Vite + Tailwind CSS + Recharts (14 Pages)"),
        (5.3, "#2563eb", "API GATEWAY — Node.js + Express.js + JWT Auth + RBAC + Swagger/OpenAPI"),
        (4.2, "#7c3aed", "APPLICATION SERVICES — Auth, Job Analysis, History, Reporting, Admin Audit"),
        (3.1, "#0d9488", "PYTHON ML MICROSERVICE — Flask REST API (/predict, /model-metrics, /health)"),
        (2.0, "#16a34a", "NLP & ML ENGINE — Text Cleaning + TF-IDF (15,000 features) + Calibrated SVM"),
        (0.9, "#d97706", "EXPLAINABLE AI & RISK — Token Attribution + Rule-Based Fraud Indicators"),
        (0.0, "#334155", "PERSISTENCE — MongoDB (Users, JobAnalyses, ReportedJobs, AdminActivities) + Joblib"),
    ]
    for y, color, label in layers:
        draw_box(ax, 0.8, y, 8.4, 0.72, label, color, fontsize=9)
    for i in range(len(layers) - 1):
        y_top = layers[i][0]
        y_bot = layers[i + 1][0] + 0.72
        draw_arrow(ax, 5.0, y_top, 5.0, y_bot)

    plt.tight_layout()
    plt.savefig(os.path.join(DIAG_DIR, "fig_layered_architecture.png"), dpi=220, bbox_inches="tight")
    plt.close(fig)


def make_workflow_diagram():
    fig, ax = plt.subplots(figsize=(11, 3.2))
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 3.2)
    ax.axis("off")
    ax.text(6, 2.9, "End-to-End Fake Job Detection & Risk Analysis Workflow", ha="center", fontsize=12, fontweight="bold", color="#0f172a")

    steps = [
        (0.3, "#1e3a8a", "1. Job Input\nForm"),
        (2.2, "#2563eb", "2. Express\nValidation"),
        (4.1, "#7c3aed", "3. NLP Text\nCleaning"),
        (6.0, "#0d9488", "4. TF-IDF\nVectorization"),
        (7.9, "#16a34a", "5. ML Model\n(SVM Prob)"),
        (9.8, "#d97706", "6. Rule Risk\n+ Report"),
    ]
    for x, c, lbl in steps:
        draw_box(ax, x, 1.35, 1.55, 0.9, lbl, c, fontsize=8.5)
    for i in range(len(steps) - 1):
        draw_arrow(ax, steps[i][0] + 1.55, 1.8, steps[i + 1][0], 1.8)

    draw_box(ax, 1.8, 0.25, 3.8, 0.65, "ML Path: Calibrated SVM Probability + Token Signals", "#0f766e", fontsize=8.5)
    draw_box(ax, 6.2, 0.25, 4.0, 0.65, "Rule Path: Fees, PII, Webmail, URL Shorteners", "#b45309", fontsize=8.5)

    plt.tight_layout()
    plt.savefig(os.path.join(DIAG_DIR, "fig_workflow.png"), dpi=220, bbox_inches="tight")
    plt.close(fig)


def make_dfd_level0():
    fig, ax = plt.subplots(figsize=(9, 4.5))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 5)
    ax.axis("off")
    ax.text(5, 4.65, "Level 0 — Context Data Flow Diagram", ha="center", fontsize=12, fontweight="bold", color="#0f172a")

    draw_box(ax, 0.4, 2.0, 2.2, 1.0, "Job Seeker /\nAdministrator", "#1e293b", fontsize=9.5)
    draw_box(ax, 3.8, 1.8, 2.4, 1.4, "JobShield AI\nDetection\nPlatform", "#059669", fontsize=10)
    draw_box(ax, 7.4, 3.1, 2.2, 1.0, "Python ML\nService (SVM)", "#334155", fontsize=9.5)
    draw_box(ax, 7.4, 0.9, 2.2, 1.0, "MongoDB\nDatabase", "#334155", fontsize=9.5)

    draw_arrow(ax, 2.6, 2.7, 3.8, 2.7)
    ax.text(3.2, 2.85, "Job Posting / Login", ha="center", fontsize=8, color="#334155")
    draw_arrow(ax, 3.8, 2.2, 2.6, 2.2)
    ax.text(3.2, 1.95, "Verdict + Risk Report", ha="center", fontsize=8, color="#334155")

    draw_arrow(ax, 6.2, 2.8, 7.4, 3.5)
    ax.text(6.6, 3.45, "POST /predict", ha="center", fontsize=8, color="#334155")
    draw_arrow(ax, 6.2, 2.1, 7.4, 1.4)
    ax.text(6.6, 1.45, "CRUD / Audit", ha="center", fontsize=8, color="#334155")

    plt.tight_layout()
    plt.savefig(os.path.join(DIAG_DIR, "fig_dfd_level0.png"), dpi=220, bbox_inches="tight")
    plt.close(fig)


def make_dfd_level1():
    fig, ax = plt.subplots(figsize=(10, 4.6))
    ax.set_xlim(0, 11)
    ax.set_ylim(0, 4.8)
    ax.axis("off")
    ax.text(5.5, 4.45, "Level 1 — Subsystem Decomposition DFD", ha="center", fontsize=12, fontweight="bold", color="#0f172a")

    procs = [
        (0.5, "#2563eb", "1.0 Auth &\nRBAC"),
        (3.1, "#2563eb", "2.0 Input\nValidation"),
        (5.7, "#2563eb", "3.0 ML & Risk\nEngine"),
        (8.3, "#2563eb", "4.0 History &\nAdmin"),
    ]
    for x, c, lbl in procs:
        draw_box(ax, x, 2.6, 2.0, 1.1, lbl, c, fontsize=9)
    for i in range(len(procs) - 1):
        draw_arrow(ax, procs[i][0] + 2.0, 3.15, procs[i + 1][0], 3.15)

    stores = [
        (0.5, "D1: Users Collection"),
        (4.2, "D2: Trained SVM + TF-IDF"),
        (7.9, "D3: Analyses & Reports"),
    ]
    for x, lbl in stores:
        draw_box(ax, x, 0.6, 2.6, 0.85, lbl, "#334155", fontsize=8.5)

    draw_arrow(ax, 1.5, 2.6, 1.5, 1.45)
    draw_arrow(ax, 6.7, 1.45, 6.7, 2.6)
    draw_arrow(ax, 9.2, 2.6, 9.2, 1.45)

    plt.tight_layout()
    plt.savefig(os.path.join(DIAG_DIR, "fig_dfd_level1.png"), dpi=220, bbox_inches="tight")
    plt.close(fig)


def make_mongo_diagram():
    fig, ax = plt.subplots(figsize=(9, 3.4))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 3.5)
    ax.axis("off")
    ax.text(5, 3.1, "MongoDB Collections (database: jobshield_ai)", ha="center", fontsize=11.5, fontweight="bold", color="#0f172a")

    cols = [
        (0.3, 1.6, "#1e3a8a", "users\n(Auth, Roles, Prefs)"),
        (2.25, 1.6, "#0d9488", "jobanalyses\n(ML + Risk Indicators)"),
        (4.2, 1.6, "#dc2626", "reportedjobs\n(Scam Reports)"),
        (6.15, 1.6, "#d97706", "adminactivities\n(Audit Trail)"),
        (8.1, 1.6, "#7c3aed", "notifications\n(Alerts & Broadcast)"),
    ]
    for x, y, c, lbl in cols:
        draw_box(ax, x, y, 1.75, 1.0, lbl, c, fontsize=8)

    draw_arrow(ax, 2.05, 2.1, 2.25, 2.1)
    draw_arrow(ax, 4.0, 2.1, 4.2, 2.1)
    draw_arrow(ax, 5.95, 2.1, 6.15, 2.1)
    draw_arrow(ax, 7.9, 2.1, 8.1, 2.1)

    plt.tight_layout()
    plt.savefig(os.path.join(DIAG_DIR, "fig_mongodb.png"), dpi=220, bbox_inches="tight")
    plt.close(fig)


def make_split_diagram():
    fig, ax = plt.subplots(figsize=(9.5, 2.8))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 2.8)
    ax.axis("off")
    ax.text(5, 2.45, "Zero-Leakage Stratified Train / Test Split (EMSCAD: 17,599 Cleaned Rows)", ha="center", fontsize=11, fontweight="bold", color="#0f172a")

    draw_box(ax, 0.5, 1.0, 6.8, 0.9, "TRAINING SET — 80% (14,079 rows)\nTF-IDF Vectorizer Fitted Here Only + 3-Fold CV", "#2563eb", fontsize=9)
    draw_box(ax, 7.45, 1.0, 2.05, 0.9, "TEST SET — 20%\n(3,520 rows)\nOut-of-Sample Eval", "#16a34a", fontsize=8.5)
    ax.text(5, 0.45, "Stratified by fraudulent label (4.86% FAKE / 95.14% REAL) • random_state = 42", ha="center", fontsize=8.5, color="#475569")

    plt.tight_layout()
    plt.savefig(os.path.join(DIAG_DIR, "fig_stratified_split.png"), dpi=220, bbox_inches="tight")
    plt.close(fig)


def make_wireframe():
    fig, ax = plt.subplots(figsize=(9.5, 5.0))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 5.2)
    ax.axis("off")

    # Outer frame
    draw_box(ax, 0.2, 0.2, 9.6, 4.8, "", "#020617", edgecolor="#334155")
    # Sidebar
    draw_box(ax, 0.35, 0.35, 1.9, 4.5, "JobShield AI\n\n• Dashboard\n• Analyze Job\n• Batch Analyzer\n• History\n• Threat Feed\n• Notifications\n• Admin", "#0f172a", fontsize=8)
    # KPI Cards
    draw_box(ax, 2.45, 3.6, 1.7, 1.1, "Verdict\nFAKE", "#dc2626", fontsize=9)
    draw_box(ax, 4.3, 3.6, 1.7, 1.1, "Fake Prob\n95.18%", "#b45309", fontsize=9)
    draw_box(ax, 6.15, 3.6, 1.7, 1.1, "Risk Level\nHIGH", "#7c3aed", fontsize=9)
    draw_box(ax, 8.0, 3.6, 1.65, 1.1, "Rule Score\n65 / 100", "#0284c7", fontsize=9)
    # Lower Panels
    draw_box(ax, 2.45, 0.45, 4.5, 2.95, "Probability Breakdown Chart\n& ML TF-IDF Token Signals", "#0f172a", edgecolor="#1e293b", fontsize=9)
    draw_box(ax, 7.1, 0.45, 2.55, 2.95, "Rule-Based Risk\nIndicators & PDF\nReport Export", "#0f172a", edgecolor="#1e293b", fontsize=9)

    plt.tight_layout()
    plt.savefig(os.path.join(DIAG_DIR, "fig_wireframe.png"), dpi=220, bbox_inches="tight")
    plt.close(fig)


if __name__ == "__main__":
    copy_ml_charts()
    make_layered_architecture()
    make_workflow_diagram()
    make_dfd_level0()
    make_dfd_level1()
    make_mongo_diagram()
    make_split_diagram()
    make_wireframe()
    print("[SUCCESS] Generated all diagrams in", DIAG_DIR)
