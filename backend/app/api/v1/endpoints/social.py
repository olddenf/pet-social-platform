from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.core.security import get_current_user, get_current_active_user
from app.models.user import User
from app.models.pet import Pet
from app.models.post import Post
from app.models.social import Follow, Like, Comment, Message, Notification
from app.schemas.social import (
    FollowResponse, FollowUserInfo, FollowList,
    CommentCreate, CommentUpdate, CommentResponse, CommentList,
    MessageCreate, MessageResponse, MessageList, Conversation, ConversationList,
    NotificationResponse, NotificationList
)

router = APIRouter()


# ============ 关注功能 ============
@router.post("/follow/{user_id}")
def follow_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="不能关注自己")
    
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    # 检查是否已关注
    existing_follow = db.query(Follow).filter(
        Follow.follower_id == current_user.id,
        Follow.following_id == user_id
    ).first()
    
    if existing_follow:
        # 取消关注
        db.delete(existing_follow)
        current_user.following_count -= 1
        target_user.followers_count -= 1
        db.commit()
        return {"message": "已取消关注", "is_following": False}
    else:
        # 添加关注
        follow = Follow(follower_id=current_user.id, following_id=user_id)
        db.add(follow)
        current_user.following_count += 1
        target_user.followers_count += 1
        db.commit()
        return {"message": "关注成功", "is_following": True}


