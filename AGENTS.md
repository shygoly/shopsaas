# AGENTS.md

## Cursor Cloud specific instructions

### Overview

ShopSaaS is a multi-tenant SaaS platform for deploying EverShop e-commerce stores on Fly.io. It uses Node.js + Express, PostgreSQL, Redis (BullMQ), and vanilla HTML/CSS/JS frontend.

### Services

| Service | Purpose | Default Port/Config |
|---------|---------|---------------------|
| Express app | Main ShopSaaS server | Port 3000 (`npm run dev`) |
| PostgreSQL | User data, shops, sessions | Port 5432 |
| Redis | BullMQ job queue for shop deployments | Port 6379 |

### Starting services

1. **PostgreSQL**: `sudo pg_ctlcluster 16 main start`
2. **Redis**: `sudo redis-server --daemonize yes`
3. **App**: `npm run dev` (uses `node --watch` for hot reload)

Ensure a `.env` file exists (see `.env.example`). Required variables: `DATABASE_URL`, `SESSION_SECRET`. Redis vars (`REDIS_HOST`, `REDIS_PORT`) enable the BullMQ queue.

### Database

- Bootstrap is **automatic** on startup via `src/db/bootstrap.js` — all tables/columns are created via DDL if missing. No manual migration step needed.
- Dev credentials: user `shopsaas`, password `shopsaas`, database `shopsaas`.

### Testing

- **E2E tests**: `npx playwright test` (Playwright, Chromium). Config in `playwright.config.js`.
- Playwright auto-starts the dev server unless `SKIP_WEB_SERVER=1` is set.
- The chatbot integration test (`e2e/test-chatbot-integration.spec.js`) targets production and requires deployed shops — skip it locally.
- **No ESLint/linter** is configured in the repo.

### Known caveats

- **Password auth is broken**: `src/auth/password.js` imports `sendEmail` from `./email.js`, but that module doesn't export it. Use magic link auth (`POST /auth/email/send`) for local testing. In dev mode, the magic link URL is logged to the console/stdout.
- External service integrations (Fly.io, GitHub Actions, OAuth, email) require API tokens that are not needed for basic local dev/testing. The app starts and warns about missing tokens but functions for auth and dashboard flows.
- BullMQ emits deprecation warnings about `maxRetriesPerRequest` — these are harmless.
