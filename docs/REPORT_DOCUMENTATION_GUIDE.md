# Report Documentation Guide

## System implementation summary

The developed system is a full-stack machine-learning web application for preliminary screening of selected zoonotic diseases in dogs. The frontend was implemented with Next.js, TypeScript and Tailwind CSS. The backend was implemented with FastAPI and SQLite. The selected model was saved with Joblib and integrated into the backend prediction service.

## Model integration

The backend loads `best_model_artifact.joblib` from `backend/app/model`. The artifact contains:

- model name
- saved scikit-learn pipeline
- feature columns
- categorical feature values
- numerical defaults
- disease classes
- evaluation metrics

When a screening is submitted, the backend validates the input, arranges the fields according to the feature columns used during training, computes the cardio-respiratory index where necessary, and passes the record to the trained model.

## Application modules

- Landing page
- Login and registration
- Dog Owner Dashboard
- My Dogs page
- Multi-step screening flow
- AI result preview
- Screening history
- Disease library
- Prevention tips
- Reminders
- Reports page
- Admin dashboard
- System architecture page
- Profile page

## Safety limitation

The system is not a replacement for veterinary diagnosis. The model was trained on simulated records and achieved moderate performance, so the output is presented as preliminary screening and decision support.
