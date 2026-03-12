import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { createPatient, predictRisk } from "../services/api";
import RiskCard from "./RiskCard";

const INITIAL_PATIENT = {
  name: "",
  age: "",
  gender: "Male",
  contactNumber: "",
  email: "",
};

const INITIAL_CLINICAL = {
  length_of_stay: "",
  num_diagnoses: "",
  num_procedures: "",
  num_medications: "",
  emergency_admission: false,
  charlson_score: 0,
  prev_admissions_90days: "",
  discharge_to_home: false,
};

function FormField({ label, hint, children, required }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label
        style={{
          fontSize: "13px",
          fontWeight: "600",
          color: "#4a5568",
          display: "flex",
          alignItems: "center",
          gap: "4px",
        }}
      >
        {label}
        {required && <span style={{ color: "#e53e3e" }}>*</span>}
      </label>
      {hint && <p style={{ fontSize: "11px", color: "#a0aec0", margin: 0 }}>{hint}</p>}
      {children}
    </div>
  );
}

const inputStyle = {
  padding: "10px 14px",
  borderRadius: "9px",
  border: "1px solid #e2e8f0",
  fontSize: "14px",
  color: "#2d3748",
  outline: "none",
  background: "white",
  transition: "border-color 0.2s, box-shadow 0.2s",
  width: "100%",
};

const inputFocusStyle = {
  borderColor: "#38b2ac",
  boxShadow: "0 0 0 3px rgba(56,178,172,0.15)",
};

function Input({ value, onChange, type = "text", placeholder, min, max, step }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      min={min}
      max={max}
      step={step}
      style={{ ...inputStyle, ...(focused ? inputFocusStyle : {}) }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    />
  );
}

