# 📊 数据库管理和持久化指南

## 🎯 概述

本应用使用 **MySQL 8.0+** 作为数据库，通过 **Drizzle ORM** 进行数据操作。所有用户数据、文件元数据、分享链接都持久化存储在数据库中。

---

## 📋 数据库表结构

### 1. users 表（用户表）

存储用户信息和存储配额。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键，自增 |
| openId | VARCHAR(64) | OAuth 用户ID，唯一 |
| name | TEXT | 用户名 |
| email | VARCHAR(320) | 邮箱 |
| loginMethod | VARCHAR(64) | 登录方式 |
| role | ENUM | 角色（user/admin） |
| storageQuota | BIGINT | 存储配额（字节） |
| storageUsed | BIGINT | 已使用存储（字节） |
| createdAt | TIMESTAMP | 创建时间 |
| updatedAt | TIMESTAMP | 更新时间 |
| lastSignedIn | TIMESTAMP | 最后登录时间 |

**默认配额：** 5GB (5368709120 字节)

### 2. files 表（文件表）

存储上传文件的元数据。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键，自增 |
| userId | INT | 上传者ID |
| filename | VARCHAR(255) | 文件名 |
| fileSize | BIGINT | 文件大小（字节） |
| mimeType | VARCHAR(127) | MIME类型 |
| fileKey | VARCHAR(512) | S3文件键 |
| url | TEXT | S3公开URL |
| uploadedAt | TIMESTAMP | 上传时间 |
| expiresAt | TIMESTAMP | 过期时间（可空） |
| deleted | INT | 软删除标志 |

**特点：**
- 支持文件自动过期
- 支持软删除（不真正删除）
- 存储S3文件引用

### 3. shareLinks 表（分享链接表）

存储临时分享链接信息。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键，自增 |
| fileId | INT | 文件ID |
| token | VARCHAR(64) | 分享令牌，唯一 |
| expiresAt | TIMESTAMP | 链接过期时间（可空） |
| maxAccessCount | INT | 最大访问次数（可空） |
| accessCount | INT | 当前访问次数 |
| createdAt | TIMESTAMP | 创建时间 |

**特点：**
- 支持有效期限制
- 支持访问次数限制
- 自动计数访问

---

## 🚀 数据库初始化

### 第一步：安装 MySQL

**Ubuntu/Debian：**
```bash
sudo apt update
sudo apt install -y mysql-server

# 启动 MySQL
sudo systemctl start mysql
sudo systemctl enable mysql
```

**macOS（使用 Homebrew）：**
```bash
brew install mysql
brew services start mysql
```

**Docker：**
```bash
docker run -d \
  --name mysql \
  -e MYSQL_ROOT_PASSWORD=root123 \
  -e MYSQL_DATABASE=temp_file_storage \
  -p 3306:3306 \
  mysql:8.0
```

### 第二步：创建数据库和用户

```bash
# 连接 MySQL
mysql -u root -p

# 执行以下 SQL
CREATE DATABASE temp_file_storage CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER 'app'@'localhost' IDENTIFIED BY 'app123';

GRANT ALL PRIVILEGES ON temp_file_storage.* TO 'app'@'localhost';

FLUSH PRIVILEGES;

EXIT;
```

### 第三步：配置环境变量

编辑 `.env.production`：

```env
# 本地 MySQL
DATABASE_URL=mysql://app:app123@localhost:3306/temp_file_storage

# 或远程 MySQL
DATABASE_URL=mysql://app:app123@your-mysql-host:3306/temp_file_storage

# 或 Docker MySQL
DATABASE_URL=mysql://root:root123@mysql:3306/temp_file_storage
```

### 第四步：执行数据库迁移

```bash
# 方式一：使用初始化脚本
bash setup-database.sh

# 方式二：手动执行
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

---

## 💾 数据持久化验证

### 验证用户数据持久化

```bash
# 连接数据库
mysql -u app -papp123 temp_file_storage

# 查看用户
SELECT id, name, email, storageUsed, storageQuota FROM users;

# 查看文件
SELECT id, userId, filename, fileSize, uploadedAt FROM files;

# 查看分享链接
SELECT id, fileId, token, accessCount FROM shareLinks;
```

### 查看表结构

```bash
# 查看所有表
SHOW TABLES;

# 查看表结构
DESCRIBE users;
DESCRIBE files;
DESCRIBE shareLinks;
```

---

## 🔄 数据库备份和恢复

### 备份数据库

```bash
# 备份整个数据库
mysqldump -u app -papp123 temp_file_storage > backup.sql

# 备份特定表
mysqldump -u app -papp123 temp_file_storage users files > backup_files.sql

# 备份为压缩文件
mysqldump -u app -papp123 temp_file_storage | gzip > backup-$(date +%Y%m%d).sql.gz
```

### 恢复数据库

```bash
# 恢复整个数据库
mysql -u app -papp123 temp_file_storage < backup.sql

# 恢复压缩备份
gunzip < backup-20240107.sql.gz | mysql -u app -papp123 temp_file_storage
```

### 自动备份脚本

创建 `backup-database.sh`：

```bash
#!/bin/bash

BACKUP_DIR="/home/ubuntu/backups"
DB_NAME="temp_file_storage"
DB_USER="app"
DB_PASS="app123"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# 备份数据库
mysqldump -u $DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# 删除7天前的备份
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete

