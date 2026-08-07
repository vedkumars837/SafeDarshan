from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas, forecasting
from ..database import get_db

router = APIRouter(prefix="/api/forecast", tags=["forecast"])


@router.get("/{site_slug}", response_model=list[schemas.ForecastPoint])
def get_forecast(site_slug: str, festival_mode: bool = False, db: Session = Depends(get_db)):
    site = db.query(models.Site).filter(models.Site.slug == site_slug).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    return forecasting.predict_next_24h(site.density, festival_mode)


@router.get("/{site_slug}/recommendation")
def get_recommendation(site_slug: str, db: Session = Depends(get_db)):
    site = db.query(models.Site).filter(models.Site.slug == site_slug).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    return {
        "density": site.density,
        "action": forecasting.recommended_action(site.density),
    }
