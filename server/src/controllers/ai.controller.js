import { Application } from '../models/Application.js';
import { Drive } from '../models/Drive.js';
import { AiShortlist } from '../models/AiShortlist.js';
import { success, error } from '../utils/response.js';

export async function filterCandidates(req, res) {
  const { driveId } = req.params;
  const { ai } = req.app.locals.services;

  try {
    if (!ai.enabled) return error(res, 'AI service not configured. Set GEMINI_API_KEY.', 503);

    const drive = await Drive.findById(driveId);
    if (!drive) return error(res, 'Drive not found', 404);

    if (req.user.role === 'company' && drive.companyId.toString() !== req.user._id.toString()) {
      return error(res, 'Access denied', 403);
    }
    if (['tpo', 'admin'].includes(req.user.role) && drive.collegeId.toString() !== req.user.collegeId.toString()) {
      return error(res, 'Access denied', 403);
    }

    const applications = await Application.find({ driveId, status: { $nin: ['ineligible', 'rejected'] } })
      .populate('studentId', 'name email profile');

    if (applications.length === 0) return error(res, 'No eligible applicants to filter', 400);

    const ranked = await ai.rankCandidates(drive, applications);

    for (const candidate of ranked) {
      await Application.findOneAndUpdate(
        { driveId, studentId: candidate.studentId },
        { aiScore: candidate.score, aiReasoning: candidate.reasoning }
      );
    }

    const created = await AiShortlist.create({
      driveId,
      generatedBy: req.user._id,
      generatedByRole: req.user.role,
      candidates: ranked,
    });

    const shortlist = await AiShortlist.findById(created._id)
      .populate('candidates.studentId', 'name email');

    return success(res, { shortlist });
  } catch (err) {
    console.error('AI filter error:', err);
    return error(res, 'AI filtering failed: ' + err.message, 500);
  }
}

export async function listShortlists(req, res) {
  try {
    const filter = {};
    if (req.user.role === 'company') {
      const drives = await Drive.find({ companyId: req.user._id }).select('_id');
      filter.driveId = { $in: drives.map(d => d._id) };
    } else {
      const drives = await Drive.find({ collegeId: req.user.collegeId }).select('_id');
      filter.driveId = { $in: drives.map(d => d._id) };
    }

    const shortlists = await AiShortlist.find(filter)
      .populate('driveId', 'title')
      .populate('generatedBy', 'name')
      .populate('candidates.studentId', 'name email')
      .sort({ createdAt: -1 });

    return success(res, { shortlists });
  } catch (err) {
    return error(res, 'Failed to fetch shortlists', 500);
  }
}

export async function getShortlist(req, res) {
  try {
    const shortlist = await AiShortlist.findById(req.params.id)
      .populate('driveId', 'title skillsRequired')
      .populate('generatedBy', 'name')
      .populate('candidates.studentId', 'name email profile');

    if (!shortlist) return error(res, 'Shortlist not found', 404);
    return success(res, { shortlist });
  } catch (err) {
    return error(res, 'Failed to fetch shortlist', 500);
  }
}
