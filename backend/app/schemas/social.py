from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class FollowResponse(BaseModel):
    id: int
    follower_id: int
    following_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class FollowUserInfo(BaseModel):
    id: int
    username: str
    nickname: Optional[str] = None
    avatar: Optional[str] = None
    is_following: bool = False


class FollowList(BaseModel):
    total: int
    items: List[FollowUserInfo]


class LikeResponse(BaseModel):
    id: int
    user_id: int
    post_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class CommentBase(BaseModel):
    content: str


class CommentCreate(CommentBase):
    post_id: Optional[int] = None
    pet_id: Optional[int] = None
    parent_id: Optional[int] = None


class CommentUpdate(BaseModel):
    content: str


class CommentInDB(CommentBase):
    id: int
    author_id: int
    post_id: Optional[int] = None
    pet_id: Optional[int] = None
    parent_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CommentResponse(CommentInDB):
    author: Optional[dict] = None
    replies: List["CommentResponse"] = []


class CommentList(BaseModel):
    total: int
    items: List[CommentResponse]


class MessageBase(BaseModel):
    content: str


class MessageCreate(MessageBase):
    receiver_id: int


class MessageInDB(MessageBase):
    id: int
    sender_id: int
    receiver_id: int
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class MessageResponse(MessageInDB):
    sender: Optional[dict] = None
    receiver: Optional[dict] = None


class MessageList(BaseModel):
    total: int
    items: List[MessageResponse]


class Conversation(BaseModel):
    user_id: int
    username: str
    nickname: Optional[str] = None
    avatar: Optional[str] = None
    last_message: str
    last_message_time: datetime
    unread_count: int


class ConversationList(BaseModel):
    items: List[Conversation]


class NotificationResponse(BaseModel):
    id: int
    type: str
    title: str
    content: str
    data: Optional[str] = None
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class NotificationList(BaseModel):
    total: int
    unread_count: int
    items: List[NotificationResponse]
