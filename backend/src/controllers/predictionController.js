"use strict";

const axios = require("axios");
const { PredictionResult } = require("../models/Patient");

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:5001";

// ---------------------------------------------------------------------------
// POST /api/predictions/predict
// ---------------------------------------------------------------------------
async function predictRisk(req, res) {
  try {
    const {
      patientId,
      patientName,
      age,
      gender,
      length_of_stay,
      num_diagnoses,
      num_procedures,
      num_medications,
      emergency_admission,
      charlson_score,
      prev_admissions_90days,
      discharge_to_home,
    } = req.body;

    // Build clinical feature payload for ML service
    const clinicalData = {
      age: Number(age) || 0,
      gender: gender === "Female" || gender === 1 ? 1 : 0,
      length_of_stay: Number(length_of_stay) || 1,
      num_diagnoses: Number(num_diagnoses) || 1,
      num_procedures: Number(num_procedures) || 0,
      num_medications: Number(num_medications) || 1,
      emergency_admission: emergency_admission ? 1 : 0,
      charlson_score: Number(charlson_score) || 0,
      prev_admissions_90days: Number(prev_admissions_90days) || 0,
      discharge_to_home: discharge_to_home ? 1 : 0,
    };

    // Call ML service
    let mlResult;
    try {
      const response = await axios.post(`${ML_SERVICE_URL}/predict`, clinicalData, {
        timeout: 10000,
        headers: { "Content-Type": "application/json" },
      });
      mlResult = response.data;
    } catch (mlErr) {
      console.error("[predictionController] ML service error:", mlErr.message);
      return res.status(502).json({
        success: false,
        message: `ML service unavailable: ${mlErr.message}`,
      });
    }

    const { risk_score, risk_level, top_risk_factors } = mlResult;

    // Persist prediction to MongoDB (non-blocking)
    if (patientId) {
      const record = new PredictionResult({
        patientId,
        patientName: patientName || "Unknown",
        riskScore: risk_score,
        riskLevel: risk_level,
        topRiskFactors: top_risk_factors,
        clinicalData,
      });
      record.save().catch((e) =>
        console.warn("[predictionController] Could not save prediction:", e.message)
      );
    }

    return res.status(200).json({
      success: true,
      data: {
        patientId,
        patientName,
        risk_score,
        risk_level,
        top_risk_factors,
        clinicalData,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error("[predictionController] predictRisk:", err.message);
    return res.status(500).json({ success: false, message: "Prediction failed." });
  }
}

// ---------------------------------------------------------------------------
// GET /api/predictions/history/:patientId
// ---------------------------------------------------------------------------
async function getPredictionHistory(req, res) {
  try {
    const { patientId } = req.params;
    const limit = Math.min(Number(req.query.limit) || 50, 200);

    const history = await PredictionResult.find({ patientId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({ success: true, count: history.length, data: history });
  } catch (err) {
    console.error("[predictionController] getPredictionHistory:", err.message);
    return res.status(500).json({ success: false, message: "Failed to retrieve history." });
  }
}

// ---------------------------------------------------------------------------
// GET /api/predictions/all — get all recent predictions (dashboard)
// ---------------------------------------------------------------------------
async function getAllPredictions(req, res) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const predictions = await PredictionResult.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return res.status(200).json({ success: true, count: predictions.length, data: predictions });
  } catch (err) {
    console.error("[predictionController] getAllPredictions:", err.message);
    return res.status(500).json({ success: false, message: "Failed to retrieve predictions." });
  }
}

module.exports = { predictRisk, getPredictionHistory, getAllPredictions };
