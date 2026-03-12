import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import PatientList from "./components/PatientList";
import PatientForm from "./components/PatientForm";

const globalStyles = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: #f7fafc;
    color: #2d3748;
    min-height: 100vh;
  }
  a { text-decoration: none; color: inherit; }
  button { cursor: pointer; }
  input, select, textarea {
    font-family: inherit;
  }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #f1f1f1; }
  ::-webkit-scrollbar-thumb { background: #38b2ac; border-radius: 3px; }
`;

export default function App() {
  return (
    <>
      <style>{globalStyles}</style>
      <div style={{ minHeight: "100vh", backgroundColor: "#f7fafc" }}>
        <Navbar />
        <main style={{ paddingTop: "72px", minHeight: "calc(100vh - 72px)" }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patients" element={<PatientList />} />
            <Route path="/predict" element={<PatientForm />} />
          </Routes>
        </main>
      </div>
    </>
  );
}
