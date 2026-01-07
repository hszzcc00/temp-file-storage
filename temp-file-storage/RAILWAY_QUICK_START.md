# 🚀 Railway 快速开始（3步免费部署）

## ⚡ 30秒快速部署

### 第一步：创建 GitHub 仓库

1. 访问 https://github.com/new
2. 仓库名：`temp-file-storage`
3. 选择 "Public"
4. 点击 "Create repository"

### 第二步：推送代码

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/your-username/temp-file-storage.git
git push -u origin main
```

### 第三步：部署到 Railway

1. 访问 https://railway.app
2. 点击 "Login with GitHub"
3. 点击 "New Project"
4. 选择 "Deploy from GitHub repo"
5. 选择 `temp-file-storage`
6. 等待部署完成

---

## 🎉 完成！

部署完成后会显示公网 URL：

```
https://temp-file-storage-production.up.railway.app
```

直接访问即可使用！

---

## 📊 下一步

1. **添加数据库** - Railway 会自动提示添加 PostgreSQL
2. **配置环境变量** - 设置 `DATABASE_URL` 等
3. **测试功能** - 登录、上传、分享文件
4. **分享 URL** - 将公网 URL 分享给朋友

---

## 🆘 遇到问题？

查看完整指南：`RAILWAY_DEPLOY.md`

---

**就这么简单！** 🎊
