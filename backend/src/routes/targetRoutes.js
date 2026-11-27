import { Router } from 'express';
import {
  getTargets,
  createTarget,
  updateTarget,
  deleteTarget
} from '../controllers/targetController.js';
import { validate } from '../validation/validator.js';
import { createTargetSchema, updateTargetSchema } from '../validation/targetValidation.js';
import { authenticate, authorizeLevelUpTo, optionalAuth } from '../middlewares/authMiddleware.js';

const router = Router();

// Public / Authenticated scoped Read
router.get('/', optionalAuth, getTargets);

// Protected Super Admin, Temple Admin, Category Admin, Center Incharge (Level 0-3) CRUD
router.post('/', authenticate, authorizeLevelUpTo(3), validate(createTargetSchema), createTarget);
router.put('/:id', authenticate, authorizeLevelUpTo(3), validate(updateTargetSchema), updateTarget);
router.delete('/:id', authenticate, authorizeLevelUpTo(3), deleteTarget);

export default router;
