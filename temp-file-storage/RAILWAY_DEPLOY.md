# 🚀 Railway 免费部署指南

## ⚡ 5分钟快速部署到公网

Railway 是完全免费的云平台，无需信用卡，支持自动部署和免费数据库。

---

## 📋 前置条件

- GitHub 账号（用于连接仓库）
- Railway 账号（免费注册）

---

## 🎯 部署步骤

### 第一步：创建 GitHub 仓库

1. 访问 [GitHub](https://github.com/new)
2. 创建新仓库 `temp-file-storage`
3. 选择 "Public"（公开）
4. 点击 "Create repository"

### 第二步：上传代码到 GitHub

```bash
# 初始化 Git
git init
git add .
git commit -m "Initial commit"

# 添加远程仓库
git branch -M main
git remote add origin https://github.com/your-username/temp-file-storage.git

# 推送代码
git push -u origin main
```

### 第三步：连接 Railway

1. 访问 [Railway.app](https://railway.app)
2. 点击 "Login" → "Login with GitHub"
3. 授权 Railway 访问你的 GitHub
4. 点击 "New Project"
5. 选择 "Deploy from GitHub repo"
6. 选择 `temp-file-storage` 仓库
7. 点击 "Deploy"

### 第四步：配置环境变量

Railway 会自动检测 `railway.json` 配置。现在需要添加环境变量：

1. 在 Railway 项目中点击 "Variables"
2. 添加以下环境变量：

```env
NODE_ENV=production
DATABASE_URL=postgresql://user:password@host:port/database
JWT_SECRET=your-secret-key-here
VITE_APP_URL=https://your-railway-url.railway.app
```

**注意：** Railway 会自动提供 PostgreSQL 数据库连接字符串

### 第五步：添加 PostgreSQL 数据库

1. 在 Railway 项目中点击 "Add"
2. 选择 "Database" → "PostgreSQL"
3. Railway 会自动创建数据库并设置 `DATABASE_URL`

### 第六步：部署

1. 所有配置完成后，Railway 会自动部署
2. 等待部署完成（通常 2-5 分钟）
3. 点击 "Deployments" 查看部署状态
4. 部署完成后会显示公网 URL

---

## 🌐 访问应用

部署完成后，你会获得一个公网 URL，格式如：

```
https://temp-file-storage-production.up.railway.app
```

直接访问即可使用！

---

## 📊 功能验证

1. **用户名登录** - 输入用户名即可登录
2. **文件上传** - 拖拽或点击上传文件
3. **生成分享链接** - 创建临时分享链接
4. **分享文件** - 复制链接分享给他人
5. **查看存储** - 查看30GB存储使用情况

---

## 🔧 常见问题

### Q: 部署失败？

查看部署日志：
1. 点击 "Deployments"
2. 选择失败的部署
3. 点击 "View Logs"
4. 查看错误信息

常见错误：
- **DATABASE_URL 未设置** - 确保添加了 PostgreSQL 数据库
- **内存不足** - Railway 免费版提供 512MB 内存，通常足够
- **依赖安装失败** - 检查 package.json 是否正确

### Q: 如何查看数据库？

Railway 提供了数据库管理界面：
1. 点击 PostgreSQL 服务
2. 点击 "Data"
3. 可以查看和编辑数据

或使用命令行：
```bash
# 连接数据库
psql postgresql://user:password@host:port/database

# 查看表
\dt

# 查看数据
SELECT * FROM users;
```

### Q: 如何更新代码？

1. 在本地修改代码
2. 提交并推送到 GitHub：
   ```bash
   git add .
   git commit -m "Update"
   git push
   ```
3. Railway 会自动检测更新并重新部署

### Q: 免费版有限制吗？

Railway 免费版限制：
- **内存：** 512MB
- **CPU：** 共享
- **数据库：** 100MB（通常足够）
- **带宽：** 100GB/月

对于个人使用完全足够！

### Q: 如何自定义域名？

1. 在 Railway 项目中点击 "Settings"
2. 找到 "Domain"
3. 点击 "Add Custom Domain"
4. 输入你的域名
5. 按照说明配置 DNS

### Q: 如何监控应用？

Railway 提供了实时监控：
1. 点击 "Metrics"
2. 查看 CPU、内存、网络使用情况
3. 点击 "Logs" 查看实时日志

---

## 💡 优化建议

### 1. 配置自动备份

```bash
# 定期导出数据库
pg_dump postgresql://user:password@host/database > backup.sql

# 或使用 Railway CLI
railway db backup
```

### 2. 设置告警

在 Railway 中配置告警：
1. 点击 "Alerts"
2. 设置 CPU、内存、错误率告警
3. 配置邮件通知

### 3. 优化性能

- 启用缓存
- 压缩静态资源
- 使用 CDN 加速

---

## 📚 更多资源

- [Railway 官方文档](https://docs.railway.app)
- [Railway CLI 工具](https://docs.railway.app/cli/quick-start)
- [常见问题](https://docs.railway.app/troubleshooting)

---

## ✅ 部署检查清单

- [ ] GitHub 账号已创建
- [ ] 代码已推送到 GitHub
- [ ] Railway 账号已创建
- [ ] 项目已连接到 Railway
- [ ] PostgreSQL 数据库已添加
- [ ] 环境变量已配置
- [ ] 部署已完成
- [ ] 可访问公网 URL
- [ ] 功能测试通过
- [ ] 数据库备份已设置

---

## 🎉 完成！

你的应用现在已经部署到公网，可以随时访问！

**公网 URL：** `https://your-railway-url.railway.app`

**下一步：**
1. 分享 URL 给朋友
2. 测试文件上传和分享
3. 监控应用状态
4. 定期备份数据

---

**需要帮助？** 查看 Railway 官方文档或联系支持
