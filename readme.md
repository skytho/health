#

一个功能完整的社区健康服务平台，提供健康管理、AI 智能助手、服务预约等一站式解决方案。包含微信小程序前端和 Node.js 后端服务，采用适老化设计，致力于为老年人提供便捷、贴心的健康养老数字化工具。

---

## 目录

- [功能概览](#功能概览)
- [技术栈](#技术栈)
- [项目结构](#项目结构)
- [快速开始](#快速开始)
- [API 文档](#api-文档)
- [环境配置](#环境配置)
- [数据库设计](#数据库设计)
- [部署指南](#部署指南)
- [常见问题](#常见问题)
- [路线图](#路线图)

---

## 功能概览

### 🏠 首页
- 服务快捷入口：健康管理、AI 助手、用药提醒、服务预约、周边医疗
- 健康资讯文章推荐
- 适老化大字体设计，支持多档字号切换

### 👤 用户系统
- 微信一键登录，自动获取头像昵称
- 开发环境支持模拟登录（code 以 `dev_` 或 `test_` 开头）
- 多角色支持：老人、家属、服务人员、管理员
- 个人资料管理、系统设置、字体大小调节

### ❤️ 健康管理
- **健康档案**：电子健康档案，记录病史、过敏史、用药情况、家族病史、生活习惯
- **健康监测**：血压（收缩压/舒张压）、血糖、心率、血氧、身高体重、BMI 等数据录入与列表查看
- **慢性病管理**：慢性病记录与追踪
- **体检记录**：体检报告录入、查看、详情
- **健康目标**：设定并追踪个人健康目标（体重、血压、运动等）
- **健康分析**：基于监测数据的健康趋势分析、异常指标预警

### 🤖 AI 智能健康助手
- 智能健康问答，支持多轮对话
- 症状初步分析与建议
- 健康知识科普
- 对话历史记录
- 未配置 AI Key 时自动降级为内置知识库，保障基础可用

### 📅 服务预约
- **医疗服务**：远程问诊、上门护理、健康体检
- **生活服务**：助餐、助浴、陪护、家政
- 订单创建、状态追踪（待支付/待服务/服务中/已完成/已取消）
- 服务评价与反馈

### 💊 用药管理
- 药品添加、编辑、删除
- 用药提醒时间设置
- 用药统计分析

### 📰 健康资讯
- 健康科普文章浏览
- 文章分类（疾病预防、季节养生、营养健康、运动健身）
- 文章搜索
- 文章详情阅读

### 🗺️ 周边医疗
- 全屏沉浸式地图
- 医院、诊所、疗养院分类筛选
- 城市切换（支持热门城市快速选择 + 手动搜索）
- 地点详情查看：地址、距离、电话
- 一键导航、一键拨号
- 未配置地图 Key 时自动使用模拟数据

### 📢 消息通知
- 用药提醒推送
- 服务预约提醒
- 健康预警通知

### 🆘 紧急救助
- 紧急联系人管理
- 一键拨打紧急联系人
- 一键拨打 120

### 📱 其他
- 支付功能（微信支付）
- 客服联系（在线客服 / 电话 / 微信）
- 订单评价

---

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | 微信小程序原生开发 | WXML + WXSS + JavaScript |
| 后端 | Node.js + Express 4.x | RESTful API 服务 |
| 数据库 | MySQL 8.0+ | 用户、健康档案、订单等核心数据 |
| 缓存 | Redis 6.0+ | 会话管理、高频数据缓存 |
| AI | GLM-4-Flash | 智能问答、健康建议，OpenAI 兼容接口 |
| 地图 | 腾讯地图 API | 地点搜索、地理编码 |
| 认证 | JWT + 微信登录 | 无状态认证 |
| 支付 | 微信支付 | 小程序支付 |

---

## 项目结构

```
/
├── backend/                                  # Node.js 后端
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js                   # MySQL 连接池配置
│   │   ├── middleware/
│   │   │   └── auth.js                       # JWT 认证中间件
│   │   ├── routes/
│   │   │   ├── auth.js                       # 认证路由（微信登录/账号登录）
│   │   │   ├── user.js                       # 用户路由（信息/设置）
│   │   │   ├── health.js                     # 健康路由（档案/监测/慢性病/目标/体检）
│   │   │   ├── ai.js                         # AI 路由（对话/历史/建议）
│   │   │   ├── service.js                    # 服务路由（列表/详情/订单）
│   │   │   ├── medication.js                 # 用药路由（计划/提醒）
│   │   │   └── article.js                    # 文章路由（列表/详情）
│   │   ├── services/
│   │   │   ├── userService.js                # 用户业务（含微信 openid 获取）
│   │   │   ├── healthService.js              # 健康业务逻辑
│   │   │   ├── aiService.js                  # AI 对话服务
│   │   │   ├── serviceService.js             # 服务预约业务
│   │   │   ├── medicationService.js          # 用药管理业务
│   │   │   └── articleService.js             # 文章管理业务
│   │   ├── utils/
│   │   │   ├── jwt.js                        # JWT 签发与验证
│   │   │   ├── response.js                   # 统一响应格式
│   │   │   └── logger.js                     # 请求日志
│   │   ├── scripts/
│   │   │   └── init-db.js                    # 数据库初始化脚本
│   │   └── app.js                            # Express 应用入口
│   ├── database/
│   │   ├── init.sql                          # 建库建表（核心表结构）
│   │   ├── migrate_payment.sql               # 支付功能迁移
│   │   ├── migrate_articles.sql              # 文章功能迁移
│   │   ├── migrate_health_features.sql       # 健康功能扩展（体检/目标）
│   │   └── migrate_health_sample_data.sql    # 示例数据
│   ├── package.json
│   ├── .env.example                          # 环境变量模板
│   └── .env.production                       # 生产环境配置参考
│
├── frontend/                                 # 微信小程序
│   ├── pages/
│   │   ├── index/                            # 首页
│   │   ├── login/                            # 登录页
│   │   ├── health/                           # 健康中心
│   │   ├── health-record/                    # 添加健康记录
│   │   ├── health-record-detail/             # 健康记录详情
│   │   ├── health-archive-edit/              # 编辑健康档案
│   │   ├── health-analysis/                  # 健康数据分析
│   │   ├── health-goals/                     # 健康目标列表
│   │   ├── health-goal-edit/                 # 添加/编辑目标
│   │   ├── health-goal-detail/               # 目标详情
│   │   ├── chronic-diseases/                 # 慢性病管理
│   │   ├── checkup-records/                  # 体检记录列表
│   │   ├── checkup-edit/                     # 添加体检记录
│   │   ├── checkup-detail/                   # 体检记录详情
│   │   ├── ai-assistant/                     # AI 健康助手
│   │   ├── service/                          # 服务列表
│   │   ├── service-detail/                   # 服务详情
│   │   ├── booking/                          # 创建预约订单
│   │   ├── orders/                           # 我的订单
│   │   ├── order-detail/                     # 订单详情
│   │   ├── order-feedback/                   # 订单评价
│   │   ├── medication/                       # 用药列表
│   │   ├── medication-edit/                  # 编辑用药
│   │   ├── medication-stats/                 # 用药统计
│   │   ├── articles/                         # 健康资讯列表
│   │   ├── article-detail/                   # 文章详情
│   │   ├── search/                           # 文章搜索
│   │   ├── map/                              # 周边医疗地图
│   │   ├── emergency-contacts/               # 紧急联系人
│   │   ├── mine/                             # 个人中心
│   │   ├── profile/                          # 个人资料编辑
│   │   ├── settings/                         # 设置
│   │   └── payment/                          # 支付页
│   ├── assets/icons/                         # 图标资源
│   ├── image/                                # 图片资源
│   ├── app.js                                # 小程序入口（请求封装、全局数据）
│   ├── app.json                              # 小程序配置（路由、tabBar、窗口）
│   ├── app.wxss                              # 全局样式
│   ├── project.config.json                   # 项目配置
│   └── sitemap.json                          # 站点地图
│
├── README.md
├── QUICKSTART.md                             # 快速启动指南
├── DEPLOYMENT.md                             # 云托管部署指南
└── .gitignore
```

---

## 快速开始

详见 [QUICKSTART.md](./QUICKSTART.md)。

### 环境要求

| 工具 | 版本 |
|------|------|
| Node.js | ≥ 16 |
| MySQL | ≥ 8.0 |
| Redis | ≥ 6.0 |
| 微信开发者工具 | 最新版 |

### 一键启动

```bash
# 1. 初始化数据库
mysql -u root -p < backend/database/init.sql

# 2. 启动后端
cd backend
cp .env.example .env    # 编辑数据库连接等配置
npm install
npm start               # → http://localhost:3000

# 3. 启动前端
# 打开微信开发者工具 → 导入 frontend 目录 → 编译运行
```

> 💡 开发环境下无需配置微信 AppID 和 AI Key，系统自动使用模拟登录和内置知识库。

---

## API 文档

> 统一响应格式：`{ code: number, success: boolean, message: string, data: any }`

### 认证 (`/api/auth`)

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/wechat-login` | 微信登录 |
| POST | `/api/auth/login` | 账号密码登录 |

### 用户 (`/api/user`)

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/user/info` | 获取用户信息 |
| PUT | `/api/user/profile` | 更新用户信息 |

### 健康 (`/api/health`)

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health/archive` | 获取健康档案 |
| PUT | `/api/health/archive` | 更新健康档案 |
| POST | `/api/health/record` | 添加健康记录 |
| GET | `/api/health/records` | 获取健康记录列表 |
| GET | `/api/health/records/:id` | 获取健康记录详情 |
| GET | `/api/health/diseases` | 获取慢性病列表 |
| POST | `/api/health/disease` | 添加慢性病 |
| DELETE | `/api/health/disease/:id` | 删除慢性病 |
| GET | `/api/health/goals` | 获取健康目标列表 |
| POST | `/api/health/goal` | 添加健康目标 |
| PUT | `/api/health/goal/:id` | 更新健康目标 |
| DELETE | `/api/health/goal/:id` | 删除健康目标 |
| GET | `/api/health/checkups` | 获取体检记录列表 |
| POST | `/api/health/checkup` | 添加体检记录 |
| GET | `/api/health/checkups/:id` | 获取体检记录详情 |

### AI 助手 (`/api/ai`)

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/ai/chat` | AI 对话 |
| GET | `/api/ai/history` | 获取对话历史 |
| POST | `/api/ai/advice` | 获取健康建议 |

### 服务预约 (`/api/service`)

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/service/list` | 获取服务列表 |
| GET | `/api/service/:id` | 获取服务详情 |
| POST | `/api/service/order` | 创建订单 |
| GET | `/api/service/orders/list` | 获取订单列表 |
| GET | `/api/service/orders/:id` | 获取订单详情 |
| PUT | `/api/service/orders/:id/cancel` | 取消订单 |

### 用药管理 (`/api/medication`)

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/medication/list` | 获取用药列表 |
| POST | `/api/medication` | 添加用药计划 |
| PUT | `/api/medication/:id` | 更新用药计划 |
| DELETE | `/api/medication/:id` | 删除用药计划 |

### 健康资讯 (`/api/article`)

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/article/list` | 获取文章列表（支持分类筛选） |
| GET | `/api/article/:id` | 获取文章详情 |

### 系统

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/` | 服务状态 |
| GET | `/healthz` | 健康检查 |
| GET | `/api/health-check` | 运行状态检查 |

---

## 环境配置

在 `backend/.env` 中配置：

```env
# ---- 服务器 ----
PORT=3000
NODE_ENV=development

# ---- MySQL ----
DB_HOST=localhost
DB_PORT=3306
DB_NAME=
DB_USER=root
DB_PASSWORD=your_password

# ---- Redis ----
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# ---- JWT ----
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

# ---- 微信小程序 ----
WECHAT_APPID=your_appid
WECHAT_SECRET=your_secret

# ---- AI 模型 ----
AI_API_KEY=your_api_key
AI_BASE_URL=https://open.bigmodel.cn/api/paas/v4
AI_MODEL=glm-4-flash
```

> 💡 开发环境：微信配置和 AI 配置均为可选。未配置微信密钥时使用模拟登录，未配置 AI Key 时降级为内置知识库。

### AI 模型切换

AI 接口兼容 OpenAI 格式，如需切换模型只需改两行：

```env
AI_BASE_URL=https://api.siliconflow.cn/v1
AI_MODEL=Qwen/Qwen2.5-7B-Instruct
```

---

## 数据库设计

### 数据表

| 表名 | 说明 |
|------|------|
| `users` | 用户表（openid / 昵称 / 角色 / 状态） |
| `family_bindings` | 亲情绑定（老人 ↔ 家属） |
| `health_archives` | 健康档案（病史 / 过敏史 / 用药 / 生活习惯） |
| `health_records` | 健康监测数据（血压 / 血糖 / 心率 / 血氧 / 体温 / BMI） |
| `health_goals` | 健康目标（目标类型 / 目标值 / 进度） |
| `chronic_diseases` | 慢性病记录 |
| `checkup_records` | 体检记录 |
| `medications` | 用药计划 |
| `notifications` | 通知消息 |
| `services` | 服务项目 |
| `service_orders` | 服务订单 |
| `articles` | 健康资讯文章 |
| `ai_conversations` | AI 对话历史 |
| `knowledge_base` | 内置知识库 |

### 初始化

```bash
mysql -u root -p < backend/database/init.sql
```

可选迁移脚本按需执行：

```bash
mysql -u root -p < backend/database/migrate_health_features.sql
mysql -u root -p < backend/database/migrate_health_sample_data.sql
```

---

## 部署指南

详细的云托管部署指南请参考 [DEPLOYMENT.md](./DEPLOYMENT.md)。

部署关键步骤：
1. 配置 `.env` 环境变量
2. 初始化云数据库并导入表结构
3. 部署后端到云托管（微信云开发 / 任意云服务器）
4. 修改前端 `app.js` 中的 `apiBaseUrl` 指向线上地址
5. 小程序后台配置合法域名

---

## 常见问题

### AI 助手没有智能回复？

检查 `AI_API_KEY` 是否正确配置。未配置时系统自动使用内置知识库提供基础回复。

### 微信登录失败？

开发环境下 code 以 `dev_` 或 `test_` 开头即可触发模拟登录。生产环境需确保 `WECHAT_APPID` 和 `WECHAT_SECRET` 正确，且在小程序后台配置了合法域名。

### 数据库连接失败？

确认 MySQL 服务已启动，`.env` 中连接信息正确。

### 地图功能正常但无法定位？

当前版本暂未开启定位权限，地图默认显示北京。可输入城市名手动切换位置。如需真机定位，需在微信公众平台申请 `getFuzzyLocation` 权限。

### 图片/图标不显示？

微信小程序对资源有大小限制，确保图片资源在合理范围内。

---

## 注意事项

1. **AI 免责**：AI 助手提供的健康建议仅供参考，**不能替代专业医疗诊断**。如有身体不适请及时就医。
2. **数据安全**：医疗健康数据属于敏感信息，部署上线时请严格遵守相关法律法规。
3. **生产环境**：上线前务必修改 `JWT_SECRET`、数据库密码等默认配置，启用 HTTPS。
4. **适老化设计**：界面采用大字体、高对比度、简化操作流程，不要随意调整字号和间距。

---

## 路线图

- [ ] 接入 IoT 设备数据（智能手环、血压计等）
- [ ] 视频问诊功能
- [ ] 社区社交（活动发布、邻里互助）
- [ ] 多语言支持
- [ ] 管理后台 Web 端
- [ ] 数据大屏与报表
