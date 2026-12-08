import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  internshipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Internship', required: true },
  score: { type: Number, min: 0, max: 100, default: 0 },
  matchedSkills: { type: [String], default: [] },
  missingSkills: { type: [String], default: [] },
  reason: { type: String, default: '' }
}, { timestamps: true });
schema.index({ userId: 1, internshipId: 1 }, { unique: true });

export default mongoose.models.Match || mongoose.model('Match', schema);
