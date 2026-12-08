import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signToken = (user) => jwt.sign(
  { sub: String(user._id), name: user.name, email: user.email },
  env.jwtSecret,
  { expiresIn: env.jwtExpiresIn }
);
