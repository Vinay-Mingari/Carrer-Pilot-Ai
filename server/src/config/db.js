import mongoose from 'mongoose';
import { env } from './env.js';

export const dbState = { mode: 'memory', connected: false };

export async function connectDatabase() {
  if (!env.mongoUri) return dbState;
  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
    dbState.mode = 'mongo';
    dbState.connected = true;
  } catch (error) {
    console.error(`MongoDB unavailable; using in-memory storage: ${error.message}`);
    dbState.mode = 'memory';
    dbState.connected = false;
  }
  return dbState;
}
