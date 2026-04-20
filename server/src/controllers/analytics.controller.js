import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Drive } from '../models/Drive.js';
import { User } from '../models/User.js';
import { IntegrityAnchor } from '../models/IntegrityAnchor.js';
import { success, error } from '../utils/response.js';

export async function overview(req, res) {
  try {
    const collegeId = req.user.collegeId;
    const collegeObjId = new mongoose.Types.ObjectId(collegeId);

    const [
      totalStudents,
      totalCompanies,
      totalJobs,
      totalApplications,
      totalPlaced,
      avgPackageResult,
      activeDrives,
      pipeline,
      totalRecords,
      verifiedRecords,
    ] = await Promise.all([
      User.countDocuments({ collegeId, role: 'student', isActive: { $ne: false } }),
      User.countDocuments({ collegeId, role: 'company', isActive: { $ne: false } }),
      Drive.countDocuments({ collegeId }),
      Application.countDocuments({ collegeId }),
      Application.countDocuments({ collegeId, status: 'selected' }),
      Application.aggregate([
        { $match: { collegeId: collegeObjId, status: 'selected', 'offer.package': { $exists: true } } },
        { $addFields: { _pkgNum: { $convert: { input: { $trim: { input: { $replaceAll: { input: '$offer.package', find: 'LPA', replacement: '' } } } }, to: 'double', onError: 0, onNull: 0 } } } },
        { $group: { _id: null, avg: { $avg: '$_pkgNum' } } },
      ]),
      Drive.countDocuments({ collegeId, status: { $in: ['open', 'in-progress'] } }),
      Application.aggregate([
        { $match: { collegeId: collegeObjId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.countDocuments({ collegeId }),
      Application.countDocuments({ collegeId, integrityHash: { $ne: null } }),
    ]);

    const avgPackage = avgPackageResult[0]?.avg || 0;
    const integrityHealth = totalRecords > 0 ? Math.round((verifiedRecords / totalRecords) * 100) : 0;

    return success(res, {
      totalStudents,
      totalCompanies,
      totalJobs,
      totalApplications,
      totalPlaced,
      avgPackage,
      activeDrives,
      pipeline: pipeline.map(p => ({ status: p._id, count: p.count })),
      integrityHealth,
    });
  } catch (err) {
    return error(res, err.message);
  }
}

export async function placementStats(req, res) {
  try {
    const collegeObjId = new mongoose.Types.ObjectId(req.user.collegeId);
    const monthly = await Application.aggregate([
      { $match: { collegeId: collegeObjId, status: 'selected' } },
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
    const collegeObjId = new mongoose.Types.ObjectId(req.user.collegeId);
    const data = await Application.aggregate([
      { $match: { collegeId: collegeObjId, status: 'selected' } },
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
    const collegeObjId = new mongoose.Types.ObjectId(req.user.collegeId);
    const data = await Application.aggregate([
      { $match: { collegeId: collegeObjId, status: 'selected' } },
      { $lookup: { from: 'drives', localField: 'driveId', foreignField: '_id', as: 'drive' } },
      { $unwind: '$drive' },
      { $addFields: { _pkgNum: { $convert: { input: { $trim: { input: { $replaceAll: { input: '$offer.package', find: 'LPA', replacement: '' } } } }, to: 'double', onError: 0, onNull: 0 } } } },
      { $group: { _id: '$drive.company.name', count: { $sum: 1 }, avgPackage: { $avg: '$_pkgNum' } } },
      { $sort: { count: -1 } },
    ]);
    return success(res, data.map(d => ({ company: d._id, placed: d.count, avgPackage: Math.round(d.avgPackage) })));
  } catch (err) {
    return error(res, err.message);
  }
}

export async function companyWiseDetailed(req, res) {
  try {
    const collegeId = req.user.collegeId;
    const collegeObjId = new mongoose.Types.ObjectId(collegeId);
    const { companyId } = req.query;

    const matchStage = { collegeId: collegeObjId };
    const pipeline = [
      { $match: matchStage },
      { $lookup: { from: 'drives', localField: 'driveId', foreignField: '_id', as: 'drive' } },
      { $unwind: '$drive' },
    ];

    if (companyId) {
      pipeline.push({ $match: { 'drive.companyId': new mongoose.Types.ObjectId(companyId) } });
    }

    pipeline.push(
      { $lookup: { from: 'users', localField: 'drive.companyId', foreignField: '_id', as: 'company' } },
      { $unwind: { path: '$company', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { companyId: '$drive.companyId', companyName: { $ifNull: ['$company.companyProfile.companyName', '$company.name'] } },
          totalApplied: { $sum: 1 },
          shortlisted: { $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] } },
          inRound: { $sum: { $cond: [{ $eq: ['$status', 'in-round'] }, 1, 0] } },
          selected: { $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } },
        },
      },
      { $sort: { 'selected': -1 } }
    );

    const data = await Application.aggregate(pipeline);
    return success(res, data.map(d => ({
      companyId: d._id.companyId,
      company: d._id.companyName || 'Unknown',
      totalApplied: d.totalApplied,
      shortlisted: d.shortlisted,
      inRound: d.inRound,
      selected: d.selected,
      rejected: d.rejected,
    })));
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
