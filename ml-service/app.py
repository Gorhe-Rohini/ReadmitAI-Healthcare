"""
app.py
Flask ML microservice for hospital readmission risk prediction.
Runs on port 5001.
"""

import os
import sys
import logging
from flask import Flask, request, jsonify
from flask_cors import CORS

# ---------------------------------------------------------------------------
# Bootstrap: train model if artefacts are missing
# ---------------------------------------------------------------------------
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
if not os.path.exists(MODEL_PATH):
    print("[startup] model.pkl not found — running train_model.py …", flush=True)
    import train_model
    train_model.train_and_save_model()

from model_utils import predict_risk, load_model  # noqa: E402 (must come after training)

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# Pre-load model at startup so first request isn't slow
try:
    load_model()
    logger.info("Model loaded successfully at startup.")
except Exception as exc:
    logger.error("Failed to load model at startup: %s", exc)
    sys.exit(1)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/health", methods=["GET"])
def health():
    """Simple health-check endpoint."""
    return jsonify({"status": "ok", "service": "readmission-risk-ml"}), 200


@app.route("/predict", methods=["POST"])
def predict():
    """
    Accept patient clinical features as JSON and return risk prediction.

    Expected fields (all numeric):
        age, gender, length_of_stay, num_diagnoses, num_procedures,
        num_medications, emergency_admission, charlson_score,
        prev_admissions_90days, discharge_to_home
    """
    try:
        payload = request.get_json(force=True, silent=True)
        if not payload:
            return jsonify({"error": "Request body must be valid JSON."}), 400

        logger.info("Prediction request: %s", payload)
        result = predict_risk(payload)
        logger.info("Prediction result: %s", result)

        return jsonify(result), 200

    except FileNotFoundError as exc:
        logger.error("Model artefact missing: %s", exc)
        return jsonify({"error": str(exc)}), 503

    except Exception as exc:
        logger.exception("Unexpected error during prediction.")
        return jsonify({"error": f"Internal server error: {str(exc)}"}), 500


@app.route("/retrain", methods=["POST"])
def retrain():
    """
    Retrain the model on fresh synthetic data and reload it.
    Useful for demo / CI purposes.
    """
    try:
        import train_model
        from model_utils import reload_model
        train_model.train_and_save_model()
        reload_model()
        logger.info("Model retrained and reloaded.")
        return jsonify({"status": "retrained"}), 200
    except Exception as exc:
        logger.exception("Retraining failed.")
        return jsonify({"error": str(exc)}), 500


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    port = int(os.environ.get("ML_PORT", 5001))
    logger.info("Starting ML service on port %d …", port)
    app.run(host="0.0.0.0", port=port, debug=False)
