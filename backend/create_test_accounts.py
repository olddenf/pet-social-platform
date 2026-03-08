"""
创建测试账号
创建不同角色的测试账号，用于测试系统功能
"""
from app.core.database import SessionLocal
from app.models.user import User, UserRole
from app.core.security import get_password_hash

def create_test_user(username: str, email: str, nickname: str, role: UserRole, coins: int = 100):
    """创建测试用户"""
    db = SessionLocal()
    try:
        # 检查用户是否已存在
        existing_user = db.query(User).filter(User.username == username).first()
        if existing_user:
            print(f"⚠️  用户 '{username}' 已存在，跳过")
            return False
        
        # 创建新用户
        user = User(
            username=username,
            email=email,
            password=get_password_hash('123456'),  # 测试密码
            nickname=nickname,
            role=role,
            coins=coins
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        
        print(f"✅ 测试账号创建成功:")
        print(f"   用户名: {user.username}")
        print(f"   邮箱: {user.email}")
        print(f"   昵称: {user.nickname}")
        print(f"   角色: {user.role.value}")
        print(f"   金币: {user.coins}")
        print(f"   密码: 123456")
        print()
        return True
    except Exception as e:
        print(f"❌ 创建用户 '{username}' 失败: {e}")
        return False
    finally:
        db.close()

def main():
    """创建所有测试账号"""
    print("开始创建测试账号...\n")
    
    # 创建管理员账号
    create_test_user('admin', 'admin@example.com', '管理员', UserRole.ADMIN, 9999)
    
    # 创建版主账号
    create_test_user('moderator', 'moderator@example.com', '版主', UserRole.MODERATOR, 1000)
    
    # 创建VIP账号
    create_test_user('vipuser', 'vip@example.com', 'VIP用户', UserRole.VIP, 500)
    
    # 创建普通用户账号
    create_test_user('user1', 'user1@example.com', '测试用户1', UserRole.USER)
    create_test_user('user2', 'user2@example.com', '测试用户2', UserRole.USER)
    create_test_user('user3', 'user3@example.com', '测试用户3', UserRole.USER)
    
    print("测试账号创建完成！")
    print("所有账号的密码都是: 123456")

if __name__ == "__main__":
    main()
