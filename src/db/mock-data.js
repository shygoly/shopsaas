/**
 * Mock Database Module for Local Development
 *
 * Provides in-memory data storage that mirrors the production database schema exactly.
 * Used when DATABASE_URL is not configured or MOCK_MODE=true is set.
 *
 * Data Structure:
 * - All tables are stored as Maps with auto-incrementing IDs
 * - Timestamps are real Date objects (matches production behavior)
 * - Relationships are maintained through foreign keys (IDs)
 * - Soft deletes are supported
 */

class MockDatabase {
  constructor() {
    this.reset();
  }

  reset() {
    // 用户表
    this.users = new Map();

    // OAuth 账户表
    this.oauth_accounts = new Map();

    // 邮箱验证 token 表
    this.email_tokens = new Map();

    // 店铺表
    this.shops = new Map();

    // 部署记录表
    this.deployments = new Map();

    // 审计日志表
    this.audit_logs = new Map();

    // 功能订阅表
    this.subscriptions = new Map();

    // 店铺密钥表
    this.shop_secrets = new Map();

    // 积分流水表
    this.credit_transactions = new Map();

    // Auto-increment IDs for each table
    this.nextIds = {
      users: 1,
      oauth_accounts: 1,
      email_tokens: 1,
      shops: 1,
      deployments: 1,
      audit_logs: 1,
      subscriptions: 1,
      shop_secrets: 1,
      credit_transactions: 1,
    };

    // Initialize with demo data
    this.initDemoData();
  }

  /**
   * Initialize with realistic demo data
   */
  initDemoData() {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // 创建演示用户
    const userId = this.createUser({
      email: 'demo@example.com',
      password_hash: '$2a$10$YWJjZGVmZ2hpamtsbW5vcA==', // bcrypt hash of 'password'
      name: 'Demo User',
      avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=demo',
      email_verified: true,
      email_verified_at: weekAgo,
      last_login_at: yesterday,
      credits: 5000,
      first_shop_redeemed: false,
      created_at: weekAgo,
      updated_at: yesterday,
    });

    // 创建演示店铺 1
    const shop1Id = this.createShop({
      user_id: userId,
      shop_name: 'Modern Gadgets Co.',
      slug: 'modern-gadgets',
      app_name: 'modern-gadgets',
      domain: null,
      status: 'active',
      admin_email: 'admin@modern-gadgets.com',
      config: {
        theme: 'vitalis',
        currency: 'USD',
        language: 'en',
      },
      deployed_image: 'registry.fly.io/evershop:latest',
      deployed_at: weekAgo,
      machine_id: 'abc123def456',
      machine_config: {
        cpu: 1,
        memory: 512,
        region: 'sin',
      },
      runtime_metrics: {
        uptime: 99.95,
        cpu_usage: 25,
        memory_usage: 45,
      },
      chatbot_enabled: true,
      chatbot_bot_id: 'bot-abc123',
      chatbot_enabled_at: new Date(weekAgo.getTime() + 2 * 24 * 60 * 60 * 1000),
      created_at: weekAgo,
      updated_at: yesterday,
    });

    // 创建演示店铺 2
    const shop2Id = this.createShop({
      user_id: userId,
      shop_name: 'Vintage Finds',
      slug: 'vintage-finds',
      app_name: 'vintage-finds',
      domain: null,
      status: 'active',
      admin_email: 'admin@vintage-finds.com',
      config: {
        theme: 'momentum',
        currency: 'USD',
        language: 'en',
      },
      deployed_image: 'registry.fly.io/evershop:latest',
      deployed_at: new Date(weekAgo.getTime() + 1 * 24 * 60 * 60 * 1000),
      machine_id: 'def456ghi789',
      machine_config: {
        cpu: 1,
        memory: 512,
        region: 'sin',
      },
      runtime_metrics: {
        uptime: 99.92,
        cpu_usage: 30,
        memory_usage: 50,
      },
      chatbot_enabled: false,
      created_at: new Date(weekAgo.getTime() + 1 * 24 * 60 * 60 * 1000),
      updated_at: new Date(weekAgo.getTime() + 1 * 24 * 60 * 60 * 1000),
    });

    // 创建演示店铺 3
    const shop3Id = this.createShop({
      user_id: userId,
      shop_name: 'Artisan Crafts',
      slug: 'artisan-crafts',
      app_name: 'artisan-crafts',
      domain: null,
      status: 'active',
      admin_email: 'admin@artisan-crafts.com',
      config: {
        theme: 'aura',
        currency: 'USD',
        language: 'en',
      },
      deployed_image: 'registry.fly.io/evershop:latest',
      deployed_at: new Date(weekAgo.getTime() + 3 * 24 * 60 * 60 * 1000),
      machine_id: 'ghi789jkl012',
      machine_config: {
        cpu: 1,
        memory: 512,
        region: 'sin',
      },
      runtime_metrics: {
        uptime: 99.88,
        cpu_usage: 20,
        memory_usage: 40,
      },
      chatbot_enabled: false,
      created_at: new Date(weekAgo.getTime() + 3 * 24 * 60 * 60 * 1000),
      updated_at: new Date(weekAgo.getTime() + 3 * 24 * 60 * 60 * 1000),
    });

    // 创建部署记录
    this.createDeployment({
      shop_id: shop1Id,
      github_run_id: 'run-001',
      status: 'success',
      logs: '[Deployment] Build started...\n[Deployment] Build completed successfully\n[Deployment] Deployed to Fly.io',
      started_at: new Date(weekAgo.getTime() + 1 * 24 * 60 * 60 * 1000),
      completed_at: new Date(weekAgo.getTime() + 1.5 * 24 * 60 * 60 * 1000),
      created_at: weekAgo,
    });

    // 创建店铺密钥
    this.createShopSecrets({
      shop_id: shop1Id,
      sso_secret: 'sso-secret-abc123def456',
      webhook_secret: 'webhook-secret-ghi789jkl012',
    });

    this.createShopSecrets({
      shop_id: shop2Id,
      sso_secret: 'sso-secret-xyz789abc123',
      webhook_secret: 'webhook-secret-def456ghi789',
    });

    this.createShopSecrets({
      shop_id: shop3Id,
      sso_secret: 'sso-secret-mno345pqr678',
      webhook_secret: 'webhook-secret-stu901vwx234',
    });

    // 创建积分流水
    this.createCreditTransaction({
      user_id: userId,
      amount: 1000,
      reason: 'topup',
      balance_after: 5000,
      created_at: new Date(weekAgo.getTime() - 2 * 24 * 60 * 60 * 1000),
    });

    this.createCreditTransaction({
      user_id: userId,
      amount: -100,
      reason: 'shop_creation',
      related_shop_id: shop1Id,
      balance_after: 4900,
      created_at: new Date(weekAgo.getTime() - 1 * 24 * 60 * 60 * 1000),
    });

    // 创建订阅记录
    this.createSubscription({
      user_id: userId,
      shop_id: shop1Id,
      feature: 'chatbot',
      status: 'active',
      expires_at: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      created_at: new Date(weekAgo.getTime() + 2 * 24 * 60 * 60 * 1000),
    });
  }

