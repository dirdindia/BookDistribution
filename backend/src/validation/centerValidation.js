import Joi from 'joi';

export const createCenterSchema = Joi.object({
  categoryId: Joi.string().required(),
  templeId: Joi.string().allow('', null),
  name: Joi.string().trim().required(),
  shortCode: Joi.string().trim().uppercase().required(),
  address: Joi.string().required(),
  inchargeName: Joi.string().trim().required(),
  inchargeSpiritualName: Joi.string().trim().allow('', null),
  inchargePhone: Joi.string().required(),
  inchargeEmail: Joi.string().email().required(),
  mentorName: Joi.string().trim().allow('', null),
  adminUsername: Joi.string().trim().allow('', null),
  adminPassword: Joi.string().trim().allow('', null),
  targetQty: Joi.number().min(0).default(0),
  targetLaxmi: Joi.number().min(0).default(0),
  bookTargets: Joi.object({
    bgHindi: Joi.number().min(0).default(0),
    bgEnglish: Joi.number().min(0).default(0),
    krishnaBook: Joi.number().min(0).default(0),
    others: Joi.number().min(0).default(0)
  }).default({ bgHindi: 0, bgEnglish: 0, krishnaBook: 0, others: 0 }),
  status: Joi.string().valid('Active', 'Inactive').default('Active')
});

export const updateCenterSchema = Joi.object({
  categoryId: Joi.string().allow('', null),
  templeId: Joi.string().allow('', null),
  name: Joi.string().trim(),
  shortCode: Joi.string().trim().uppercase(),
  address: Joi.string(),
  inchargeName: Joi.string().trim(),
  inchargeSpiritualName: Joi.string().trim().allow('', null),
  inchargePhone: Joi.string(),
  inchargeEmail: Joi.string().email(),
  mentorName: Joi.string().trim().allow('', null),
  adminUsername: Joi.string().trim().allow('', null),
  adminPassword: Joi.string().trim().allow('', null),
  targetQty: Joi.number().min(0),
  targetLaxmi: Joi.number().min(0),
  bookTargets: Joi.object({
    bgHindi: Joi.number().min(0),
    bgEnglish: Joi.number().min(0),
    krishnaBook: Joi.number().min(0),
    others: Joi.number().min(0)
  }),
  status: Joi.string().valid('Active', 'Inactive')
});
