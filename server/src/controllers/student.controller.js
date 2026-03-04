import { User } from '../models/User.js';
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
    if (minCgpa) filter['profile.cgpa'] = { $gte: Number(minCgpa) };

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
      const allowed = ['name', 'profile'];
      const updates = {};
      allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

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
    const { cid, fileHash } = await ipfs.uploadResume(req.file.buffer);
    await User.findByIdAndUpdate(req.params.id, {
      'profile.resumeCID': cid,
      'profile.resumeHash': fileHash,
    });
    return success(res, { cid, fileHash });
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
