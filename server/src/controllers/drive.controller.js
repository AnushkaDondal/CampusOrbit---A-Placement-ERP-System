import { Drive } from '../models/Drive.js';
import { Application } from '../models/Application.js';
import { IntegrityAnchor } from '../models/IntegrityAnchor.js';
import { AuditLog } from '../models/AuditLog.js';
import { User } from '../models/User.js';
import { College } from '../models/College.js';
import { withIntegrity } from '../middleware/integrity.js';
import { success, error, paginated } from '../utils/response.js';
import { notifyDrivePublished } from './notification.controller.js';

const driveFields = (d) => ({
  _id: d._id?.toString(),
  title: d.title,
  company: d.company,
  roles: d.roles,
  eligibility: d.eligibility,
  rounds: d.rounds,
  timeline: d.timeline,
  status: d.status,
  collegeId: d.collegeId?.toString(),
});

export async function list(req, res) {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = { collegeId: req.user.collegeId };
    if (status) filter.status = status;
    const total = await Drive.countDocuments(filter);
    const drives = await Drive.find(filter)
      .populate('companyId', 'name companyProfile')
      .select('-integrityChain')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 })
      .lean();
    return paginated(res, drives, total, Number(page), Number(limit));
  } catch (err) {
    return error(res, err.message);
  }
}

export async function getById(req, res) {
  try {
    const drive = await Drive.findById(req.params.id)
      .populate('companyId', 'name companyProfile')
      .lean();
    if (!drive) return error(res, 'Drive not found', 404);
    return success(res, drive);
  } catch (err) {
    return error(res, err.message);
  }
}

export const create = [
  withIntegrity('drive', driveFields, Drive),
  async (req, res) => {
    try {
      const allowed = ['title', 'companyId', 'roles', 'description', 'eligibility', 'rounds', 'timeline', 'salaryRange', 'skillsRequired'];
      const body = {};
      allowed.forEach(k => { if (req.body[k] !== undefined) body[k] = req.body[k]; });
      const drive = await Drive.create({
        ...body,
        collegeId: req.user.collegeId,
        createdBy: req.user._id,
        status: 'draft',
      });
      return success(res, drive.toObject(), 201);
    } catch (err) {
      return error(res, err.message);
    }
  },
];

export const update = [
  withIntegrity('drive', driveFields, Drive),
  async (req, res) => {
    try {
      const allowed = ['title', 'companyId', 'roles', 'description', 'eligibility', 'rounds', 'timeline', 'salaryRange', 'skillsRequired'];
      const updates = {};
      allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
      const drive = await Drive.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true }).lean();
      if (!drive) return error(res, 'Drive not found', 404);
      return success(res, drive);
    } catch (err) {
      return error(res, err.message);
    }
  },
];

export async function publish(req, res) {
  try {
    const drive = await Drive.findByIdAndUpdate(req.params.id, { status: 'open' }, { new: true }).lean();
    if (!drive) return error(res, 'Drive not found', 404);

    // Notify students about the new drive
    notifyDrivePublished(drive);

    return success(res, drive);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function close(req, res) {
  try {
    const drive = await Drive.findById(req.params.id);
    if (!drive) return error(res, 'Drive not found', 404);
    if (drive.collegeId.toString() !== req.user.collegeId.toString()) return error(res, 'Forbidden', 403);
    if (drive.status === 'completed') return error(res, 'Drive already closed', 400);

    drive.status = 'completed';
    await drive.save();

    const applications = await Application.find({ driveId: drive._id }).lean();
    const auditEntries = await AuditLog.find({
      $or: [{ entityId: drive._id }, { entityId: { $in: applications.map(a => a._id) } }]
    }).lean();

    const { integrity } = req.app.locals.services;
    const college = await College.findById(req.user.collegeId).lean();
    const senderAddress = college?.tpoWalletAddress || req.user.walletAddress;

    let anchorResult = null;
    try {
      anchorResult = await integrity.anchorDrive(drive, applications, auditEntries, senderAddress);

      const anchor = await IntegrityAnchor.create({
        collegeId: drive.collegeId,
        driveId: drive._id,
        recordHashes: [drive.integrityHash, ...applications.map(a => a.integrityHash)].filter(Boolean),
        merkleRoot: anchorResult.merkleRoot,
        merkleTreeCID: anchorResult.treeCID,
        anchorTx: anchorResult.anchorTx,
        auditLogCID: anchorResult.auditCID,
        anchoredBy: req.user._id,
        anchoredAt: anchorResult.anchoredAt,
      });

      drive.anchor = {
        merkleRoot: anchorResult.merkleRoot,
        anchorTx: anchorResult.anchorTx,
        auditCID: anchorResult.auditCID,
        anchoredAt: anchorResult.anchoredAt,
      };
      await drive.save();
    } catch (anchorErr) {
      console.error('Anchor failed (drive still closed):', anchorErr.message);
    }

    return success(res, { drive: drive.toObject(), anchor: anchorResult });
  } catch (err) {
    return error(res, err.message);
  }
}

export async function eligibleStudents(req, res) {
  try {
    const drive = await Drive.findById(req.params.id)
      .populate('companyId', 'name companyProfile')
      .lean();
    if (!drive) return error(res, 'Drive not found', 404);

    const { minCgpa = 0, maxBacklogs = 99, allowedBranches = [], allowedYears = [] } = drive.eligibility || {};
    const filter = { role: 'student', collegeId: drive.collegeId };
    // minCgpa is applied as post-fetch filter since schema uses yearWiseCgpa sub-fields
    if (maxBacklogs < 99) filter['profile.backlogs'] = { $lte: maxBacklogs };
    if (allowedBranches.length) filter['profile.branch'] = { $in: allowedBranches };
    if (allowedYears.length) filter['profile.year'] = { $in: allowedYears };

    let students = await User.find(filter).select('-passwordHash -integrityChain').lean();

    if (minCgpa) {
      const threshold = Number(minCgpa);
      students = students.filter(s => {
        const ywc = s.profile?.yearWiseCgpa;
        if (!ywc) return false;
        const vals = [ywc.firstYear, ywc.secondYear, ywc.thirdYear, ywc.finalFirstSem].filter(v => v != null && v > 0);
        const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
        return avg >= threshold;
      });
    }

    return success(res, students);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function applications(req, res) {
  try {
    const apps = await Application.find({ driveId: req.params.id })
      .populate('studentId', 'name email profile walletAddress')
      .populate({ path: 'driveId', populate: { path: 'companyId', select: 'name companyProfile' } })
      .lean();
    return success(res, apps);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function deleteDrive(req, res) {
  try {
    const drive = await Drive.findById(req.params.id);
    if (!drive) return error(res, 'Drive not found', 404);
    if (drive.collegeId.toString() !== req.user.collegeId.toString()) return error(res, 'Forbidden', 403);
    if (drive.status !== 'draft') return error(res, 'Only draft drives can be deleted', 400);

    await Application.deleteMany({ driveId: drive._id });
    await Drive.findByIdAndDelete(drive._id);
    return success(res, { message: 'Drive deleted' });
  } catch (err) {
    return error(res, err.message);
  }
}
