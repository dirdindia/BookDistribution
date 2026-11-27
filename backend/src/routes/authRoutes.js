import { Router } from 'express';
import { login, register, getProfile, updatePassword, updateProfile } from '../controllers/authController.js';
import { validate } from '../validation/validator.js';
import { loginSchema, registerUserSchema } from '../validation/authValidation.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/register', validate(registerUserSchema), register);
router.get('/me', authenticate, getProfile);
router.put('/password', authenticate, updatePassword);
router.put('/profile', authenticate, updateProfile);

export default router;
