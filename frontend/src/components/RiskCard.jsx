import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const RISK_COLORS = {
  Low: { bg: "#f0fff4", border: "#9ae6b4", badge: "#38a169", text: "#276749" },
  Medium: { bg: "#fffaf0", border: "#fbd38d", badge: "#dd6b20", text: "#7b341e" },
  High: { bg: "#fff5f5", border: "#feb2b2", badge: "#e53e3e", text: "#742a2a" },
};

const FACTOR_LABELS = {
  age: "Age",
  gender: "Gender",
  length_of_stay: "Length of Stay",
  num_diagnoses: "No. of Diagnoses",
  num_procedures: "No. of Procedures",
  num_medications: "No. of Medications",
  emergency_admission: "Emergency Admission",
  charlson_score: "Charlson Score",
  prev_admissions_90days: "Prior Admissions (90d)",
  discharge_to_home: "Discharged to Home",
};

const CustomBarTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: "white",
          border: "1px solid #e2e8f0",
          borderRadius: "8px",
          padding: "8px 14px",
          fontSize: 13,
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
      >
        <div style={{ fontWeight: 600, color: "#1a365d" }}>{label}</div>
        <div style={{ color: "#38b2ac", marginTop: 2 }}>
          Importance: {payload[0].value}%
        </div>
      </div>
    );
  }
  return null;
};

// Circular gauge using SVG
function RiskGauge({ score, level }) {
  const colors = RISK_COLORS[level] || RISK_COLORS.Low;
  const radius = 68;
  const stroke = 12;
  const circumference = 2 * Math.PI * radius;
  const fillPct = score / 100;
  const dashOffset = circumference * (1 - fillPct);

  const gaugeColor =
    level === "Low" ? "#38a169" : level === "Medium" ? "#dd6b20" : "#e53e3e";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div style={{ position: "relative", width: 160, height: 160 }}>
        <svg width="160" height="160" style={{ transform: "rotate(-90deg)" }}>
          {/* Background track */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={stroke}
          />
          {/* Progress arc */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke={gaugeColor}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 1s ease-in-out" }}
          />
        </svg>
        {/* Center text */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: "32px",
              fontWeight: "800",
              color: gaugeColor,
              lineHeight: 1,
            }}
          >
            {score}
          </div>
          <div style={{ fontSize: "12px", color: "#718096", marginTop: "2px" }}>
            / 100
          </div>
        </div>
      </div>

      {/* Risk level badge */}
      <div
        style={{
          marginTop: "12px",
          padding: "6px 20px",
          borderRadius: "20px",
          background: colors.badge,
          color: "white",
          fontWeight: "700",
          fontSize: "15px",
          letterSpacing: "0.5px",
          boxShadow: `0 4px 12px ${colors.badge}55`,
        }}
      >
        {level} Risk
      </div>
    </div>
  );
}

export default function RiskCard({ prediction }) {
  if (!prediction) return null;

  const {
    patientName,
    patientId,
    risk_score,
    risk_level,
    top_risk_factors = [],
    timestamp,
  } = prediction;

  const colors = RISK_COLORS[risk_level] || RISK_COLORS.Low;

  const chartData = top_risk_factors.map((f) => ({
    name: FACTOR_LABELS[f.factor] || f.factor,
    value: f.importance,
  }));

  const barColors =
    risk_level === "High"
      ? ["#e53e3e", "#fc8181", "#feb2b2", "#fed7d7", "#fff5f5"]
      : risk_level === "Medium"
      ? ["#dd6b20", "#ed8936", "#f6ad55", "#fbd38d", "#fefcbf"]
      : ["#38a169", "#48bb78", "#68d391", "#9ae6b4", "#c6f6d5"];

  return (
    <div
      style={{
        background: "white",
        borderRadius: "20px",
        border: `2px solid ${colors.border}`,
        boxShadow: `0 8px 32px rgba(0,0,0,0.1)`,
        overflow: "hidden",
        marginTop: "24px",
        animation: "fadeInUp 0.4s ease",
      }}
    >
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div
        style={{
          background: `linear-gradient(135deg, #1a365d, #2a4a7f)`,
          padding: "20px 28px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <div style={{ fontSize: "12px", color: "#90cdf4", fontWeight: "500", marginBottom: "4px" }}>
            PREDICTION RESULT
          </div>
          <h2 style={{ color: "white", fontSize: "20px", fontWeight: "700" }}>
            {patientName || "Unknown Patient"}
          </h2>
          {patientId && (
            <div style={{ color: "#bee3f8", fontSize: "13px", marginTop: "2px" }}>
              ID: {patientId}
            </div>
          )}
        </div>
        {timestamp && (
          <div
            style={{
              color: "#90cdf4",
              fontSize: "12px",
              textAlign: "right",
            }}
          >
            {new Date(timestamp).toLocaleString()}
          </div>
        )}
      </div>

      {/* Content */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "200px 1fr",
          gap: "0",
        }}
      >
        {/* Left: Gauge */}
        <div
          style={{
            borderRight: "1px solid #e2e8f0",
            background: colors.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "8px",
          }}
        >
          <RiskGauge score={risk_score} level={risk_level} />
        </div>

        {/* Right: Risk factors chart */}
        <div style={{ padding: "24px 28px" }}>
          <div
            style={{
              fontSize: "15px",
              fontWeight: "700",
              color: "#1a365d",
              marginBottom: "4px",
            }}
          >
            Top Contributing Risk Factors
          </div>
          <p style={{ fontSize: "12px", color: "#718096", marginBottom: "16px" }}>
            Model feature importance scores
          </p>

          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f4f8" />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: "#718096" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={140}
                  tick={{ fontSize: 12, fill: "#4a5568" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomBarTooltip />} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {chartData.map((_, idx) => (
                    <Cell key={idx} fill={barColors[idx % barColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ color: "#718096", fontSize: "14px" }}>
              No risk factors available.
            </div>
          )}
        </div>
      </div>

      {/* Footer note */}
      <div
        style={{
          background: "#f7fafc",
          borderTop: "1px solid #e2e8f0",
          padding: "12px 28px",
          fontSize: "12px",
          color: "#718096",
        }}
      >
        ℹ️ This prediction is generated by a Random Forest ML model trained on synthetic data.
        Always consult a qualified clinician before making clinical decisions.
      </div>
    </div>
  );
}
