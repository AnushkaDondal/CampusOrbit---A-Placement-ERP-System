import { Application } from '../models/Application.js';
import { Drive } from '../models/Drive.js';
import { User } from '../models/User.js';
import { College } from '../models/College.js';
import { success, error } from '../utils/response.js';

export async function mint(req, res) {
  try {
    const app = await Application.findById(req.params.applicationId)
      .populate('studentId', 'name walletAddress')
      .populate({ path: 'driveId', populate: { path: 'companyId', select: 'name companyProfile' } })
      .lean();

    if (!app) return error(res, 'Application not found', 404);
    if (app.collegeId.toString() !== req.user.collegeId.toString()) return error(res, 'Forbidden', 403);
    if (app.status !== 'selected') return error(res, 'Student must be selected first', 400);

    const college = await College.findById(app.collegeId).lean();
    if (!college?.nftCollectionId) return error(res, 'NFT collection not configured. Set it up in Admin → College Settings first.', 400);

    if (!app.studentId?.walletAddress) return error(res, 'Student wallet not found. The student needs to re-register or have their wallet created via Admin panel.', 400);

    const { cc } = req.app.locals.services;
    const companyName = app.driveId?.companyId?.name || app.driveId?.company?.name || 'Unknown';
    const metadata = {
      studentName: app.studentId.name,
      company: companyName,
      role: app.offer.role,
      package: app.offer.package,
      date: new Date().toISOString(),
      college: college.name,
      driveAnchorTx: app.driveId.anchor?.anchorTx,
      merkleRoot: app.driveId.anchor?.merkleRoot,
      applicationHash: app.integrityHash,
    };

    const metaUpload = await cc.uploadJSON(metadata);
    const nftResult = await cc.mintNFT(college.nftCollectionId, app.studentId.walletAddress, { ...metadata, metadataCID: metaUpload.cid });
    const tokenId = nftResult.token_id;

    await Application.findByIdAndUpdate(app._id, { 'offer.nftTokenId': tokenId });

    return success(res, {
      tokenId,
      contractAddress: college.nftContractAddress,
      qrUrl: `/api/credentials/qr/${tokenId}`,
    });
  } catch (err) {
    const msg = err.message?.includes('ECONNREFUSED') || err.message?.includes('ENOTFOUND') || err.message?.includes('timeout')
      ? 'ChainCraft service is unreachable. NFT minting requires a running ChainCraft server. Check Admin → System Health.'
      : `NFT minting failed: ${err.message}`;
    return error(res, msg, 502);
  }
}

export async function mintBatch(req, res) {
  try {
    const drive = await Drive.findById(req.params.driveId).populate('companyId', 'name companyProfile').lean();
    if (!drive) return error(res, 'Drive not found', 404);
    if (drive.collegeId.toString() !== req.user.collegeId.toString()) return error(res, 'Forbidden', 403);

    const apps = await Application.find({ driveId: req.params.driveId, status: 'selected' })
      .populate('studentId', 'name walletAddress')
      .lean();

    if (!apps.length) return error(res, 'No selected students found for this drive', 404);

    const college = await College.findById(req.user.collegeId).lean();
    if (!college?.nftCollectionId) return error(res, 'NFT collection not configured. Set it up in Admin → College Settings first.', 400);

    const { cc } = req.app.locals.services;
    const companyName = drive.companyId?.name || drive.company?.name || 'Unknown';

    const items = apps.map(app => ({
      to: app.studentId.walletAddress,
      metadata: {
        studentName: app.studentId.name,
        company: companyName,
        role: app.offer?.role,
        package: app.offer?.package,
        date: new Date().toISOString(),
        applicationHash: app.integrityHash,
      },
    }));

    const result = await cc.mintBatchNFT(college.nftCollectionId, items);

    // Update each application with token ID
    await Promise.all(apps.map((app, i) =>
      Application.findByIdAndUpdate(app._id, { 'offer.nftTokenId': result.token_ids?.[i] })
    ));

    return success(res, { minted: apps.length, tokenIds: result.token_ids });
  } catch (err) {
    const msg = err.message?.includes('ECONNREFUSED') || err.message?.includes('ENOTFOUND') || err.message?.includes('timeout')
      ? 'ChainCraft service is unreachable. NFT minting requires a running ChainCraft server. Check Admin → System Health.'
      : `Batch NFT minting failed: ${err.message}`;
    return error(res, msg, 502);
  }
}

export async function getQR(req, res) {
  try {
    // Resolve college from the application that owns this token
    const app = await Application.findOne({ 'offer.nftTokenId': req.params.tokenId }).lean();
    if (!app) return error(res, 'Token not found', 404);
    const college = await College.findById(app.collegeId).lean();
    if (!college?.nftContractAddress) return error(res, 'Contract address not configured', 400);
    const { cc } = req.app.locals.services;
    const qr = await cc.getQRCode(college.nftContractAddress, req.params.tokenId);
    res.setHeader('Content-Type', 'image/png');
    res.send(Buffer.from(qr, 'base64'));
  } catch (err) {
    return error(res, err.message);
  }
}

export async function verify(req, res) {
  try {
    const { tokenId, contractAddress } = req.body;
    const { cc } = req.app.locals.services;
    const [tokenResult, nftMeta] = await Promise.all([
      cc.verifyToken(contractAddress, tokenId),
      cc.getNFT(undefined, tokenId).catch(() => null),
    ]);
    return success(res, { valid: tokenResult.valid, metadata: nftMeta?.metadata });
  } catch (err) {
    const msg = err.message?.includes('ECONNREFUSED') || err.message?.includes('ENOTFOUND') || err.message?.includes('timeout')
      ? 'ChainCraft service is unreachable. Credential verification requires a running ChainCraft server.'
      : `Verification failed: ${err.message}`;
    return error(res, msg, 502);
  }
}

export async function myCredentials(req, res) {
  try {
    const apps = await Application.find({
      studentId: req.user._id,
      'offer.nftTokenId': { $exists: true, $ne: null },
    }).populate('driveId', 'title company').lean();
    return success(res, apps);
  } catch (err) {
    return error(res, err.message);
  }
}
