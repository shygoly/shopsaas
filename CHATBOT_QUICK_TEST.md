# 🤖 智能客服快速本地测试

## 30 秒快速开始

### 1. 启动 ShopSaaS

```bash
npm run dev
```

期望输出：
```
[Database] Mode: MOCK
[Dev Tools] Development tools enabled
✅ ShopSaaS control panel is ready!
🌐 Access the dashboard at: http://localhost:3000
```

### 2. 验证聊天机器人已启用

```bash
curl -s http://localhost:3000/api/dev/stats | jq .
```

预期响应：
```json
{
  "status": "ok",
  "mode": "mock",
  "stats": {
    "users": 1,
    "shops": 3,
    "subscriptions": 1,
    ...
  }
}
```

### 3. 检查聊天机器人数据

```bash
curl -s http://localhost:3000/api/dev/mock-data | jq '.data.shops[0] | {shop_name, chatbot_enabled, chatbot_bot_id}'
```

预期响应：
```json
{
  "shop_name": "Modern Gadgets Co.",
  "chatbot_enabled": true,
  "chatbot_bot_id": "bot-abc123"
}
```

✅ 聊天机器人已启用！

---

## 完整测试流程

### 第 1 步：直接查看 Mock 数据

**不需要登录，直接查看所有演示数据：**

```bash
# 获取完整的 Mock 数据库内容
curl -s http://localhost:3000/api/dev/mock-data | jq .
```

这会输出：
```json
{
  "status": "ok",
  "timestamp": "2024-11-30T...",
  "stats": { ... },
  "data": {
    "users": [{
      "id": 1,
      "email": "demo@example.com",
      "credits": 5000,
      ...
    }],
    "shops": [{
      "id": 1,
      "shop_name": "Modern Gadgets Co.",
      "chatbot_enabled": true,
      "chatbot_bot_id": "bot-abc123",
      ...
    }],
    "shop_secrets": [{
      "id": 1,
      "shop_id": 1,
      "sso_secret": "...HIDDEN",
      "webhook_secret": "...HIDDEN"
    }],
    "subscriptions": [{
      "id": 1,
      "shop_id": 1,
      "feature": "chatbot",
      "status": "active",
      ...
    }],
    ...
  }
}
```

### 第 2 步：使用 Node.js 脚本直接访问数据库

创建文件 `test-chatbot-direct.js`：

```javascript
import { dbAdapter } from './src/db/adapter.js';

async function testChatbot() {
  console.log('🤖 直接访问 Mock 数据库测试\n');

  // 获取店铺
  const shop = await dbAdapter.getShop(1);
  console.log('店铺信息:');
  console.log(`  名称: ${shop.shop_name}`);
  console.log(`  聊天机器人已启用: ${shop.chatbot_enabled}`);
  console.log(`  Bot ID: ${shop.chatbot_bot_id}`);
  console.log(`  启用时间: ${shop.chatbot_enabled_at}\n`);

  // 获取店铺密钥
  const secrets = await dbAdapter.getShopSecrets(1);
  console.log('店铺密钥:');
  console.log(`  SSO Secret: ${secrets.sso_secret.substring(0, 20)}...`);
  console.log(`  Webhook Secret: ${secrets.webhook_secret.substring(0, 20)}...\n`);

  // 获取订阅
  const subscriptions = await dbAdapter.getSubscriptionsByShopId(1);
  console.log('聊天机器人订阅:');
  subscriptions.forEach(sub => {
    if (sub.feature === 'chatbot') {
      console.log(`  功能: ${sub.feature}`);
      console.log(`  状态: ${sub.status}`);
      console.log(`  过期时间: ${sub.expires_at}`);
    }
  });
}

testChatbot().catch(console.error);
```

运行：
```bash
node test-chatbot-direct.js
```

输出：
```
🤖 直接访问 Mock 数据库测试

店铺信息:
  名称: Modern Gadgets Co.
  聊天机器人已启用: true
  Bot ID: bot-abc123
  启用时间: ...

店铺密钥:
  SSO Secret: xxxxxxxx-xxxx-xxxx...
  Webhook Secret: xxxxxxxx-xxxx-xxxx...

聊天机器人订阅:
  功能: chatbot
  状态: active
  过期时间: 2025-12-31T...
```

### 第 3 步：生成 SSO Token

创建文件 `test-sso-token.js`：

