"use strict";

const { v4: uuidv4 } = require("uuid");
const { Patient } = require("../models/Patient");

// ---------------------------------------------------------------------------
// GET /api/patients — list all patients
// ---------------------------------------------------------------------------
async function getAllPatients(req, res) {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, count: patients.length, data: patients });
  } catch (err) {
    console.error("[patientController] getAllPatients:", err.message);
    return res.status(500).json({ success: false, message: "Failed to retrieve patients." });
  }
}

// ---------------------------------------------------------------------------
// GET /api/patients/:id — get patient by patientId
// ---------------------------------------------------------------------------
async function getPatientById(req, res) {
  try {
    const patient = await Patient.findOne({ patientId: req.params.id }).lean();
    if (!patient) {
      return res.status(404).json({ success: false, message: "Patient not found." });
    }
    return res.status(200).json({ success: true, data: patient });
  } catch (err) {
    console.error("[patientController] getPatientById:", err.message);
    return res.status(500).json({ success: false, message: "Failed to retrieve patient." });
  }
}

// ---------------------------------------------------------------------------
// POST /api/patients — create a new patient
// ---------------------------------------------------------------------------
async function createPatient(req, res) {
  try {
    const { name, age, gender, contactNumber, email, address } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: "Patient name is required." });
    }

    const patientId = `PAT-${uuidv4().split("-")[0].toUpperCase()}`;

    const patient = new Patient({
      patientId,
      name: name.trim(),
      age: age ? Number(age) : undefined,
      gender: gender || "Male",
      contactNumber: contactNumber || "",
      email: email || "",
      address: address || "",
    });

    const saved = await patient.save();
    return res.status(201).json({ success: true, data: saved });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: "Patient ID already exists." });
    }
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(", ") });
    }
    console.error("[patientController] createPatient:", err.message);
    return res.status(500).json({ success: false, message: "Failed to create patient." });
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/patients/:id — delete patient by patientId
// ---------------------------------------------------------------------------
async function deletePatient(req, res) {
  try {
    const deleted = await Patient.findOneAndDelete({ patientId: req.params.id });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Patient not found." });
    }
    return res.status(200).json({ success: true, message: "Patient deleted successfully." });
  } catch (err) {
    console.error("[patientController] deletePatient:", err.message);
    return res.status(500).json({ success: false, message: "Failed to delete patient." });
  }
}

module.exports = { getAllPatients, getPatientById, createPatient, deletePatient };
