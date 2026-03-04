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
  async anchorDrive(drive, applications, auditEntries) {
    const leaves = [
      drive.integrityHash,
      ...applications.map(a => a.integrityHash).filter(Boolean),
    ];

    // Build Merkle tree
    const { root, tree } = await this.cc.createMerkleTree(leaves);

    // Upload Merkle tree to IPFS
    const treeUpload = await this.cc.uploadJSON({
      tree,
      driveId: drive._id.toString(),
      leaves,
      createdAt: new Date().toISOString(),
    });
    const treeCID = treeUpload.cid;

    // Anchor root on-chain
    const anchorResult = await this.cc.anchorTimestamp(root, {
      type: 'drive_anchor',
      driveId: drive._id.toString(),
      college: drive.collegeId.toString(),
      recordCount: leaves.length,
    });
    const anchorTx = anchorResult.tx_hash;

    // Upload audit log to IPFS
    const auditUpload = await this.cc.uploadJSON({
      entries: auditEntries,
      driveId: drive._id.toString(),
      anchoredAt: new Date().toISOString(),
    });
    const auditCID = auditUpload.cid;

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
        const proof = treeData.proofs?.[storedHash];
        if (proof) {
          const merkleResult = await this.cc.verifyMerkleProof(anchor.merkleRoot, storedHash, proof);
          result.merkleValid = merkleResult.valid;
        } else {
          result.merkleValid = false;
        }
      } catch {
        result.merkleValid = false;
      }

      try {
        const tx = await this.cc.getTransaction(anchor.anchorTx);
        result.chainValid = tx.data?.hash === anchor.merkleRoot || tx.hash === anchor.merkleRoot;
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
