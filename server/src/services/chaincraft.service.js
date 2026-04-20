import { createChainCraftClient } from '../config/chaincraft.js';
import { canonicalize } from '../utils/canonicalize.js';

export class ChainCraftService {
  constructor(apiKey, baseUrl) {
    this.client = createChainCraftClient(apiKey, baseUrl);
  }

  // ─── Internal helper ──────────────────────────────────────────────────────
  async #call(method, path, data) {
    try {
      const response = method === 'get'
        ? await this.client.get(path, { params: data })
        : await this.client[method](path, data);
      return response.data;
    } catch (err) {
      const status = err.response?.status || 500;
      const detail = err.response?.data || err.message;
      throw new Error(`ChainCraft ${path} failed (${status}): ${JSON.stringify(detail)}`);
    }
  }

  // ─── Hashing & Signing ─────────────────────────────────────────────────────
  async hashData(data, algorithm = 'sha256') {
    return this.#call('post', '/crypto/hash', { data, algorithm });
  }

  async hashFile(fileBuffer, mimetype = 'application/octet-stream', filename = 'file') {
    try {
      const form = new FormData();
      form.append('file', new Blob([fileBuffer], { type: mimetype }), filename);
      const { data } = await this.client.post('/crypto/hash/file', form, {
        headers: { 'Content-Type': undefined },
      });
      return data;
    } catch (err) {
      const status = err.response?.status || 500;
      const detail = err.response?.data || err.message;
      throw new Error(`ChainCraft /crypto/hash/file failed (${status}): ${JSON.stringify(detail)}`);
    }
  }

  async sign(privateKeyAddress, message) {
    return this.#call('post', '/crypto/sign', { address: privateKeyAddress, message });
  }

  async verifySignature(message, signature, address) {
    return this.#call('post', '/crypto/verify-signature', { message, signature, address });
  }

  // ─── Merkle ────────────────────────────────────────────────────────────────
  async createMerkleTree(leaves) {
    return this.#call('post', '/crypto/merkle/create', { leaves });
  }

  async verifyMerkleProof(root, leaf, proof) {
    return this.#call('post', '/crypto/merkle/verify', { root, leaf, proof });
  }

  // ─── Wallets ───────────────────────────────────────────────────────────────
  async createWallet() {
    return this.#call('post', '/wallets/create', {});
  }

  async fundWallet(address) {
    return this.#call('post', `/wallets/${address}/fund`, {});
  }

  async faucetDrip(address) {
    return this.#call('post', '/faucet/drip', { address });
  }

  async signWithWallet(address, message) {
    return this.#call('post', `/wallets/${address}/sign`, { message });
  }

  // ─── Anchoring ─────────────────────────────────────────────────────────────
  async anchorTimestamp(hash, senderAddress, metadata) {
    return this.#call('post', '/oracle/timestamp', { document_hash: hash, sender_address: senderAddress, metadata });
  }

  async getTransaction(txHash) {
    return this.#call('get', `/chain/tx/${txHash}`, {});
  }

  async getTransactionReceipt(txHash) {
    return this.#call('get', `/chain/tx/${txHash}/receipt`, {});
  }

  // ─── IPFS Storage ──────────────────────────────────────────────────────────
  async uploadJSON(jsonData) {
    return this.#call('post', '/storage/upload/json', { data: jsonData });
  }

  async uploadFile(fileBuffer, mimetype = 'application/octet-stream', filename = 'file') {
    try {
      const form = new FormData();
      form.append('file', new Blob([fileBuffer], { type: mimetype }), filename);
      const { data } = await this.client.post('/storage/upload/file', form, {
        headers: { 'Content-Type': undefined },
      });
      return data;
    } catch (err) {
      const status = err.response?.status || 500;
      const detail = err.response?.data || err.message;
      throw new Error(`ChainCraft /storage/upload/file failed (${status}): ${JSON.stringify(detail)}`);
    }
  }

  async fetchContent(cid) {
    return this.#call('get', `/storage/fetch/${cid}`, {});
  }

  async verifyContent(cid, expectedHash) {
    return this.#call('post', '/storage/verify', { cid, expectedHash });
  }

  // ─── NFT Credentials ───────────────────────────────────────────────────────
  async createNFTCollection(name, symbol, ownerAddress, collectionType = 'ERC721') {
    return this.#call('post', '/tokens/nft/collections/create', {
      name, symbol, owner_address: ownerAddress, collection_type: collectionType,
    });
  }

  async mintNFT(collectionId, toAddress, metadata) {
    return this.#call('post', '/tokens/nft/mint', { collection_id: collectionId, to: toAddress, metadata });
  }

  async mintBatchNFT(collectionId, items) {
    return this.#call('post', '/tokens/nft/mint-batch', { collection_id: collectionId, items });
  }

  async getNFT(collectionId, tokenId) {
    return this.#call('get', `/tokens/nft/${collectionId}/${tokenId}`, {});
  }

  async revokeNFT(collectionId, tokenId) {
    return this.#call('post', `/tokens/nft/${collectionId}/${tokenId}/revoke`, {});
  }

  // ─── Verification ──────────────────────────────────────────────────────────
  async verifyDocument(hash, txHash) {
    return this.#call('post', '/verify/document', { hash, txHash });
  }

  async chainProof(recordHash, anchorTx) {
    return this.#call('post', '/verify/chain-proof', { hash: recordHash, tx_hash: anchorTx });
  }

  async verifyMerkle(root, leaf, proof) {
    return this.#call('post', '/verify/merkle', { root, leaf, proof });
  }

  async verifySignatureProof(msg, sig, addr) {
    return this.#call('post', '/verify/signature', { message: msg, signature: sig, address: addr });
  }

  async verifyToken(contractAddress, tokenId) {
    return this.#call('post', '/verify/token', { contract_address: contractAddress, token_id: tokenId });
  }

  async verifyOwnership(addr, contract, tokenId) {
    return this.#call('post', '/verify/ownership', { address: addr, contract_address: contract, token_id: tokenId });
  }

  async getQRCode(contractAddress, tokenId) {
    return this.#call('get', `/verify/qr/${contractAddress}/${tokenId}`, {});
  }

  // ─── Governance / Disputes ─────────────────────────────────────────────────
  async createGovernance(name, quorum, deployerAddress, governanceType = 'simple') {
    return this.#call('post', '/governance/create', {
      name, quorum, deployer_address: deployerAddress, governance_type: governanceType,
    });
  }

  async propose(govId, title, description) {
    return this.#call('post', `/governance/${govId}/propose`, { title, description });
  }

  async vote(govId, proposalId, voteValue, reason) {
    return this.#call('post', `/governance/${govId}/vote`, { proposal_id: proposalId, vote: voteValue, reason });
  }

  async getProposals(govId) {
    return this.#call('get', `/governance/${govId}/proposals`, {});
  }

  async getProposal(govId, proposalId) {
    return this.#call('get', `/governance/${govId}/proposals/${proposalId}`, {});
  }

  async executeProposal(govId, proposalId) {
    return this.#call('post', `/governance/${govId}/execute/${proposalId}`, {});
  }

  // ─── Health ────────────────────────────────────────────────────────────────
  async healthCheck() {
    return this.#call('get', '/health/', {});
  }

  // ─── Convenience composite ─────────────────────────────────────────────────
  async hashAndSign(data, walletAddress) {
    const canonical = typeof data === 'string' ? data : canonicalize(data);
    const { hash } = await this.hashData(canonical);
    const { signature } = await this.signWithWallet(walletAddress, canonical);
    return { canonical, hash, signature };
  }
}
