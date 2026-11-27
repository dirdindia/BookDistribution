import app from './src/app.js';
import { ENV } from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import { seedDatabase } from './src/config/seed.js';
import { syncVerifiedRollups } from './src/controllers/distributionLogController.js';
import { logger } from './src/utils/logger.js';

// Connect to Database, Seed Initial Super Admin & Sync Verified Rollups
connectDB().then(async () => {
  await seedDatabase();
  await syncVerifiedRollups();
});

// Start HTTP Server
const server = app.listen(ENV.PORT, '0.0.0.0', () => {
  logger.info(`=======================================================`);
  logger.info(`  ISKCON Book Distribution Backend API Server Started `);
  logger.info(`  Environment: ${ENV.NODE_ENV}`);
  logger.info(`  Port:        http://localhost:${ENV.PORT}`);
  logger.info(`  Healthcheck: http://localhost:${ENV.PORT}/api/v1/health`);
  logger.info(`=======================================================`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection Error: ${err.message}`, err.stack);
  // Close server & exit process gracefully
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception Error: ${err.message}`, err.stack);
  process.exit(1);
});

// Graceful Termination
const handleGracefulShutdown = (signal) => {
  logger.info(`Received ${signal}. Shutting down HTTP server gracefully...`);
  server.close(() => {
    logger.info('HTTP server closed cleanly.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));
