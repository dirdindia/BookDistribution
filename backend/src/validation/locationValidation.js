import Joi from 'joi';

export const createLocationSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  zone: Joi.string().valid('North India', 'South India', 'East India', 'West India', 'Central India', 'International').required(),
  state: Joi.string().trim().required(),
  status: Joi.string().valid('Active', 'Inactive').default('Active')
});

export const updateLocationSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  zone: Joi.string().valid('North India', 'South India', 'East India', 'West India', 'Central India', 'International'),
  state: Joi.string().trim(),
  status: Joi.string().valid('Active', 'Inactive')
});
