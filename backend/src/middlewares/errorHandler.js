import { errorResponse } from '../utils/apiResponse.js';
import { logger } from '../utils/logger.js';
import { ENV } from '../config/env.js';

export const errorHandler = (err, req, res, next) => {
  logger.error(`[Unhandled Error] ${err.message}`, err.stack);

  // Mongoose Bad ObjectId (CastError)
  if (err.name === 'CastError') {
    return errorResponse(res, `Resource not found with id ${err.value}`, 404);
  }

  // Mongoose Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return errorResponse(res, `Duplicate field value entered: ${field}. Please use another value!`, 400);
  }

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((val) => val.message);
    return errorResponse(res, 'Database Validation Error', 400, errors);
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    return errorResponse(res, 'Invalid token. Please authenticate again.', 401);
  }

  if (err.name === 'TokenExpiredError') {
    return errorResponse(res, 'Your authentication token has expired. Please log in again.', 401);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return errorResponse(
    res,
    message,
    statusCode,
    ENV.NODE_ENV === 'development' ? { stack: err.stack } : null
  );
};
