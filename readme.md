# 智慧康养平台

一个功能完整的社区智慧康养平台，包含微信小程序前端和 Node.js 后端服务，集成 AI 智能健康助手。

## 项目概述

本项目面向个人开发者，提供一个功能完整但复杂度适中的社区智慧康养平台实现方案。在保留核心医养结合功能的基础上，重点融入 AI 智能模块，提升平台的智能化水平。

## 技术架构

### 前端
- **微信小程序**：采用原生小程序开发，使用 WXML、WXSS、JavaScript
- **适老化设计**：大字体模式、简化操作流程

### 后端
- **Node.js + Express**：轻量级后端框架
- **数据库**：
  - **MySQL**：存储用户信息、健康档案、服务订单等核心数据
  - **Redis**：缓存高频数据、会话管理
- **AI 模块**：集成大语言模型 API（通义千问），提供智能问答、健康建议等功能

## 核心功能模块

### 1. 用户管理模块
- 多角色用户系统（老人、家属、服务人员、管理员）
- 微信登录
- 个人中心管理

### 2. 健康档案模块
- 电子健康档案管理
- 基础信息录入（病史、过敏史、用药情况）
- 健康数据可视化

### 3. AI 智能健康助手模块
- 智能健康问答
- 症状初步分析
- 用药提醒与指导
- 健康知识科普

### 4. 健康监测数据模块
- 血压、血糖、血氧等数据录入
- 数据趋势分析
- 异常值预警

### 5. 服务预约模块
- 医疗服务预约（远程问诊、上门护理）
- 生活服务预约（助餐、助浴、陪护）
- 订单状态跟踪

### 6. 消息通知模块
- 用药提醒
- 服务预约提醒
- 健康预警通知

## 快速开始

### 环境要求
- Node.js >= 16
- MySQL >= 8.0
- Redis >= 6.0

### 后端部署

1. 进入后端目录
```bash
cd backend
```

2. 安装依赖
```bash
npm install
```

3. 配置环境变量
复制 `.env.example` 为 `.env` 并修改配置：
```bash
cp .env.example .env
# 编辑 .env 文件，填入数据库等配置
```

4. 初始化数据库
```bash
# 使用 database/init.sql 创建数据库和表
mysql -u root -p < database/init.sql
```

5. 启动服务
```bash
npm start
# 或开发模式
npm run dev
```

后端服务将在 http://localhost:3000 启动

### 前端部署

1. 打开微信开发者工具
2. 导入项目，选择 `frontend` 目录
3. 修改 `app.js` 中的 `baseURL` 为您的后端地址
4. 点击编译运行

## 项目结构

```
health-platform/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── config/         # 配置文件
│   │   ├── middleware/     # 中间件
│   │   ├── routes/         # 路由
│   │   ├── services/       # 业务逻辑
│   │   ├── utils/          # 工具类
│   │   └── app.js          # 应用入口
│   ├── database/           # 数据库脚本
│   ├── package.json
│   └── .env.example
└── frontend/               # 微信小程序
    ├── pages/              # 页面
    ├── assets/             # 静态资源
    ├── app.js
    ├── app.json
    └── sitemap.json
```

## API 接口文档

### 认证接口
- `POST /api/auth/wechat-login` - 微信登录
- `POST /api/auth/login` - 账号密码登录

### 用户接口
- `GET /api/user/info` - 获取用户信息
- `PUT /api/user/profile` - 更新用户信息

### 健康接口
- `GET /api/health/archive` - 获取健康档案
- `PUT /api/health/archive` - 更新健康档案
- `POST /api/health/record` - 添加健康记录
- `GET /api/health/records` - 获取健康记录列表
- `GET /api/health/diseases` - 获取慢性病列表
- `POST /api/health/disease` - 添加慢性病
- `DELETE /api/health/disease/:id` - 删除慢性病

### AI 接口
- `POST /api/ai/chat` - AI 对话
- `GET /api/ai/history` - 获取对话历史
- `POST /api/ai/advice` - 获取健康建议

### 服务接口
- `GET /api/service/list` - 获取服务列表
- `GET /api/service/:id` - 获取服务详情
- `POST /api/service/order` - 创建订单
- `GET /api/service/orders/list` - 获取订单列表
- `GET /api/service/orders/:id` - 获取订单详情
- `PUT /api/service/orders/:id/cancel` - 取消订单

## 配置说明

### .env 配置项

```env
# 服务器配置
PORT=3000
NODE_ENV=development

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=health_platform
DB_USER=root
DB_PASSWORD=your_password

# Redis配置
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT配置
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

# 微信小程序配置
WECHAT_APPID=your_wechat_appid
WECHAT_SECRET=your_wechat_secret

# AI配置
AI_API_KEY=your_ai_api_key
AI_BASE_URL=https://dashscope.aliyuncs.com
AI_MODEL=qwen-turbo
```

## 注意事项

1. **AI 边界**：AI 提供的是健康建议，不能替代专业医疗诊断
2. **数据安全**：医疗健康数据敏感，需严格遵守相关法规
3. **适老化设计**：界面简洁，字体大，操作简单
4. **生产环境**：上线前请修改 JWT_SECRET 等敏感配置

## 扩展功能

- 后续可接入更多 IoT 设备
- 可增加视频问诊功能
- 可扩展至更多社区服务

## 许可证

MIT License
