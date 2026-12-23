# SIF Sentinel — AI-Assisted Industrial Safety Intelligence

[![Backend Tests](https://img.shields.io/badge/pytest-10%20passed-emerald.svg)](backend/tests)
[![Python](https://img.shields.io/badge/Python-3.13+-blue.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-teal.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3+-cyan.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4+-blue.svg)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4+-sky.svg)](https://tailwindcss.com)

**SIF Sentinel** is a software-based industrial safety reporting and intelligence platform developed for a B.Tech Computer Science and Engineering mini-project. It assists workplace environment, health, and safety (EHS) teams to systematically record unsafe acts, unsafe conditions, and near-miss incidents; automatically identify potentially related historical observations; highlight repeated hazard patterns; and track corrective actions to completion.

---

## 1. Academic Project Information

- **Project Title:** SIF Sentinel — AI-Assisted Industrial Safety Intelligence
- **Degree:** Bachelor of Technology (B.Tech) in Computer Science and Engineering
- **Academic Year:** Second Year
- **Institution:** Inderprastha Engineering College, Ghaziabad
- **Project Guide:** Ms. Jaya Mishra (Assistant Professor, Department of CSE)
- **Student Team Members:**
  1. **Aditya Gupta** — Roll Number: `2500300100022`
  2. **Abu Bilal** — Roll Number: `2500300100014`
  3. **Abhinay Chaudhary** — Roll Number: `2500300100010`

---

## 2. Core Idea & Scenario Walkthrough

Traditional industrial facilities log hundreds of unstructured safety observations into siloed spreadsheets. Weak signals of degradation often go unnoticed until a serious incident or loss event occurs.

### Example Scenario
- **Day 1 (Report RPT-001):** An employee logs hydraulic oil weeping around the casing base of **Pump M-03** in Compressor Hall. Immediate action: surface wiped and drip pan placed.
- **Day 4 (Report RPT-002):** A different technician logs a **slippery floor hazard** on the walkway adjacent to the same pump.
- **Day 8 (Report RPT-003):** A third report notes fresh oil pooling around the base of **Pump M-03** as the drip pan overflowed.
- **Day 13 (Report RPT-004):** An operator slips on the oily film, nearly suffering a fall injury (**Near Miss**).

### How SIF Sentinel Responds:
1. **Normalizes and extracts domain entities:** Equipment tags (`Pump M-03`), locations (`Compressor Hall`), and hazard terms (`oil`, `leak`, `slippery`, `puddle`).
2. **Computes TF-IDF Cosine Similarity & Multi-Signal Heuristics:** Matches the incoming observation against historical records.
3. **Presents Transparent Evidence:** Displays shared equipment, common keywords, location match, and day intervals.
4. **Builds Chronological Escalation Chains:** Aggregates related observations into a visual timeline (`CHN-001`), prompting human safety reviewers to assign systemic corrective actions (e.g., mechanical seal rebuild).

> **Important Boundary:** The system does **not** claim an accident is guaranteed to happen. It is an explainable decision-support prototype that assists human reviewers, not an autonomous safety authority.

---

## 3. Technology Stack

### Frontend
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite 5
- **Styling:** Tailwind CSS (Enterprise Industrial SaaS palette)
- **Icons:** Lucide React
- **Visualizations:** Recharts (Area, Bar, and Donut charts)
- **Routing:** React Router v6

### Backend
- **Framework:** Python 3.13 + FastAPI
- **Validation:** Pydantic v2 schemas
- **Database ORM:** SQLAlchemy 2.0 with SQLite persistent storage (`backend/sentinel.db`)
- **Foreign Keys:** Enabled via SQLite PRAGMA triggers
- **Testing:** Pytest + HTTPX

### Text Analysis & Similarity Engine
- **Preprocessing:** Custom regular expression tokenization, entity isolation, and case normalization.
- **Vectorization:** Scikit-Learn `TfidfVectorizer` (unigram & bigram token patterns with English stop words).
- **Matching Metric:** Pairwise Cosine Similarity combined with equipment tag and spatial proximity weighting.
- **Human-in-the-Loop Feedback:** Reviewers can mark candidate matches as `accepted`, `rejected`, or `investigating`.

---

## 4. Key Platform Features

| Page / Module | Key Capabilities |
| :--- | :--- |
| **Dashboard** | 6 live KPI cards (Total Reports, Open Incidents, High Priority, Repeated Hazard Groups, Pending Actions, Completed Actions), 5 Recharts visualizations, Recent Reports table, and Repeated Hazard Alerts. |
| **Submit Safety Report** | Validated form with classification, location, equipment tag, datetime, priority, anonymous flag, immediate containment, and remediation suggestions. Triggers immediate similarity analysis upon saving. |
| **Incident History** | Search by keyword, filter by category/hazard/priority/status/date range, sort, pagination, audit deletion modal, status/priority updates, and instant CSV export. |
| **Safety Escalation Chain** | Connects recurring weak signals into chronological pattern timelines (`CHN-001`, `CHN-002`) with observation dates, day intervals, reviewer assignment, and remediation tracking. |
| **Hazard Intelligence** | Macro-level synthesis of recurring equipment hotspots, top hazard classifications, location density, and emerging 14-day signals. |
| **Corrective Actions** | Assign tasks to engineering leads, track SLAs, monitor overdue remediations, record verified completion notes, and maintain a clear separation between incident status and action status. |
| **Analytics & Trends** | Interactive trendlines for incident velocity, severity distribution, category breakdown, and action resolution rates over 30/60/90/180/365-day windows. |
| **Settings & About** | Displays official B.Tech CSE project details, project guide, student team roll numbers, configurable similarity threshold slider (0.10 - 0.80), ethical boundaries, and audit log stream. |

---

## 5. Local Setup & Running Instructions

### Prerequisites
- **Python 3.10+** (Python 3.13 supported)
- **Node.js 18+** (Node.js 20 or 24 LTS recommended)
- **npm** (included with Node.js)

---

### Step 1: Clone or Navigate to the Workspace
```powershell
cd c:\Users\esrar\OneDrive\Desktop\study\evs\SIH
```

---

### Step 2: Install Backend Dependencies
```powershell
# From project root
& "C:\Users\esrar\AppData\Local\Programs\Python\Python313\python.exe" -m pip install -r backend/requirements.txt
```
*(Or if `python` is on your PATH, simply `pip install -r backend/requirements.txt`)*

---

### Step 3: Install Frontend Dependencies
```powershell
# From project root
cd frontend
& "C:\Program Files\nodejs\npm.cmd" install
cd ..
```

---

### Step 4: Run the Application

You can run the application in two terminal windows:

#### Terminal 1 — Start FastAPI Backend:
```powershell
$env:PYTHONPATH="backend"
& "C:\Users\esrar\AppData\Local\Programs\Python\Python313\python.exe" -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```

#### Terminal 2 — Start Frontend Dev Server:
```powershell
cd frontend
& "C:\Program Files\nodejs\npm.cmd" run dev
```

---

### Accessing the System
- **Frontend Development Server:** [http://localhost:5173](http://localhost:5173)
- **Backend API & Integrated UI:** [http://127.0.0.1:8000](http://127.0.0.1:8000)
- **Interactive OpenAPI / Swagger Documentation:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **Alternative Redoc API Documentation:** [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

> **Note on Integrated Production Mode:** The backend is configured to automatically serve the compiled frontend bundle located in `frontend/dist`. Opening [http://127.0.0.1:8000](http://127.0.0.1:8000) provides access to both the frontend interface and the backend REST endpoints from a single port.

---

## 6. Running Backend Tests

The backend includes a comprehensive pytest suite covering health checks, dashboard metrics, report submission, required-field validation, similarity candidate matching, feedback persistence, corrective action lifecycles, and CSV export:

```powershell
& "C:\Users\esrar\AppData\Local\Programs\Python\Python313\python.exe" -m pytest backend/tests -v
```

Expected output:
```text
backend/tests/test_api.py::test_health_check PASSED                      [ 10%]
backend/tests/test_api.py::test_academic_info PASSED                     [ 20%]
backend/tests/test_api.py::test_dashboard_summary PASSED                 [ 30%]
backend/tests/test_api.py::test_dashboard_charts PASSED                  [ 40%]
backend/tests/test_api.py::test_report_listing_and_filtering PASSED      [ 50%]
backend/tests/test_api.py::test_report_creation_and_similarity PASSED    [ 60%]
backend/tests/test_api.py::test_match_feedback PASSED                    [ 70%]
backend/tests/test_api.py::test_corrective_action_lifecycle PASSED       [ 80%]
backend/tests/test_api.py::test_escalation_chains PASSED                 [ 90%]
backend/tests/test_api.py::test_csv_export PASSED                        [100%]
======================== 10 passed in 1.94s ========================
```

---

## 7. Synthetic Demonstration Dataset

On first startup, if the database is empty, SIF Sentinel automatically seeds **16 realistic demonstration reports**, **2 escalation chains**, and **6 corrective actions**.

Key synthetic scenarios included:
1. **Pump M-03 Oil & Slip Cluster (`RPT-001`, `RPT-002`, `RPT-003`, `RPT-004`):** Demonstrates sequential escalation from minor flange weeping to a near-miss slip incident over a 14-day timeline.
2. **Warehouse 2 Fire Exit Obstructions (`RPT-005`, `RPT-006`):** Highlights recurring egress blockage hazards caused by staged pallets and inventory overflow.
3. **Contractor PPE Non-Compliance (`RPT-007`, `RPT-008`):** Hot work eye protection and chemical handling violations.
4. **Electrical Safety Observations (`RPT-009`, `RPT-010`):** Abraded 415V conduit near mobile traffic and water condensate dripping onto live panels.
5. **Elevated Work Risks (`RPT-011`, `RPT-012`):** Unsecured scaffolding planks and overreaching on stepladders without harness anchors.
6. **False-Positive Demonstration (`RPT-014`):** Cooling fan guard rubbing in Compressor Hall. Shares the same building as Pump M-03, but correctly classified as distinct due to differing equipment and hazard root causes.

> **Demonstration Labeling:** All synthetic records carry `is_synthetic = True` in the database and display a distinct "Demo" badge in the UI.

---

## 8. Responsible Design & Scope Boundaries

1. **Similarity Score is Not Accident Probability:** The similarity score (0.00 to 1.00) indicates lexical and entity overlap between textual descriptions. It is **never** presented as a statistical probability of an accident occurring.
2. **Human-in-the-Loop Validation:** Text vectorization algorithms can produce both false positives (coincidental word overlap) and false negatives (different vocabulary describing similar physical risks). Human safety reviewers must inspect and decide candidate matches.
3. **Software-Only Project Scope:** This project is intentionally software-only. Physical IoT devices, temperature telemetry, vibration sensors, and CCTV streams are excluded from the current prototype and represent potential future research directions.
4. **Emergency Response Disclaimer:** SIF Sentinel is a decision-support and pattern discovery prototype. It does not replace established industrial emergency response protocols, evacuation sirens, or statutory safety authority filings.
