import random
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/queue", tags=["queue"])


def format_12h(dt: datetime) -> str:
    """e.g. 07:00 -> '7:00 AM' - strip the single leading zero from the hour."""
    return dt.strftime("%I:%M %p").lstrip("0")


@router.post("/token", response_model=schemas.TokenOut)
def issue_token(payload: schemas.TokenCreate, db: Session = Depends(get_db)):
    site = db.query(models.Site).filter(models.Site.slug == payload.site_slug).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")

    if site.density >= 80:
        raise HTTPException(
            status_code=423,
            detail="Token issuance auto-throttled: gate density above 80% capacity",
        )

    slot_start = datetime.now() + timedelta(hours=1)
    slot_end = slot_start + timedelta(hours=1)
    slot_label = f"{format_12h(slot_start)} - {format_12h(slot_end)}"
    token = models.Token(
        code=f"SD-{random.randint(1000, 9999)}",
        slot=slot_label,
        site_id=site.id,
    )
    db.add(token)
    db.commit()
    db.refresh(token)
    return token


@router.get("/tokens/{site_slug}", response_model=list[schemas.TokenOut])
def list_tokens(site_slug: str, db: Session = Depends(get_db)):
    site = db.query(models.Site).filter(models.Site.slug == site_slug).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    return (
        db.query(models.Token)
        .filter(models.Token.site_id == site.id)
        .order_by(models.Token.created_at.desc())
        .limit(50)
        .all()
    )