function Select({ value, onChange, options }) {
  const [focused, setFocused] = useState(false);
  return (
    <select
      value={value}
      onChange={onChange}
      style={{ ...inputStyle, ...(focused ? inputFocusStyle : {}), cursor: "pointer" }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function SectionCard({ title, icon, children }) {
  return (
    <div
      style={{
        background: "white",
        borderRadius: "16px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
        border: "1px solid #e2e8f0",
        overflow: "hidden",
        marginBottom: "24px",
      }}
    >
      <div
        style={{
          padding: "18px 24px",
          background: "linear-gradient(135deg, #1a365d, #2a4a7f)",
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <span style={{ fontSize: "20px" }}>{icon}</span>
        <h3 style={{ color: "white", fontSize: "16px", fontWeight: "700" }}>{title}</h3>
      </div>
      <div
        style={{
          padding: "24px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: "20px",
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default function PatientForm() {
  const [searchParams] = useSearchParams();
  const [patientData, setPatientData] = useState(INITIAL_PATIENT);
  const [clinicalData, setClinicalData] = useState(INITIAL_CLINICAL);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState(null);
  const [step, setStep] = useState(null); // null | "creating" | "predicting" | "done"

  // Pre-fill from query params (coming from PatientList "Assess" button)
  useEffect(() => {
    const name = searchParams.get("name");
    const age = searchParams.get("age");
    const gender = searchParams.get("gender");
    if (name || age || gender) {
      setPatientData((prev) => ({
        ...prev,
        name: name ? decodeURIComponent(name) : prev.name,
        age: age || prev.age,
        gender: gender || prev.gender,
      }));
    }
  }, [searchParams]);

  const updatePatient = (field) => (e) =>
    setPatientData((prev) => ({ ...prev, [field]: e.target.value }));

  const updateClinical = (field) => (e) =>
    setClinicalData((prev) => ({ ...prev, [field]: e.target.value }));

  const updateClinicalCheck = (field) => (e) =>
    setClinicalData((prev) => ({ ...prev, [field]: e.target.checked }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patientData.name.trim()) {
      setError("Patient name is required.");
      return;
    }

    setLoading(true);
    setError(null);
    setPrediction(null);

    let savedPatient = null;

    // Step 1: Create patient
    try {
      setStep("creating");
      const res = await createPatient(patientData);
      savedPatient = res.data.data;
    } catch (err) {
      // Patient creation might fail (e.g., DB unavailable) — still allow prediction
      console.warn("Patient creation failed:", err.message);
      savedPatient = { patientId: `PAT-LOCAL-${Date.now()}`, name: patientData.name };
    }

    // Step 2: Predict
    try {
      setStep("predicting");
      const payload = {
        patientId: savedPatient?.patientId || "UNKNOWN",
        patientName: savedPatient?.name || patientData.name,
        age: Number(patientData.age) || 0,
        gender: patientData.gender,
        ...clinicalData,
        charlson_score: Number(clinicalData.charlson_score),
        length_of_stay: Number(clinicalData.length_of_stay) || 1,
        num_diagnoses: Number(clinicalData.num_diagnoses) || 1,
        num_procedures: Number(clinicalData.num_procedures) || 0,
        num_medications: Number(clinicalData.num_medications) || 1,
        prev_admissions_90days: Number(clinicalData.prev_admissions_90days) || 0,
      };

      const predRes = await predictRisk(payload);
      const result = predRes.data.data;
      setPrediction(result);
      setStep("done");
    } catch (err) {
      setError(`Prediction failed: ${err.message}`);
      setStep(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPatientData(INITIAL_PATIENT);
    setClinicalData(INITIAL_CLINICAL);
    setPrediction(null);
    setError(null);
    setStep(null);
  };

  return (
    <div style={{ padding: "32px", maxWidth: "960px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#1a365d", marginBottom: "6px" }}>
          Patient Risk Assessment
        </h1>
        <p style={{ color: "#718096", fontSize: "15px" }}>
          Enter patient demographics and clinical data to generate an AI-powered 30-day readmission risk prediction.
        </p>
      </div>

      {/* Progress indicator */}
      <div
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "24px",
          alignItems: "center",
        }}
      >
        {[
          { key: null, label: "1. Enter Data" },
          { key: "creating", label: "2. Register Patient" },
          { key: "predicting", label: "3. AI Prediction" },
          { key: "done", label: "4. Results" },
        ].map((s, idx) => {
          const steps = [null, "creating", "predicting", "done"];
          const currentIdx = steps.indexOf(step);
          const thisIdx = idx;
          const isDone = currentIdx > thisIdx;
          const isActive = currentIdx === thisIdx;
          return (
            <React.Fragment key={s.key}>
              <div
                style={{
                  padding: "6px 14px",
                  borderRadius: "20px",
                  fontSize: "12px",
                  fontWeight: "600",
                  background: isDone ? "#38b2ac" : isActive ? "#ebf8ff" : "#f7fafc",
                  color: isDone ? "white" : isActive ? "#2b6cb0" : "#a0aec0",
                  border: `1px solid ${isDone ? "#38b2ac" : isActive ? "#bee3f8" : "#e2e8f0"}`,
                  transition: "all 0.3s",
                }}
              >
                {isDone ? "✓ " : ""}{s.label}
              </div>
              {idx < 3 && (
                <div
                  style={{
                    flex: 1,
                    height: "2px",
                    background: isDone ? "#38b2ac" : "#e2e8f0",
                    transition: "background 0.3s",
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      <form onSubmit={handleSubmit}>
        {/* Patient Information */}
        <SectionCard title="Patient Information" icon="👤">
          <FormField label="Full Name" required>
            <Input
              value={patientData.name}
              onChange={updatePatient("name")}
              placeholder="e.g. John Smith"
            />
          </FormField>
          <FormField label="Age">
            <Input
              type="number"
              value={patientData.age}
              onChange={updatePatient("age")}
              placeholder="18–95"
              min={0}
              max={150}
            />
          </FormField>
          <FormField label="Gender">
            <Select
              value={patientData.gender}
              onChange={updatePatient("gender")}
              options={[
                { value: "Male", label: "Male" },
                { value: "Female", label: "Female" },
                { value: "Other", label: "Other" },
              ]}
            />
          </FormField>
          <FormField label="Contact Number">
            <Input
              value={patientData.contactNumber}
              onChange={updatePatient("contactNumber")}
              placeholder="e.g. 555-0100"
            />
          </FormField>
          <FormField label="Email Address">
            <Input
              type="email"
              value={patientData.email}
              onChange={updatePatient("email")}
              placeholder="patient@example.com"
            />
          </FormField>
        </SectionCard>

        {/* Clinical Data */}
        <SectionCard title="Clinical Data" icon="🩺">
          <FormField label="Length of Stay (days)" hint="Current or most recent admission">
            <Input
              type="number"
              value={clinicalData.length_of_stay}
              onChange={updateClinical("length_of_stay")}
              placeholder="1–30"
              min={1}
              max={365}
            />
          </FormField>
          <FormField label="Number of Diagnoses" hint="Active diagnosis codes">
            <Input
              type="number"
              value={clinicalData.num_diagnoses}
              onChange={updateClinical("num_diagnoses")}
              placeholder="1–15"
              min={1}
              max={50}
            />
          </FormField>
          <FormField label="Number of Procedures" hint="Procedures performed during admission">
            <Input
              type="number"
              value={clinicalData.num_procedures}
              onChange={updateClinical("num_procedures")}
              placeholder="0–10"
              min={0}
              max={50}
            />
          </FormField>
          <FormField label="Number of Medications" hint="Medications at discharge">
            <Input
              type="number"
              value={clinicalData.num_medications}
              onChange={updateClinical("num_medications")}
              placeholder="1–20"
              min={0}
              max={100}
            />
          </FormField>
          <FormField label="Prior Admissions (90 days)" hint="Hospitalizations in past 90 days">
            <Input
              type="number"
              value={clinicalData.prev_admissions_90days}
              onChange={updateClinical("prev_admissions_90days")}
              placeholder="0–5"
              min={0}
              max={20}
            />
          </FormField>

          {/* Charlson Score slider */}
          <FormField label={`Charlson Comorbidity Score: ${clinicalData.charlson_score}`} hint="0 = no comorbidities, 10 = severe">
            <div style={{ padding: "4px 0" }}>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={clinicalData.charlson_score}
                onChange={(e) =>
                  setClinicalData((prev) => ({
                    ...prev,
                    charlson_score: Number(e.target.value),
                  }))
                }
                style={{
                  width: "100%",
                  accentColor: "#38b2ac",
                  height: "4px",
                  cursor: "pointer",
                }}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "11px",
                  color: "#a0aec0",
                  marginTop: "4px",
                }}
              >
                <span>0 (None)</span>
                <span>5 (Moderate)</span>
                <span>10 (Severe)</span>
              </div>
            </div>
          </FormField>

          {/* Checkboxes */}
          <FormField label="Admission Type">
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "10px 14px",
                borderRadius: "9px",
                border: `1px solid ${clinicalData.emergency_admission ? "#38b2ac" : "#e2e8f0"}`,
                background: clinicalData.emergency_admission ? "#e6fffa" : "white",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <input
                type="checkbox"
                checked={clinicalData.emergency_admission}
                onChange={updateClinicalCheck("emergency_admission")}
                style={{ accentColor: "#38b2ac", width: "16px", height: "16px", cursor: "pointer" }}
              />
              <span style={{ fontSize: "14px", color: "#2d3748", fontWeight: "500" }}>
                Emergency Admission
              </span>
            </label>
          </FormField>

          <FormField label="Discharge Disposition">
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "10px 14px",
                borderRadius: "9px",
                border: `1px solid ${clinicalData.discharge_to_home ? "#38b2ac" : "#e2e8f0"}`,
                background: clinicalData.discharge_to_home ? "#e6fffa" : "white",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <input
                type="checkbox"
                checked={clinicalData.discharge_to_home}
                onChange={updateClinicalCheck("discharge_to_home")}
                style={{ accentColor: "#38b2ac", width: "16px", height: "16px", cursor: "pointer" }}
              />
              <span style={{ fontSize: "14px", color: "#2d3748", fontWeight: "500" }}>
                Discharged to Home
              </span>
            </label>
          </FormField>
        </SectionCard>

        {error && (
          <div
            style={{
              padding: "14px 18px",
              background: "#fff5f5",
              border: "1px solid #feb2b2",
              borderRadius: "10px",
              color: "#e53e3e",
              marginBottom: "20px",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {/* Submit buttons */}
        <div style={{ display: "flex", gap: "12px" }}>
          <button
            type="submit"
            disabled={loading}
            style={{
              flex: 1,
              padding: "14px 32px",
              background: loading
                ? "#a0aec0"
                : "linear-gradient(135deg, #1a365d, #2a4a7f)",
              color: "white",
              border: "none",
              borderRadius: "12px",
              fontWeight: "700",
              fontSize: "16px",
              cursor: loading ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              boxShadow: loading ? "none" : "0 6px 20px rgba(26,54,93,0.3)",
              transition: "all 0.2s",
            }}
          >
            {loading ? (
              <>
                <span
                  style={{
                    display: "inline-block",
                    width: "18px",
                    height: "18px",
                    border: "2px solid white",
                    borderTopColor: "transparent",
                    borderRadius: "50%",
                    animation: "spin 0.8s linear infinite",
                  }}
                />
                {step === "creating"
                  ? "Registering patient…"
                  : step === "predicting"
                  ? "Running AI model…"
                  : "Processing…"}
              </>
            ) : (
              <>🤖 Predict Readmission Risk</>
            )}
          </button>

          {prediction && (
            <button
              type="button"
              onClick={handleReset}
              style={{
                padding: "14px 24px",
                background: "white",
                color: "#4a5568",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                fontWeight: "600",
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              ↺ New Assessment
            </button>
          )}
        </div>

        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </form>

      {prediction && <RiskCard prediction={prediction} />}
    </div>
  );
}
