import { Drive } from '../models/Drive.js';
import { Application } from '../models/Application.js';
import { AuditLog } from '../models/AuditLog.js';
import { IntegrityAnchor } from '../models/IntegrityAnchor.js';
import { College } from '../models/College.js';
import { success, error, paginated } from '../utils/response.js';

export async function anchorDrive(req, res) {
  try {
    const drive = await Drive.findById(req.params.driveId);
    if (!drive) return error(res, 'Drive not found', 404);
    if (drive.collegeId.toString() !== req.user.collegeId.toString()) return error(res, 'Forbidden', 403);

    const college = await College.findById(req.user.collegeId).lean();
    const senderAddress = college?.tpoWalletAddress || req.user.walletAddress;
    if (!senderAddress) return error(res, 'No wallet address found for anchoring. Ask your Admin to create a wallet for you via Admin → User Management.', 400);

    const applications = await Application.find({ driveId: drive._id }).lean();
    const auditEntries = await AuditLog.find({ entityId: drive._id }).lean();

    const { integrity } = req.app.locals.services;
    const anchorResult = await integrity.anchorDrive(drive, applications, auditEntries, senderAddress);

    // Only save anchor record if at least the Merkle root was computed
    if (!anchorResult.merkleRoot) {
      return success(res, { partial: true, message: 'Merkle tree could not be built — no anchor saved' }, 200);
    }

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

    // Store anchor reference on drive
    drive.anchor = {
      merkleRoot: anchorResult.merkleRoot,
      anchorTx: anchorResult.anchorTx,
      auditCID: anchorResult.auditCID,
      anchoredAt: anchorResult.anchoredAt,
    };
    await drive.save();

    const isPartial = !anchorResult.anchorTx;
    return success(res, { ...anchor.toObject(), partial: isPartial }, 201);
  } catch (err) {
    const msg = err.message?.includes('ECONNREFUSED') || err.message?.includes('ENOTFOUND') || err.message?.includes('timeout')
      ? 'ChainCraft service is unreachable. Anchoring requires a running ChainCraft server. Check Admin → System Health.'
      : `Anchoring failed: ${err.message}`;
    return error(res, msg, 502);
  }
}

export async function listAnchors(req, res) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const filter = { collegeId: req.user.collegeId };
    const total = await IntegrityAnchor.countDocuments(filter);
    const anchors = await IntegrityAnchor.find(filter)
      .populate('driveId', 'title company.name')
      .skip((page - 1) * limit).limit(Number(limit))
      .sort({ anchoredAt: -1 }).lean();
    return paginated(res, anchors, total, Number(page), Number(limit));
  } catch (err) {
    return error(res, err.message);
  }
}

export async function getAnchor(req, res) {
  try {
    const anchor = await IntegrityAnchor.findById(req.params.id)
      .populate('driveId', 'title company anchor').lean();
    if (!anchor) return error(res, 'Anchor not found', 404);
    return success(res, anchor);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function auditLog(req, res) {
  try {
    const { page = 1, limit = 50, entityType } = req.query;
    const filter = { collegeId: req.user.collegeId };
    if (entityType) filter.entityType = entityType;

    const total = await AuditLog.countDocuments(filter);
    const logs = await AuditLog.find(filter)
      .populate('userId', 'name role')
      .sort({ timestamp: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .lean();

    return paginated(res, logs, total, Number(page), Number(limit));
  } catch (err) {
    return error(res, err.message);
  }
}
