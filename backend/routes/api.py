import csv
import io

import pandas as pd
from flask import Blueprint, jsonify, request
from werkzeug.security import generate_password_hash, check_password_hash

from database import get_connection
from prediction import NUMERIC_FEATURES, CATEGORICAL_FEATURES, predict_one, validate_payload
from model_loader import load_model
from services.copilot import copilot_answer

api = Blueprint("api", __name__, url_prefix="/api")


def insert_transaction(payload, result, source="manual"):
    columns = CATEGORICAL_FEATURES + NUMERIC_FEATURES
    values = [payload[name] for name in columns]
    values.extend([
        result["prediction"], result["is_fraud"], result["fraud_probability"],
        result["genuine_probability"], result["threshold"], result["risk_category"], source,
    ])
    sql = """
        INSERT INTO transactions (
            category, merchant, job, amt, amount_log, transaction_hour, transaction_day,
            transaction_month, transaction_dayofweek, is_weekend, distance_km, city_pop,
            customer_avg_amount, customer_transaction_count, amount_vs_customer_avg,
            prediction, is_fraud, fraud_probability, genuine_probability, threshold,
            risk_category, source
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    with get_connection() as connection:
        cursor = connection.execute(sql, values)
        transaction_id = cursor.lastrowid
    return transaction_id


@api.post("/auth/signup")
def signup():
    payload = request.get_json(silent=True) or {}
    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip().lower()
    password = str(payload.get("password", ""))
    if len(name) < 2:
        return jsonify({"error": "Name must contain at least 2 characters"}), 400
    if "@" not in email or "." not in email:
        return jsonify({"error": "Enter a valid email address"}), 400
    if len(password) < 8:
        return jsonify({"error": "Password must contain at least 8 characters"}), 400
    try:
        with get_connection() as connection:
            cursor = connection.execute(
                "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                (name, email, generate_password_hash(password)),
            )
            user_id = cursor.lastrowid
        return jsonify({"id": user_id, "name": name, "email": email}), 201
    except Exception:
        return jsonify({"error": "An account with this email already exists"}), 409


@api.post("/auth/login")
def login():
    payload = request.get_json(silent=True) or {}
    email = str(payload.get("email", "")).strip().lower()
    password = str(payload.get("password", ""))
    with get_connection() as connection:
        user = connection.execute(
            "SELECT id, name, email, password_hash FROM users WHERE email = ?", (email,)
        ).fetchone()
    if user is None or not check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Invalid email or password"}), 401
    return jsonify({"id": user["id"], "name": user["name"], "email": user["email"]})


@api.get("/health")
def health():
    model = load_model()
    return jsonify({"status": "ok", "model_loaded": model is not None, "database": "ready"})


@api.post("/predict")
def predict():
    payload = request.get_json(silent=True)
    error = validate_payload(payload)
    if error:
        return jsonify({"error": error}), 400
    try:
        result = predict_one(payload)
        transaction_id = insert_transaction(payload, result)
        return jsonify({"id": transaction_id, **payload, **result}), 201
    except Exception as exc:
        return jsonify({"error": "Prediction failed", "detail": str(exc)}), 500


@api.post("/predict/batch")
def predict_batch():
    if "file" not in request.files:
        return jsonify({"error": "CSV file is required"}), 400

    file = request.files["file"]
    if not file.filename.lower().endswith(".csv"):
        return jsonify({"error": "Only CSV files are accepted"}), 400

    try:
        frame = pd.read_csv(file)
    except Exception as exc:
        return jsonify({"error": "Unable to parse CSV", "detail": str(exc)}), 400

    model = load_model()
    expected = model["feature_columns"]
    missing = [column for column in expected if column not in frame.columns]
    if missing:
        return jsonify({"error": "Missing required columns", "missing_columns": missing}), 400

    predictions = []
    errors = []
    for index, row in frame.iterrows():
        payload = {name: row[name] for name in expected}
        if any(pd.isna(value) for value in payload.values()):
            errors.append({"row": index + 2, "error": "Contains missing values"})
            continue

        payload = payload.copy()
        for name in NUMERIC_FEATURES:
            payload[name] = float(payload[name])

        try:
            error = validate_payload(payload)
            if error:
                errors.append({"row": index + 2, "error": error})
                continue
            result = predict_one(payload)
            transaction_id = insert_transaction(payload, result, "batch")
            predictions.append({"id": transaction_id, **payload, **result})
        except Exception as exc:
            errors.append({"row": index + 2, "error": str(exc)})

    fraud_count = sum(item["is_fraud"] for item in predictions)
    return jsonify({
        "total_rows": len(frame),
        "processed_rows": len(predictions),
        "error_rows": len(errors),
        "fraud_count": fraud_count,
        "genuine_count": len(predictions) - fraud_count,
        "predictions": predictions,
        "errors": errors,
    })


@api.get("/transactions")
def transactions():
    search = request.args.get("search", "").strip()
    status = request.args.get("status", "all")
    date_from = request.args.get("from", "")
    date_to = request.args.get("to", "")
    sort = request.args.get("sort", "created_at")
    direction = request.args.get("direction", "desc")
    page = max(int(request.args.get("page", 1)), 1)
    page_size = min(max(int(request.args.get("page_size", 20)), 1), 100)

    allowed_sort = {"created_at", "amt", "fraud_probability", "category", "merchant", "risk_category"}
    if sort not in allowed_sort:
        sort = "created_at"
    if direction.lower() not in ("asc", "desc"):
        direction = "desc"

    clauses = []
    params = []
    if search:
        clauses.append("(category LIKE ? OR merchant LIKE ? OR job LIKE ?)")
        pattern = f"%{search}%"
        params.extend([pattern, pattern, pattern])
    if status in ("fraud", "genuine"):
        clauses.append("is_fraud = ?")
        params.append(1 if status == "fraud" else 0)
    if date_from:
        clauses.append("created_at >= ?")
        params.append(date_from)
    if date_to:
        clauses.append("created_at < ?")
        params.append(date_to)

    where = " WHERE " + " AND ".join(clauses) if clauses else ""
    with get_connection() as connection:
        count = connection.execute("SELECT COUNT(*) FROM transactions" + where, params).fetchone()[0]
        rows = connection.execute(
            f"SELECT * FROM transactions{where} ORDER BY {sort} {direction.upper()}, id DESC LIMIT ? OFFSET ?",
            params + [page_size, (page - 1) * page_size],
        ).fetchall()

    return jsonify({
        "items": [dict(row) for row in rows],
        "total": count,
        "page": page,
        "page_size": page_size,
        "pages": max((count + page_size - 1) // page_size, 1),
    })


@api.get("/transactions/<int:transaction_id>")
def transaction_detail(transaction_id):
    with get_connection() as connection:
        row = connection.execute("SELECT * FROM transactions WHERE id = ?", (transaction_id,)).fetchone()
    if row is None:
        return jsonify({"error": "Transaction not found"}), 404
    return jsonify(dict(row))


@api.delete("/transactions/<int:transaction_id>")
def delete_transaction(transaction_id):
    with get_connection() as connection:
        cursor = connection.execute("DELETE FROM transactions WHERE id = ?", (transaction_id,))
    if cursor.rowcount == 0:
        return jsonify({"error": "Transaction not found"}), 404
    return jsonify({"deleted": True, "id": transaction_id})


@api.get("/analytics")
def analytics():
    with get_connection() as connection:
        summary = connection.execute("""
            SELECT COUNT(*) AS total,
                   SUM(is_fraud) AS fraud,
                   SUM(CASE WHEN is_fraud = 0 THEN 1 ELSE 0 END) AS genuine,
                   COALESCE(SUM(CASE WHEN is_fraud = 1 THEN amt ELSE 0 END), 0) AS flagged_amount,
                   COALESCE(AVG(CASE WHEN is_fraud = 1 THEN amt ELSE NULL END), 0) AS average_flagged_amount
            FROM transactions
        """).fetchone()

        fraud_genuine = connection.execute("""
            SELECT is_fraud, COUNT(*) AS count
            FROM transactions GROUP BY is_fraud
        """).fetchall()
        activity = connection.execute("""
            SELECT date(created_at) AS date, COUNT(*) AS count,
                   SUM(is_fraud) AS fraud_count
            FROM transactions GROUP BY date(created_at) ORDER BY date(created_at)
        """).fetchall()
        categories = connection.execute("""
            SELECT category, COUNT(*) AS count,
                   SUM(is_fraud) AS fraud_count
            FROM transactions GROUP BY category ORDER BY count DESC
        """).fetchall()
        risks = connection.execute("""
            SELECT risk_category, COUNT(*) AS count
            FROM transactions GROUP BY risk_category
        """).fetchall()
        highest_risk = connection.execute("""
            SELECT * FROM transactions ORDER BY fraud_probability DESC, id DESC LIMIT 10
        """).fetchall()

        amounts = [row[0] for row in connection.execute("SELECT amt FROM transactions").fetchall()]

    total = summary["total"] or 0
    fraud = summary["fraud"] or 0

    bins = [0, 50, 100, 250, 500, 1000, 5000]
    distribution = []
    for lower, upper in zip(bins[:-1], bins[1:]):
        distribution.append({
            "range": f"₹{lower}-₹{upper}",
            "count": sum(1 for amount in amounts if lower <= amount < upper),
        })
    distribution.append({"range": "₹5000+", "count": sum(1 for amount in amounts if amount >= 5000)})

    return jsonify({
        "summary": {
            "total": total,
            "fraud": fraud,
            "genuine": summary["genuine"] or 0,
            "fraud_percentage": round((fraud / total * 100), 2) if total else 0,
            "flagged_amount": summary["flagged_amount"] or 0,
            "average_flagged_amount": summary["average_flagged_amount"] or 0,
        },
        "fraud_genuine": [{"name": "Fraud" if row["is_fraud"] else "Genuine", "value": row["count"]} for row in fraud_genuine],
        "activity": [dict(row) for row in activity],
        "fraud_trends": [{"date": row["date"], "fraud": row["fraud_count"] or 0, "transactions": row["count"]} for row in activity],
        "merchant_categories": [dict(row) for row in categories],
        "amount_distribution": distribution,
        "risk_distribution": [dict(row) for row in risks],
        "highest_risk": [dict(row) for row in highest_risk],
    })


@api.get("/model-info")
def model_info():
    model = load_model()
    return jsonify({
        "feature_columns": model["feature_columns"],
        "threshold": float(model["threshold"]),
        "pipeline_type": type(model["pipeline"]).__name__,
        "validation_metrics": {
            "accuracy": 99.29,
            "precision": 84.00,
            "recall": 62.69,
            "f1_score": 71.79,
            "threshold": 0.23353128,
            "confusion_matrix": {
                "true_negative": 4599,
                "false_positive": 8,
                "false_negative": 25,
                "true_positive": 42,
            },
        },
        "label": "Validation results, not live production performance",
        "limitations": "Predictions are probabilistic and can generate false positives or false negatives. Results require human review.",
    })


@api.post("/copilot")
def copilot():
    payload = request.get_json(silent=True) or {}
    message = payload.get("message", "")
    if not isinstance(message, str) or not message.strip():
        return jsonify({"error": "Message is required"}), 400
    return jsonify(copilot_answer(message))
