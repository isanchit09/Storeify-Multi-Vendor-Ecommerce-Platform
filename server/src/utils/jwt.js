import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signAccessToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    issuer: 'storeify-api',
    audience: 'storeify-web',
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwtSecret, {
    issuer: 'storeify-api',
    audience: 'storeify-web',
  });
