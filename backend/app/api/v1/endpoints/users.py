from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.security import get_current_user, get_current_active_user
from app.models.user import User, UserRole
from app.models.social import Follow
from app.schemas.user import UserResponse, UserUpdate, UserProfile, UserList

router = APIRouter()


def get_user_response(user: User, db: Session, current_user_id: Optional[int] = None) -> dict:
    """获取用户响应数据，包含关注状态"""
    data = {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "nickname": user.nickname,
        "avatar": user.avatar,
        "bio": user.bio,
        "role": user.role,
        "coins": user.coins,
        "level": user.level,
        "exp": user.exp,
        "is_active": user.is_active,
        "followers_count": user.followers_count,
        "following_count": user.following_count,
        "likes_received": user.likes_received,
        "created_at": user.created_at,
        "updated_at": user.updated_at,
        "is_following": False
    }
    
    if current_user_id and current_user_id != user.id:
        is_following = db.query(Follow).filter(
            Follow.follower_id == current_user_id,
            Follow.following_id == user.id
        ).first() is not None
        data["is_following"] = is_following
    
    return data


@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_active_user)):
    return current_user


@router.put("/me", response_model=UserResponse)
def update_current_user(
    request: UserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(current_user, field, value)
    
    db.commit()
    db.refresh(current_user)
    return current_user


@router.get("/{user_id}", response_model=UserProfile)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    return get_user_response(user, db, current_user.id)


@router.get("/", response_model=UserList)
def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(User).filter(User.is_active == True)
    
    if search:
        query = query.filter(
            (User.username.contains(search)) | 
            (User.nickname.contains(search))
        )
    
    total = query.count()
    users = query.offset(skip).limit(limit).all()
    
    items = [get_user_response(user, db, current_user.id) for user in users]
    return {"total": total, "items": items}


@router.get("/{user_id}/followers", response_model=List[dict])
def get_user_followers(
    user_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    follows = db.query(Follow).filter(Follow.following_id == user_id).offset(skip).limit(limit).all()
    follower_ids = [f.follower_id for f in follows]
    followers = db.query(User).filter(User.id.in_(follower_ids)).all()
    
    return [get_user_response(f, db, current_user.id) for f in followers]


@router.get("/{user_id}/following", response_model=List[dict])
def get_user_following(
    user_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    follows = db.query(Follow).filter(Follow.follower_id == user_id).offset(skip).limit(limit).all()
    following_ids = [f.following_id for f in follows]
    following = db.query(User).filter(User.id.in_(following_ids)).all()
    
    return [get_user_response(f, db, current_user.id) for f in following]
