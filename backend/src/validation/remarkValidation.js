import Joi from 'joi';

export const createRemarkSchema = Joi.object({
  level: Joi.string().valid('NATIONAL_BROADCAST', 'TEMPLE_TO_CATEGORY', 'CATEGORY_TO_CENTER', 'CENTER_TO_DEVOTEES').default('NATIONAL_BROADCAST'),
  fromRole: Joi.string().allow('', null),
  sender: Joi.string().allow('', null),
  senderRole: Joi.string().allow('', null),
  senderName: Joi.string().allow('', null),
  targetAudience: Joi.string().allow('', null),
  targetCenterName: Joi.string().allow('', null),
  scope: Joi.string().allow('', null),
  templeId: Joi.string().allow(null, ''),
  categoryId: Joi.string().allow(null, ''),
  centerId: Joi.string().allow(null, ''),
  title: Joi.string().trim().required(),
  message: Joi.string().allow('', null),
  content: Joi.string().allow('', null),
  quote: Joi.string().allow('', null),
  sutraQuote: Joi.string().allow('', null),
  priority: Joi.string().valid('Normal', 'Important', 'Urgent', 'High').default('Normal')
}).unknown(true);

export const updateRemarkSchema = Joi.object({
  level: Joi.string().valid('NATIONAL_BROADCAST', 'TEMPLE_TO_CATEGORY', 'CATEGORY_TO_CENTER', 'CENTER_TO_DEVOTEES'),
  fromRole: Joi.string().allow('', null),
  sender: Joi.string().allow('', null),
  senderRole: Joi.string().allow('', null),
  senderName: Joi.string().allow('', null),
  targetAudience: Joi.string().allow('', null),
  targetCenterName: Joi.string().allow('', null),
  scope: Joi.string().allow('', null),
  templeId: Joi.string().allow(null, ''),
  categoryId: Joi.string().allow(null, ''),
  centerId: Joi.string().allow(null, ''),
  title: Joi.string().trim(),
  message: Joi.string().allow('', null),
  content: Joi.string().allow('', null),
  quote: Joi.string().allow('', null),
  sutraQuote: Joi.string().allow('', null),
  priority: Joi.string().valid('Normal', 'Important', 'Urgent', 'High')
}).unknown(true);
