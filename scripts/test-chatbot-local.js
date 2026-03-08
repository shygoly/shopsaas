#!/usr/bin/env node

/**
 * 本地聊天机器人测试脚本
 *
 * 用法:
 *   node scripts/test-chatbot-local.js
 *
 * 这个脚本测试以下功能：
 * 1. 获取聊天机器人状态
 * 2. 生成 SSO Token
 * 3. 测试聊天 API
 * 4. 测试配置更新
 * 5. 性能测试
 */

import axios from 'axios';
import { dbAdapter } from '../src/db/adapter.js';
import * as chatbotIntegration from '../src/services/chatbot-integration.service.js';

const API_URL = process.env.API_URL || 'http://localhost:3000';
const CHATBOT_URL = process.env.CHATBOT_BASE_URL || 'http://localhost:3001';
const SHOP_ID = 1; // 使用第一个演示店铺

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.cyan}ℹ${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  section: (msg) => console.log(`\n${colors.bright}${colors.cyan}${msg}${colors.reset}`),
};

/**
 * 测试 1: 获取聊天机器人状态
 */
async function testChatbotStatus() {
  log.section('[测试 1] 获取聊天机器人状态');

  try {
    const shop = await dbAdapter.getShop(SHOP_ID);

    if (!shop) {
      log.error(`店铺不存在: ${SHOP_ID}`);
      return false;
    }

    log.info(`店铺: ${shop.shop_name}`);
    log.info(`聊天机器人状态: ${shop.chatbot_enabled ? '已启用' : '未启用'}`);

    if (shop.chatbot_enabled) {
      log.success(`聊天机器人已启用`);
      log.info(`Bot ID: ${shop.chatbot_bot_id}`);
      log.info(`启用时间: ${new Date(shop.chatbot_enabled_at).toISOString()}`);
      return true;
    } else {
      log.warn(`聊天机器人未启用`);
      return false;
    }
  } catch (error) {
    log.error(`获取状态失败: ${error.message}`);
    return false;
  }
}

/**
 * 测试 2: 获取店铺密钥
 */
async function testShopSecrets() {
  log.section('[测试 2] 获取店铺密钥');

  try {
    const secrets = await dbAdapter.getShopSecrets(SHOP_ID);

    if (!secrets) {
      log.error(`店铺密钥不存在`);
      return false;
    }

    log.success(`店铺密钥存在`);
    log.info(`SSO Secret: ${secrets.sso_secret.substring(0, 20)}...`);
    log.info(`Webhook Secret: ${secrets.webhook_secret.substring(0, 20)}...`);
    return true;
  } catch (error) {
    log.error(`获取密钥失败: ${error.message}`);
    return false;
  }
}

/**
 * 测试 3: 生成 SSO Token
 */
async function testSSOTokenGeneration() {
  log.section('[测试 3] 生成 SSO Token');

  try {
    const token = await chatbotIntegration.issueSSOToken(SHOP_ID, 'admin');

    if (!token) {
      log.error(`Token 生成失败`);
      return false;
    }

    log.success(`SSO Token 生成成功`);
    log.info(`Token: ${token.substring(0, 50)}...`);

    // 尝试验证 token
    const parts = token.split('.');
    if (parts.length === 3) {
      const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
      log.info(`Token 载荷: ${JSON.stringify(payload)}`);
      return true;
    }

    return false;
  } catch (error) {
    log.error(`Token 生成失败: ${error.message}`);
    return false;
  }
}

/**
 * 测试 4: 检查 Chatbot-Node 连接
 */
async function testChatbotConnection() {
  log.section('[测试 4] 检查 Chatbot-Node 连接');

  try {
    const response = await axios.get(`${CHATBOT_URL}/health`, {
      timeout: 5000,
    });

    if (response.status === 200) {
      log.success(`Chatbot-Node 正在运行`);
      log.info(`URL: ${CHATBOT_URL}`);
      return true;
    }
  } catch (error) {
    log.warn(`Chatbot-Node 未运行或无法连接`);
    log.info(`URL 应为: ${CHATBOT_URL}`);
    log.info(`错误: ${error.message}`);
    return false;
  }
}

/**
 * 测试 5: 模拟聊天消息
 */
async function testChatMessage() {
  log.section('[测试 5] 模拟聊天消息');

  const chatbotRunning = await testChatbotConnection();

  if (!chatbotRunning) {
    log.warn(`Chatbot-Node 未运行，跳过此测试`);
    return false;
  }

  try {
    const token = await chatbotIntegration.issueSSOToken(SHOP_ID, 'admin');

    // 模拟发送消息
    const response = await axios.post(
      `${CHATBOT_URL}/api/chat/shop-${SHOP_ID}/messages`,
      {
        message: '你们有什么产品推荐吗？',
        session_id: `test-session-${Date.now()}`,
        language: 'zh',
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );

    if (response.data && response.data.reply) {
      log.success(`聊天消息发送成功`);
      log.info(`回复: ${response.data.reply.substring(0, 100)}...`);
      return true;
    } else {
      log.error(`聊天回复无效: ${JSON.stringify(response.data)}`);
      return false;
    }
  } catch (error) {
    if (error.response?.status === 404) {
      log.warn(`Chatbot API 端点不存在，可能是 Chatbot-Node 版本不同`);
      return false;
    }
    log.error(`聊天消息测试失败: ${error.message}`);
    return false;
  }
}

/**
 * 测试 6: 获取聊天机器人配置
 */
async function testGetChatbotConfig() {
  log.section('[测试 6] 获取聊天机器人配置');

  const chatbotRunning = await testChatbotConnection();

  if (!chatbotRunning) {
    log.warn(`Chatbot-Node 未运行，跳过此测试`);
    return false;
  }

  try {
    const token = await chatbotIntegration.issueSSOToken(SHOP_ID, 'admin');

    const response = await axios.get(
      `${CHATBOT_URL}/api/admin/tenants/shop-${SHOP_ID}/config`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        timeout: 5000,
      }
    );

    if (response.data) {
      log.success(`聊天机器人配置获取成功`);
      log.info(`配置: ${JSON.stringify(response.data, null, 2)}`);
      return true;
    }
  } catch (error) {
    if (error.response?.status === 404) {
      log.warn(`配置端点不存在，可能是 Chatbot-Node 未配置`);
      return false;
    }
    log.error(`获取配置失败: ${error.message}`);
    return false;
  }
}

