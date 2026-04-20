import mongoose from 'mongoose';

const integrityEntrySchema = new mongoose.Schema({
  hash: String,
  previousHash: String,
  action: { type: String, enum: ['created', 'updated'] },
  timestamp: { type: Date, default: Date.now },
  signedBy: String,
  signature: String,
}, { _id: false });

const driveSchema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  title: { type: String, required: true },
  description: { type: String },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skillsRequired: [{ type: String }],
  roles: [{
    title: String,
    package: String,
    location: String,
    description: String,
  }],
  salaryRange: {
    min: Number,
    max: Number,
  },
  eligibility: {
    minCgpa: { type: Number, default: 0 },
    maxBacklogs: { type: Number, default: 99 },
    allowedBranches: [String],
    allowedYears: [Number],
    customRules: String,
  },
  rounds: [{
    name: String,
    sequence: Number,
    date: Date,
    status: { type: String, enum: ['upcoming', 'ongoing', 'completed'], default: 'upcoming' },
  }],
  timeline: {
    startTime: Date,
    registrationStart: Date,
    registrationEnd: Date,
    driveDate: Date,
  },
  status: {
    type: String,
    enum: ['draft', 'open', 'in-progress', 'completed', 'cancelled'],
    default: 'draft',
  },
  integrityHash: String,
  integrityChain: [integrityEntrySchema],
  anchor: {
    merkleRoot: String,
    anchorTx: String,
    auditCID: String,
    anchoredAt: Date,
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

driveSchema.index({ collegeId: 1, status: 1 });
driveSchema.index({ companyId: 1 });
driveSchema.index({ 'timeline.registrationEnd': 1 });
driveSchema.index({ status: 1, 'timeline.startTime': 1 });

export const Drive = mongoose.model('Drive', driveSchema);
