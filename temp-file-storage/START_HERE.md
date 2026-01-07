# 🚀 开始部署 - 快速导航

欢迎使用临时文件存储平台！本文档将引导你快速部署到阿里云并对外发布。

---

## 📚 文档导航

### 🏠 本地开发

- **[QUICK_START.md](./QUICK_START.md)** - 5分钟快速开始
  - 本地部署
  - Docker 部署
  - 环境配置

### 🌐 阿里云部署

- **[ALIYUN_DEPLOYMENT.md](./ALIYUN_DEPLOYMENT.md)** - 完整部署指南
  - 购买 ECS 实例
  - 安装 Docker
  - 配置 HTTPS
  - 监控和维护

### 🔗 域名配置

- **[FREE_DOMAIN.md](./FREE_DOMAIN.md)** - 免费域名申请
  - Freenom 申请（最快）
  - EU.org 申请（最稳定）
  - 阿里云 DNS 配置

### ⚙️ 环境变量

- **[ENV_SETUP.md](./ENV_SETUP.md)** - 环境变量详解
  - 数据库配置
  - OAuth 认证
  - 文件存储
  - 会话加密

---

## 🎯 三种部署方案

### 方案一：本地开发（推荐新手）

**时间：** 5分钟  
**成本：** 免费  
**适用场景：** 学习、测试、开发

```bash
# 1. 一键安装
bash install.sh

# 2. 启动应用
pnpm dev

# 3. 访问
http://localhost:3000
```

👉 详见 [QUICK_START.md](./QUICK_START.md)

---

### 方案二：Docker 本地部署（推荐测试）

**时间：** 10分钟  
**成本：** 免费  
**适用场景：** 测试、演示、小规模使用

```bash
# 1. 配置环境
cp ENV_SETUP.md .env

# 2. 启动服务
docker-compose up -d

# 3. 访问
http://localhost:3000
```

👉 详见 [QUICK_START.md](./QUICK_START.md)

---

### 方案三：阿里云部署（推荐生产）

**时间：** 30分钟  
**成本：** ¥100-200/月  
**适用场景：** 对外发布、生产环境

**步骤：**

1. **购买阿里云资源**（5分钟）
   - ECS 实例
   - RDS 数据库（可选）
   - 安全组配置

2. **部署应用**（10分钟）
   - 连接 ECS
   - 安装 Docker
   - 启动应用

3. **申请免费域名**（5分钟）
   - Freenom 或 EU.org
   - 配置 DNS
   - 绑定到 ECS

4. **配置 HTTPS**（5分钟）
   - Let's Encrypt 证书
   - Nginx 反向代理

👉 详见 [ALIYUN_DEPLOYMENT.md](./ALIYUN_DEPLOYMENT.md)

---

## 📋 快速检查清单

### 本地开发

- [ ] 安装了 Node.js 18+
- [ ] 安装了 pnpm
- [ ] 运行 `bash install.sh`
- [ ] 配置了 `.env.local`
- [ ] 运行 `pnpm dev`
- [ ] 访问 http://localhost:3000

### Docker 部署

- [ ] 安装了 Docker
- [ ] 安装了 Docker Compose
- [ ] 配置了 `.env`
- [ ] 运行 `docker-compose up -d`
- [ ] 查看日志无错误
- [ ] 访问 http://localhost:3000

### 阿里云部署

- [ ] 购买了 ECS 实例
- [ ] 配置了安全组
- [ ] 连接到 ECS
- [ ] 安装了 Docker
- [ ] 上传了项目
- [ ] 配置了 `.env`
- [ ] 启动了应用
- [ ] 申请了免费域名
- [ ] 配置了 DNS
- [ ] 配置了 HTTPS
- [ ] 访问 https://your-domain.com

---

## 🆘 常见问题速查

### 环境问题

**Q: 找不到 pnpm**
```bash
npm install -g pnpm
```

**Q: Node.js 版本太低**
```bash
# 访问 https://nodejs.org 升级到 18+
```

### 数据库问题

**Q: 数据库连接失败**
- 检查 DATABASE_URL 是否正确
- 确保 MySQL 服务运行中
- 检查防火墙设置

**Q: 迁移失败**
```bash
pnpm db:push
```

### 部署问题

**Q: Docker 容器无法启动**
```bash
docker-compose logs app
```

