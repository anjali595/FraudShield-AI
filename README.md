# FraudShield AI

FraudShield AI is a full-stack credit card fraud detection workspace built with Flask, SQLite, React, Vite, Tailwind CSS, Recharts, and the existing Joblib model artifact.

## Project Structure

```text
FraudShield_AI/
├── fraudshield_model.pkl
├── backend/
│   ├── app.py
│   ├── model_loader.py
│   ├── prediction.py
│   ├── database.py
│   ├── requirements.txt
│   ├── routes/
│   └── services/
├── frontend/
│   ├── src/
│   └── package.json
└── README.md
```

The original `fraudshield_model.pkl` is loaded directly and is never retrained or overwritten.

## Model Contract

The saved model dictionary contains:

- `pipeline`: fitted preprocessing and XGBoost pipeline
- `threshold`: `0.23353128135204315`
- `feature_columns`: exact 15-column feature order

Required features:

1. `category`
2. `merchant`
3. `job`
4. `amt`
5. `amount_log`
6. `transaction_hour`
7. `transaction_day`
8. `transaction_month`
9. `transaction_dayofweek`
10. `is_weekend`
11. `distance_km`
12. `city_pop`
13. `customer_avg_amount`
14. `customer_transaction_count`
15. `amount_vs_customer_avg`

## Validation Metrics

These are historical validation results, not live production performance:

| Metric | Value |
|---|---:|
| Accuracy | 99.29% |
| Precision | 84.00% |
| Recall | 62.69% |
| F1 Score | 71.79% |
| Threshold | 0.23353128 |

Confusion matrix:

- True Negative: 4599
- False Positive: 8
- False Negative: 25
- True Positive: 42

## Backend Setup

Windows PowerShell:

```powershell
cd C:\Users\anjal\Downloads\FraudShield_AI
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
cd backend
python app.py
```

The API runs at `http://localhost:5000`.

Important compatibility: use scikit-learn `1.6.1` and XGBoost `2.1.4` for reliable deserialization of the existing artifact.

## Frontend Setup

```powershell
cd C:\Users\anjal\Downloads\FraudShield_AI\frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and proxies `/api` requests to Flask.

For a production frontend build:

```powershell
npm run build
npm run preview
```

## API Endpoints

- `GET /api/health`
- `POST /api/predict`
- `POST /api/predict/batch`
- `GET /api/transactions`
- `GET /api/transactions/<id>`
- `DELETE /api/transactions/<id>`
- `GET /api/analytics`
- `GET /api/model-info`
- `POST /api/copilot`

Transaction list query parameters:

- `search`
- `status=fraud|genuine|all`
- `from=YYYY-MM-DD`
- `to=YYYY-MM-DD`
- `sort=created_at|amt|fraud_probability|category|merchant|risk_category`
- `direction=asc|desc`
- `page`
- `page_size`

## Batch CSV

CSV uploads must contain all 15 model feature columns. Extra columns are allowed. Invalid or missing rows are reported individually and are not stored.

## Storage

Predictions are stored in `backend/fraudshield.db` in the `transactions` table. Dashboard, history, and analytics values come from this SQLite data. The application shows empty states until predictions are stored.

## Limitations

FraudShield AI is decision-support software. The model can produce false positives and false negatives. Predictions must be reviewed by authorized staff and must not be treated as definitive fraud determinations or legal decisions.
