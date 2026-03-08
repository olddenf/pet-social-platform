from pydantic import BaseModel, field_validator
from typing import Optional, List, Union
from datetime import datetime
from enum import Enum


class PetType(str, Enum):
    DOG = "DOG"
    CAT = "CAT"
    BIRD = "BIRD"
    FISH = "FISH"
    RABBIT = "RABBIT"
    HAMSTER = "HAMSTER"
    REPTILE = "REPTILE"
    OTHER = "OTHER"


class PetGender(str, Enum):
    MALE = "MALE"
    FEMALE = "FEMALE"
    UNKNOWN = "UNKNOWN"


class PetImageBase(BaseModel):
    url: str
    caption: Optional[str] = None
    is_avatar: bool = False


class PetImageCreate(PetImageBase):
    pass


class PetImageResponse(PetImageBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class PetBase(BaseModel):
    name: str
    type: Union[PetType, str]
    breed: Optional[str] = None
    gender: Union[PetGender, str] = PetGender.UNKNOWN
    birthday: Optional[Union[datetime, str]] = None
    description: Optional[str] = None
    is_public: bool = True
    
    @field_validator('birthday', mode='before')
    @classmethod
    def parse_birthday(cls, v):
        if v is None:
            return None
        if isinstance(v, str):
            try:
                return datetime.fromisoformat(v)
            except ValueError:
                try:
                    return datetime.strptime(v, '%Y-%m-%d')
                except ValueError:
                    return None
        return v
    
    @field_validator('type', mode='before')
    @classmethod
    def parse_pet_type(cls, v):
        if isinstance(v, str):
            try:
                return PetType(v)
            except ValueError:
                return PetType.OTHER
        return v
    
    @field_validator('gender', mode='before')
    @classmethod
    def parse_gender(cls, v):
        if isinstance(v, str):
            try:
                return PetGender(v)
            except ValueError:
                return PetGender.UNKNOWN
        return v


class PetCreate(PetBase):
    pass


class PetUpdate(BaseModel):
    name: Optional[str] = None
    breed: Optional[str] = None
    gender: Optional[PetGender] = None
    birthday: Optional[datetime] = None
    description: Optional[str] = None
    is_public: Optional[bool] = None


class PetInDB(PetBase):
    id: int
    avatar: Optional[str] = None
    likes_count: int
    comments_count: int
    gifts_received: int
    owner_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class PetResponse(PetInDB):
    images: List[PetImageResponse] = []
    owner: Optional[dict] = None


class PetList(BaseModel):
    total: int
    items: List[PetResponse]


class PetSimple(BaseModel):
    id: int
    name: str
    avatar: Optional[str] = None
    type: PetType
