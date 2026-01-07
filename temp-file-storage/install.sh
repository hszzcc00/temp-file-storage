#!/bin/bash

# ==========================================
# 临时文件存储平台 - 一键安装脚本
# 支持: Linux, macOS, Docker
# 使用方法: bash install.sh
# ==========================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印函数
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

print_warning() {
  echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
  echo -e "${BLUE}ℹ️  $1${NC}"
}

# 检查命令是否存在
command_exists() {
  command -v "$1" >/dev/null 2>&1
}

# 生成随机字符串
generate_random() {
  if command_exists openssl; then
    openssl rand -base64 32
  elif command_exists python3; then
    python3 -c "import secrets; print(secrets.token_urlsafe(32))"
  else
    head -c 32 /dev/urandom | base64
  fi
}

# 主安装流程
main() {
  print_header "临时文件存储平台 - 一键安装"

  # 第一步: 检查环境
  print_header "第一步: 检查环境"
  
  if ! command_exists node; then
    print_error "未找到 Node.js"
    echo "请访问 https://nodejs.org 安装 Node.js 18+"
    exit 1
  fi
  print_success "Node.js: $(node -v)"

  if ! command_exists pnpm; then
    print_warning "未找到 pnpm，正在安装..."
    npm install -g pnpm
  fi
  print_success "pnpm: $(pnpm -v)"

  # 第二步: 获取项目目录
  print_header "第二步: 项目配置"
  
  PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  cd "$PROJECT_DIR"
  print_success "项目目录: $PROJECT_DIR"

  # 第三步: 安装依赖
  print_header "第三步: 安装依赖"
  
  print_info "安装项目依赖..."
  pnpm install --frozen-lockfile
  print_success "依赖安装完成"

  # 第四步: 环境变量配置
  print_header "第四步: 环境变量配置"
  
  ENV_FILE="$PROJECT_DIR/.env.local"
  
  if [ -f "$ENV_FILE" ]; then
    print_warning ".env.local 已存在"
    read -p "是否覆盖? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
      print_info "跳过环境变量配置"
      return 0
    fi
  fi

  print_info "正在生成环境变量..."

  # 数据库配置
  read -p "数据库主机 (默认: localhost): " DB_HOST
  DB_HOST=${DB_HOST:-localhost}
  
  read -p "数据库端口 (默认: 3306): " DB_PORT
  DB_PORT=${DB_PORT:-3306}
  
  read -p "数据库名称 (默认: temp_file_storage): " DB_NAME
  DB_NAME=${DB_NAME:-temp_file_storage}
  
  read -p "数据库用户 (默认: root): " DB_USER
  DB_USER=${DB_USER:-root}
  
  read -sp "数据库密码: " DB_PASSWORD
  echo

  # OAuth 配置
  print_info "\n请登录 https://manus.im 获取 OAuth 凭证"
  read -p "VITE_APP_ID: " VITE_APP_ID
  
  # 文件存储配置
  print_info "\n请从 Manus 平台获取文件存储 API 密钥"
  read -p "BUILT_IN_FORGE_API_KEY: " BUILT_IN_FORGE_API_KEY
  read -p "VITE_FRONTEND_FORGE_API_KEY: " VITE_FRONTEND_FORGE_API_KEY

  # 生成 JWT 密钥
  JWT_SECRET=$(generate_random)
  print_success "已生成 JWT_SECRET"

  # 用户信息
  read -p "应用所有者名称 (默认: Admin): " OWNER_NAME
  OWNER_NAME=${OWNER_NAME:-Admin}
  
  read -p "应用所有者 OpenID: " OWNER_OPEN_ID

  # 写入 .env.local
  cat > "$ENV_FILE" << EOF
# ==========================================
# 数据库配置
# ==========================================
DATABASE_URL=mysql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}

# ==========================================
# OAuth 认证
# ==========================================
VITE_APP_ID=${VITE_APP_ID}
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im

# ==========================================
# 文件存储
# ==========================================
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=${BUILT_IN_FORGE_API_KEY}
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im
VITE_FRONTEND_FORGE_API_KEY=${VITE_FRONTEND_FORGE_API_KEY}

# ==========================================
# 会话加密
# ==========================================
JWT_SECRET=${JWT_SECRET}

# ==========================================
# 用户信息
# ==========================================
OWNER_NAME=${OWNER_NAME}
OWNER_OPEN_ID=${OWNER_OPEN_ID}

# ==========================================
# 应用配置
# ==========================================
VITE_APP_TITLE=临时文件存储
VITE_APP_LOGO=/logo.svg
EOF

  print_success ".env.local 已创建"
  print_info "位置: $ENV_FILE"

  # 第五步: 数据库初始化
  print_header "第五步: 数据库初始化"
  
  read -p "是否初始化数据库? (y/n) " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_info "生成迁移文件..."
    pnpm drizzle-kit generate
    
    print_info "执行迁移..."
    pnpm drizzle-kit migrate
    
    print_success "数据库初始化完成"
  fi

  # 第六步: 构建项目
  print_header "第六步: 构建项目"
  
  read -p "是否构建项目? (y/n) " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_info "构建中..."
    pnpm build
    print_success "项目构建完成"
  fi

  # 完成
  print_header "✅ 安装完成！"
  
  echo "📝 下一步:"
  echo "  开发环境: pnpm dev"
  echo "  生产环境: pnpm start"
  echo ""
  echo "📖 文档:"
  echo "  快速开始: cat QUICK_START.md"
  echo "  部署指南: cat DEPLOYMENT.md"
  echo "  阿里云部署: cat ALIYUN_DEPLOYMENT.md"
  echo ""
  echo "🌐 访问地址: http://localhost:3000"
  echo ""
}

# 运行主程序
main "$@"
