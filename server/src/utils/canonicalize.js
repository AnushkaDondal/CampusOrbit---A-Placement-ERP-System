/**
 * Deterministically serialize an object for hashing.
 * Keys are sorted recursively; undefined values are stripped.
 * Same input ALWAYS produces same string — critical for integrity hashing.
 */
export function canonicalize(obj) {
  if (obj === null || typeof obj !== 'object') return JSON.stringify(obj);
  if (obj instanceof Date) return JSON.stringify(obj.toISOString());
  if (Array.isArray(obj)) return '[' + obj.map(canonicalize).join(',') + ']';

  const sorted = Object.keys(obj)
    .filter(k => obj[k] !== undefined)
    .sort()
    .reduce((acc, k) => {
      acc[k] = obj[k];
      return acc;
    }, {});

  return '{' + Object.entries(sorted)
    .map(([k, v]) => JSON.stringify(k) + ':' + canonicalize(v))
    .join(',') + '}';
}
