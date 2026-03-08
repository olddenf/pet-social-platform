from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    PROJECT_NAME: str = "宠物社交平台"
    VERSION: str = "1.0.0"
    
    # 数据库配置
    DATABASE_URL: str = "sqlite:///./pet_social.db"
    
    # JWT配置
    JWT_SECRET: str = "pet-social-platform-secret-key-2024-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRES_IN_SECONDS: int = 604800  # 7天 = 7 * 24 * 60 * 60
    
    # 服务器配置
    PORT: int = 3001
    HOST: str = "0.0.0.0"
    ALLOWED_HOSTS: List[str] = ["http://localhost:5173", "http://localhost:3000"]
    
    # 上传配置
    UPLOAD_DIR: str = "uploads"
    MAX_FILE_SIZE: int = 10485760  # 10MB
    ALLOWED_IMAGE_TYPES: List[str] = ["image/jpeg", "image/png", "image/gif", "image/webp"]
    
    # 虚拟货币配置
    INITIAL_COINS: int = 100
    COINS_PER_LEVEL: int = 50
    
    class Config:
        env_file = ".env"


settings = Settings()
