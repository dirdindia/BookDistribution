import mongoose from 'mongoose';
import { ENV } from './env.js';
import { logger } from '../utils/logger.js';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(ENV.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000 // Timeout after 5s if mongo daemon is not running
    });
    logger.info(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    logger.warn(`MongoDB Connection Notice: ${error.message}`);
    logger.info('Server will continue running. Ensure MongoDB daemon is started when executing live DB queries.');
  }

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB connection lost. Reconnecting...');
  });
};
