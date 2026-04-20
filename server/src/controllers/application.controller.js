import { Application } from '../models/Application.js';
import { Drive } from '../models/Drive.js';
import { User } from '../models/User.js';
import { College } from '../models/College.js';
import { IntegrityAnchor } from '../models/IntegrityAnchor.js';
import { success, error } from '../utils/response.js';
import { canonicalize } from '../utils/canonicalize.js';

const appFields = (a) => ({
  _id: a._id?.toString(),
  studentId: (a.studentId?._id || a.studentId)?.toString(),
  driveId: (a.driveId?._id || a.driveId)?.toString(),
  status: a.status,
  eligibilitySnapshot: a.eligibilitySnapshot,
  offer: a.offer && Object.keys(a.offer).length > 0 ? a.offer : undefined,
});

export async function apply(req, res) {
  try {
    const { driveId, additionalNotes } = req.body;
    const drive = await Drive.findById(driveId);
    if (!drive) return error(res, 'Drive not found', 404);
    if (drive.status !== 'open') return error(res, 'Drive is not open for applications', 400);
    if (drive.timeline.registrationEnd && new Date() > drive.timeline.registrationEnd) {
      return error(res, 'Registration deadline has passed', 400);
    }

    const existing = await Application.findOne({ studentId: req.user._id, driveId });
    if (existing) return error(res, 'Already applied to this drive', 409);

    const student = await User.findById(req.user._id).lean();
    const p = student.profile || {};

    // Enforce profile completion before applying
    const missing = [];
    if (!p.prnNumber?.toString().trim()) missing.push('PRN Number');
    if (!p.branch?.toString().trim()) missing.push('Branch');
    if (!p.year) missing.push('Year');
    if (!p.phone?.toString().trim()) missing.push('Phone');
    if (missing.length > 0) {
      return error(res, `Complete your profile before applying. Missing: ${missing.join(', ')}`, 400);
    }

    const { backlogs, branch, yearWiseCgpa } = p;
    const cgpaValues = Object.values(yearWiseCgpa || {}).filter(v => v > 0);
    const cgpa = cgpaValues.length ? +(cgpaValues.reduce((a, b) => a + b, 0) / cgpaValues.length).toFixed(2) : 0;

    // Check eligibility
    const elig = drive.eligibility;
    const isEligible = (
      (!elig.minCgpa || cgpa >= elig.minCgpa) &&
      (!elig.maxBacklogs || backlogs <= elig.maxBacklogs) &&
      (!elig.allowedBranches?.length || elig.allowedBranches.includes(branch))
    );

    // Hash eligibility snapshot (non-blocking — apply succeeds even if ChainCraft is down)
    let snapshotHash = null;
    try {
      const { cc } = req.app.locals.services;
      const snapshotData = canonicalize({ cgpa, backlogs, branch, studentId: req.user._id.toString(), driveId });
      const result = await cc.hashData(snapshotData);
      snapshotHash = result.hash;
    } catch (hashErr) {
      console.error('Snapshot hash failed (non-fatal):', hashErr.message);
    }

    const app = await Application.create({
      studentId: req.user._id,
      driveId,
      collegeId: req.user.collegeId,
      status: isEligible ? 'eligible' : 'ineligible',
      eligibilitySnapshot: { cgpa, backlogs, branch, snapshotHash },
      additionalNotes,
    });

    // Trigger integrity hash (non-blocking)
    const { integrity } = req.app.locals.services;
    try {
      if (student.walletAddress) {
        const chainEntry = await integrity.hashAndChain(appFields(app), null, student.walletAddress);
        await Application.findByIdAndUpdate(app._id, {
          integrityHash: chainEntry.hash,
          $push: { integrityChain: chainEntry },
        });
      }
    } catch (hashErr) {
      console.error('Application integrity hash failed (non-fatal):', hashErr.message);
    }

    return success(res, app.toObject(), 201);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function myApplications(req, res) {
  try {
    const apps = await Application.find({ studentId: req.user._id })
      .populate({
        path: 'driveId',
        select: 'title status timeline company companyId',
        populate: { path: 'companyId', select: 'name companyProfile' },
      })
      .lean();
    return success(res, apps);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function getById(req, res) {
  try {
    const app = await Application.findById(req.params.id)
      .populate('studentId', 'name email profile walletAddress')
      .populate({
        path: 'driveId',
        select: 'title company rounds companyId',
        populate: { path: 'companyId', select: 'name companyProfile' },
      })
      .lean();
    if (!app) return error(res, 'Application not found', 404);
    return success(res, app);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function updateStatus(req, res) {
  try {
    const { status } = req.body;
    const existing = await Application.findById(req.params.id).lean();
    if (!existing) return error(res, 'Application not found', 404);
    if (existing.collegeId.toString() !== req.user.collegeId.toString()) return error(res, 'Forbidden', 403);
    const app = await Application.findByIdAndUpdate(req.params.id, { status }, { new: true }).lean();

    const { integrity } = req.app.locals.services;
    const college = await College.findById(req.user.collegeId).lean();
    try {
      const chainEntry = await integrity.hashAndChain(appFields(app), app.integrityHash, college?.tpoWalletAddress || req.user.walletAddress);
      await Application.findByIdAndUpdate(app._id, { integrityHash: chainEntry.hash, $push: { integrityChain: chainEntry } });
    } catch {}

    return success(res, app);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function updateRound(req, res) {
  try {
    const { roundIndex, status, remarks } = req.body;

    // Verify application exists and belongs to this college FIRST
    const existing = await Application.findById(req.params.id).lean();
    if (!existing) return error(res, 'Application not found', 404);
    if (existing.collegeId.toString() !== req.user.collegeId.toString()) return error(res, 'Forbidden', 403);

    // Hash + sign round data (non-blocking — round update succeeds even if ChainCraft is down)
    let hash = null;
    let signature = null;
    try {
      const { cc } = req.app.locals.services;
      const college = await College.findById(req.user.collegeId).lean();
      const signerAddress = college?.tpoWalletAddress || req.user.walletAddress;

      if (signerAddress) {
        const roundData = canonicalize({ roundIndex, status, remarks, applicationId: req.params.id });
        const hashResult = await cc.hashData(roundData);
        hash = hashResult.hash;
        const sigResult = await cc.signWithWallet(signerAddress, roundData);
        signature = sigResult.signature;
      }
    } catch (ccErr) {
      console.error('Round hash/sign failed (non-fatal):', ccErr.message);
    }

    const app = await Application.findByIdAndUpdate(
      req.params.id,
      {
        $push: { roundStatuses: { roundIndex, status, remarks, updatedBy: req.user._id, updatedAt: new Date(), hash, signature } },
        status: 'in-round',
      },
      { new: true }
    ).lean();
    return success(res, app);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function shortlist(req, res) {
  try {
    const existing = await Application.findById(req.params.id).lean();
    if (!existing) return error(res, 'Application not found', 404);
    if (existing.collegeId.toString() !== req.user.collegeId.toString()) return error(res, 'Forbidden', 403);
    const app = await Application.findByIdAndUpdate(req.params.id, { status: 'shortlisted' }, { new: true }).lean();

    const { integrity } = req.app.locals.services;
    const college = await College.findById(req.user.collegeId).lean();
    try {
      const chainEntry = await integrity.hashAndChain(appFields(app), app.integrityHash, college?.tpoWalletAddress || req.user.walletAddress);
      await Application.findByIdAndUpdate(app._id, { integrityHash: chainEntry.hash, $push: { integrityChain: chainEntry } });
    } catch {}

    return success(res, app);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function select(req, res) {
  try {
    const { role, package: pkg } = req.body;
    const existing = await Application.findById(req.params.id).lean();
    if (!existing) return error(res, 'Application not found', 404);
    if (existing.collegeId.toString() !== req.user.collegeId.toString()) return error(res, 'Forbidden', 403);
    const app = await Application.findByIdAndUpdate(
      req.params.id,
      { status: 'selected', 'offer.role': role, 'offer.package': pkg },
      { new: true }
    ).populate('studentId', 'walletAddress name').lean();

    const college = await College.findById(req.user.collegeId).lean();
    const { integrity, cc } = req.app.locals.services;

    // Hash + sign the selection
    try {
      const chainEntry = await integrity.hashAndChain(appFields(app), app.integrityHash, college?.tpoWalletAddress || req.user.walletAddress);
      await Application.findByIdAndUpdate(app._id, { integrityHash: chainEntry.hash, $push: { integrityChain: chainEntry } });
    } catch {}

    // Auto-mint NFT
    let tokenId = null;
    if (college.nftCollectionId && app.studentId?.walletAddress) {
      try {
        const drive = await Drive.findById(app.driveId).populate('companyId', 'name').lean();
        const metadata = {
          studentName: app.studentId.name,
          company: drive?.companyId?.name || drive?.company?.name || 'Unknown',
          role,
          package: pkg,
          date: new Date().toISOString(),
          applicationHash: app.integrityHash,
        };
        const metaUpload = await cc.uploadJSON(metadata);
        const nftResult = await cc.mintNFT(college.nftCollectionId, app.studentId.walletAddress, { ...metadata, metadataCID: metaUpload.cid });
        tokenId = nftResult.token_id;
        await Application.findByIdAndUpdate(app._id, { 'offer.nftTokenId': tokenId });
      } catch (nftErr) {
        console.error('NFT mint failed:', nftErr.message);
      }
    }

    return success(res, { ...app, offer: { ...app.offer, nftTokenId: tokenId } });
  } catch (err) {
    return error(res, err.message);
  }
}

export async function reject(req, res) {
  try {
    const existing = await Application.findById(req.params.id).lean();
    if (!existing) return error(res, 'Application not found', 404);
    if (existing.collegeId.toString() !== req.user.collegeId.toString()) return error(res, 'Forbidden', 403);
    const app = await Application.findByIdAndUpdate(req.params.id, { status: 'rejected' }, { new: true }).lean();

    const { integrity } = req.app.locals.services;
    const college = await College.findById(req.user.collegeId).lean();
    try {
      const chainEntry = await integrity.hashAndChain(appFields(app), app.integrityHash, college?.tpoWalletAddress || req.user.walletAddress);
      await Application.findByIdAndUpdate(app._id, { integrityHash: chainEntry.hash, $push: { integrityChain: chainEntry } });
    } catch {}

    return success(res, app);
  } catch (err) {
    return error(res, err.message);
  }
}
