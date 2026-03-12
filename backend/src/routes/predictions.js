"use strict";

const express = require("express");
const router = express.Router();
const {
  predictRisk,
  getPredictionHistory,
  getAllPredictions,
} = require("../controllers/predictionController");

// POST /api/predictions/predict
router.post("/predict", predictRisk);

// GET  /api/predictions/all
router.get("/all", getAllPredictions);

// GET  /api/predictions/history/:patientId
router.get("/history/:patientId", getPredictionHistory);

module.exports = router;
