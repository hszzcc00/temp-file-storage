#!/bin/bash

# ==========================================
# 临时文件存储平台 - 超简单一键部署脚本
# 不需要 Docker，直接在服务器上运行
# 使用方法: bash deploy-simple.sh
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
  exit 1
}

print_info() {
  echo -e "${BLUE}ℹ️  $1${NC}"
}

# 检查命令
command_exists() {
  command -v "$1" >/dev/null 2>&1
}

# 主程序
main() {
  print_header "临时文件存储平台 - 一键部署"

  # 第一步：检查环境
  print_header "第一步：检查环境"
  
  if ! command_exists node; then
    print_error "未找到 Node.js，请先安装 Node.js 18+"
  fi
  print_success "Node.js: $(node -v)"

  if ! command_exists npm; then
    print_error "未找到 npm"
  fi
  print_success "npm: $(npm -v)"

  # 安装 pnpm
  if ! command_exists pnpm; then
    print_info "正在安装 pnpm..."
    npm install -g pnpm
  fi
  print_success "pnpm: $(pnpm -v)"

  # 第二步：进入项目目录
  print_header "第二步：进入项目目录"
  
  PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  cd "$PROJECT_DIR"
  print_success "项目目录: $PROJECT_DIR"

  # 第三步：安装依赖
  print_header "第三步：安装依赖"
  
  print_info "安装项目依赖（这可能需要几分钟）..."
  pnpm install --frozen-lockfile
  print_success "依赖安装完成"

  # 第四步：配置环境变量
  print_header "第四步：配置环境变量"
  
  ENV_FILE="$PROJECT_DIR/.env.production"
  
  if [ -f "$ENV_FILE" ]; then
    print_info ".env.production 已存在，跳过配置"
  else
    print_info "生成环境变量文件..."
    
    # 生成随机 JWT 密钥
    if command_exists openssl; then
      JWT_SECRET=$(openssl rand -base64 32)
    else
      JWT_SECRET=$(head -c 32 /dev/urandom | base64)
    fi

    cat > "$ENV_FILE" << 'EOF'
# ==========================================
# 数据库配置 - 修改为你的数据库信息
# ==========================================
DATABASE_URL=mysql://root:password@localhost:3306/temp_file_storage

# ==========================================
# OAuth 认证 - 从 Manus 平台获取
# ==========================================
VITE_APP_ID=your_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im

# ==========================================
# 文件存储 - 从 Manus 平台获取
# ==========================================
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your_server_api_key
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im
VITE_FRONTEND_FORGE_API_KEY=your_frontend_api_key

# ==========================================
# 会话加密
# ==========================================
EOF
    
    echo "JWT_SECRET=$JWT_SECRET" >> "$ENV_FILE"
    
    cat >> "$ENV_FILE" << 'EOF'

# ==========================================
# 用户信息
# ==========================================
OWNER_NAME=Admin
OWNER_OPEN_ID=your_owner_open_id

# ==========================================
# 应用配置
# ==========================================
VITE_APP_TITLE=临时文件存储
VITE_APP_LOGO=/logo.svg
EOF

    print_success ".env.production 已创建"
    print_info "请编辑 $ENV_FILE 填入实际的配置信息"
    
    # 提示用户编辑
    echo ""
    echo "请按照以下步骤配置："
    echo "1. 编辑 .env.production 文件"
    echo "2. 填入数据库连接字符串"
    echo "3. 填入 OAuth 和文件存储的 API 密钥"
    echo ""
    read -p "配置完成后按 Enter 继续..."
  fi

  # 第五步：初始化数据库
  print_header "第五步：初始化数据库"
  
  print_info "生成数据库迁移文件..."
  pnpm drizzle-kit generate
  
  print_info "执行数据库迁移..."
  pnpm drizzle-kit migrate
  
  print_success "数据库初始化完成"

  # 第六步：构建项目
  print_header "第六步：构建项目"
  
  print_info "构建项目（这可能需要几分钟）..."
  pnpm build
  print_success "项目构建完成"

  # 第七步：启动应用
  print_header "第七步：启动应用"
  
  print_info "应用已准备就绪！"
  echo ""
  echo "启动方式："
  echo "  前台运行: pnpm start"
  echo "  后台运行: nohup pnpm start > app.log 2>&1 &"
  echo "  使用 PM2: pm2 start 'pnpm start' --name temp-file-storage"
  echo ""
  echo "访问地址: http://your-server-ip:3000"
  echo ""
  
  read -p "是否现在启动应用？(y/n) " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_info "启动应用..."
    pnpm start
  else
    print_info "跳过启动。你可以稍后手动运行 pnpm start"
  fi
}

# 运行主程序
main "$@"
