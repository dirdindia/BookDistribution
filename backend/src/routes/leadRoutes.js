import { Router } from 'express';
import { getLeads, createLead, updateLead, deleteLead } from '../controllers/leadController.js';
import { validate } from '../validation/validator.js';
import { createLeadSchema, updateLeadSchema } from '../validation/leadValidation.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', getLeads);
router.post('/', validate(createLeadSchema), createLead);
router.put('/:id', validate(updateLeadSchema), updateLead);
router.delete('/:id', deleteLead);

export default router;
