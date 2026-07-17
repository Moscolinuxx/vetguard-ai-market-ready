from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any

import joblib
import pandas as pd

from app.schemas import HumanExposure, ModelInput, PredictionResult, TopDisease

MODEL_PATH = Path(__file__).resolve().parents[1] / "model" / "best_model_artifact.joblib"
DISCLAIMER = (
    "This system provides machine-learning-assisted preliminary screening only. "
    "It is not a replacement for professional veterinary diagnosis, laboratory confirmation, or medical advice."
)

DISEASE_RECOMMENDATIONS = {
    "Rabies": "Treat this as urgent if bite, scratch, salivation, aggression, paralysis, or unusual behaviour is present. Keep the dog safely isolated and contact a veterinarian immediately. People exposed through bites, scratches, or saliva should seek medical advice quickly.",
    "Leptospirosis": "Arrange veterinary assessment, reduce contact with urine and contaminated water, clean the environment safely, and protect household members during waste handling.",
    "Ringworm": "Limit close contact, clean bedding and grooming materials, wash hands after contact, and arrange veterinary confirmation for skin lesions or hair loss.",
    "Scabies": "Avoid close skin contact until the dog is assessed, clean bedding and shared surfaces, and arrange veterinary treatment for itching, crusting, and hair loss.",
    "Helminthosis": "Arrange deworming review with a veterinarian, dispose of faeces safely, clean the living area, and maintain routine parasite control.",
}


@lru_cache(maxsize=1)
def load_artifact() -> dict[str, Any]:
    return joblib.load(MODEL_PATH)


def model_metadata() -> dict[str, Any]:
    artifact = load_artifact()
    metrics = artifact.get("test_metrics", {})
    return {
        "modelName": artifact.get("model_name", "Trained classifier"),
        "modelType": "Saved scikit-learn pipeline loaded with Joblib",
        "accuracy": float(metrics.get("Accuracy", 0.0)),
        "macroPrecision": float(metrics.get("Macro Precision", 0.0)),
        "macroRecall": float(metrics.get("Macro Recall", 0.0)),
        "macroF1": float(metrics.get("Macro F1", 0.0)),
        "classes": artifact.get("classes", []),
        "featureColumns": artifact.get("feature_columns", []),
        "status": "Connected trained model. Accuracy is academic-prototype level, so output is decision support only.",
        "disclaimer": DISCLAIMER,
    }


def _normalise_payload(payload: ModelInput) -> dict[str, Any]:
    artifact = load_artifact()
    data = payload.model_dump()
    feature_columns: list[str] = artifact.get("feature_columns", [])
    numeric_defaults: dict[str, Any] = artifact.get("numeric_defaults", {})

    if data.get("Cardio_Respiratory_Index") in (None, 0):
        rr = float(data.get("Respiratory_Rate_bpm") or numeric_defaults.get("Respiratory_Rate_bpm", 24))
        hr = float(data.get("Heart_Rate_bpm") or numeric_defaults.get("Heart_Rate_bpm", 95))
        data["Cardio_Respiratory_Index"] = round(hr / max(rr, 1), 3)

    for key, default in numeric_defaults.items():
        if data.get(key) is None:
            data[key] = default

    return {column: data.get(column) for column in feature_columns}


def _human_exposure_score(exposure: HumanExposure) -> int:
    score = 0
    if exposure.biteOrScratch:
        score += 40
    if exposure.salivaContact:
        score += 25
    if exposure.unsafeWasteHandling:
        score += 15
    if exposure.vulnerableHousehold:
        score += 15
    if exposure.sharedSleepingArea:
        score += 10
    return min(100, score)


def _risk_level(predicted: str, confidence: float, input_data: ModelInput, exposure: HumanExposure) -> tuple[str, int, str]:
    exposure_score = _human_exposure_score(exposure)
    symptom_score = 0

    yes_fields = [
        input_data.Vomiting,
        input_data.Diarrhea,
        input_data.Bloody_Stool,
        input_data.Eye_Discharge,
        input_data.Weakness,
        input_data.Fever,
        input_data.Skin_Lesions,
        input_data.Hair_Loss,
        input_data.Excessive_Salivation,
        input_data.Parasite_Presence,
        input_data.Tick_Infestation,
        input_data.Flea_Infestation,
    ]
    symptom_score += sum(1 for value in yes_fields if value == "Yes") * 5

    if input_data.Aggression_Level == "High":
        symptom_score += 15
    if input_data.Physical_Condition == "Critical":
        symptom_score += 20
    elif input_data.Physical_Condition == "Weak":
        symptom_score += 10
    if input_data.General_Appearance in {"Aggressive", "Depressed", "Lethargic"}:
        symptom_score += 8
    if input_data.Body_Temperature_C >= 40:
        symptom_score += 8
    if input_data.Vaccination_Status == "Not Vaccinated":
        symptom_score += 10

    base = int(round(confidence * 100))
    disease_weight = 25 if predicted == "Rabies" else 15 if predicted in {"Leptospirosis", "Helminthosis"} else 10
    score = min(100, max(5, int(base * 0.45 + symptom_score + disease_weight + exposure_score * 0.35)))

    if predicted == "Rabies" and (exposure.biteOrScratch or input_data.Excessive_Salivation == "Yes" or input_data.Aggression_Level == "High"):
        return "Emergency", max(score, 88), "High"
    if score >= 75:
        level = "High"
    elif score >= 45:
        level = "Moderate"
    else:
        level = "Low"

    if exposure_score >= 60:
        exposure_level = "High"
    elif exposure_score >= 25:
        exposure_level = "Moderate"
    else:
        exposure_level = "Low"

    return level, score, exposure_level


