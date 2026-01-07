# 临时文件存储平台 - 快速开始

## 🚀 30秒快速开始

### 本地开发（5分钟）

```bash
# 1. 一键安装
bash install.sh

# 2. 启动
pnpm dev

# 3. 访问
# http://localhost:3000
```

### 服务器部署（10分钟）

```bash
# 1. 上传项目
scp -r temp-file-storage-deploy.tar.gz ubuntu@your-ip:~

# 2. 连接服务器
ssh ubuntu@your-ip

# 3. 一键部署
tar -xzf temp-file-storage-deploy.tar.gz
cd temp-file-storage
bash deploy-simple.sh

# 4. 访问
# http://your-ip:3000
```

---

## 📚 文档导航

| 文档 | 用途 |
|------|------|
| **SIMPLE_DEPLOY.md** | 📖 完整部署指南（推荐阅读） |
| **install.sh** | 🚀 本地一键安装脚本 |
| **deploy-simple.sh** | 🚀 服务器一键部署脚本 |
| **ENV_SETUP.md** | ⚙️ 环境变量详解 |

---

## 🎯 三种部署方式

### 1️⃣ 本地开发（最简单）

```bash
bash install.sh && pnpm dev
```

✅ 无需配置  
✅ 即时反馈  
❌ 仅本地可访问

### 2️⃣ 服务器部署（最快）

```bash
bash deploy-simple.sh
```

✅ 一键部署  
✅ 公网可访问  
✅ 无需 Docker

### 3️⃣ 后台运行（最稳定）

```bash
# 使用 PM2
pm2 start "pnpm start" --name temp-file-storage

# 或使用 systemd
sudo systemctl start temp-file-storage
```

---

## ✨ 功能特性

- ✅ 用户名登录（无需密码）
- ✅ 文件上传（最大500MB）
- ✅ 存储配额管理（5GB）
- ✅ 临时分享链接
- ✅ 自动过期清理
- ✅ 孟菲斯风格界面

---

## 🔧 必需环境

| 项目 | 要求 |
|------|------|
| Node.js | 18+ |
| npm | 9+ |
| MySQL | 8.0+ |
| 内存 | 1GB+ |
| 磁盘 | 10GB+ |

---

## 🆘 快速排查

### 问题：找不到 pnpm

```bash
npm install -g pnpm
```

### 问题：数据库连接失败

```bash
# 检查 MySQL 是否运行
sudo systemctl status mysql

# 检查连接字符串
cat .env.production | grep DATABASE_URL
```

### 问题：应用无法启动

```bash
# 查看日志
tail -f app.log

# 或使用 PM2
pm2 logs temp-file-storage
```

### 问题：无法访问应用

```bash
# 检查端口是否开放
netstat -tulpn | grep 3000

# 检查防火墙
sudo ufw status
```

---

## 📞 获取帮助

1. 查看 **SIMPLE_DEPLOY.md** 获取详细步骤
2. 检查应用日志
3. 确认环境变量配置

---

## 🎓 学习路径

```
新手 → 本地开发 (install.sh)
  ↓
中级 → 服务器部署 (deploy-simple.sh)
  ↓
高级 → 后台运行 (PM2 / systemd)
```

---

**立即开始：** `bash install.sh` 或 `bash deploy-simple.sh`

**需要帮助？** 查看 `SIMPLE_DEPLOY.md`
