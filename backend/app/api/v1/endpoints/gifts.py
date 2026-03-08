from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.security import get_current_user, get_current_active_user
from app.models.user import User
from app.models.pet import Pet
from app.models.gift import Gift, UserGift, GiftHistory, GiftType
from app.schemas.gift import (
    GiftCreate, GiftUpdate, GiftResponse, GiftList,
    UserGiftResponse, GiftHistoryResponse, SendGiftRequest, BuyGiftRequest
)

router = APIRouter()


@router.get("/", response_model=GiftList)
def list_gifts(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    gift_type: Optional[GiftType] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(Gift).filter(Gift.is_active == True)
    
    if gift_type:
        query = query.filter(Gift.type == gift_type)
    
    total = query.count()
    gifts = query.offset(skip).limit(limit).all()
    
    return {"total": total, "items": gifts}


@router.get("/my")
def get_my_gifts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取我的礼物库存"""
    user_gifts = db.query(UserGift).filter(
        UserGift.user_id == current_user.id,
        UserGift.amount > 0
    ).all()
    
    return [
        {
            "id": ug.id,
            "amount": ug.amount,
            "gift": GiftResponse.model_validate(ug.gift),
            "created_at": ug.created_at,
            "updated_at": ug.updated_at
        }
        for ug in user_gifts
    ]


@router.get("/history")
def get_gift_history(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取礼物赠送/接收历史"""
    histories = db.query(GiftHistory).filter(
        (GiftHistory.sender_id == current_user.id) | 
        (GiftHistory.receiver_id == current_user.id)
    ).order_by(GiftHistory.created_at.desc()).offset(skip).limit(limit).all()
    
    result = []
    for h in histories:
        sender = {"id": h.sender.id, "username": h.sender.username, "nickname": h.sender.nickname, "avatar": h.sender.avatar} if h.sender else None
        receiver = {"id": h.receiver.id, "username": h.receiver.username, "nickname": h.receiver.nickname, "avatar": h.receiver.avatar} if h.receiver else None
        pet = {"id": h.pet.id, "name": h.pet.name, "avatar": h.pet.avatar} if h.pet else None
        
        result.append({
            "id": h.id,
            "message": h.message,
            "sender": sender,
            "receiver": receiver,
            "gift": GiftResponse.model_validate(h.gift),
            "pet": pet,
            "created_at": h.created_at
        })
    
    return result


@router.post("/buy")
def buy_gift(
    request: BuyGiftRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """购买礼物"""
    gift = db.query(Gift).filter(Gift.id == request.gift_id, Gift.is_active == True).first()
    if not gift:
        raise HTTPException(status_code=404, detail="礼物不存在")
    
    total_price = gift.price * request.amount
    
    # 检查余额
    if current_user.coins < total_price:
        raise HTTPException(status_code=400, detail="余额不足")
    
    # 扣除金币
    current_user.coins -= total_price
    
    # 添加到库存
    user_gift = db.query(UserGift).filter(
        UserGift.user_id == current_user.id,
        UserGift.gift_id == gift.id
    ).first()
    
    if user_gift:
        user_gift.amount += request.amount
    else:
        user_gift = UserGift(
            user_id=current_user.id,
            gift_id=gift.id,
            amount=request.amount
        )
        db.add(user_gift)
    
    db.commit()
    
    return {
        "message": "购买成功",
        "coins": current_user.coins,
        "gift": GiftResponse.model_validate(gift),
        "amount": user_gift.amount
    }


@router.post("/send")
def send_gift(
    request: SendGiftRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """赠送礼物"""
    # 检查接收者
    receiver = db.query(User).filter(User.id == request.receiver_id).first()
    if not receiver:
        raise HTTPException(status_code=404, detail="接收者不存在")
    
    if receiver.id == current_user.id:
        raise HTTPException(status_code=400, detail="不能给自己赠送礼物")
    
    # 检查宠物
    pet = None
    if request.pet_id:
        pet = db.query(Pet).filter(Pet.id == request.pet_id).first()
        if not pet:
            raise HTTPException(status_code=404, detail="宠物不存在")
    
    # 检查礼物库存
    user_gift = db.query(UserGift).filter(
        UserGift.user_id == current_user.id,
        UserGift.gift_id == request.gift_id
    ).first()
    
    if not user_gift or user_gift.amount < 1:
        raise HTTPException(status_code=400, detail="礼物库存不足")
    
    # 扣除库存
    user_gift.amount -= 1
    
    # 创建赠送记录
    history = GiftHistory(
        sender_id=current_user.id,
        receiver_id=receiver.id,
        gift_id=request.gift_id,
        pet_id=request.pet_id,
        message=request.message
    )
    db.add(history)
    
    # 更新宠物收到的礼物数
    if pet:
        pet.gifts_received += 1
    
    # 更新接收者收到的礼物数（可以在这里增加经验值等）
    receiver.exp += 10
    
    db.commit()
    
    return {
        "message": "赠送成功",
        "history": {
            "id": history.id,
            "message": history.message,
            "sender": {"id": current_user.id, "username": current_user.username, "nickname": current_user.nickname},
            "receiver": {"id": receiver.id, "username": receiver.username, "nickname": receiver.nickname},
            "gift": GiftResponse.model_validate(user_gift.gift),
            "pet": {"id": pet.id, "name": pet.name} if pet else None,
            "created_at": history.created_at
        }
    }


# 管理员接口
@router.post("/", response_model=GiftResponse)
def create_gift(
    request: GiftCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if current_user.role not in ["ADMIN", "MODERATOR"]:
        raise HTTPException(status_code=403, detail="权限不足")
    
    gift = Gift(**request.model_dump())
    db.add(gift)
    db.commit()
    db.refresh(gift)
    return gift


@router.put("/{gift_id}", response_model=GiftResponse)
def update_gift(
    gift_id: int,
    request: GiftUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if current_user.role not in ["ADMIN", "MODERATOR"]:
        raise HTTPException(status_code=403, detail="权限不足")
    
    gift = db.query(Gift).filter(Gift.id == gift_id).first()
    if not gift:
        raise HTTPException(status_code=404, detail="礼物不存在")
    
    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(gift, field, value)
    
    db.commit()
    db.refresh(gift)
    return gift


@router.delete("/{gift_id}")
def delete_gift(
    gift_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if current_user.role not in ["ADMIN", "MODERATOR"]:
        raise HTTPException(status_code=403, detail="权限不足")
    
    gift = db.query(Gift).filter(Gift.id == gift_id).first()
    if not gift:
        raise HTTPException(status_code=404, detail="礼物不存在")
    
    gift.is_active = False
    db.commit()
    return {"message": "礼物已下架"}
