from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.security import get_current_user, get_current_active_user
from app.models.user import User
from app.models.post import Post
from app.models.pet import Pet
from app.models.social import Like
from app.schemas.post import PostCreate, PostUpdate, PostResponse, PostList

router = APIRouter()


def get_post_response(post: Post, db: Session, current_user_id: Optional[int] = None) -> dict:
    """获取动态响应数据"""
    author = None
    if post.author:
        author = {
            "id": post.author.id,
            "username": post.author.username,
            "nickname": post.author.nickname,
            "avatar": post.author.avatar
        }
    
    pet = None
    if post.pet:
        pet = {
            "id": post.pet.id,
            "name": post.pet.name,
            "avatar": post.pet.avatar,
            "type": post.pet.type
        }
    
    # 检查是否已点赞
    is_liked = False
    if current_user_id:
        like = db.query(Like).filter(
            Like.user_id == current_user_id,
            Like.post_id == post.id
        ).first()
        is_liked = like is not None
    
    return {
        "id": post.id,
        "content": post.content,
        "images": post.images,
        "likes_count": post.likes_count,
        "comments_count": post.comments_count,
        "author_id": post.author_id,
        "pet_id": post.pet_id,
        "created_at": post.created_at,
        "updated_at": post.updated_at,
        "author": author,
        "pet": pet,
        "is_liked": is_liked
    }


@router.post("/", response_model=PostResponse)
def create_post(
    request: PostCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # 验证宠物是否存在且属于当前用户
    if request.pet_id:
        pet = db.query(Pet).filter(Pet.id == request.pet_id).first()
        if not pet:
            raise HTTPException(status_code=404, detail="宠物不存在")
        if pet.owner_id != current_user.id:
            raise HTTPException(status_code=403, detail="无权使用此宠物")
    
    post = Post(
        content=request.content,
        images=request.images,
        author_id=current_user.id,
        pet_id=request.pet_id
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    return get_post_response(post, db, current_user.id)


@router.get("/", response_model=PostList)
def list_posts(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    user_id: Optional[int] = None,
    pet_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(Post)
    
    if user_id:
        query = query.filter(Post.author_id == user_id)
    
    if pet_id:
        query = query.filter(Post.pet_id == pet_id)
    
    total = query.count()
    posts = query.order_by(Post.created_at.desc()).offset(skip).limit(limit).all()
    
    items = [get_post_response(post, db, current_user.id) for post in posts]
    return {"total": total, "items": items}


@router.get("/feed")
def get_feed(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取关注用户的动态"""
    from app.models.social import Follow
    
    # 获取关注用户ID列表
    following_ids = [
        f.following_id for f in 
        db.query(Follow).filter(Follow.follower_id == current_user.id).all()
    ]
    following_ids.append(current_user.id)  # 包含自己的动态
    
    query = db.query(Post).filter(Post.author_id.in_(following_ids))
    total = query.count()
    posts = query.order_by(Post.created_at.desc()).offset(skip).limit(limit).all()
    
    items = [get_post_response(post, db, current_user.id) for post in posts]
    return {"total": total, "items": items}


@router.get("/{post_id}", response_model=PostResponse)
def get_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="动态不存在")
    return get_post_response(post, db, current_user.id)


@router.put("/{post_id}", response_model=PostResponse)
def update_post(
    post_id: int,
    request: PostUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="动态不存在")
    
    # 检查权限
    if post.author_id != current_user.id and current_user.role not in ["ADMIN", "MODERATOR"]:
        raise HTTPException(status_code=403, detail="无权修改此动态")
    
    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(post, field, value)
    
    db.commit()
    db.refresh(post)
    return get_post_response(post, db, current_user.id)


@router.delete("/{post_id}")
def delete_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="动态不存在")
    
    # 检查权限
    if post.author_id != current_user.id and current_user.role not in ["ADMIN", "MODERATOR"]:
        raise HTTPException(status_code=403, detail="无权删除此动态")
    
    db.delete(post)
    db.commit()
    return {"message": "动态已删除"}


@router.post("/{post_id}/like")
def like_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="动态不存在")
    
    # 检查是否已点赞
    existing_like = db.query(Like).filter(
        Like.user_id == current_user.id,
        Like.post_id == post_id
    ).first()
    
    if existing_like:
        # 取消点赞
        db.delete(existing_like)
        post.likes_count -= 1
        db.commit()
        return {"message": "已取消点赞", "is_liked": False}
    else:
        # 添加点赞
        like = Like(user_id=current_user.id, post_id=post_id)
        db.add(like)
        post.likes_count += 1
        
        # 增加作者收到的点赞数
        if post.author:
            post.author.likes_received += 1
        
        db.commit()
        return {"message": "点赞成功", "is_liked": True}
