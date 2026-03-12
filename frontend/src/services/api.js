import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Response interceptor for unified error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      "An unexpected error occurred.";
    console.error("[API Error]", message);
    return Promise.reject(new Error(message));
  }
);

// ---------------------------------------------------------------------------
// Patients
// ---------------------------------------------------------------------------
export const getPatients = () => api.get("/patients");

export const getPatient = (id) => api.get(`/patients/${id}`);

export const createPatient = (data) => api.post("/patients", data);

export const deletePatient = (id) => api.delete(`/patients/${id}`);

// ---------------------------------------------------------------------------
// Predictions
// ---------------------------------------------------------------------------
export const predictRisk = (data) => api.post("/predictions/predict", data);

export const getPredictionHistory = (patientId) =>
  api.get(`/predictions/history/${patientId}`);

export const getAllPredictions = (limit = 20) =>
  api.get(`/predictions/all?limit=${limit}`);

export default api;
