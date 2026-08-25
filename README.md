# Subscription Tracker & Renewal Dashboard

Personal finance dashboard for recurring SaaS and streaming subscriptions. The React UI displays data; **FastAPI owns validation, monthly cost normalization, renewal windows, pause/activate rules, and dashboard metrics.**

## Tech stack

- Frontend: React + TypeScript + Vite
- Backend: FastAPI + SQLAlchemy + Pydantic
- Database: SQLite (`backend/subscriptions.db`)

## Run locally

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 4000
```

API: `http://localhost:4000`  
Docs: `http://localhost:4000/docs`

### Frontend

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

App: `http://localhost:5173`

## API

| Method | Path | Role |
| --- | --- | --- |
| GET | `/api/health` | Liveness |
| GET | `/api/dashboard` | Subscriptions plus burn rate and upcoming renewal count |
| POST | `/api/subscriptions` | Create a subscription |
| PATCH | `/api/subscriptions/{id}` | Set `ACTIVE` or `PAUSED` |

Business rules live in `backend/app/services/calculations.py`:

- Yearly cost ÷ 12 = normalized monthly cost
- Burn rate sums **active** normalized costs only
- Renewing soon = active and renewal in 0–7 days
- Pause keeps the row, greys it out in the UI, and excludes it from metrics
