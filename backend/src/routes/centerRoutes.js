import { Router } from 'express';
import { getCenters, getCenterById, createCenter, updateCenter, deleteCenter } from '../controllers/centerController.js';
import { validate } from '../validation/validator.js';
import { createCenterSchema, updateCenterSchema } from '../validation/centerValidation.js';
import { authenticate, authorizeLevelUpTo, optionalAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getCenters);
router.get('/:id', optionalAuth, getCenterById);

// Level 2 Category Coordinator or higher
router.post('/', authenticate, authorizeLevelUpTo(2), validate(createCenterSchema), createCenter);
router.put('/:id', authenticate, authorizeLevelUpTo(2), validate(updateCenterSchema), updateCenter);
router.delete('/:id', authenticate, authorizeLevelUpTo(2), deleteCenter);

export default router;
