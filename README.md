# JobShield AI — AI-Based Fake Job Detection System

A full-stack **AI-Based Fake Job Detection System** built with **React.js, Node.js, Express.js, MongoDB, and Python (Scikit-learn & Flask)**. The platform detects fraudulent job postings using Natural Language Processing (TF-IDF vectorization), supervised machine learning classification trained on the **Employment Scam Aegean Dataset (EMSCAD)**, and a transparent rule-based risk analysis engine.

---

## Architecture Overview

```
React Frontend (Vite + Tailwind + Recharts + SheetJS)
        │  REST API (Axios + JWT)
        ▼
Node.js + Express Backend (MongoDB + Mongoose + Swagger)
        │  HTTP REST (ML_SERVICE_URL)
        ▼
Python ML Microservice (Flask + Scikit-learn + TF-IDF + Risk Analyzer)
```

---

## Key Features & Modules

- **Authentication & RBAC**: JWT authentication, `bcrypt` password hashing, forgot/reset password, and tab-isolated `sessionStorage` sessions for User and Admin roles.
- **Single & Batch Job Analysis**:
  - **Analyze Job (`/analyze`)**: All-required job attributes form with 5 Real & 5 Fake Tamil Nadu sample presets.
  - **Batch Job Analyzer (`/batch-analyze`)**: Upload `.xlsx` / `.xls` / `.csv` files (plus headers-only sample Excel template download) or run the built-in Tamil Nadu batch.
- **Explainable AI & Risk Dashboard (`/dashboard`, `/analysis/:id`)**:
  - Separates ML classification probability (`Calibrated LinearSVC`, `88.61%` F1-Fake, `99.50%` ROC-AUC) from rule-based red flags (upfront fees, PII requests, free webmail, URL shorteners, raw IPs).
  - Downloadable TXT report and print-ready A4 PDF export.
- **Security & Intelligence Modules**:
  - **Analysis History (`/history`)**: Search, filter by prediction/risk level, reset filters, and delete individual or all records.
  - **Report Suspicious Job (`/reports`)**: Submit fraudulent postings and track admin review status.
  - **Scam Threat Feed (`/threat-feed`)**: Directory of admin-verified fake jobs and recent high-risk AI detections.
  - **Domain Inspector (`/domain-check`)**: Standalone recruiter email and application URL security checker.
  - **Safety Checklist (`/safety-guide`)**: Interactive 5-point pre-application verification checklist.
  - **Notifications Center (`/notifications`)**: Real-time unread badge, high-risk alerts, report review updates, and Admin broadcast alerts.
  - **ML Model Metrics (`/models`)**: Live 4-model comparison charts (Logistic Regression, Multinomial NB, Random Forest, Calibrated SVM).
  - **Settings (`/settings`)**: Profile update, risk threshold slider, and password change.
  - **Admin Console (`/admin`)**: Unique-job analytics (`Real vs Fake`), user activation/deactivation, report verification queue, and audit log.

---

## Project Structure

```
Fake-Job-Detection-System/
├── ml-service/          # Python ML training, EMSCAD downloader, Flask API
├── backend/             # Node.js + Express REST API, Mongoose models, modular seeders
├── frontend/            # React.js + Vite + Tailwind CSS + Recharts + SheetJS
├── docs/                # Diagram, report, and presentation generator scripts
├── documents/           # Final deliverables: DOCX, PDF, PPTX & reference papers
├── .gitignore
└── README.md
```

---

## Windows 11 & VS Code Setup Guide

### Prerequisites
- **Node.js** v18+ (`node -v`)
- **Python** 3.10+ (`python --version`)
- **MongoDB Community Server** running locally on `mongodb://127.0.0.1:27017`

### 1. Python ML Service Setup
```powershell
cd ml-service
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python download_dataset.py
python train_models.py
python app.py
```
The ML service runs on `http://127.0.0.1:5001`.

### 2. Node.js Backend Setup
Open a second terminal in VS Code:
```powershell
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```
The backend runs on `http://localhost:5000` with Swagger API docs at `http://localhost:5000/api-docs`.

### 3. React Frontend Setup
Open a third terminal in VS Code:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Running Automated Tests
- **Python ML Tests:** `ml-service\venv\Scripts\pytest.exe ml-service\tests\test_ml_service.py -v`
- **Backend API Tests:** `cd backend; npm test`
- **Frontend Production Build:** `cd frontend; npm run build`
