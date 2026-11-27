import { Router } from 'express';
import {
  getBatches,
  getTodayBatch,
  getBatchById,
  createBatch,
  settleBatch,
  verifyBatch,
  deleteBatch
} from '../controllers/distributionBatchController.js';
import { authenticate, authorizeLevelUpTo, optionalAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getBatches);
router.get('/today', authenticate, getTodayBatch);
router.get('/:id', optionalAuth, getBatchById);

// Level 4 Devotee or higher records sale entry / submits daily settlement batch
router.post('/', authenticate, createBatch);

// Level 4 Devotee settles payment for daily batch
router.patch('/:id/settle', authenticate, settleBatch);

// Level 3 Center Incharge (or higher) verifies batch in 1 click
router.patch('/:id/verify', authenticate, authorizeLevelUpTo(3), verifyBatch);

// Delete batch
router.delete('/:id', authenticate, authorizeLevelUpTo(3), deleteBatch);

export default router;
