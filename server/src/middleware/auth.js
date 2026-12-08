import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { repository } from '../services/repository.js';
import { httpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const requireAuth = asyncHandler(async (req, res, next) => {
  const [scheme, token] = String(req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw httpError(401, 'Authentication required.');
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw httpError(401, 'Invalid or expired token.');
  }
  const user = await repository.getById('users', payload.sub);
  if (!user) throw httpError(401, 'Account no longer exists.');
  req.user = user;
  next();
});
