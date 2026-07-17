from __future__ import annotations

from typing import Literal
from pydantic import BaseModel, EmailStr, Field

UserRole = Literal["Dog Owner", "Veterinary Officer", "Admin"]
RiskLevel = Literal["Low", "Moderate", "High", "Emergency"]
DiseaseClass = Literal["Helminthosis", "Leptospirosis", "Rabies", "Ringworm", "Scabies"]


class RegisterRequest(BaseModel):
    fullName: str = Field(min_length=2)
    email: EmailStr
    password: str = Field(min_length=6)
    role: UserRole = "Dog Owner"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    fullName: str
    email: str
    role: UserRole


class LoginResponse(BaseModel):
    accessToken: str
    user: UserResponse


class DogCreate(BaseModel):
    userId: str
    name: str = Field(min_length=1)
    breed: str
    sex: Literal["Male", "Female"]
    ageMonths: int = Field(ge=0, le=300)
    weightKg: float = Field(gt=0, le=120)
    vaccinationStatus: Literal["Up-to-date", "Partial", "Not Vaccinated"]
    dewormingStatus: Literal["Regular", "Irregular", "Unknown"]
    livingEnvironment: Literal["Indoor", "Outdoor", "Mixed"] = "Mixed"
    notes: str = ""


class DogResponse(DogCreate):
    id: str
    currentRiskStatus: str
    lastScreeningDate: str


class ModelInput(BaseModel):
    Breed: str
    Sex: Literal["Male", "Female"]
    Age_Months: int = Field(ge=0, le=300)
    Weight_kg: float = Field(gt=0, le=120)
    Vaccination_Status: Literal["Up-to-date", "Partial", "Not Vaccinated"]
    Deworming_Status: Literal["Regular", "Irregular", "Unknown"]
    Vomiting: Literal["Yes", "No"] = "No"
    Diarrhea: Literal["Yes", "No"] = "No"
    Bloody_Stool: Literal["Yes", "No"] = "No"
    Eye_Discharge: Literal["Yes", "No"] = "No"
    Weakness: Literal["Yes", "No"] = "No"
    Fever: Literal["Yes", "No"] = "No"
    Skin_Lesions: Literal["Yes", "No"] = "No"
    Hair_Loss: Literal["Yes", "No"] = "No"
    Excessive_Salivation: Literal["Yes", "No"] = "No"
    Aggression_Level: Literal["Low", "Moderate", "High"] = "Low"
    Mucous_Membrane_State: Literal["Normal Pink", "Pale", "Congested", "Dry"] = "Normal Pink"
    Physical_Condition: Literal["Healthy", "Fair", "Weak", "Critical"] = "Fair"
    General_Appearance: Literal["Active", "Lethargic", "Depressed", "Aggressive"] = "Active"
    Body_Temperature_C: float = Field(ge=35, le=43, default=39.0)
    Heart_Rate_bpm: int = Field(ge=30, le=240, default=95)
    Respiratory_Rate_bpm: int = Field(ge=5, le=100, default=24)
    Parasite_Presence: Literal["Yes", "No"] = "No"
    Tick_Infestation: Literal["Yes", "No"] = "No"
    Flea_Infestation: Literal["Yes", "No"] = "No"
    Cardio_Respiratory_Index: float | None = None


class HumanExposure(BaseModel):
    biteOrScratch: bool = False
    salivaContact: bool = False
    unsafeWasteHandling: bool = False
    vulnerableHousehold: bool = False
    sharedSleepingArea: bool = False


class ScreeningCreate(BaseModel):
    userId: str
    dogId: str
    dogName: str
    modelInput: ModelInput
    humanExposure: HumanExposure = HumanExposure()
    observation: str = ""


class TopDisease(BaseModel):
    disease: str
    probability: float


class PredictionResult(BaseModel):
    predictedDisease: str
    confidence: float
    riskLevel: RiskLevel
    riskScore: int
    humanExposureRisk: RiskLevel
    topDiseases: list[TopDisease]
    recommendation: str
    explanation: str
    modelName: str
    modelAccuracy: float
    disclaimer: str


class ScreeningResponse(BaseModel):
    id: str
    userId: str
    dogId: str
    dogName: str
    date: str
    modelInput: ModelInput
    humanExposure: HumanExposure
    observation: str
    result: PredictionResult
    status: str


class ReminderCreate(BaseModel):
    userId: str
    dogId: str
    dogName: str
    title: str
    frequency: Literal["Weekly", "Monthly", "Every 3 months", "Every 6 months", "Yearly"]
    nextDate: str


class ReminderResponse(ReminderCreate):
    id: str
    status: str
