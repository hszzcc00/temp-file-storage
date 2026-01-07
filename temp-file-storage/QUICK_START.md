# 🚀 快速开始指南

## 5分钟快速部署

### 方式一：本地部署（推荐新手）

```bash
# 1. 解压项目
tar -xzf temp-file-storage-deploy.tar.gz
cd temp-file-storage

# 2. 一键部署
bash deploy.sh

# 3. 配置环境变量
cp ENV_SETUP.md .env.local  # 根据指南填写

# 4. 启动服务
pnpm dev
# 访问 http://localhost:3000
```

---

### 方式二：Docker部署（推荐生产）

```bash
# 1. 解压项目
tar -xzf temp-file-storage-deploy.tar.gz
cd temp-file-storage

# 2. 配置环境
cp ENV_SETUP.md .env  # 根据指南填写

# 3. 启动所有服务（包括MySQL）
docker-compose up -d

# 4. 查看日志
docker-compose logs -f app

# 访问 http://localhost:3000
```

**停止服务：**
```bash
docker-compose down
```

---

## 📋 必需的环境变量

最少需要配置这些变量才能运行：

| 变量 | 说明 | 示例 |
|------|------|------|
| `DATABASE_URL` | 数据库连接 | `mysql://user:pass@localhost/db` |
| `VITE_APP_ID` | OAuth应用ID | 从Manus平台获取 |
| `JWT_SECRET` | 会话密钥 | 随机32字符 |
| `BUILT_IN_FORGE_API_KEY` | 文件存储密钥 | 从Manus平台获取 |

详细说明见 `ENV_SETUP.md`

---

## ✅ 验证部署成功

1. **访问首页**
   - 打开 http://localhost:3000
   - 看到孟菲斯风格界面 ✓

2. **登录测试**
   - 点击"立即开始"按钮
   - 用用户名登录（无需密码）✓

3. **上传测试**
   - 进入"上传"页面
   - 拖拽或选择文件上传 ✓

4. **查看文件**
   - 进入"仪表盘"
   - 看到已上传的文件和存储统计 ✓

---

## 🔧 常见问题

### 错误：找不到 pnpm
```bash
npm install -g pnpm
```

### 错误：数据库连接失败
- 检查 DATABASE_URL 是否正确
- 确保数据库服务运行中
- 对于Docker：确保MySQL容器已启动

### 错误：文件上传失败
- 检查 BUILT_IN_FORGE_API_KEY 是否有效
- 确保有足够的存储空间
- 查看应用日志获取详细错误

### 如何修改文件大小限制？
编辑 `server/routers.ts`：
```typescript
const MAX_FILE_SIZE = 500 * 1024 * 1024; // 改成你想要的大小
```

### 如何修改存储配额？
编辑 `drizzle/schema.ts`：
```typescript
storageQuota: bigint("storageQuota", { mode: "number" }).default(5368709120) // 5GB
```

---

## 📁 项目文件说明

| 文件 | 说明 |
|------|------|
| `deploy.sh` | 一键部署脚本 |
| `DEPLOYMENT.md` | 详细部署指南 |
| `ENV_SETUP.md` | 环境变量配置 |
| `Dockerfile` | Docker镜像配置 |
| `docker-compose.yml` | Docker Compose配置 |
| `package.json` | 项目依赖 |
| `drizzle/schema.ts` | 数据库表定义 |
| `server/routers.ts` | API路由 |
| `client/src/` | 前端代码 |

---

## 🎯 下一步

- [ ] 配置自定义域名
- [ ] 启用HTTPS
- [ ] 配置自动备份
- [ ] 设置定期清理任务
- [ ] 监控应用性能

---

## 📞 需要帮助？

1. 查看 `DEPLOYMENT.md` 获取详细说明
2. 查看 `ENV_SETUP.md` 配置环境变量
3. 检查应用日志：`pnpm dev 2>&1 | tee app.log`

---

**祝你部署顺利！** 🎉

如有问题，请检查日志输出或参考详细文档。
