import { dbState } from '../config/db.js';
import { memoryStore } from './memoryStore.js';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import Internship from '../models/Internship.js';
import Match from '../models/Match.js';
import ResumeVersion from '../models/ResumeVersion.js';
import ResumeHistory from '../models/ResumeHistory.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';

const models = { users: User, profiles: Profile, internships: Internship, matches: Match, resumeVersions: ResumeVersion, resumeHistory: ResumeHistory, applications: Application, notifications: Notification };
const normalized = (value) => value?.toObject ? value.toObject() : value;

export const repository = {
  async getAll(collection, filter = {}, sort = {}) {
    if (dbState.mode === 'memory') return memoryStore.getAll(collection, filter, sort);
    return (await models[collection].find(filter).sort(sort).lean()).map(normalized);
  },
  async getById(collection, id) {
    if (dbState.mode === 'memory') return memoryStore.getById(collection, id);
    return normalized(await models[collection].findById(id).lean());
  },
  async getOne(collection, filter = {}) {
    if (dbState.mode === 'memory') return memoryStore.getOne(collection, filter);
    return normalized(await models[collection].findOne(filter).lean());
  },
  async create(collection, data) {
    if (dbState.mode === 'memory') return memoryStore.create(collection, data);
    return normalized(await models[collection].create(data));
  },
  async updateById(collection, id, updates) {
    if (dbState.mode === 'memory') return memoryStore.updateById(collection, id, updates);
    return normalized(await models[collection].findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean());
  },
  async upsert(collection, filter, createData, updateData) {
    if (dbState.mode === 'memory') return memoryStore.upsert(collection, filter, createData, updateData);
    const insertOnly = Object.fromEntries(Object.entries(createData || {}).filter(([key]) => !(key in (updateData || {}))));
    return normalized(await models[collection].findOneAndUpdate(
      filter,
      { $set: updateData, $setOnInsert: insertOnly },
      { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
    ).lean());
  },
  async deleteById(collection, id) {
    if (dbState.mode === 'memory') return memoryStore.deleteById(collection, id);
    return normalized(await models[collection].findByIdAndDelete(id).lean());
  },
  async deleteWhere(collection, filter = {}) {
    if (dbState.mode === 'memory') return memoryStore.deleteWhere(collection, filter);
    return (await models[collection].deleteMany(filter)).deletedCount;
  }
};
