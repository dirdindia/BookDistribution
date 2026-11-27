import { Router } from 'express';
import {
  getRemarks,
  createRemark,
  updateRemark,
  deleteRemark
} from '../controllers/remarkController.js';
import { validate } from '../validation/validator.js';
import { createRemarkSchema, updateRemarkSchema } from '../validation/remarkValidation.js';
import { authenticate, optionalAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getRemarks);
router.post('/', authenticate, validate(createRemarkSchema), createRemark);
router.put('/:id', authenticate, validate(updateRemarkSchema), updateRemark);
router.delete('/:id', authenticate, deleteRemark);

export default router;
