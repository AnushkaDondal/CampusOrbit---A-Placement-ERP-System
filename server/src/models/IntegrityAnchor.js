import mongoose from 'mongoose';

const integrityAnchorSchema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  driveId: { type: mongoose.Schema.Types.ObjectId, ref: 'Drive', required: true },
  recordHashes: [String],
  merkleRoot: { type: String, required: true },
  merkleTreeCID: String,
  anchorTx: { type: String, required: true },
  auditLogCID: String,
  anchoredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  anchoredAt: { type: Date, default: Date.now },
});

integrityAnchorSchema.index({ collegeId: 1 });
integrityAnchorSchema.index({ merkleRoot: 1 });
integrityAnchorSchema.index({ anchorTx: 1 });
integrityAnchorSchema.index({ driveId: 1 });

export const IntegrityAnchor = mongoose.model('IntegrityAnchor', integrityAnchorSchema);
