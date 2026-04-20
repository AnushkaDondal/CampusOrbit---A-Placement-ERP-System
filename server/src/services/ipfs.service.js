export class IPFSService {
  constructor(chaincraftService) {
    this.cc = chaincraftService;
  }

  /**
   * Hash a file buffer then upload to IPFS via ChainCraft.
   * @returns {{ cid: string, fileHash: string }}
   */
  async uploadResume(fileBuffer, mimetype, filename) {
    const { hash: fileHash } = await this.cc.hashFile(fileBuffer, mimetype, filename);
    const { cid } = await this.cc.uploadFile(fileBuffer, mimetype, filename);
    return { cid, fileHash };
  }

  /**
   * Upload audit log entries with metadata to IPFS.
   */
  async uploadAuditLog(entries, metadata) {
    return this.cc.uploadJSON({ entries, ...metadata });
  }

  /**
   * Fetch content from IPFS and verify it hasn't been corrupted.
   */
  async fetchAndVerify(cid, expectedHash) {
    const content = await this.cc.fetchContent(cid);
    const verified = await this.cc.verifyContent(cid, expectedHash);
    return { content, verified };
  }
}
