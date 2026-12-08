import mongoose from 'mongoose';

const preferences = new mongoose.Schema({
  roles: { type: [String], default: [] },
  location: { type: String, default: '' },
  workMode: { type: String, default: '' },
  stipendRange: { type: String, default: '' }
}, { _id: false });

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  skills: { type: [String], default: [] },
  projects: { type: [String], default: [] },
  experience: { type: [String], default: [] },
  education: { type: [String], default: [] },
  preferences: { type: preferences, default: () => ({}) },
  resumeText: { type: String, default: '' },
  embedding: { type: [Number], default: [] }
}, { timestamps: true });

export default mongoose.models.Profile || mongoose.model('Profile', schema);
