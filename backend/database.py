import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "fraudshield.db"


def get_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        """)
        connection.execute("""
            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                category TEXT NOT NULL,
                merchant TEXT NOT NULL,
                job TEXT NOT NULL,
                amt REAL NOT NULL,
                amount_log REAL NOT NULL,
                transaction_hour INTEGER NOT NULL,
                transaction_day INTEGER NOT NULL,
                transaction_month INTEGER NOT NULL,
                transaction_dayofweek INTEGER NOT NULL,
                is_weekend INTEGER NOT NULL,
                distance_km REAL NOT NULL,
                city_pop REAL NOT NULL,
                customer_avg_amount REAL NOT NULL,
                customer_transaction_count REAL NOT NULL,
                amount_vs_customer_avg REAL NOT NULL,
                prediction TEXT NOT NULL,
                is_fraud INTEGER NOT NULL,
                fraud_probability REAL NOT NULL,
                genuine_probability REAL NOT NULL,
                threshold REAL NOT NULL,
                risk_category TEXT NOT NULL,
                source TEXT NOT NULL DEFAULT 'manual',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        """)
