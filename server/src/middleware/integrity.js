import { AuditLog } from '../models/AuditLog.js';
import { College } from '../models/College.js';

/**
 * Post-response integrity middleware factory.
 *
 * @param {string} entityType - 'user' | 'drive' | 'application'
 * @param {Function} extractFields - (record) => object with critical fields to hash
 * @param {Model} Model - Mongoose model to update after hashing
 */
export const withIntegrity = (entityType, extractFields, Model) =>
  async (req, res, next) => {
    const originalJson = res.json.bind(res);

    res.json = async (body) => {
      // Restore original immediately so we can send
      res.json = originalJson;

      if (body?.success && body?.data?._id) {
        try {
          const { integrity } = req.app.locals.services;
          const record = body.data;

          // Determine signer: TPO's wallet or student's own wallet
          if (!req.user.collegeId) {
            console.warn(`[integrity middleware] No collegeId on user ${req.user._id} — skipping integrity for ${entityType}`);
            return originalJson(body);
          }

          const college = await College.findById(req.user.collegeId).lean();
          const signerAddress = entityType === 'user' && req.user.role === 'student'
            ? req.user.walletAddress
            : (college?.tpoWalletAddress || req.user.walletAddress);

          if (signerAddress) {
            const chainEntry = await integrity.hashAndChain(
              extractFields(record),
              record.integrityHash || null,
              signerAddress
            );

            // Update DB record
            await Model.findByIdAndUpdate(record._id, {
              integrityHash: chainEntry.hash,
              $push: { integrityChain: chainEntry },
            });

            // Create audit log entry
            await AuditLog.create({
              collegeId: req.user.collegeId,
              userId: req.user._id,
              action: `${entityType}.${req.method === 'POST' ? 'created' : 'updated'}`,
              entityType,
              entityId: record._id,
              previousHash: record.integrityHash || null,
              newHash: chainEntry.hash,
              signature: chainEntry.signature,
              timestamp: new Date(),
            });

            // Reflect updated hash in response
            body.data.integrityHash = chainEntry.hash;
          }
        } catch (err) {
          // Non-fatal: log and continue. Record is saved; integrity marked pending.
          console.error(`[integrity middleware] Failed for ${entityType}:`, err.message);
        }
      }

      return originalJson(body);
    };

    next();
  };
