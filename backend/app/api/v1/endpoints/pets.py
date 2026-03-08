from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional, Union
import os
import json
from datetime import datetime

from app.core.database import get_db
from app.core.security import get_current_user, get_current_active_user
from app.core.config import settings
from app.models.user import User
from app.models.pet import Pet, PetImage, PetType, PetGender
from app.schemas.pet import (
    PetCreate, PetUpdate, PetResponse, PetList, PetImageResponse
)

router = APIRouter()


def get_pet_response(pet: Pet, db: Session, current_user_id: Optional[int] = None) -> dict:
    """获取宠物响应数据"""
    images = db.query(PetImage).filter(PetImage.pet_id == pet.id).all()
    
    owner = None
    if pet.owner:
        owner = {
            "id": pet.owner.id,
            "username": pet.owner.username,
            "nickname": pet.owner.nickname,
            "avatar": pet.owner.avatar
        }
    
    return {
        "id": pet.id,
        "name": pet.name,
        "type": pet.type,
        "breed": pet.breed,
        "gender": pet.gender,
        "birthday": pet.birthday,
        "avatar": pet.avatar,
        "description": pet.description,
        "is_public": pet.is_public,
        "likes_count": pet.likes_count,
        "comments_count": pet.comments_count,
        "gifts_received": pet.gifts_received,
        "owner_id": pet.owner_id,
        "created_at": pet.created_at,
        "updated_at": pet.updated_at,
        "images": [PetImageResponse.model_validate(img) for img in images],
        "owner": owner
    }


@router.post("/", response_model=PetResponse)
def create_pet(
    request: PetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    pet = Pet(
        name=request.name,
        type=request.type,
        breed=request.breed,
        gender=request.gender,
        birthday=request.birthday,
        description=request.description,
        is_public=request.is_public,
        owner_id=current_user.id
    )
    db.add(pet)
    db.commit()
    db.refresh(pet)
    return get_pet_response(pet, db, current_user.id)


@router.get("/", response_model=PetList)
def list_pets(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    pet_type: Optional[PetType] = None,
    search: Optional[str] = None,
    owner_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(Pet)
    
    # 只显示公开宠物或自己的宠物
    query = query.filter(
        (Pet.is_public == True) | (Pet.owner_id == current_user.id)
    )
    
    if pet_type:
        query = query.filter(Pet.type == pet_type)
    
    if owner_id:
        query = query.filter(Pet.owner_id == owner_id)
    
    if search:
        query = query.filter(
            (Pet.name.contains(search)) | 
            (Pet.breed.contains(search)) |
            (Pet.description.contains(search))
        )
    
    total = query.count()
    pets = query.order_by(Pet.created_at.desc()).offset(skip).limit(limit).all()
    
    items = [get_pet_response(pet, db, current_user.id) for pet in pets]
    return {"total": total, "items": items}


@router.get("/types")
def get_pet_types():
    return [
        {"value": PetType.DOG, "label": "狗狗"},
        {"value": PetType.CAT, "label": "猫咪"},
        {"value": PetType.BIRD, "label": "鸟类"},
        {"value": PetType.FISH, "label": "鱼类"},
        {"value": PetType.RABBIT, "label": "兔子"},
        {"value": PetType.HAMSTER, "label": "仓鼠"},
        {"value": PetType.REPTILE, "label": "爬宠"},
        {"value": PetType.OTHER, "label": "其他"}
    ]


@router.get("/{pet_id}", response_model=PetResponse)
def get_pet(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    pet = db.query(Pet).filter(Pet.id == pet_id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="宠物不存在")
    
    # 检查权限
    if not pet.is_public and pet.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="无权查看此宠物")
    
    return get_pet_response(pet, db, current_user.id)


@router.put("/{pet_id}", response_model=PetResponse)
def update_pet(
    pet_id: int,
    request: PetUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    pet = db.query(Pet).filter(Pet.id == pet_id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="宠物不存在")
    
    # 检查权限
    if pet.owner_id != current_user.id and current_user.role not in ["ADMIN", "MODERATOR"]:
        raise HTTPException(status_code=403, detail="无权修改此宠物")
    
    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(pet, field, value)
    
    db.commit()
    db.refresh(pet)
    return get_pet_response(pet, db, current_user.id)


@router.delete("/{pet_id}")
def delete_pet(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    pet = db.query(Pet).filter(Pet.id == pet_id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="宠物不存在")
    
    # 检查权限
    if pet.owner_id != current_user.id and current_user.role not in ["ADMIN", "MODERATOR"]:
        raise HTTPException(status_code=403, detail="无权删除此宠物")
    
    db.delete(pet)
    db.commit()
    return {"message": "宠物已删除"}


@router.post("/{pet_id}/images")
def upload_pet_image(
    pet_id: int,
    file: UploadFile = File(...),
    caption: Optional[str] = Form(None),
    is_avatar: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    pet = db.query(Pet).filter(Pet.id == pet_id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="宠物不存在")
    
    # 检查权限
    if pet.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="无权上传图片")
    
    # 检查文件类型
    if file.content_type not in settings.ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=400, detail="不支持的文件类型")
    
    # 转换 is_avatar 参数
    is_avatar_bool = False
    if is_avatar is not None:
        is_avatar_bool = is_avatar.lower() in ['true', '1', 'yes']
    
    # 保存文件
    filename = f"pet_{pet_id}_{datetime.now().strftime('%Y%m%d%H%M%S')}_{file.filename}"
    
    # 确保上传目录存在 - 使用正确的路径
    upload_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), settings.UPLOAD_DIR)
    os.makedirs(upload_dir, exist_ok=True)
    
    full_path = os.path.join(upload_dir, filename)
    
    with open(full_path, "wb") as f:
        content = file.file.read()
        f.write(content)
    
    # 创建图片记录
    image = PetImage(
        url=f"/uploads/{filename}",
        caption=caption,
        is_avatar=is_avatar_bool,
        pet_id=pet_id
    )
    db.add(image)
    
    # 如果是头像，更新宠物头像
    if is_avatar_bool:
        pet.avatar = f"/uploads/{filename}"
    
    db.commit()
    db.refresh(image)
    
    return PetImageResponse.model_validate(image)


@router.delete("/{pet_id}/images/{image_id}")
def delete_pet_image(
    pet_id: int,
    image_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    pet = db.query(Pet).filter(Pet.id == pet_id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="宠物不存在")
    
    # 检查权限
    if pet.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="无权删除图片")
    
    image = db.query(PetImage).filter(PetImage.id == image_id, PetImage.pet_id == pet_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="图片不存在")
    
    db.delete(image)
    db.commit()
    
    return {"message": "图片已删除"}


@router.get("/my/pets")
def get_my_pets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    pets = db.query(Pet).filter(Pet.owner_id == current_user.id).all()
    return [get_pet_response(pet, db, current_user.id) for pet in pets]
