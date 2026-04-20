import { Notification } from '../models/Notification.js';
import { Drive } from '../models/Drive.js';
import { User } from '../models/User.js';
import { success, error } from '../utils/response.js';

export async function getMyNotifications(req, res) {
  try {
    const notifications = await Notification.find({
      $or: [
        { userId: req.user._id },
        { collegeId: req.user.collegeId, userId: null },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return success(res, notifications);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function markRead(req, res) {
  try {
    await Notification.updateMany(
      { _id: { $in: req.body.ids }, $or: [{ userId: req.user._id }, { collegeId: req.user.collegeId, userId: null }] },
      { read: true }
    );
    return success(res, { updated: true });
  } catch (err) {
    return error(res, err.message);
  }
}

export async function markAllRead(req, res) {
  try {
    await Notification.updateMany(
      { $or: [{ userId: req.user._id }, { collegeId: req.user.collegeId, userId: null }], read: false },
      { read: true }
    );
    return success(res, { updated: true });
  } catch (err) {
    return error(res, err.message);
  }
}

export async function getUnreadCount(req, res) {
  try {
    const count = await Notification.countDocuments({
      $or: [
        { userId: req.user._id, read: false },
        { collegeId: req.user.collegeId, userId: null, read: false },
      ],
    });
    return success(res, { count });
  } catch (err) {
    return error(res, err.message);
  }
}

// Helper: create notification when a drive is published
export async function notifyDrivePublished(drive) {
  try {
    await Notification.create({
      collegeId: drive.collegeId,
      userId: null, // broadcast to all students in college
      type: 'new_drive',
      title: 'New Drive Available',
      message: `"${drive.title}" is now open for applications.${drive.timeline?.registrationEnd ? ` Apply before ${new Date(drive.timeline.registrationEnd).toLocaleDateString()}.` : ''}`,
      driveId: drive._id,
    });
  } catch (err) {
    console.error('Failed to create drive notification:', err.message);
  }
}

// Helper: create deadline reminders for drives closing soon
export async function checkDeadlineReminders() {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);

    const closingSoon = await Drive.find({
      status: 'open',
      'timeline.registrationEnd': { $gte: tomorrow, $lt: dayAfter },
    }).lean();

    for (const drive of closingSoon) {
      const exists = await Notification.findOne({
        driveId: drive._id,
        type: 'deadline_reminder',
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      });
      if (!exists) {
        await Notification.create({
          collegeId: drive.collegeId,
          userId: null,
          type: 'deadline_reminder',
          title: 'Application Deadline Tomorrow',
          message: `"${drive.title}" registration closes tomorrow (${new Date(drive.timeline.registrationEnd).toLocaleDateString()}). Apply now!`,
          driveId: drive._id,
        });
      }
    }
  } catch (err) {
    console.error('[Notification Scheduler] Error:', err.message);
  }
}
