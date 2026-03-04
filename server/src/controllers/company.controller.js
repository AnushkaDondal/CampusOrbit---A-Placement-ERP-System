import { Drive } from '../models/Drive.js';
import { Application } from '../models/Application.js';
import { AiShortlist } from '../models/AiShortlist.js';
import { success, error } from '../utils/response.js';

export async function dashboard(req, res) {
  try {
    const companyId = req.user._id;
    const drives = await Drive.find({ companyId });
    const driveIds = drives.map(d => d._id);

    const totalApplicants = await Application.countDocuments({ driveId: { $in: driveIds } });
    const aiShortlisted = await AiShortlist.countDocuments({ driveId: { $in: driveIds } });

    const pipeline = await Application.aggregate([
      { $match: { driveId: { $in: driveIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    return success(res, {
      totalJobs: drives.length,
      totalApplicants,
      aiShortlisted,
      stageDistribution: pipeline,
    });
  } catch (err) {
    return error(res, 'Failed to load dashboard', 500);
  }
}

export async function drives(req, res) {
  try {
    const driveList = await Drive.find({ companyId: req.user._id })
      .sort({ createdAt: -1 });
    return success(res, { drives: driveList });
  } catch (err) {
    return error(res, 'Failed to fetch drives', 500);
  }
}

export async function driveApplicants(req, res) {
  try {
    const drive = await Drive.findById(req.params.id);
    if (!drive || drive.companyId.toString() !== req.user._id.toString()) {
      return error(res, 'Drive not found or access denied', 404);
    }

    const applications = await Application.find({ driveId: drive._id })
      .populate('studentId', 'name email profile')
      .sort({ appliedAt: -1 });

    return success(res, { applications });
  } catch (err) {
    return error(res, 'Failed to fetch applicants', 500);
  }
}

export async function companyProfile(req, res) {
  try {
    return success(res, { user: req.user });
  } catch (err) {
    return error(res, 'Failed to fetch profile', 500);
  }
}
