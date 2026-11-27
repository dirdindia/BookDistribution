import { Router } from 'express';
import {
  getCampaigns,
  createCampaign,
  updateCampaign,
  deleteCampaign
} from '../controllers/campaignController.js';
import { validate } from '../validation/validator.js';
import {
  createCampaignSchema,
  updateCampaignSchema
} from '../validation/campaignValidation.js';
import { authenticate, authorizeLevelUpTo } from '../middlewares/authMiddleware.js';

const router = Router();

// Public / Read
router.get('/', getCampaigns);

// Protected Super Admin / Master Admin endpoints
router.post('/', authenticate, authorizeLevelUpTo(0), validate(createCampaignSchema), createCampaign);
router.put('/:id', authenticate, authorizeLevelUpTo(0), validate(updateCampaignSchema), updateCampaign);
router.delete('/:id', authenticate, authorizeLevelUpTo(0), deleteCampaign);

export default router;
