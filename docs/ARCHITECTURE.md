# ReadmitAI — System Architecture

## 1. System Overview

ReadmitAI is a full-stack AI healthcare prototype that predicts the likelihood of a patient being readmitted to hospital within 30 days of discharge. It combines a React frontend, a Node.js/Express REST API, a Python Flask ML microservice, and dual databases (MongoDB + MySQL).

---

## 2. Component Diagram

```
                     ┌─────────────────────────────────────┐
                     │          Browser / Client            │
                     │   React 18 + Recharts + React Router │
                     └──────────────────┬──────────────────┘
                                        │  HTTP (port 3000)
                                        │  Axios → /api/*
                     ┌──────────────────▼──────────────────┐
                     │        Node.js / Express Backend     │
                     │             (port 5000)              │
                     │                                      │
                     │  /api/patients  ──► patientController│
                     │  /api/predictions ► predictionCtrl  │
                     └──┬──────────────────────────┬───────┘
                        │                          │
           Mongoose ODM │                          │ Axios POST /predict
                        │                          │
            ┌───────────▼────────┐   ┌─────────────▼──────────────┐
            │   MongoDB          │   │   Python Flask ML Service  │
            │   (port 27017)     │   │   (port 5001)              │
            │   - patients       │   │                            │
            │   - predresults    │   │   RandomForestClassifier   │
            └────────────────────┘   │   scikit-learn 1.7.x       │
                                     └────────────────────────────┘
            ┌────────────────────┐
            │   MySQL            │
            │   (port 3306)      │
            │   - admission_hist │
            │   Sequelize ORM    │
            └────────────────────┘
```

---

## 3. Data Flow

### Patient Registration + Risk Prediction

```
User fills PatientForm
        │
        ▼
POST /api/patients  (Node backend)
        │
        ├─► Save Patient document → MongoDB
        │
        ▼
POST /api/predictions/predict  (Node backend)
        │
        ├─► Normalize clinical features
        │
        ▼
POST http://localhost:5001/predict  (Flask ML service)
        │
        ├─► model_utils.predict_risk(patient_data)
        │       ├─ Load RandomForest model (cached in memory)
        │       ├─ Assemble feature vector [10 features]
        │       ├─ model.predict_proba → risk_score (0–100)
        │       ├─ Classify: Low / Medium / High
        │       └─ Return top 5 feature importances
        │
        ▼
Node backend receives { risk_score, risk_level, top_risk_factors }
        │
        ├─► Persist PredictionResult → MongoDB
        │
        ▼
Frontend receives prediction result
        │
        └─► Render RiskCard (SVG gauge + bar chart)
```

---

## 4. Database Schemas

### MongoDB — `patients` collection

| Field         | Type   | Constraints           | Description               |
|---------------|--------|-----------------------|---------------------------|
| patientId     | String | required, unique      | Generated UUID-based ID   |
| name          | String | required, 2–120 chars | Full patient name         |
| age           | Number | 0–150                 | Patient age               |
| gender        | String | Male/Female/Other     | Biological sex            |
| contactNumber | String | —                     | Phone number              |
| email         | String | lowercase             | Email address             |
| address       | String | —                     | Home address              |
| createdAt     | Date   | default: now          | Registration timestamp    |

### MongoDB — `predictionresults` collection

| Field          | Type   | Description                              |
|----------------|--------|------------------------------------------|
| patientId      | String | Reference to Patient.patientId           |
| patientName    | String | Denormalized for display                 |
| riskScore      | Number | 0–100 probability × 100                  |
| riskLevel      | String | Low / Medium / High                      |
| topRiskFactors | Array  | [{factor, importance}] top 5 features    |
| clinicalData   | Object | Snapshot of all 10 input features        |
| createdAt      | Date   | Prediction timestamp                     |

---

## 5. ML Model Details

### Algorithm
- **Model**: `sklearn.ensemble.RandomForestClassifier`
- **n_estimators**: 100 trees
- **class_weight**: balanced (handles class imbalance)
- **random_state**: 42

### Input Features (10 total)

| Feature                | Type  | Range  | Description                                |
|------------------------|-------|--------|--------------------------------------------|
| age                    | float | 18–95  | Patient age in years                       |
| gender                 | float | 0/1    | 0 = Male, 1 = Female                       |
| length_of_stay         | float | 1–30   | Days in hospital                           |
| num_diagnoses          | float | 1–15   | Number of active diagnoses                 |
| num_procedures         | float | 0–10   | Number of procedures performed             |
| num_medications        | float | 1–20   | Medications at discharge                   |
| emergency_admission    | float | 0/1    | 1 = emergency admission                    |
| charlson_score         | float | 0–10   | Charlson Comorbidity Index                 |
| prev_admissions_90days | float | 0–5    | Prior hospitalizations in last 90 days     |
| discharge_to_home      | float | 0/1    | 1 = discharged to home (protective factor) |

### Risk Thresholds
| Risk Level | Probability Range | Clinical Action                          |
|------------|-------------------|------------------------------------------|
| Low        | 0 – 29.9%         | Routine follow-up in 30 days             |
| Medium     | 30 – 59.9%        | Schedule follow-up within 7–14 days      |
| High       | ≥ 60%             | Intensive care coordination + home visit |

### Model Performance (on synthetic data)
- Accuracy: 96%
- Top feature: `prev_admissions_90days` (27.3% importance)

---

## 6. API Endpoints Reference

### Backend (Node.js — port 5000)

| Method | Path                               | Description                          |
|--------|------------------------------------|--------------------------------------|
| GET    | /api/health                        | Backend health check                 |
| GET    | /api/patients                      | List all patients                    |
| GET    | /api/patients/:id                  | Get patient by patientId             |
| POST   | /api/patients                      | Create new patient                   |
| DELETE | /api/patients/:id                  | Delete patient                       |
| POST   | /api/predictions/predict           | Run ML prediction for patient        |
| GET    | /api/predictions/all               | Get all recent predictions           |
| GET    | /api/predictions/history/:patientId| Get prediction history for patient   |

### ML Service (Flask — port 5001)

| Method | Path      | Description                            |
|--------|-----------|----------------------------------------|
| GET    | /health   | ML service health check                |
| POST   | /predict  | Run readmission risk prediction        |
| POST   | /retrain  | Retrain model on fresh synthetic data  |

---

## 7. Security & Deployment Notes

- All services communicate over `localhost` in development.
- CORS is enabled for all origins in development; restrict in production.
- Secrets are managed via `.env` — never commit `.env` to version control.
- For production: containerize each service with Docker, place behind Nginx reverse proxy, enable HTTPS.
- HIPAA compliance (encryption at rest, audit logging, access controls) required before clinical deployment.
