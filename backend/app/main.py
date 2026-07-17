from __future__ import annotations

import hashlib
import json
import os
import uuid
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.database import as_json, from_json, get_connection, initialize_database
from app.schemas import (
    DogCreate,
    DogResponse,
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    ReminderCreate,
    ReminderResponse,
    ScreeningCreate,
    ScreeningResponse,
    UserResponse,
)
from app.services.model_service import model_metadata, predict

app = FastAPI(
    title="VetGuard AI API",
    description="Machine-learning-assisted dog zoonotic disease screening API.",
    version="1.0.0",
)

FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")
ALLOWED_REGEX = os.getenv(
    "CORS_ALLOW_ORIGIN_REGEX",
    r"https?://(localhost|127\.0\.0\.1|0\.0\.0\.0|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+):3000",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "http://localhost:3000", "http://127.0.0.1:3000"],
    allow_origin_regex=ALLOWED_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def password_hash(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def dog_from_row(row: Any) -> DogResponse:
    return DogResponse(
        id=row["id"],
        userId=row["user_id"],
        name=row["name"],
        breed=row["breed"],
        sex=row["sex"],
        ageMonths=row["age_months"],
        weightKg=row["weight_kg"],
        vaccinationStatus=row["vaccination_status"],
        dewormingStatus=row["deworming_status"],
        livingEnvironment=row["living_environment"],
        notes=row["notes"] or "",
        currentRiskStatus=row["current_risk_status"],
        lastScreeningDate=row["last_screening_date"],
    )


def screening_from_row(row: Any) -> ScreeningResponse:
    input_data = from_json(row["input_json"])
    result_data = from_json(row["result_json"])
    return ScreeningResponse(
        id=row["id"],
        userId=row["user_id"],
        dogId=row["dog_id"],
        dogName=row["dog_name"],
        date=row["created_at"][:10],
        modelInput=input_data["modelInput"],
        humanExposure=input_data["humanExposure"],
        observation=input_data.get("observation", ""),
        result=result_data,
        status=row["status"],
    )


@app.on_event("startup")
def startup() -> None:
    initialize_database()


@app.get("/")
def root() -> dict[str, str]:
    return {"service": "VetGuard AI API", "status": "running", "docs": "/docs", "health": "/health"}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "VetGuard AI API"}


@app.get("/model/info")
def model_info() -> dict[str, Any]:
    return model_metadata()


@app.post("/auth/register", response_model=UserResponse)
def register(payload: RegisterRequest) -> UserResponse:
    user_id = str(uuid.uuid4())
    try:
        with get_connection() as conn:
            conn.execute(
                "INSERT INTO users (id, full_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)",
                (user_id, payload.fullName.strip(), payload.email.lower(), password_hash(payload.password), payload.role),
            )
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Email already exists or registration data is invalid.") from exc

    return UserResponse(id=user_id, fullName=payload.fullName.strip(), email=payload.email.lower(), role=payload.role)


@app.post("/auth/login", response_model=LoginResponse)
def login(payload: LoginRequest) -> LoginResponse:
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (payload.email.lower(),)).fetchone()
    if not row or row["password_hash"] != password_hash(payload.password):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    user = UserResponse(id=row["id"], fullName=row["full_name"], email=row["email"], role=row["role"])
    return LoginResponse(accessToken=f"dev-token-{user.id}", user=user)


@app.get("/dogs", response_model=list[DogResponse])
def list_dogs(user_id: str) -> list[DogResponse]:
    with get_connection() as conn:
        rows = conn.execute("SELECT * FROM dogs WHERE user_id = ? ORDER BY created_at DESC", (user_id,)).fetchall()
    return [dog_from_row(row) for row in rows]


