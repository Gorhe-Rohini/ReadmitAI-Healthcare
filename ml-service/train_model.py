"""
train_model.py
Generates synthetic patient data and trains a RandomForestClassifier
for predicting 30-day hospital readmission risk.
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os

RANDOM_STATE = 42
N_SAMPLES = 1000

OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(OUTPUT_DIR, "model.pkl")
FEATURES_PATH = os.path.join(OUTPUT_DIR, "feature_names.pkl")


def generate_synthetic_data(n_samples: int = N_SAMPLES) -> pd.DataFrame:
    """
    Generate synthetic patient admission data with realistic correlations.
    """
    rng = np.random.default_rng(RANDOM_STATE)

    age = rng.integers(18, 96, size=n_samples).astype(float)
    gender = rng.integers(0, 2, size=n_samples).astype(float)            # 0=M, 1=F
    length_of_stay = rng.integers(1, 31, size=n_samples).astype(float)
    num_diagnoses = rng.integers(1, 16, size=n_samples).astype(float)
    num_procedures = rng.integers(0, 11, size=n_samples).astype(float)
    num_medications = rng.integers(1, 21, size=n_samples).astype(float)
    emergency_admission = rng.integers(0, 2, size=n_samples).astype(float)
    charlson_score = rng.integers(0, 11, size=n_samples).astype(float)
    prev_admissions_90days = rng.integers(0, 6, size=n_samples).astype(float)
    discharge_to_home = rng.integers(0, 2, size=n_samples).astype(float)

    # Compute readmission probability using domain-informed weights
    log_odds = (
        -3.5
        + 0.025 * age
        + 0.05 * length_of_stay
        + 0.12 * num_diagnoses
        + 0.08 * num_procedures
        + 0.06 * num_medications
        + 0.45 * emergency_admission
        + 0.35 * charlson_score
        + 0.80 * prev_admissions_90days
        - 0.50 * discharge_to_home
        + 0.02 * gender
        + rng.normal(0, 0.5, size=n_samples)   # random noise
    )
    prob = 1.0 / (1.0 + np.exp(-log_odds))
    readmitted_30days = (rng.random(size=n_samples) < prob).astype(int)

    df = pd.DataFrame({
        "age": age,
        "gender": gender,
        "length_of_stay": length_of_stay,
        "num_diagnoses": num_diagnoses,
        "num_procedures": num_procedures,
        "num_medications": num_medications,
        "emergency_admission": emergency_admission,
        "charlson_score": charlson_score,
        "prev_admissions_90days": prev_admissions_90days,
        "discharge_to_home": discharge_to_home,
        "readmitted_30days": readmitted_30days,
    })

    readmit_rate = readmitted_30days.mean() * 100
    print(f"[Data] Generated {n_samples} samples. Readmission rate: {readmit_rate:.1f}%")
    return df


def train_and_save_model():
    print("=" * 60)
    print("  Hospital Readmission Risk — Model Training")
    print("=" * 60)

    # 1. Generate data
    df = generate_synthetic_data()

    feature_names = [
        "age", "gender", "length_of_stay", "num_diagnoses",
        "num_procedures", "num_medications", "emergency_admission",
        "charlson_score", "prev_admissions_90days", "discharge_to_home",
    ]

    X = df[feature_names]
    y = df["readmitted_30days"]

    # 2. Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y
    )
    print(f"[Split] Train: {len(X_train)}  Test: {len(X_test)}")

    # 3. Train
    print("[Train] Fitting RandomForestClassifier …")
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=None,
        min_samples_split=5,
        min_samples_leaf=2,
        class_weight="balanced",
        random_state=RANDOM_STATE,
        n_jobs=-1,
    )
    model.fit(X_train, y_train)

    # 4. Evaluate
    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"\n[Results] Accuracy: {acc * 100:.2f}%\n")
    print(classification_report(y_test, y_pred, target_names=["Not Readmitted", "Readmitted"]))

    # 5. Feature importances
    print("[Feature Importances]")
    for name, imp in sorted(
        zip(feature_names, model.feature_importances_), key=lambda x: -x[1]
    ):
        print(f"  {name:30s} {imp * 100:.2f}%")

    # 6. Save artefacts
    joblib.dump(model, MODEL_PATH)
    joblib.dump(feature_names, FEATURES_PATH)
    print(f"\n[Saved] {MODEL_PATH}")
    print(f"[Saved] {FEATURES_PATH}")
    print("=" * 60)
    print("Training complete.")


if __name__ == "__main__":
    train_and_save_model()