**Q: 应用无法访问**
- 检查 ECS 安全组是否开放 80/443
- 检查 Nginx 配置
- 查看应用日志

### 域名问题

**Q: DNS 不生效**
- 等待 5-48 小时
- 使用 `nslookup` 检查
- 确认 A 记录已添加

**Q: HTTPS 证书错误**
```bash
sudo certbot renew
```

---

## 📞 获取帮助

### 文档资源

- 项目文档：查看 `DEPLOYMENT.md`
- 数据库文档：https://orm.drizzle.team
- tRPC 文档：https://trpc.io
- Docker 文档：https://docs.docker.com
- Nginx 文档：https://nginx.org/docs

### 常用命令

```bash
# 查看应用日志
docker-compose logs -f app

# 重启应用
docker-compose restart app

# 停止应用
docker-compose down

# 进入应用容器
docker-compose exec app bash

# 查看数据库
docker-compose exec mysql mysql -u app -papp123
```

---

## 🎓 学习路径

### 初级（本地开发）

1. 阅读 [QUICK_START.md](./QUICK_START.md)
2. 运行 `bash install.sh`
3. 运行 `pnpm dev`
4. 在浏览器中测试功能

### 中级（Docker 部署）

1. 阅读 [QUICK_START.md](./QUICK_START.md) 的 Docker 部分
2. 配置 `.env` 文件
3. 运行 `docker-compose up -d`
4. 查看日志和监控

### 高级（阿里云生产部署）

1. 阅读 [ALIYUN_DEPLOYMENT.md](./ALIYUN_DEPLOYMENT.md)
2. 购买阿里云资源
3. 部署应用
4. 申请域名并配置 DNS
5. 配置 HTTPS
6. 监控和维护

---

## 🎯 推荐部署流程

### 第一天：本地测试

```bash
# 1. 安装依赖
bash install.sh

# 2. 启动开发服务
pnpm dev

# 3. 在浏览器测试
# http://localhost:3000
```

### 第二天：Docker 测试

```bash
# 1. 配置环境
cp ENV_SETUP.md .env

# 2. 启动容器
docker-compose up -d

# 3. 验证运行
docker-compose ps
```

### 第三天：阿里云部署

```bash
# 1. 购买 ECS 和数据库
# （在阿里云控制台操作）

# 2. 连接到 ECS 并部署
ssh ubuntu@your-eip
bash install.sh
docker-compose up -d

# 3. 申请免费域名
# （按照 FREE_DOMAIN.md 操作）

# 4. 配置 DNS 和 HTTPS
# （按照 ALIYUN_DEPLOYMENT.md 操作）
```

---

## 💡 最佳实践

### 开发阶段

- 使用本地开发环境
- 定期提交代码
- 编写测试用例
- 记录 API 文档

### 测试阶段

- 使用 Docker Compose
- 测试所有功能
- 检查性能
- 验证安全性

### 生产阶段

- 使用阿里云部署
- 启用 HTTPS
- 定期备份
- 监控日志
- 自动续期证书

---

## 🚀 立即开始

选择你的部署方案：

1. **本地开发？** → 👉 [QUICK_START.md](./QUICK_START.md)
2. **Docker 部署？** → 👉 [QUICK_START.md](./QUICK_START.md)
3. **阿里云部署？** → 👉 [ALIYUN_DEPLOYMENT.md](./ALIYUN_DEPLOYMENT.md)
4. **需要域名？** → 👉 [FREE_DOMAIN.md](./FREE_DOMAIN.md)

---

**祝你部署顺利！如有问题，请查阅相关文档或检查日志。** 🎉

---

## 📊 部署成本对比

| 方案 | 初始成本 | 月成本 | 适用场景 |
|------|---------|--------|---------|
| 本地开发 | 免费 | 免费 | 学习、测试 |
| Docker | 免费 | 免费 | 演示、小规模 |
| 阿里云 | ¥0 | ¥100-200 | 生产、对外发布 |

---

## 📈 性能指标

| 指标 | 本地 | Docker | 阿里云 |
|------|------|--------|--------|
| 响应时间 | <100ms | <100ms | <200ms |
| 并发用户 | 10 | 50 | 1000+ |
| 可用性 | 开发中 | 测试 | 99.9% |
| 备份 | 手动 | 手动 | 自动 |

---

**现在就开始吧！** 🚀
