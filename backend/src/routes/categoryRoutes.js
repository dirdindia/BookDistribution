import { Router } from 'express';
import { getCategories, getCategoryById, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';
import { validate } from '../validation/validator.js';
import { createCategorySchema, updateCategorySchema } from '../validation/categoryValidation.js';
import { authenticate, authorizeLevelUpTo, optionalAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getCategories);
router.get('/:id', optionalAuth, getCategoryById);

// Level 1 Temple Admin or Level 0 Super Admin
router.post('/', authenticate, authorizeLevelUpTo(1), validate(createCategorySchema), createCategory);
router.put('/:id', authenticate, authorizeLevelUpTo(1), validate(updateCategorySchema), updateCategory);
router.delete('/:id', authenticate, authorizeLevelUpTo(1), deleteCategory);

export default router;
