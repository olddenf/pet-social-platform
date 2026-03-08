# 前端启动指南

## 前提条件

要运行前端项目，您需要安装以下软件：

1. **Node.js** (v16.0.0 或更高版本)
2. **npm** (Node.js 自带)

## 安装 Node.js

### Windows 系统
1. 访问 [Node.js 官网](https://nodejs.org/zh-cn/)
2. 下载 LTS 版本的安装包
3. 运行安装程序，按照提示完成安装
4. 安装完成后，打开命令提示符验证：
   ```bash
   node -v
   npm -v
   ```

### macOS 系统
1. 访问 [Node.js 官网](https://nodejs.org/zh-cn/)
2. 下载 LTS 版本的安装包
3. 运行安装程序，按照提示完成安装
4. 安装完成后，打开终端验证：
   ```bash
   node -v
   npm -v
   ```

### Linux 系统
```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs

# 验证安装
node -v
npm -v
```

## 启动前端项目

1. **安装依赖**
   ```bash
   cd frontend
   npm install
   ```

2. **启动开发服务器**
   ```bash
   npm run dev
   ```

3. **访问前端**
   打开浏览器，访问：http://localhost:5173

## 构建生产版本

```bash
npm run build
```

构建后的文件会在 `dist` 目录中，可以部署到任何静态文件服务器。

## 注意事项

- 确保后端服务正在运行（http://localhost:3001）
- 前端会自动连接到后端 API
- 如果需要修改 API 地址，请编辑 `src/lib/api.ts` 文件
