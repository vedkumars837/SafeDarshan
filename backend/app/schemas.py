from pydantic import BaseModel, field_validator
from datetime import datetime
import re


class SiteOut(BaseModel):
    id: int
    slug: str
    name: str
    tagline: str
    capacity: int
    density: float
    wait_minutes: int
    today_footfall: int

    class Config:
        from_attributes = True


class TokenCreate(BaseModel):
    site_slug: str


class TokenOut(BaseModel):
    id: int
    code: str
    slot: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class AlertCreate(BaseModel):
    site_slug: str
    level: str
    message: str


class AlertOut(BaseModel):
    id: int
    level: str
    message: str
    created_at: datetime

    class Config:
        from_attributes = True


class CameraOut(BaseModel):
    id: int
    name: str
    person_count: int
    status: str

    class Config:
        from_attributes = True


class ForecastPoint(BaseModel):
    hour: int
    predicted_density: float


class PrasadItem(BaseModel):
    id: str
    name: str
    price_inr: int
    description: str


class PrasadCartLine(BaseModel):
    item: str
    quantity: int = 1

    @field_validator("quantity")
    @classmethod
    def validate_quantity(cls, v):
        if v < 1 or v > 20:
            raise ValueError("Quantity per item must be between 1 and 20")
        return v


class PrasadOrderCreate(BaseModel):
    site_slug: str
    items: list[PrasadCartLine]
    recipient_name: str
    phone: str
    delivery_address: str
    payment_method: str

    @field_validator("payment_method")
    @classmethod
    def validate_payment_method(cls, v):
        v = v.strip().lower()
        if v not in ("cod", "upi"):
            raise ValueError("Payment method must be 'cod' or 'upi'")
        return v

    @field_validator("items")
    @classmethod
    def validate_items(cls, v):
        if not v:
            raise ValueError("Add at least one prasad item to the cart")
        if len(v) > 10:
            raise ValueError("A single order can include at most 10 different items")
        return v

    @field_validator("recipient_name")
    @classmethod
    def validate_name(cls, v):
        v = v.strip()
        if len(v) < 3:
            raise ValueError("Recipient name must be at least 3 characters")
        if not re.match(r"^[A-Za-z][A-Za-z\s.'-]*$", v):
            raise ValueError("Recipient name must contain only letters and spaces")
        return v

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v):
        v = v.strip().replace(" ", "").replace("-", "")
        if not re.match(r"^[6-9]\d{9}$", v):
            raise ValueError("Phone must be a valid 10-digit Indian mobile number")
        return v

    @field_validator("delivery_address")
    @classmethod
    def validate_address(cls, v):
        v = v.strip()
        if len(v) < 15:
            raise ValueError("Delivery address looks too short — include street, city and pincode")
        if not re.search(r"\d", v):
            raise ValueError("Delivery address should include a pincode or house/street number")
        return v


class PrasadOrderItemOut(BaseModel):
    item_name: str
    quantity: int
    unit_price_inr: int

    class Config:
        from_attributes = True


class PrasadOrderOut(BaseModel):
    id: int
    order_code: str
    recipient_name: str
    phone: str
    delivery_address: str
    total_inr: int
    payment_method: str
    payment_status: str
    status: str
    created_at: datetime
    items: list[PrasadOrderItemOut]

    class Config:
        from_attributes = True


class PrasadOrderStatusUpdate(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def validate_status(cls, v):
        v = v.strip().lower()
        allowed = {"confirmed", "packed", "shipped", "delivered"}
        if v not in allowed:
            raise ValueError(f"Status must be one of: {', '.join(sorted(allowed))}")
        return v


class PrasadPaymentStatusUpdate(BaseModel):
    payment_status: str

    @field_validator("payment_status")
    @classmethod
    def validate_payment_status(cls, v):
        v = v.strip().lower()
        if v not in ("pending", "paid"):
            raise ValueError("payment_status must be 'pending' or 'paid'")
        return v
