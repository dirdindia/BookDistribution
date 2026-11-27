import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import hpp from 'hpp';
import morgan from 'morgan';
import { ENV } from './config/env.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFoundHandler } from './middlewares/notFound.js';
import apiRoutes from './routes/index.js';

const app = express();

// ================= SECURITY & OPTIMIZATION MIDDLEWARES =================

// 1. Helmet: Secure HTTP headers
app.use(
  helmet({
    contentSecurityPolicy: false, // Allows flexible integration with external tools / frontends
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

// 2. CORS: Cross-Origin Resource Sharing with whitelisted origins
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, Postman)
      if (!origin) return callback(null, true);
      if (ENV.CLIENT_URL.includes(origin) || ENV.NODE_ENV === 'development') {
        return callback(null, true);
      }
      return callback(new Error('Blocked by CORS policy: Origin not allowed'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

// 3. Compression: Gzip & deflate response compression for optimal speed
app.use(compression());

// 4. Rate Limiting: Safeguards against DDoS & brute-force requests
app.use('/api', apiLimiter);

// 5. Body Parsers with payload limits (guards against payload buffer overflows)
app.use(express.json({ limit: '15kb' }));
app.use(express.urlencoded({ extended: true, limit: '15kb' }));

// 6. HPP: HTTP Parameter Pollution protection
app.use(hpp());

// 7. Morgan: HTTP Request logging
if (ENV.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ================= ROOT & HEALTH CHECK ROUTES =================

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'online',
    project: 'ISKCON Book Distribution Management System',
    description: 'Centralized Hierarchical Backend API (Level 0 to Level 4)',
    version: '1.0.0',
    documentation: '/api/v1/health',
    devoteeGreeting: 'Hare Krishna! All Glories to Srila Prabhupada!'
  });
});

// ================= API V1 ROUTES =================
app.use('/api/v1', apiRoutes);
app.use('/api', apiRoutes);

// ================= 404 & ERROR HANDLING =================
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
