# 📖 Local Development Documentation Index

Welcome to ShopSaaS local development! This index helps you navigate all available documentation.

## 🚀 Getting Started (Start Here!)

### [QUICK_START.md](./QUICK_START.md) - 5 min read
**Start here if you want to get running immediately.**

Quick commands to:
- Start the development server
- Login with demo account
- Check database stats
- Reset mock data
- Create test shops via API

**Best for:** Quick reference, common tasks, troubleshooting

---

## 📚 Complete Documentation

### [LOCAL_DEVELOPMENT.md](./LOCAL_DEVELOPMENT.md) - 15 min read
**Comprehensive guide with everything you need to know.**

Sections:
- Quick start setup (4 steps)
- Mock mode explanation (pros/cons)
- Demo data documentation
- Local development features
- Development workflow examples
- Troubleshooting guide
- Performance considerations
- Switching to PostgreSQL

**Best for:** Learning, understanding architecture, advanced usage

---

### [SETUP_COMPLETE.md](./SETUP_COMPLETE.md) - 10 min read
**What was built and why.**

Sections:
- All files created and their purpose
- Architecture overview with diagram
- Development workflow steps
- Key features explained
- File structure
- Switching databases
- Support and next steps

**Best for:** Understanding the implementation, architecture overview

---

## 💻 Reference Guides

### [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) - Already exists
**API endpoint documentation and examples.**

Contains:
- Complete API reference
- All available endpoints
- Request/response examples
- Error handling
- Integration patterns

**Best for:** API reference, endpoint documentation

---

## 🔧 Configuration

### [.env.local.example](./.env.local.example)
**Environment configuration template with all options documented.**

Sections:
- Database & mock mode
- Server configuration
- OAuth providers
- GitHub integration
- Fly.io integration
- Email configuration
- Redis configuration
- Logging setup

**Best for:** Understanding all configuration options, custom setup

---

## 🛠 Core Implementation Files

### [src/db/mock-data.js](./src/db/mock-data.js) (350+ lines)
**In-memory database implementation.**

Features:
- MockDatabase class
- 9 table implementations (users, shops, deployments, etc.)
- Auto-incrementing IDs
- Full CRUD operations
- Demo data initialization
- Soft delete support

**When to read:** Understanding how mock database works

---

### [src/db/adapter.js](./src/db/adapter.js) (250+ lines)
**Database abstraction layer.**

Features:
- DatabaseAdapter class
- Mock/production mode detection
- Unified async interface
- Seamless backend switching
- Helper methods (getStats, resetMockData, etc.)

**When to read:** Understanding how mock and production databases are switched

---

### [src/middleware/dev-tools.js](./src/middleware/dev-tools.js) (350+ lines)
**Development API endpoints middleware.**

Endpoints:
- `GET /api/dev/stats` - Database statistics
- `GET /api/dev/users` - List all users
- `GET /api/dev/env` - Environment config
- `GET /api/dev/demo-user` - Demo credentials
- `GET /api/dev/mock-data` - Full data dump
- `POST /api/dev/reset-mock` - Reset database
- `POST /api/dev/add-test-shop` - Create test shop

**When to read:** Understanding available development endpoints

---

## 🎯 Common Tasks

### I want to start developing
→ Read [QUICK_START.md](./QUICK_START.md)
```bash
npm run dev
# Open http://localhost:3000
# Login: demo@example.com / password
```

### I want to understand the architecture
→ Read [SETUP_COMPLETE.md](./SETUP_COMPLETE.md)
→ Check [src/db/adapter.js](./src/db/adapter.js) for architecture diagram

### I want to reset demo data
→ Read [QUICK_START.md](./QUICK_START.md) - "Reset Mock Data" section
```bash
npm run dev:reset
```

### I want to see database status
→ Read [QUICK_START.md](./QUICK_START.md) - "View Database Stats" section
```bash
npm run dev:stats
```

### I need to switch to PostgreSQL
→ Read [LOCAL_DEVELOPMENT.md](./LOCAL_DEVELOPMENT.md) - "Switching to Real Database" section
→ Update .env.local with DATABASE_URL and MOCK_MODE=false

### I'm getting an error
→ Read [QUICK_START.md](./QUICK_START.md) - "Troubleshooting" section
→ Check [LOCAL_DEVELOPMENT.md](./LOCAL_DEVELOPMENT.md) - "故障排查" (Troubleshooting) section

