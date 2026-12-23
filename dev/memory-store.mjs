// Stands in for Netlify Blobs, with the same rules for writing only if nobody else did.
export function memoryStore() {
  const m = new Map();
  let n = 0;
  return {
    async getWithMetadata(key) { const x = m.get(key); return x ? { data: JSON.parse(x.body), etag: x.etag, metadata: {} } : null; },
    async setJSON(key, value, { onlyIfNew, onlyIfMatch } = {}) {
      const x = m.get(key);
      if (onlyIfNew ? x : onlyIfMatch !== undefined && x?.etag !== onlyIfMatch) return { modified: false };
      const etag = `"${++n}"`;
      m.set(key, { body: JSON.stringify(value), etag });
      return { modified: true, etag };
    },
    async delete(key) { m.delete(key); },
  };
}
