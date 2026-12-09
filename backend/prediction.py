import pandas as pd

from model_loader import load_model

CATEGORICAL_FEATURES = ["category", "merchant", "job"]
NUMERIC_FEATURES = [
    "amt", "amount_log", "transaction_hour", "transaction_day",
    "transaction_month", "transaction_dayofweek", "is_weekend",
    "distance_km", "city_pop", "customer_avg_amount",
    "customer_transaction_count", "amount_vs_customer_avg",
]


def validate_payload(payload):
    if not isinstance(payload, dict):
        return "Request body must be a JSON object"

    model = load_model()
    expected = model["feature_columns"]
    missing = [name for name in expected if name not in payload]
    if missing:
        return f"Missing required fields: {', '.join(missing)}"

    for name in CATEGORICAL_FEATURES:
        if not isinstance(payload[name], str) or not payload[name].strip():
            return f"{name} must be a non-empty string"

    for name in NUMERIC_FEATURES:
        value = payload[name]
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            return f"{name} must be numeric"

    is_weekend = payload["is_weekend"]
    if is_weekend not in (0, 1):
        return "is_weekend must be 0 or 1"

    hour = payload["transaction_hour"]
    if hour < 0 or hour > 23:
        return "transaction_hour must be between 0 and 23"

    month = payload["transaction_month"]
    if month < 1 or month > 12:
        return "transaction_month must be between 1 and 12"

    for name in ("amt", "amount_log", "distance_km", "city_pop", "customer_avg_amount",
                 "customer_transaction_count", "amount_vs_customer_avg"):
        if payload[name] < 0:
            return f"{name} cannot be negative"

    return None


def predict_one(payload):
    model = load_model()
    columns = model["feature_columns"]
    frame = pd.DataFrame([{name: payload[name] for name in columns}], columns=columns)
    probability = float(model["pipeline"].predict_proba(frame)[0, 1])
    is_fraud = probability >= float(model["threshold"])

    if probability >= 0.75:
        risk = "Critical"
    elif probability >= 0.50:
        risk = "High"
    elif probability >= 0.25:
        risk = "Medium"
    else:
        risk = "Low"

    return {
        "prediction": "fraud" if is_fraud else "genuine",
        "is_fraud": int(is_fraud),
        "fraud_probability": probability,
        "genuine_probability": 1.0 - probability,
        "threshold": float(model["threshold"]),
        "risk_category": risk,
    }
