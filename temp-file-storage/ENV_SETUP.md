# 环境变量配置指南

## 快速开始

1. **复制示例文件**
```bash
cp .env.example .env.local
```

2. **填入实际值**
编辑 `.env.local` 文件，替换以下变量

---

## 变量说明

### 数据库配置

```env
DATABASE_URL=mysql://user:password@host:port/database
```

**示例：**
```env
# 本地开发
DATABASE_URL=mysql://root:password@localhost:3306/temp_file_storage

# Docker Compose
DATABASE_URL=mysql://app:app123@mysql:3306/temp_file_storage

# 云数据库（如阿里云RDS）
DATABASE_URL=mysql://admin:password123@rm-xxx.mysql.rds.aliyuncs.com:3306/temp_file_storage
```

---

### OAuth 认证（Manus平台）

```env
VITE_APP_ID=your_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im
```

**获取方式：**
1. 登录 https://manus.im
2. 进入开发者中心
3. 创建应用获取 `VITE_APP_ID`
4. 复制 OAuth 相关配置

---

### 文件存储（S3/Manus平台）

```env
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your_server_api_key
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im
VITE_FRONTEND_FORGE_API_KEY=your_frontend_api_key
```

**说明：**
- `BUILT_IN_FORGE_API_KEY`：服务端密钥，用于后端上传/删除文件
- `VITE_FRONTEND_FORGE_API_KEY`：前端密钥，用于浏览器端操作
- 两个密钥通常由平台提供，权限可能不同

---

### 会话加密

```env
JWT_SECRET=your_random_secret_key_min_32_chars
```

**生成方式：**

```bash
# Linux/Mac
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((Get-Random -InputObject (1..1000000000) -Count 32 | ConvertTo-Json)))

# 或使用在线工具
# https://www.random.org/strings/
```

**重要：** 不要使用简单密钥，最少32个字符

---

### 用户信息

```env
OWNER_NAME=Admin
OWNER_OPEN_ID=your_owner_open_id
```

这是应用的所有者信息，用于权限管理。

---

### 应用配置

```env
VITE_APP_TITLE=临时文件存储
VITE_APP_LOGO=/logo.svg
```

---

## Docker Compose 部署

创建 `.env` 文件（Docker Compose会自动读取）：

```env
# 数据库
DB_ROOT_PASSWORD=root123
DB_NAME=temp_file_storage
DB_USER=app
DB_PASSWORD=app123
DB_PORT=3306

# 应用
APP_PORT=3000

# OAuth
VITE_APP_ID=your_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im

# 文件存储
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your_api_key
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im
VITE_FRONTEND_FORGE_API_KEY=your_frontend_key

# 会话
JWT_SECRET=your_random_secret_key_min_32_chars

# 用户
OWNER_NAME=Admin
OWNER_OPEN_ID=your_owner_open_id
```

然后运行：
```bash
docker-compose up -d
```

---

## 常见问题

### Q: 如何生成安全的 JWT_SECRET？
**A:** 使用以下命令生成随机字符串：
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Q: 变量值中有特殊字符怎么办？
**A:** 用双引号包裹：
```env
DATABASE_URL="mysql://user:p@ssw0rd@localhost:3306/db"
```

### Q: 如何验证配置是否正确？
**A:** 启动应用时会自动验证，查看日志：
```bash
pnpm dev 2>&1 | grep -i "error\|warning"
```

### Q: 生产环境如何安全存储密钥？
**A:** 
- 不要提交 `.env.local` 到版本控制
- 使用密钥管理服务（如 AWS Secrets Manager）
- 或使用环境变量注入（Docker/Kubernetes）

---

## 安全最佳实践

✅ **必须做：**
- 使用强密码和随机密钥
- 定期轮换 API 密钥
- 限制数据库用户权限
- 启用 HTTPS
- 备份 `.env.local` 到安全位置

❌ **不要做：**
- 提交 `.env.local` 到 Git
- 在日志中打印密钥
- 在代码中硬编码密钥
- 在不安全的通道中传输密钥
- 与他人共享 `.env.local`

---

**配置完成后，运行 `pnpm dev` 或 `docker-compose up` 启动应用！**
