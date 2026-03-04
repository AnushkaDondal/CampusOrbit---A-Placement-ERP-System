import mongoose from 'mongoose';

const integrityEntrySchema = new mongoose.Schema({
  hash: String,
  previousHash: String,
  action: { type: String, enum: ['created', 'updated'] },
  timestamp: { type: Date, default: Date.now },
  signedBy: String,
  signature: String,
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['student', 'tpo', 'admin'], required: true },
  walletAddress: { type: String },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College' },
  profile: {
    rollNumber: String,
    branch: String,
    year: Number,
    cgpa: Number,
    backlogs: { type: Number, default: 0 },
    phone: String,
    resumeCID: String,
    resumeHash: String,
    skills: [String],
    linkedIn: String,
    github: String,
  },
  integrityHash: { type: String },
  integrityChain: [integrityEntrySchema],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.index({ collegeId: 1, role: 1 });
userSchema.index({ walletAddress: 1 });

export const User = mongoose.model('User', userSchema);
