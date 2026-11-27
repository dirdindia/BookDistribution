import { errorResponse } from '../utils/apiResponse.js';

/**
 * Generic Joi Validation Middleware
 * Validates request body, params, or query against a Joi schema
 * @param {Joi.Schema} schema - Joi schema object
 * @param {'body' | 'query' | 'params'} source - Request target (default: 'body')
 */
export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false, // Return all validation errors
      stripUnknown: true // Strip unknown fields
    });

    if (error) {
      const formattedErrors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/['"]/g, '')
      }));

      return errorResponse(
        res,
        'Validation failed: Please check your input fields.',
        422,
        formattedErrors
      );
    }

    // Replace request with sanitized & validated data
    req[source] = value;
    next();
  };
};
