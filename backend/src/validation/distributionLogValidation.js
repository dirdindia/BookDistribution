import Joi from 'joi';

export const createDistributionLogSchema = Joi.object({
  devoteeId: Joi.string().allow('', null),
  devoteeName: Joi.string().allow('', null),
  centerId: Joi.string().allow('', null),
  categoryId: Joi.string().allow('', null),
  templeId: Joi.string().allow('', null),
  campaignId: Joi.string().allow('', null),
  locationId: Joi.string().allow('', null),
  date: Joi.alternatives().try(Joi.date(), Joi.string()).allow('', null).default(Date.now),
  bookType: Joi.string().required(),
  bookCode: Joi.string().allow('', null),
  qty: Joi.number().min(1).required(),
  amountCollected: Joi.number().min(0).required(),
  distributionSpot: Joi.string().allow('', null).default('Street Sankirtan (Metro Station / Market)'),
  remarks: Joi.string().allow('', null),
  includeBuyer: Joi.boolean().allow(null),
  buyerName: Joi.string().allow('', null),
  buyerPhone: Joi.string().allow('', null),
  buyerEmail: Joi.string().allow('', null),
  buyerOccupation: Joi.string().allow('', null),
  nextFollowUpDate: Joi.alternatives().try(Joi.date(), Joi.string()).allow('', null),
  followUpDate: Joi.alternatives().try(Joi.date(), Joi.string()).allow('', null)
}).unknown(true);

export const verifyDistributionLogSchema = Joi.object({
  status: Joi.string().valid('Verified', 'Rejected').required(),
  verifiedBy: Joi.string().required()
}).unknown(true);

