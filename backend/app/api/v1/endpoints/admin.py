from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.security import get_current_active_user, require_admin
from app.models.user import User, UserRole
from app.models.pet import Pet
from app.models.post import Post
from app.models.gift import Gift, GiftHistory
from app.models.social import Comment, Like, Follow

router = APIRouter()


@router.get("/dashboard")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """获取管理员仪表盘统计数据"""
    # 用户统计
    total_users = db.query(User).count()
    new_users_today = db.query(User).filter(
        User.created_at >= datetime.utcnow() - timedelta(days=1)
    ).count()
    active_users = db.query(User).filter(User.is_active == True).count()
    
    # 宠物统计
    total_pets = db.query(Pet).count()
    new_pets_today = db.query(Pet).filter(
        Pet.created_at >= datetime.utcnow() - timedelta(days=1)
    ).count()
    
    # 帖子统计
    total_posts = db.query(Post).count()
    new_posts_today = db.query(Post).filter(
        Post.created_at >= datetime.utcnow() - timedelta(days=1)
    ).count()
    
    # 礼物统计
    total_gifts = db.query(Gift).count()
    gift_transactions_today = db.query(GiftHistory).filter(
        GiftHistory.created_at >= datetime.utcnow() - timedelta(days=1)
    ).count()
    
    # 社交统计
    total_comments = db.query(Comment).count()
    total_likes = db.query(Like).count()
    total_follows = db.query(Follow).count()
    
    return {
        "users": {
            "total": total_users,
            "new_today": new_users_today,
            "active": active_users
        },
        "pets": {
            "total": total_pets,
            "new_today": new_pets_today
        },
        "posts": {
            "total": total_posts,
            "new_today": new_posts_today
        },
        "gifts": {
            "total": total_gifts,
            "transactions_today": gift_transactions_today
        },
        "social": {
            "comments": total_comments,
            "likes": total_likes,
            "follows": total_follows
        }
    }


@router.get("/users")
def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    role: Optional[UserRole] = None,
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """获取用户列表（管理员）"""
    query = db.query(User)
    
    if search:
        query = query.filter(
            (User.username.contains(search)) |
            (User.nickname.contains(search)) |
            (User.email.contains(search))
        )
    
    if role:
        query = query.filter(User.role == role)
    
    if is_active is not None:
        query = query.filter(User.is_active == is_active)
    
    total = query.count()
    users = query.order_by(User.created_at.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "items": [
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "nickname": user.nickname,
                "avatar": user.avatar,
                "role": user.role.value,
                "coins": user.coins,
                "level": user.level,
                "is_active": user.is_active,
                "created_at": user.created_at,
                "followers_count": user.followers_count,
                "following_count": user.following_count
            }
            for user in users
        ]
    }


@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    role: UserRole,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """更新用户角色"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    user.role = role
    db.commit()
    
    return {"message": f"用户角色已更新为 {role.value}"}


@router.put("/users/{user_id}/status")
def update_user_status(
    user_id: int,
    is_active: bool,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """启用/禁用用户"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="不能禁用自己的账号")
    
    user.is_active = is_active
    db.commit()
    
    status_text = "启用" if is_active else "禁用"
    return {"message": f"用户已{status_text}"}


@router.get("/pets")
def list_all_pets(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """获取所有宠物列表（管理员）"""
    query = db.query(Pet)
    
    if search:
        query = query.filter(Pet.name.contains(search))
    
    total = query.count()
    pets = query.order_by(Pet.created_at.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "items": [
            {
                "id": pet.id,
                "name": pet.name,
                "type": pet.type,
                "breed": pet.breed,
                "owner_id": pet.owner_id,
                "owner_username": pet.owner.username if pet.owner else None,
                "is_public": pet.is_public,
                "likes_count": pet.likes_count,
                "created_at": pet.created_at
            }
            for pet in pets
        ]
    }


@router.delete("/pets/{pet_id}")
def delete_pet_admin(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """管理员删除宠物"""
    pet = db.query(Pet).filter(Pet.id == pet_id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="宠物不存在")
    
    db.delete(pet)
    db.commit()
    
    return {"message": "宠物已删除"}


@router.get("/posts")
def list_all_posts(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """获取所有帖子列表（管理员）"""
    query = db.query(Post)
    
    if search:
        query = query.filter(
            (Post.title.contains(search)) |
            (Post.content.contains(search))
        )
    
    total = query.count()
    posts = query.order_by(Post.created_at.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "items": [
            {
                "id": post.id,
                "title": post.title,
                "content": post.content[:100] + "..." if len(post.content) > 100 else post.content,
                "author_id": post.author_id,
                "author_username": post.author.username if post.author else None,
                "likes_count": post.likes_count,
                "comments_count": post.comments_count,
                "created_at": post.created_at
            }
            for post in posts
        ]
    }


@router.delete("/posts/{post_id}")
def delete_post_admin(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """管理员删除帖子"""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="帖子不存在")
    
    db.delete(post)
    db.commit()
    
    return {"message": "帖子已删除"}


@router.get("/comments")
def list_all_comments(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """获取所有评论列表（管理员）"""
    total = db.query(Comment).count()
    comments = db.query(Comment).order_by(Comment.created_at.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "items": [
            {
                "id": comment.id,
                "content": comment.content,
                "author_id": comment.author_id,
                "author_username": comment.author.username if comment.author else None,
                "pet_id": comment.pet_id,
                "post_id": comment.post_id,
                "created_at": comment.created_at
            }
            for comment in comments
        ]
    }


@router.delete("/comments/{comment_id}")
def delete_comment_admin(
    comment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """管理员删除评论"""
    comment = db.query(Comment).filter(Comment.id == comment_id).first()
    if not comment:
        raise HTTPException(status_code=404, detail="评论不存在")
    
    db.delete(comment)
    db.commit()
    
    return {"message": "评论已删除"}


@router.post("/gifts")
def create_gift(
    name: str,
    description: Optional[str] = None,
    price: int = 10,
    icon: Optional[str] = None,
    animation: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """创建新礼物（管理员）"""
    gift = Gift(
        name=name,
        description=description,
        price=price,
        icon=icon or "🎁",
        animation=animation
    )
    db.add(gift)
    db.commit()
    db.refresh(gift)
    
    return {
        "id": gift.id,
        "name": gift.name,
        "description": gift.description,
        "price": gift.price,
        "icon": gift.icon
    }


@router.put("/gifts/{gift_id}")
def update_gift(
    gift_id: int,
    name: Optional[str] = None,
    description: Optional[str] = None,
    price: Optional[int] = None,
    icon: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """更新礼物信息（管理员）"""
    gift = db.query(Gift).filter(Gift.id == gift_id).first()
    if not gift:
        raise HTTPException(status_code=404, detail="礼物不存在")
    
    if name:
        gift.name = name
    if description is not None:
        gift.description = description
    if price is not None:
        gift.price = price
    if icon:
        gift.icon = icon
    
    db.commit()
    db.refresh(gift)
    
    return {
        "id": gift.id,
        "name": gift.name,
        "description": gift.description,
        "price": gift.price,
        "icon": gift.icon
    }


@router.delete("/gifts/{gift_id}")
def delete_gift(
    gift_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """删除礼物（管理员）"""
    gift = db.query(Gift).filter(Gift.id == gift_id).first()
    if not gift:
        raise HTTPException(status_code=404, detail="礼物不存在")
    
    db.delete(gift)
    db.commit()
    
    return {"message": "礼物已删除"}
