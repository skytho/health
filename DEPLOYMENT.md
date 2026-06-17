# 云托管部署指南

## 📋 前置准备

在开始部署前，请确保您已经：

1. ✅ 开通了微信云开发（CloudBase）
2. ✅ 创建了云托管环境（环境ID：`prod-5g3fzwbg1c0d9bfd`）
3. ✅ 拥有云数据库（MySQL）的连接信息
4. ✅ 安装了微信开发者工具

---

## 🔧 第一步：配置环境变量

### 1.1 准备 `.env` 文件

在 `backend/` 目录下，复制 `.env.example` 并重命名为 `.env`，然后填写真实配置：

```env
# 服务器配置
PORT=3000
NODE_ENV=production

# 数据库配置（云数据库）
DB_HOST=你的云数据库地址
DB_PORT=3306
DB_NAME=health_platform
DB_USER=root
DB_PASSWORD=你的云数据库密码

# JWT配置
JWT_SECRET=YOUR_JWT_SECRET
JWT_EXPIRES_IN=7d

# 微信小程序配置
WECHAT_APPID=YOUR_APPID
WECHAT_SECRET=你的微信小程序密钥

# AI配置 (可选，没有可以留空)
AI_API_KEY=
AI_BASE_URL=https://open.bigmodel.cn
AI_MODEL=glm-4-flash
```

### 1.2 获取云数据库信息

