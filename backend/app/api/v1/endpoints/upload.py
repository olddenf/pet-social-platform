from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
import os
import shutil
from datetime import datetime

from app.core.database import get_db
from app.core.security import get_current_active_user
from app.core.config import settings
from app.models.user import User

router = APIRouter()


@router.post("/image")
def upload_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user)
):
    """上传图片"""
    # 检查文件类型
    if file.content_type not in settings.ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=400, detail="不支持的文件类型，仅支持 JPEG、PNG、GIF、WebP")
    
    # 检查文件大小
    file.file.seek(0, 2)  # 移动到文件末尾
    file_size = file.file.tell()
    file.file.seek(0)  # 重置到文件开头
    
    if file_size > settings.MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail=f"文件大小超过限制 ({settings.MAX_FILE_SIZE / 1024 / 1024}MB)")
    
    # 生成文件名
    ext = os.path.splitext(file.filename)[1].lower()
    if not ext:
        ext = ".jpg"
    
    filename = f"user_{current_user.id}_{datetime.now().strftime('%Y%m%d%H%M%S')}{ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, filename)
    full_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))), file_path)
    
    # 保存文件
    with open(full_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    return {
        "url": f"/uploads/{filename}",
        "filename": filename,
        "size": file_size
    }


@router.post("/avatar")
def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """上传用户头像"""
    # 检查文件类型
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="不支持的文件类型，仅支持 JPEG、PNG、WebP")
    
    # 生成文件名
    ext = os.path.splitext(file.filename)[1].lower()
    if not ext:
        ext = ".jpg"
    
    filename = f"avatar_{current_user.id}_{datetime.now().strftime('%Y%m%d%H%M%S')}{ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, filename)
    full_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))), file_path)
    
    # 保存文件
    with open(full_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # 更新用户头像
    current_user.avatar = f"/uploads/{filename}"
    db.commit()
    
    return {
        "url": f"/uploads/{filename}",
        "filename": filename
    }
