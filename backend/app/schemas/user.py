from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    USER = "USER"
    VIP = "VIP"
    MODERATOR = "MODERATOR"
    ADMIN = "ADMIN"


class UserBase(BaseModel):
    username: str
    email: EmailStr
    nickname: Optional[str] = None
    avatar: Optional[str] = None
    bio: Optional[str] = None


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    nickname: Optional[str] = None
    avatar: Optional[str] = None
    bio: Optional[str] = None


class UserInDB(UserBase):
    id: int
    role: UserRole
    coins: int
    level: int
    exp: int
    is_active: bool
    followers_count: int
    following_count: int
    likes_received: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class UserResponse(UserInDB):
    pass


class UserProfile(UserResponse):
    is_following: bool = False


class UserList(BaseModel):
    total: int
    items: List[UserResponse]


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[int] = None


class LoginRequest(BaseModel):
    username: str
    password: str


class RegisterRequest(BaseModel):
    username: str
    email: EmailStr
    password: str
    nickname: Optional[str] = None


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str
