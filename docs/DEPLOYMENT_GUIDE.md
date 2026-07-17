# Deployment Guide

## Frontend on Vercel

Use the `frontend` folder as the project root.

Install command:

```bash
npm install --no-audit --no-fund
```

Build command:

```bash
npm run build
```

Environment variable:

```text
NEXT_PUBLIC_API_URL=https://your-render-backend-url.onrender.com
```

## Backend on Render

Use the `backend` folder as the root directory.

Build command:

```bash
pip install -r requirements.txt
```

Start command:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Environment variables:

```text
PYTHON_VERSION=3.11.11
FRONTEND_ORIGIN=https://your-vercel-link.vercel.app
```

Do not run a seed command in production. Users should create accounts normally.
