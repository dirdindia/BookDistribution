import Joi from 'joi';

export const createTargetSchema = Joi.object({
  campaignId: Joi.string().allow('', null).default('CMP-2026-MAR'),
  campaignTitle: Joi.string().allow('', null).default('Srila Prabhupada Gita Marathon 2026'),
  templeId: Joi.string().allow('', null),
  templeName: Joi.string().allow('', null),
  categoryId: Joi.string().allow('', null),
  categoryName: Joi.string().allow('', null),
  centerId: Joi.string().allow('', null),
  centerName: Joi.string().allow('', null),
  devoteeId: Joi.string().allow('', null),
  devoteeName: Joi.string().allow('', null),
  locationId: Joi.string().allow('', null),
  locationName: Joi.string().allow('', null),
  targetLevel: Joi.string().valid('NATIONAL', 'TEMPLE', 'CATEGORY', 'CENTER', 'DEVOTEE').default('TEMPLE'),
  books: Joi.object().unknown(true).default({}),
  totalQty: Joi.number().min(0).default(0),
  totalLaxmi: Joi.number().min(0).default(0),
  totalPoints: Joi.number().min(0).default(0),
  remarks: Joi.string().allow('', null).default(''),
  status: Joi.string().valid('Active', 'Draft', 'Archived').default('Active')
});

export const updateTargetSchema = Joi.object({
  campaignId: Joi.string().allow('', null),
  campaignTitle: Joi.string().allow('', null),
  templeId: Joi.string().allow('', null),
  templeName: Joi.string().allow('', null),
  categoryId: Joi.string().allow('', null),
  categoryName: Joi.string().allow('', null),
  centerId: Joi.string().allow('', null),
  centerName: Joi.string().allow('', null),
  devoteeId: Joi.string().allow('', null),
  devoteeName: Joi.string().allow('', null),
  locationId: Joi.string().allow('', null),
  locationName: Joi.string().allow('', null),
  targetLevel: Joi.string().valid('NATIONAL', 'TEMPLE', 'CATEGORY', 'CENTER', 'DEVOTEE'),
  books: Joi.object().unknown(true),
  totalQty: Joi.number().min(0),
  totalLaxmi: Joi.number().min(0),
  totalPoints: Joi.number().min(0),
  remarks: Joi.string().allow('', null),
  status: Joi.string().valid('Active', 'Draft', 'Archived')
});
