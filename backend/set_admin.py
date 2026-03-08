"""
将指定用户设置为管理员
用法: python set_admin.py <username>
"""
import sys
from app.core.database import SessionLocal
from app.models.user import User, UserRole

def set_user_as_admin(username: str):
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.username == username).first()
        if not user:
            print(f"❌ 用户 '{username}' 不存在")
            return False
        
        user.role = UserRole.ADMIN
        db.commit()
        print(f"✅ 用户 '{username}' 已被设置为管理员")
        print(f"   用户ID: {user.id}")
        print(f"   邮箱: {user.email}")
        print(f"   角色: {user.role.value}")
        return True
    except Exception as e:
        print(f"❌ 设置失败: {e}")
        return False
    finally:
        db.close()

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("用法: python set_admin.py <username>")
        print("示例: python set_admin.py testuser")
        sys.exit(1)
    
    username = sys.argv[1]
    set_user_as_admin(username)
