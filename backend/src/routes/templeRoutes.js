import { Router } from 'express';
import { getTemples, getTempleById, createTemple, updateTemple, deleteTemple } from '../controllers/templeController.js';
import { validate } from '../validation/validator.js';
import { createTempleSchema, updateTempleSchema } from '../validation/templeValidation.js';
import { authenticate, authorizeLevelUpTo } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', getTemples);
router.get('/:id', getTempleById);

// Level 0 Super Admin onboards temples
router.post('/', authenticate, authorizeLevelUpTo(0), validate(createTempleSchema), createTemple);
router.put('/:id', authenticate, authorizeLevelUpTo(1), validate(updateTempleSchema), updateTemple);
router.delete('/:id', authenticate, authorizeLevelUpTo(0), deleteTemple);

export default router;
