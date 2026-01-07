# 阿里云部署完整指南

## 📋 前置要求

- 阿里云账户（已实名认证）
- 域名（可申请免费域名）
- 本地已安装 Docker 和 Docker Compose

---

## 🚀 快速部署（3步）

### 第一步：购买阿里云资源

#### 1.1 购买 ECS 实例

1. 登录 [阿里云控制台](https://console.aliyun.com)
2. 进入 **ECS** → **实例**
3. 点击 **创建实例**

**推荐配置：**

| 项目 | 推荐值 | 说明 |
|------|-------|------|
| 地域 | 华东2（上海） | 靠近用户 |
| 实例类型 | t6-standard | 通用型，性价比高 |
| CPU | 2核 | 足够运行应用 |
| 内存 | 4GB | 足够运行MySQL |
| 系统盘 | 50GB | 足够存储 |
| 带宽 | 5Mbps | 足够使用 |
| 操作系统 | Ubuntu 22.04 LTS | 推荐 |

**费用估算：**
- ECS: ¥50-100/月
- 数据库（可选RDS）: ¥50-100/月
- 总计: ¥100-200/月

#### 1.2 配置安全组

1. 进入 **ECS** → **安全组**
2. 创建新安全组或编辑现有安全组
3. 添加入站规则：

| 协议 | 端口 | 来源 | 说明 |
|------|------|------|------|
| TCP | 80 | 0.0.0.0/0 | HTTP |
| TCP | 443 | 0.0.0.0/0 | HTTPS |
| TCP | 3000 | 0.0.0.0/0 | 应用（可选） |
| TCP | 3306 | 0.0.0.0/0 | MySQL（仅内网） |

#### 1.3 购买 RDS 数据库（可选）

如果不想在 ECS 上运行 MySQL，可购买阿里云 RDS：

1. 进入 **RDS** → **实例**
2. 点击 **创建实例**
3. 选择 **MySQL 8.0**，配置如下：

| 项目 | 推荐值 |
|------|-------|
| 规格 | 1核2GB |
| 存储空间 | 20GB |
| 高可用版 | 否（成本考虑） |

**获取连接信息：**
- 内网地址（推荐）
- 外网地址（如需远程访问）

---

### 第二步：连接 ECS 并部署

#### 2.1 连接到 ECS

**使用 SSH 连接：**

```bash
# 获取 ECS 公网 IP
# 在阿里云控制台查看

# 连接（使用密钥对）
ssh -i your-key.pem ubuntu@your-eip

# 或使用密码连接
ssh ubuntu@your-eip
```

#### 2.2 安装依赖

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 验证安装
docker --version
docker-compose --version
```

#### 2.3 上传项目

```bash
# 本地执行
# 上传打包的项目
scp -i your-key.pem -r temp-file-storage-deploy.tar.gz ubuntu@your-eip:~

# 或使用 Git（推荐）
# 在 ECS 上克隆项目
git clone https://github.com/your-username/temp-file-storage.git
cd temp-file-storage
```

#### 2.4 配置环境变量

```bash
# 在 ECS 上
cd temp-file-storage

# 创建 .env 文件
nano .env
```

**填入以下内容：**

```env
# 数据库配置
# 如果使用本地 MySQL
DATABASE_URL=mysql://app:app123@localhost:3306/temp_file_storage

# 如果使用阿里云 RDS
# DATABASE_URL=mysql://admin:password@rm-xxx.mysql.rds.aliyuncs.com:3306/temp_file_storage

# OAuth
VITE_APP_ID=your_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im

# 文件存储
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your_server_api_key
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im
VITE_FRONTEND_FORGE_API_KEY=your_frontend_api_key

# 会话加密
JWT_SECRET=your_random_secret_key_min_32_chars

# 用户信息
OWNER_NAME=Admin
OWNER_OPEN_ID=your_owner_open_id

# 应用端口
APP_PORT=3000
```

#### 2.5 启动应用

```bash
# 方式一：使用 Docker Compose（推荐）
docker-compose up -d

# 查看日志
docker-compose logs -f app

# 方式二：使用一键安装脚本
bash install.sh
pnpm dev
```

#### 2.6 验证部署

```bash
# 查看容器状态
docker-compose ps

# 查看应用日志
docker-compose logs app

# 测试应用
curl http://localhost:3000

# 查看应用是否运行
curl http://your-eip:3000
```

---

### 第三步：配置域名和 HTTPS

#### 3.1 绑定域名

1. 登录 [阿里云控制台](https://console.aliyun.com)
2. 进入 **云解析 DNS**
3. 添加 A 记录：

| 项目 | 值 |
|------|-----|
| 主机记录 | @ 或 www |
| 记录类型 | A |
| 记录值 | ECS 公网 IP |
| TTL | 600 |

#### 3.2 配置 HTTPS（使用 Let's Encrypt）

```bash
# 在 ECS 上安装 Certbot
sudo apt install certbot python3-certbot-nginx -y

# 获取证书
sudo certbot certonly --standalone -d your-domain.com -d www.your-domain.com

# 证书位置
# /etc/letsencrypt/live/your-domain.com/

# 自动续期
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

#### 3.3 配置 Nginx 反向代理

```bash
# 安装 Nginx
sudo apt install nginx -y

# 创建配置文件
sudo nano /etc/nginx/sites-available/temp-file-storage
```

**填入以下配置：**

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    
    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    # SSL 证书
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # SSL 配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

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

## 📊 监控和维护

### 查看应用状态

```bash
# 查看容器日志
docker-compose logs -f app

# 查看数据库日志
docker-compose logs -f mysql

# 查看资源使用
docker stats

# 查看磁盘空间
df -h

# 查看内存使用
free -h
```

### 备份数据库

```bash
# 备份 MySQL 数据库
docker-compose exec mysql mysqldump -u app -papp123 temp_file_storage > backup.sql

# 恢复数据库
docker-compose exec -T mysql mysql -u app -papp123 temp_file_storage < backup.sql
```

### 更新应用

```bash
# 拉取最新代码
git pull origin main

# 重新构建和启动
docker-compose up -d --build

# 查看日志
docker-compose logs -f app
```

---

## 🔒 安全建议

1. **定期更新系统**
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```

2. **配置防火墙**
   ```bash
   sudo ufw enable
   sudo ufw allow 22/tcp
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   ```

3. **定期备份**
   ```bash
   # 每天凌晨2点备份
   0 2 * * * docker-compose exec -T mysql mysqldump -u app -papp123 temp_file_storage > /backup/$(date +\%Y\%m\%d).sql
   ```

4. **监控磁盘空间**
   ```bash
   # 清理 Docker 镜像和容器
   docker system prune -a
   ```

5. **启用日志轮转**
   ```bash
   # 防止日志文件过大
   docker-compose logs --tail 1000 app > app.log
   ```

---

## 🆘 常见问题

### Q: 如何查看应用是否正常运行？
```bash
curl https://your-domain.com
```

### Q: 如何重启应用？
```bash
docker-compose restart app
```

### Q: 如何查看数据库连接是否正常？
```bash
docker-compose exec mysql mysql -u app -papp123 -e "SELECT 1"
```

### Q: 如何增加存储空间？
1. 在阿里云控制台扩展 ECS 系统盘
2. 在 ECS 上执行：`sudo resize2fs /dev/vda1`

### Q: 如何处理 SSL 证书过期？
```bash
# Certbot 会自动续期，检查状态
sudo certbot renew --dry-run
```

---

## 📞 成本优化

| 项目 | 月费用 | 优化方案 |
|------|--------|--------|
| ECS | ¥50-100 | 使用突发性能实例 |
| RDS | ¥50-100 | 使用本地 MySQL |
| 带宽 | ¥50-200 | 按流量计费 |
| 域名 | ¥55/年 | 申请免费域名 |
| **总计** | **¥150-400/月** | **¥100-200/月** |

---

## ✅ 部署检查清单

- [ ] ECS 实例已创建
- [ ] 安全组已配置
- [ ] 数据库已创建
- [ ] Docker 已安装
- [ ] 项目已上传
- [ ] 环境变量已配置
- [ ] 应用已启动
- [ ] 域名已绑定
- [ ] HTTPS 已配置
- [ ] 应用可正常访问

---

**部署完成！访问你的域名即可使用。** 🎉
