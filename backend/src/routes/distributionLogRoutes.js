import { Router } from 'express';
import { getLogs, createLog, verifyLog, updateLog, deleteLog } from '../controllers/distributionLogController.js';
import { validate } from '../validation/validator.js';
import { createDistributionLogSchema, verifyDistributionLogSchema } from '../validation/distributionLogValidation.js';
import { authenticate, authorizeLevelUpTo, optionalAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getLogs);

// Level 4 Devotee enters daily distribution log
router.post('/', authenticate, validate(createDistributionLogSchema), createLog);

// Level 3 Center Incharge verifies logs
router.patch('/:id/verify', authenticate, authorizeLevelUpTo(3), validate(verifyDistributionLogSchema), verifyLog);

// Update or Delete distribution log
router.put('/:id', authenticate, updateLog);
router.delete('/:id', authenticate, deleteLog);

export default router;
