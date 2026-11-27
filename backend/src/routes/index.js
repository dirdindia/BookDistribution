import { Router } from 'express';
import authRoutes from './authRoutes.js';
import locationRoutes from './locationRoutes.js';
import templeRoutes from './templeRoutes.js';
import bookRoutes from './bookRoutes.js';
import campaignRoutes from './campaignRoutes.js';
import targetRoutes from './targetRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import centerRoutes from './centerRoutes.js';
import devoteeRoutes from './devoteeRoutes.js';
import distributionLogRoutes from './distributionLogRoutes.js';
import distributionBatchRoutes from './distributionBatchRoutes.js';
import leadRoutes from './leadRoutes.js';
import remarkRoutes from './remarkRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';

const router = Router();

// Health Check Endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    service: 'ISKCON Book Distribution Backend API v1.0.0',
    mantra: 'Hare Krishna Hare Krishna Krishna Krishna Hare Hare | Hare Rama Hare Rama Rama Rama Hare Hare'
  });
});

// Mounted API Resources
router.use('/auth', authRoutes);
router.use('/locations', locationRoutes);
router.use('/temples', templeRoutes);
router.use('/books', bookRoutes);
router.use('/campaigns', campaignRoutes);
router.use('/targets', targetRoutes);
router.use('/categories', categoryRoutes);
router.use('/centers', centerRoutes);
router.use('/devotees', devoteeRoutes);
router.use('/distribution-logs', distributionLogRoutes);
router.use('/distribution-batches', distributionBatchRoutes);
router.use('/leads', leadRoutes);
router.use('/remarks', remarkRoutes);
router.use('/analytics', analyticsRoutes);

export default router;
