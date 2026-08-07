import random
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from .auth import require_admin

router = APIRouter(prefix="/api/prasad", tags=["prasad"])

# Static catalog - same offering across all 4 sites for now. Swap for a
# per-site table if temple trusts want different prasad items per shrine.
CATALOG = [
    {"id": "laddu-box", "name": "Laddu Prasad Box (500g)", "price_inr": 150,
     "description": "Traditional besan laddu, temple-blessed and sealed."},
    {"id": "peda-box", "name": "Peda Prasad Box (500g)", "price_inr": 180,
     "description": "Milk peda prepared in the temple kitchen."},
    {"id": "dry-fruit-mix", "name": "Dry Fruit Prasad Mix (250g)", "price_inr": 250,
     "description": "Premium mixed dry fruit prasad, festival packaging."},
    {"id": "temple-kit", "name": "Temple Puja Kit + Prasad", "price_inr": 320,
     "description": "Prasad box plus a small puja kit (agarbatti, kumkum, sacred thread)."},
]


@router.get("/items", response_model=list[schemas.PrasadItem])
def list_items():
    return CATALOG


@router.post("/orders", response_model=schemas.PrasadOrderOut)
def create_order(payload: schemas.PrasadOrderCreate, db: Session = Depends(get_db)):
    site = db.query(models.Site).filter(models.Site.slug == payload.site_slug).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")

    catalog_by_id = {item["id"]: item for item in CATALOG}

    # Merge duplicate line items (e.g. same item added twice) before validating.
    merged = {}
    for line in payload.items:
        if line.item not in catalog_by_id:
            raise HTTPException(status_code=400, detail=f"Unknown prasad item: {line.item}")
        merged[line.item] = merged.get(line.item, 0) + line.quantity

    total_quantity = sum(merged.values())
    if total_quantity > 20:
        raise HTTPException(status_code=400, detail="Total items across the cart cannot exceed 20")

    order = models.PrasadOrder(
        order_code=f"PR-{random.randint(10000, 99999)}",
        recipient_name=payload.recipient_name,
        phone=payload.phone,
        delivery_address=payload.delivery_address,
        payment_method=payload.payment_method,
        # Both start pending: UPI payment happens via a real QR code outside
        # this system, so we have no automatic way to confirm it went through.
        # An admin manually verifies (checks their UPI app / collects cash)
        # and marks it paid via PATCH /orders/{id}/payment-status.
        payment_status="pending",
        site_id=site.id,
    )

    total_inr = 0
    for item_id, qty in merged.items():
        catalog_item = catalog_by_id[item_id]
        total_inr += catalog_item["price_inr"] * qty
        order.items.append(
            models.PrasadOrderItem(
                item_name=catalog_item["name"],
                quantity=qty,
                unit_price_inr=catalog_item["price_inr"],
            )
        )
    order.total_inr = total_inr

    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@router.get("/orders/{site_slug}", response_model=list[schemas.PrasadOrderOut])
def list_orders(site_slug: str, db: Session = Depends(get_db)):
    site = db.query(models.Site).filter(models.Site.slug == site_slug).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    return (
        db.query(models.PrasadOrder)
        .filter(models.PrasadOrder.site_id == site.id)
        .order_by(models.PrasadOrder.created_at.desc())
        .limit(50)
        .all()
    )


@router.patch("/orders/{order_id}/status", response_model=schemas.PrasadOrderOut)
def update_order_status(
    order_id: int,
    payload: schemas.PrasadOrderStatusUpdate,
    db: Session = Depends(get_db),
    _admin=Depends(require_admin),
):
    """Admin-only: advance an order through confirmed -> packed -> shipped -> delivered."""
    order = db.query(models.PrasadOrder).filter(models.PrasadOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order


@router.patch("/orders/{order_id}/payment-status", response_model=schemas.PrasadOrderOut)
def update_payment_status(
    order_id: int,
    payload: schemas.PrasadPaymentStatusUpdate,
    db: Session = Depends(get_db),
    _admin=Depends(require_admin),
):
    """Admin-only: manually confirm payment after checking the UPI app or collecting cash.
    There is no automatic payment gateway callback in this prototype, so this human
    verification step is what actually makes payment_status trustworthy."""
    order = db.query(models.PrasadOrder).filter(models.PrasadOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.payment_status = payload.payment_status
    db.commit()
    db.refresh(order)
    return order
