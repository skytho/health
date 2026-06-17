# 智慧康养平台 - 快速启动指南

## 项目概述

这是一个功能完整的社区智慧康养平台，包含：

- **后端**：Node.js + Express + MySQL + Redis
- **前端**：微信小程序（原生开发）
- **AI功能**：集成大语言模型API，提供智能健康助手

## 系统要求

- Node.js >= 16
- MySQL >= 8.0
- Redis >= 6.0
- 微信开发者工具

## 快速开始

### 1. 数据库配置

创建数据库并导入表结构：

```bash
mysql -u root -p
```

然后执行：

```sql
source e:/health/health-platform/backend/database/init.sql;
```

或使用命令行：

```bash
mysql -u root -p < database/init.sql
```

### 2. 后端配置

进入后端目录：

```bash
cd backend
```

复制配置文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入您的数据库和微信配置：

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=health_platform
DB_USER=root
DB_PASSWORD=your_password

# 微信小程序配置（可选，开发环境可不填）
WECHAT_APPID=your_wechat_appid
WECHAT_SECRET=your_wechat_secret

# AI配置（可选）
AI_API_KEY=your_ai_api_key
```

安装依赖：

```bash
npm install
```

启动后端服务：

```bash
npm start
```

后端服务将在 http://localhost:3000 启动

### 3. 前端配置

打开微信开发者工具，导入项目，选择 `frontend` 目录。

确保在微信开发者工具中：
1. 点击「详情」→「本地设置」
2. 勾选「不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书」

### 4. 测试项目

1. 在微信开发者工具中点击编译
2. 点击「微信登录」按钮（开发环境支持模拟登录）
3. 体验各项功能

## 项目结构

```
health-platform/
├── backend/              # 后端服务
│   ├── src/
│   │   ├── config/      # 数据库、Redis配置
│   │   ├── middleware/  # 中间件（认证等）
│   │   ├── routes/      # API路由
│   │   ├── services/    # 业务逻辑
│   │   ├── utils/       # 工具类
│   │   └── app.js       # 应用入口
│   ├── database/        # 数据库脚本
│   ├── package.json
│   └── .env.example
├── frontend/            # 微信小程序
│   ├── pages/          # 页面
│   ├── app.js
│   ├── app.json
│   └── sitemap.json
├── README.md
├── QUICKSTART.md
└── .gitignore
```

## 主要功能

- ✅ 用户管理（微信登录）
- ✅ 健康档案管理
- ✅ 健康监测数据录入
- ✅ AI智能健康助手
- ✅ 服务预约和订单管理
- ✅ 适老化设计

## API文档

### 认证接口
- `POST /api/auth/wechat-login` - 微信登录

### 用户接口
- `GET /api/user/info` - 获取用户信息
- `PUT /api/user/profile` - 更新用户信息

### 健康接口
- `GET /api/health/archive` - 获取健康档案
- `PUT /api/health/archive` - 更新健康档案
- `POST /api/health/record` - 添加健康记录
- `GET /api/health/records` - 获取健康记录
- `GET /api/health/diseases` - 获取慢性病列表

### AI接口
- `POST /api/ai/chat` - AI对话

### 服务接口
- `GET /api/service/list` - 获取服务列表
- `GET /api/service/:id` - 获取服务详情
- `POST /api/service/order` - 创建订单

## 注意事项

1. **开发环境**：微信 code 以 `dev_` 或 `test_` 开头时，会使用模拟登录
2. **AI功能**：没有配置 AI_API_KEY 时，使用内置知识库回复
3. **生产环境**：上线前请修改 JWT_SECRET 等敏感配置
4. **数据安全**：医疗健康数据敏感，请遵守相关法规

## 下一步

- 配置真实的微信小程序 AppID 和 Secret
- 申请 AI API 密钥（如通义千问）
- 部署到云服务器
- 配置 HTTPS 和合法域名

## 技术支持

如有问题，请查看 README.md 获取更多详细信息。
