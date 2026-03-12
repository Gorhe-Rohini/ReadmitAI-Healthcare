# ReadmitAI — Predictive Hospital Readmission Risk System

An AI-powered full-stack healthcare prototype that predicts the probability of a patient being readmitted to hospital within 30 days of discharge, using a Random Forest machine learning model.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         ReadmitAI System                        │
│                                                                  │
│  ┌──────────────┐    ┌──────────────────┐    ┌───────────────┐  │
│  │   React UI   │───▶│  Express Backend │───▶│  Flask ML     │  │
│  │  (port 3000) │    │   (port 5000)    │    │  (port 5001)  │  │
│  └──────────────┘    └────────┬─────────┘    └───────────────┘  │
│                               │                                  │
│                    ┌──────────┴──────────┐                       │
│                    │                     │                       │
│             ┌──────▼──────┐      ┌───────▼──────┐               │
│             │  MongoDB    │      │   MySQL       │               │
│             │ (patients,  │      │ (admission    │               │
│             │ predictions)│      │  history)     │               │
│             └─────────────┘      └──────────────┘               │
└─────────────────────────────────────────────────────────────────┘
```

---

## Features

- **AI Risk Prediction**: Random Forest model predicts 30-day readmission probability (0–100)
- **Risk Stratification**: Automatic Low / Medium / High classification
- **Top Risk Factors**: Visual breakdown of the top 5 contributing clinical features
- **Patient Registry**: Create, view and delete patient records in MongoDB
- **Clinical Dashboard**: Real-time stats, risk distribution pie chart, recent predictions table
- **Interactive Risk Form**: Slider for Charlson score, checkboxes for admission type
- **Responsive Modern UI**: Dark-blue / teal design system, animated gauge, Recharts visualizations

---

## Prerequisites

| Dependency   | Version  | Notes                              |
|--------------|----------|------------------------------------|
| Python       | 3.8+     | For ML service                     |
| Node.js      | 16+      | For backend & frontend             |
| MongoDB      | 5+       | Patient records (required)         |
| MySQL        | 8+       | Admission history (optional)       |

---

## Quick Start

### Step 1 — Start the ML Service

```bash
cd ml-service
pip install -r requirements.txt
# Train model (auto-runs on first Flask startup too)
python train_model.py
# Start Flask service
python app.py
# Running on http://localhost:5001
```

### Step 2 — Start the Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and other settings
npm install
npm run dev
# Running on http://localhost:5000
```

### Step 3 — Start the Frontend

```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000
```

---

## API Documentation

### Patient Endpoints (Node.js backend)

| Method | Endpoint              | Body / Params         | Response                    |
|--------|-----------------------|-----------------------|-----------------------------|
| GET    | /api/patients         | —                     | Array of patient records    |
| GET    | /api/patients/:id     | patientId in path     | Single patient              |
| POST   | /api/patients         | `{name, age, gender, contactNumber, email}` | Created patient |
| DELETE | /api/patients/:id     | patientId in path     | Success message             |

### Prediction Endpoints

| Method | Endpoint                            | Description                        |
|--------|-------------------------------------|------------------------------------|
| POST   | /api/predictions/predict            | Submit clinical data → get risk    |
| GET    | /api/predictions/all                | All recent predictions             |
| GET    | /api/predictions/history/:patientId | History for one patient            |

### POST /api/predictions/predict — Request Body

```json
{
  "patientId": "PAT-XXXX",
  "patientName": "John Doe",
  "age": 72,
  "gender": "Male",
  "length_of_stay": 8,
  "num_diagnoses": 5,
  "num_procedures": 2,
  "num_medications": 10,
  "emergency_admission": true,
  "charlson_score": 4,
  "prev_admissions_90days": 1,
  "discharge_to_home": false
}
```

### POST /api/predictions/predict — Response

```json
{
  "success": true,
  "data": {
    "patientId": "PAT-XXXX",
    "patientName": "John Doe",
    "risk_score": 67.4,
    "risk_level": "High",
    "top_risk_factors": [
      { "factor": "prev_admissions_90days", "importance": 22.1 },
      { "factor": "charlson_score", "importance": 18.7 },
      { "factor": "emergency_admission", "importance": 14.3 },
      { "factor": "num_diagnoses", "importance": 12.8 },
      { "factor": "age", "importance": 11.2 }
    ],
    "timestamp": "2026-03-12T10:30:00.000Z"
  }
}
```

---

## How the ML Model Works

### Algorithm
Random Forest Classifier (100 decision trees, balanced class weights, scikit-learn 1.3.x)

### Training Data
1,000 synthetic patient records generated with domain-informed probability weights (Charlson score, emergency admission, prior admissions, and length of stay are the strongest predictors).

### Feature Engineering
All 10 clinical features are used directly — no scaling needed for Random Forest. Missing values default to 0.

### Performance Metrics (synthetic data)
- Accuracy: ~78%
- The model is intended for demonstration; clinical deployment requires validation on real EHR data.

### Risk Score Interpretation
| Score    | Level  | Recommendation                          |
|----------|--------|-----------------------------------------|
| 0–29     | Low    | Routine follow-up in 30 days            |
| 30–59    | Medium | Schedule follow-up within 7–14 days     |
| 60–100   | High   | Intensive care coordination, home visit |

---

## Project Structure

```
readmission-risk-predictor/
├── ml-service/
│   ├── app.py              # Flask API (port 5001)
│   ├── train_model.py      # Synthetic data generation + model training
│   ├── model_utils.py      # Model loading + prediction utilities
│   ├── requirements.txt    # Python dependencies
│   ├── model.pkl           # Trained model (generated by train_model.py)
│   └── feature_names.pkl   # Feature order (generated by train_model.py)
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── app.js                         # Express entry point
│       ├── config/database.js             # MongoDB + MySQL connections
│       ├── models/Patient.js              # Mongoose schemas
│       ├── routes/patients.js             # Patient routes
│       ├── routes/predictions.js          # Prediction routes
│       ├── controllers/patientController.js
│       └── controllers/predictionController.js
├── frontend/
│   ├── package.json
│   └── src/
│       ├── index.js
│       ├── App.jsx
│       ├── services/api.js
│       └── components/
│           ├── Navbar.jsx      # Top navigation
│           ├── Dashboard.jsx   # Stats + recent predictions
│           ├── PatientList.jsx # Patient table with actions
│           ├── PatientForm.jsx # Assessment form
│           ├── RiskCard.jsx    # Prediction result display
│           └── RiskChart.jsx   # Pie chart distribution
├── docs/
│   └── ARCHITECTURE.md
└── README.md
```

---

## Screenshots

_[Dashboard — Clinical overview with stat cards and risk distribution chart]_

_[Patient Assessment Form — Two-section form with clinical data inputs]_

_[Risk Card — Animated gauge, risk level badge, and top risk factors bar chart]_

---

## License

MIT — For educational and demonstration purposes. Not intended for clinical use without proper validation.
