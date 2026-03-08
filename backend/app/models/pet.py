from sqlalchemy import Column, Integer, String, DateTime, Enum, Boolean, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

from app.core.database import Base


class PetType(str, enum.Enum):
    DOG = "DOG"
    CAT = "CAT"
    BIRD = "BIRD"
    FISH = "FISH"
    RABBIT = "RABBIT"
    HAMSTER = "HAMSTER"
    REPTILE = "REPTILE"
    OTHER = "OTHER"


class PetGender(str, enum.Enum):
    MALE = "MALE"
    FEMALE = "FEMALE"
    UNKNOWN = "UNKNOWN"


class Pet(Base):
    __tablename__ = "pets"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    type = Column(Enum(PetType), nullable=False)
    breed = Column(String, nullable=True)
    gender = Column(Enum(PetGender), default=PetGender.UNKNOWN)
    birthday = Column(DateTime, nullable=True)
    avatar = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    is_public = Column(Boolean, default=True)
    
    # 统计
    likes_count = Column(Integer, default=0)
    comments_count = Column(Integer, default=0)
    gifts_received = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # 外键
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # 关联
    owner = relationship("User", back_populates="pets")
    images = relationship("PetImage", back_populates="pet", cascade="all, delete-orphan")
    posts = relationship("Post", back_populates="pet")
    comments = relationship("Comment", back_populates="pet")
    likes = relationship("Like", back_populates="pet", cascade="all, delete-orphan")
    gifts = relationship("GiftHistory", back_populates="pet")


class PetImage(Base):
    __tablename__ = "pet_images"
    
    id = Column(Integer, primary_key=True, index=True)
    url = Column(String, nullable=False)
    caption = Column(String, nullable=True)
    is_avatar = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # 外键
    pet_id = Column(Integer, ForeignKey("pets.id"), nullable=False)
    
    # 关联
    pet = relationship("Pet", back_populates="images")
