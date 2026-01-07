#!/bin/bash

# ==========================================
# 临时文件存储平台 - 数据库初始化脚本
# 创建数据库并执行迁移
# ==========================================

set -e

# 颜色定义
GREEN='\033[0;32m'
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
  exit 1
}

print_info() {
  echo -e "${BLUE}ℹ️  $1${NC}"
}

main() {
  print_header "数据库初始化"

  # 第一步：检查环境变量
  print_header "第一步：检查环境变量"
  
  if [ ! -f ".env.production" ]; then
    print_error ".env.production 文件不存在，请先运行 deploy-simple.sh"
  fi
  
  # 加载环境变量
  export $(cat .env.production | grep -v '^#' | xargs)
  
  if [ -z "$DATABASE_URL" ]; then
    print_error "DATABASE_URL 未设置"
  fi
  
  print_success "环境变量已加载"
  print_info "数据库: $DATABASE_URL"

  # 第二步：生成迁移文件
  print_header "第二步：生成迁移文件"
  
  print_info "使用 Drizzle Kit 生成迁移..."
  pnpm drizzle-kit generate
  print_success "迁移文件已生成"

  # 第三步：执行迁移
  print_header "第三步：执行数据库迁移"
  
  print_info "执行迁移到数据库..."
  pnpm drizzle-kit migrate
  print_success "数据库迁移完成"

  # 第四步：验证表结构
  print_header "第四步：验证表结构"
  
  print_info "验证数据库表..."
  pnpm check
  print_success "表结构验证完成"

  # 完成
  print_header "✅ 数据库初始化完成！"
  
  echo "📊 已创建的表："
  echo "  • users - 用户表"
  echo "  • files - 文件元数据表"
  echo "  • shareLinks - 分享链接表"
  echo ""
  echo "📝 下一步："
  echo "  1. 启动应用: pnpm start"
  echo "  2. 访问应用: http://localhost:3000"
  echo "  3. 上传文件进行测试"
  echo ""
}

# 运行主程序
main "$@"
