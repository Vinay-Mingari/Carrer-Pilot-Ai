import bcrypt from 'bcryptjs';
import { repository } from '../services/repository.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
import { signToken } from '../utils/jwt.js';

const publicUser = ({ _id, name, email }) => ({ _id, name, email });

export const register = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (name.length < 2) throw httpError(400, 'Please enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError(400, 'Please enter a valid email address.');
  if (password.length < 8) throw httpError(400, 'Password must be at least 8 characters.');
  if (await repository.getOne('users', { email })) throw httpError(409, 'An account with this email already exists.');
  let user;
  try {
    user = await repository.create('users', { name, email, password: await bcrypt.hash(password, 12) });
  } catch (error) {
    if (error.code === 11000) throw httpError(409, 'An account with this email already exists.');
    throw error;
  }
  const profile = await repository.create('profiles', { userId: user._id, skills: [], projects: [], experience: [], education: [], preferences: {}, resumeText: '', embedding: [] });
  const token = signToken(user);
  res.status(201).json({ user: publicUser(user), profile, token });
});

export const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = await repository.getOne('users', { email });
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password))) throw httpError(401, 'Email or password is incorrect.');
  res.json({ user: publicUser(user), token: signToken(user) });
});

export const currentUser = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});
