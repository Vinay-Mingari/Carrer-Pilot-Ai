import { randomUUID } from 'node:crypto';
import { seedInternships } from '../data/seedInternships.js';

export const collections = {
  users: [], profiles: [], internships: [], matches: [], resumeVersions: [],
  resumeHistory: [], applications: [], notifications: []
};
const uniqueConstraints = {
  users: [['email']],
  profiles: [['userId']],
  internships: [['company', 'title', 'applyLink']],
  matches: [['userId', 'internshipId']],
  applications: [['userId', 'internshipId']]
};

const clone = (value) => value == null ? value : structuredClone(value);
const scalar = (value) => value instanceof Date ? value.getTime() : String(value);

function matches(record, filter = {}) {
  return Object.entries(filter).every(([key, expected]) => {
    const actual = record[key];
    if (expected && typeof expected === 'object' && !(expected instanceof Date) && !Array.isArray(expected)) {
      if ('$in' in expected) return expected.$in.some((item) => scalar(item) === scalar(actual));
      if ('$ne' in expected) return scalar(actual) !== scalar(expected.$ne);
    }
    return scalar(actual) === scalar(expected);
  });
}

export function withId(record) {
  const now = new Date();
  return { ...clone(record), _id: record?._id || randomUUID(), createdAt: record?.createdAt || now, updatedAt: now };
}

export const memoryStore = {
  getAll(collection, filter = {}, sort = {}) {
    const values = collections[collection].filter((record) => matches(record, filter));
    const entries = Object.entries(sort);
    if (entries.length) values.sort((a, b) => {
      for (const [field, direction] of entries) {
        const left = a[field] instanceof Date ? a[field].getTime() : a[field];
        const right = b[field] instanceof Date ? b[field].getTime() : b[field];
        if (left < right) return -1 * direction;
        if (left > right) return direction;
      }
      return 0;
    });
    return clone(values);
  },
  getById(collection, id) {
    const record = collections[collection].find((item) => item._id === String(id));
    return clone(record || null);
  },
  getOne(collection, filter = {}) {
    return clone(collections[collection].find((item) => matches(item, filter)) || null);
  },
  create(collection, record) {
    for (const fields of uniqueConstraints[collection] || []) {
      const duplicate = collections[collection].some((item) => fields.every((field) => scalar(item[field]) === scalar(record[field])));
      if (duplicate) {
        const error = new Error(`Duplicate value for ${collection} unique key.`);
        error.code = 11000;
        throw error;
      }
    }
    const value = withId(record);
    collections[collection].push(value);
    return clone(value);
  },
  updateById(collection, id, updates) {
    const index = collections[collection].findIndex((item) => item._id === String(id));
    if (index < 0) return null;
    collections[collection][index] = { ...collections[collection][index], ...clone(updates), updatedAt: new Date() };
    return clone(collections[collection][index]);
  },
  upsert(collection, filter, createData, updateData) {
    const existing = collections[collection].find((item) => matches(item, filter));
    if (existing) return this.updateById(collection, existing._id, updateData);
    return this.create(collection, { ...createData, ...updateData });
  },
  deleteById(collection, id) {
    const index = collections[collection].findIndex((item) => item._id === String(id));
    if (index < 0) return null;
    return clone(collections[collection].splice(index, 1)[0]);
  },
  deleteWhere(collection, filter = {}) {
    const before = collections[collection].length;
    collections[collection] = collections[collection].filter((item) => !matches(item, filter));
    return before - collections[collection].length;
  },
  reset() {
    for (const key of Object.keys(collections)) collections[key].length = 0;
  }
};

for (const internship of seedInternships) memoryStore.upsert(
  'internships',
  { title: internship.title, company: internship.company },
  internship,
  internship
);
