# 🚀 超简单部署指南（仅需公网IP）

## 📋 前置要求

- 阿里云 ECS 实例（或任何 Linux 服务器）
- 公网 IP 地址
- 已安装 Node.js 18+ 和 MySQL 8.0+

---

## ⚡ 5分钟快速部署

### 第一步：连接到服务器

```bash
# 使用 SSH 连接
ssh ubuntu@your-public-ip

# 或使用密钥
ssh -i your-key.pem ubuntu@your-public-ip
```

### 第二步：上传项目

```bash
# 本地执行 - 上传项目文件
scp -r temp-file-storage-deploy.tar.gz ubuntu@your-public-ip:~

# 或在服务器上克隆
git clone https://github.com/your-username/temp-file-storage.git
cd temp-file-storage
```

### 第三步：一键部署

```bash
# 解压项目（如果是上传的压缩包）
tar -xzf temp-file-storage-deploy.tar.gz
cd temp-file-storage

# 一键部署
bash deploy-simple.sh
```

**脚本会自动：**
- ✅ 检查 Node.js 和 npm
- ✅ 安装 pnpm
- ✅ 安装项目依赖
- ✅ 生成环境变量文件
- ✅ 初始化数据库
- ✅ 构建项目
- ✅ 启动应用

### 第四步：配置环境变量

脚本运行到这里会暂停：

```
请按照以下步骤配置：
1. 编辑 .env.production 文件
2. 填入数据库连接字符串
3. 填入 OAuth 和文件存储的 API 密钥

配置完成后按 Enter 继续...
```

**编辑环境变量：**

```bash
# 在另一个终端编辑
nano .env.production
```

**必填项：**

```env
# 数据库 - 改成你的数据库信息
DATABASE_URL=mysql://root:password@localhost:3306/temp_file_storage

# OAuth - 从 Manus 平台获取
VITE_APP_ID=your_app_id

# 文件存储 - 从 Manus 平台获取
BUILT_IN_FORGE_API_KEY=your_server_api_key
VITE_FRONTEND_FORGE_API_KEY=your_frontend_api_key

# 用户信息
OWNER_OPEN_ID=your_owner_open_id
```

**保存后按 Enter 继续部署。**

### 第五步：访问应用

```
访问地址: http://your-public-ip:3000
```

完成！🎉

---

## 🔧 服务器环境准备

### 安装 Node.js

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 验证
node -v
npm -v
```

### 安装 MySQL

```bash
# 安装 MySQL 8.0
sudo apt install -y mysql-server

# 启动 MySQL
sudo systemctl start mysql
sudo systemctl enable mysql

# 创建数据库和用户
sudo mysql -e "CREATE DATABASE temp_file_storage;"
sudo mysql -e "CREATE USER 'app'@'localhost' IDENTIFIED BY 'app123';"
sudo mysql -e "GRANT ALL PRIVILEGES ON temp_file_storage.* TO 'app'@'localhost';"
sudo mysql -e "FLUSH PRIVILEGES;"
```

### 配置防火墙

```bash
# 允许 HTTP 和 HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 3000/tcp

# 启用防火墙
sudo ufw enable
```

---

## 📊 后台运行应用

### 方式一：使用 nohup（最简单）

```bash
# 启动应用
nohup pnpm start > app.log 2>&1 &

# 查看日志
tail -f app.log

# 停止应用
pkill -f "pnpm start"
```

### 方式二：使用 PM2（推荐）

```bash
# 安装 PM2
sudo npm install -g pm2

# 启动应用
pm2 start "pnpm start" --name temp-file-storage

# 查看状态
pm2 status

# 查看日志
pm2 logs temp-file-storage

# 开机自启
pm2 startup
pm2 save
```

### 方式三：使用 systemd（最专业）

```bash
# 创建服务文件
sudo nano /etc/systemd/system/temp-file-storage.service
```

**填入以下内容：**

```ini
[Unit]
Description=Temp File Storage
After=network.target mysql.service

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu/temp-file-storage
ExecStart=/home/ubuntu/.local/bin/pnpm start
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

**启动服务：**

```bash
# 启用服务
sudo systemctl enable temp-file-storage

# 启动服务
sudo systemctl start temp-file-storage

# 查看状态
sudo systemctl status temp-file-storage

# 查看日志
sudo journalctl -u temp-file-storage -f
```

---

## 🔒 配置 HTTPS（可选）

### 使用 Let's Encrypt

```bash
# 安装 Certbot
sudo apt install -y certbot

# 获取证书
sudo certbot certonly --standalone -d your-domain.com

# 证书位置
# /etc/letsencrypt/live/your-domain.com/
```

### 使用 Nginx 反向代理

```bash
# 安装 Nginx
sudo apt install -y nginx

# 创建配置文件
sudo nano /etc/nginx/sites-available/temp-file-storage
```

**填入以下内容：**

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL 证书
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # 反向代理
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**启用配置：**

```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/temp-file-storage /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 启动 Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

---

## 🆘 常见问题

### Q: 如何查看应用是否运行？

```bash
# 查看进程
ps aux | grep pnpm

# 查看端口
netstat -tulpn | grep 3000

# 测试连接
curl http://localhost:3000
```

### Q: 如何查看日志？

```bash
# 如果使用 nohup
tail -f app.log

# 如果使用 PM2
pm2 logs temp-file-storage

# 如果使用 systemd
sudo journalctl -u temp-file-storage -f
```

### Q: 如何重启应用？

```bash
# 如果使用 nohup
pkill -f "pnpm start"
nohup pnpm start > app.log 2>&1 &

# 如果使用 PM2
pm2 restart temp-file-storage

# 如果使用 systemd
sudo systemctl restart temp-file-storage
```

### Q: 如何停止应用？

```bash
# 如果使用 nohup
pkill -f "pnpm start"

# 如果使用 PM2
pm2 stop temp-file-storage

# 如果使用 systemd
sudo systemctl stop temp-file-storage
```

### Q: 如何更新应用？

```bash
# 进入项目目录
cd /home/ubuntu/temp-file-storage

# 拉取最新代码
git pull origin main

# 重新构建
pnpm build

# 重启应用
pm2 restart temp-file-storage
# 或
sudo systemctl restart temp-file-storage
```

---

## 📈 性能优化

### 增加 Node.js 内存限制

```bash
# 编辑启动脚本
export NODE_OPTIONS="--max-old-space-size=2048"
pnpm start
```

### 启用 gzip 压缩

在 Nginx 配置中添加：

```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript;
gzip_min_length 1000;
```

### 配置数据库连接池

编辑 `.env.production`：

```env
# 增加连接池大小
DATABASE_URL=mysql://user:pass@localhost/db?connectionLimit=10
```

---

## ✅ 部署检查清单

- [ ] 服务器已准备（Node.js + MySQL）
- [ ] 项目已上传
- [ ] 一键部署脚本已运行
- [ ] 环境变量已配置
- [ ] 数据库已初始化
- [ ] 应用已启动
- [ ] 可通过公网 IP 访问
- [ ] 防火墙已配置
- [ ] 应用设置为后台运行
- [ ] 日志监控已设置

---

## 🎯 部署完成！

你的应用现在已经在线！

**访问地址：** `http://your-public-ip:3000`

**下一步：**
1. 测试所有功能
2. 配置 HTTPS（可选）
3. 设置自动备份
4. 监控应用性能

---

**有问题？查看日志！** 📋
