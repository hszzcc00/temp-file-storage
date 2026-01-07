#!/bin/bash

# 临时文件存储平台 - 一键部署脚本
# 使用方法: bash deploy.sh

set -e

echo "🚀 临时文件存储平台 - 部署开始"
echo "================================"

# 检查必要工具
check_command() {
  if ! command -v $1 &> /dev/null; then
    echo "❌ 错误: 未找到 $1，请先安装"
    exit 1
  fi
}

echo "📋 检查环境..."
check_command "node"
check_command "pnpm"

# 获取项目目录
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

echo "✅ 环境检查完成"
echo ""

# 安装依赖
echo "📦 安装依赖..."
pnpm install --frozen-lockfile
echo "✅ 依赖安装完成"
echo ""

# 构建项目
echo "🔨 构建项目..."
pnpm build
echo "✅ 项目构建完成"
echo ""

# 数据库迁移
echo "🗄️  初始化数据库..."
pnpm db:push
echo "✅ 数据库初始化完成"
echo ""

echo "================================"
echo "✅ 部署完成！"
echo ""
echo "📝 环境变量配置:"
echo "   DATABASE_URL: 数据库连接字符串"
echo "   JWT_SECRET: 会话密钥"
echo "   VITE_APP_ID: OAuth应用ID"
echo "   OAUTH_SERVER_URL: OAuth服务器地址"
echo "   VITE_OAUTH_PORTAL_URL: OAuth登录门户"
echo "   BUILT_IN_FORGE_API_URL: 文件存储API地址"
echo "   BUILT_IN_FORGE_API_KEY: 文件存储API密钥"
echo ""
echo "🚀 启动服务:"
echo "   生产环境: npm start"
echo "   开发环境: npm run dev"
echo ""
