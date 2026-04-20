import { User } from '../models/User.js';
import { Drive } from '../models/Drive.js';
import { withIntegrity } from '../middleware/integrity.js';
import { success, error, paginated } from '../utils/response.js';

// Fields hashed for integrity
const profileFields = (u) => ({
  _id: u._id?.toString(),
  email: u.email,
  name: u.name,
  role: u.role,
  profile: u.profile,
});

// Compute average CGPA from yearWiseCgpa sub-fields
function avgCgpa(ywc) {
  if (!ywc) return 0;
  const vals = [ywc.firstYear, ywc.secondYear, ywc.thirdYear, ywc.finalFirstSem].filter(v => v != null && v > 0);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
}

export async function list(req, res) {
  try {
    const { search, branch, year, minCgpa, page = 1, limit = 20 } = req.query;
    const filter = { role: 'student', collegeId: req.user.collegeId };

    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
    if (branch) filter['profile.branch'] = branch;
    if (year) filter['profile.year'] = Number(year);
    // NOTE: minCgpa is applied as a post-fetch filter below since
    // the schema stores yearWiseCgpa sub-fields, not a single cgpa value.

    if (minCgpa) {
      // Fetch all matching students (without pagination) to filter by computed avg CGPA
      const allStudents = await User.find(filter)
        .select('-passwordHash -integrityChain')
        .lean();

      const threshold = Number(minCgpa);
      const filtered = allStudents.filter(s => avgCgpa(s.profile?.yearWiseCgpa) >= threshold);
      const total = filtered.length;
      const start = (Number(page) - 1) * Number(limit);
      const paged = filtered.slice(start, start + Number(limit));
      return paginated(res, paged, total, Number(page), Number(limit));
    }

    const total = await User.countDocuments(filter);
    const students = await User.find(filter)
      .select('-passwordHash -integrityChain')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    return paginated(res, students, total, Number(page), Number(limit));
  } catch (err) {
    return error(res, err.message);
  }
}

export async function getById(req, res) {
  try {
    const student = await User.findOne({
      _id: req.params.id,
      collegeId: req.user.collegeId,
    }).select('-passwordHash -integrityChain').lean();
    if (!student) return error(res, 'Student not found', 404);
    return success(res, student);
  } catch (err) {
    return error(res, err.message);
  }
}

export const updateProfile = [
  withIntegrity('user', profileFields, User),
  async (req, res) => {
    try {
      const updates = {};

      // Top-level fields
      if (req.body.name !== undefined) updates.name = req.body.name;

      // Merge profile sub-fields with dot notation so existing fields aren't wiped out
      if (req.body.profile && typeof req.body.profile === 'object') {
        const allowedProfileKeys = [
          'prnNumber', 'branch', 'year', 'yearWiseCgpa', 'backlogs',
          'phone', 'skills', 'achievements', 'collegeName', 'collegeAddress',
          'tenthPercentage', 'twelfthPercentage',
          'linkedIn', 'github', 'projects',
        ];
        for (const key of allowedProfileKeys) {
          if (req.body.profile[key] !== undefined) {
            if (key === 'yearWiseCgpa' && typeof req.body.profile[key] === 'object') {
              // Merge yearWiseCgpa sub-fields individually
              for (const [sub, val] of Object.entries(req.body.profile[key])) {
                updates[`profile.yearWiseCgpa.${sub}`] = val;
              }
            } else {
              updates[`profile.${key}`] = req.body.profile[key];
            }
          }
        }
      }

      const user = await User.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true })
        .select('-passwordHash -integrityChain').lean();
      if (!user) return error(res, 'User not found', 404);
      return success(res, user);
    } catch (err) {
      return error(res, err.message);
    }
  },
];

export async function uploadResume(req, res) {
  if (!req.file) return error(res, 'No file uploaded', 400);
  const allowed = ['application/pdf', 'image/png', 'image/jpeg'];
  if (!allowed.includes(req.file.mimetype)) return error(res, 'Only PDF, PNG, JPG allowed', 400);

  try {
    const { ipfs } = req.app.locals.services;
    let cid = null;
    let fileHash = null;

    try {
      const result = await ipfs.uploadResume(req.file.buffer, req.file.mimetype, req.file.originalname);
      cid = result.cid;
      fileHash = result.fileHash;
    } catch (ipfsErr) {
      // IPFS/ChainCraft unavailable — compute local hash as fallback
      const crypto = await import('crypto');
      fileHash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');
      console.error('IPFS upload failed, using local hash:', ipfsErr.message);
    }

    const update = { 'profile.resumeHash': fileHash };
    if (cid) update['profile.resumeCID'] = cid;
    await User.findByIdAndUpdate(req.params.id, update);

    return success(res, { cid, fileHash, ipfsAvailable: !!cid });
  } catch (err) {
    return error(res, err.message);
  }
}

export async function getIntegrity(req, res) {
  try {
    const user = await User.findById(req.params.id).select('integrityChain integrityHash').lean();
    if (!user) return error(res, 'User not found', 404);
    const chain = [...(user.integrityChain || [])].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return success(res, { integrityHash: user.integrityHash, chain });
  } catch (err) {
    return error(res, err.message);
  }
}

export async function skillGapAnalysis(req, res) {
  try {
    const { ai } = req.app.locals.services;
    if (!ai.enabled) return error(res, 'AI service not configured. Set GEMINI_API_KEY.', 503);

    const student = await User.findById(req.params.id).lean();
    if (!student) return error(res, 'Student not found', 404);

    const p = student.profile || {};
    const cgpaValues = Object.values(p.yearWiseCgpa || {}).filter(v => v > 0);
    const avgCgpa = cgpaValues.length ? (cgpaValues.reduce((a, b) => a + b, 0) / cgpaValues.length).toFixed(2) : 0;

    const activeDrives = await Drive.find({
      collegeId: student.collegeId,
      status: { $in: ['open', 'in-progress'] },
    }).select('title skillsRequired eligibility').lean();

    const result = await ai.analyzeSkillGap(
      { ...p, avgCgpa, name: student.name },
      activeDrives
    );

    return success(res, result);
  } catch (err) {
    return error(res, `Skill gap analysis failed: ${err.message}`, 500);
  }
}

export async function resumeScore(req, res) {
  try {
    const { ai } = req.app.locals.services;
    if (!ai.enabled) return error(res, 'AI service not configured. Set GEMINI_API_KEY.', 503);

    const student = await User.findById(req.params.id).lean();
    if (!student) return error(res, 'Student not found', 404);

    const p = student.profile || {};
    const cgpaValues = Object.values(p.yearWiseCgpa || {}).filter(v => v > 0);
    const avgCgpa = cgpaValues.length ? (cgpaValues.reduce((a, b) => a + b, 0) / cgpaValues.length).toFixed(2) : 0;

    const result = await ai.scoreResume({
      ...p,
      avgCgpa,
      name: student.name,
    });

    return success(res, result);
  } catch (err) {
    return error(res, `Resume scoring failed: ${err.message}`, 500);
  }
}
