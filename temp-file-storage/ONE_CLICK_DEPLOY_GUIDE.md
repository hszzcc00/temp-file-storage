# 🚀 一键部署指南

## ⚡ 超快速部署（3步）

### 第一步：上传项目

```bash
# 在本地机器上
scp -r temp-file-storage-simple.tar.gz ubuntu@your-server-ip:~

# 连接到服务器
ssh ubuntu@your-server-ip

# 解压项目
tar -xzf temp-file-storage-simple.tar.gz
cd temp-file-storage
```

### 第二步：一键部署

```bash
# 执行一键部署脚本
bash one-click-deploy.sh
```

**脚本会自动完成：**
- ✅ 检查 Node.js、npm、pnpm
- ✅ 安装项目依赖
- ✅ 创建 MySQL 数据库
- ✅ 生成环境变量文件
- ✅ 执行数据库迁移
- ✅ 构建项目
- ✅ 启动应用

### 第三步：访问应用

```
http://your-server-ip:3000
```

---

## 📊 功能特性

| 功能 | 说明 |
|------|------|
| **用户名登录** | 无需密码，用户名即可登录 |
| **文件上传** | 支持拖拽上传，最大500MB |
| **存储空间** | 30GB/用户 |
| **文件分享** | 生成临时分享链接，显示有效期 |
| **一键下载** | 分享链接直接下载，无需验证 |
| **链接复制** | 一键复制分享链接到剪贴板 |
| **自动清理** | 过期文件自动删除 |

---

## 🎯 启动方式选择

脚本会提示选择启动方式：

### 1️⃣ 前台运行（开发测试）

```bash
# 选择 1
# 按 Ctrl+C 停止
```

✅ 适合：本地测试、开发调试  
❌ 缺点：关闭终端应用停止

### 2️⃣ PM2 后台运行（推荐生产）

```bash
# 选择 2
# 自动安装 PM2 并启动
```

✅ 适合：生产环境、24小时运行  
✅ 优点：自动重启、日志管理、进程监控

**常用命令：**
```bash
pm2 logs temp-file-storage          # 查看日志
pm2 status                          # 查看状态
pm2 restart temp-file-storage       # 重启应用
pm2 stop temp-file-storage          # 停止应用
```

### 3️⃣ systemd 后台运行

```bash
# 选择 3
# 创建 systemd 服务并启动
```

✅ 适合：系统级别管理  
✅ 优点：开机自启、系统集成

**常用命令：**
```bash
sudo systemctl status temp-file-storage     # 查看状态
sudo systemctl restart temp-file-storage    # 重启应用
sudo systemctl stop temp-file-storage       # 停止应用
sudo systemctl logs -u temp-file-storage    # 查看日志
```

---

## 📝 环境变量说明

脚本会自动生成 `.env.production` 文件：

```env
# 数据库连接
DATABASE_URL=mysql://app:password@localhost:3306/temp_file_storage

# 应用配置
NODE_ENV=production
PORT=3000
VITE_APP_URL=http://your-server-ip:3000
```

---

## 🔒 安全配置

### 配置防火墙

```bash
# 允许 3000 端口
sudo ufw allow 3000

# 允许 SSH
sudo ufw allow 22

# 启用防火墙
sudo ufw enable
```

### 配置 HTTPS（可选）

使用 Nginx 反向代理 + Let's Encrypt：

```bash
# 安装 Nginx
sudo apt install -y nginx

# 安装 Certbot
sudo apt install -y certbot python3-certbot-nginx

# 获取证书
sudo certbot certonly --nginx -d your-domain.com
```

### 配置 Nginx

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

---

## 💾 备份数据

### 自动备份

脚本会创建 `backup-database.sh`：

```bash
# 手动备份
bash backup-database.sh

# 设置定时备份（每天凌晨2点）
crontab -e
# 添加: 0 2 * * * bash /path/to/backup-database.sh
```

### 手动备份

```bash
# 备份数据库
mysqldump -u app -p temp_file_storage > backup.sql

# 恢复数据库
mysql -u app -p temp_file_storage < backup.sql
```

---

## 🆘 常见问题

### Q: 部署失败？

```bash
# 查看错误日志
tail -f app.log

# 检查 MySQL 是否运行
sudo systemctl status mysql

# 检查端口是否被占用
netstat -tulpn | grep 3000
```

### Q: 如何修改存储空间？

编辑 `drizzle/schema.ts`：

```ts
// 修改 storageQuota 的默认值
storageQuota: bigint("storageQuota", { mode: "number" }).default(32212254720).notNull(),
```

然后重新部署：
```bash
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
pnpm start
```

### Q: 如何修改端口？

编辑 `.env.production`：

```env
PORT=8080
```

重启应用。

### Q: 如何查看数据库中的数据？

```bash
# 连接数据库
mysql -u app -p temp_file_storage

# 查看用户
SELECT id, name, email, storageUsed, storageQuota FROM users;

# 查看文件
SELECT id, filename, fileSize, uploadedAt FROM files;

# 查看分享链接
SELECT id, token, expiresAt, accessCount FROM shareLinks;
```

---

## 📊 监控应用

### 查看应用日志

```bash
# PM2 日志
pm2 logs temp-file-storage

# systemd 日志
sudo journalctl -u temp-file-storage -f

# 应用日志
tail -f app.log
```

### 查看系统资源

```bash
# CPU 和内存使用
top

# 磁盘使用
df -h

# 数据库大小
mysql -u app -p -e "SELECT ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) FROM information_schema.tables WHERE table_schema = 'temp_file_storage';"
```

---

## ✅ 部署检查清单

- [ ] 服务器已准备（Ubuntu 20.04+）
- [ ] Node.js 18+ 已安装
- [ ] MySQL 8.0+ 已安装
- [ ] 项目已上传
- [ ] 一键部署脚本已执行
- [ ] 应用已启动
- [ ] 可访问 http://server-ip:3000
- [ ] 数据库已初始化
- [ ] 防火墙已配置
- [ ] 备份脚本已设置

---

## 🎓 下一步

1. **用户名登录** - 输入用户名即可登录
2. **上传文件** - 拖拽或点击上传，最大500MB
3. **生成分享链接** - 选择有效期和访问次数限制
4. **分享文件** - 复制链接分享给他人
5. **监控存储** - 查看存储使用情况

---

**部署完成！开始使用吧！** 🎉
