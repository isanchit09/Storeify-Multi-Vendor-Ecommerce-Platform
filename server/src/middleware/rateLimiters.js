import rateLimit from 'express-rate-limit';

const message = (text) => ({
  success: false,
  message: text,
});

const baseOptions = {
  standardHeaders: 'draft-7',
  legacyHeaders: false,
};

export const apiLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000,
  limit: 600,
  message: message('Too many requests. Please try again in a few minutes.'),
});

export const authLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: true,
  message: message('Too many sign-in attempts. Please wait 15 minutes and try again.'),
});

export const uploadLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000,
  limit: 80,
  message: message('Upload limit reached. Please try again later.'),
});
