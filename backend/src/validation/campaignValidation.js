import Joi from 'joi';

export const createCampaignSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200).required(),
  theme: Joi.string().trim().allow('', null),
  startDate: Joi.string().required(),
  endDate: Joi.string().required(),
  targetTotalQty: Joi.number().min(0).default(1000000),
  targetTotalLaxmi: Joi.number().min(0).default(250000000),
  status: Joi.string().valid('Active', 'Upcoming', 'Completed').default('Upcoming'),
  participatingTemples: Joi.number().min(0).default(0),
  templeTargets: Joi.object().unknown(true).default({}),
  books: Joi.object().unknown(true).default({}),
  bookDetails: Joi.array().items(Joi.any()).default([])
});

export const updateCampaignSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200),
  theme: Joi.string().trim().allow('', null),
  startDate: Joi.string(),
  endDate: Joi.string(),
  targetTotalQty: Joi.number().min(0),
  targetTotalLaxmi: Joi.number().min(0),
  achievedQty: Joi.number().min(0),
  achievedLaxmi: Joi.number().min(0),
  status: Joi.string().valid('Active', 'Upcoming', 'Completed'),
  participatingTemples: Joi.number().min(0),
  templeTargets: Joi.object().unknown(true),
  books: Joi.object().unknown(true),
  bookDetails: Joi.array().items(Joi.any())
});
