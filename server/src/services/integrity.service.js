import { canonicalize } from '../utils/canonicalize.js';

export class IntegrityService {
  constructor(chaincraftService) {
    this.cc = chaincraftService;
  }

  /**
   * Hash + sign a record and build an integrityChain entry.
   * @param {object} record - Critical fields to hash
   * @param {string|null} previousHash - Previous hash in the chain
   * @param {string} signerAddress - Wallet address to sign with
   * @returns {object} integrityChain entry
   */
  async hashAndChain(record, previousHash, signerAddress) {
    const { canonical, hash, signature } = await this.cc.hashAndSign(record, signerAddress);
    return {
      hash,
      signature,
      previousHash: previousHash || null,
      action: previousHash ? 'updated' : 'created',
      timestamp: new Date(),
      signedBy: signerAddress,
    };
  }

  /**
   * Full drive anchoring pipeline:
   * collect hashes → Merkle tree → on-chain anchor → IPFS audit log
   */
  async anchorDrive(drive, applications, auditEntries, senderAddress) {
    const leaves = [
      drive.integrityHash,
      ...applications.map(a => a.integrityHash),
    ].filter(Boolean);

    if (leaves.length === 0) {
      throw new Error('No integrity hashes found — cannot build Merkle tree');
    }

    // Build Merkle tree
    const { root, tree } = await this.cc.createMerkleTree(leaves);

    // Upload Merkle tree to IPFS (non-blocking)
    let treeCID = null;
    try {
      const treeUpload = await this.cc.uploadJSON({
        tree,
        driveId: drive._id.toString(),
        leaves,
        createdAt: new Date().toISOString(),
      });
      treeCID = treeUpload.cid;
    } catch (err) {
      console.error('Merkle tree IPFS upload failed (non-fatal):', err.message);
    }

    // Anchor root on-chain (non-blocking — wallet may be unfunded)
    let anchorTx = null;
    try {
      const anchorResult = await this.cc.anchorTimestamp(root, senderAddress, {
        type: 'drive_anchor',
        driveId: drive._id.toString(),
        college: drive.collegeId.toString(),
        recordCount: leaves.length,
      });
      anchorTx = anchorResult.tx_hash;
    } catch (err) {
      console.error('On-chain anchor failed (non-fatal):', err.message);
    }

    // Upload audit log to IPFS (non-blocking)
    let auditCID = null;
    try {
      const auditUpload = await this.cc.uploadJSON({
        entries: auditEntries,
        driveId: drive._id.toString(),
        anchoredAt: new Date().toISOString(),
      });
      auditCID = auditUpload.cid;
    } catch (err) {
      console.error('Audit log IPFS upload failed (non-fatal):', err.message);
    }

    return { merkleRoot: root, treeCID, anchorTx, auditCID, anchoredAt: new Date() };
  }

  /**
   * 4-step record verification pipeline.
   * Step 1: Hash check (re-canonicalize + re-hash vs stored)
   * Step 2: Merkle check (if anchor exists)
   * Step 3: Chain check (on-chain tx vs stored Merkle root)
   * Step 4: Signature check (NOT implemented here — handled at API level)
   */
  async verifyRecord(currentData, storedHash, anchor, integrityChain = null) {
    const result = {
      hashValid: false,
      merkleValid: null,
      chainValid: null,
      signatureValid: null,
    };

    // If no stored hash, the record was never hashed (e.g. blockchain service was down at creation)
    if (!storedHash) {
      return { ...result, hashValid: null, status: 'NOT_HASHED' };
    }

    // Step 1: Re-hash
    const canonical = canonicalize(currentData);
    const { hash: currentHash } = await this.cc.hashData(canonical);
    result.hashValid = currentHash === storedHash;

    if (!result.hashValid) {
      return { ...result, status: 'TAMPERED' };
    }

    // Step 2 & 3: Merkle + chain (only if anchored)
    if (anchor) {
      try {
        const treeData = await this.cc.fetchContent(anchor.merkleTreeCID);
        const content = treeData.content || treeData;
        const leaves = content.leaves || [];
        // Verify hash is in anchored leaves and root matches
        if (leaves.includes(storedHash)) {
          const { root } = await this.cc.createMerkleTree(leaves);
          result.merkleValid = root === anchor.merkleRoot;
        } else {
          result.merkleValid = false;
        }
      } catch {
        result.merkleValid = false;
      }

      try {
        const tx = await this.cc.getTransaction(anchor.anchorTx);
        // Verify tx exists on-chain and input contains the Merkle root
        // Note: tx.status may be false (reverted) but data is still anchored on-chain
        const rootHex = anchor.merkleRoot.replace(/^0x/, '');
        result.chainValid = !!tx && tx.input_data?.includes(rootHex.slice(0, 16));
      } catch {
        result.chainValid = false;
      }
    }

    // Step 4: Signature check
    if (integrityChain && integrityChain.length > 0) {
      try {
        const lastEntry = integrityChain[integrityChain.length - 1];
        if (lastEntry.signature && lastEntry.signedBy) {
          const sigResult = await this.cc.verifySignatureProof(
            lastEntry.hash,
            lastEntry.signature,
            lastEntry.signedBy
          );
          result.signatureValid = sigResult.valid === true;
        } else {
          result.signatureValid = null; // No signature stored
        }
      } catch {
        result.signatureValid = false;
      }
    }

    // If no anchor, can only confirm hash — return HASH_ONLY status
    if (!anchor) {
      result.status = 'HASH_ONLY';
      return result;
    }

    const allValid = result.hashValid &&
      result.merkleValid !== false &&
      result.chainValid !== false;

    result.status = allValid ? 'VERIFIED' : 'TAMPERED';
    return result;
  }
}