### I want to test APIs
→ Read [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
→ Use dev tools endpoints: `GET /api/dev/stats`, etc.

---

## 📊 Feature Comparison

| Feature | Local Dev (Mock) | PostgreSQL |
|---------|-----------------|-----------|
| Setup time | < 1 min | 10-15 min |
| Startup time | < 100ms | 1-2 sec |
| Data persistence | In-memory (restart to reset) | Persistent |
| Concurrent operations | No | Yes |
| Production-like | 95% | 100% |
| Best for | Development/testing | Production |

---

## 🎓 Learning Path

If you're new to ShopSaaS:

1. **Start:** [QUICK_START.md](./QUICK_START.md) (5 min)
   - Get server running
   - Login to dashboard

2. **Learn:** [LOCAL_DEVELOPMENT.md](./LOCAL_DEVELOPMENT.md) (15 min)
   - Understand mock mode
   - See demo data structure
   - Try development workflows

3. **Deep Dive:** [SETUP_COMPLETE.md](./SETUP_COMPLETE.md) (10 min)
   - Learn architecture
   - Understand file structure
   - Review implementation

4. **Reference:** [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
   - API endpoints
   - Request/response examples
   - Error handling

5. **Code:** Review source files
   - [src/db/mock-data.js](./src/db/mock-data.js) - Database
   - [src/db/adapter.js](./src/db/adapter.js) - Abstraction layer
   - [src/middleware/dev-tools.js](./src/middleware/dev-tools.js) - Dev tools

---

## 🔗 File Structure

```
shopsaas/
├── 📖 Documentation
│   ├── QUICK_START.md              ← Start here!
│   ├── LOCAL_DEVELOPMENT.md        ← Complete guide
│   ├── SETUP_COMPLETE.md           ← Architecture overview
│   ├── LOCAL_DEV_INDEX.md          ← This file
│   ├── INTEGRATION_GUIDE.md        ← API reference (exists)
│   └── REFACTORING_SUMMARY.md      ← Frontend (exists)
│
├── 📝 Configuration
│   ├── .env.local.example          ← Config template
│   └── .env.local                  ← Local config (MOCK_MODE=true)
│
├── 🏗️ Core Implementation
│   ├── src/db/
│   │   ├── adapter.js              ← Mock/production abstraction
│   │   ├── mock-data.js            ← In-memory database
│   │   ├── schema.js               ← Database schema
│   │   └── index.js                ← Production DB setup
│   │
│   ├── src/middleware/
│   │   └── dev-tools.js            ← Dev API endpoints
│   │
│   ├── src/server.js               ← Express app (updated)
│   └── package.json                ← NPM scripts (updated)
│
├── 📚 Frontend (from refactoring)
│   ├── public/
│   │   ├── js/
│   │   │   ├── session.js          ← Session management
│   │   │   ├── navigation.js       ← Menu rendering
│   │   │   └── i18n.js             ← Internationalization
│   │   ├── dashboard.html
│   │   ├── billing.html
│   │   ├── shops.html
│   │   ├── create-shop.html
│   │   └── ai-assistant.html
│   │
│   └── layout.html                 ← Reference template
│
└── 🚀 Services
    ├── services/                   ← Business logic
    ├── auth/                       ← Authentication
    └── routes/                     ← API routes
```

---

## 💡 Quick References

### npm Scripts
```bash
npm run dev              # Start with watch mode
npm run dev:mock        # Explicit mock mode
npm run dev:reset       # Reset demo data
npm run dev:stats       # Check database status
npm run dev:users       # List users
npm run test:e2e        # Run Playwright tests
npm run db:push         # Apply schema to PostgreSQL
```

### API Endpoints (Dev Only)
```bash
GET  /api/dev/stats          # Database statistics
GET  /api/dev/users          # List all users
GET  /api/dev/env            # Environment config
GET  /api/dev/demo-user      # Demo credentials
GET  /api/dev/mock-data      # Full data dump
POST /api/dev/reset-mock     # Reset to demo data
POST /api/dev/add-test-shop  # Create test shop
```

### Demo Account
```
Email:    demo@example.com
Password: password
Credits:  5000
```

---

## ❓ FAQ

**Q: Do I need PostgreSQL installed?**
A: No! Use mock mode (default). PostgreSQL is optional for production.

**Q: Can I switch to PostgreSQL later?**
A: Yes! Update .env.local with DATABASE_URL and MOCK_MODE=false.

**Q: Will my data persist?**
A: In mock mode, data is in-memory. Restart to reset. Use PostgreSQL for persistence.

**Q: How do I reset demo data?**
A: Run `npm run dev:reset` or `POST /api/dev/reset-mock`

**Q: Can I create additional test shops?**
A: Yes! Use `POST /api/dev/add-test-shop` or create via dashboard.

**Q: What's the performance like?**
A: Mock mode: < 100ms startup, microsecond queries. PostgreSQL: 1-2s startup, millisecond queries.

---

## 📞 Getting Help

1. **Check documentation** - Start with [QUICK_START.md](./QUICK_START.md)
2. **Troubleshooting** - See troubleshooting sections in [QUICK_START.md](./QUICK_START.md) or [LOCAL_DEVELOPMENT.md](./LOCAL_DEVELOPMENT.md)
3. **View logs** - Check console output when running `npm run dev`
4. **Reset data** - Try `npm run dev:reset` if something seems wrong
5. **Check status** - Use `npm run dev:stats` to inspect database state

---

## 🎉 Ready to Go!

You have everything you need to develop locally. Pick a starting point above and begin!

**Recommended flow:**
1. Read [QUICK_START.md](./QUICK_START.md) (5 min)
2. Run `npm run dev`
3. Open http://localhost:3000
4. Login with demo account
5. Explore the dashboard
6. Read [LOCAL_DEVELOPMENT.md](./LOCAL_DEVELOPMENT.md) for deeper understanding

**Happy coding! 🚀**
