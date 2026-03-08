# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run dev          # Run with file watching (nodemon)
npm run dev:mock     # Run in mock mode (in-memory DB, no external services)

# Database (Drizzle ORM)
npm run db:generate  # Generate migration from schema changes
npm run db:push      # Push schema directly to DB (dev only)
npm run db:migrate   # Run pending migrations
npm run db:studio    # Open Drizzle Studio UI

# Testing
npm run test:e2e     # Run Playwright E2E tests
npm run test:e2e:ui  # Run Playwright with UI

# Production
npm start            # Run production server
```

## Architecture

ShopSaaS is a **control plane** for multi-tenant e-commerce. It provisions and manages EverShop instances deployed on Fly.io, triggered via GitHub Actions CI/CD.

### Core Flow

1. User creates a shop → credits deducted → job enqueued in BullMQ
2. Queue worker triggers GitHub Actions workflow → deploys EverShop to Fly.io
3. GitHub Actions webhook (`POST /api/webhooks/deployment`) updates deployment status
4. Shop becomes active with its own Fly.io app and domain

### Key Files

- `src/server.js` — Monolithic Express app (~2000 lines). All routes, middleware, and business logic live here.
- `src/db/schema.js` — Drizzle ORM schema (PostgreSQL). Source of truth for all data models.
- `src/services/queue.js` — BullMQ queue setup and worker logic for async shop provisioning.
- `src/services/fly.js` — Fly.io API client (create apps, set secrets, manage machines).
- `src/services/github.js` — GitHub Actions API client (trigger workflows, check run status).
- `src/services/evershop-provision.service.js` — Orchestrates the full shop creation sequence.
- `src/services/chatbot-extension-packager.js` — Packages chatbot extension for upload to R2.
- `src/services/compiler.service.js` — Compiles themes/extensions before deployment.

### Infrastructure Dependencies

| Service | Purpose |
|---------|---------|
| PostgreSQL | Primary DB (Drizzle ORM) |
| Redis | BullMQ job queue |
| Fly.io | Hosts each shop as a separate Fly app |
| GitHub Actions | CI/CD pipeline for EverShop deployments |
| Cloudflare R2 | Stores themes, extensions, chatbot assets |
| SMTP | Email auth (magic links, password reset) |

### Authentication

Three auth methods, all session-based (PostgreSQL session store in production):
- OAuth: Google, GitHub (Passport.js strategies)
- Magic link email (`email_tokens` table, `token_type: 'magic_link'`)
- Password with bcrypt + reset flow

### Credit System

Shops cost credits to create (`SHOP_COST_CREDITS` env var). Chatbot enablement costs additional credits (`CREDIT_CHATBOT_ENABLEMENT`). All transactions recorded in `credit_transactions` table with running balance.

### Mock Mode

`npm run dev:mock` runs with in-memory DB and stubs out Fly.io/GitHub calls. Useful for frontend work without needing real infrastructure.

### Webhook Auth

GitHub Actions callbacks to `/api/webhooks/deployment` use Bearer token auth (not session). The token is `WEBHOOK_SECRET` env var.

## Environment Variables

See `.env.example` for the full list. Key ones:

```
DATABASE_URL
REDIS_HOST / REDIS_PORT
FLY_API_TOKEN
SESSION_SECRET
GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET
SMTP_HOST / SMTP_USER / SMTP_PASS
SHOP_COST_CREDITS
CREDIT_CHATBOT_ENABLEMENT
WEBHOOK_SECRET
```
