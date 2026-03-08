# 🤖 智能客服本地测试指南

本指南说明如何在本地测试 EverShop 智能客服功能（不考虑enable过程）。

## 概览

ShopSaaS 的智能客服集成包括：

1. **ShopSaaS Control Panel** - 管理店铺、生成 SSO token
2. **Chatbot-Node** - 聊天机器人后端服务（需要单独运行）
3. **EverShop** - 电商平台（部署在 Fly.io 或本地）

## 本地测试架构

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  浏览器                                                          │
│    ↓                                                            │
│  ┌─────────────────────────────────────────────────────┐       │
│  │         ShopSaaS Control Panel                      │       │
│  │    (http://localhost:3000)                          │       │
│  │                                                     │       │
│  │  • Dashboard (店铺管理)                             │       │
│  │  • 生成 SSO Token                                  │       │
│  │  • 获取聊天机器人状态                               │       │
│  └──────────────────┬──────────────────────────────────┘       │
│                     │                                           │
│        ┌────────────┴──────────────┐                           │
│        ↓                           ↓                           │
│  ┌──────────────────┐    ┌─────────────────────┐              │
│  │ Chatbot-Node     │    │ EverShop Shop       │              │
│  │ API              │    │ (Frontend/Backend)  │              │
│  │                  │    │                     │              │
│  │ POST /register   │    │ 嵌入聊天机器人      │              │
│  │ POST /sync/*     │    │ widget              │              │
│  │ PATCH /config    │    │                     │              │
│  └──────────────────┘    └─────────────────────┘              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 准备环境

### 1. 启动 ShopSaaS Control Panel

```bash
cd shopsaas
npm run dev
```

服务器会在以下模式启动：
```
[Database] Mode: MOCK
[Dev Tools] Development tools enabled
✅ ShopSaaS control panel is ready!
🌐 Access the dashboard at: http://localhost:3000
```

### 2. 准备 Chatbot-Node

你需要单独运行 chatbot-node 服务。如果还没有，可以：

**选项 A：使用 Docker 运行本地 chatbot-node**
```bash
docker run -d \
  --name chatbot-node \
  -p 3001:3000 \
  -e NODE_ENV=development \
  -e SHOPSAAS_SECRET=test-secret \
  chatbot-node:latest
```

**选项 B：本地开发模式运行**
如果有 chatbot-node 源代码：
```bash
cd ../chatbot-node
npm install
npm run dev
```

### 3. 配置环境变量

更新 ShopSaaS 的 `.env.local`：

```env
# Chatbot Integration
CHATBOT_BASE_URL=http://localhost:3001
CHATBOT_SHARED_SECRET=test-secret
```

## 步骤 1：查看带聊天机器人的店铺

### 1.1 访问控制面板

打开浏览器：http://localhost:3000

### 1.2 使用演示账户登录

```
邮箱：demo@example.com
密码：password
```

### 1.3 查看店铺列表

进入 Dashboard → Shops

你会看到 **Modern Gadgets Co.** 这个店铺已经启用了聊天机器人。

## 步骤 2：获取聊天机器人信息

### 2.1 通过 API 获取聊天机器人状态

```bash
# 获取 shop ID（从 Dashboard 可以看到，通常是 1）
SHOP_ID=1

# 获取聊天机器人状态
curl -X GET http://localhost:3000/api/shops/$SHOP_ID/chatbot/status \
  -H "Cookie: connect.sid=YOUR_SESSION_COOKIE" | jq .
```

预期响应（如果聊天机器人已启用）：
```json
{
  "enabled": true,
  "botId": "bot-abc123",
  "enabledAt": "2024-11-29T10:30:00Z",
  "subscription": {
    "id": 1,
    "user_id": 1,
    "shop_id": 1,
    "feature": "chatbot",
    "status": "active",
    "expires_at": "2024-12-29T10:30:00Z"
  },
  "config": null  // chatbot-node 如果未运行会为 null
}
```

### 2.2 生成 SSO Token

```bash
# 为店铺生成 SSO token (用于访问 chatbot-node)
curl -X POST http://localhost:3000/api/shops/$SHOP_ID/sso/issue \
  -H "Content-Type: application/json" \
  -H "Cookie: connect.sid=YOUR_SESSION_COOKIE" \
  -d '{"role": "admin"}' | jq .
```

预期响应：
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600
}
```

保存这个 token，后续步骤会用到。

## 步骤 3：测试聊天机器人 API

### 3.1 获取聊天机器人配置

使用上一步得到的 SSO Token：

```bash
TOKEN="your-sso-token-here"
SHOP_ID=1

curl -X GET "http://localhost:3001/api/admin/tenants/shop-$SHOP_ID/config" \
  -H "Authorization: Bearer $TOKEN" | jq .
```

预期响应（如果 chatbot-node 正在运行）：
```json
{
  "botId": "bot-abc123",
  "shopId": "shop-1",
  "config": {
    "widget_position": "bottom-right",
    "primary_color": "#007bff",
    "welcome_message": "欢迎来到我们的在线客服！"
  }
}
```

### 3.2 更新聊天机器人配置

```bash
curl -X PATCH "http://localhost:3000/api/shops/$SHOP_ID/chatbot/config" \
  -H "Content-Type: application/json" \
  -H "Cookie: connect.sid=YOUR_SESSION_COOKIE" \
  -d '{
    "widget_position": "bottom-left",
    "primary_color": "#28a745",
    "welcome_message": "你好！有什么我可以帮助的吗？"
  }' | jq .
```

预期响应：
```json
{
  "success": true,
  "message": "Configuration updated successfully"
}
```

## 步骤 4：访问 EverShop 前端测试聊天机器人

### 4.1 打开已部署的 EverShop 店铺

店铺 URL（来自 Dashboard）：
- **Modern Gadgets Co.**: https://modern-gadgets-evershop-fly-modern-gadgets.fly.dev
  或本地：http://localhost:8000（如果本地部署）

### 4.2 查看聊天机器人 Widget

在店铺页面右下角应该能看到聊天机器人 widget。

点击 widget 可以：
- 查看欢迎消息
- 输入问题
- 获取 AI 回复

### 4.3 测试聊天对话

示例对话：
```
User: "你们有什么产品？"
Bot: "我们有现代电子产品、复古商品和手工艺品..."

User: "价格多少？"
Bot: "请访问我们的商品页面查看详细价格..."

User: "如何下单？"
Bot: "点击商品进入详情页，点击'加入购物车'，然后结账..."
```

## 步骤 5：测试数据同步

聊天机器人需要同步店铺的产品数据以提供更好的回答。

### 5.1 手动触发产品同步

```bash
SHOP_ID=1
SSO_TOKEN="your-token-here"

# 同步产品到聊天机器人
curl -X POST "http://localhost:3001/api/evershop/sync/products" \
  -H "Content-Type: application/json" \
  -H "x-shopsaas-secret: test-secret" \
  -d '{
    "shopId": "shop-'$SHOP_ID'",
    "botId": "bot-abc123",
    "shopUrl": "http://localhost:8000",
    "limit": 1000
  }' | jq .
```

### 5.2 检查产品是否同步成功

```bash
# 获取 chatbot-node 的产品库存
curl -X GET "http://localhost:3001/api/admin/tenants/shop-$SHOP_ID/products" \
  -H "Authorization: Bearer $SSO_TOKEN" | jq .
```

预期响应：
```json
{
  "success": true,
  "products": [
    {
      "id": "prod-1",
      "name": "iPhone 15",
      "description": "Latest Apple smartphone",
      "price": 999.99,
      "category": "Electronics"
    },
    ...
  ],
  "total": 42,
  "synced_at": "2024-11-29T15:30:00Z"
}
```

## 步骤 6：模拟用户交互

### 6.1 创建测试对话

```bash
SHOP_ID=1

curl -X POST "http://localhost:3001/api/chat/shop-$SHOP_ID/messages" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "你们有什么产品推荐吗？",
    "session_id": "user-test-001",
    "language": "zh"
  }' | jq .
```

预期响应：
```json
{
  "success": true,
  "reply": "根据我们的产品库存，推荐以下热销商品：...",
  "suggestions": [
    "最新产品",
    "热销商品",
    "价格范围"
  ],
  "session_id": "user-test-001"
}
```

### 6.2 测试多轮对话

```bash
# 继续上一个对话
curl -X POST "http://localhost:3001/api/chat/shop-$SHOP_ID/messages" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "能告诉我价格吗？",
    "session_id": "user-test-001",
    "language": "zh"
  }' | jq .
```

## 步骤 7：测试高级功能

### 7.1 测试多语言支持

```bash
# 中文
curl -X POST "http://localhost:3001/api/chat/shop-$SHOP_ID/messages" \
  -H "Content-Type: application/json" \
  -d '{"message": "你们有什么产品？", "language": "zh"}'

# 英文
curl -X POST "http://localhost:3001/api/chat/shop-$SHOP_ID/messages" \
  -H "Content-Type: application/json" \
  -d '{"message": "Do you have any products?", "language": "en"}'
```

### 7.2 测试会话管理

```bash
# 获取会话历史
curl -X GET "http://localhost:3001/api/chat/sessions/user-test-001" \
  -H "Authorization: Bearer $SSO_TOKEN" | jq .
```

### 7.3 测试情感分析

```bash
# 测试不同情感的消息
curl -X POST "http://localhost:3001/api/chat/shop-$SHOP_ID/messages" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "你们的产品太差了！",
    "session_id": "user-test-002"
  }' | jq .
```

## 常见测试场景

### 场景 1：新用户首次咨询

```
1. 用户进入店铺
2. 点击聊天 widget
3. 发送：" 你们是谁？"
4. 期望：获得店铺介绍
5. 继续问：" 如何联系你们？"
6. 期望：获得联系方式
```

### 场景 2：产品咨询

```
1. 用户进入店铺
2. 浏览了某个产品
3. 问：" 这个产品有优惠吗？"
4. 期望：聊天机器人提供产品信息和优惠
5. 进一步问：" 支持退货吗？"
6. 期望：获得退货政策信息
```

### 场景 3：订单相关

```
1. 用户已购买过产品
2. 问：" 我的订单在哪里？"
3. 期望：聊天机器人指导查询订单状态
4. 问：" 如何退货？"
5. 期望：提供退货流程
```

### 场景 4：故障转人工

```
1. 用户问一个很复杂的问题
2. 聊天机器人无法完全回答
3. 期望：聊天机器人提供人工客服选项
4. 用户选择转人工
5. 期望：连接到真实的人工客服
```

## 性能测试

### 测试并发消息

```bash
#!/bin/bash
# 模拟 10 个并发用户
for i in {1..10}; do
  curl -X POST "http://localhost:3001/api/chat/shop-1/messages" \
    -H "Content-Type: application/json" \
    -d "{
      \"message\": \"测试消息 $i\",
      \"session_id\": \"user-test-$i\"
    }" &
done
wait
```

### 测试长对话历史

```bash
# 模拟长对话（100+ 条消息）
for i in {1..100}; do
  curl -X POST "http://localhost:3001/api/chat/shop-1/messages" \
    -H "Content-Type: application/json" \
    -d "{
      \"message\": \"消息 $i\",
      \"session_id\": \"long-session-1\"
    }"
  sleep 0.1
done
```

## 调试技巧

### 1. 查看 ShopSaaS 日志

```bash
# Terminal 中查看 npm run dev 的输出
# 查找以下日志：
# [Chatbot] ...
# [SSO] ...
# [聊天机器人配置] ...
```

### 2. 查看浏览器控制台

在店铺页面：
- F12 打开开发者工具
- 进入 Console 标签
- 查看与聊天机器人相关的错误或日志

### 3. 检查网络请求

在浏览器开发者工具中：
- 进入 Network 标签
- 与聊天机器人交互
- 查看请求和响应

关键请求：
```
POST /api/chat/shop-1/messages
POST /api/tenants/shop-1/config
GET /api/tenants/shop-1/products
```

### 4. Mock 数据检查

```bash
# 查看当前 mock 数据库状态
npm run dev:stats

# 查看所有用户
npm run dev:users

# 查看完整数据
curl http://localhost:3000/api/dev/mock-data | jq '.data.shops[] | select(.id==1)'
```

## 故障排查

### 问题 1：聊天机器人 Widget 不显示

**症状**：在 EverShop 店铺页面看不到聊天 widget

**解决**：
1. 检查店铺是否启用了聊天机器人
   ```bash
   npm run dev:stats
   # 查看输出中的 shops 信息
   ```
2. 检查浏览器控制台是否有错误
3. 验证 CHATBOT_BASE_URL 是否正确
4. 确保 chatbot-node 正在运行

### 问题 2：聊天机器人无法回复

**症状**：发送消息后没有回复

**解决**：
1. 检查 chatbot-node 是否正在运行
   ```bash
   curl http://localhost:3001/health
   ```
2. 查看 chatbot-node 日志
3. 检查 SSO Token 是否有效
4. 验证产品数据是否已同步

### 问题 3：SSO Token 无效

**症状**：生成的 token 无法使用

**解决**：
1. 确保 shop_secrets 存在
   ```bash
   curl http://localhost:3000/api/dev/mock-data | jq '.data.shop_secrets'
   ```
2. Token 过期了吗？重新生成新的
3. 检查签名密钥是否正确

### 问题 4：产品同步失败

**症状**：聊天机器人回复与产品无关

**解决**：
1. 检查 EverShop 是否有产品
2. 验证同步 API 是否被调用
3. 查看 chatbot-node 日志
4. 手动触发产品同步

## 自动化测试脚本

创建文件 `scripts/test-chatbot.sh`：

```bash
#!/bin/bash

set -e

echo "🤖 开始智能客服本地测试..."

# 配置
SHOP_ID=1
API_URL="http://localhost:3000"
CHATBOT_URL="http://localhost:3001"
CHAT_SECRET="test-secret"

# 颜色
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 1. 检查服务是否运行
echo -e "\n${YELLOW}[1/6]${NC} 检查服务状态..."

if ! curl -s "$API_URL/health" > /dev/null; then
  echo -e "${RED}✗ ShopSaaS 未运行${NC}"
  exit 1
fi
echo -e "${GREEN}✓ ShopSaaS 运行中${NC}"

if ! curl -s "$CHATBOT_URL/health" > /dev/null; then
  echo -e "${YELLOW}⚠ Chatbot-Node 未运行 (可选)${NC}"
fi

# 2. 获取聊天机器人状态
echo -e "\n${YELLOW}[2/6]${NC} 获取聊天机器人状态..."
STATUS=$(curl -s "$API_URL/api/shops/$SHOP_ID/chatbot/status" | jq .)
echo "$STATUS"

# 3. 生成 SSO Token
echo -e "\n${YELLOW}[3/6]${NC} 生成 SSO Token..."
TOKEN=$(curl -s -X POST "$API_URL/api/shops/$SHOP_ID/sso/issue" \
  -H "Content-Type: application/json" \
  -d '{"role": "admin"}' | jq -r '.token')
echo -e "${GREEN}✓ Token: ${TOKEN:0:20}...${NC}"

# 4. 测试聊天机器人 API
echo -e "\n${YELLOW}[4/6]${NC} 测试聊天 API..."
RESPONSE=$(curl -s -X POST "$CHATBOT_URL/api/chat/shop-$SHOP_ID/messages" \
  -H "Content-Type: application/json" \
  -d '{"message": "测试消息", "session_id": "test-session"}')
echo "$RESPONSE" | jq .

# 5. 测试配置更新
echo -e "\n${YELLOW}[5/6]${NC} 测试配置更新..."
UPDATE=$(curl -s -X PATCH "$API_URL/api/shops/$SHOP_ID/chatbot/config" \
  -H "Content-Type: application/json" \
  -d '{"widget_position": "bottom-left", "primary_color": "#28a745"}')
echo "$UPDATE" | jq .

# 6. 性能测试
echo -e "\n${YELLOW}[6/6]${NC} 性能测试 (发送 10 条消息)..."
START=$(date +%s%N)
for i in {1..10}; do
  curl -s -X POST "$CHATBOT_URL/api/chat/shop-$SHOP_ID/messages" \
    -H "Content-Type: application/json" \
    -d "{\"message\": \"消息 $i\", \"session_id\": \"perf-test\"}" > /dev/null
done
END=$(date +%s%N)
TIME=$((($END - $START) / 1000000))
echo -e "${GREEN}✓ 完成时间: ${TIME}ms${NC}"

echo -e "\n${GREEN}✓ 所有测试完成！${NC}"
```

运行测试：
```bash
chmod +x scripts/test-chatbot.sh
./scripts/test-chatbot.sh
```

## 总结

本地测试聊天机器人需要以下步骤：

1. ✅ 启动 ShopSaaS Control Panel (npm run dev)
2. ✅ 启动 Chatbot-Node 服务
3. ✅ 配置环境变量
4. ✅ 获取聊天机器人状态
5. ✅ 生成 SSO Token
6. ✅ 测试 API 调用
7. ✅ 在 EverShop 前端测试 widget
8. ✅ 测试产品同步
9. ✅ 运行性能和压力测试

关键概念：
- **SSO Token** - 用于访问 chatbot-node 的授权 token
- **Shop Secrets** - 存储在 ShopSaaS 的密钥（用于签署 token）
- **Product Sync** - 聊天机器人需要同步店铺产品数据
- **Widget** - 嵌入在 EverShop 的聊天界面

祝你测试顺利！🚀
