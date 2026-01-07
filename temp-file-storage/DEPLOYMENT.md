# 临时文件存储平台 - 部署指南

## 📋 项目概述

这是一个孟菲斯风格的临时文件存储与分享平台，支持用户名登录（无密码）、文件上传下载、自动过期清理和分享链接功能。

**核心特性：**
- ✅ 用户名快速登录（无需密码）
- ✅ 文件上传（最大500MB）
- ✅ 存储配额管理（5GB）
- ✅ 临时分享链接（可设置有效期和访问次数）
- ✅ 自动过期清理
- ✅ 孟菲斯风格界面

---

## 🚀 快速部署（3步）

### 第一步：准备环境

**系统要求：**
- Node.js 18+
- pnpm 10+
- MySQL 8.0+ 或 TiDB

**安装工具：**
```bash
# 安装 Node.js (https://nodejs.org)
# 安装 pnpm
npm install -g pnpm
```

### 第二步：一键部署

```bash
# 进入项目目录
cd temp-file-storage

# 运行部署脚本
bash deploy.sh
```

脚本会自动：
- ✅ 检查环境
- ✅ 安装依赖
- ✅ 构建项目
- ✅ 初始化数据库

### 第三步：配置环境变量

创建 `.env.local` 文件，填入以下内容：

```env
# 数据库连接
DATABASE_URL=mysql://user:password@localhost:3306/temp_file_storage

# OAuth 认证（Manus平台）
VITE_APP_ID=your_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im

# 文件存储（Manus平台）
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your_api_key
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im
VITE_FRONTEND_FORGE_API_KEY=your_frontend_key

# 会话加密
JWT_SECRET=your_random_secret_key_min_32_chars
```

---

## 🎯 启动服务

### 开发环境
```bash
pnpm dev
# 访问 http://localhost:3000
```

### 生产环境
```bash
pnpm build
pnpm start
# 访问 http://localhost:3000
```

---

## 📊 数据库初始化

```bash
# 生成迁移文件并应用
pnpm db:push

# 或手动迁移
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

---

## 🔧 常见问题

### Q: 如何修改存储配额？
**A:** 编辑 `drizzle/schema.ts` 中的 `storageQuota` 默认值，然后运行 `pnpm db:push`

```typescript
storageQuota: bigint("storageQuota", { mode: "number" }).default(5368709120).notNull(), // 5GB
```

### Q: 如何修改单个文件大小限制？
**A:** 编辑 `server/routers.ts` 中的 `MAX_FILE_SIZE` 常量

```typescript
const MAX_FILE_SIZE = 500 * 1024 * 1024; // 修改这里
```

### Q: 如何手动清理过期文件？
**A:** 运行清理脚本

```bash
node -e "import('./server/cleanup.ts').then(m => m.cleanupExpiredFiles())"
```

### Q: 如何定期自动清理过期文件？
**A:** 使用 cron 任务（Linux/Mac）

```bash
# 每天凌晨2点运行清理
0 2 * * * cd /path/to/project && node -e "import('./server/cleanup.ts').then(m => m.cleanupExpiredFiles())"
```

或使用 Windows 任务计划程序运行相同命令。

---

## 📁 项目结构

```
temp-file-storage/
├── client/                 # 前端代码
│   ├── src/
│   │   ├── pages/         # 页面组件
│   │   ├── components/    # UI组件
│   │   └── App.tsx        # 主应用
│   └── index.html
├── server/                # 后端代码
│   ├── routers.ts         # API路由
│   ├── db.ts              # 数据库查询
│   ├── cleanup.ts         # 清理任务
│   └── storage.ts         # S3存储
├── drizzle/               # 数据库
│   ├── schema.ts          # 数据库表定义
│   └── migrations/        # 迁移文件
├── deploy.sh              # 部署脚本
└── DEPLOYMENT.md          # 本文档
```

---

## 🔐 安全建议

1. **环境变量保护**：不要将 `.env.local` 提交到版本控制
2. **API密钥管理**：定期轮换 JWT_SECRET 和 API_KEY
3. **数据库备份**：定期备份数据库
4. **HTTPS**：生产环境必须使用 HTTPS
5. **速率限制**：考虑添加API速率限制

---

## 📈 性能优化

- 使用CDN加速静态资源
- 启用gzip压缩
- 配置数据库连接池
- 定期清理过期文件

---

## 🆘 故障排查

### 服务无法启动
```bash
# 检查依赖
pnpm install

# 检查数据库连接
echo "SELECT 1" | mysql -u user -p -h localhost

# 查看日志
pnpm dev 2>&1 | tee app.log
```

### 文件上传失败
- 检查 S3/文件存储 API 配置
- 确认 BUILT_IN_FORGE_API_KEY 有效
- 检查磁盘空间

### 数据库错误
```bash
# 重新初始化数据库
pnpm db:push

# 检查迁移状态
pnpm drizzle-kit migrate --dry
```

---

## 📞 支持

遇到问题？检查以下资源：
- 项目文档：查看 README.md
- 数据库文档：https://orm.drizzle.team
- tRPC文档：https://trpc.io

---

**祝你部署顺利！** 🎉
