# ShopSaaS - Quick Start Guide

## Get Running in 30 Seconds

### Option 1: With Mock Data (Recommended for Dev)

```bash
# Install dependencies
npm install

# Copy environment config (already done)
# .env.local is already set up with MOCK_MODE=true

# Start the development server
npm run dev
```

The app will automatically:
- ✅ Initialize in-memory mock database
- ✅ Load demo user: `demo@example.com` / `password`
- ✅ Load 3 demo shops with realistic data
- ✅ Start on http://localhost:3000
- ✅ Enable development tools at `/api/dev/*`

### Option 2: With Real PostgreSQL

```bash
# 1. Install PostgreSQL
brew install postgresql@15

# 2. Create development database
createdb shopsaas_dev

# 3. Update .env.local
cat > .env.local << 'EOF'
DATABASE_URL=postgres://user:password@localhost:5432/shopsaas_dev
MOCK_MODE=false
NODE_ENV=development
EOF

# 4. Apply database migrations
npm run db:push

# 5. Start the server
npm run dev
```

## Demo Account (Mock Mode Only)

```
Email: demo@example.com
Password: password
Credits: 5000
Shops: 3 (Modern Gadgets, Vintage Finds, Artisan Crafts)
```

## Development Commands

### View Database Stats
```bash
npm run dev:stats
```

Output:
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

### Reset Mock Data
```bash
npm run dev:reset
```

### List All Users
```bash
npm run dev:users
```

### View Environment Config
```bash
curl http://localhost:3000/api/dev/env | jq .
```

### View Full Mock Data Dump
```bash
curl http://localhost:3000/api/dev/mock-data | jq .
```

### Create Test Shop via API
```bash
curl -X POST http://localhost:3000/api/dev/add-test-shop \
  -H "Content-Type: application/json" \
  -d '{
    "shop_name": "Test Shop",
    "slug": "test-shop"
  }' | jq .
```

## Development Workflow

### 1. Start the Server
```bash
npm run dev
```

Watch for this output:
```
[Database] Mock mode enabled - skipping connection test
[Database] Using in-memory mock database with demo data
[Dev Tools] Development tools enabled
```

### 2. Open Dashboard
Open http://localhost:3000 in your browser

### 3. Login with Demo Account
- Email: demo@example.com
- Password: password

### 4. Try Creating a Shop
Dashboard → Create Shop → Enter details

### 5. Check Database Stats
Terminal:
```bash
npm run dev:stats
```

## Troubleshooting

### Mock Data Not Persisting
**Expected behavior** - Mock data is in-memory. Restart the server to reset to demo data.

To reset without restarting:
```bash
npm run dev:reset
```

### Can't Login
1. Check that you're using: `demo@example.com` / `password`
2. Reset mock data: `npm run dev:reset`
3. Reload the page

### Port Already in Use
Change the PORT:
```bash
PORT=3001 npm run dev
```

Then access at http://localhost:3001

### Need Real Database Instead
```bash
# Update .env.local
DATABASE_URL=postgres://...
MOCK_MODE=false

# Install schema
npm run db:push

# Restart
npm run dev
```

## Available Endpoints

### Authentication
- `POST /auth/password/login` - Login with email/password
- `POST /auth/password/register` - Register new account
- `POST /auth/logout` - Logout
- `GET /api/user` - Get current user

### Shops
- `GET /api/shops` - List user's shops
- `GET /api/shops/:id/status` - Get shop status
- `POST /api/shops` - Create new shop
- `PATCH /api/shops/:id` - Update shop
- `DELETE /api/shops/:id` - Delete shop (soft delete)

### Development (Mock Mode Only)
- `GET /api/dev/stats` - Database statistics
- `GET /api/dev/users` - List all users
- `GET /api/dev/env` - Environment config
- `GET /api/dev/demo-user` - Demo credentials
- `GET /api/dev/mock-data` - Full data dump
- `POST /api/dev/reset-mock` - Reset to demo data
- `POST /api/dev/add-test-shop` - Create test shop

## Project Structure

```
shopsaas/
├── .env.local              # Local development config (MOCK_MODE=true)
├── .env.local.example      # Template for .env.local
├── package.json            # NPM scripts & dependencies
├── src/
│   ├── server.js           # Express server
│   ├── auth/               # Authentication (OAuth, password, email)
│   ├── db/
│   │   ├── index.js        # Production DB (PostgreSQL)
│   │   ├── adapter.js      # Mock/Production abstraction layer
│   │   ├── mock-data.js    # In-memory mock database
│   │   ├── schema.js       # Database schema
│   │   └── bootstrap.js    # Schema initialization
│   ├── services/           # Business logic
│   ├── middleware/
│   │   └── dev-tools.js    # Development endpoints
│   └── routes/             # API routes
├── public/                 # Frontend HTML/JS
│   ├── dashboard.html
│   ├── shops.html
│   ├── billing.html
│   ├── ai-assistant.html
│   ├── js/
│   │   ├── session.js      # Session management
│   │   ├── navigation.js   # Menu rendering
│   │   └── i18n.js         # Internationalization
│   └── layout.html         # Reference layout
└── QUICK_START.md          # This file
```

## Next Steps

1. **Explore the UI** - Create shops, manage billing
2. **Test APIs** - Use curl or Postman to test endpoints
3. **Enable Chatbot** - Optional: Configure AI assistant
4. **Check Logs** - Monitor deployment status
5. **Read Full Docs** - See LOCAL_DEVELOPMENT.md for detailed info

## Questions?

- See **LOCAL_DEVELOPMENT.md** for comprehensive documentation
- Check **INTEGRATION_GUIDE.md** for API details
- Review **REFACTORING_SUMMARY.md** for frontend architecture

---

**Happy developing! 🚀**
