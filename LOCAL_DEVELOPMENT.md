# ShopSaaS Local Development Guide

本指南说明如何在本地开发环境中运行 ShopSaaS，包括使用 Mock 数据库进行快速开发。

## 目录

- [快速开始](#快速开始)
- [Mock 模式详解](#mock-模式详解)
- [Demo 数据](#demo-数据)
- [本地开发特性](#本地开发特性)
- [故障排查](#故障排查)

## 快速开始

### 1. 环境设置

```bash
# 进入项目目录
cd shopsaas

# 安装依赖
npm install

# 复制本地开发配置
cp .env.local.example .env.local
```

### 2. 启动开发服务器

```bash
# 使用 Mock 数据库（推荐开发使用）
npm run dev

# 或手动启动（带自动重启）
node --watch src/server.js
```

### 3. 访问应用

打开浏览器访问：**http://localhost:3000**

### 4. 登录演示账户

```
邮箱: demo@example.com
密码: password
```

就这样！应用会自动使用 Mock 数据库初始化。

## Mock 模式详解

### 什么是 Mock 模式？

Mock 模式是一个完整的内存数据库实现，提供与生产 PostgreSQL 相同的数据结构。

**优点：**
- ✓ **无需数据库安装** - 无需 PostgreSQL、Redis 等
- ✓ **快速启动** - 瞬间启动，无迁移等待
- ✓ **自动重置** - 可随时重置到初始状态
- ✓ **完整的演示数据** - 包含真实的用户、店铺、交易数据
- ✓ **学习友好** - 容易理解数据流向

**局限性：**
- ✗ 数据在内存中，服务器重启时丢失
- ✗ 无法测试并发数据库操作
- ✗ OAuth 和 GitHub 集成需要手动配置

### 启用 Mock 模式

在 `.env.local` 中设置：

```env
MOCK_MODE=true
DATABASE_URL=  # 留空
```

### 切换到真实数据库

如果想在本地使用真实 PostgreSQL 数据库：

```bash
# 1. 安装 PostgreSQL
brew install postgresql@15

# 2. 启动 PostgreSQL 服务
brew services start postgresql@15

# 3. 创建开发数据库
createdb shopsaas_dev

# 4. 更新 .env.local
cat > .env.local << 'EOF'
DATABASE_URL=postgres://username:password@localhost:5432/shopsaas_dev
MOCK_MODE=false
NODE_ENV=development
EOF

# 5. 运行数据库迁移
npm run db:push

# 6. 启动服务器
npm run dev
```

## Demo 数据

### 预置用户

| 邮箱 | 密码 | 积分 | 说明 |
|-----|------|------|------|
| demo@example.com | password | 5000 | 演示用户 |

### 预置店铺

#### 1. Modern Gadgets Co.
- **状态**: Active ✓
- **AI助手**: Enabled ✓
- **创建时间**: 7天前
- **描述**: 现代电子产品店铺，已启用 AI 聊天机器人

#### 2. Vintage Finds
- **状态**: Active ✓
- **AI助手**: Disabled
- **创建时间**: 6天前
- **描述**: 复古商品店铺

#### 3. Artisan Crafts
- **状态**: Active ✓
- **AI助手**: Disabled
- **创建时间**: 4天前
- **描述**: 工艺品店铺

### 预置积分交易

- 充值: +1000 积分 (2周前)
- 创建店铺: -100 积分 (1周前)
- 当前余额: 4900 积分

### 访问演示数据

#### 查看数据库统计

```bash
curl http://localhost:3000/api/dev/stats
```

响应：
```json
{
  "users": 1,
  "shops": 3,
  "deployments": 1,
  "subscriptions": 1,
  "credit_transactions": 2,
  "audit_logs": 0
}
```

#### 重置 Mock 数据

```bash
curl -X POST http://localhost:3000/api/dev/reset-mock
```

这会将 Mock 数据库重置为默认初始状态。

## 本地开发特性

### 1. 自动 Mock 模式检测

应用启动时自动检测：
```
- 如果 DATABASE_URL 未设置 → 启用 Mock 模式
- 如果 MOCK_MODE=true → 启用 Mock 模式
- 否则 → 使用生产数据库
```

### 2. 测试模式指示器

在客户端页面会显示：
```
⚠️ TEST MODE
```

（仅在开发模式下显示）

### 3. 开发专用 API 端点

#### 获取数据库统计
```
GET /api/dev/stats
```

#### 重置 Mock 数据
```
POST /api/dev/reset-mock
```

#### 获取用户列表（开发）
```
GET /api/dev/users
```

### 4. 日志输出

启用详细日志：
```env
LOG_LEVEL=debug
DEBUG=shopsaas:*
```

启动时看到：
```
[Database] Mode: MOCK
[Mock DB] Initialized with 3 shops and 1 user
[Auth] Demo user loaded
```

## 开发工作流

### 创建和测试新店铺

1. **在前端创建店铺**：
   - 访问 Dashboard → "Add New Shop"
   - 填写店铺详情（名称、管理员邮箱、密码）
   - 提交表单

2. **检查 Mock 数据库**：
   ```bash
   curl http://localhost:3000/api/dev/stats
   # 店铺数应该增加 1
   ```

3. **查询新店铺**：
   ```bash
   curl http://localhost:3000/api/shops
   # 返回所有用户的店铺
   ```

### 测试认证流程

1. **测试登录**：
   - 使用 demo@example.com / password
   - 检查会话是否正确建立

2. **测试登出**：
   - 点击退出按钮
   - 验证会话被清除

3. **测试 OAuth（可选）**：
   - 配置 Google/GitHub OAuth 凭证
   - 在 `.env.local` 中设置 CLIENT_ID 和 CLIENT_SECRET
   - 测试 OAuth 流程

### 测试 AI 助手功能

1. **启用聊天机器人**：
   ```bash
   # 调用 API 为店铺启用聊天机器人
   curl -X POST http://localhost:3000/api/shops/1/chatbot/enable \
     -H "Content-Type: application/json" \
     -d '{"enable": true}'
   ```

2. **获取 SSO token**（配置聊天机器人）：
   ```bash
   curl -X POST http://localhost:3000/api/shops/1/sso/issue \
     -H "Content-Type: application/json" \
     -d '{"role": "admin"}'
   ```

### 测试积分系统

1. **查看积分余额**：
   ```bash
   # 在前端 Dashboard → 查看 "Credit Balance"
   ```

2. **充值积分**：
   ```bash
   # 点击 "Add Credits" 按钮
   # Mock 模式下立即成功
   ```

3. **查看交易历史**：
   ```bash
   curl http://localhost:3000/api/billing/transactions
   ```

## 故障排查

### 问题 1：Mock 模式未启用

**症状**：启动时出现数据库连接错误

**解决**：
```bash
# 检查 .env.local
grep DATABASE_URL .env.local
grep MOCK_MODE .env.local

# 应该显示：
# DATABASE_URL=
# MOCK_MODE=true

# 如果不对，重新复制配置
cp .env.local.example .env.local
```

### 问题 2：Demo 数据丢失

**症状**：服务器重启后看不到之前创建的店铺

**原因**：Mock 数据存储在内存中，服务器重启时丢失

**解决**：重新启动会自动使用初始 Demo 数据

### 问题 3：前端看到 TEST MODE 指示器

**症状**：页面上显示 ⚠️ TEST MODE 标签

**原因**：这是正常的，表示运行在开发模式

**解决**：无需修复，这是预期行为

### 问题 4：API 返回 404

**症状**：调用 `/api/shops` 返回 404

**解决**：
```bash
# 确保服务器正在运行
curl http://localhost:3000/health
# 应该返回 200

# 检查日志是否有错误
# 查看终端输出
```

### 问题 5：OAuth 回调失败

**症状**：登录重定向到 OAuth 提供商后失败

**原因**：OAuth 凭证未配置

**解决**：
```bash
# 在 .env.local 中配置 OAuth：
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# 或跳过 OAuth，直接使用 demo 账户
```

## 性能调优

### 本地开发中的性能考虑

1. **内存使用**：
   - Mock 数据库将所有数据存储在内存中
   - 对于开发数据量（几十个店铺）没有问题
   - 不建议创建超过 1000 个 Mock 对象

2. **查询速度**：
   - Mock 数据库使用 JavaScript Map 和数组过滤
   - 比数据库查询快很多（微秒级）
   - 适合快速迭代开发

3. **并发测试**：
   - Mock 模式不支持真实并发操作
   - 用于功能测试，不适合压力测试

## 与生产数据库的区别

| 特性 | Mock 模式 | 生产数据库 |
|-----|---------|----------|
| 启动时间 | < 100ms | 需要连接 |
| 数据持久化 | 否 | 是 |
| 并发支持 | 否 | 是 |
| 事务支持 | 否 | 是 |
| 灵活性 | 高 | 低 |
| 测试速度 | 快 | 中等 |

## 下一步

- 阅读 [REFACTORING_SUMMARY.md](./public/REFACTORING_SUMMARY.md) 了解前端架构
- 阅读 [API 文档](./src/server.js) 了解可用的 API
- 查看 [源代码](./src/) 学习实现细节
- 在 [GitHub Issues](https://github.com/your-repo/issues) 提交错误报告

## 获取帮助

如果遇到问题：

1. **检查日志**：查看终端输出
2. **重置状态**：`POST /api/dev/reset-mock`
3. **检查配置**：确认 `.env.local` 正确
4. **查看文档**：阅读本指南和其他文档

---

**Happy developing! 🚀**
