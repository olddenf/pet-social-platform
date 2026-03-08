from fastapi import APIRouter

from app.api.v1.endpoints import auth, users, pets, posts, gifts, social, upload, admin, ops

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["认证"])
api_router.include_router(users.router, prefix="/users", tags=["用户"])
api_router.include_router(pets.router, prefix="/pets", tags=["宠物"])
api_router.include_router(posts.router, prefix="/posts", tags=["动态"])
api_router.include_router(gifts.router, prefix="/gifts", tags=["礼物"])
api_router.include_router(social.router, prefix="/social", tags=["社交"])
api_router.include_router(upload.router, prefix="/upload", tags=["上传"])
api_router.include_router(admin.router, prefix="/admin", tags=["管理员"])
api_router.include_router(ops.router, prefix="/ops", tags=["运维"])
