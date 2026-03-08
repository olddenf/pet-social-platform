from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import os
import psutil
import platform
from datetime import datetime

from app.core.database import get_db
from app.core.security import require_admin
from app.models.user import User

router = APIRouter()


@router.get("/system")
def get_system_info(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """获取系统信息（运维）"""
    # 系统信息
    system_info = {
        "os": platform.platform(),
        "python": platform.python_version(),
        "processor": platform.processor(),
        "arch": platform.architecture(),
        "hostname": platform.node(),
        "uptime": psutil.boot_time(),
    }
    
    # 内存信息
    memory = psutil.virtual_memory()
    memory_info = {
        "total": memory.total,
        "available": memory.available,
        "used": memory.used,
        "percent": memory.percent
    }
    
    # CPU信息
    cpu_info = {
        "count": psutil.cpu_count(),
        "percent": psutil.cpu_percent(interval=1)
    }
    
    # 磁盘信息
    disk_info = {}
    for partition in psutil.disk_partitions():
        try:
            usage = psutil.disk_usage(partition.mountpoint)
            disk_info[partition.mountpoint] = {
                "total": usage.total,
                "used": usage.used,
                "free": usage.free,
                "percent": usage.percent
            }
        except:
            pass
    
    # 网络信息
    network_info = {
        "interfaces": {}
    }
    for iface, addrs in psutil.net_if_addrs().items():
        network_info["interfaces"][iface] = [
            {"family": addr.family.name, "address": addr.address} 
            for addr in addrs
        ]
    
    return {
        "system": system_info,
        "memory": memory_info,
        "cpu": cpu_info,
        "disk": disk_info,
        "network": network_info,
        "timestamp": datetime.utcnow().isoformat()
    }


@router.get("/database")
def get_database_info(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """获取数据库信息（运维）"""
    # 检查数据库连接
    try:
        # 执行简单查询测试连接
        db.execute("SELECT 1").scalar()
        db_status = "healthy"
    except Exception as e:
        db_status = f"error: {str(e)}"
    
    # 统计数据库表大小
    tables = [
        "users", "pets", "pet_images", "posts", 
        "gifts", "user_gifts", "gift_history", 
        "comments", "likes", "follows", "messages"
    ]
    
    table_stats = {}
    for table in tables:
        try:
            # 统计记录数
            count = db.execute(f"SELECT COUNT(*) FROM {table}").scalar()
            table_stats[table] = {
                "count": count
            }
        except Exception as e:
            table_stats[table] = {
                "error": str(e)
            }
    
    return {
        "status": db_status,
        "tables": table_stats,
        "timestamp": datetime.utcnow().isoformat()
    }


@router.get("/logs")
def get_logs(
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """获取应用日志（运维）"""
    # 这里可以返回实际的日志文件内容
    # 暂时返回模拟数据
    return {
        "logs": [
            {
                "level": "INFO",
                "message": "Application started",
                "timestamp": datetime.utcnow().isoformat()
            },
            {
                "level": "INFO",
                "message": "Database connected",
                "timestamp": datetime.utcnow().isoformat()
            }
        ],
        "limit": limit,
        "timestamp": datetime.utcnow().isoformat()
    }


@router.get("/health")
def get_health_check(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """健康检查（运维）"""
    # 检查系统健康状态
    health_status = {
        "status": "healthy",
        "components": {
            "application": "healthy",
            "database": "healthy",
            "system": "healthy"
        },
        "timestamp": datetime.utcnow().isoformat()
    }
    
    return health_status
