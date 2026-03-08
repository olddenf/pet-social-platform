# 萌宠社交平台 🐾

一个功能完整的宠物社交平台，支持宠物展示、图片上传、虚拟礼物赠送、社交互动等功能。

## 功能特性

### 用户系统
- 用户注册/登录（JWT认证）
- 个人资料管理（头像、昵称、简介）
- 用户角色系统（普通用户、VIP、版主、管理员）
- 等级和经验系统

### 宠物管理
- 添加/编辑/删除宠物
- 支持多种宠物类型（狗狗、猫咪、鸟类、鱼类等）
- 宠物图片上传（最多5张）
- 宠物信息公开/私密设置

### 礼物系统
- 虚拟礼物商店
- 礼物分类（普通、稀有、传说、特殊）
- 礼物购买（使用虚拟货币）
- 礼物赠送（可以给宠物或用户送礼）
- 礼物库存管理

### 社交功能
- 关注/取消关注用户
- 动态发布（支持图片）
- 点赞/取消点赞
- 评论和回复
- 私信聊天
- 通知系统

### 其他功能
- 宠物搜索
- 用户搜索
- 动态Feed流
- 响应式设计

## 技术栈

### 后端
- Python 3.13+
- FastAPI
- SQLAlchemy
- SQLite
- JWT认证
- 文件上传

### 前端
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Zustand（状态管理）
- React Query（数据获取）
- React Router（路由）

## 项目结构

```
pet_program/
├── backend/                 # 后端项目
│   ├── app/
│   │   ├── api/            # API路由
│   │   ├── core/           # 核心配置
│   │   ├── models/         # 数据库模型
│   │   └── schemas/        # 数据验证模式
│   ├── requirements.txt    # Python依赖
│   └── run.py              # 启动脚本
├── frontend/               # 前端项目
│   ├── src/
│   │   ├── components/     # 组件
│   │   ├── pages/          # 页面
│   │   ├── store/          # 状态管理
│   │   └── lib/            # 工具函数
│   └── package.json        # Node依赖
└── README.md
```

## 快速开始

### 1. 安装后端依赖

```bash
cd backend
pip install -r requirements.txt
```

### 2. 初始化数据库

```bash
python init_db.py
```

### 3. 启动后端服务

```bash
python run.py
```

后端服务将在 http://localhost:3001 运行

### 4. 安装前端依赖

```bash
cd frontend
npm install
```

### 5. 启动前端开发服务器

```bash
npm run dev
```

前端将在 http://localhost:5173 运行

## API文档

启动后端服务后，访问 http://localhost:3001/docs 查看Swagger API文档

## 默认账号

系统初始化时会自动创建一些默认礼物数据。您可以注册新账号开始使用。

## 开发说明

### 后端开发
- 数据库模型定义在 `app/models/` 目录
- API路由定义在 `app/api/v1/endpoints/` 目录
- 配置文件在 `app/core/config.py`

### 前端开发
- 页面组件在 `src/pages/` 目录
- 可复用组件在 `src/components/` 目录
- 状态管理在 `src/store/` 目录
- API请求在 `src/lib/api.ts`

## 截图

（此处可以添加应用截图）

## 许可证

MIT License
