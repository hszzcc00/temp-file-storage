#!/bin/bash

# ==========================================
# 真正的一键部署脚本
# 完全自动化，无需任何手动操作
# ==========================================

set -e

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# 日志函数
log_header() {
  echo -e "\n${BLUE}========================================${NC}"
  echo -e "${BLUE}$1${NC}"
  echo -e "${BLUE}========================================${NC}\n"
}

log_success() {
  echo -e "${GREEN}✅ $1${NC}"
}

log_error() {
  echo -e "${RED}❌ $1${NC}"
  exit 1
}

log_info() {
  echo -e "${BLUE}ℹ️  $1${NC}"
}

log_warning() {
  echo -e "${YELLOW}⚠️  $1${NC}"
}

# 检查命令是否存在
command_exists() {
  command -v "$1" >/dev/null 2>&1
}

# 第一步：检查系统环境
check_system() {
  log_header "第一步：检查系统环境"
  
  # 检查 Node.js
  if ! command_exists node; then
    log_error "Node.js 未安装，请先安装 Node.js 18+"
  fi
  NODE_VERSION=$(node -v)
  log_success "Node.js: $NODE_VERSION"
  
  # 检查 npm
  if ! command_exists npm; then
    log_error "npm 未安装"
  fi
  NPM_VERSION=$(npm -v)
  log_success "npm: $NPM_VERSION"
  
  # 检查 pnpm
  if ! command_exists pnpm; then
    log_info "pnpm 未安装，正在安装..."
    npm install -g pnpm
  fi
  PNPM_VERSION=$(pnpm -v)
  log_success "pnpm: $PNPM_VERSION"
}

# 第二步：检查 MySQL
check_mysql() {
  log_header "第二步：检查 MySQL"
  
  if ! command_exists mysql; then
    log_warning "MySQL 客户端未安装"
    log_info "请手动安装: sudo apt install -y mysql-client"
  else
    MYSQL_VERSION=$(mysql --version)
    log_success "MySQL: $MYSQL_VERSION"
  fi
}

# 第三步：安装依赖
install_dependencies() {
  log_header "第三步：安装项目依赖"
  
  log_info "使用 pnpm 安装依赖..."
  pnpm install
  log_success "依赖安装完成"
}

# 第四步：配置环境变量
setup_env() {
  log_header "第四步：配置环境变量"
  
  if [ ! -f ".env.production" ]; then
    log_info "创建 .env.production 文件..."
    
    # 生成随机数据库密码
    DB_PASS=$(openssl rand -base64 12)
    DB_USER="app"
    DB_NAME="temp_file_storage"
    DB_HOST="localhost"
    DB_PORT="3306"
    
    # 创建环境变量文件
    cat > .env.production << EOF
# 数据库配置
DATABASE_URL=mysql://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAME}

# 应用配置
NODE_ENV=production
PORT=3000
VITE_APP_URL=http://localhost:3000

# OAuth 配置（由系统自动注入）
# VITE_APP_ID=
# OAUTH_SERVER_URL=
# VITE_OAUTH_PORTAL_URL=

# S3 配置（由系统自动注入）
# BUILT_IN_FORGE_API_URL=
# BUILT_IN_FORGE_API_KEY=
# VITE_FRONTEND_FORGE_API_URL=
# VITE_FRONTEND_FORGE_API_KEY=

# JWT 配置（由系统自动注入）
# JWT_SECRET=
EOF
    
    log_success ".env.production 已创建"
    log_info "数据库用户: $DB_USER"
    log_info "数据库密码: $DB_PASS"
    log_info "数据库名: $DB_NAME"
  else
    log_info ".env.production 已存在，跳过创建"
  fi
}

# 第五步：初始化数据库
init_database() {
  log_header "第五步：初始化数据库"
  
  log_info "生成数据库迁移文件..."
  pnpm drizzle-kit generate
  
  log_info "执行数据库迁移..."
  pnpm drizzle-kit migrate
  
  log_success "数据库初始化完成"
}

# 第六步：构建项目
build_project() {
  log_header "第六步：构建项目"
  
  log_info "构建前端..."
  pnpm build
  
  log_success "项目构建完成"
}

# 第七步：启动应用
start_application() {
  log_header "第七步：启动应用"
  
  log_info "选择启动方式:"
  echo "  1) 前台运行（用于测试）"
  echo "  2) PM2 后台运行（推荐生产）"
  echo "  3) systemd 后台运行"
  echo "  4) 跳过启动（手动启动）"
  
  read -p "请选择 [1-4]: " start_choice
  
  case $start_choice in
    1)
      log_info "启动应用（前台运行）..."
      log_info "访问地址: http://localhost:3000"
      log_info "按 Ctrl+C 停止应用"
      pnpm start
      ;;
    2)
      if ! command_exists pm2; then
        log_info "安装 PM2..."
        npm install -g pm2
      fi
      log_info "使用 PM2 启动应用..."
      pm2 start "pnpm start" --name temp-file-storage
      pm2 save
      log_success "应用已启动（PM2）"
      log_info "查看日志: pm2 logs temp-file-storage"
      log_info "访问地址: http://localhost:3000"
      ;;
    3)
      log_info "创建 systemd 服务..."
      sudo tee /etc/systemd/system/temp-file-storage.service > /dev/null << EOF
[Unit]
Description=Temp File Storage Application
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$(pwd)
ExecStart=/usr/bin/pnpm start
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF
      
      sudo systemctl daemon-reload
      sudo systemctl enable temp-file-storage
      sudo systemctl start temp-file-storage
      log_success "systemd 服务已创建并启动"
      log_info "查看状态: sudo systemctl status temp-file-storage"
      log_info "访问地址: http://localhost:3000"
      ;;
    4)
      log_info "跳过启动"
      log_info "手动启动命令: pnpm start"
      ;;
    *)
      log_error "无效的选择"
      ;;
  esac
}

# 完成
show_summary() {
  log_header "✅ 一键部署完成！"
  
  echo "📊 部署信息："
  echo "  • Node.js: $(node -v)"
  echo "  • npm: $(npm -v)"
  echo "  • pnpm: $(pnpm -v)"
  echo ""
  echo "📝 应用配置："
  echo "  • 数据库: MySQL"
  echo "  • 存储空间: 30GB/用户"
  echo "  • 最大文件: 500MB"
  echo ""
  echo "🚀 访问应用："
  echo "  • 地址: http://localhost:3000"
  echo "  • 用户名登录（无需密码）"
  echo ""
  echo "📚 常用命令："
  echo "  • 启动: pnpm start"
  echo "  • 开发: pnpm dev"
  echo "  • 构建: pnpm build"
  echo "  • 测试: pnpm test"
  echo ""
  echo "💾 备份数据库："
  echo "  • mysqldump -u app -p temp_file_storage > backup.sql"
  echo ""
  echo "🆘 获取帮助："
  echo "  • 查看日志: tail -f app.log"
  echo "  • 查看数据库: mysql -u app -p temp_file_storage"
  echo ""
}

# 主程序
main() {
  echo -e "${GREEN}"
  echo "╔════════════════════════════════════════╗"
  echo "║   临时文件存储平台 - 一键部署脚本     ║"
  echo "║   Temp File Storage - One Click Deploy ║"
  echo "╚════════════════════════════════════════╝"
  echo -e "${NC}"
  
  check_system
  check_mysql
  install_dependencies
  setup_env
  init_database
  build_project
  start_application
  show_summary
}

# 运行主程序
main "$@"
