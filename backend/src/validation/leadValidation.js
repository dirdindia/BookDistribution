import Joi from 'joi';
import { LEAD_STATUS } from '../utils/constants.js';

export const createLeadSchema = Joi.object({
  devoteeId: Joi.string().required(),
  contactName: Joi.string().trim().required(),
  phone: Joi.string().trim().required(),
  email: Joi.string().email().allow('', null),
  cityArea: Joi.string().trim().allow('', null),
  occupation: Joi.string().trim().allow('', null),
  type: Joi.string().valid('Prospective Lead', 'Book Buyer').default('Prospective Lead'),
  bookInterest: Joi.string().default('Bhagavad Gita Hindi'),
  status: Joi.string().valid(...LEAD_STATUS).default('Follow-up Scheduled'),
  nextFollowUpDate: Joi.date().iso().allow('', null),
  notes: Joi.string().allow('', null)
});

export const updateLeadSchema = Joi.object({
  contactName: Joi.string().trim(),
  phone: Joi.string().trim(),
  email: Joi.string().email().allow('', null),
  cityArea: Joi.string().trim().allow('', null),
  occupation: Joi.string().trim().allow('', null),
  type: Joi.string().valid('Prospective Lead', 'Book Buyer'),
  bookInterest: Joi.string(),
  status: Joi.string().valid(...LEAD_STATUS),
  nextFollowUpDate: Joi.date().iso().allow('', null),
  notes: Joi.string().allow('', null)
});
