#!/bin/bash

# 智能客服本地测试脚本
# 用法: ./scripts/test-chatbot.sh [shop_id] [chatbot_url]

set -e

# 配置
SHOP_ID=${1:-1}
API_URL="http://localhost:3000"
CHATBOT_URL=${2:-"http://localhost:3001"}
CHAT_SECRET="test-secret"

# 颜色
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🤖 ShopSaaS 智能客服本地测试${NC}\n"
echo "API URL: $API_URL"
echo "Chatbot URL: $CHATBOT_URL"
echo "Shop ID: $SHOP_ID"
echo ""

# 1. 检查 ShopSaaS 服务
echo -e "${YELLOW}[1/7]${NC} 检查 ShopSaaS 服务..."
if curl -s "$API_URL/health" > /dev/null; then
  echo -e "${GREEN}✓${NC} ShopSaaS 运行中"
else
  echo -e "${RED}✗${NC} ShopSaaS 未运行"
  exit 1
fi

# 2. 获取聊天机器人状态
echo -e "\n${YELLOW}[2/7]${NC} 获取聊天机器人状态..."
STATUS=$(curl -s "$API_URL/api/shops/$SHOP_ID/chatbot/status")
echo "$STATUS" | jq . 2>/dev/null || echo "$STATUS"

# 检查是否启用
ENABLED=$(echo "$STATUS" | jq -r '.enabled // false' 2>/dev/null)
if [ "$ENABLED" != "true" ]; then
  echo -e "${YELLOW}⚠${NC} 聊天机器人未启用"
else
  echo -e "${GREEN}✓${NC} 聊天机器人已启用"
fi

# 3. 生成 SSO Token
echo -e "\n${YELLOW}[3/7]${NC} 生成 SSO Token..."
TOKEN_RESPONSE=$(curl -s -X POST "$API_URL/api/shops/$SHOP_ID/sso/issue" \
  -H "Content-Type: application/json" \
  -d '{"role": "admin"}')

TOKEN=$(echo "$TOKEN_RESPONSE" | jq -r '.token // empty' 2>/dev/null)

if [ -z "$TOKEN" ]; then
  echo -e "${RED}✗${NC} Token 生成失败"
  echo "$TOKEN_RESPONSE" | jq . 2>/dev/null || echo "$TOKEN_RESPONSE"
  exit 1
fi

echo -e "${GREEN}✓${NC} Token 生成成功"
echo "Token: ${TOKEN:0:50}..."

# 4. 检查 Chatbot-Node 服务
echo -e "\n${YELLOW}[4/7]${NC} 检查 Chatbot-Node 服务..."
if curl -s "$CHATBOT_URL/health" > /dev/null 2>&1; then
  echo -e "${GREEN}✓${NC} Chatbot-Node 运行中"
  CHATBOT_RUNNING=true
else
  echo -e "${YELLOW}⚠${NC} Chatbot-Node 未运行或无法连接"
  echo "   确保 Chatbot-Node 运行在: $CHATBOT_URL"
  CHATBOT_RUNNING=false
fi

# 5. 获取聊天机器人配置（如果 Chatbot-Node 运行）
if [ "$CHATBOT_RUNNING" = true ]; then
  echo -e "\n${YELLOW}[5/7]${NC} 获取聊天机器人配置..."
  CONFIG=$(curl -s "$CHATBOT_URL/api/admin/tenants/shop-$SHOP_ID/config" \
    -H "Authorization: Bearer $TOKEN" 2>/dev/null)

  if [ $? -eq 0 ]; then
    echo "$CONFIG" | jq . 2>/dev/null || echo "$CONFIG"
    echo -e "${GREEN}✓${NC} 配置获取成功"
  else
    echo -e "${YELLOW}⚠${NC} 无法获取配置 (API 端点可能不存在)"
  fi

  # 6. 发送测试消息
  echo -e "\n${YELLOW}[6/7]${NC} 发送测试消息..."
  MESSAGE=$(curl -s -X POST "$CHATBOT_URL/api/chat/shop-$SHOP_ID/messages" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{
      "message": "你们有什么产品推荐吗？",
      "session_id": "test-session-'$(date +%s)'",
      "language": "zh"
    }' 2>/dev/null)

  if [ $? -eq 0 ]; then
    echo "$MESSAGE" | jq . 2>/dev/null || echo "$MESSAGE"
    REPLY=$(echo "$MESSAGE" | jq -r '.reply // empty' 2>/dev/null)
    if [ ! -z "$REPLY" ]; then
      echo -e "${GREEN}✓${NC} 聊天机器人回复成功"
    fi
  else
    echo -e "${YELLOW}⚠${NC} 无法发送消息 (API 端点可能不存在)"
  fi

  # 7. 性能测试
  echo -e "\n${YELLOW}[7/7]${NC} 性能测试 (5 条消息)..."
  START=$(date +%s%N)
  for i in {1..5}; do
    curl -s -X POST "$CHATBOT_URL/api/chat/shop-$SHOP_ID/messages" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $TOKEN" \
      -d "{
        \"message\": \"测试消息 $i\",
        \"session_id\": \"perf-test-$(date +%s)\",
        \"language\": \"zh\"
      }" > /dev/null 2>&1
    echo -ne "  进度: $i/5\r"
  done
  END=$(date +%s%N)
  TIME=$((($END - $START) / 1000000))
  echo -e "${GREEN}✓${NC} 性能测试完成"
  echo "  总耗时: ${TIME}ms (平均 $((TIME / 5))ms/条消息)"
else
  echo -e "\n${YELLOW}[5-7]${NC} 跳过 Chatbot-Node 相关测试"
fi

echo -e "\n${GREEN}✓ 测试完成！${NC}\n"

# 总结
echo "=== 测试总结 ==="
echo "ShopSaaS: ✓ 运行中"
echo "Shop ID $SHOP_ID: $([ "$ENABLED" = "true" ] && echo "✓ 聊天机器人已启用" || echo "⚠ 聊天机器人未启用")"
echo "SSO Token: ✓ 生成成功"
[ "$CHATBOT_RUNNING" = true ] && echo "Chatbot-Node: ✓ 运行中" || echo "Chatbot-Node: ⚠ 未运行"
echo ""
echo "提示:"
echo "  • 如果 Chatbot-Node 未运行，请在另一个终端启动它"
echo "  • 运行: docker run -d -p 3001:3000 chatbot-node:latest"
echo "  • 或: cd ../chatbot-node && npm run dev"
echo ""
