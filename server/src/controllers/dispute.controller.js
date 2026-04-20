import { Dispute } from '../models/Dispute.js';
import { Application } from '../models/Application.js';
import { College } from '../models/College.js';
import { IntegrityAnchor } from '../models/IntegrityAnchor.js';
import { success, error } from '../utils/response.js';

export async function create(req, res) {
  try {
    const { title, description, applicationId } = req.body;
    if (!title || !description || !applicationId) return error(res, 'title, description, applicationId required', 400);

    const app = await Application.findById(applicationId).lean();
    if (!app) return error(res, 'Application not found', 404);
    if (app.studentId.toString() !== req.user._id.toString()) return error(res, 'Not your application', 403);

    const college = await College.findById(req.user.collegeId).lean();
    const anchor = await IntegrityAnchor.findOne({ driveId: app.driveId }).lean();
    const { cc } = req.app.locals.services;

    // Upload evidence to IPFS (non-blocking — dispute still created if this fails)
    let evidenceCID = null;
    try {
      evidenceCID = await cc.uploadJSON({
        applicationId,
        originalHash: app.integrityHash,
        anchor: anchor?.anchorTx,
        timestamp: new Date().toISOString(),
      });
    } catch (ipfsErr) {
      console.error('Dispute evidence upload failed (non-fatal):', ipfsErr.message);
    }

    // Create on-chain governance proposal (non-blocking)
    let proposalId = null;
    if (college?.governanceId) {
      try {
        const proposal = await cc.propose(college.governanceId, title, description);
        proposalId = proposal.proposal_id;
      } catch (propErr) {
        console.error('Governance proposal creation failed (non-fatal):', propErr.message);
      }
    }

    const dispute = await Dispute.create({
      studentId: req.user._id,
      applicationId,
      driveId: app.driveId,
      collegeId: req.user.collegeId,
      governanceProposalId: proposalId,
      title,
      description,
      evidence: {
        originalHash: app.integrityHash,
        merkleProofCID: evidenceCID?.cid,
        anchorTx: anchor?.anchorTx,
      },
      status: 'open',
    });

    return success(res, dispute.toObject(), 201);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function list(req, res) {
  try {
    const disputes = await Dispute.find({ collegeId: req.user.collegeId })
      .populate('studentId', 'name email')
      .populate({
        path: 'driveId',
        select: 'title companyId',
        populate: { path: 'companyId', select: 'name companyProfile' },
      })
      .sort({ createdAt: -1 })
      .lean();
    return success(res, disputes);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function getById(req, res) {
  try {
    const dispute = await Dispute.findById(req.params.id)
      .populate('studentId', 'name email walletAddress')
      .populate({
        path: 'driveId',
        select: 'title companyId',
        populate: { path: 'companyId', select: 'name companyProfile' },
      })
      .populate('votes.voter', 'name role')
      .lean();
    if (!dispute) return error(res, 'Dispute not found', 404);
    return success(res, dispute);
  } catch (err) {
    return error(res, err.message);
  }
}

export async function vote(req, res) {
  try {
    const { voteValue, reason } = req.body;
    if (!['for', 'against'].includes(voteValue)) return error(res, 'vote must be "for" or "against"', 400);

    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) return error(res, 'Dispute not found', 404);

    const alreadyVoted = dispute.votes.some(v => v.voter.toString() === req.user._id.toString());
    if (alreadyVoted) return error(res, 'Already voted on this dispute', 409);
    if (dispute.collegeId.toString() !== req.user.collegeId.toString()) return error(res, 'Forbidden', 403);

    const college = await College.findById(req.user.collegeId).lean();
    const { cc } = req.app.locals.services;

    let chainTx = null;
    try {
      const chainVote = await cc.vote(college.governanceId, dispute.governanceProposalId, voteValue, reason);
      chainTx = chainVote.tx_hash;
    } catch (voteErr) {
      console.error('On-chain vote failed (non-fatal):', voteErr.message);
    }

    dispute.votes.push({ voter: req.user._id, vote: voteValue, reason, chainTx });
    dispute.status = 'voting';
    await dispute.save();

    return success(res, dispute.toObject());
  } catch (err) {
    return error(res, err.message);
  }
}

export async function execute(req, res) {
  try {
    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) return error(res, 'Dispute not found', 404);
    if (dispute.collegeId.toString() !== req.user.collegeId.toString()) return error(res, 'Forbidden', 403);

    const college = await College.findById(req.user.collegeId).lean();
    const { cc } = req.app.locals.services;

    try {
      await cc.executeProposal(college.governanceId, dispute.governanceProposalId);
    } catch (execErr) {
      console.error('On-chain proposal execution failed (non-fatal):', execErr.message);
    }

    dispute.status = 'resolved';
    dispute.resolution = req.body.resolution || 'Resolved by admin';
    dispute.resolvedAt = new Date();
    await dispute.save();

    return success(res, dispute.toObject());
  } catch (err) {
    return error(res, err.message);
  }
}
