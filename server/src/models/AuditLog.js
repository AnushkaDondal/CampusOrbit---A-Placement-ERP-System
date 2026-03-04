import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true },
  entityType: { type: String, enum: ['user', 'drive', 'application'] },
  entityId: { type: mongoose.Schema.Types.ObjectId },
  previousHash: String,
  newHash: String,
  signature: String,
  metadata: mongoose.Schema.Types.Mixed,
  timestamp: { type: Date, default: Date.now },
});

auditLogSchema.index({ collegeId: 1, timestamp: -1 });
auditLogSchema.index({ entityType: 1, entityId: 1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
