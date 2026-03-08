from app.core.database import engine, Base
from app.models import user, pet, post, gift, social
from app.models.gift import Gift, GiftType
from sqlalchemy.orm import Session
from app.core.database import SessionLocal

def init_database():
    # 创建所有表
    Base.metadata.create_all(bind=engine)
    print("数据库表创建成功")
    
    # 初始化礼物数据
    db = SessionLocal()
    try:
        # 检查是否已有礼物数据
        if db.query(Gift).count() == 0:
            gifts = [
                # 普通礼物
                Gift(name="小鱼干", description="猫咪最爱的零食", icon="🐟", price=10, type=GiftType.COMMON),
                Gift(name="肉骨头", description="狗狗的最爱", icon="🦴", price=10, type=GiftType.COMMON),
                Gift(name="毛线球", description="猫咪的玩具", icon="🧶", price=15, type=GiftType.COMMON),
                Gift(name="飞盘", description="狗狗喜欢的玩具", icon="🥏", price=15, type=GiftType.COMMON),
                Gift(name="铃铛", description="清脆的铃铛", icon="🔔", price=20, type=GiftType.COMMON),
                
                # 稀有礼物
                Gift(name="皇冠", description="尊贵的象征", icon="👑", price=50, type=GiftType.RARE),
                Gift(name="钻石", description="闪耀的钻石", icon="💎", price=80, type=GiftType.RARE),
                Gift(name="玫瑰", description="美丽的玫瑰花", icon="🌹", price=60, type=GiftType.RARE),
                Gift(name="礼盒", description="精美的礼物盒", icon="🎁", price=70, type=GiftType.RARE),
                
                # 传说礼物
                Gift(name="奖杯", description="荣誉的象征", icon="🏆", price=200, type=GiftType.LEGENDARY),
                Gift(name="火箭", description="冲上云霄", icon="🚀", price=300, type=GiftType.LEGENDARY),
                Gift(name="彩虹", description="美好的祝福", icon="🌈", price=250, type=GiftType.LEGENDARY),
                
                # 特殊礼物
                Gift(name="爱心", description="满满的爱意", icon="❤️", price=100, type=GiftType.SPECIAL),
                Gift(name="星星", description="闪亮的星星", icon="⭐", price=120, type=GiftType.SPECIAL),
            ]
            
            for gift in gifts:
                db.add(gift)
            
            db.commit()
            print("礼物数据初始化成功")
        else:
            print("礼物数据已存在，跳过初始化")
    finally:
        db.close()

if __name__ == "__main__":
    init_database()
