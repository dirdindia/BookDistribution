import Joi from 'joi';

export const createBookSchema = Joi.object({
  code: Joi.string().trim().uppercase().required(),
  title: Joi.string().trim().min(2).max(200).required(),
  language: Joi.string().trim().required(),
  type: Joi.string().valid('Maha-Big', 'Big', 'Medium', 'Small', 'Set').default('Maha-Big'),
  mrp: Joi.number().min(0).required(),
  laxmiPrice: Joi.number().min(0).required(),
  points: Joi.number().min(0).default(1.0),
  author: Joi.string().trim().default('A.C. Bhaktivedanta Swami Prabhupada'),
  status: Joi.string().valid('Active', 'Inactive').default('Active')
});

export const updateBookSchema = Joi.object({
  code: Joi.string().trim().uppercase(),
  title: Joi.string().trim().min(2).max(200),
  language: Joi.string().trim(),
  type: Joi.string().valid('Maha-Big', 'Big', 'Medium', 'Small', 'Set'),
  mrp: Joi.number().min(0),
  laxmiPrice: Joi.number().min(0),
  points: Joi.number().min(0),
  author: Joi.string().trim(),
  status: Joi.string().valid('Active', 'Inactive')
});
