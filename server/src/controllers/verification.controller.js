import { Drive } from '../models/Drive.js';
import { Application } from '../models/Application.js';
import { IntegrityAnchor } from '../models/IntegrityAnchor.js';
import { success, error } from '../utils/response.js';

const MODEL_MAP = { drive: Drive, application: Application };
const FIELDS_MAP = {
  drive: (r) => ({ _id: r._id?.toString(), title: r.title, company: r.company, roles: r.roles, eligibility: r.eligibility, rounds: r.rounds, timeline: r.timeline, status: r.status, collegeId: r.collegeId?.toString() }),
  application: (r) => ({ _id: r._id?.toString(), studentId: r.studentId?.toString(), driveId: r.driveId?.toString(), status: r.status, eligibilitySnapshot: r.eligibilitySnapshot, offer: r.offer && Object.keys(r.offer).length > 0 ? r.offer : undefined }),
};

export async function verifyRecord(req, res) {
  try {
    const { entityType, entityId } = req.body;
    if (!MODEL_MAP[entityType]) return error(res, 'Invalid entityType', 400);

    const record = await MODEL_MAP[entityType].findById(entityId).lean();
    if (!record) return error(res, 'Record not found', 404);

    const anchor = record.driveId
      ? await IntegrityAnchor.findOne({ driveId: record.driveId }).sort({ anchoredAt: -1 }).lean()
      : null;

    const { integrity } = req.app.locals.services;
    const result = await integrity.verifyRecord(
      FIELDS_MAP[entityType](record),
      record.integrityHash,
      anchor,
      record.integrityChain || null
    );

    return success(res, { ...result, entityType, entityId, checkedAt: new Date() });
  } catch (err) {
    return error(res, err.message);
  }
}

export async function chainProof(req, res) {
  try {
    const { hash, anchorTx } = req.body;
    const { cc } = req.app.locals.services;
    const result = await cc.chainProof(hash, anchorTx);
    return success(res, result);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function verifyDrive(req, res) {
  try {
    const drive = await Drive.findById(req.params.driveId).lean();
    if (!drive) return error(res, 'Drive not found', 404);

    const applications = await Application.find({ driveId: drive._id }).lean();
    const anchor = await IntegrityAnchor.findOne({ driveId: drive._id }).sort({ anchoredAt: -1 }).lean();
    const { integrity } = req.app.locals.services;

    const results = await Promise.allSettled([
      integrity.verifyRecord(FIELDS_MAP.drive(drive), drive.integrityHash, anchor),
      ...applications.map(app => integrity.verifyRecord(FIELDS_MAP.application(app), app.integrityHash, anchor)),
    ]);

    const details = results.map((r, i) => ({
      entity: i === 0 ? 'drive' : 'application',
      id: i === 0 ? drive._id : applications[i - 1]._id,
      ...(r.status === 'fulfilled' ? r.value : { status: 'ERROR', error: r.reason?.message }),
    }));

    const verified = details.filter(d => d.status === 'VERIFIED').length;
    const tampered = details.filter(d => d.status === 'TAMPERED').length;

    return success(res, { total: details.length, verified, tampered, pending: details.length - verified - tampered, details });
  } catch (err) {
    return error(res, err.message);
  }
}
