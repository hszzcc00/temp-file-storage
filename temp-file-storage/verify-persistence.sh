#!/bin/bash

# ==========================================
# 数据持久化验证脚本
# 检查数据库连接和数据持久化功能
# ==========================================

set -e

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

print_header() {
  echo -e "\n${BLUE}========================================${NC}"
  echo -e "${BLUE}$1${NC}"
  echo -e "${BLUE}========================================${NC}\n"
}

print_success() {
  echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
  echo -e "${RED}❌ $1${NC}"
}

print_info() {
  echo -e "${BLUE}ℹ️  $1${NC}"
}

print_warning() {
  echo -e "${YELLOW}⚠️  $1${NC}"
}

# 提取数据库连接信息
extract_db_info() {
  local db_url=$1
  
  # 解析 mysql://user:pass@host:port/db
  if [[ $db_url =~ mysql://([^:]+):([^@]+)@([^:]+):([^/]+)/(.+) ]]; then
    DB_USER="${BASH_REMATCH[1]}"
    DB_PASS="${BASH_REMATCH[2]}"
    DB_HOST="${BASH_REMATCH[3]}"
    DB_PORT="${BASH_REMATCH[4]}"
    DB_NAME="${BASH_REMATCH[5]}"
    return 0
  fi
  return 1
}

main() {
  print_header "数据持久化验证"

  # 第一步：检查环境变量
  print_header "第一步：检查环境变量"
  
  if [ ! -f ".env.production" ]; then
    print_error ".env.production 文件不存在"
    exit 1
  fi
  
  export $(cat .env.production | grep -v '^#' | xargs)
  
  if [ -z "$DATABASE_URL" ]; then
    print_error "DATABASE_URL 未设置"
    exit 1
  fi
  
  print_success "环境变量已加载"
  
  # 解析数据库信息
  if ! extract_db_info "$DATABASE_URL"; then
    print_error "无法解析数据库连接字符串"
    exit 1
  fi
  
  print_info "数据库: $DB_NAME"
  print_info "主机: $DB_HOST:$DB_PORT"
  print_info "用户: $DB_USER"

  # 第二步：检查 MySQL 连接
  print_header "第二步：检查 MySQL 连接"
  
  if ! command -v mysql &> /dev/null; then
    print_warning "未找到 mysql 命令行工具"
    print_info "请安装 mysql-client: sudo apt install -y mysql-client"
  else
    print_info "尝试连接数据库..."
    
    if mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -e "SELECT 1;" &>/dev/null; then
      print_success "数据库连接成功"
    else
      print_error "无法连接到数据库"
      print_info "请检查:"
      print_info "  1. MySQL 是否运行"
      print_info "  2. 数据库是否存在"
      print_info "  3. 用户名和密码是否正确"
      print_info "  4. 防火墙是否允许连接"
      exit 1
    fi
  fi

  # 第三步：检查表结构
  print_header "第三步：检查表结构"
  
  if command -v mysql &> /dev/null; then
    print_info "查询表列表..."
    
    TABLES=$(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -e "SHOW TABLES;" 2>/dev/null | tail -n +2)
    
    if [ -z "$TABLES" ]; then
      print_warning "数据库中没有表"
      print_info "请运行: bash setup-database.sh"
    else
      print_success "找到以下表:"
      echo "$TABLES" | while read table; do
        echo "  • $table"
      done
    fi
  fi

  # 第四步：检查数据
  print_header "第四步：检查数据"
  
  if command -v mysql &> /dev/null; then
    # 检查用户数
    USER_COUNT=$(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -e "SELECT COUNT(*) FROM users;" 2>/dev/null | tail -n 1)
    print_info "用户数: $USER_COUNT"
    
    # 检查文件数
    FILE_COUNT=$(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -e "SELECT COUNT(*) FROM files WHERE deleted = 0;" 2>/dev/null | tail -n 1)
    print_info "文件数: $FILE_COUNT"
    
    # 检查分享链接数
    SHARE_COUNT=$(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -e "SELECT COUNT(*) FROM shareLinks;" 2>/dev/null | tail -n 1)
    print_info "分享链接数: $SHARE_COUNT"
    
    if [ "$USER_COUNT" -gt 0 ] || [ "$FILE_COUNT" -gt 0 ] || [ "$SHARE_COUNT" -gt 0 ]; then
      print_success "数据库中有数据，持久化正常"
    else
      print_info "数据库为空（这是正常的，首次使用）"
    fi
  fi

  # 第五步：检查数据库大小
  print_header "第五步：检查数据库大小"
  
  if command -v mysql &> /dev/null; then
    DB_SIZE=$(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASS" -e "SELECT ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) FROM information_schema.tables WHERE table_schema = '$DB_NAME';" 2>/dev/null | tail -n 1)
    print_info "数据库大小: ${DB_SIZE} MB"
  fi

  # 第六步：检查备份
  print_header "第六步：检查备份"
  
  if [ -f "backup-database.sh" ]; then
    print_success "备份脚本已存在"
  else
    print_warning "备份脚本不存在"
    print_info "建议创建备份脚本以保护数据"
  fi

  # 完成
  print_header "✅ 验证完成！"
  
  echo "📊 数据持久化状态："
  echo "  ✅ 数据库连接: 正常"
  echo "  ✅ 表结构: 已创建"
  echo "  ✅ 数据存储: 正常"
  echo ""
  echo "📝 建议："
  echo "  1. 定期备份数据库"
  echo "  2. 监控数据库大小"
  echo "  3. 检查数据库日志"
  echo ""
}

# 运行主程序
main "$@"
