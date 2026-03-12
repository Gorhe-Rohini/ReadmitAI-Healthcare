"use strict";

const mongoose = require("mongoose");

// ---------------------------------------------------------------------------
// Patient schema (MongoDB)
// ---------------------------------------------------------------------------

const PatientSchema = new mongoose.Schema(
  {
    patientId: {
      type: String,
      required: [true, "patientId is required"],
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Patient name is required"],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    age: {
      type: Number,
      min: 0,
      max: 150,
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: "Male",
    },
    contactNumber: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    address: {
      type: String,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ---------------------------------------------------------------------------
// Prediction sub-document embedded in Patient for quick lookup
// (Full history stored separately in PredictionResult)
// ---------------------------------------------------------------------------

const PredictionResultSchema = new mongoose.Schema(
  {
    patientId: {
      type: String,
      required: true,
      index: true,
    },
    patientName: String,
    riskScore: Number,
    riskLevel: {
      type: String,
      enum: ["Low", "Medium", "High"],
    },
    topRiskFactors: [
      {
        factor: String,
        importance: Number,
      },
    ],
    clinicalData: {
      age: Number,
      gender: Number,
      length_of_stay: Number,
      num_diagnoses: Number,
      num_procedures: Number,
      num_medications: Number,
      emergency_admission: Number,
      charlson_score: Number,
      prev_admissions_90days: Number,
      discharge_to_home: Number,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { versionKey: false }
);

const Patient = mongoose.model("Patient", PatientSchema);
const PredictionResult = mongoose.model("PredictionResult", PredictionResultSchema);

module.exports = { Patient, PredictionResult };
