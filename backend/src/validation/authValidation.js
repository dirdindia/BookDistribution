import Joi from 'joi';
import { ROLES } from '../utils/constants.js';

export const loginSchema = Joi.object({
  usernameOrEmail: Joi.string().required().messages({
    'string.empty': 'Username or Email is required'
  }),
  password: Joi.string().min(4).required().messages({
    'string.empty': 'Password is required',
    'string.min': 'Password must be at least 4 characters long'
  })
});

export const registerUserSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  materialName: Joi.string().min(2).max(100).required(),
  spiritualName: Joi.string().max(100).allow('', null),
  spiritualGuide: Joi.string().max(100).allow('', null),
  phone: Joi.string().min(10).max(20).required(),
  role: Joi.string().valid(...Object.values(ROLES)).default(ROLES.DEVOTEE),
  level: Joi.number().integer().min(0).max(4).required(),
  locationId: Joi.string().hex().length(24).allow(null, ''),
  templeId: Joi.string().hex().length(24).allow(null, ''),
  categoryId: Joi.string().hex().length(24).allow(null, ''),
  centerId: Joi.string().hex().length(24).allow(null, '')
});