@app.post("/dogs", response_model=DogResponse)
def create_dog(payload: DogCreate) -> DogResponse:
    dog_id = str(uuid.uuid4())
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO dogs (
                id, user_id, name, breed, sex, age_months, weight_kg,
                vaccination_status, deworming_status, living_environment, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                dog_id,
                payload.userId,
                payload.name.strip(),
                payload.breed,
                payload.sex,
                payload.ageMonths,
                payload.weightKg,
                payload.vaccinationStatus,
                payload.dewormingStatus,
                payload.livingEnvironment,
                payload.notes,
            ),
        )
        row = conn.execute("SELECT * FROM dogs WHERE id = ?", (dog_id,)).fetchone()
    return dog_from_row(row)


@app.post("/screenings", response_model=ScreeningResponse)
def create_screening(payload: ScreeningCreate) -> ScreeningResponse:
    result = predict(payload.modelInput, payload.humanExposure)
    screening_id = str(uuid.uuid4())
    input_record = {
        "modelInput": payload.modelInput.model_dump(),
        "humanExposure": payload.humanExposure.model_dump(),
        "observation": payload.observation,
    }
    status = "Needs Review" if result.riskLevel in {"High", "Emergency"} else "Completed"
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO screenings (id, user_id, dog_id, dog_name, input_json, result_json, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (screening_id, payload.userId, payload.dogId, payload.dogName, as_json(input_record), result.model_dump_json(), status),
        )
        conn.execute(
            "UPDATE dogs SET current_risk_status = ?, last_screening_date = DATE('now') WHERE id = ?",
            (result.riskLevel, payload.dogId),
        )
        row = conn.execute("SELECT * FROM screenings WHERE id = ?", (screening_id,)).fetchone()
    return screening_from_row(row)


@app.get("/screenings", response_model=list[ScreeningResponse])
def list_screenings(user_id: str | None = None) -> list[ScreeningResponse]:
    if user_id:
        query = "SELECT * FROM screenings WHERE user_id = ? ORDER BY created_at DESC"
        params = (user_id,)
    else:
        query = "SELECT * FROM screenings ORDER BY created_at DESC"
        params = ()
    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()
    return [screening_from_row(row) for row in rows]


@app.get("/diseases")
def diseases() -> list[dict[str, Any]]:
    path = Path(__file__).parent / "data" / "diseases.json"
    return json.loads(path.read_text(encoding="utf-8"))


@app.post("/reminders", response_model=ReminderResponse)
def create_reminder(payload: ReminderCreate) -> ReminderResponse:
    reminder_id = str(uuid.uuid4())
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO reminders (id, user_id, dog_id, dog_name, title, frequency, next_date)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (reminder_id, payload.userId, payload.dogId, payload.dogName, payload.title, payload.frequency, payload.nextDate),
        )
    return ReminderResponse(id=reminder_id, status="Active", **payload.model_dump())


@app.get("/reminders", response_model=list[ReminderResponse])
def list_reminders(user_id: str) -> list[ReminderResponse]:
    with get_connection() as conn:
        rows = conn.execute("SELECT * FROM reminders WHERE user_id = ? ORDER BY next_date ASC", (user_id,)).fetchall()
    return [
        ReminderResponse(
            id=row["id"],
            userId=row["user_id"],
            dogId=row["dog_id"],
            dogName=row["dog_name"],
            title=row["title"],
            frequency=row["frequency"],
            nextDate=row["next_date"],
            status=row["status"],
        )
        for row in rows
    ]


@app.get("/analytics/admin")
def admin_analytics() -> dict[str, Any]:
    with get_connection() as conn:
        total_users = conn.execute("SELECT COUNT(*) AS count FROM users").fetchone()["count"]
        total_dogs = conn.execute("SELECT COUNT(*) AS count FROM dogs").fetchone()["count"]
        total_screenings = conn.execute("SELECT COUNT(*) AS count FROM screenings").fetchone()["count"]
        review_cases = conn.execute("SELECT COUNT(*) AS count FROM screenings WHERE status = 'Needs Review'").fetchone()["count"]
    return {
        "totalUsers": total_users,
        "totalDogs": total_dogs,
        "totalScreenings": total_screenings,
        "reviewCases": review_cases,
        "model": model_metadata(),
    }
