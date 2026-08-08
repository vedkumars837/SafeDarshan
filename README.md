# SafeDarshan

**AI + IoT crowd management platform for Somnath, Dwarka, Ambaji and
Pavagadh.**\
Built for **SVH26008 (Team LuneX)**.

##  Live Demo

**SafeDarshan:** https://safedarshan-2.onrender.com

The deployed application provides the working SafeDarshan dashboard with
crowd monitoring, forecasting, digital queuing, emergency simulation,
traffic & parking, accessibility, and devotee-facing features.

> **Note:** The application is deployed on Render. The local-development
> commands below are only for developers who want to run the project on
> their own machine.

##  Project Overview

This is the Phase 2 prototype: a real, runnable full-stack app
implementing the core ideas from the Phase 1 pitch --- crowd
forecasting, smart digital queuing, and emergency alerting --- against a
working API and database.

A separate, no-install interactive demo
(`SafeDarshan_Prototype_Demo.html`) covers the problem-statement areas
for showing judges quickly. This project is the real backend/frontend to
build on afterward.

##  Architecture

-   **Backend:** FastAPI + SQLAlchemy. SQLite by default, with
    PostgreSQL support through an environment variable.
-   **Frontend:** React + Vite. The production deployment serves the
    SafeDarshan dashboard with Overview, Smart Queue, Surveillance &
    IoT, Emergency, Traffic & Parking, and My Darshan.
-   **IoT/Camera data:** Camera and parking data are currently simulated
    frontend data because physical IoT hardware is not yet connected.
-   **Forecasting:** A seasonal baseline model (`app/forecasting.py`)
    stands in for the planned LSTM/ARIMA model. The API contract is
    designed so a trained model can be integrated later.

##  Project Structure

``` text
safedarshan/
  backend/
    app/
      main.py            FastAPI app, CORS, demo data seeding
      models.py          SQLAlchemy tables: sites, tokens, alerts, cameras
      schemas.py         Pydantic request/response shapes
      database.py        SQLite by default, PostgreSQL via DATABASE_URL
      forecasting.py     Crowd density forecasting model
      routers/
        sites.py         GET sites, simulate live density tick
        queue.py         Issue / list digital darshan tokens
        forecast.py      24h forecast + recommended action
        alerts.py        Alert log + panic/compression simulation
    requirements.txt
  frontend/
    src/
      App.jsx            Main dashboard
      api.js             Fetch wrapper for the backend
      index.css
    vite.config.js       Development API proxy configuration
```

##  Running Locally

The following commands are for local development only.

### 1. Backend

``` bash
cd backend
python3 -m venv venv
pip install -r requirements.txt
uvicorn app.main:app --reload
```

On first run, the backend automatically seeds the four pilgrimage sites
with sample data.

### 2. Frontend

``` bash
cd frontend
npm install
npm run dev
```

The frontend communicates with the backend through the Vite development
proxy. Open the local development address shown by Vite in your
terminal.

##  Deployment

The production frontend is deployed on **Render**.

**Live application:**\
https://safedarshan-2.onrender.com

The hosted deployment is independent of the developer's computer, so the
application does not require VS Code, a local terminal, or a local
development server to remain open.

##  API Summary

  -------------------------------------------------------------------------------------------
  Endpoint                                Method                  Purpose
  --------------------------------------- ----------------------- ---------------------------
  `/api/sites/`                           GET                     List all 4 sites with live
                                                                  stats

  `/api/sites/{slug}/simulate-tick`       POST                    Nudge density as a
                                                                  simulated live IoT feed

  `/api/queue/token`                      POST                    Issue a digital darshan
                                                                  token

  `/api/queue/tokens/{slug}`              GET                     List recent tokens for a
                                                                  site

  `/api/forecast/{slug}`                  GET                     24-hour crowd density
                                                                  forecast

  `/api/forecast/{slug}/recommendation`   GET                     Recommended staffing/gate
                                                                  action

  `/api/alerts/{slug}`                    GET                     Alert log for a site

  `/api/alerts/`                          POST                    Log a new alert

  `/api/alerts/{slug}/panic-simulation`   POST                    One-click
                                                                  compression/stampede-risk
                                                                  demo trigger
  -------------------------------------------------------------------------------------------

##  Next Steps Toward a Full Production System

-   Replace `forecasting.py` with a trained LSTM/ARIMA model fed by real
    historical footfall and festival-calendar data.
-   Replace the density `simulate-tick` endpoint with real YOLOv8 + IoT
    sensor ingestion (CCTV person counting, IR/BLE beam counters).
-   Add authentication for the admin dashboard and rate limiting for the
    public token endpoint.
-   Add the multilingual pilgrim-facing mobile app (Flutter) and
    SMS/WhatsApp gateway described in the Phase 1 pitch.
  -------------------------------------------------------------------------------------------
  
##  Deployment Budget

The project includes a detailed hardware deployment budget covering
Somnath, Dwarka, Ambaji and Pavagadh, along with estimated annual
operating costs.

 [View SafeDarshan Deployment Budget](docs/SafeDarshan_Deployment_Budget.xlsx)
 -------------------------------------------------------------------------------------------

##  Team

**Team LuneX --- SVH26008**
