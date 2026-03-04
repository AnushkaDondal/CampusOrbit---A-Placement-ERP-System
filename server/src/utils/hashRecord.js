import { canonicalize } from './canonicalize.js';

/**
 * Canonicalize a record object then hash it via ChainCraft.
 * @param {object} record - The object to hash (only critical fields)
 * @param {ChainCraftService} chaincraftService
 * @returns {{ canonical: string, hash: string }}
 */
export async function hashRecord(record, chaincraftService) {
  const canonical = canonicalize(record);
  const result = await chaincraftService.hashData(canonical);
  return { canonical, hash: result.hash };
}