1. 登录 [微信云开发控制台](https://console.cloud.tencent.com/tcb)
2. 选择您的环境
3. 进入「数据库」→「云数据库」
4. 查看数据库连接信息（host、port、username、password）

---

## 📊 第二步：初始化数据库

### 2.1 导入数据库表结构

使用数据库管理工具（如 Navicat、DBeaver 或 phpMyAdmin）连接到云数据库，按顺序执行以下 SQL 文件：

1. `backend/database/init.sql` - 创建基础表
2. `backend/database/add_articles_table.sql` - 添加文章表
3. `backend/database/migrate_health_features.sql` - 添加健康功能表
4. `backend/database/migrate_health_sample_data.sql` - 插入示例数据

### 2.2 验证数据库

执行完 SQL 后，确保数据库中有以下表：
- `users` - 用户表
- `health_records` - 健康记录表
- `services` - 服务表
- `orders` - 订单表
- `articles` - 文章表
- `medications` - 用药提醒表
- `health_goals` - 健康目标表
- `checkup_records` - 体检记录表
- `health_archives` - 健康档案表
- `chronic_diseases` - 慢性病表

---

## 🚀 第三步：部署到云托管

### 方法一：通过微信开发者工具部署（推荐）

#### 3.1 打开项目

1. 打开微信开发者工具
2. 导入项目，选择 `health-platform/frontend` 目录

#### 3.2 打开云开发控制台

1. 点击工具栏的「云开发」按钮
2. 进入「云托管」面板

#### 3.3 新建服务

1. 点击「新建」→「新建服务」
2. 服务名称：`express-ddu6`（或您喜欢的名字）
3. 上传方式：选择「本地文件夹」
4. 选择文件夹：`health-platform/backend`
5. 端口：`3000`
6. 点击「确定」开始部署

#### 3.4 配置环境变量

1. 部署完成后，进入服务详情
2. 点击「配置」→「环境变量」
3. 添加以下环境变量（与 `.env` 文件内容一致）：

```
PORT=3000
NODE_ENV=production
DB_HOST=你的云数据库地址
DB_PORT=3306
DB_NAME=health_platform
DB_USER=root
DB_PASSWORD=你的云数据库密码
JWT_SECRET=YOUR_JWT_SECRET
JWT_EXPIRES_IN=7d
WECHAT_APPID=YOUR_APPID
WECHAT_SECRET=你的微信小程序密钥
AI_API_KEY=（可选）
AI_BASE_URL=https://open.bigmodel.cn
AI_MODEL=glm-4-flash
```

4. 点击「保存」并「重新部署」

#### 3.5 获取访问域名

1. 在服务详情页，找到「公网域名」
2. 复制域名（例如：`https://express-ddu6-xxx.sh.run.tcloudbase.com`）
3. 测试访问：在浏览器中打开 `https://你的域名/api/health-check`
4. 如果返回 `{"status":"ok","message":"服务运行正常"}`，说明部署成功！

---

### 方法二：通过 CloudBase CLI 部署

#### 3.1 安装 CloudBase CLI

```bash
npm install -g @cloudbase/cli
```

#### 3.2 登录

```bash
tcb login
```

#### 3.3 部署

```bash
cd health-platform/backend
tcb hosting deploy -e prod-5g3fzwbg1c0d9bfd
```

---

## 📱 第四步：配置小程序

### 4.1 修改前端 API 地址

打开 `frontend/app.js`，修改 `globalData.apiBaseUrl`：

```javascript
globalData: {
  apiBaseUrl: 'https://你的云托管域名/api',  // 替换为你的云托管域名
  userInfo: null,
  token: null,
  fontSize: 'normal'
}
```

### 4.2 配置云调用（可选）

如果您想使用 `wx.cloud.callContainer` 调用，请按以下配置：

在 `frontend/app.js` 的 `request` 方法中，将普通 HTTP 请求改为云调用：

```javascript
request(options) {
  return new Promise((resolve, reject) => {
    wx.cloud.callContainer({
      config: {
        env: 'prod-5g3fzwbg1c0d9bfd'
      },
      path: options.url,
      header: {
        'X-WX-SERVICE': 'express-ddu6',
        'Authorization': wx.getStorageSync('token') ? `Bearer ${wx.getStorageSync('token')}` : '',
        'Content-Type': 'application/json'
      },
      method: options.method || 'GET',
      data: options.data || {},
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject(res.data);
        }
      },
      fail: reject
    });
  });
}
```

---

## 🧪 第五步：测试部署

### 5.1 健康检查

在浏览器或 Postman 中访问：
```
https://你的云托管域名/api/health-check
```

预期返回：
```json
{
  "status": "ok",
  "message": "服务运行正常"
}
```

### 5.2 测试登录

1. 在微信开发者工具中打开小程序
2. 点击「我的」→ 点击登录
3. 如果能成功登录，说明 API 连接正常

### 5.3 真机调试

1. 确保手机和电脑在同一局域网
2. 点击「真机调试」
3. 扫码在手机上打开
4. 测试各项功能

---

## 🔍 常见问题

### Q1: 部署后访问显示 502 错误？

**A:** 检查以下几点：
1. 环境变量是否正确配置
2. 数据库连接是否正常
3. 云托管服务日志中是否有错误信息

### Q2: 小程序无法连接到 API？

**A:**
1. 检查 API 地址是否正确
2. 确认云托管服务已启动
3. 检查是否需要配置域名白名单

### Q3: 数据库连接失败？

**A:**
1. 确认云数据库的公网访问已开启
2. 检查数据库用户名和密码
3. 确认数据库名称正确

### Q4: 如何查看云托管日志？

**A:**
1. 进入云开发控制台
2. 选择「云托管」
3. 点击服务名称
4. 进入「日志」标签页查看

---

## 📝 生产环境检查清单

部署到生产环境前，请确认：

- [ ] 数据库使用云数据库，不是本地数据库
- [ ] JWT_SECRET 已修改为强随机字符串
- [ ] 微信小程序密钥已正确配置
- [ ] 环境变量中没有敏感信息（不要提交 .env 到代码仓库）
- [ ] 云托管服务已配置自动扩缩容
- [ ] 数据库已开启备份
- [ ] 已测试所有核心功能
- [ ] 小程序代码包大小在 2MB 以内

---

## 📚 相关文档

- [微信云开发文档](https://developers.weixin.qq.com/miniprogram/dev/wxcloud/basis/getting-started.html)
- [云托管文档](https://cloud.tencent.com/document/product/1243)
- [微信小程序开发文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)

---

## 💡 技术支持

如遇到问题，请：
1. 查看本文档的「常见问题」部分
2. 检查云托管服务日志
3. 参考官方文档
4. 联系技术支持

祝您部署顺利！🎉
