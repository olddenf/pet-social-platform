from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum


class GiftType(str, Enum):
    COMMON = "COMMON"
    RARE = "RARE"
    LEGENDARY = "LEGENDARY"
    SPECIAL = "SPECIAL"


class GiftBase(BaseModel):
    name: str
    description: Optional[str] = None
    icon: str
    price: int
    type: GiftType = GiftType.COMMON


class GiftCreate(GiftBase):
    pass


class GiftUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    price: Optional[int] = None
    type: Optional[GiftType] = None
    is_active: Optional[bool] = None


class GiftInDB(GiftBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class GiftResponse(GiftInDB):
    pass


class GiftList(BaseModel):
    total: int
    items: List[GiftResponse]


class UserGiftResponse(BaseModel):
    id: int
    amount: int
    gift: GiftResponse
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class GiftHistoryResponse(BaseModel):
    id: int
    message: Optional[str] = None
    sender: Optional[dict] = None
    receiver: Optional[dict] = None
    gift: GiftResponse
    pet: Optional[dict] = None
    created_at: datetime

    class Config:
        from_attributes = True


class SendGiftRequest(BaseModel):
    gift_id: int
    receiver_id: int
    pet_id: Optional[int] = None
    message: Optional[str] = None


class BuyGiftRequest(BaseModel):
    gift_id: int
    amount: int = 1