@router.get("/followers")
def get_followers(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    follows = db.query(Follow).filter(Follow.following_id == current_user.id).offset(skip).limit(limit).all()
    follower_ids = [f.follower_id for f in follows]
    followers = db.query(User).filter(User.id.in_(follower_ids)).all()
    
    result = []
    for f in followers:
        is_following = db.query(Follow).filter(
            Follow.follower_id == current_user.id,
            Follow.following_id == f.id
        ).first() is not None
        
        result.append({
            "id": f.id,
            "username": f.username,
            "nickname": f.nickname,
            "avatar": f.avatar,
            "is_following": is_following
        })
    
    return {"total": len(result), "items": result}


@router.get("/following")
def get_following(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    follows = db.query(Follow).filter(Follow.follower_id == current_user.id).offset(skip).limit(limit).all()
    following_ids = [f.following_id for f in follows]
    following = db.query(User).filter(User.id.in_(following_ids)).all()
    
    result = []
    for f in following:
        result.append({
            "id": f.id,
            "username": f.username,
            "nickname": f.nickname,
            "avatar": f.avatar,
            "is_following": True
        })
    
    return {"total": len(result), "items": result}


# ============ 评论功能 ============
@router.post("/comments")
def create_comment(
    request: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # 验证目标是否存在
    if request.post_id:
        post = db.query(Post).filter(Post.id == request.post_id).first()
        if not post:
            raise HTTPException(status_code=404, detail="动态不存在")
    elif request.pet_id:
        pet = db.query(Pet).filter(Pet.id == request.pet_id).first()
        if not pet:
            raise HTTPException(status_code=404, detail="宠物不存在")
    else:
        raise HTTPException(status_code=400, detail="必须指定评论目标")
    
    comment = Comment(
        content=request.content,
        author_id=current_user.id,
        post_id=request.post_id,
        pet_id=request.pet_id,
        parent_id=request.parent_id
    )
    db.add(comment)
    
    # 更新评论数
    if request.post_id:
        post.comments_count += 1
    if request.pet_id:
        pet.comments_count += 1
    
    db.commit()
    db.refresh(comment)
    
    return {
        "id": comment.id,
        "content": comment.content,
        "author_id": comment.author_id,
        "post_id": comment.post_id,
        "pet_id": comment.pet_id,
        "parent_id": comment.parent_id,
        "created_at": comment.created_at,
        "updated_at": comment.updated_at,
        "author": {
            "id": current_user.id,
            "username": current_user.username,
            "nickname": current_user.nickname,
            "avatar": current_user.avatar
        },
        "replies": []
    }


@router.get("/comments")
def list_comments(
    post_id: Optional[int] = None,
    pet_id: Optional[int] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(Comment)
    
    if post_id:
        query = query.filter(Comment.post_id == post_id)
    elif pet_id:
        query = query.filter(Comment.pet_id == pet_id)
    else:
        raise HTTPException(status_code=400, detail="必须指定查询目标")
    
    # 只查询顶级评论
    query = query.filter(Comment.parent_id == None)
    
    total = query.count()
    comments = query.order_by(Comment.created_at.desc()).offset(skip).limit(limit).all()
    
    result = []
    for c in comments:
        author = {"id": c.author.id, "username": c.author.username, "nickname": c.author.nickname, "avatar": c.author.avatar} if c.author else None
        
        # 获取回复
        replies = []
        for r in c.replies:
            r_author = {"id": r.author.id, "username": r.author.username, "nickname": r.author.nickname, "avatar": r.author.avatar} if r.author else None
            replies.append({
                "id": r.id,
                "content": r.content,
                "author_id": r.author_id,
                "parent_id": r.parent_id,
                "created_at": r.created_at,
                "author": r_author,
                "replies": []
            })
        
        result.append({
            "id": c.id,
            "content": c.content,
            "author_id": c.author_id,
            "post_id": c.post_id,
            "pet_id": c.pet_id,
            "parent_id": c.parent_id,
            "created_at": c.created_at,
            "updated_at": c.updated_at,
            "author": author,
            "replies": replies
        })
    
    return {"total": total, "items": result}


@router.delete("/comments/{comment_id}")
def delete_comment(
    comment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    comment = db.query(Comment).filter(Comment.id == comment_id).first()
    if not comment:
        raise HTTPException(status_code=404, detail="评论不存在")
    
    # 检查权限
    if comment.author_id != current_user.id and current_user.role not in ["ADMIN", "MODERATOR"]:
        raise HTTPException(status_code=403, detail="无权删除此评论")
    
    # 更新评论数
    if comment.post_id:
        post = db.query(Post).filter(Post.id == comment.post_id).first()
        if post:
            post.comments_count -= 1
    if comment.pet_id:
        pet = db.query(Pet).filter(Pet.id == comment.pet_id).first()
        if pet:
            pet.comments_count -= 1
    
    db.delete(comment)
    db.commit()
    return {"message": "评论已删除"}


# ============ 点赞功能 ============
from fastapi import Body

@router.post("/likes")
def toggle_like(
    pet_id: Optional[int] = Body(None),
    post_id: Optional[int] = Body(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    
    if not pet_id and not post_id:
        raise HTTPException(status_code=400, detail="必须指定点赞目标")
    
    # 检查是否已点赞
    existing_like = db.query(Like).filter(
        Like.user_id == current_user.id,
        Like.pet_id == pet_id,
        Like.post_id == post_id
    ).first()
    
    if existing_like:
        # 取消点赞
        db.delete(existing_like)
        
        # 更新点赞数
        if pet_id:
            pet = db.query(Pet).filter(Pet.id == pet_id).first()
            if pet:
                pet.likes_count = max(0, pet.likes_count - 1)
        elif post_id:
            post = db.query(Post).filter(Post.id == post_id).first()
            if post:
                post.likes_count = max(0, post.likes_count - 1)
        
        db.commit()
        return {"message": "已取消点赞", "is_liked": False}
    else:
        # 添加点赞
        like = Like(
            user_id=current_user.id,
            pet_id=pet_id,
            post_id=post_id
        )
        db.add(like)
        
        # 更新点赞数
        if pet_id:
            pet = db.query(Pet).filter(Pet.id == pet_id).first()
            if pet:
                pet.likes_count += 1
        elif post_id:
            post = db.query(Post).filter(Post.id == post_id).first()
            if post:
                post.likes_count += 1
        
        db.commit()
        return {"message": "点赞成功", "is_liked": True}


# ============ 私信功能 ============
@router.post("/messages")
def send_message(
    request: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if request.receiver_id == current_user.id:
        raise HTTPException(status_code=400, detail="不能给自己发送消息")
    
    receiver = db.query(User).filter(User.id == request.receiver_id).first()
    if not receiver:
        raise HTTPException(status_code=404, detail="接收者不存在")
    
    message = Message(
        content=request.content,
        sender_id=current_user.id,
        receiver_id=request.receiver_id
    )
    db.add(message)
    db.commit()
    db.refresh(message)
    
    return {
        "id": message.id,
        "content": message.content,
        "sender_id": message.sender_id,
        "receiver_id": message.receiver_id,
        "is_read": message.is_read,
        "created_at": message.created_at,
        "sender": {
            "id": current_user.id,
            "username": current_user.username,
            "nickname": current_user.nickname,
            "avatar": current_user.avatar
        },
        "receiver": {
            "id": receiver.id,
            "username": receiver.username,
            "nickname": receiver.nickname,
            "avatar": receiver.avatar
        }
    }


@router.get("/messages")
def get_messages(
    user_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取与某用户的聊天记录"""
    messages = db.query(Message).filter(
        ((Message.sender_id == current_user.id) & (Message.receiver_id == user_id)) |
        ((Message.sender_id == user_id) & (Message.receiver_id == current_user.id))
    ).order_by(Message.created_at.desc()).offset(skip).limit(limit).all()
    
    # 标记为已读
    for m in messages:
        if m.receiver_id == current_user.id and not m.is_read:
            m.is_read = True
    db.commit()
    
    result = []
    for m in messages:
        sender = {"id": m.sender.id, "username": m.sender.username, "nickname": m.sender.nickname, "avatar": m.sender.avatar} if m.sender else None
        receiver = {"id": m.receiver.id, "username": m.receiver.username, "nickname": m.receiver.nickname, "avatar": m.receiver.avatar} if m.receiver else None
        
        result.append({
            "id": m.id,
            "content": m.content,
            "sender_id": m.sender_id,
            "receiver_id": m.receiver_id,
            "is_read": m.is_read,
            "created_at": m.created_at,
            "sender": sender,
            "receiver": receiver
        })
    
    return {"total": len(result), "items": result}


@router.get("/conversations")
def get_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取会话列表"""
    # 获取所有相关用户
    sent_to = db.query(Message.receiver_id).filter(Message.sender_id == current_user.id).distinct().all()
    received_from = db.query(Message.sender_id).filter(Message.receiver_id == current_user.id).distinct().all()
    
    user_ids = set([r[0] for r in sent_to] + [r[0] for r in received_from])
    
    conversations = []
    for user_id in user_ids:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            continue
        
        # 获取最后一条消息
        last_message = db.query(Message).filter(
            ((Message.sender_id == current_user.id) & (Message.receiver_id == user_id)) |
            ((Message.sender_id == user_id) & (Message.receiver_id == current_user.id))
        ).order_by(Message.created_at.desc()).first()
        
        # 获取未读数
        unread_count = db.query(Message).filter(
            Message.sender_id == user_id,
            Message.receiver_id == current_user.id,
            Message.is_read == False
        ).count()
        
        if last_message:
            conversations.append({
                "user_id": user.id,
                "username": user.username,
                "nickname": user.nickname,
                "avatar": user.avatar,
                "last_message": last_message.content,
                "last_message_time": last_message.created_at,
                "unread_count": unread_count
            })
    
    # 按最后消息时间排序
    conversations.sort(key=lambda x: x["last_message_time"], reverse=True)
    
    return {"items": conversations}


@router.get("/messages/unread-count")
def get_unread_count(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    count = db.query(Message).filter(
        Message.receiver_id == current_user.id,
        Message.is_read == False
    ).count()
    return {"unread_count": count}


# ============ 通知功能 ============
@router.get("/notifications")
def get_notifications(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    notifications = db.query(Notification).filter(
        Notification.user_id == current_user.id
    ).order_by(Notification.created_at.desc()).offset(skip).limit(limit).all()
    
    unread_count = db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).count()
    
    return {
        "total": len(notifications),
        "unread_count": unread_count,
        "items": notifications
    }


@router.post("/notifications/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == current_user.id
    ).first()
    
    if not notification:
        raise HTTPException(status_code=404, detail="通知不存在")
    
    notification.is_read = True
    db.commit()
    return {"message": "已标记为已读"}


@router.post("/notifications/read-all")
def mark_all_notifications_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).update({"is_read": True})
    db.commit()
    return {"message": "全部已标记为已读"}
