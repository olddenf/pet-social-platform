from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class PostBase(BaseModel):
    content: str
    images: Optional[str] = None  # JSON array of image URLs


class PostCreate(PostBase):
    pet_id: Optional[int] = None


class PostUpdate(BaseModel):
    content: Optional[str] = None
    images: Optional[str] = None


class PostInDB(PostBase):
    id: int
    likes_count: int
    comments_count: int
    author_id: int
    pet_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class PostResponse(PostInDB):
    author: Optional[dict] = None
    pet: Optional[dict] = None
    is_liked: bool = False


class PostList(BaseModel):
    total: int
    items: List[PostResponse]
