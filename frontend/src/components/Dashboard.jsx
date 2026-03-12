import React, { useEffect, useState, useCallback } from "react";
import { getPatients, getAllPredictions } from "../services/api";
import RiskChart from "./RiskChart";

const MOCK_PREDICTIONS = [
  { _id: "1", patientId: "PAT-DEMO01", patientName: "Alice Johnson", riskScore: 72, riskLevel: "High", createdAt: new Date(Date.now() - 3600000).toISOString() },
  { _id: "2", patientId: "PAT-DEMO02", patientName: "Bob Martinez", riskScore: 45, riskLevel: "Medium", createdAt: new Date(Date.now() - 7200000).toISOString() },
  { _id: "3", patientId: "PAT-DEMO03", patientName: "Carol Smith", riskScore: 18, riskLevel: "Low", createdAt: new Date(Date.now() - 10800000).toISOString() },
  { _id: "4", patientId: "PAT-DEMO04", patientName: "David Lee", riskScore: 63, riskLevel: "High", createdAt: new Date(Date.now() - 14400000).toISOString() },
  { _id: "5", patientId: "PAT-DEMO05", patientName: "Emma Wilson", riskScore: 29, riskLevel: "Low", createdAt: new Date(Date.now() - 18000000).toISOString() },
  { _id: "6", patientId: "PAT-DEMO06", patientName: "Frank Brown", riskScore: 55, riskLevel: "Medium", createdAt: new Date(Date.now() - 21600000).toISOString() },
];

const RISK_BADGE = {
  High: { bg: "#fff5f5", color: "#e53e3e", border: "#feb2b2" },
  Medium: { bg: "#fffaf0", color: "#dd6b20", border: "#fbd38d" },
  Low: { bg: "#f0fff4", color: "#38a169", border: "#9ae6b4" },
};

