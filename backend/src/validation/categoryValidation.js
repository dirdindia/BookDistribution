import Joi from 'joi';

export const createCategorySchema = Joi.object({
  templeId: Joi.string().allow('', null).optional(),
  name: Joi.string().trim().required(),
  code: Joi.string().trim().uppercase().required(),
  coordinatorName: Joi.string().trim().required(),
  coordinatorPhone: Joi.string().required(),
  coordinatorEmail: Joi.string().email().required(),
  adminUsername: Joi.string().trim().allow('', null).optional(),
  adminPassword: Joi.string().allow('', null).optional(),
  targetQty: Joi.number().min(0).default(0),
  targetLaxmi: Joi.number().min(0).default(0),
  centerCount: Joi.number().min(0).default(0),
  activeDevotees: Joi.number().min(0).default(0),
  bookTargets: Joi.object({
    bgHindi: Joi.number().min(0).default(0),
    bgEnglish: Joi.number().min(0).default(0),
    krishnaBook: Joi.number().min(0).default(0),
    others: Joi.number().min(0).default(0)
  }),
  status: Joi.string().valid('Active', 'Inactive').default('Active')
});

export const updateCategorySchema = Joi.object({
  templeId: Joi.string().allow('', null).optional(),
  name: Joi.string().trim(),
  code: Joi.string().trim().uppercase(),
  coordinatorName: Joi.string().trim(),
  coordinatorPhone: Joi.string(),
  coordinatorEmail: Joi.string().email(),
  adminUsername: Joi.string().trim().allow('', null).optional(),
  adminPassword: Joi.string().allow('', null).optional(),
  targetQty: Joi.number().min(0),
  targetLaxmi: Joi.number().min(0),
  centerCount: Joi.number().min(0),
  activeDevotees: Joi.number().min(0),
  bookTargets: Joi.object({
    bgHindi: Joi.number().min(0),
    bgEnglish: Joi.number().min(0),
    krishnaBook: Joi.number().min(0),
    others: Joi.number().min(0)
  }),
  status: Joi.string().valid('Active', 'Inactive')
});