/**
 * 测试 7: 性能测试
 */
async function testPerformance() {
  log.section('[测试 7] 性能测试 (10 条消息)');

  const chatbotRunning = await testChatbotConnection();

  if (!chatbotRunning) {
    log.warn(`Chatbot-Node 未运行，跳过此测试`);
    return false;
  }

  try {
    const token = await chatbotIntegration.issueSSOToken(SHOP_ID, 'admin');
    const sessionId = `perf-test-${Date.now()}`;

    const startTime = Date.now();
    const requests = [];

    for (let i = 1; i <= 10; i++) {
      requests.push(
        axios.post(
          `${CHATBOT_URL}/api/chat/shop-${SHOP_ID}/messages`,
          {
            message: `测试消息 ${i}`,
            session_id: sessionId,
            language: 'zh',
          },
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            timeout: 10000,
          }
        ).catch(err => {
          log.warn(`消息 ${i} 失败: ${err.message}`);
          return null;
        })
      );
    }

    const results = await Promise.all(requests);
    const successful = results.filter(r => r !== null).length;
    const totalTime = Date.now() - startTime;
    const avgTime = totalTime / successful;

    log.success(`性能测试完成`);
    log.info(`成功: ${successful}/10`);
    log.info(`总耗时: ${totalTime}ms`);
    log.info(`平均耗时: ${avgTime.toFixed(2)}ms/条消息`);

    return successful === 10;
  } catch (error) {
    log.error(`性能测试失败: ${error.message}`);
    return false;
  }
}

/**
 * 测试 8: 检查订阅状态
 */
async function testSubscription() {
  log.section('[测试 8] 检查聊天机器人订阅');

  try {
    const db = dbAdapter.db;

    // 在 mock 模式下直接访问 subscriptions
    if (dbAdapter.isMockMode()) {
      const subscriptions = db.getSubscriptionsByShopId(SHOP_ID);
      const chatbotSub = subscriptions.find(s => s.feature === 'chatbot');

      if (chatbotSub) {
        log.success(`聊天机器人订阅已激活`);
        log.info(`订阅 ID: ${chatbotSub.id}`);
        log.info(`状态: ${chatbotSub.status}`);
        log.info(`过期时间: ${new Date(chatbotSub.expires_at).toISOString()}`);
        return true;
      } else {
        log.warn(`聊天机器人订阅不存在`);
        return false;
      }
    } else {
      log.info(`非 Mock 模式，跳过直接数据库访问`);
      return true;
    }
  } catch (error) {
    log.error(`订阅检查失败: ${error.message}`);
    return false;
  }
}

/**
 * 主测试函数
 */
async function runTests() {
  console.log(`\n${colors.bright}${colors.cyan}🤖 ShopSaaS 聊天机器人本地测试${colors.reset}\n`);

  log.info(`API URL: ${API_URL}`);
  log.info(`Chatbot URL: ${CHATBOT_URL}`);
  log.info(`Shop ID: ${SHOP_ID}`);
  log.info(`数据库模式: ${dbAdapter.isMockMode() ? 'MOCK' : 'PRODUCTION'}`);

  const results = [];

  // 运行所有测试
  results.push(['获取聊天机器人状态', await testChatbotStatus()]);
  results.push(['获取店铺密钥', await testShopSecrets()]);
  results.push(['生成 SSO Token', await testSSOTokenGeneration()]);
  results.push(['Chatbot-Node 连接', await testChatbotConnection()]);

  // 只有在 Chatbot-Node 运行时才运行这些测试
  const chatbotConnected = results[3][1];
  if (chatbotConnected) {
    results.push(['聊天消息测试', await testChatMessage()]);
    results.push(['获取聊天配置', await testGetChatbotConfig()]);
    results.push(['性能测试', await testPerformance()]);
  }

  results.push(['订阅检查', await testSubscription()]);

  // 输出总结
  log.section('测试总结');
  const passed = results.filter(r => r[1]).length;
  const total = results.length;

  results.forEach(([name, passed]) => {
    const symbol = passed ? `${colors.green}✓${colors.reset}` : `${colors.yellow}○${colors.reset}`;
    console.log(`${symbol} ${name}`);
  });

  console.log(`\n${colors.bright}${colors.green}通过: ${passed}/${total}${colors.reset}`);

  if (passed === total) {
    log.success('所有测试通过！');
    return 0;
  } else if (passed > 0) {
    log.warn(`部分测试通过 (${total - passed} 个跳过或失败)`);
    return 1;
  } else {
    log.error('所有测试失败！');
    return 1;
  }
}

// 执行测试
runTests()
  .then(code => process.exit(code))
  .catch(error => {
    log.error(`测试执行出错: ${error.message}`);
    process.exit(1);
  });
