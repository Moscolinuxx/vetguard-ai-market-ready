# VetGuard AI

A full-stack web application for **Design and Implementation of a Machine Learning-Based System for Detecting Zoonotic Diseases in Dogs**.

The app integrates a saved `joblib` machine-learning artifact and provides a usable workflow for dog owners, veterinary review, and admin monitoring.

## Core stack

- Frontend: Next.js App Router, TypeScript, Tailwind CSS
- Backend: FastAPI, SQLite development database
- Model: saved scikit-learn pipeline loaded with Joblib
- Deployment: Vercel frontend and Render backend

## Disease classes

The uploaded model predicts one of five classes:

- Helminthosis
- Leptospirosis
- Rabies
- Ringworm
- Scabies

## Important model note

The supplied model artifact reports an accuracy of about **56.8%**. The app therefore presents the result as **preliminary decision support**, not diagnosis.

## Local setup

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API docs:

```text
http://localhost:8000/docs
```

### Frontend

```bash
cd frontend
npm install --no-audit --no-fund
copy .env.example .env.local
npm run dev
```

Open:

```text
http://localhost:3000
```

## Vercel settings

Root Directory:

```text
frontend
```

Install Command:

```bash
npm install --no-audit --no-fund
```

Build Command:

```bash
npm run build
```

Environment variable:

```text
NEXT_PUBLIC_API_URL=https://your-render-backend-url.onrender.com
```

## Render settings

Root Directory:

```text
backend
```

Build Command:

```bash
pip install -r requirements.txt
```

Start Command:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Environment variables:

```text
PYTHON_VERSION=3.11.11
FRONTEND_ORIGIN=https://your-vercel-frontend-url.vercel.app
```

## User flow

Register/Login → Add Dog → Start Screening → Answer Symptoms → Human Exposure Check → AI Result → Report → Reminder