```javascript
import * as chatbotIntegration from './src/services/chatbot-integration.service.js';

async function generateToken() {
  console.log('🔑 生成 SSO Token\n');

  const shopId = 1;
  const token = await chatbotIntegration.issueSSOToken(shopId, 'admin');

  console.log('SSO Token 已生成:');
  console.log(token);
  console.log('\nToken 解析:');

  const parts = token.split('.');
  const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
  console.log('Payload:', JSON.stringify(payload, null, 2));
}

generateToken().catch(console.error);
```

运行：
```bash
node test-sso-token.js
```

输出：
```
🔑 生成 SSO Token

SSO Token 已生成:
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

Token 解析:
Payload: {
  "shopId": "shop-1",
  "role": "admin",
  "iat": 1732025570,
  "exp": 1732029170,
  "iss": "shopsaas",
  "aud": "chatbot-node"
}
```

---

## 使用浏览器进行交互测试

### 步骤 1：登录控制面板

1. 打开 http://localhost:3000
2. 进入登录页面（如果没有自动跳转）
3. 使用演示账户登录：
   ```
   邮箱：demo@example.com
   密码：password
   ```

### 步骤 2：查看聊天机器人状态

1. 登录后进入 Dashboard
2. 点击 "Shops" 查看店铺列表
3. 找到 **Modern Gadgets Co.** 店铺
4. 点击店铺查看详情
5. 查看聊天机器人状态：
   - ✅ **已启用**
   - Bot ID: bot-abc123
   - 创建时间：7 天前

### 步骤 3：查看聊天机器人配置

```bash
# 从浏览器中获取会话 cookie，或使用开发者工具
curl -X GET "http://localhost:3000/api/shops/1/chatbot/status" \
  -H "Cookie: your_session_cookie_here"
```

响应：
```json
{
  "enabled": true,
  "botId": "bot-abc123",
  "enabledAt": "2024-11-26T10:30:00Z",
  "subscription": {
    "id": 1,
    "user_id": 1,
    "shop_id": 1,
    "feature": "chatbot",
    "status": "active",
    "expires_at": "2025-12-31T..."
  }
}
```

---

## 测试 Mock 数据库中的所有聊天机器人数据

### 查看 Mock 数据结构

```bash
# 查看所有店铺及其聊天机器人状态
curl -s http://localhost:3000/api/dev/mock-data | jq '.data.shops[] | {id, shop_name, chatbot_enabled, chatbot_bot_id}'
```

输出：
```json
{
  "id": 1,
  "shop_name": "Modern Gadgets Co.",
  "chatbot_enabled": true,
  "chatbot_bot_id": "bot-abc123"
}
{
  "id": 2,
  "shop_name": "Vintage Finds",
  "chatbot_enabled": false,
  "chatbot_bot_id": null
}
{
  "id": 3,
  "shop_name": "Artisan Crafts",
  "chatbot_enabled": false,
  "chatbot_bot_id": null
}
```

### 查看店铺密钥

```bash
# 查看所有店铺的密钥
curl -s http://localhost:3000/api/dev/mock-data | jq '.data.shop_secrets'
```

输出：
```json
[
  {
    "id": 1,
    "shop_id": 1,
    "sso_secret": "xxxxxxxx-xxxx-xxxx...HIDDEN",
    "webhook_secret": "yyyyyyyy-yyyy-yyyy...HIDDEN"
  },
  ...
]
```

### 查看聊天机器人订阅

```bash
# 查看所有订阅
curl -s http://localhost:3000/api/dev/mock-data | jq '.data.subscriptions[] | select(.feature == "chatbot")'
```

输出：
```json
{
  "id": 1,
  "user_id": 1,
  "shop_id": 1,
  "feature": "chatbot",
  "status": "active",
  "expires_at": "2025-12-31T...",
  "created_at": "2024-11-26T...",
  "updated_at": "2025-12-01T..."
}
```

---

## 演示数据结构

### 用户信息
- **ID**: 1
- **邮箱**: demo@example.com
- **密码**: password (用于登录)
- **积分**: 5000
- **状态**: 邮箱已验证

### Shop 1 - Modern Gadgets Co.
- **ID**: 1
- **状态**: active
- **聊天机器人**: ✅ **已启用**
  - Bot ID: bot-abc123
  - 启用时间: 7 天前
- **主题**: Vitalis
- **货币**: USD

