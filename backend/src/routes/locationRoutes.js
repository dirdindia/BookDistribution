import { Router } from 'express';
import { getLocations, createLocation, updateLocation, deleteLocation } from '../controllers/locationController.js';
import { validate } from '../validation/validator.js';
import { createLocationSchema, updateLocationSchema } from '../validation/locationValidation.js';
import { authenticate, authorizeLevelUpTo } from '../middlewares/authMiddleware.js';

const router = Router();

// Public / dev lookup
router.get('/', getLocations);

// Level 0 Super Admin only
router.post('/', authenticate, authorizeLevelUpTo(0), validate(createLocationSchema), createLocation);
router.put('/:id', authenticate, authorizeLevelUpTo(0), validate(updateLocationSchema), updateLocation);
router.delete('/:id', authenticate, authorizeLevelUpTo(0), deleteLocation);

export default router;
