import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
  type: { type: String, enum: ['new_drive', 'deadline_reminder', 'status_update', 'general'], required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  driveId: { type: mongoose.Schema.Types.ObjectId, ref: 'Drive' },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });
notificationSchema.index({ collegeId: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', notificationSchema);
