import Joi from 'joi';

export const createTempleSchema = Joi.object({
  name: Joi.string().trim().min(3).max(150).required(),
  shortCode: Joi.string().trim().uppercase().min(2).max(15).required(),
  locationId: Joi.string().required(),
  address: Joi.string().required(),
  presidentName: Joi.string().trim().required(),
  spiritualName: Joi.string().trim().allow('', null),
  presidentEmail: Joi.string().email().required(),
  presidentPhone: Joi.string().required(),
  adminUsername: Joi.string().trim().allow('', null),
  adminPassword: Joi.string().trim().min(4).allow('', null),
  targetQty: Joi.number().min(0).default(0),
  targetLaxmi: Joi.number().min(0).default(0),
  status: Joi.string().valid('Active', 'Inactive').default('Active')
});

export const updateTempleSchema = Joi.object({
  name: Joi.string().trim().min(3).max(150),
  shortCode: Joi.string().trim().uppercase().min(2).max(15),
  locationId: Joi.string(),
  address: Joi.string().allow('', null),
  presidentName: Joi.string().trim(),
  spiritualName: Joi.string().trim().allow('', null),
  presidentEmail: Joi.string().email(),
  presidentPhone: Joi.string(),
  adminUsername: Joi.string().trim().allow('', null),
  adminPassword: Joi.string().trim().min(4).allow('', null),
  targetQty: Joi.number().min(0),
  targetLaxmi: Joi.number().min(0),
  status: Joi.string().valid('Active', 'Inactive')
});