  /**
   * User operations
   */
  createUser(data) {
    const id = this.nextIds.users++;
    const user = {
      id,
      email: data.email,
      password_hash: data.password_hash || null,
      name: data.name || null,
      avatar_url: data.avatar_url || null,
      email_verified: data.email_verified || false,
      email_verified_at: data.email_verified_at || null,
      last_login_at: data.last_login_at || null,
      password_reset_token: data.password_reset_token || null,
      password_reset_expires: data.password_reset_expires || null,
      credits: data.credits || 0,
      first_shop_redeemed: data.first_shop_redeemed || false,
      created_at: data.created_at || new Date(),
      updated_at: data.updated_at || new Date(),
    };
    this.users.set(id, user);
    return id;
  }

  getUser(id) {
    return this.users.get(id);
  }

  getUserByEmail(email) {
    for (const user of this.users.values()) {
      if (user.email === email) {
        return { ...user };
      }
    }
    return null;
  }

  updateUser(id, data) {
    const user = this.users.get(id);
    if (!user) throw new Error(`User ${id} not found`);

    const updated = {
      ...user,
      ...data,
      updated_at: new Date(),
    };
    this.users.set(id, updated);
    return updated;
  }

  getAllUsers() {
    return Array.from(this.users.values());
  }

  /**
   * Shop operations
   */
  createShop(data) {
    const id = this.nextIds.shops++;
    const shop = {
      id,
      user_id: data.user_id,
      shop_name: data.shop_name,
      slug: data.slug,
      app_name: data.app_name,
      domain: data.domain || null,
      status: data.status || 'creating',
      admin_email: data.admin_email,
      config: data.config || {},
      deployed_image: data.deployed_image || null,
      deployed_at: data.deployed_at || null,
      machine_id: data.machine_id || null,
      machine_config: data.machine_config || null,
      runtime_metrics: data.runtime_metrics || null,
      chatbot_enabled: data.chatbot_enabled || false,
      chatbot_bot_id: data.chatbot_bot_id || null,
      chatbot_enabled_at: data.chatbot_enabled_at || null,
      deleted_at: null,
      scheduled_hard_delete_at: null,
      created_at: data.created_at || new Date(),
      updated_at: data.updated_at || new Date(),
    };
    this.shops.set(id, shop);
    return id;
  }

  getShop(id) {
    const shop = this.shops.get(id);
    return shop && !shop.deleted_at ? { ...shop } : null;
  }

  getShopBySlug(slug) {
    for (const shop of this.shops.values()) {
      if (shop.slug === slug && !shop.deleted_at) {
        return { ...shop };
      }
    }
    return null;
  }

