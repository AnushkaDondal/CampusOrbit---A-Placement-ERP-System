import mongoose from 'mongoose';

const aiShortlistSchema = new mongoose.Schema({
  driveId: { type: mongoose.Schema.Types.ObjectId, ref: 'Drive', required: true },
  generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  generatedByRole: { type: String, enum: ['tpo', 'company', 'admin'], required: true },
  candidates: [{
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    score: { type: Number, min: 0, max: 100 },
    reasoning: String,
    missingSkills: [String],
  }],
  createdAt: { type: Date, default: Date.now },
});

aiShortlistSchema.index({ driveId: 1 });
aiShortlistSchema.index({ generatedBy: 1 });

export const AiShortlist = mongoose.model('AiShortlist', aiShortlistSchema);
