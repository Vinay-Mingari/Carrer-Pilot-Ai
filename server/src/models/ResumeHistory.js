import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  label: { type: String, default: '' },
  skills: { type: [String], default: [] },
  summary: { type: String, default: '' },
  topMatches: { type: [{ title: String, company: String, score: Number }], default: [] },
  matchCount: { type: Number, default: 0 },
  highMatchCount: { type: Number, default: 0 },
  resumeVersionCount: { type: Number, default: 0 },
  supersededAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.models.ResumeHistory || mongoose.model('ResumeHistory', schema);
