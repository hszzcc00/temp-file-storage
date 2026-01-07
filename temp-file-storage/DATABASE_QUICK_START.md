# 🚀 数据库快速开始

## ⚡ 5分钟快速设置

### 第一步：安装 MySQL

**Ubuntu/Debian：**
```bash
sudo apt update
sudo apt install -y mysql-server
sudo systemctl start mysql
```

**macOS：**
```bash
brew install mysql
brew services start mysql
```

### 第二步：创建数据库

```bash
# 连接 MySQL
mysql -u root -p

# 执行以下命令
CREATE DATABASE temp_file_storage CHARACTER SET utf8mb4;
CREATE USER 'app'@'localhost' IDENTIFIED BY 'app123';
GRANT ALL PRIVILEGES ON temp_file_storage.* TO 'app'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 第三步：配置环境变量

编辑 `.env.production`：

```env
DATABASE_URL=mysql://app:app123@localhost:3306/temp_file_storage
```

### 第四步：初始化数据库

```bash
# 执行迁移
bash setup-database.sh

# 或手动执行
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

### 第五步：验证

```bash
# 验证数据库连接和表结构
bash verify-persistence.sh
```

**完成！** ✅

---

## 📊 数据库表说明

| 表名 | 用途 | 记录数 |
|------|------|--------|
| **users** | 存储用户信息 | 1+ |
| **files** | 存储文件元数据 | N |
| **shareLinks** | 存储分享链接 | N |

---

## 🔍 查看数据

```bash
# 查看用户
mysql -u app -papp123 temp_file_storage -e "SELECT id, name, email, storageUsed FROM users;"

# 查看文件
mysql -u app -papp123 temp_file_storage -e "SELECT id, filename, fileSize, uploadedAt FROM files;"

# 查看分享链接
mysql -u app -papp123 temp_file_storage -e "SELECT id, token, accessCount FROM shareLinks;"
```

---

## 💾 备份数据

```bash
# 备份
mysqldump -u app -papp123 temp_file_storage > backup.sql

# 恢复
mysql -u app -papp123 temp_file_storage < backup.sql
```

---

## 🆘 常见问题

### Q: 忘记了 MySQL 密码？

```bash
sudo systemctl stop mysql
sudo mysqld_safe --skip-grant-tables &
mysql -u root
FLUSH PRIVILEGES;
ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password';
EXIT;
```

### Q: 如何远程连接数据库？

编辑 `/etc/mysql/mysql.conf.d/mysqld.cnf`：

```ini
bind-address = 0.0.0.0
```

重启 MySQL：
```bash
sudo systemctl restart mysql
```

### Q: 数据库连接失败？

```bash
# 检查 MySQL 是否运行
sudo systemctl status mysql

# 检查连接
mysql -u app -papp123 -h localhost temp_file_storage -e "SELECT 1;"

# 查看日志
sudo tail -f /var/log/mysql/error.log
```

---

## 📖 完整指南

详见 `DATABASE_GUIDE.md`

---

**数据库已准备就绪！** 🎉
