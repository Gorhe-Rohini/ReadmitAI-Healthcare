"""
model_utils.py
Utility functions for loading the trained model and running predictions.
"""

import joblib
import numpy as np
import os

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
FEATURES_PATH = os.path.join(os.path.dirname(__file__), "feature_names.pkl")

_model_cache = None
_features_cache = None


def load_model():
    """Load model and feature list from disk (cached after first call)."""
    global _model_cache, _features_cache
    if _model_cache is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(
                f"Model file not found at {MODEL_PATH}. "
                "Run train_model.py first."
            )
        _model_cache = joblib.load(MODEL_PATH)
        _features_cache = joblib.load(FEATURES_PATH)
    return _model_cache, _features_cache


def predict_risk(patient_data: dict) -> dict:
    """
    Given a dictionary of patient clinical features, return:
      - risk_score (0–100)
      - risk_level  ("Low" | "Medium" | "High")
      - top_risk_factors (list of {factor, importance})
    """
    model, feature_names = load_model()

    values = [float(patient_data.get(f, 0)) for f in feature_names]
    X = np.array(values).reshape(1, -1)

    # Probability of class 1 (readmitted)
    prob = float(model.predict_proba(X)[0][1])

    # Risk level thresholds
    if prob < 0.3:
        risk_level = "Low"
    elif prob < 0.6:
        risk_level = "Medium"
    else:
        risk_level = "High"

    # Top 5 contributing features by global importance
    importances = model.feature_importances_
    risk_factors = sorted(
        zip(feature_names, importances), key=lambda x: -x[1]
    )[:5]

    return {
        "risk_score": round(prob * 100, 1),
        "risk_level": risk_level,
        "top_risk_factors": [
            {"factor": k, "importance": round(float(v) * 100, 1)}
            for k, v in risk_factors
        ],
    }


def reload_model():
    """Force a reload of the model from disk (call after retraining)."""
    global _model_cache, _features_cache
    _model_cache = None
    _features_cache = None
    return load_model()
