# ISKCON Book Distribution Management System — Backend API

An enterprise-grade, security-hardened, and highly optimized RESTful Backend API built with **Node.js, Express, and Joi Validation** powering the 5-Tier ISKCON Book Distribution Platform (Levels 0 through 4).

---

## 🏛️ Architecture & Folder Structure

```
backend/
├── .env.example              # Environment variables template
├── .env                      # Local environment configuration
├── .gitignore                # Git exclusions
├── package.json              # Project metadata & dependencies
├── server.js                 # HTTP Server entry point with graceful shutdown
└── src/
    ├── app.js                # Express App with Helmet, CORS, Compression, HPP
    ├── config/
    │   ├── db.js             # Mongoose connection with reconnection events
    │   └── env.js            # Centralized environment loader
    ├── models/               # Database Models (Mongoose Schemas)
    │   ├── User.js           # Multi-tier Auth & Devotee Users
    │   ├── Location.js       # Geographical Zones/Cities (Level 0)
    │   ├── Temple.js         # Registered ISKCON Temples (Level 1)
    │   ├── Category.js       # Preaching Wings: BACE, IYF, etc. (Level 2)
    │   ├── Center.js         # Local Centers: BACE 1-16 (Level 3)
    │   ├── Devotee.js        # Frontline Sankirtan Warriors (Level 4)
    │   ├── DistributionLog.js# Daily Book Distribution Logs
    │   ├── Lead.js           # Outreach & Prospective CRM Leads
    │   ├── Target.js         # Target Allocations Matrix
    │   ├── Book.js           # BBT Master Book Catalog
    │   └── Remark.js         # Hierarchical Guidance & Sutras
    ├── controllers/          # Business Logic Controllers
    │   ├── authController.js
    │   ├── locationController.js
    │   ├── templeController.js
    │   ├── categoryController.js
    │   ├── centerController.js
    │   ├── devoteeController.js
    │   ├── distributionLogController.js
    │   ├── leadController.js
    │   ├── remarkController.js
    │   └── analyticsController.js
    ├── routes/               # Modular Express Routers
    │   ├── index.js          # Main /api/v1 router aggregation
    │   ├── authRoutes.js
    │   ├── locationRoutes.js
    │   ├── templeRoutes.js
    │   ├── categoryRoutes.js
    │   ├── centerRoutes.js
    │   ├── devoteeRoutes.js
    │   ├── distributionLogRoutes.js
    │   ├── leadRoutes.js
    │   ├── remarkRoutes.js
    │   └── analyticsRoutes.js
    ├── validation/           # Joi Validation Schemas
    │   ├── validator.js      # Universal Joi validation middleware
    │   ├── authValidation.js
    │   ├── locationValidation.js
    │   ├── templeValidation.js
    │   ├── categoryValidation.js
    │   ├── centerValidation.js
    │   ├── devoteeValidation.js
    │   ├── distributionLogValidation.js
    │   ├── leadValidation.js
    │   ├── targetValidation.js
    │   └── remarkValidation.js
    ├── middlewares/          # Security & Authorization Middlewares
    │   ├── authMiddleware.js # JWT & Level 0-4 Role Authorization
    │   ├── errorHandler.js   # Centralized error handler
    │   ├── notFound.js       # 404 Handler
    │   └── rateLimiter.js    # DDoS & Brute-force protection
    └── utils/
        ├── apiResponse.js    # Standardized response wrapper
        ├── logger.js         # Timestamped logger
        └── constants.js      # Roles, Book Types, Lead Statuses
```

---

## ⚡ Performance Optimizations & Security Setup

1. **Helmet**: Secures HTTP response headers against clickjacking, XSS, and MIME-type sniffing.
2. **Compression**: Gzip and deflate algorithm reduces API response payloads up to 70%.
3. **CORS**: Configured with origin whitelisting for frontend portals (`http://localhost:5173`, `http://localhost:5174`).
4. **Rate Limiting**: Protects all API endpoints from DDoS and brute-force attacks via `express-rate-limit`.
5. **HPP (HTTP Parameter Pollution)**: Blocks query parameter manipulation attacks.
6. **Payload Size Caps**: JSON and URL-encoded bodies restricted to `15kb` to prevent memory exhaustion attacks.
7. **Joi Schema Validation**: Validates and sanitizes every incoming request payload before hitting controllers.
8. **Graceful Shutdown**: Listens to `SIGTERM` and `SIGINT` to safely drain existing requests before exiting.

---

## 🚀 Running the Server

### Development Mode (with hot-reload):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

### Server Endpoints:
- **Base URL:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/v1/health`
- **API Documentation:** `http://localhost:5000/api/v1/...`
