/**
 * Database Adapter Layer
 *
 * Provides a unified interface for both production (Drizzle/PostgreSQL) and
 * development (In-memory mock) modes. The adapter automatically selects the
 * appropriate backend based on environment configuration.
 */

import { db as productionDb } from './index.js';
import { mockDb } from './mock-data.js';
import { eq, desc } from 'drizzle-orm';
import * as schema from './schema.js';

// Determine which database mode to use
const USE_MOCK = process.env.MOCK_MODE === 'true' || !process.env.DATABASE_URL;

console.log(`[Database] Mode: ${USE_MOCK ? 'MOCK' : 'PRODUCTION'}`);

/**
 * Database adapter that provides a unified interface
 */
class DatabaseAdapter {
  constructor() {
    this.isMock = USE_MOCK;
    this.db = USE_MOCK ? mockDb : productionDb;
  }

  /**
   * USER OPERATIONS
   */

  async createUser(data) {
    if (this.isMock) {
      return this.db.createUser(data);
    } else {
      const result = await this.db.insert(schema.users).values(data).returning();
      return result[0]?.id;
    }
  }

  async getUser(id) {
    if (this.isMock) {
      return this.db.getUser(id);
    } else {
      const result = await this.db.select().from(schema.users).where(eq(schema.users.id, id));
      return result[0];
    }
  }

  async getUserByEmail(email) {
    if (this.isMock) {
      return this.db.getUserByEmail(email);
    } else {
      const result = await this.db.select().from(schema.users).where(eq(schema.users.email, email));
      return result[0];
    }
  }

  async updateUser(id, data) {
    if (this.isMock) {
      return this.db.updateUser(id, data);
    } else {
      const result = await this.db.update(schema.users).set(data).where(eq(schema.users.id, id)).returning();
      return result[0];
    }
  }

  async getAllUsers() {
    if (this.isMock) {
      return this.db.getAllUsers();
    } else {
      return await this.db.select().from(schema.users);
    }
  }

  /**
   * SHOP OPERATIONS
   */

  async createShop(data) {
    if (this.isMock) {
      return this.db.createShop(data);
    } else {
      const result = await this.db.insert(schema.shops).values(data).returning();
      return result[0]?.id;
    }
  }

  async getShop(id) {
    if (this.isMock) {
      return this.db.getShop(id);
    } else {
      const result = await this.db.select().from(schema.shops).where(eq(schema.shops.id, id));
      return result[0];
    }
  }

  async getShopBySlug(slug) {
    if (this.isMock) {
      return this.db.getShopBySlug(slug);
    } else {
      const result = await this.db.select().from(schema.shops).where(eq(schema.shops.slug, slug));
      return result[0];
    }
  }

  async getShopsByUserId(userId) {
    if (this.isMock) {
      return this.db.getShopsByUserId(userId);
    } else {
      return await this.db.select().from(schema.shops).where(eq(schema.shops.user_id, userId));
    }
  }

  async updateShop(id, data) {
    if (this.isMock) {
      return this.db.updateShop(id, data);
    } else {
      const result = await this.db.update(schema.shops).set(data).where(eq(schema.shops.id, id)).returning();
      return result[0];
    }
  }

  async deleteShop(id) {
    if (this.isMock) {
      return this.db.deleteShop(id);
    } else {
      const result = await this.db.update(schema.shops).set({
        deleted_at: new Date(),
        scheduled_hard_delete_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      }).where(eq(schema.shops.id, id)).returning();
      return result[0];
    }
  }

  /**
   * DEPLOYMENT OPERATIONS
   */

  async createDeployment(data) {
    if (this.isMock) {
      return this.db.createDeployment(data);
    } else {
      const result = await this.db.insert(schema.deployments).values(data).returning();
      return result[0]?.id;
    }
  }

  async getDeploymentsByShopId(shopId) {
    if (this.isMock) {
      return this.db.getDeploymentsByShopId(shopId);
    } else {
      return await this.db.select().from(schema.deployments)
        .where(eq(schema.deployments.shop_id, shopId))
        .orderBy(desc(schema.deployments.created_at));
    }
  }

  async updateDeployment(id, data) {
    if (this.isMock) {
      return this.db.updateDeployment(id, data);
    } else {
      const result = await this.db.update(schema.deployments)
        .set(data)
        .where(eq(schema.deployments.id, id))
        .returning();
      return result[0];
    }
  }

  /**
   * AUDIT LOG OPERATIONS
   */

  async createAuditLog(data) {
    if (this.isMock) {
      return this.db.createAuditLog(data);
    } else {
      const result = await this.db.insert(schema.audit_logs).values(data).returning();
      return result[0]?.id;
    }
  }

  /**
   * SUBSCRIPTION OPERATIONS
   */

  async createSubscription(data) {
    if (this.isMock) {
      return this.db.createSubscription(data);
    } else {
      const result = await this.db.insert(schema.subscriptions).values(data).returning();
      return result[0]?.id;
    }
  }

  async getSubscriptionsByShopId(shopId) {
    if (this.isMock) {
      return this.db.getSubscriptionsByShopId(shopId);
    } else {
      return await this.db.select().from(schema.subscriptions)
        .where(eq(schema.subscriptions.shop_id, shopId));
    }
  }

  /**
   * SHOP SECRETS OPERATIONS
   */

  async createShopSecrets(data) {
    if (this.isMock) {
      return this.db.createShopSecrets(data);
    } else {
      const result = await this.db.insert(schema.shop_secrets).values(data).returning();
      return result[0]?.id;
    }
  }

  async getShopSecrets(shopId) {
    if (this.isMock) {
      return this.db.getShopSecrets(shopId);
    } else {
      const result = await this.db.select().from(schema.shop_secrets)
        .where(eq(schema.shop_secrets.shop_id, shopId));
      return result[0];
    }
  }

  /**
   * CREDIT TRANSACTION OPERATIONS
   */

  async createCreditTransaction(data) {
    if (this.isMock) {
      return this.db.createCreditTransaction(data);
    } else {
      const result = await this.db.insert(schema.credit_transactions).values(data).returning();
      return result[0]?.id;
    }
  }

  async getCreditTransactionsByUserId(userId, limit = 50) {
    if (this.isMock) {
      return this.db.getCreditTransactionsByUserId(userId, limit);
    } else {
      return await this.db.select().from(schema.credit_transactions)
        .where(eq(schema.credit_transactions.user_id, userId))
        .orderBy(desc(schema.credit_transactions.created_at))
        .limit(limit);
    }
  }

  /**
   * UTILITY METHODS
   */

  async getStats() {
    if (this.isMock) {
      return this.db.getStats();
    } else {
      // For production, you might want to implement actual stats query
      return {
        users: (await this.getAllUsers()).length,
        shops: (await this.db.select().from(schema.shops)).length,
      };
    }
  }

  isMockMode() {
    return this.isMock;
  }

  async resetMockData() {
    if (this.isMock) {
      this.db.reset();
      console.log('[Database] Mock data reset to default state');
    } else {
      console.warn('[Database] Cannot reset production database');
    }
  }
}

// Export singleton adapter
export const dbAdapter = new DatabaseAdapter();

export default dbAdapter;