  getShopsByUserId(userId) {
    return Array.from(this.shops.values())
      .filter(s => s.user_id === userId && !s.deleted_at)
      .map(s => ({ ...s }));
  }

  updateShop(id, data) {
    const shop = this.shops.get(id);
    if (!shop || shop.deleted_at) throw new Error(`Shop ${id} not found`);

    const updated = {
      ...shop,
      ...data,
      updated_at: new Date(),
    };
    this.shops.set(id, updated);
    return updated;
  }

  deleteShop(id) {
    const shop = this.shops.get(id);
    if (!shop) throw new Error(`Shop ${id} not found`);

    const updated = {
      ...shop,
      deleted_at: new Date(),
      scheduled_hard_delete_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      updated_at: new Date(),
    };
    this.shops.set(id, updated);
    return updated;
  }

  /**
   * Deployment operations
   */
  createDeployment(data) {
    const id = this.nextIds.deployments++;
    const deployment = {
      id,
      shop_id: data.shop_id,
      github_run_id: data.github_run_id || null,
      status: data.status || 'queued',
      logs: data.logs || '',
      error_message: data.error_message || null,
      started_at: data.started_at || null,
      completed_at: data.completed_at || null,
      created_at: data.created_at || new Date(),
    };
    this.deployments.set(id, deployment);
    return id;
  }

  getDeploymentsByShopId(shopId) {
    return Array.from(this.deployments.values())
      .filter(d => d.shop_id === shopId)
      .sort((a, b) => b.created_at - a.created_at)
      .map(d => ({ ...d }));
  }

  updateDeployment(id, data) {
    const deployment = this.deployments.get(id);
    if (!deployment) throw new Error(`Deployment ${id} not found`);

    const updated = {
      ...deployment,
      ...data,
    };
    this.deployments.set(id, updated);
    return updated;
  }

  /**
   * Audit log operations
   */
  createAuditLog(data) {
    const id = this.nextIds.audit_logs++;
    const log = {
      id,
      user_id: data.user_id || null,
      action: data.action,
      resource_type: data.resource_type || null,
      resource_id: data.resource_id || null,
      details: data.details || null,
      ip_address: data.ip_address || null,
      user_agent: data.user_agent || null,
      created_at: data.created_at || new Date(),
    };
    this.audit_logs.set(id, log);
    return id;
  }

  /**
   * Subscription operations
   */
  createSubscription(data) {
    const id = this.nextIds.subscriptions++;
    const subscription = {
      id,
      user_id: data.user_id,
      shop_id: data.shop_id,
      feature: data.feature,
      status: data.status || 'active',
      expires_at: data.expires_at || null,
      created_at: data.created_at || new Date(),
      updated_at: data.updated_at || new Date(),
    };
    this.subscriptions.set(id, subscription);
    return id;
  }

  getSubscriptionsByShopId(shopId) {
    return Array.from(this.subscriptions.values())
      .filter(s => s.shop_id === shopId)
      .map(s => ({ ...s }));
  }

  /**
   * Shop secrets operations
   */
  createShopSecrets(data) {
    const id = this.nextIds.shop_secrets++;
    const secrets = {
      id,
      shop_id: data.shop_id,
      sso_secret: data.sso_secret,
      webhook_secret: data.webhook_secret,
      created_at: data.created_at || new Date(),
      updated_at: data.updated_at || new Date(),
    };
    this.shop_secrets.set(data.shop_id, secrets);
    return id;
  }

  getShopSecrets(shopId) {
    const secrets = this.shop_secrets.get(shopId);
    return secrets ? { ...secrets } : null;
  }

  /**
   * Credit transaction operations
   */
  createCreditTransaction(data) {
    const id = this.nextIds.credit_transactions++;
    const transaction = {
      id,
      user_id: data.user_id,
      amount: data.amount,
      reason: data.reason,
      related_shop_id: data.related_shop_id || null,
      balance_after: data.balance_after,
      created_at: data.created_at || new Date(),
    };
    this.credit_transactions.set(id, transaction);
    return id;
  }

  getCreditTransactionsByUserId(userId, limit = 50) {
    return Array.from(this.credit_transactions.values())
      .filter(t => t.user_id === userId)
      .sort((a, b) => b.created_at - a.created_at)
      .slice(0, limit)
      .map(t => ({ ...t }));
  }

  /**
   * Get mock database statistics
   */
  getStats() {
    return {
      users: this.users.size,
      shops: Array.from(this.shops.values()).filter(s => !s.deleted_at).length,
      deployments: this.deployments.size,
      subscriptions: this.subscriptions.size,
      credit_transactions: this.credit_transactions.size,
      audit_logs: this.audit_logs.size,
    };
  }
}

// Singleton instance
export const mockDb = new MockDatabase();

export default mockDb;
