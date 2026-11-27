import { Router } from 'express';
import {
  getBooks,
  createBook,
  updateBook,
  deleteBook
} from '../controllers/bookController.js';
import { validate } from '../validation/validator.js';
import { createBookSchema, updateBookSchema } from '../validation/bookValidation.js';
import { authenticate, authorizeLevelUpTo } from '../middlewares/authMiddleware.js';

const router = Router();

// Public / Read
router.get('/', getBooks);

// Protected Super Admin / Master Admin endpoints
router.post('/', authenticate, authorizeLevelUpTo(0), validate(createBookSchema), createBook);
router.put('/:id', authenticate, authorizeLevelUpTo(0), validate(updateBookSchema), updateBook);
router.delete('/:id', authenticate, authorizeLevelUpTo(0), deleteBook);

export default router;
