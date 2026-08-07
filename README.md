# SafeDarshan

AI + IoT crowd management platform for Somnath, Dwarka, Ambaji and Pavagadh.
Built for SVH26008 (Team LuneX).

This is the Phase 2 prototype: a real, runnable full-stack app implementing
the core ideas from the Phase 1 pitch — crowd forecasting, smart digital
queuing, and emergency alerting — against a working API and database.

A separate, no-install interactive demo (`SafeDarshan_Prototype_Demo.html`)
covers all 7 problem-statement areas (queue, IoT/surveillance, emergency,
traffic, My Darshan, accessibility) for showing judges quickly. This project
is the real backend/frontend to build on afterward.

## Architecture

- **Backend**: FastAPI + SQLAlchemy. SQLite by default (zero setup), swaps to
  PostgreSQL by setting one environment variable.
- **Frontend**: React + Vite, talking to the backend over a dev proxy. Full
  tabbed dashboard matching the HTML demo: Overview (density gauge + forecast
  chart), Smart Queue, Surveillance & IoT, Emergency, Traffic & Parking, and
  My Darshan (multilingual + accessibility mode — a devotee-facing view
  inside this same dashboard, not a separate app). Cameras and parking lots
  are frontend mock data (`src/api.js` → `MOCK`) since there's no physical
  IoT hardware to connect to yet — swap for real endpoints once sensors are
  deployed.
- **Forecasting**: a seasonal baseline model (`app/forecasting.py`) standing
  in for the LSTM/ARIMA model from the research doc — same input/output
  contract, so you can swap in a trained model without touching the API.

```
safedarshan/
  backend/
    app/
      main.py            FastAPI app, CORS, demo data seeding
      models.py          SQLAlchemy tables: sites, tokens, alerts, cameras
      schemas.py         Pydantic request/response shapes
      database.py        SQLite by default, Postgres via DATABASE_URL
      forecasting.py     Crowd density forecasting model
      routers/
        sites.py         GET sites, simulate live density tick
        queue.py         Issue / list digital darshan tokens
        forecast.py      24h forecast + recommended action
        alerts.py        Alert log + panic/compression simulation
    requirements.txt
  frontend/
    src/
      App.jsx            Main dashboard (site picker, live stats, actions)
      api.js             Fetch wrapper for the backend
      index.css
    vite.config.js        Proxies /api to the backend on :8000
```

## Running it

### 1. Backend

```bash
cd backend
python3 -m venv venv && source venv/bin/activate   # optional but recommended
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Runs on `http://localhost:8000`. Interactive API docs at
`http://localhost:8000/docs`. On first run it auto-seeds the 4 pilgrimage
sites with sample data.

To use PostgreSQL instead of SQLite:

```bash
export DATABASE_URL=postgresql://user:password@localhost:5432/safedarshan
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173` and proxies `/api/*` to the backend. Open it
in a browser — pick a site, watch density update every few seconds, issue a
darshan token, and trigger the emergency simulation button.

## API summary

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/sites/` | GET | List all 4 sites with live stats |
| `/api/sites/{slug}/simulate-tick` | POST | Nudge density (stands in for live IoT feed) |
| `/api/queue/token` | POST | Issue a digital darshan token (auto-throttles if density ≥ 80%) |
| `/api/queue/tokens/{slug}` | GET | List recent tokens for a site |
| `/api/forecast/{slug}` | GET | 24-hour crowd density forecast |
| `/api/forecast/{slug}/recommendation` | GET | Recommended staffing/gate action |
| `/api/alerts/{slug}` | GET | Alert log for a site |
| `/api/alerts/` | POST | Log a new alert |
| `/api/alerts/{slug}/panic-simulation` | POST | One-click compression/stampede-risk demo trigger |

## Next steps toward a full production system

- Replace `forecasting.py` with a trained LSTM/ARIMA model fed by real
  historical footfall + festival calendar data.
- Replace the density "simulate-tick" endpoint with real YOLOv8 + IoT sensor
  ingestion (CCTV person-counting, IR/BLE beam counters).
- Add auth for the admin dashboard and rate-limit the public token endpoint.
- Add the multilingual pilgrim-facing mobile app (Flutter) and SMS/WhatsApp
  gateway described in the Phase 1 pitch.
