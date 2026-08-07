from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models
from .database import engine, SessionLocal
from .routers import sites, queue, forecast, alerts, prasad, auth

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SafeDarshan API",
    description="Crowd management API for Somnath, Dwarka, Ambaji and Pavagadh",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(sites.router)
app.include_router(queue.router)
app.include_router(forecast.router)
app.include_router(alerts.router)
app.include_router(prasad.router)
app.include_router(auth.router)


SEED_SITES = [
    dict(slug="somnath", name="Somnath", tagline="Coastal Jyotirlinga shrine, Gir Somnath",
         capacity=38000, density=61.0, wait_minutes=22, today_footfall=41200),
    dict(slug="dwarka", name="Dwarka", tagline="Walled temple town, Devbhoomi Dwarka",
         capacity=32000, density=54.0, wait_minutes=18, today_footfall=33500),
    dict(slug="ambaji", name="Ambaji", tagline="Open-plain Shakti Peeth, Banaskantha",
         capacity=45000, density=70.0, wait_minutes=31, today_footfall=52800),
    dict(slug="pavagadh", name="Pavagadh", tagline="Hillside ropeway shrine, Panchmahal",
         capacity=21000, density=44.0, wait_minutes=14, today_footfall=18700),
]


@app.on_event("startup")
def seed_data():
    db = SessionLocal()
    try:
        if db.query(models.Site).count() == 0:
            for s in SEED_SITES:
                db.add(models.Site(**s))
            db.commit()
    finally:
        db.close()


@app.get("/")
def root():
    return {"status": "ok", "service": "SafeDarshan API"}