echo "✅ 备份完成: $BACKUP_DIR/backup_$DATE.sql.gz"
```

**设置定时备份（每天凌晨2点）：**

```bash
# 编辑 crontab
crontab -e

# 添加以下行
0 2 * * * bash /home/ubuntu/temp-file-storage/backup-database.sh
```

---

## 📊 数据库监控

### 查看数据库大小

```bash
# 查看单个数据库大小
SELECT 
  table_schema AS 'Database',
  ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS 'Size (MB)'
FROM information_schema.tables
WHERE table_schema = 'temp_file_storage'
GROUP BY table_schema;

# 查看表大小
SELECT 
  table_name,
  ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Size (MB)'
FROM information_schema.tables
WHERE table_schema = 'temp_file_storage'
ORDER BY (data_length + index_length) DESC;
```

### 查看连接数

```bash
# 当前连接数
SHOW PROCESSLIST;

# 最大连接数
SHOW VARIABLES LIKE 'max_connections';

# 修改最大连接数
SET GLOBAL max_connections = 1000;
```

### 查看慢查询

```bash
# 启用慢查询日志
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;

# 查看慢查询日志位置
SHOW VARIABLES LIKE 'slow_query_log_file';
```

---

## 🔒 数据库安全

### 修改 root 密码

```bash
# 连接 MySQL
mysql -u root

# 修改密码
ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password';
FLUSH PRIVILEGES;
EXIT;
```

### 创建只读用户

```bash
# 创建只读用户
CREATE USER 'readonly'@'localhost' IDENTIFIED BY 'readonly123';

# 授予只读权限
GRANT SELECT ON temp_file_storage.* TO 'readonly'@'localhost';

FLUSH PRIVILEGES;
```

### 配置远程访问

```bash
# 允许远程连接
GRANT ALL PRIVILEGES ON temp_file_storage.* TO 'app'@'%' IDENTIFIED BY 'app123';

FLUSH PRIVILEGES;

# 编辑 MySQL 配置文件
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf

# 修改 bind-address
bind-address = 0.0.0.0

# 重启 MySQL
sudo systemctl restart mysql
```

---

## 🗑️ 数据清理

### 删除过期文件

```bash
# 查看过期文件
SELECT * FROM files WHERE expiresAt < NOW() AND deleted = 0;

# 标记为删除
UPDATE files SET deleted = 1 WHERE expiresAt < NOW() AND deleted = 0;

# 真正删除（谨慎操作）
DELETE FROM files WHERE expiresAt < NOW() AND deleted = 1;
```

### 删除过期分享链接

```bash
# 查看过期链接
SELECT * FROM shareLinks WHERE expiresAt < NOW();

# 删除过期链接
DELETE FROM shareLinks WHERE expiresAt < NOW();
```

### 清理无效用户

```bash
# 查看30天未登录的用户
SELECT * FROM users WHERE lastSignedIn < DATE_SUB(NOW(), INTERVAL 30 DAY);

# 删除无效用户（谨慎操作）
DELETE FROM users WHERE lastSignedIn < DATE_SUB(NOW(), INTERVAL 365 DAY);
```

---

## 🔧 常见问题

### Q: 如何检查数据库连接？

```bash
# 测试连接
mysql -u app -papp123 -h localhost temp_file_storage -e "SELECT 1;"

# 如果成功会输出 1
```

### Q: 如何导出数据为 CSV？

```bash
# 导出用户数据
SELECT * FROM users 
INTO OUTFILE '/tmp/users.csv'
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n';

# 查看导出文件
cat /tmp/users.csv
```

### Q: 如何导入 CSV 数据？

```bash
# 导入数据
LOAD DATA LOCAL INFILE '/tmp/users.csv'
INTO TABLE users
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n';
```

### Q: 如何修复表？

```bash
# 检查表
CHECK TABLE users;

# 修复表
REPAIR TABLE users;
```

### Q: 如何优化表？

```bash
# 优化表（释放空间）
OPTIMIZE TABLE users;
OPTIMIZE TABLE files;
OPTIMIZE TABLE shareLinks;
```

---

## 📈 性能优化

### 添加索引

```bash
# 为常用查询字段添加索引
ALTER TABLE files ADD INDEX idx_userId (userId);
ALTER TABLE files ADD INDEX idx_uploadedAt (uploadedAt);
ALTER TABLE shareLinks ADD INDEX idx_fileId (fileId);
ALTER TABLE shareLinks ADD INDEX idx_token (token);
```

### 查看现有索引

```bash
SHOW INDEX FROM users;
SHOW INDEX FROM files;
SHOW INDEX FROM shareLinks;
```

### 分析查询性能

```bash
# 分析查询
EXPLAIN SELECT * FROM files WHERE userId = 1;

# 查看查询计划
EXPLAIN FORMAT=JSON SELECT * FROM files WHERE userId = 1;
```

---

## ✅ 数据库检查清单

- [ ] MySQL 已安装并运行
- [ ] 数据库已创建
- [ ] 用户已创建
- [ ] 环境变量已配置
- [ ] 迁移已执行
- [ ] 表结构已验证
- [ ] 备份脚本已设置
- [ ] 防火墙已配置
- [ ] 定期备份已启用

---

## 📞 获取帮助

**查看数据库日志：**
```bash
sudo tail -f /var/log/mysql/error.log
```

**重启 MySQL：**
```bash
sudo systemctl restart mysql
```

**检查 MySQL 状态：**
```bash
sudo systemctl status mysql
```

---

**数据库已准备就绪！所有数据都会持久化存储。** 💾
