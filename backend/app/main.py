from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.core.config import settings
from app.api.v1.router import api_router
from app.core.database import engine, Base

# 创建数据库表
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="宠物社交平台API",
)

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_HOSTS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 静态文件服务 - 使用正确的上传目录路径 (backend/app/uploads)
uploads_dir = os.path.join(os.path.dirname(__file__), settings.UPLOAD_DIR)
os.makedirs(uploads_dir, exist_ok=True)
print(f"Static files mounted at: {uploads_dir}")
app.mount("/uploads", StaticFiles(directory=uploads_dir), name="uploads")

# API路由
app.include_router(api_router, prefix="/api/v1")

@app.get("/")
def root():
    return {
        "message": "欢迎使用宠物社交平台API",
        "version": settings.VERSION,
        "docs": "/docs"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}
