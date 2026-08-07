from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import random

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/sites", tags=["sites"])


@router.get("/", response_model=list[schemas.SiteOut])
def list_sites(db: Session = Depends(get_db)):
    return db.query(models.Site).all()


@router.get("/{slug}", response_model=schemas.SiteOut)
def get_site(slug: str, db: Session = Depends(get_db)):
    site = db.query(models.Site).filter(models.Site.slug == slug).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    return site


@router.post("/{slug}/simulate-tick", response_model=schemas.SiteOut)
def simulate_tick(slug: str, db: Session = Depends(get_db)):
    """Nudges density randomly - stands in for a live IoT/CV feed during demos."""
    site = db.query(models.Site).filter(models.Site.slug == slug).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    drift = random.uniform(-4, 4)
    site.density = max(20.0, min(96.0, site.density + drift))
    db.commit()
    db.refresh(site)
    return site
