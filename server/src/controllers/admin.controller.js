import crypto from 'crypto';
import { College } from '../models/College.js';
import { User } from '../models/User.js';
import { config } from '../config/env.js';
import { success, error } from '../utils/response.js';

const ALGO = 'aes-256-gcm';
const KEY = Buffer.from(config.ENCRYPTION_KEY, 'hex');

function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, KEY, iv);
  let enc = cipher.update(text, 'utf8', 'hex');
  enc += cipher.final('hex');
  const tag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${tag}:${enc}`;
}

function decrypt(encrypted) {
  try {
    const [ivHex, tagHex, enc] = encrypted.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const tag = Buffer.from(tagHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGO, KEY, iv);
    decipher.setAuthTag(tag);
    let dec = decipher.update(enc, 'hex', 'utf8');
    dec += decipher.final('utf8');
    return dec;
  } catch {
    return null;
  }
}

export async function getCollege(req, res) {
  const college = await College.findById(req.user.collegeId).lean();
  if (!college) return error(res, 'College not found', 404);
  // Never expose the encrypted API key
  const { chaincraftApiKey: _, ...safe } = college;
  return success(res, { college: safe });
}

export async function updateCollege(req, res) {
  const { name, code, chaincraftApiKey, chaincraftBaseUrl } = req.body;
  const update = {};
  if (name) update.name = name;
  if (code) update.code = code.toUpperCase();
  if (chaincraftBaseUrl) update.chaincraftBaseUrl = chaincraftBaseUrl;
  if (chaincraftApiKey) update.chaincraftApiKey = encrypt(chaincraftApiKey);

  const college = await College.findByIdAndUpdate(req.user.collegeId, update, { new: true }).lean();
  if (!college) return error(res, 'College not found', 404);
  const { chaincraftApiKey: _, ...safe } = college;
  return success(res, { college: safe });
}

export async function setupNFT(req, res) {
  const { cc } = req.app.locals.services;
  const college = await College.findById(req.user.collegeId);
  if (!college) return error(res, 'College not found', 404);

  try {
    const ownerAddress = req.user.walletAddress;
    if (!ownerAddress) {
      return error(res, 'Admin wallet not found. Go to User Management and create a wallet for yourself first, or re-register when ChainCraft is online.', 400);
    }
    // Auto-fund from faucet; ignore errors (rate-limited or already funded)
    await cc.fundWallet(ownerAddress).catch(() => cc.faucetDrip(ownerAddress).catch(() => {}));
    const result = await cc.createNFTCollection(
      `${college.code} Placement Credentials`, `${college.code}CRED`, ownerAddress
    );
    college.nftCollectionId = result.data?.collection_id ?? result.collection_id;
    college.nftContractAddress = result.data?.contract_address ?? result.contract_address;
    await college.save();
    return success(res, { collectionId: college.nftCollectionId, contractAddress: college.nftContractAddress });
  } catch (err) {
    const msg = err.message?.includes('ECONNREFUSED') || err.message?.includes('ENOTFOUND') || err.message?.includes('timeout')
      ? 'ChainCraft service is unreachable. Check System Health and verify CHAINCRAFT_BASE_URL in .env.'
      : `NFT setup failed: ${err.message}`;
    return error(res, msg, 502);
  }
}

export async function setupGovernance(req, res) {
  const { cc } = req.app.locals.services;
  const college = await College.findById(req.user.collegeId);
  if (!college) return error(res, 'College not found', 404);

  try {
    const deployerAddress = req.user.walletAddress;
    if (!deployerAddress) {
      return error(res, 'Admin wallet not found. Go to User Management and create a wallet for yourself first, or re-register when ChainCraft is online.', 400);
    }
    // Auto-fund from faucet; ignore errors (rate-limited or already funded)
    await cc.fundWallet(deployerAddress).catch(() => cc.faucetDrip(deployerAddress).catch(() => {}));
    const result = await cc.createGovernance(`${college.code} Disputes`, 3, deployerAddress);
    college.governanceId = result.data?.governance_id ?? result.governance_id;
    await college.save();
    return success(res, { governanceId: college.governanceId });
  } catch (err) {
    const msg = err.message?.includes('ECONNREFUSED') || err.message?.includes('ENOTFOUND') || err.message?.includes('timeout')
      ? 'ChainCraft service is unreachable. Check System Health and verify CHAINCRAFT_BASE_URL in .env.'
      : `Governance setup failed: ${err.message}`;
    return error(res, msg, 502);
  }
}

export async function listUsers(req, res) {
  const { limit = 200 } = req.query;
  const users = await User.find({ collegeId: req.user.collegeId })
    .select('-passwordHash')
    .limit(Number(limit))
    .lean();
  return success(res, users);
}

export async function createWallet(req, res) {
  try {
    // Allow admin to create wallet for themselves or any user in their college
    const targetId = req.params.id === 'me' ? req.user._id : req.params.id;
    const user = await User.findOne({ _id: targetId, collegeId: req.user.collegeId });
    if (!user) return error(res, 'User not found', 404);
    if (user.walletAddress) return error(res, 'User already has a wallet', 400);

    const { cc } = req.app.locals.services;
    const wallet = await cc.createWallet();
    user.walletAddress = wallet.address;
    await user.save();

    return success(res, { walletAddress: wallet.address, mnemonic: wallet.mnemonic });
  } catch (err) {
    const msg = err.message?.includes('ECONNREFUSED') || err.message?.includes('ENOTFOUND') || err.message?.includes('timeout')
      ? 'ChainCraft service is unreachable. Wallet creation requires a running ChainCraft server. Check System Health.'
      : `Wallet creation failed: ${err.message}`;
    return error(res, msg, 502);
  }
}

export async function toggleUser(req, res) {
  try {
    const user = await User.findOne({ _id: req.params.id, collegeId: req.user.collegeId }).lean();
    if (!user) return error(res, 'User not found', 404);

    const newStatus = user.isActive === false ? true : false;
    const updated = await User.findByIdAndUpdate(
      user._id,
      { $set: { isActive: newStatus } },
      { new: true }
    ).select('-passwordHash').lean();

    return success(res, updated);
  } catch (err) {
    return error(res, err.message);
  }
}
