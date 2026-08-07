from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from .auth import require_admin

router = APIRouter(prefix="/api/alerts", tags=["alerts"])


@router.get("/{site_slug}", response_model=list[schemas.AlertOut])
def list_alerts(site_slug: str, db: Session = Depends(get_db)):
    site = db.query(models.Site).filter(models.Site.slug == site_slug).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    return (
        db.query(models.Alert)
        .filter(models.Alert.site_id == site.id)
        .order_by(models.Alert.created_at.desc())
        .limit(50)
        .all()
    )


@router.post("/", response_model=schemas.AlertOut)
def create_alert(payload: schemas.AlertCreate, db: Session = Depends(get_db)):
    site = db.query(models.Site).filter(models.Site.slug == payload.site_slug).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")

    alert = models.Alert(level=payload.level, message=payload.message, site_id=site.id)
    db.add(alert)

    if payload.level == "alert":
        site.density = max(site.density, 92.0)

    db.commit()
    db.refresh(alert)
    return alert


@router.post("/{site_slug}/panic-simulation", response_model=schemas.AlertOut)
def simulate_panic(site_slug: str, db: Session = Depends(get_db), _admin=Depends(require_admin)):
    """One-click demo trigger for the compression/stampede-risk detector. Admin-only:
    this simulates a staff-level incident response, not a pilgrim self-report."""
    site = db.query(models.Site).filter(models.Site.slug == site_slug).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")

    alert = models.Alert(
        level="alert",
        message=f"{site.name}: compression risk detected near sanctum approach — gate 4 opened, medics dispatched.",
        site_id=site.id,
    )
    site.density = 92.0
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert
