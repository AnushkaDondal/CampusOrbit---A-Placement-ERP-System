import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { College } from '../models/College.js';
import { config } from '../config/env.js';
import { success, error } from '../utils/response.js';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['student', 'tpo', 'admin', 'company']),
  collegeCode: z.string().min(1),
  companyId: z.string().optional(),
  companyName: z.string().optional(),
  companyAddress: z.string().optional(),
  phone: z.string().optional(),
  tpoId: z.string().optional(),
});

const generateTokens = (userId, role, collegeId) => {
  const payload = { id: userId, role, collegeId: collegeId?.toString() };
  const accessToken = jwt.sign(payload, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRY });
  const refreshToken = jwt.sign(payload, config.JWT_REFRESH_SECRET, { expiresIn: config.JWT_REFRESH_EXPIRY });
  return { accessToken, refreshToken };
};

export async function register(req, res) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return error(res, parsed.error.flatten().fieldErrors, 400);

  const { name, email, password, role, collegeCode, companyId, companyName, companyAddress, phone, tpoId } = parsed.data;
  const { cc } = req.app.locals.services;

  try {
    let college = await College.findOne({ code: collegeCode.toUpperCase() });

    // Auto-create college when an admin registers with an unknown code
    if (!college) {
      if (role === 'admin') {
        college = await College.create({ name: collegeCode, code: collegeCode.toUpperCase() });
      } else {
        return error(res, 'College not found for that code', 404);
      }
    }

    const existing = await User.findOne({ email });
    if (existing) return error(res, 'Email already registered', 409);

    const passwordHash = await bcrypt.hash(password, 12);

    // Create blockchain wallet via ChainCraft
    let walletAddress = null;
    let mnemonic = null;
    let walletCreated = false;
    try {
      const wallet = await cc.createWallet();
      walletAddress = wallet.address;
      mnemonic = wallet.mnemonic; // returned ONCE, never stored
      walletCreated = true;
    } catch (walletErr) {
      console.error('Wallet creation failed:', walletErr.message);
    }

    const userData = {
      name, email, passwordHash, role, walletAddress,
      collegeId: college._id,
    };

    // Role-specific profile data
    if (role === 'company') {
      userData.companyProfile = { companyId, companyName, companyAddress, phone };
    } else if (role === 'tpo') {
      userData.tpoProfile = { tpoId, collegeName: college.name, collegeAddress: '', phone };
    }

    const user = await User.create(userData);

    const tokens = generateTokens(user._id, user.role, user.collegeId);

    const responseUser = { _id: user._id, name, email, role, walletAddress, collegeId: user.collegeId, profile: user.profile, companyProfile: user.companyProfile, tpoProfile: user.tpoProfile };
    return success(res, { user: responseUser, tokens, walletAddress, mnemonic, walletCreated }, 201);
  } catch (err) {
    console.error('Register error:', err);
    return error(res, 'Registration failed', 500);
  }
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return error(res, 'Email and password required', 400);

  try {
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) return error(res, 'Invalid credentials', 401);

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return error(res, 'Invalid credentials', 401);

    const tokens = generateTokens(user._id, user.role, user.collegeId);
    const userData = { _id: user._id, name: user.name, email, role: user.role, walletAddress: user.walletAddress, collegeId: user.collegeId, profile: user.profile, companyProfile: user.companyProfile, tpoProfile: user.tpoProfile };

    return success(res, { user: userData, tokens });
  } catch (err) {
    return error(res, 'Login failed', 500);
  }
}

export async function refresh(req, res) {
  const { refreshToken } = req.body;
  if (!refreshToken) return error(res, 'Refresh token required', 400);

  try {
    const decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET);
    const tokens = generateTokens(decoded.id, decoded.role, decoded.collegeId);
    return success(res, { tokens });
  } catch {
    return error(res, 'Invalid refresh token', 401);
  }
}

export async function me(req, res) {
  return success(res, { user: req.user });
}
