from __future__ import annotations

import json
import os
import sqlite3
from pathlib import Path
from typing import Any

DB_PATH = Path(os.getenv("DATABASE_PATH", "./vetguard.db"))


def get_connection() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def initialize_database() -> None:
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                full_name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'Dog Owner',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS dogs (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                name TEXT NOT NULL,
                breed TEXT NOT NULL,
                sex TEXT NOT NULL,
                age_months INTEGER NOT NULL,
                weight_kg REAL NOT NULL,
                vaccination_status TEXT NOT NULL,
                deworming_status TEXT NOT NULL,
                living_environment TEXT NOT NULL DEFAULT 'Mixed',
                notes TEXT DEFAULT '',
                current_risk_status TEXT NOT NULL DEFAULT 'Not screened yet',
                last_screening_date TEXT NOT NULL DEFAULT 'Not screened yet',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS screenings (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                dog_id TEXT NOT NULL,
                dog_name TEXT NOT NULL,
                input_json TEXT NOT NULL,
                result_json TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Completed',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id),
                FOREIGN KEY (dog_id) REFERENCES dogs(id)
            );

            CREATE TABLE IF NOT EXISTS reminders (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                dog_id TEXT NOT NULL,
                dog_name TEXT NOT NULL,
                title TEXT NOT NULL,
                frequency TEXT NOT NULL,
                next_date TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Active',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id),
                FOREIGN KEY (dog_id) REFERENCES dogs(id)
            );
            """
        )


def as_json(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False)


def from_json(value: str | None) -> Any:
    if not value:
        return None
    return json.loads(value)