### Shop 2 - Vintage Finds
- **ID**: 2
- **状态**: active
- **聊天机器人**: ❌ 未启用
- **主题**: Momentum
- **货币**: USD

### Shop 3 - Artisan Crafts
- **ID**: 3
- **状态**: active
- **聊天机器人**: ❌ 未启用
- **主题**: Aura
- **货币**: USD

### 聊天机器人密钥 (Shop 1)
```json
{
  "shop_id": 1,
  "sso_secret": "<unique-uuid>",
  "webhook_secret": "<unique-uuid>"
}
```

### 聊天机器人订阅 (Shop 1)
```json
{
  "id": 1,
  "user_id": 1,
  "shop_id": 1,
  "feature": "chatbot",
  "status": "active",
  "expires_at": "2025-12-31T..."
}
```

---

## 使用自动化脚本测试

### 运行完整测试

```bash
# 方法 1: 使用 shell 脚本 (需要 Chatbot-Node 运行)
./scripts/test-chatbot.sh 1

# 方法 2: 使用 Node.js 脚本
node scripts/test-chatbot-local.js
```

### 测试脚本功能

两个脚本都会测试：

1. ✅ 获取聊天机器人状态
2. ✅ 获取店铺密钥
3. ✅ 生成 SSO Token
4. ✅ 检查 Chatbot-Node 连接
5. ✅ 模拟聊天消息 (如果 Chatbot-Node 运行)
6. ✅ 获取聊天配置
7. ✅ 性能测试
8. ✅ 检查订阅状态

---

## 重要概念

### SSO Token
- 由 ShopSaaS 生成
- 用于访问 Chatbot-Node API
- 签名密钥来自 `shop_secrets.sso_secret`
- 有效期: 1 小时

### Shop Secrets
- 存储在 ShopSaaS 数据库
- 包含 `sso_secret` 和 `webhook_secret`
- 用于签署 JWT token 和 webhook

### 聊天机器人订阅
- 跟踪用户的聊天机器人功能订阅
- 包含过期时间
- 状态: active/expired

### Widget
- 嵌入在 EverShop 页面中
- 使用 Shop ID 和 SSO Secret
- 直接与 Chatbot-Node 通信

---

## 常见问题

### Q1: 为什么聊天机器人没有响应？

**A:** Chatbot-Node 需要单独运行：
```bash
# 方式 1: Docker
docker run -d -p 3001:3000 chatbot-node:latest

# 方式 2: 本地开发
cd ../chatbot-node
npm run dev
```

### Q2: 如何获取 SSO Token？

**A:** 两种方式：

方式 1 - 使用 Node.js：
```javascript
import * as chatbot from './src/services/chatbot-integration.service.js';
const token = await chatbot.issueSSOToken(1, 'admin');
```

方式 2 - 使用 API (需要登录)：
```bash
curl -X POST http://localhost:3000/api/shops/1/sso/issue \
  -H "Content-Type: application/json" \
  -d '{"role": "admin"}'
```

### Q3: 如何测试多个店铺？

**A:** 修改 SHOP_ID 参数：
```bash
# 测试店铺 2
./scripts/test-chatbot.sh 2

# 但店铺 2 没有启用聊天机器人，会看到 "未启用" 的状态
```

### Q4: 如何重置聊天机器人数据？

**A:** 重置整个 Mock 数据库：
```bash
npm run dev:reset

# 或
curl -X POST http://localhost:3000/api/dev/reset-mock
```

---

## 下一步

1. **启动本地环境**:
   ```bash
   npm run dev
   ```

2. **验证聊天机器人数据**:
   ```bash
   curl -s http://localhost:3000/api/dev/mock-data | jq '.data | keys'
   ```

3. **生成 SSO Token**:
   ```bash
   node test-sso-token.js
   ```

4. **启动 Chatbot-Node**（可选）:
   ```bash
   docker run -d -p 3001:3000 chatbot-node:latest
   ```

5. **运行完整测试**:
   ```bash
   node scripts/test-chatbot-local.js
   ```

---

## 总结

✅ ShopSaaS Mock 数据中已包含完整的聊天机器人数据
✅ Shop 1 "Modern Gadgets Co." 已启用聊天机器人
✅ 所有必需的密钥和订阅信息都已准备好
✅ 可以直接访问和测试所有聊天机器人功能

**开始测试吧！** 🚀