function StatCard({ label, value, icon, color, subLabel }) {
  return (
    <div
      style={{
        background: "white",
        borderRadius: "16px",
        padding: "24px",
        display: "flex",
        alignItems: "center",
        gap: "18px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
        border: "1px solid #e2e8f0",
        transition: "transform 0.2s, box-shadow 0.2s",
        cursor: "default",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.06)";
      }}
    >
      <div
        style={{
          width: "56px",
          height: "56px",
          borderRadius: "14px",
          background: color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "24px",
          flexShrink: 0,
          boxShadow: `0 4px 12px ${color}88`,
        }}
      >
        {icon}
      </div>
      <div>
        <div
          style={{
            fontSize: "28px",
            fontWeight: "800",
            color: "#1a365d",
            lineHeight: 1,
          }}
        >
          {value}
        </div>
        <div style={{ fontSize: "14px", color: "#718096", marginTop: "4px", fontWeight: "500" }}>
          {label}
        </div>
        {subLabel && (
          <div style={{ fontSize: "11px", color: "#a0aec0", marginTop: "2px" }}>
            {subLabel}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [patients, setPatients] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [pRes, predRes] = await Promise.allSettled([
        getPatients(),
        getAllPredictions(20),
      ]);
      setPatients(pRes.status === "fulfilled" ? pRes.value.data.data || [] : []);
      const preds =
        predRes.status === "fulfilled" ? predRes.value.data.data || [] : [];
      setPredictions(preds.length > 0 ? preds : MOCK_PREDICTIONS);
    } catch (err) {
      setError(err.message);
      setPredictions(MOCK_PREDICTIONS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Compute stats
  const highRisk = predictions.filter((p) => p.riskLevel === "High").length;
  const medRisk = predictions.filter((p) => p.riskLevel === "Medium").length;
  const lowRisk = predictions.filter((p) => p.riskLevel === "Low").length;

  const chartData = [
    { name: "Low", value: lowRisk },
    { name: "Medium", value: medRisk },
    { name: "High", value: highRisk },
  ].filter((d) => d.value > 0);

  const recentPreds = [...predictions].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  ).slice(0, 10);

  return (
    <div style={{ padding: "32px", maxWidth: "1400px", margin: "0 auto" }}>
      {/* Page header */}
      <div style={{ marginBottom: "32px" }}>
        <h1
          style={{
            fontSize: "28px",
            fontWeight: "800",
            color: "#1a365d",
            marginBottom: "6px",
          }}
        >
          Clinical Dashboard
        </h1>
        <p style={{ color: "#718096", fontSize: "15px" }}>
          Real-time overview of patient readmission risk across your facility.
        </p>
        {error && (
          <div
            style={{
              marginTop: "12px",
              padding: "10px 16px",
              background: "#fff5f5",
              border: "1px solid #feb2b2",
              borderRadius: "8px",
              color: "#e53e3e",
              fontSize: "13px",
            }}
          >
            ⚠️ API unavailable — showing demo data. ({error})
          </div>
        )}
      </div>

      {/* Stat cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "20px",
          marginBottom: "32px",
        }}
      >
        <StatCard
          label="Total Patients"
          value={loading ? "…" : patients.length}
          icon="👥"
          color="#ebf8ff"
          subLabel="Registered in system"
        />
        <StatCard
          label="High Risk"
          value={loading ? "…" : highRisk}
          icon="🔴"
          color="#fff5f5"
          subLabel="Score ≥ 60 — Urgent review"
        />
        <StatCard
          label="Medium Risk"
          value={loading ? "…" : medRisk}
          icon="🟠"
          color="#fffaf0"
          subLabel="Score 30–59 — Monitor closely"
        />
        <StatCard
          label="Low Risk"
          value={loading ? "…" : lowRisk}
          icon="🟢"
          color="#f0fff4"
          subLabel="Score < 30 — Routine follow-up"
        />
      </div>

      {/* Main content */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 340px",
          gap: "24px",
          alignItems: "start",
        }}
      >
        {/* Recent predictions table */}
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
            border: "1px solid #e2e8f0",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "20px 24px",
              borderBottom: "1px solid #e2e8f0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <h2 style={{ fontSize: "16px", fontWeight: "700", color: "#1a365d" }}>
                Recent Predictions
              </h2>
              <p style={{ fontSize: "13px", color: "#718096", marginTop: "2px" }}>
                Last {recentPreds.length} assessments
              </p>
            </div>
            <button
              onClick={fetchData}
              style={{
                padding: "7px 14px",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                background: "white",
                color: "#4a5568",
                fontSize: "13px",
                fontWeight: "500",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                cursor: "pointer",
              }}
            >
              ↺ Refresh
            </button>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "14px",
              }}
            >
              <thead>
                <tr style={{ background: "#f7fafc" }}>
                  {["Patient ID", "Name", "Risk Score", "Risk Level", "Date"].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "12px 20px",
                        textAlign: "left",
                        color: "#718096",
                        fontWeight: "600",
                        fontSize: "12px",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} style={{ padding: "40px", textAlign: "center", color: "#a0aec0" }}>
                      Loading…
                    </td>
                  </tr>
                ) : recentPreds.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: "40px", textAlign: "center", color: "#a0aec0" }}>
                      No predictions yet. Submit a patient assessment to get started.
                    </td>
                  </tr>
                ) : (
                  recentPreds.map((p, idx) => {
                    const badge = RISK_BADGE[p.riskLevel] || RISK_BADGE.Low;
                    return (
                      <tr
                        key={p._id || idx}
                        style={{
                          borderBottom: "1px solid #f0f4f8",
                          transition: "background 0.15s",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "#f7fafc")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "white")}
                      >
                        <td style={{ padding: "14px 20px", color: "#4a5568", fontFamily: "monospace", fontSize: "13px" }}>
                          {p.patientId}
                        </td>
                        <td style={{ padding: "14px 20px", fontWeight: "500", color: "#2d3748" }}>
                          {p.patientName}
                        </td>
                        <td style={{ padding: "14px 20px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <div
                              style={{
                                width: "80px",
                                height: "6px",
                                background: "#e2e8f0",
                                borderRadius: "3px",
                                overflow: "hidden",
                              }}
                            >
                              <div
                                style={{
                                  width: `${p.riskScore}%`,
                                  height: "100%",
                                  background: badge.color,
                                  borderRadius: "3px",
                                  transition: "width 0.5s ease",
                                }}
                              />
                            </div>
                            <span style={{ fontWeight: "600", color: badge.color }}>
                              {p.riskScore}
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: "14px 20px" }}>
                          <span
                            style={{
                              padding: "4px 12px",
                              borderRadius: "12px",
                              background: badge.bg,
                              color: badge.color,
                              border: `1px solid ${badge.border}`,
                              fontSize: "12px",
                              fontWeight: "600",
                            }}
                          >
                            {p.riskLevel}
                          </span>
                        </td>
                        <td style={{ padding: "14px 20px", color: "#718096", fontSize: "13px" }}>
                          {new Date(p.createdAt).toLocaleDateString()}{" "}
                          {new Date(p.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Risk chart */}
        <RiskChart data={chartData} />
      </div>
    </div>
  );
}
