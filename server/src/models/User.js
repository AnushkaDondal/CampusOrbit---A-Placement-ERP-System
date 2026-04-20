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
  role: { type: String, enum: ['student', 'tpo', 'admin', 'company'], required: true },
  walletAddress: { type: String },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College' },

  // Student-specific profile
  profile: {
    prnNumber: String,
    branch: String,
    year: Number,
    yearWiseCgpa: {
      firstYear: Number,
      secondYear: Number,
      thirdYear: Number,
      finalFirstSem: Number,
    },
    backlogs: { type: Number, default: 0 },
    phone: String,
    skills: [String],
    achievements: String,
    collegeName: String,
    collegeAddress: String,
    resumeCID: String,
    resumeHash: String,
    tenthPercentage: Number,
    twelfthPercentage: Number,
    linkedIn: String,
    github: String,
    projects: [{
      title: String,
      description: String,
      techStack: [String],
      link: String,
    }],
  },

  // Company-specific profile
  companyProfile: {
    companyId: String,
    companyName: String,
    companyAddress: String,
    phone: String,
    website: String,
    logo: String,
  },

  // TPO-specific profile
  tpoProfile: {
    tpoId: String,
    collegeName: String,
    collegeAddress: String,
    phone: String,
  },

  integrityHash: { type: String },
  integrityChain: [integrityEntrySchema],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.index({ collegeId: 1, role: 1 });
userSchema.index({ walletAddress: 1 });
userSchema.index({ 'companyProfile.companyId': 1 }, { sparse: true });

export const User = mongoose.model('User', userSchema);
