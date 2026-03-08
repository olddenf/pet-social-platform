from sqlalchemy import Column, Integer, String, DateTime, Enum, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

from app.core.database import Base


class GiftType(str, enum.Enum):
    COMMON = "COMMON"
    RARE = "RARE"
    LEGENDARY = "LEGENDARY"
    SPECIAL = "SPECIAL"


class Gift(Base):
    __tablename__ = "gifts"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    icon = Column(String, nullable=False)
    price = Column(Integer, nullable=False)
    type = Column(Enum(GiftType), default=GiftType.COMMON)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # 关联
    user_gifts = relationship("UserGift", back_populates="gift")
    histories = relationship("GiftHistory", back_populates="gift")


class UserGift(Base):
    __tablename__ = "user_gifts"
    
    id = Column(Integer, primary_key=True, index=True)
    amount = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # 外键
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    gift_id = Column(Integer, ForeignKey("gifts.id"), nullable=False)
    
    # 关联
    user = relationship("User", back_populates="gifts_owned")
    gift = relationship("Gift", back_populates="user_gifts")


class GiftHistory(Base):
    __tablename__ = "gift_histories"
    
    id = Column(Integer, primary_key=True, index=True)
    message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # 外键
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    receiver_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    gift_id = Column(Integer, ForeignKey("gifts.id"), nullable=False)
    pet_id = Column(Integer, ForeignKey("pets.id"), nullable=True)
    
    # 关联
    sender = relationship("User", foreign_keys=[sender_id], back_populates="gifts_sent")
    receiver = relationship("User", foreign_keys=[receiver_id], back_populates="gifts_received")
    gift = relationship("Gift", back_populates="histories")
    pet = relationship("Pet", back_populates="gifts")
