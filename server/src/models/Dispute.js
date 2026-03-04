import mongoose from 'mongoose';

const disputeSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
  driveId: { type: mongoose.Schema.Types.ObjectId, ref: 'Drive', required: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  governanceProposalId: Number,
  title: { type: String, required: true },
  description: { type: String, required: true },
  evidence: {
    originalHash: String,
    currentHash: String,
    merkleProofCID: String,
    anchorTx: String,
  },
  status: { type: String, enum: ['open', 'voting', 'resolved', 'rejected'], default: 'open' },
  resolution: String,
  votes: [{
    voter: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    vote: { type: String, enum: ['for', 'against'], required: true },
    reason: String,
    chainTx: String,
  }],
  createdAt: { type: Date, default: Date.now },
  resolvedAt: Date,
});

export const Dispute = mongoose.model('Dispute', disputeSchema);
