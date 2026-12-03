from pathlib import Path

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


SERVER_DIR = Path(__file__).resolve().parents[1]
DATASET_PATH = SERVER_DIR / "data" / "aquaindex_heavy_metals_synthetic_dataset.csv"
MODEL_PATH = SERVER_DIR / "models" / "water_quality_prediction_model.joblib"

CATEGORICAL_FEATURES = ["district", "state", "water_source_type"]
NUMERICAL_FEATURES = [
    "latitude",
    "longitude",
    "pH",
    "TDS_mg_L",
    "turbidity_NTU",
    "year",
]
FEATURE_COLUMNS = CATEGORICAL_FEATURES + NUMERICAL_FEATURES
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


def train_and_save_model():
    dataset = pd.read_csv(DATASET_PATH)
    dataset["year"] = pd.to_datetime(dataset["sample_date"], errors="raise").dt.year

    required_columns = FEATURE_COLUMNS + TARGET_COLUMNS
    missing = [column for column in required_columns if column not in dataset.columns]
    if missing:
        raise ValueError(f"Training dataset is missing columns: {', '.join(missing)}.")
    if dataset[required_columns].isnull().any().any():
        raise ValueError("Training data contains missing model inputs or target values.")

    preprocessor = ColumnTransformer(
        transformers=[
            (
                "categorical",
                OneHotEncoder(handle_unknown="ignore"),
                CATEGORICAL_FEATURES,
            ),
            ("numerical", "passthrough", NUMERICAL_FEATURES),
        ]
    )
    model = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            (
                "model",
                RandomForestRegressor(
                    n_estimators=200,
                    random_state=42,
                    n_jobs=-1,
                ),
            ),
        ]
    )
    model.fit(dataset[FEATURE_COLUMNS], dataset[TARGET_COLUMNS])

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    import joblib

    joblib.dump(
        {
            "model": model,
            "feature_columns": FEATURE_COLUMNS,
            "target_columns": TARGET_COLUMNS,
            "training_records": len(dataset),
        },
        MODEL_PATH,
    )
    return len(dataset)


if __name__ == "__main__":
    count = train_and_save_model()
    print(f"Trained Random Forest on {count} records and saved {MODEL_PATH}.")
