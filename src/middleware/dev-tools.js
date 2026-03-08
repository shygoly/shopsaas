/**
 * Development Tools Middleware
 *
 * Provides development-only API endpoints for:
 * - Mock data management
 * - Database statistics
 * - Testing utilities
 *
 * These endpoints are ONLY available in development mode.
 */

import { dbAdapter } from '../db/adapter.js';

export function setupDevTools(app) {
  // Only enable in development or mock mode
  const isDev = process.env.NODE_ENV === 'development' || dbAdapter.isMockMode();

  if (!isDev) {
    return; // Skip dev tools in production
  }

  /**
   * GET /api/dev/stats
   * Get database statistics and current state
   */
  app.get('/api/dev/stats', async (req, res) => {
    try {
      const stats = await dbAdapter.getStats();
      const isMock = dbAdapter.isMockMode();

      res.json({
        status: 'ok',
        mode: isMock ? 'mock' : 'production',
        stats,
        message: isMock ? 'Running with in-memory mock database' : 'Running with production database',
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  });

  /**
   * GET /api/dev/users
   * List all users (development only)
   */
  app.get('/api/dev/users', async (req, res) => {
    try {
      const users = await dbAdapter.getAllUsers();

      // Remove sensitive data
      const safeUsers = users.map(u => ({
        id: u.id,
        email: u.email,
        name: u.name,
        avatar_url: u.avatar_url,
        credits: u.credits,
        email_verified: u.email_verified,
        created_at: u.created_at,
        last_login_at: u.last_login_at,
      }));

      res.json({
        status: 'ok',
        count: safeUsers.length,
        users: safeUsers,
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  });

  /**
   * POST /api/dev/reset-mock
   * Reset mock database to initial state (mock mode only)
   */
  app.post('/api/dev/reset-mock', async (req, res) => {
    try {
      if (!dbAdapter.isMockMode()) {
        return res.status(403).json({
          status: 'error',
          message: 'Reset is only available in mock mode',
        });
      }

      await dbAdapter.resetMockData();

      res.json({
        status: 'ok',
        message: 'Mock database reset to default state',
        stats: await dbAdapter.getStats(),
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  });

  /**
   * GET /api/dev/env
   * Get current environment configuration (sanitized)
   */
  app.get('/api/dev/env', (req, res) => {
    // Only show safe environment variables
    const safeEnv = {
      NODE_ENV: process.env.NODE_ENV,
      PORT: process.env.PORT,
      MOCK_MODE: process.env.MOCK_MODE === 'true',
      DATABASE_CONFIGURED: !!process.env.DATABASE_URL && process.env.DATABASE_URL.length > 0,
      EMAIL_SERVICE: process.env.EMAIL_SERVICE || 'none',
      GITHUB_CONFIGURED: !!process.env.GITHUB_TOKEN && process.env.GITHUB_TOKEN.length > 0,
      FLY_CONFIGURED: !!process.env.FLY_API_TOKEN && process.env.FLY_API_TOKEN.length > 0,
      REDIS_CONFIGURED: !!process.env.REDIS_HOST && process.env.REDIS_HOST.length > 0,
      LOG_LEVEL: process.env.LOG_LEVEL || 'info',
    };

    res.json({
      status: 'ok',
      environment: safeEnv,
    });
  });

  /**
   * GET /api/dev/demo-user
   * Get demo user credentials for login (mock mode only)
   */
  app.get('/api/dev/demo-user', (req, res) => {
    if (!dbAdapter.isMockMode()) {
      return res.status(403).json({
        status: 'error',
        message: 'Demo user info is only available in mock mode',
      });
    }

    res.json({
      status: 'ok',
      message: 'Use these credentials to log in',
      credentials: {
        email: 'demo@example.com',
        password: 'password',
      },
      notes: [
        'This is the default demo user created in mock mode',
        'User has 5000 credits',
        'User has 3 demo shops',
        'Password is plain text for demo purposes only',
      ],
    });
  });

  /**
   * GET /api/dev/mock-data
   * Get current mock data dump (detailed, mock mode only)
   */
  app.get('/api/dev/mock-data', async (req, res) => {
    try {
      if (!dbAdapter.isMockMode()) {
        return res.status(403).json({
          status: 'error',
          message: 'Data dump is only available in mock mode',
        });
      }

      // Build a dump of all mock data
      const mockDb = dbAdapter.db;
      const dump = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        stats: await dbAdapter.getStats(),
        data: {
          users: Array.from(mockDb.users.values()).map(u => ({
            ...u,
            password_hash: '***HIDDEN***',
          })),
          shops: Array.from(mockDb.shops.values()).filter(s => !s.deleted_at),
          deployments: Array.from(mockDb.deployments.values()).slice(-10), // Last 10
          subscriptions: Array.from(mockDb.subscriptions.values()),
          credit_transactions: Array.from(mockDb.credit_transactions.values()).sort(
            (a, b) => b.created_at - a.created_at
          ).slice(-20), // Last 20
          shop_secrets: Array.from(mockDb.shop_secrets.values()).map(s => ({
            ...s,
            sso_secret: s.sso_secret.substring(0, 8) + '...HIDDEN',
            webhook_secret: s.webhook_secret.substring(0, 8) + '...HIDDEN',
          })),
        },
      };

      res.json(dump);
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  });

  /**
   * POST /api/dev/add-test-shop
   * Add a test shop (mock mode only)
   */
  app.post('/api/dev/add-test-shop', async (req, res) => {
    try {
      if (!dbAdapter.isMockMode()) {
        return res.status(403).json({
          status: 'error',
          message: 'Test shops can only be created in mock mode',
        });
      }

      const { shop_name, slug } = req.body;
      if (!shop_name || !slug) {
        return res.status(400).json({
          status: 'error',
          message: 'shop_name and slug are required',
        });
      }

      // Get first user (demo user)
      const users = await dbAdapter.getAllUsers();
      if (users.length === 0) {
        return res.status(400).json({
          status: 'error',
          message: 'No users found, reset mock data first',
        });
      }

      const shopId = await dbAdapter.createShop({
        user_id: users[0].id,
        shop_name,
        slug,
        app_name: slug,
        admin_email: `admin@${slug}.com`,
        status: 'active',
        config: { theme: 'vitalis', currency: 'USD' },
        created_at: new Date(),
      });

      const shop = await dbAdapter.getShop(shopId);

      res.json({
        status: 'ok',
        message: 'Test shop created',
        shop,
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  });

  console.log('[Dev Tools] Development tools enabled');
  console.log('[Dev Tools] Available endpoints:');
  console.log('  GET  /api/dev/stats           - Database statistics');
  console.log('  GET  /api/dev/users           - List all users');
  console.log('  GET  /api/dev/env             - Environment configuration');
  console.log('  GET  /api/dev/demo-user       - Demo user credentials');
  console.log('  GET  /api/dev/mock-data       - Full mock data dump');
  console.log('  POST /api/dev/reset-mock      - Reset mock database');
  console.log('  POST /api/dev/add-test-shop   - Create test shop');
}

export default setupDevTools;
