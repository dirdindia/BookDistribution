import { Router } from 'express';
import { getDevotees, getDevoteeById, createDevotee, updateDevotee, deleteDevotee } from '../controllers/devoteeController.js';
import { validate } from '../validation/validator.js';
import { createDevoteeSchema, updateDevoteeSchema } from '../validation/devoteeValidation.js';
import { authenticate, authorizeLevelUpTo, optionalAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getDevotees);
router.get('/:id', optionalAuth, getDevoteeById);

// Level 3 Center Incharge or higher registers devotees
router.post('/', authenticate, authorizeLevelUpTo(3), validate(createDevoteeSchema), createDevotee);
router.put('/:id', authenticate, authorizeLevelUpTo(3), validate(updateDevoteeSchema), updateDevotee);
router.delete('/:id', authenticate, authorizeLevelUpTo(3), deleteDevotee);

export default router;
