import Joi from 'joi';

export const createDevoteeSchema = Joi.object({
  centerId: Joi.string().required(),
  templeId: Joi.string().required(),
  materialName: Joi.string().trim().required(),
  spiritualName: Joi.string().trim().allow('', null),
  guideName: Joi.string().trim().allow('', null),
  phone: Joi.string().required(),
  email: Joi.string().email().allow('', null),
  targetQty: Joi.number().min(0).default(0),
  targetLaxmi: Joi.number().min(0).default(0),
  badge: Joi.string().default('Sankirtan Soldier'),
  status: Joi.string().valid('Active', 'Inactive').default('Active')
});

export const updateDevoteeSchema = Joi.object({
  materialName: Joi.string().trim(),
  spiritualName: Joi.string().trim().allow('', null),
  guideName: Joi.string().trim().allow('', null),
  phone: Joi.string(),
  email: Joi.string().email().allow('', null),
  targetQty: Joi.number().min(0),
  targetLaxmi: Joi.number().min(0),
  achievedQty: Joi.number().min(0),
  achievedLaxmi: Joi.number().min(0),
  badge: Joi.string(),
  status: Joi.string().valid('Active', 'Inactive')
});
