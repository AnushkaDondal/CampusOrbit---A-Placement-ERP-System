import mongoose from 'mongoose';

const integrityEntrySchema = new mongoose.Schema({
  hash: String,
  previousHash: String,
  action: { type: String, enum: ['created', 'updated'] },
  timestamp: { type: Date, default: Date.now },
  signedBy: String,
  signature: String,
}, { _id: false });

const applicationSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  driveId: { type: mongoose.Schema.Types.ObjectId, ref: 'Drive', required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  status: {
    type: String,
    enum: ['applied', 'eligible', 'ineligible', 'shortlisted', 'in-round', 'selected', 'rejected', 'on-hold'],
    default: 'applied',
  },
  roundStatuses: [{
    roundIndex: Number,
    status: { type: String, enum: ['pending', 'cleared', 'eliminated'], default: 'pending' },
    remarks: String,
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedAt: Date,
    hash: String,
    signature: String,
  }],
  eligibilitySnapshot: {
    cgpa: Number,
    backlogs: Number,
    branch: String,
    snapshotHash: String,
  },
  offer: {
    role: String,
    package: String,
    offerLetterCID: String,
    nftTokenId: Number,
  },
  additionalNotes: { type: String },
  aiScore: { type: Number, min: 0, max: 100 },
  aiReasoning: { type: String },
  integrityHash: String,
  integrityChain: [integrityEntrySchema],
  appliedAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

applicationSchema.index({ studentId: 1, driveId: 1 }, { unique: true });
applicationSchema.index({ driveId: 1, status: 1 });
applicationSchema.index({ integrityHash: 1 });

export const Application = mongoose.model('Application', applicationSchema);
