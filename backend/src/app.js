"use strict";

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { connectMongo, sequelize } = require("./config/database");
const patientRoutes = require("./routes/patients");
const predictionRoutes = require("./routes/predictions");

const app = express();
const PORT = process.env.PORT || 5000;

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------
app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Request logger (dev-friendly)
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.use("/api/patients", patientRoutes);
app.use("/api/predictions", predictionRoutes);

// Health-check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "readmission-risk-backend", timestamp: new Date() });
});

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("[GlobalError]", err.message);
  res.status(err.status || 500).json({ success: false, message: err.message || "Server error." });
});

// ---------------------------------------------------------------------------
// Database connections & server start
// ---------------------------------------------------------------------------
(async () => {
  // MongoDB
  try {
    await connectMongo();
  } catch (err) {
    console.warn("[MongoDB] Skipping — app will run without persistent storage:", err.message);
  }

  // MySQL / Sequelize
  try {
    await sequelize.authenticate();
    console.log("[MySQL] Connection authenticated.");
    await sequelize.sync({ alter: false });
    console.log("[MySQL] Schema synchronized.");
  } catch (err) {
    console.warn("[MySQL] Skipping — MySQL not available:", err.message);
  }

  // Start HTTP server
  app.listen(PORT, () => {
    console.log(`\n========================================`);
    console.log(`  ReadmitAI Backend running on port ${PORT}`);
    console.log(`  http://localhost:${PORT}/api/health`);
    console.log(`========================================\n`);
  });
})();

module.exports = app;
