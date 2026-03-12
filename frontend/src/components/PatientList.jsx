import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getPatients, deletePatient } from "../services/api";

const MOCK_PATIENTS = [
  { patientId: "PAT-DEMO01", name: "Alice Johnson", age: 67, gender: "Female", contactNumber: "555-0101", createdAt: new Date().toISOString() },
  { patientId: "PAT-DEMO02", name: "Bob Martinez", age: 54, gender: "Male", contactNumber: "555-0102", createdAt: new Date().toISOString() },
  { patientId: "PAT-DEMO03", name: "Carol Smith", age: 42, gender: "Female", contactNumber: "555-0103", createdAt: new Date().toISOString() },
];

export default function PatientList() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [search, setSearch] = useState("");

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPatients();
      const data = res.data.data || [];
      setPatients(data.length > 0 ? data : MOCK_PATIENTS);
    } catch (err) {
      setError(err.message);
      setPatients(MOCK_PATIENTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  const handleDelete = async (patientId) => {
    if (!window.confirm(`Delete patient ${patientId}? This cannot be undone.`)) return;
    setDeleting(patientId);
    try {
      await deletePatient(patientId);
      setPatients((prev) => prev.filter((p) => p.patientId !== patientId));
    } catch (err) {
      alert(`Failed to delete: ${err.message}`);
    } finally {
      setDeleting(null);
    }
  };

  const filtered = patients.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.patientId?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "32px", maxWidth: "1200px", margin: "0 auto" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "28px",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#1a365d", marginBottom: "6px" }}>
            Patient Registry
          </h1>
          <p style={{ color: "#718096", fontSize: "15px" }}>
            {patients.length} registered patient{patients.length !== 1 ? "s" : ""}
          </p>
        </div>

        <button
          onClick={() => navigate("/predict")}
          style={{
            padding: "12px 24px",
            background: "linear-gradient(135deg, #38b2ac, #319795)",
            color: "white",
            border: "none",
            borderRadius: "10px",
            fontWeight: "600",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            boxShadow: "0 4px 12px rgba(56,178,172,0.4)",
            transition: "transform 0.2s, box-shadow 0.2s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow = "0 6px 16px rgba(56,178,172,0.5)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(56,178,172,0.4)";
          }}
        >
          + New Patient Assessment
        </button>
      </div>

      {error && (
        <div
          style={{
            padding: "12px 16px",
            background: "#fff5f5",
            border: "1px solid #feb2b2",
            borderRadius: "8px",
            color: "#e53e3e",
            fontSize: "13px",
            marginBottom: "20px",
          }}
        >
          ⚠️ API unavailable — showing demo data. ({error})
        </div>
      )}

      {/* Search */}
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
            padding: "16px 24px",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <span style={{ fontSize: "18px" }}>🔍</span>
          <input
            type="text"
            placeholder="Search by name or patient ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              border: "none",
              outline: "none",
              fontSize: "14px",
              color: "#2d3748",
              flex: 1,
              background: "transparent",
            }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              style={{
                border: "none",
                background: "none",
                color: "#a0aec0",
                fontSize: "16px",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          )}
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
            <thead>
              <tr style={{ background: "#f7fafc" }}>
                {["Patient ID", "Name", "Age", "Gender", "Contact", "Registered", "Actions"].map(
                  (h) => (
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
                        whiteSpace: "nowrap",
                      }}
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{ padding: "60px", textAlign: "center", color: "#a0aec0" }}
                  >
                    <div style={{ fontSize: "32px", marginBottom: "8px" }}>⏳</div>
                    Loading patients…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{ padding: "60px", textAlign: "center", color: "#a0aec0" }}
                  >
                    <div style={{ fontSize: "32px", marginBottom: "8px" }}>👤</div>
                    {search ? "No patients match your search." : "No patients registered yet."}
                  </td>
                </tr>
              ) : (
                filtered.map((p, idx) => (
                  <tr
                    key={p.patientId || idx}
                    style={{ borderBottom: "1px solid #f0f4f8" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#f7fafc")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "white")}
                  >
                    <td
                      style={{
                        padding: "16px 20px",
                        fontFamily: "monospace",
                        fontSize: "13px",
                        color: "#38b2ac",
                        fontWeight: "600",
                      }}
                    >
                      {p.patientId}
                    </td>
                    <td style={{ padding: "16px 20px", fontWeight: "600", color: "#2d3748" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div
                          style={{
                            width: "34px",
                            height: "34px",
                            borderRadius: "50%",
                            background: "linear-gradient(135deg, #1a365d, #2a4a7f)",
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "13px",
                            fontWeight: "700",
                            flexShrink: 0,
                          }}
                        >
                          {p.name?.[0]?.toUpperCase() || "?"}
                        </div>
                        {p.name}
                      </div>
                    </td>
                    <td style={{ padding: "16px 20px", color: "#4a5568" }}>
                      {p.age || "—"}
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <span
                        style={{
                          padding: "3px 10px",
                          borderRadius: "10px",
                          background:
                            p.gender === "Female" ? "#fff0f6" : p.gender === "Male" ? "#ebf8ff" : "#f7fafc",
                          color:
                            p.gender === "Female" ? "#d53f8c" : p.gender === "Male" ? "#3182ce" : "#718096",
                          fontSize: "12px",
                          fontWeight: "600",
                        }}
                      >
                        {p.gender || "—"}
                      </span>
                    </td>
                    <td style={{ padding: "16px 20px", color: "#718096" }}>
                      {p.contactNumber || "—"}
                    </td>
                    <td style={{ padding: "16px 20px", color: "#718096", fontSize: "13px" }}>
                      {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          onClick={() => navigate(`/predict?patientId=${p.patientId}&name=${encodeURIComponent(p.name)}&age=${p.age || ""}&gender=${p.gender || ""}`)}
                          style={{
                            padding: "6px 14px",
                            borderRadius: "7px",
                            border: "1px solid #bee3f8",
                            background: "#ebf8ff",
                            color: "#2b6cb0",
                            fontSize: "12px",
                            fontWeight: "600",
                            cursor: "pointer",
                          }}
                        >
                          Assess
                        </button>
                        <button
                          onClick={() => handleDelete(p.patientId)}
                          disabled={deleting === p.patientId}
                          style={{
                            padding: "6px 14px",
                            borderRadius: "7px",
                            border: "1px solid #feb2b2",
                            background: "#fff5f5",
                            color: "#e53e3e",
                            fontSize: "12px",
                            fontWeight: "600",
                            cursor: deleting === p.patientId ? "not-allowed" : "pointer",
                            opacity: deleting === p.patientId ? 0.6 : 1,
                          }}
                        >
                          {deleting === p.patientId ? "…" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <div
            style={{
              padding: "12px 24px",
              borderTop: "1px solid #e2e8f0",
              background: "#f7fafc",
              fontSize: "13px",
              color: "#718096",
            }}
          >
            Showing {filtered.length} of {patients.length} patient{patients.length !== 1 ? "s" : ""}
          </div>
        )}
      </div>
    </div>
  );
}
