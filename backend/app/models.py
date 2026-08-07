from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base


class Site(Base):
    __tablename__ = "sites"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String, unique=True, index=True)
    name = Column(String)
    tagline = Column(String)
    capacity = Column(Integer)
    density = Column(Float, default=50.0)
    wait_minutes = Column(Integer, default=15)
    today_footfall = Column(Integer, default=0)

    tokens = relationship("Token", back_populates="site")
    alerts = relationship("Alert", back_populates="site")
    cameras = relationship("Camera", back_populates="site")


class Token(Base):
    __tablename__ = "tokens"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String, unique=True, index=True)
    slot = Column(String)
    status = Column(String, default="confirmed")
    created_at = Column(DateTime, default=datetime.utcnow)
    site_id = Column(Integer, ForeignKey("sites.id"))

    site = relationship("Site", back_populates="tokens")


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    level = Column(String)  # normal | watch | alert
    message = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    site_id = Column(Integer, ForeignKey("sites.id"))

    site = relationship("Site", back_populates="alerts")


class Camera(Base):
    __tablename__ = "cameras"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    person_count = Column(Integer, default=0)
    status = Column(String, default="normal")
    site_id = Column(Integer, ForeignKey("sites.id"))

    site = relationship("Site", back_populates="cameras")


class PrasadOrder(Base):
    __tablename__ = "prasad_orders"

    id = Column(Integer, primary_key=True, index=True)
    order_code = Column(String, unique=True, index=True)
    recipient_name = Column(String)
    phone = Column(String)
    delivery_address = Column(String)
    total_inr = Column(Integer, default=0)
    payment_method = Column(String, default="cod")  # cod | upi
    payment_status = Column(String, default="pending")  # pending | paid
    status = Column(String, default="confirmed")  # confirmed | packed | shipped | delivered
    created_at = Column(DateTime, default=datetime.utcnow)
    site_id = Column(Integer, ForeignKey("sites.id"))

    site = relationship("Site")
    items = relationship("PrasadOrderItem", back_populates="order", cascade="all, delete-orphan")


class PrasadOrderItem(Base):
    __tablename__ = "prasad_order_items"

    id = Column(Integer, primary_key=True, index=True)
    item_name = Column(String)
    quantity = Column(Integer, default=1)
    unit_price_inr = Column(Integer, default=0)
    order_id = Column(Integer, ForeignKey("prasad_orders.id"))

    order = relationship("PrasadOrder", back_populates="items")
