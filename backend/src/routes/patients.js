"use strict";

const express = require("express");
const router = express.Router();
const {
  getAllPatients,
  getPatientById,
  createPatient,
  deletePatient,
} = require("../controllers/patientController");

// GET  /api/patients
router.get("/", getAllPatients);

// GET  /api/patients/:id
router.get("/:id", getPatientById);

// POST /api/patients
router.post("/", createPatient);

// DELETE /api/patients/:id
router.delete("/:id", deletePatient);

module.exports = router;
