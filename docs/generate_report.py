"""
Generates the complete Final Year Project Documentation in BOTH PDF and DOCX formats,
matching the exact academic structure, typography, color palette, callout boxes,
headers/footers, tables, diagrams, and section sequence of the reference document.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT, TA_RIGHT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, Image, KeepTogether
)

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DIAG_DIR = os.path.join(BASE_DIR, "diagrams")
PDF_OUT = os.path.join(BASE_DIR, "jobshield_ai_Project_Report.pdf")
DOCX_OUT = os.path.join(BASE_DIR, "jobshield_ai_Project_Report.docx")

NAVY = colors.HexColor("#1E3A8A")
DARK_SLATE = colors.HexColor("#1E293B")
MUTED_SLATE = colors.HexColor("#64748B")
ROW_ALT = colors.HexColor("#F1F5F9")
BLUE_BG = colors.HexColor("#EFF6FF")
BLUE_BORDER = colors.HexColor("#3B82F6")
AMBER_BG = colors.HexColor("#FEF3C7")
AMBER_BORDER = colors.HexColor("#D97706")
CODE_BG = colors.HexColor("#F8FAFC")
CODE_BORDER = colors.HexColor("#CBD5E1")


def draw_header_footer(canvas, doc):
    page_num = canvas.getPageNumber()
    if page_num == 1:
        return
    canvas.saveState()
    canvas.setFont("Helvetica", 8.5)
    canvas.setFillColor(MUTED_SLATE)
    canvas.drawRightString(A4[0] - 0.75 * inch, A4[1] - 0.5 * inch,
                           "Final Year Project Report | AI-Based Fake Job Detection System")
    canvas.drawCentredString(A4[0] / 2.0, 0.45 * inch, f"Page {page_num}")
    canvas.restoreState()


def build_pdf():
    doc = SimpleDocTemplate(
        PDF_OUT,
        pagesize=A4,
        leftMargin=0.85 * inch,
        rightMargin=0.85 * inch,
        topMargin=0.85 * inch,
        bottomMargin=0.85 * inch,
        title="AI-Based Fake Job Detection System - Project Report",
    )

    styles = getSampleStyleSheet()
    s_center_navy = ParagraphStyle("CenterNavy", parent=styles["Normal"], fontName="Helvetica-Bold",
                                   fontSize=11.5, textColor=NAVY, alignment=TA_CENTER, spaceAfter=4)
    s_center_sub = ParagraphStyle("CenterSub", parent=styles["Normal"], fontName="Helvetica",
                                  fontSize=9, textColor=MUTED_SLATE, alignment=TA_CENTER, spaceAfter=18)
    s_cover_title = ParagraphStyle("CoverTitle", parent=styles["Normal"], fontName="Helvetica-Bold",
                                   fontSize=17.5, leading=23, textColor=colors.HexColor("#0F172A"),
                                   alignment=TA_CENTER, spaceBefore=28, spaceAfter=24)
    s_cover_ital = ParagraphStyle("CoverItal", parent=styles["Normal"], fontName="Helvetica-Oblique",
                                  fontSize=10.5, leading=15, textColor=DARK_SLATE, alignment=TA_CENTER, spaceAfter=6)
    s_h1_num = ParagraphStyle("ChNum", parent=styles["Normal"], fontName="Helvetica-Bold",
                              fontSize=11.5, textColor=NAVY, spaceAfter=2)
    s_h1 = ParagraphStyle("ChTitle", parent=styles["Normal"], fontName="Helvetica-Bold",
                          fontSize=16, leading=20, textColor=colors.HexColor("#0F172A"), spaceAfter=10)
    s_sec_center = ParagraphStyle("SecCenter", parent=styles["Normal"], fontName="Helvetica-Bold",
                                  fontSize=14, textColor=NAVY, alignment=TA_CENTER, spaceAfter=14)
    s_h2 = ParagraphStyle("H2", parent=styles["Normal"], fontName="Helvetica-Bold",
                          fontSize=11.5, leading=15, textColor=NAVY, spaceBefore=12, spaceAfter=5)
    s_h3 = ParagraphStyle("H3", parent=styles["Normal"], fontName="Helvetica-Bold",
                          fontSize=10.5, leading=14, textColor=NAVY, spaceBefore=8, spaceAfter=4)
    s_body = ParagraphStyle("Body", parent=styles["Normal"], fontName="Helvetica",
                            fontSize=10, leading=14.5, textColor=DARK_SLATE, alignment=TA_JUSTIFY, spaceAfter=7)
    s_bullet = ParagraphStyle("Bullet", parent=s_body, leftIndent=16, bulletIndent=6, spaceAfter=4)
    s_cap = ParagraphStyle("Caption", parent=styles["Normal"], fontName="Helvetica-Oblique",
                           fontSize=9, textColor=MUTED_SLATE, alignment=TA_CENTER, spaceBefore=4, spaceAfter=10)
    s_tbl_cap = ParagraphStyle("TblCap", parent=styles["Normal"], fontName="Helvetica-Bold",
                               fontSize=9.5, textColor=DARK_SLATE, alignment=TA_CENTER, spaceBefore=8, spaceAfter=5)
    s_code = ParagraphStyle("Code", parent=styles["Normal"], fontName="Courier",
                            fontSize=8.5, leading=11.5, textColor=DARK_SLATE)

    def add_hr():
        t = Table([[""]], colWidths=[3.2 * inch], rowHeights=[2])
        t.setStyle(TableStyle([("LINEABOVE", (0, 0), (-1, -1), 1.5, colors.HexColor("#CBD5E1"))]))
        t.hAlign = "LEFT"
        return t

    def add_table(headers, rows, col_widths):
        data = [headers] + rows
        styled_data = []
        for r_idx, row in enumerate(data):
            p_style = ParagraphStyle("TH" if r_idx == 0 else "TD", parent=styles["Normal"],
                                     fontName="Helvetica-Bold" if r_idx == 0 else "Helvetica",
                                     fontSize=8.8, leading=12,
                                     textColor=colors.white if r_idx == 0 else DARK_SLATE)
            styled_data.append([Paragraph(str(c), p_style) for c in row])
        t = Table(styled_data, colWidths=col_widths, repeatRows=1)
        cmds = [
            ("BACKGROUND", (0, 0), (-1, 0), DARK_SLATE),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("LEFTPADDING", (0, 0), (-1, -1), 7),
            ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ]
        for r_idx in range(1, len(styled_data)):
            if r_idx % 2 == 0:
                cmds.append(("BACKGROUND", (0, r_idx), (-1, r_idx), ROW_ALT))
        t.setStyle(TableStyle(cmds))
        return t

    def add_callout(title, body_text, bg=BLUE_BG, border=BLUE_BORDER, title_color=NAVY):
        p_t = Paragraph(f"<b>{title}</b>", ParagraphStyle("CT", parent=s_body, textColor=title_color, spaceAfter=3))
        p_b = Paragraph(body_text, ParagraphStyle("CB", parent=s_body, fontSize=9.3, leading=13, spaceAfter=0))
        t = Table([[p_t], [p_b]], colWidths=[6.55 * inch])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), bg),
            ("BOX", (0, 0), (-1, -1), 1, border),
            ("TOPPADDING", (0, 0), (-1, -1), 7),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ("LEFTPADDING", (0, 0), (-1, -1), 10),
            ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ]))
        return t

    def add_code_box(lines):
        txt = "<br/>".join(lines)
        p = Paragraph(txt, s_code)
        t = Table([[p]], colWidths=[6.55 * inch])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), CODE_BG),
            ("BOX", (0, 0), (-1, -1), 0.8, CODE_BORDER),
            ("TOPPADDING", (0, 0), (-1, -1), 7),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ("LEFTPADDING", (0, 0), (-1, -1), 10),
            ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ]))
        return t

    def add_fig(filename, caption, width_in=5.8):
        path = os.path.join(DIAG_DIR, filename)
        if not os.path.exists(path):
            return Spacer(1, 4)
        img = Image(path)
        aspect = img.imageHeight / float(img.imageWidth)
        img.drawWidth = width_in * inch
        img.drawHeight = width_in * aspect * inch
        return KeepTogether([img, Paragraph(caption, s_cap)])

    story = []

    # --- PAGE 1: COVER PAGE ---
    story.append(Spacer(1, 0.3 * inch))
    story.append(Paragraph("DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING", s_center_navy))
    story.append(Paragraph("COLLEGE OF ENGINEERING AND TECHNOLOGY", s_center_navy))
    story.append(Paragraph("AFFILIATED TO STATE TECHNOLOGICAL UNIVERSITY | ACCREDITED BY NAAC 'A+'", s_center_sub))
    story.append(Spacer(1, 0.35 * inch))
    story.append(Paragraph(
        "AI-BASED FAKE JOB DETECTION SYSTEM USING NLP,<br/>MACHINE LEARNING, AND EXPLAINABLE RISK ANALYSIS",
        s_cover_title
    ))
    story.append(Paragraph("A Comprehensive Project Report Submitted in Partial Fulfillment of the<br/>Requirements for the Award of the Degree of", s_cover_ital))
    story.append(Paragraph("BACHELOR OF TECHNOLOGY<br/>IN<br/>COMPUTER SCIENCE AND ENGINEERING", s_center_navy))
    story.append(Spacer(1, 0.7 * inch))

    sub_left = Paragraph(
        "<font color='#1E3A8A'><b>SUBMITTED BY:</b></font><br/>"
        "Student Researcher 1 (Reg No: 2023CS101)<br/>"
        "Student Researcher 2 (Reg No: 2023CS102)<br/>"
        "Student Researcher 3 (Reg No: 2023CS103)",
        ParagraphStyle("SL", parent=s_body, alignment=TA_LEFT, leading=15)
    )
    sub_right = Paragraph(
        "<font color='#1E3A8A'><b>UNDER THE GUIDANCE OF:</b></font><br/>"
        "Dr. Project Supervisor, M.E., Ph.D.<br/>"
        "Associate Professor<br/>"
        "Department of Computer Science &amp; Engineering",
        ParagraphStyle("SR", parent=s_body, alignment=TA_RIGHT, leading=15)
    )
    cover_tbl = Table([[sub_left, sub_right]], colWidths=[3.3 * inch, 3.3 * inch])
    cover_tbl.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP")]))
    story.append(cover_tbl)
    story.append(Spacer(1, 0.9 * inch))
    story.append(Paragraph("<b>DECEMBER 2026<br/>ACADEMIC YEAR 2026–2027</b>",
                           ParagraphStyle("CBot", parent=s_body, alignment=TA_CENTER, textColor=DARK_SLATE)))
    story.append(PageBreak())

    # --- PAGE 2: BONAFIDE CERTIFICATE ---
    story.append(Paragraph("BONAFIDE CERTIFICATE", s_sec_center))
    story.append(Paragraph(
        "Certified that this project report titled <b>“AI-BASED FAKE JOB DETECTION SYSTEM USING NLP, "
        "MACHINE LEARNING, AND EXPLAINABLE RISK ANALYSIS”</b> is the bonafide work of "
        "<b>Student Researcher 1 (2023CS101), Student Researcher 2 (2023CS102), and Student Researcher 3 (2023CS103)</b> "
        "who carried out the project work under my supervision in partial fulfillment of the requirements "
        "for the award of the degree of Bachelor of Technology in Computer Science and Engineering during "
        "the academic year 2026–2027.", s_body))
    story.append(Spacer(1, 0.8 * inch))
    sig_tbl = Table([
        [Paragraph("<b>SUPERVISOR / PROJECT GUIDE</b><br/><br/><br/>________________________<br/>Dr. Project Supervisor, Ph.D.<br/>Associate Professor<br/>Dept. of Computer Science &amp; Engg.", s_body),
         Paragraph("<b>HEAD OF THE DEPARTMENT</b><br/><br/><br/>________________________<br/>Dr. Head of Department, Ph.D.<br/>Professor &amp; Head<br/>Dept. of Computer Science &amp; Engg.", s_body)],
        [Spacer(1, 0.5 * inch), Spacer(1, 0.5 * inch)],
        [Paragraph("<b>INTERNAL EXAMINER</b><br/><br/><br/>________________________<br/><b>Date:</b>", s_body),
         Paragraph("<b>EXTERNAL EXAMINER</b><br/><br/><br/>________________________<br/><b>Date:</b>", s_body)],
    ], colWidths=[3.3 * inch, 3.3 * inch])
    story.append(sig_tbl)
    story.append(PageBreak())

    # --- PAGE 3: DECLARATION ---
    story.append(Paragraph("DECLARATION", s_sec_center))
    story.append(Paragraph(
        "We hereby declare that the project work entitled <b>“AI-BASED FAKE JOB DETECTION SYSTEM USING NLP, "
        "MACHINE LEARNING, AND EXPLAINABLE RISK ANALYSIS”</b> submitted to the Department of Computer Science and "
        "Engineering, College of Engineering and Technology, in partial fulfillment of the requirements for the "
        "award of the degree of Bachelor of Technology in Computer Science and Engineering, is a record of original "
        "work done by us under the supervision of Dr. Project Supervisor, Associate Professor, Department of "
        "Computer Science and Engineering.", s_body))
    story.append(Paragraph(
        "We further declare that this work has not formed the basis for the award of any other Degree, "
        "Diploma, Associateship, Fellowship, or other similar title in this or any other University or "
        "Institution of higher learning.", s_body))
    story.append(Spacer(1, 0.6 * inch))
    dec_tbl = Table([[
        Paragraph("Place: Campus<br/>Date: 16 December 2026", s_body),
        Paragraph("1. Student Researcher 1 (2023CS101)<br/><br/>2. Student Researcher 2 (2023CS102)<br/><br/>3. Student Researcher 3 (2023CS103)", s_body)
    ]], colWidths=[3.3 * inch, 3.3 * inch])
    story.append(dec_tbl)
    story.append(PageBreak())

    # --- PAGE 4: ACKNOWLEDGEMENTS ---
    story.append(Paragraph("ACKNOWLEDGEMENTS", s_sec_center))
    for p in [
        "We express our profound sense of gratitude and respect to our revered Principal for providing state-of-the-art computational infrastructure and fostering an inspiring academic environment that nurtured this project.",
        "We extend our sincere thanks to Dr. Head of Department, Head of the Department of Computer Science and Engineering, for their valuable guidance, encouragement, and administrative support throughout the development of this system.",
        "We are deeply indebted to our esteemed project supervisor, Dr. Project Supervisor, Associate Professor, Department of Computer Science and Engineering, whose relentless technical guidance, insights in Natural Language Processing and software security, constructive criticism, and constant encouragement paved the way for the successful completion of this final year project.",
        "We also convey our sincere thanks to all faculty members, technical laboratory assistants, and staff members of the Department of Computer Science and Engineering for their direct and indirect cooperation. Lastly, we thank our parents and fellow peers for their unwavering moral support and understanding throughout our academic journey."
    ]:
        story.append(Paragraph(p, s_body))
    story.append(PageBreak())

    # --- PAGE 5: ABSTRACT ---
    story.append(Paragraph("ABSTRACT", s_sec_center))
    story.append(Paragraph(
        "Online recruitment platforms have become the primary channel for talent acquisition, yet they are increasingly exploited by fraudsters publishing deceptive job advertisements to harvest personal information, steal money via advance-fee schemes, or recruit unwitting money mules. Existing job portals rely heavily on reactive user reporting and lack automated, transparent, real-time screening mechanisms that evaluate both linguistic deception and structural risk attributes.",
        s_body))
    story.append(Paragraph(
        "This project develops JobShield AI, a complete, full-stack AI-Based Fake Job Detection System that integrates a React.js dashboard, a Node.js and Express.js REST API backend with JWT authentication and role-based access control, a MongoDB persistence layer, and a decoupled Python Flask Machine Learning microservice. Using the publicly available Employment Scam Aegean Dataset (EMSCAD), comprising 17,880 real-world job advertisements (17,599 after deduplication; 16,743 real and 856 fraudulent), the ML pipeline performs HTML stripping, URL/email normalization, and TF-IDF vectorization (15,000 unigram and bigram features) fitted strictly on the 80% stratified training split to prevent data leakage. Four classification algorithms—Logistic Regression, Multinomial Naive Bayes, Random Forest, and Calibrated Support Vector Machine (LinearSVC)—are trained with class-imbalance handling and compared on the held-out 3,520-sample test set.",
        s_body))
    story.append(Paragraph(
        "Experimental results demonstrate that the Calibrated Support Vector Machine achieves the strongest overall balance with 98.98% accuracy, 96.55% precision on the fraudulent class, 81.87% recall, 88.61% F1-score on the fraudulent class, and 99.50% ROC-AUC. To ensure transparency, the platform pairs ML probabilities and TF-IDF token attribution with a distinct rule-based risk analysis module that detects upfront payment demands, sensitive personal information requests, free consumer webmail domains, URL shorteners, and missing requirements, while explicitly noting that no external corporate registry verification is integrated. All modules—including analysis history, suspicious job reporting, downloadable reports, and admin analytics—are verified by automated unit and live end-to-end integration tests.",
        s_body))
    story.append(Paragraph(
        "<b>Keywords:</b> Fake Job Detection, Online Recruitment Fraud, EMSCAD, TF-IDF, Support Vector Machine, Explainable AI, Risk Analysis, React.js, Express.js, MongoDB.",
        s_body))
    story.append(PageBreak())

    # --- PAGE 6: TABLE OF CONTENTS ---
    story.append(Paragraph("TABLE OF CONTENTS", s_sec_center))
    toc_rows = [
        ["Bonafide Certificate", "2"],
        ["Declaration", "3"],
        ["Acknowledgements", "4"],
        ["Abstract", "5"],
        ["List of Figures & List of Tables", "7"],
        ["List of Abbreviations", "8"],
        ["<b>CHAPTER 1: INTRODUCTION</b>", "<b>9</b>"],
        ["    1.1 Background & Online Recruitment Fraud Context", "9"],
        ["    1.2 Problems in Existing Approaches", "9"],
        ["    1.3 Problem Statement & Research Questions", "9"],
        ["    1.4 Project Objectives", "10"],
        ["    1.5 Scope and Delimitations", "10"],
        ["    1.6 Organization of the Report", "10"],
        ["<b>CHAPTER 2: LITERATURE REVIEW</b>", "<b>11</b>"],
        ["    2.1 Online Recruitment Fraud and EMSCAD", "11"],
        ["    2.2 NLP and TF-IDF Classification", "11"],
        ["    2.3 Deep Learning & Contextual Features", "11"],
        ["    2.4 Class Imbalance & Evaluation Pitfalls", "11"],
        ["    2.5 Explainable AI & Rule-Based Risk Analysis", "12"],
        ["    2.6 Identification of Research Gaps", "12"],
        ["<b>CHAPTER 3: SYSTEM REQUIREMENTS SPECIFICATION (SRS)</b>", "<b>13</b>"],
        ["    3.1 Overview and Operational Context", "13"],
        ["    3.2 Functional Requirements (FR-01 to FR-10)", "13"],
        ["    3.3 Non-Functional Requirements", "14"],
        ["    3.4 Hardware & Software Specifications", "14"],
        ["<b>CHAPTER 4: SYSTEM ARCHITECTURE & DETAILED DESIGN</b>", "<b>16</b>"],
        ["    4.1 High-Level Architecture Overview", "16"],
        ["    4.2 Data Flow Diagrams (DFD Level 0 & Level 1)", "17"],
        ["    4.3 Core Module Decomposition", "18"],
        ["    4.4 Explainable AI vs. Rule-Based Risk Pipeline", "18"],
        ["    4.5 Database Design & REST API Design", "19"],
        ["    4.6 Graphical User Interface Architecture", "20"],
        ["<b>CHAPTER 5: IMPLEMENTATION & ALGORITHMIC DETAILS</b>", "<b>21</b>"],
        ["    5.1 NLP Preprocessing & TF-IDF Feature Engineering", "21"],
        ["    5.2 Mathematical Formulations & Formal Pseudocode", "22"],
        ["    5.3 Model Configuration & Source Walkthrough", "23"],
        ["<b>CHAPTER 6: EXPERIMENTAL SETUP & EVALUATION METHODOLOGY</b>", "<b>24</b>"],
        ["    6.1 Dataset Description (EMSCAD)", "24"],
        ["    6.2 Leakage Safeguards & Class Imbalance Handling", "24"],
        ["    6.3 Evaluation Metrics", "25"],
        ["<b>CHAPTER 7: RESULTS, EVALUATION & DISCUSSION</b>", "<b>26</b>"],
        ["    7.1 Model Comparison Results", "26"],
        ["    7.2 Confusion Matrix & ROC Analysis", "27"],
        ["    7.3 Explainability & Live E2E Findings", "28"],
        ["<b>CHAPTER 8: CONCLUSION & FUTURE SCOPE</b>", "<b>29</b>"],
        ["<b>REFERENCES</b>", "<b>30</b>"],
        ["<b>APPENDICES (A: Setup Guide, B: .env, C: Test Suite)</b>", "<b>31</b>"],
    ]
    toc_tbl = Table(
        [[Paragraph(r[0], s_body), Paragraph(r[1], ParagraphStyle("TR", parent=s_body, alignment=TA_RIGHT))] for r in toc_rows],
        colWidths=[5.8 * inch, 0.7 * inch]
    )
    toc_tbl.setStyle(TableStyle([("TOPPADDING", (0, 0), (-1, -1), 1.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5)]))
    story.append(toc_tbl)
    story.append(PageBreak())

    # --- PAGE 7: LIST OF FIGURES & LIST OF TABLES ---
    story.append(Paragraph("LIST OF FIGURES", s_sec_center))
    figs = [
        ["Figure 4.1", "Layered System Architecture of the JobShield AI Platform"],
        ["Figure 4.2", "End-to-End Fake Job Detection & Risk Analysis Workflow"],
        ["Figure 4.3", "Data Flow Diagram Level 0 (Context Diagram)"],
        ["Figure 4.4", "Data Flow Diagram Level 1 (Subsystem Decomposition)"],
        ["Figure 4.5", "MongoDB Collections Schema Overview"],
        ["Figure 4.6", "Dashboard Layout Wireframe"],
        ["Figure 6.1", "EMSCAD Class Distribution After Deduplication"],
        ["Figure 6.2", "Zero-Leakage 80/20 Stratified Train/Test Split"],
        ["Figure 7.1", "Model Performance Comparison on EMSCAD Test Set"],
        ["Figure 7.2", "ROC Curves Across Evaluated Classifiers"],
        ["Figure 7.3", "Confusion Matrix — Calibrated Support Vector Machine"],
    ]
    story.append(add_table(["Figure No.", "Title"], figs, [1.2 * inch, 5.4 * inch]))
    story.append(Spacer(1, 0.25 * inch))
    story.append(Paragraph("LIST OF TABLES", s_sec_center))
    tbls = [
        ["Table 2.1", "Comparison of Prior Work and the Proposed System"],
        ["Table 3.1", "Functional Requirements Specification (FR-01 to FR-10)"],
        ["Table 3.2", "Recommended Hardware Configuration"],
        ["Table 3.3", "Software Environment and Library Dependencies"],
        ["Table 4.1", "Backend & ML Module Decomposition"],
        ["Table 4.2", "MongoDB Collections and Purpose"],
        ["Table 4.3", "REST API Endpoints Overview"],
        ["Table 5.1", "Model Hyperparameter Configuration Summary"],
        ["Table 5.2", "React Dashboard Pages and Responsibilities"],
        ["Table 7.1", "Model Evaluation Results on EMSCAD Held-Out Test Set (n = 3,520)"],
        ["Table C.1", "Automated Test Suite & Verification Overview"],
    ]
    story.append(add_table(["Table No.", "Title"], tbls, [1.2 * inch, 5.4 * inch]))
    story.append(PageBreak())

    # --- PAGE 8: LIST OF ABBREVIATIONS ---
    story.append(Paragraph("LIST OF ABBREVIATIONS", s_sec_center))
    abbrs = [
        ["API", "Application Programming Interface"],
        ["AUC", "Area Under the Receiver Operating Characteristic Curve"],
        ["CORS", "Cross-Origin Resource Sharing"],
        ["CRUD", "Create, Read, Update, Delete"],
        ["DFD", "Data Flow Diagram"],
        ["EMSCAD", "Employment Scam Aegean Dataset"],
        ["F1", "Harmonic Mean of Precision and Recall"],
        ["HTML", "HyperText Markup Language"],
        ["HTTP", "HyperText Transfer Protocol"],
        ["IEEE", "Institute of Electrical and Electronics Engineers"],
        ["JWT", "JSON Web Token"],
        ["LR", "Logistic Regression"],
        ["ML", "Machine Learning"],
        ["MNB", "Multinomial Naive Bayes"],
        ["NLP", "Natural Language Processing"],
        ["ODM", "Object Data Modeling (Mongoose)"],
        ["ORF", "Online Recruitment Fraud"],
        ["PII", "Personally Identifiable Information"],
        ["RBAC", "Role-Based Access Control"],
        ["REST", "Representational State Transfer"],
        ["RF", "Random Forest"],
        ["ROC", "Receiver Operating Characteristic"],
        ["SVM", "Support Vector Machine"],
        ["TF-IDF", "Term Frequency–Inverse Document Frequency"],
        ["UI / UX", "User Interface / User Experience"],
        ["URL", "Uniform Resource Locator"],
        ["XAI", "Explainable Artificial Intelligence"],
    ]
    story.append(add_table(["Abbreviation", "Full Form"], abbrs, [1.5 * inch, 5.1 * inch]))
    story.append(PageBreak())

    # --- CHAPTER 1: INTRODUCTION ---
    story.append(Paragraph("CHAPTER 1", s_h1_num))
    story.append(Paragraph("INTRODUCTION", s_h1))
    story.append(add_hr())
    story.append(Spacer(1, 8))
    story.append(Paragraph("1.1 Background & Online Recruitment Fraud Context", s_h2))
    story.append(Paragraph(
        "Digital job boards and professional networking platforms have transformed global hiring by enabling employers to reach millions of candidates instantaneously. However, this openness has also given rise to Online Recruitment Fraud (ORF), in which malicious actors publish fabricated job listings under the guise of legitimate organizations. Victims of recruitment scams face severe consequences including financial loss through advance-fee or fake equipment schemes, identity theft via unauthorized collection of government IDs and bank details, and inadvertent participation in money-laundering operations.", s_body))
    story.append(Paragraph(
        "Natural Language Processing (NLP) and supervised Machine Learning (ML) offer an automated defense by learning subtle linguistic and structural patterns that distinguish fraudulent postings from genuine career opportunities. When paired with transparent rule-based risk heuristics, an AI-based detection system can warn job seekers before they submit sensitive personal data or pay fraudulent fees.", s_body))

    story.append(Paragraph("1.2 Problems in Existing Approaches", s_h2))
    for b in [
        "<b>Reactive moderation:</b> Most job boards remove scam listings only after multiple users report them, leaving early applicants exposed.",
        "<b>Accuracy-only evaluation on imbalanced data:</b> Because fraudulent postings represent less than 5% of real-world corpora such as EMSCAD, naive models that predict every job as real achieve >95% accuracy while failing to catch scams.",
        "<b>Data leakage in academic prototypes:</b> Many existing scripts fit TF-IDF vectorizers on the entire dataset before splitting, inflating test metrics.",
        "<b>Black-box predictions without actionable risk context:</b> Users are rarely shown which terms or metadata red flags (e.g., free webmail contacts, URL shorteners, upfront fee requests) triggered a warning.",
        "<b>Lack of production full-stack integration:</b> Research notebooks rarely provide authentication, persistent scan history, downloadable reports, and administrator review workflows."
    ]:
        story.append(Paragraph(f"• {b}", s_bullet))

    story.append(Paragraph("1.3 Problem Statement & Research Questions", s_h2))
    story.append(Paragraph(
        "The core problem addressed in this project is the absence of a secure, leakage-safe, explainable, and production-ready full-stack web platform capable of accurately detecting fraudulent job postings under severe class imbalance while presenting clear, verifiable risk evidence to both job seekers and platform administrators.", s_body))
    story.append(add_callout(
        "Central Research Question",
        "\"How effectively can a leakage-safe TF-IDF machine learning pipeline, combined with explicit rule-based fraud heuristics, classify fraudulent job postings on an imbalanced real-world corpus and deliver explainable risk scores inside a full-stack web application?\""
    ))

    story.append(Paragraph("1.4 Project Objectives", s_h2))
    for idx, obj in enumerate([
        "<b>Dataset Curation & Preprocessing:</b> Acquire and clean the EMSCAD dataset (17,880 rows), handle missing values, remove duplicates, and normalize HTML, URLs, emails, and phone numbers.",
        "<b>Zero-Leakage ML Pipeline:</b> Perform an 80/20 stratified split prior to fitting TF-IDF vectorization, and train/compare Logistic Regression, Multinomial Naive Bayes, Random Forest, and Calibrated SVM.",
        "<b>Explainable AI & Risk Analysis:</b> Pair ML class probabilities and TF-IDF token contributions with a distinct rule-based heuristic analyzer for upfront fees, PII requests, webmail domains, and suspicious URLs.",
        "<b>Modular Full-Stack Architecture:</b> Build a React.js frontend, Node.js/Express.js REST API with JWT + bcrypt + RBAC + Swagger, MongoDB persistence, and an isolated Python Flask ML microservice.",
        "<b>End-to-End Verification:</b> Validate every module through automated Python pytest, Node.js Jest/Supertest, and live integration tests."
    ], 1):
        story.append(Paragraph(f"{idx}. {obj}", s_bullet))

    story.append(Paragraph("1.5 Scope and Delimitations", s_h2))
    story.append(Paragraph(
        "JobShield AI analyzes English-language job postings using text and metadata attributes provided by the user. It distinguishes ML classification probabilities from rule-based risk indicators and explicitly discloses that no external corporate registry or WHOIS domain-ownership API is integrated. Therefore, the system never claims that a company has been independently verified.", s_body))

    story.append(Paragraph("1.6 Organization of the Report", s_h2))
    story.append(Paragraph(
        "Chapter 2 reviews IEEE and foundational literature on online recruitment fraud. Chapter 3 specifies system requirements. Chapter 4 details the architecture, DFDs, database schemas, and REST APIs. Chapter 5 presents implementation and algorithmic details. Chapter 6 describes the experimental setup, Chapter 7 discusses evaluation results, and Chapter 8 concludes with limitations and future enhancements.", s_body))
    story.append(PageBreak())

    # --- CHAPTER 2: LITERATURE REVIEW ---
    story.append(Paragraph("CHAPTER 2", s_h1_num))
    story.append(Paragraph("LITERATURE REVIEW", s_h1))
    story.append(add_hr())
    story.append(Spacer(1, 8))
    story.append(Paragraph("2.1 Online Recruitment Fraud and EMSCAD", s_h2))
    story.append(Paragraph(
        "Vidros et al. (2016, 2017) formalized Online Recruitment Fraud (ORF) as a distinct cybersecurity and text-classification challenge and introduced the Employment Scam Aegean Dataset (EMSCAD), containing 17,880 manually annotated job advertisements (17,014 legitimate and 866 fraudulent) [1], [2]. Their foundational work demonstrated that combining linguistic cues with structural attributes such as company profile presence and telecommuting flags significantly improves scam detection.", s_body))

    story.append(Paragraph("2.2 NLP and TF-IDF Classification", s_h2))
    story.append(Paragraph(
        "Multiple IEEE studies have benchmarked traditional machine learning classifiers paired with TF-IDF text representations on EMSCAD. Studies presented at IEEE DELCON 2022 [3] and IEEE ICAC3N 2022 [4] evaluated Logistic Regression, Naive Bayes, Random Forest, and Support Vector Machines, showing that linear and ensemble classifiers achieve strong precision and recall when text fields are unified and weighted appropriately. Research at IEEE ICAIC 2022 [5] further highlighted the importance of employer-defined linguistic features in isolating deceptive descriptions.", s_body))

    story.append(Paragraph("2.3 Deep Learning & Contextual Features", s_h2))
    story.append(Paragraph(
        "Sequence models such as Gated Recurrent Units (GRU) have been explored in IEEE R10-HTC 2022 [6] to capture long-range semantic dependencies in job descriptions. Similarly, an IEEE Access 2022 study [7] investigated contextual industry features across recruitment datasets, noting that domain-specific metadata helps generalize across sectors. While deep neural networks offer strong representation power, they require substantially higher compute resources and lack direct token-level interpretability compared to linear TF-IDF models.", s_body))

    story.append(Paragraph("2.4 Class Imbalance & Evaluation Pitfalls", s_h2))
    story.append(Paragraph(
        "As emphasized in IEEE ICoICT 2021 [8], EMSCAD exhibits an approximate 20:1 class imbalance (95.16% real vs. 4.84% fake). Evaluating models using overall accuracy alone is misleading; precision, recall, F1-score on the minority fraudulent class, confusion matrices, and ROC-AUC are essential for measuring real-world fraud-catching utility.", s_body))

    story.append(Paragraph("2.5 Explainable AI & Rule-Based Risk Analysis", s_h2))
    story.append(Paragraph(
        "Purely statistical classifiers can miss explicit domain red flags in newly coined scam templates—such as requests for cryptocurrency deposits, gift cards, or Telegram-only interviews—while users require human-understandable reasons to trust an alert. Combining ML token attribution with deterministic rule-based risk indicators bridges this gap.", s_body))

    story.append(Paragraph("2.6 Identification of Research Gaps", s_h2))
    story.append(Paragraph("Table 2.1 summarizes how the proposed JobShield AI platform addresses key gaps in prior work.", s_body))
    story.append(Paragraph("Table 2.1: Comparison of Prior Work and the Proposed System", s_tbl_cap))
    story.append(add_table(
        ["Aspect", "Typical Prior Work", "Proposed JobShield AI System"],
        [
            ["Evaluation Focus", "Often emphasizes overall accuracy", "Evaluates Precision, Recall, F1 (Fake), ROC-AUC & Confusion Matrix"],
            ["Data Leakage Control", "TF-IDF sometimes fit before splitting", "Stratified 80/20 split BEFORE TF-IDF fitting on train only"],
            ["Explainability", "Black-box class label only", "ML token attribution + separate rule-based risk indicators"],
            ["Verification Honesty", "Assumes company legitimacy", "Explicitly discloses no external corporate registry API"],
            ["System Delivery", "Standalone Jupyter Notebook", "React + Node/Express + MongoDB + Python Flask API + Swagger"],
        ],
        [1.5 * inch, 2.3 * inch, 2.8 * inch]
    ))
    story.append(PageBreak())

    # --- CHAPTER 3: SYSTEM REQUIREMENTS SPECIFICATION ---
    story.append(Paragraph("CHAPTER 3", s_h1_num))
    story.append(Paragraph("SYSTEM REQUIREMENTS SPECIFICATION (SRS)", s_h1))
    story.append(add_hr())
    story.append(Spacer(1, 8))
    story.append(Paragraph("3.1 Overview and Operational Context", s_h2))
    story.append(Paragraph(
        "The platform serves two user roles. A standard User (Job Analyst) registers, logs in, submits job postings for AI fraud analysis, inspects risk scores and explainability charts, downloads audit reports, searches/deletes history, and reports suspicious postings. An Administrator monitors system-wide analytics, manages user account status, reviews reported jobs, and inspects ML model performance.", s_body))

    story.append(Paragraph("3.2 Functional Requirements (FR-01 to FR-10)", s_h2))
    story.append(Paragraph("Table 3.1: Functional Requirements Specification", s_tbl_cap))
    story.append(add_table(
        ["Req ID", "Module", "Description", "Priority"],
        [
            ["FR-01", "Auth & RBAC", "Register/login with bcrypt hashing, JWT tokens, forgot/reset password, User/Admin roles", "High"],
            ["FR-02", "Job Input Form", "Capture title, company, recruiter, salary, location, URL, email, description, requirements", "High"],
            ["FR-03", "ML Classification", "Clean text, apply TF-IDF, predict REAL/FAKE with confidence via Python Flask API", "High"],
            ["FR-04", "Risk Analysis", "Detect upfront fees, PII requests, free webmail, URL shorteners, missing fields", "High"],
            ["FR-05", "Risk Dashboard", "Display fake/real probability charts, risk level badge, ML tokens, and limitations", "High"],
            ["FR-06", "Job History", "Save analyses to MongoDB; search, filter by prediction/risk, view, and delete", "High"],
            ["FR-07", "Job Reporting", "Allow users to report suspicious job postings and track review status", "Medium"],
            ["FR-08", "Admin Console", "View user/prediction stats, activate/deactivate users, review/update reports", "High"],
            ["FR-09", "Report Export", "Generate downloadable TXT and print-ready PDF analysis reports", "Medium"],
            ["FR-10", "API Docs", "Expose interactive Swagger/OpenAPI documentation at /api-docs", "Medium"],
        ],
        [0.75 * inch, 1.2 * inch, 3.85 * inch, 0.8 * inch]
    ))

    story.append(Paragraph("3.3 Non-Functional Requirements", s_h2))
    for b in [
        "<b>Security:</b> Passwords hashed with bcrypt (12 salt rounds), JWT bearer authentication, Helmet HTTP headers, CORS restrictions, and input validation via express-validator.",
        "<b>Separation of Concerns:</b> React communicates solely with Node.js/Express; ML logic resides exclusively in the Python microservice.",
        "<b>Reproducibility:</b> Fixed random_state=42, deterministic stratified splits, and serialized joblib model artifacts.",
        "<b>Usability:</b> Responsive dark-themed security dashboard for desktop and mobile viewports."
    ]:
        story.append(Paragraph(f"• {b}", s_bullet))

    story.append(Paragraph("3.4 Hardware & Software Specifications", s_h2))
    story.append(Paragraph("Table 3.2: Recommended Hardware Configuration", s_tbl_cap))
    story.append(add_table(
        ["Component", "Minimum", "Recommended"],
        [
            ["Processor", "Dual-core 2.0 GHz (x64)", "Quad-core 3.0 GHz+"],
            ["Memory", "8 GB RAM", "16 GB RAM"],
            ["Storage", "2 GB free space", "10 GB free space"],
            ["OS", "Windows 10 / Linux / macOS", "Windows 11 + VS Code"],
        ],
        [1.5 * inch, 2.5 * inch, 2.6 * inch]
    ))
    story.append(Paragraph("Table 3.3: Software Environment and Library Dependencies", s_tbl_cap))
    story.append(add_table(
        ["Layer", "Technology / Package", "Version", "Role"],
        [
            ["Frontend", "React, Vite, Tailwind CSS, Recharts, Axios", "React 18.3 / Vite 6", "Interactive UI & charts"],
            ["Backend", "Node.js, Express, Mongoose, JWT, bcryptjs", "Node 24 / Express 4.21", "REST API & RBAC"],
            ["API Docs", "swagger-jsdoc, swagger-ui-express", "6.2 / 5.0", "OpenAPI 3.0 docs"],
            ["Database", "MongoDB Community Server", "9.0", "Document persistence"],
            ["ML Service", "Python, Flask, Scikit-learn, Pandas, NumPy", "Python 3.14 / sklearn 1.10", "NLP & ML prediction"],
            ["Testing", "pytest, Jest, Supertest, mongodb-memory-server", "Latest", "Automated QA"],
        ],
        [1.0 * inch, 2.5 * inch, 1.4 * inch, 1.7 * inch]
    ))
    story.append(PageBreak())

    # --- CHAPTER 4: SYSTEM ARCHITECTURE & DETAILED DESIGN ---
    story.append(Paragraph("CHAPTER 4", s_h1_num))
    story.append(Paragraph("SYSTEM ARCHITECTURE & DETAILED DESIGN", s_h1))
    story.append(add_hr())
    story.append(Spacer(1, 8))
    story.append(Paragraph("4.1 High-Level Architecture Overview", s_h2))
    story.append(Paragraph(
        "JobShield AI follows a decoupled, three-tier microservice architecture. The React.js frontend communicates exclusively with the Node.js/Express.js backend over REST using Axios and JWT Bearer tokens. The Express backend handles authentication, validation, MongoDB persistence, and administration, while delegating all NLP preprocessing, ML classification, and risk analysis to the Python Flask microservice via HTTP.", s_body))
    story.append(add_fig("fig_layered_architecture.png", "Figure 4.1: Layered System Architecture of the JobShield AI Platform", 5.6))
    story.append(add_fig("fig_workflow.png", "Figure 4.2: End-to-End Fake Job Detection & Risk Analysis Workflow", 6.0))

    story.append(Paragraph("4.2 Data Flow Diagrams (DFD)", s_h2))
    story.append(add_fig("fig_dfd_level0.png", "Figure 4.3: Data Flow Diagram Level 0 (Context Diagram)", 5.5))
    story.append(add_fig("fig_dfd_level1.png", "Figure 4.4: Data Flow Diagram Level 1 (Subsystem Decomposition)", 5.8))

    story.append(Paragraph("4.3 Core Module Decomposition", s_h2))
    story.append(Paragraph("Table 4.1: Backend & ML Module Decomposition", s_tbl_cap))
    story.append(add_table(
        ["Module", "File Path", "Responsibility"],
        [
            ["Dataset Downloader", "ml-service/download_dataset.py", "Fetches & inspects EMSCAD CSV"],
            ["NLP Utilities", "ml-service/nlp_utils.py", "HTML/URL/email cleaning & unified text builder"],
            ["Risk Analyzer", "ml-service/risk_analyzer.py", "Rule-based fraud indicators & verification scope note"],
            ["Model Trainer", "ml-service/train_models.py", "Leakage-safe TF-IDF, 4-model tuning, charts & metrics"],
            ["ML Prediction API", "ml-service/app.py", "Flask /health, /predict, /model-metrics endpoints"],
            ["Auth & RBAC", "backend/src/controllers/authController.js", "Register, login, bcrypt, JWT, forgot/reset password"],
            ["Job Controller", "backend/src/controllers/jobController.js", "Calls mlService.js, saves JobAnalysis, history CRUD"],
            ["Report & Admin", "backend/src/controllers/adminController.js", "User status management, report review, audit logs"],
        ],
        [1.4 * inch, 2.5 * inch, 2.7 * inch]
    ))

    story.append(Paragraph("4.4 Database Design & REST API Design", s_h2))
    story.append(add_fig("fig_mongodb.png", "Figure 4.5: MongoDB Collections Schema Overview", 5.6))
    story.append(Paragraph("Table 4.2: MongoDB Collections and Purpose", s_tbl_cap))
    story.append(add_table(
        ["Collection", "Key Fields & Indexes", "Purpose"],
        [
            ["users", "name, email (unique), passwordHash, role, isActive, resetToken", "User accounts & RBAC"],
            ["jobanalyses", "userId (ref), job fields, prediction, probabilities, riskIndicators, text index", "Saved AI scan history"],
            ["reportedjobs", "userId (ref), jobAnalysisId (ref), reason, status, adminNotes, reviewedBy", "User scam reports"],
            ["adminactivities", "adminId (ref), action, targetType, targetId, details", "Admin audit trail"],
        ],
        [1.2 * inch, 3.3 * inch, 2.1 * inch]
    ))
    story.append(Paragraph("Table 4.3: REST API Endpoints Overview", s_tbl_cap))
    story.append(add_table(
        ["Router", "Endpoints", "Access"],
        [
            ["/api/auth", "POST /register, /login, /forgot-password, /reset-password; GET /me", "Public / JWT"],
            ["/api/jobs", "POST /analyze; GET /overview, /history, /ml-metrics, /:id; DELETE /:id", "Authenticated User"],
            ["/api/reports", "POST /; GET /mine", "Authenticated User"],
            ["/api/admin", "GET /stats, /users, /reports, /model-performance, /activities; PATCH /users/:id/toggle-status, /reports/:id", "Admin Only (RBAC)"],
        ],
        [1.1 * inch, 4.1 * inch, 1.4 * inch]
    ))

    story.append(Paragraph("4.5 Graphical User Interface Architecture", s_h2))
    story.append(Paragraph(
        "The React 18 frontend uses Vite, Tailwind CSS, React Router v6, Axios interceptors, and Recharts. A responsive Layout component provides a fixed desktop sidebar and mobile drawer.", s_body))
    story.append(add_fig("fig_wireframe.png", "Figure 4.6: Dashboard Layout Wireframe", 5.6))
    story.append(PageBreak())

    # --- CHAPTER 5: IMPLEMENTATION & ALGORITHMIC DETAILS ---
    story.append(Paragraph("CHAPTER 5", s_h1_num))
    story.append(Paragraph("IMPLEMENTATION & ALGORITHMIC DETAILS", s_h1))
    story.append(add_hr())
    story.append(Spacer(1, 8))
    story.append(Paragraph("5.1 NLP Preprocessing & TF-IDF Feature Engineering", s_h2))
    story.append(Paragraph(
        "Every job posting is normalized identically during both training and live inference via nlp_utils.py. HTML tags and entities are stripped, URLs are mapped to tokenurl, emails to tokenemail, and phone numbers to tokenphone. Non-alphabetic characters are removed, text is lowercased, and structured metadata flags (meta_has_company_*, meta_has_reqs_*, meta_has_salary_*, meta_telecommuting_*, meta_has_logo_*) are appended. TF-IDF vectorization extracts 15,000 unigrams and bigrams with sublinear term-frequency scaling and English stop-word removal.", s_body))

    story.append(Paragraph("5.2 Mathematical Formulations", s_h2))
    for f in [
        "<b>TF-IDF Weighting:</b> w(t, d) = (1 + log(tf(t, d))) × log((1 + N) / (1 + df(t))) + 1, with L2 normalization.",
        "<b>Calibrated Support Vector Machine:</b> LinearSVC optimizes hinge loss with balanced class weights C_k = N / (2 × N_k), followed by Platt sigmoid calibration P(y=1|f) = 1 / (1 + exp(A·f + B)) to produce well-calibrated probabilities.",
        "<b>Precision, Recall & F1 (Fraudulent Class):</b> Precision = TP / (TP + FP); Recall = TP / (TP + FN); F1 = 2·P·R / (P + R).",
        "<b>Combined Risk Score:</b> R_combined = max(P_fake × 100, 0.65 × P_fake × 100 + 0.35 × R_rule), categorizing LOW (<40), MEDIUM (40–69), and HIGH (>=70 or R_rule >= 60)."
    ]:
        story.append(Paragraph(f"• {f}", s_bullet))

    story.append(Paragraph("5.3 Formal Pseudocode", s_h2))
    story.append(add_callout(
        "Algorithm 5.1: Leakage-Safe Model Training & Selection",
        "1. Load EMSCAD CSV (17,880 rows) and remove exact duplicates (17,599 rows remain).<br/>"
        "2. Fill missing text fields with '' and binary flags with 0; build unified cleaned text.<br/>"
        "3. Perform 80/20 stratified train-test split (14,079 train / 3,520 test, random_state=42).<br/>"
        "4. Fit TfidfVectorizer(max_features=15000, ngram_range=(1,2)) ONLY on X_train.<br/>"
        "5. Transform X_train and X_test; train Logistic Regression, MNB, Random Forest, and Calibrated SVM.<br/>"
        "6. Evaluate all 4 on X_test; select best model maximizing F1 (Fake) and ROC-AUC; serialize with joblib."
    ))

    story.append(Paragraph("5.4 Model Configuration & Dashboard Pages", s_h2))
    story.append(Paragraph("Table 5.1: Model Hyperparameter Configuration Summary", s_tbl_cap))
    story.append(add_table(
        ["Model", "Key Configuration / Tuned Hyperparameters"],
        [
            ["Logistic Regression", "class_weight='balanced', GridSearchCV C=5.0, max_iter=1000"],
            ["Multinomial Naive Bayes", "GridSearchCV alpha=0.05"],
            ["Random Forest", "n_estimators=200, max_depth=40, min_samples_split=4, class_weight='balanced_subsample'"],
            ["Support Vector Machine", "LinearSVC(C=1.0, class_weight='balanced') + CalibratedClassifierCV(cv=3, method='sigmoid')"],
        ],
        [2.0 * inch, 4.6 * inch]
    ))
    story.append(Paragraph("Table 5.2: React Dashboard Pages and Responsibilities", s_tbl_cap))
    story.append(add_table(
        ["Page", "Route", "Responsibility"],
        [
            ["Landing / Auth", "/, /login, /register, /forgot-password", "Public overview, JWT login, demo credentials, password reset"],
            ["Dashboard", "/dashboard", "User KPI cards, Recharts pie chart, recent scans"],
            ["Analyze Job", "/analyze", "Full job form with validation & sample Real/Fake autofill"],
            ["Analysis Result", "/analysis/:id", "Verdict banner, probability bars, ML tokens, risk indicators, TXT/PDF export"],
            ["History & Reports", "/history, /reports", "Search/filter/delete history; submit & track suspicious job reports"],
            ["Metrics & Admin", "/models, /admin", "4-model comparison charts; user management & report review queue"],
        ],
        [1.4 * inch, 2.0 * inch, 3.2 * inch]
    ))
    story.append(PageBreak())

    # --- CHAPTER 6: EXPERIMENTAL SETUP & EVALUATION METHODOLOGY ---
    story.append(Paragraph("CHAPTER 6", s_h1_num))
    story.append(Paragraph("EXPERIMENTAL SETUP & EVALUATION METHODOLOGY", s_h1))
    story.append(add_hr())
    story.append(Spacer(1, 8))
    story.append(Paragraph("6.1 Dataset Description (EMSCAD)", s_h2))
    story.append(Paragraph(
        "The system is trained and evaluated on the publicly available Employment Scam Aegean Dataset (EMSCAD), comprising 17,880 real-world job postings across 18 attributes. After removing 281 exact duplicates (excluding job_id), 17,599 unique records remain: 16,743 legitimate postings (95.14%) and 856 fraudulent postings (4.86%).", s_body))
    story.append(add_fig("eda_class_distribution.png", "Figure 6.1: EMSCAD Class Distribution After Deduplication", 4.8))

    story.append(Paragraph("6.2 Leakage Safeguards & Class Imbalance Handling", s_h2))
    story.append(Paragraph(
        "To eliminate data leakage, the dataset is split 80/20 using stratified sampling prior to any vocabulary construction or IDF computation. The TF-IDF vectorizer is fitted exclusively on the 14,079 training documents. Class imbalance is addressed through balanced class weighting rather than synthetic oversampling on sparse TF-IDF matrices, preserving realistic decision boundaries.", s_body))
    story.append(add_fig("fig_stratified_split.png", "Figure 6.2: Zero-Leakage 80/20 Stratified Train/Test Split", 5.8))
    story.append(PageBreak())

    # --- CHAPTER 7: RESULTS, EVALUATION & DISCUSSION ---
    story.append(Paragraph("CHAPTER 7", s_h1_num))
    story.append(Paragraph("RESULTS, EVALUATION & DISCUSSION", s_h1))
    story.append(add_hr())
    story.append(Spacer(1, 8))
    story.append(Paragraph("7.1 Model Comparison Results", s_h2))
    story.append(Paragraph(
        "Table 7.1 presents the actual observed evaluation metrics across all four trained classifiers on the held-out 3,520-sample EMSCAD test set (3,349 real and 171 fraudulent postings).", s_body))
    story.append(Paragraph("Table 7.1: Model Evaluation Results on EMSCAD Held-Out Test Set (n = 3,520)", s_tbl_cap))
    story.append(add_table(
        ["Algorithm", "Accuracy", "Precision (Fake)", "Recall (Fake)", "F1 (Fake)", "F1 (Macro)", "ROC-AUC"],
        [
            ["Logistic Regression", "98.69%", "85.31%", "88.30%", "86.78%", "93.05%", "99.43%"],
            ["Multinomial Naive Bayes", "97.73%", "77.25%", "75.44%", "76.33%", "87.57%", "98.41%"],
            ["Random Forest", "98.04%", "89.23%", "67.84%", "77.08%", "88.03%", "98.98%"],
            ["<b>Calibrated SVM (Best)</b>", "<b>98.98%</b>", "<b>96.55%</b>", "<b>81.87%</b>", "<b>88.61%</b>", "<b>94.04%</b>", "<b>99.50%</b>"],
        ],
        [1.75 * inch, 0.78 * inch, 0.92 * inch, 0.85 * inch, 0.78 * inch, 0.78 * inch, 0.78 * inch]
    ))
    story.append(add_fig("model_comparison.png", "Figure 7.1: Model Performance Comparison on EMSCAD Test Set", 5.8))

    story.append(Paragraph("7.2 Confusion Matrix & ROC Analysis", s_h2))
    story.append(Paragraph(
        "Calibrated Support Vector Machine achieved the highest F1-score on the fraudulent class (88.61%) and highest ROC-AUC (99.50%), with only 5 false positives out of 3,349 real postings (TN=3,344, FP=5, FN=31, TP=140). Logistic Regression achieved the highest recall (88.30%, TP=151, FN=20) with slightly more false positives (FP=26).", s_body))
    story.append(add_fig("roc_curves.png", "Figure 7.2: ROC Curves Across Evaluated Classifiers", 5.0))
    story.append(add_fig("best_confusion_matrix.png", "Figure 7.3: Confusion Matrix — Calibrated Support Vector Machine", 4.3))

    story.append(Paragraph("7.3 Live End-to-End & Explainability Findings", s_h2))
    story.append(Paragraph(
        "During live end-to-end integration testing across React/Axios, Express, MongoDB 9.0, and Flask, a fraudulent test posting requesting a $45 registration fee via Gmail and bit.ly was classified as FAKE with 95.18% fake probability, HIGH risk level, and 9 rule-based warning indicators. A legitimate Senior Backend Engineer posting was classified as REAL with 91.37% real probability and LOW risk level.", s_body))
    story.append(add_callout(
        "Honest Interpretation & Model Scope",
        "While Calibrated SVM achieves 88.61% F1 on EMSCAD, EMSCAD postings were collected between 2012 and 2014. Modern scams (e.g., cryptocurrency or messaging-app lures) may use evolving phrasing, which is why the rule-based risk analyzer and human review remain essential complements to ML classification.",
        bg=AMBER_BG, border=AMBER_BORDER, title_color=colors.HexColor("#92400E")
    ))
    story.append(PageBreak())

    # --- CHAPTER 8: CONCLUSION & FUTURE SCOPE ---
    story.append(Paragraph("CHAPTER 8", s_h1_num))
    story.append(Paragraph("CONCLUSION & FUTURE SCOPE", s_h1))
    story.append(add_hr())
    story.append(Spacer(1, 8))
    story.append(Paragraph("8.1 Summary of Project Contributions", s_h2))
    for idx, c in enumerate([
        "<b>Complete Full-Stack System:</b> Delivered a production-structured React + Node.js/Express + MongoDB + Python Flask platform with JWT auth, RBAC, and Swagger API docs.",
        "<b>Leakage-Safe ML Benchmarking:</b> Evaluated 4 classifiers on 17,599 cleaned EMSCAD records, selecting Calibrated SVM (88.61% F1-Fake, 99.50% ROC-AUC).",
        "<b>Explainable Hybrid Risk Engine:</b> Combined TF-IDF token attribution with transparent rule-based indicators without fabricating corporate verification.",
        "<b>Verified Quality:</b> Validated via 3 Python pytest tests, 7 Node.js Jest/Supertest tests, and live end-to-end integration."
    ], 1):
        story.append(Paragraph(f"{idx}. {c}", s_bullet))

    story.append(Paragraph("8.2 Limitations", s_h2))
    for l in [
        "Trained on historical English-language EMSCAD postings (2012–2014).",
        "No external corporate registry, LinkedIn API, or live WHOIS domain verification is integrated.",
        "Non-English job postings are outside the current TF-IDF vocabulary."
    ]:
        story.append(Paragraph(f"• {l}", s_bullet))

    story.append(Paragraph("8.3 Future Scope", s_h2))
    for f in [
        "Fine-tuning transformer models (e.g., RoBERTa / DeBERTa) on modern multilingual recruitment corpora.",
        "Integrating live DNS/WHOIS domain-age checks and corporate registry APIs for automated company verification.",
        "Adding a browser extension to scan job postings directly on public career portals."
    ]:
        story.append(Paragraph(f"• {f}", s_bullet))
    story.append(PageBreak())

    # --- REFERENCES ---
    story.append(Paragraph("REFERENCES", s_h1))
    story.append(add_hr())
    story.append(Spacer(1, 8))
    refs = [
        "[1] S. Vidros, C. Kolias, G. Kambourakis, and L. Akoglu, \"Automatic Detection of Online Recruitment Frauds: Characteristics, Methods, and a Public Dataset,\" Future Internet, vol. 9, no. 1, p. 6, 2017.",
        "[2] S. Vidros, C. Kolias, and G. Kambourakis, \"Detecting fraudulent job advertisements using machine learning,\" in Proc. 11th Int. Conf. Availability, Reliability and Security (ARES), 2016.",
        "[3] \"Reveal: Online Fake Job Advert Detection Application using Machine Learning,\" in Proc. 2022 IEEE Delhi Section Conference (DELCON), 2022, DOI: 10.1109/DELCON54057.2022.9752784.",
        "[4] \"Detection of Fake Online Recruitment Using Machine Learning Techniques,\" in Proc. 2022 4th Int. Conf. Advances in Computing, Communication Control and Networking (ICAC3N), 2022, DOI: 10.1109/ICAC3N56670.2022.10074276.",
        "[5] \"Effective Identification of Spam Jobs Postings Using Employer Defined Linguistic Feature,\" in Proc. 2022 1st Int. Conf. AI in Cybersecurity (ICAIC), 2022, DOI: 10.1109/ICAIC53980.2022.9897059.",
        "[6] \"Recruitment Scam Detection Using Gated Recurrent Unit,\" in Proc. 2022 IEEE 10th Region 10 Humanitarian Technology Conference (R10-HTC), 2022, DOI: 10.1109/R10-HTC54060.2022.9929928.",
        "[7] \"Online Recruitment Fraud Detection: A Study on Contextual Features in Australian Job Industries,\" IEEE Access, 2022, DOI: 10.1109/ACCESS.2022.3197225.",
        "[8] \"Detecting Online Recruitment Fraud Using Machine Learning,\" in Proc. 2021 9th Int. Conf. Information and Communication Technology (ICoICT), 2021, DOI: 10.1109/ICoICT52021.2021.9527477.",
        "[9] F. Pedregosa et al., \"Scikit-learn: Machine Learning in Python,\" Journal of Machine Learning Research, vol. 12, pp. 2825–2830, 2011.",
    ]
    for r in refs:
        story.append(Paragraph(r, ParagraphStyle("Ref", parent=s_body, fontSize=9.3, leading=13, spaceAfter=5)))
    story.append(PageBreak())

    # --- APPENDICES ---
    story.append(Paragraph("APPENDIX A: INSTALLATION AND USER GUIDE (WINDOWS 11)", s_sec_center))
    story.append(Paragraph("1. Python ML Service (Terminal 1):", s_h3))
    story.append(add_code_box([
        "cd ml-service",
        "python -m venv venv",
        ".\\venv\\Scripts\\Activate.ps1",
        "pip install -r requirements.txt",
        "python download_dataset.py",
        "python train_models.py",
        "python app.py   # http://127.0.0.1:5001"
    ]))
    story.append(Spacer(1, 6))
    story.append(Paragraph("2. Node.js Express Backend (Terminal 2):", s_h3))
    story.append(add_code_box([
        "cd backend",
        "copy .env.example .env",
        "npm install",
        "npm start       # http://localhost:5000 (Swagger at /api-docs)"
    ]))
    story.append(Spacer(1, 6))
    story.append(Paragraph("3. React Frontend (Terminal 3):", s_h3))
    story.append(add_code_box([
        "cd frontend",
        "npm install",
        "npm run dev     # http://localhost:5173"
    ]))
    story.append(Spacer(1, 10))
    story.append(Paragraph("Demo Accounts: Analyst (analyst@verihire.ai / User@1234) | Admin (admin@verihire.ai / Admin@1234).", s_body))

    story.append(Spacer(1, 14))
    story.append(Paragraph("APPENDIX B: CONFIGURATION PARAMETERS (.env)", s_sec_center))
    story.append(add_code_box([
        "PORT=5000",
        "NODE_ENV=development",
        "MONGODB_URI=mongodb://127.0.0.1:27017/jobshield_ai",
        "JWT_SECRET=<change-in-production>",
        "JWT_EXPIRES_IN=7d",
        "ML_SERVICE_URL=http://127.0.0.1:5001",
        "CORS_ORIGIN=http://localhost:5173"
    ]))

    story.append(Spacer(1, 14))
    story.append(Paragraph("APPENDIX C: AUTOMATED TEST SUITE & VERIFICATION", s_sec_center))
    story.append(Paragraph("Table C.1: Automated Test Suite & Verification Overview", s_tbl_cap))
    story.append(add_table(
        ["Test Suite", "Cases", "Observed Result", "Coverage"],
        [
            ["ml-service/tests/test_ml_service.py", "3", "3 passed (3.78s)", "NLP cleaning, risk indicators, Flask /health & /predict"],
            ["backend/tests/api.test.js", "7", "7 passed (9.34s)", "Auth, forgot/reset password, job analyze, history, reports, RBAC"],
            ["backend/tests/e2e_live.js", "Live E2E", "Passed", "Live Flask + Express + MongoDB 9.0 real/fake prediction"],
            ["frontend (npm run build)", "Build", "Passed (10.65s)", "2,070 modules compiled cleanly with Vite"],
        ],
        [2.0 * inch, 0.7 * inch, 1.3 * inch, 2.6 * inch]
    ))

    doc.build(story, onFirstPage=draw_header_footer, onLaterPages=draw_header_footer)
    print(f"[SUCCESS] Generated PDF report: {PDF_OUT}")


def set_cell_shading(cell, fill_hex):
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    cell._tc.get_or_add_tcPr().append(shading)


def build_docx():
    doc = Document()
    for s in doc.sections:
        s.top_margin = Inches(0.85)
        s.bottom_margin = Inches(0.85)
        s.left_margin = Inches(0.85)
        s.right_margin = Inches(0.85)
        hdr = s.header.paragraphs[0]
        hdr.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        r = hdr.add_run("Final Year Project Report | AI-Based Fake Job Detection System")
        r.font.size = Pt(8.5)
        r.font.color.rgb = RGBColor(100, 116, 139)

    def add_heading_navy(text, size=14, center=False):
        p = doc.add_paragraph()
        if center:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(text)
        r.bold = True
        r.font.size = Pt(size)
        r.font.color.rgb = RGBColor(30, 58, 138)
        return p

    def add_body(text, bold_prefix=None):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(6)
        if bold_prefix:
            rb = p.add_run(bold_prefix)
            rb.bold = True
            rb.font.size = Pt(10.5)
        r = p.add_run(text)
        r.font.size = Pt(10.5)
        r.font.color.rgb = RGBColor(30, 41, 59)
        return p

    def add_docx_table(headers, rows):
        t = doc.add_table(rows=1 + len(rows), cols=len(headers))
        t.style = "Table Grid"
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        for j, h in enumerate(headers):
            c = t.rows[0].cells[j]
            set_cell_shading(c, "1E293B")
            p = c.paragraphs[0]
            r = p.add_run(h)
            r.bold = True
            r.font.size = Pt(9)
            r.font.color.rgb = RGBColor(255, 255, 255)
        for i, row in enumerate(rows):
            for j, val in enumerate(row):
                c = t.rows[i + 1].cells[j]
                if i % 2 == 1:
                    set_cell_shading(c, "F1F5F9")
                p = c.paragraphs[0]
                r = p.add_run(str(val))
                r.font.size = Pt(9)
        doc.add_paragraph()

    def add_docx_fig(fname, caption, width_in=5.6):
        path = os.path.join(DIAG_DIR, fname)
        if os.path.exists(path):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.add_run().add_picture(path, width=Inches(width_in))
            pc = doc.add_paragraph()
            pc.alignment = WD_ALIGN_PARAGRAPH.CENTER
            rc = pc.add_run(caption)
            rc.italic = True
            rc.font.size = Pt(9)
            rc.font.color.rgb = RGBColor(100, 116, 139)

    # Cover Page
    add_heading_navy("DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING", 12, True)
    add_heading_navy("COLLEGE OF ENGINEERING AND TECHNOLOGY", 12, True)
    p = doc.add_paragraph("AFFILIATED TO STATE TECHNOLOGICAL UNIVERSITY | ACCREDITED BY NAAC 'A+'")
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_paragraph()
    pt = doc.add_paragraph()
    pt.alignment = WD_ALIGN_PARAGRAPH.CENTER
    rt = pt.add_run("AI-BASED FAKE JOB DETECTION SYSTEM USING NLP,\nMACHINE LEARNING, AND EXPLAINABLE RISK ANALYSIS")
    rt.bold = True
    rt.font.size = Pt(18)
    doc.add_paragraph()
    ps = doc.add_paragraph("A Comprehensive Project Report Submitted in Partial Fulfillment of the Requirements for the Award of the Degree of BACHELOR OF TECHNOLOGY IN COMPUTER SCIENCE AND ENGINEERING")
    ps.alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_paragraph()
    add_body("SUBMITTED BY: Student Researcher 1 (2023CS101), Student Researcher 2 (2023CS102), Student Researcher 3 (2023CS103)")
    add_body("UNDER THE GUIDANCE OF: Dr. Project Supervisor, M.E., Ph.D., Associate Professor, Dept. of CSE")
    add_heading_navy("DECEMBER 2026 | ACADEMIC YEAR 2026–2027", 11, True)
    doc.add_page_break()

    # Bonafide, Declaration, Acknowledgements, Abstract
    add_heading_navy("BONAFIDE CERTIFICATE", 14, True)
    add_body("Certified that this project report titled \"AI-BASED FAKE JOB DETECTION SYSTEM USING NLP, MACHINE LEARNING, AND EXPLAINABLE RISK ANALYSIS\" is the bonafide work of Student Researcher 1 (2023CS101), Student Researcher 2 (2023CS102), and Student Researcher 3 (2023CS103) during the academic year 2026–2027.")
    doc.add_page_break()

    add_heading_navy("DECLARATION", 14, True)
    add_body("We hereby declare that the project work entitled \"AI-BASED FAKE JOB DETECTION SYSTEM\" submitted to the Department of Computer Science and Engineering is a record of original work done by us under the supervision of Dr. Project Supervisor.")
    doc.add_page_break()

    add_heading_navy("ACKNOWLEDGEMENTS", 14, True)
    add_body("We express our sincere gratitude to our Principal, Head of Department, and Project Supervisor Dr. Project Supervisor for their continuous guidance and support.")
    doc.add_page_break()

    add_heading_navy("ABSTRACT", 14, True)
    add_body("JobShield AI is a full-stack AI-Based Fake Job Detection System built with React.js, Node.js/Express.js, MongoDB, and a decoupled Python Flask Machine Learning service. Trained on the EMSCAD dataset (17,880 raw rows; 17,599 cleaned rows; 16,743 real and 856 fraudulent), the leakage-safe TF-IDF pipeline compares Logistic Regression, Multinomial Naive Bayes, Random Forest, and Calibrated SVM. Calibrated SVM achieved 98.98% accuracy, 96.55% precision (fake), 81.87% recall (fake), 88.61% F1 (fake), and 99.50% ROC-AUC, paired with rule-based risk indicators for transparent fraud detection.")
    doc.add_page_break()

    # Chapters 1-8
    add_heading_navy("CHAPTER 1: INTRODUCTION", 15)
    add_body("Online recruitment fraud exploits job seekers through advance-fee scams and PII harvesting. JobShield AI addresses reactive moderation, class-imbalance evaluation pitfalls, and black-box predictions by combining ML classification with rule-based risk indicators.")

    add_heading_navy("CHAPTER 2: LITERATURE REVIEW", 15)
    add_body("Reviews foundational EMSCAD research (Vidros et al., 2016, 2017) and IEEE studies (DELCON 2022, ICAC3N 2022, ICAIC 2022, R10-HTC 2022, IEEE Access 2022, ICoICT 2021) on ORF detection.")
    add_docx_table(
        ["Aspect", "Typical Prior Work", "Proposed JobShield AI System"],
        [
            ["Evaluation Focus", "Often overall accuracy", "Precision, Recall, F1 (Fake), ROC-AUC & Confusion Matrix"],
            ["Leakage Control", "TF-IDF sometimes fit on full data", "80/20 stratified split BEFORE TF-IDF fitting"],
            ["System Delivery", "Jupyter Notebook", "React + Node/Express + MongoDB + Python Flask API"],
        ]
    )

    add_heading_navy("CHAPTER 3: SYSTEM REQUIREMENTS SPECIFICATION", 15)
    add_docx_table(
        ["Req ID", "Module", "Description", "Priority"],
        [
            ["FR-01", "Auth & RBAC", "Register/login with bcrypt, JWT, forgot/reset password", "High"],
            ["FR-03", "ML Prediction", "TF-IDF + Calibrated SVM prediction via Flask API", "High"],
            ["FR-04", "Risk Analysis", "Rule-based upfront fee, PII, webmail, URL shortener checks", "High"],
            ["FR-08", "Admin Console", "User management, report review, ML metrics monitoring", "High"],
        ]
    )

    add_heading_navy("CHAPTER 4: SYSTEM ARCHITECTURE & DETAILED DESIGN", 15)
    add_docx_fig("fig_layered_architecture.png", "Figure 4.1: Layered System Architecture")
    add_docx_fig("fig_dfd_level0.png", "Figure 4.3: Data Flow Diagram Level 0")
    add_docx_fig("fig_mongodb.png", "Figure 4.5: MongoDB Collections Schema")

    add_heading_navy("CHAPTER 5: IMPLEMENTATION & ALGORITHMIC DETAILS", 15)
    add_body("Job descriptions are cleaned (HTML stripped, URLs/emails/phones normalized) and vectorized into 15,000 TF-IDF unigram/bigram features. Calibrated LinearSVC produces probability scores, while risk_analyzer.py computes independent rule-based indicators.")

    add_heading_navy("CHAPTER 6: EXPERIMENTAL SETUP & EVALUATION METHODOLOGY", 15)
    add_docx_fig("eda_class_distribution.png", "Figure 6.1: EMSCAD Class Distribution", 4.6)
    add_docx_fig("fig_stratified_split.png", "Figure 6.2: Zero-Leakage 80/20 Stratified Split", 5.4)

    add_heading_navy("CHAPTER 7: RESULTS, EVALUATION & DISCUSSION", 15)
    add_docx_table(
        ["Algorithm", "Accuracy", "Precision (Fake)", "Recall (Fake)", "F1 (Fake)", "ROC-AUC"],
        [
            ["Logistic Regression", "98.69%", "85.31%", "88.30%", "86.78%", "99.43%"],
            ["Multinomial Naive Bayes", "97.73%", "77.25%", "75.44%", "76.33%", "98.41%"],
            ["Random Forest", "98.04%", "89.23%", "67.84%", "77.08%", "98.98%"],
            ["Calibrated SVM (Best)", "98.98%", "96.55%", "81.87%", "88.61%", "99.50%"],
        ]
    )
    add_docx_fig("model_comparison.png", "Figure 7.1: Model Performance Comparison", 5.4)
    add_docx_fig("roc_curves.png", "Figure 7.2: ROC Curves", 4.8)
    add_docx_fig("best_confusion_matrix.png", "Figure 7.3: Confusion Matrix — Calibrated SVM", 4.2)

    add_heading_navy("CHAPTER 8: CONCLUSION & FUTURE SCOPE", 15)
    add_body("JobShield AI delivers a verified, leakage-safe, explainable full-stack fake job detection platform. Future work includes transformer fine-tuning and live WHOIS/corporate registry integration.")

    add_heading_navy("REFERENCES", 15)
    for r in [
        "[1] S. Vidros et al., Future Internet, vol. 9, no. 1, p. 6, 2017.",
        "[2] Reveal: Online Fake Job Advert Detection Application, IEEE DELCON 2022, DOI: 10.1109/DELCON54057.2022.9752784.",
        "[3] Effective Identification of Spam Jobs Postings, IEEE ICAIC 2022, DOI: 10.1109/ICAIC53980.2022.9897059.",
        "[4] Recruitment Scam Detection Using GRU, IEEE R10-HTC 2022, DOI: 10.1109/R10-HTC54060.2022.9929928.",
        "[5] Online Recruitment Fraud Detection, IEEE Access 2022, DOI: 10.1109/ACCESS.2022.3197225.",
    ]:
        add_body(r)

    add_heading_navy("APPENDIX C: AUTOMATED TEST SUITE", 15)
    add_docx_table(
        ["Test Suite", "Cases", "Observed Result", "Coverage"],
        [
            ["pytest (ml-service)", "3", "3 passed (3.78s)", "NLP cleaning, risk analyzer, Flask /predict"],
            ["Jest (backend)", "7", "7 passed (9.34s)", "Auth, password reset, job analyze, history, reports, RBAC"],
            ["Live E2E (e2e_live.js)", "1", "Passed", "Live Flask + Express + MongoDB 9.0 prediction"],
        ]
    )

    doc.save(DOCX_OUT)
    print(f"[SUCCESS] Generated DOCX report: {DOCX_OUT}")


if __name__ == "__main__":
    build_pdf()
    build_docx()

