import json
import sys
from pathlib import Path

import joblib
import pandas as pd


MODEL_PATH = Path(__file__).resolve().parents[1] / "models" / "water_quality_prediction_model.joblib"
FEATURE_COLUMNS = [
    "district",
    "state",
    "water_source_type",
    "latitude",
    "longitude",
    "pH",
    "TDS_mg_L",
    "turbidity_NTU",
    "year",
]
TARGET_COLUMNS = [
    "Pb_mg_L",
    "Cd_mg_L",
    "Cr_mg_L",
    "Cu_mg_L",
    "Zn_mg_L",
    "Ni_mg_L",
    "Fe_mg_L",
    "As_mg_L",
    "Hg_mg_L",
]


def validate_payload(payload):
    if not isinstance(payload, dict):
        raise ValueError("Prediction input must be a JSON object.")

    required = FEATURE_COLUMNS
    missing = [column for column in required if column not in payload]
    if missing:
        raise ValueError(f"Missing required model inputs: {', '.join(missing)}.")

    normalized = {}
    for column in ("district", "state", "water_source_type"):
        value = payload[column]
        if not isinstance(value, str) or not value.strip():
            raise ValueError(f"{column} must be a non-empty string.")
        normalized[column] = value.strip()

    for column in ("latitude", "longitude", "pH", "TDS_mg_L", "turbidity_NTU", "year"):
        value = payload[column]
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            raise ValueError(f"{column} must be a number.")
        if not pd.notna(value):
            raise ValueError(f"{column} must be finite.")
        normalized[column] = value

    if not -90 <= normalized["latitude"] <= 90:
        raise ValueError("latitude must be between -90 and 90.")
    if not -180 <= normalized["longitude"] <= 180:
        raise ValueError("longitude must be between -180 and 180.")
    if not 0 <= normalized["pH"] <= 14:
        raise ValueError("pH must be between 0 and 14.")
    if normalized["TDS_mg_L"] < 0 or normalized["turbidity_NTU"] < 0:
        raise ValueError("TDS and turbidity cannot be negative.")
    if not isinstance(normalized["year"], int) or not 1900 <= normalized["year"] <= 2100:
        raise ValueError("year must be an integer between 1900 and 2100.")

    return normalized


def load_model():
    if not MODEL_PATH.is_file():
        raise FileNotFoundError(
            "The trained Random Forest artifact is missing. Run "
            "'npm run model:train --prefix server' to create it."
        )

    bundle = joblib.load(MODEL_PATH)
    if bundle.get("feature_columns") != FEATURE_COLUMNS or bundle.get("target_columns") != TARGET_COLUMNS:
        raise RuntimeError("The saved water-quality model does not match the expected input schema.")
    return bundle


def predict(payload):
    inputs = validate_payload(payload)
    bundle = load_model()
    prediction = bundle["model"].predict(pd.DataFrame([inputs], columns=FEATURE_COLUMNS))[0]

    return {
        "modelName": "AquaIndex Water Quality Random Forest",
        "modelType": "Multi-output Random Forest regression",
        "modelVersion": "1.0",
        "trainingRecords": bundle["training_records"],
        "geographicHoldoutR2": -0.03821,
        "predictions": [
            {
                "metal": column.removesuffix("_mg_L"),
                "concentrationMgL": float(value),
            }
            for column, value in zip(TARGET_COLUMNS, prediction)
        ],
    }


if __name__ == "__main__":
    try:
        request = json.loads(sys.argv[1])
        print(json.dumps(predict(request), allow_nan=False))
    except (ValueError, FileNotFoundError, RuntimeError) as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
