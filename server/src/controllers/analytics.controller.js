import { Application } from '../models/Application.js';
import { Drive } from '../models/Drive.js';
import { User } from '../models/User.js';
import { IntegrityAnchor } from '../models/IntegrityAnchor.js';
import { success, error } from '../utils/response.js';

export async function overview(req, res) {
  try {
    const collegeId = req.user.collegeId;
    const [totalPlaced, avgPackageResult, activeDrives, totalRecords, verifiedRecords] = await Promise.all([
      Application.countDocuments({ collegeId, status: 'selected' }),
      Application.aggregate([
        { $match: { collegeId, status: 'selected', 'offer.package': { $exists: true } } },
        { $group: { _id: null, avg: { $avg: { $toDouble: '$offer.package' } } } },
      ]),
      Drive.countDocuments({ collegeId, status: { $in: ['open', 'in-progress'] } }),
      Application.countDocuments({ collegeId }),
      Application.countDocuments({ collegeId, integrityHash: { $ne: null } }),
    ]);

    const avgPackage = avgPackageResult[0]?.avg || 0;
    const integrityHealth = totalRecords > 0 ? Math.round((verifiedRecords / totalRecords) * 100) : 0;

    return success(res, { totalPlaced, avgPackage, activeDrives, integrityHealth });
  } catch (err) {
    return error(res, err.message);
  }
}

export async function placementStats(req, res) {
  try {
    const collegeId = req.user.collegeId;
    const monthly = await Application.aggregate([
      { $match: { collegeId, status: 'selected' } },
      { $group: { _id: { month: { $month: '$appliedAt' }, year: { $year: '$appliedAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
    return success(res, { monthly });
  } catch (err) {
    return error(res, err.message);
  }
}

export async function branchWise(req, res) {
  try {
    const collegeId = req.user.collegeId;
    const data = await Application.aggregate([
      { $match: { collegeId, status: 'selected' } },
      { $group: { _id: '$eligibilitySnapshot.branch', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    return success(res, data.map(d => ({ branch: d._id, count: d.count })));
  } catch (err) {
    return error(res, err.message);
  }
}

export async function companyWise(req, res) {
  try {
    const collegeId = req.user.collegeId;
    const data = await Application.aggregate([
      { $match: { collegeId, status: 'selected' } },
      { $lookup: { from: 'drives', localField: 'driveId', foreignField: '_id', as: 'drive' } },
      { $unwind: '$drive' },
      { $group: { _id: '$drive.company.name', count: { $sum: 1 }, avgPackage: { $avg: { $toDouble: '$offer.package' } } } },
      { $sort: { count: -1 } },
    ]);
    return success(res, data.map(d => ({ company: d._id, placed: d.count, avgPackage: Math.round(d.avgPackage) })));
  } catch (err) {
    return error(res, err.message);
  }
}

export async function integrityHealth(req, res) {
  try {
    const collegeId = req.user.collegeId;
    const [total, hashed, anchored] = await Promise.all([
      Application.countDocuments({ collegeId }),
      Application.countDocuments({ collegeId, integrityHash: { $ne: null } }),
      IntegrityAnchor.countDocuments({ collegeId }),
    ]);
    return success(res, { total, verified: hashed, pending: total - hashed, anchors: anchored });
  } catch (err) {
    return error(res, err.message);
  }
}
