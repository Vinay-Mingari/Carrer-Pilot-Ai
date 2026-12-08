import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  description: { type: String, default: '' },
  skillsRequired: { type: [String], default: [] },
  location: { type: String, default: 'Remote' },
  applyLink: { type: String, required: true },
  source: { type: String, default: 'CareerPilot curated' },
  deadline: Date,
  postedDate: { type: Date, default: Date.now },
  embedding: { type: [Number], default: [] }
}, { timestamps: true });
schema.index({ company: 1, title: 1, applyLink: 1 }, { unique: true });

export default mongoose.models.Internship || mongoose.model('Internship', schema);
