import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} was not found.`));
};

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode || 500;
  let message = error.message || 'Something went wrong.';
  let details;

  if (error instanceof ZodError) {
    statusCode = 400;
    message = 'Please check the highlighted fields.';
    details = error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
  } else if (error instanceof multer.MulterError) {
    statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message =
      error.code === 'LIMIT_FILE_SIZE'
        ? `The image is too large. Maximum size is ${env.maxUploadMb} MB.`
        : error.message;
  } else if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Your session has expired. Please sign in again.';
  } else if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'The request body is too large.';
  } else if (error.code === 'LIMIT_UNEXPECTED_FILE') {
    statusCode = 400;
    message = 'Unexpected file field. Send the image in the "image" field.';
  }

  if (statusCode >= 500) {
    console.error('[api] Unhandled error:', error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { errors: details } : {}),
    ...(!env.isProduction && statusCode >= 500 ? { stack: error.stack } : {}),
  });
};