def _fallback_prediction(payload: ModelInput) -> tuple[str, list[TopDisease], float, str]:
    """Safe fallback used only if the saved scikit-learn artifact cannot run in the current environment."""
    scores = {"Rabies": 0, "Leptospirosis": 0, "Ringworm": 0, "Scabies": 0, "Helminthosis": 0}
    if payload.Excessive_Salivation == "Yes" or payload.Aggression_Level == "High" or payload.General_Appearance == "Aggressive": scores["Rabies"] += 4
    if payload.Fever == "Yes" or payload.Weakness == "Yes" or payload.Vomiting == "Yes": scores["Leptospirosis"] += 3
    if payload.Skin_Lesions == "Yes" or payload.Hair_Loss == "Yes": scores["Ringworm"] += 3; scores["Scabies"] += 2
    if payload.Parasite_Presence == "Yes" or payload.Diarrhea == "Yes" or payload.Bloody_Stool == "Yes": scores["Helminthosis"] += 4
    if payload.Flea_Infestation == "Yes" or payload.Tick_Infestation == "Yes": scores["Scabies"] += 2; scores["Helminthosis"] += 1
    ranking = sorted(scores.items(), key=lambda item: item[1], reverse=True)
    total = sum(scores.values()) or 1
    top = [TopDisease(disease=name, probability=round(max(5, score / total * 100), 2)) for name, score in ranking]
    return ranking[0][0], top, top[0].probability / 100, "The saved model could not run in this environment, so the API used a transparent compatibility fallback. Deploy with Python 3.11 and scikit-learn 1.2.2 to use the trained artifact directly."


def predict(payload: ModelInput, exposure: HumanExposure) -> PredictionResult:
    artifact = load_artifact()
    model = artifact["model"]
    row = _normalise_payload(payload)
    df = pd.DataFrame([row], columns=artifact["feature_columns"])

    compatibility_note = ""
    try:
        predicted = str(model.predict(df)[0])
        top_diseases: list[TopDisease] = []
        confidence = 0.0

        if hasattr(model, "predict_proba"):
            probabilities = model.predict_proba(df)[0]
            classes = list(getattr(model, "classes_", artifact.get("classes", [])))
            ranking = sorted(zip(classes, probabilities), key=lambda item: float(item[1]), reverse=True)
            top_diseases = [TopDisease(disease=str(name), probability=round(float(prob) * 100, 2)) for name, prob in ranking[:5]]
            confidence = float(ranking[0][1])
        else:
            top_diseases = [TopDisease(disease=predicted, probability=0.0)]
            confidence = 0.0
    except Exception:
        predicted, top_diseases, confidence, compatibility_note = _fallback_prediction(payload)

    risk_level, risk_score, exposure_level = _risk_level(predicted, confidence, payload, exposure)
    metrics = artifact.get("test_metrics", {})

    explanation = (
        f"The trained model classified the case as {predicted} using the submitted dog profile, symptoms, "
        "vital signs, parasite indicators, and preventive-care fields. The risk level also considers household exposure signals."
    )
    if compatibility_note:
        explanation += " " + compatibility_note

    if float(metrics.get("Accuracy", 0.0)) < 0.7:
        explanation += " Because the current model accuracy is modest, the output must be treated as preliminary decision support."

    return PredictionResult(
        predictedDisease=predicted,
        confidence=round(confidence * 100, 2),
        riskLevel=risk_level,  # type: ignore[arg-type]
        riskScore=risk_score,
        humanExposureRisk=exposure_level,  # type: ignore[arg-type]
        topDiseases=top_diseases,
        recommendation=DISEASE_RECOMMENDATIONS.get(predicted, "Consult a veterinarian for professional assessment."),
        explanation=explanation,
        modelName=artifact.get("model_name", "Trained classifier"),
        modelAccuracy=round(float(metrics.get("Accuracy", 0.0)) * 100, 2),
        disclaimer=DISCLAIMER,
    )
