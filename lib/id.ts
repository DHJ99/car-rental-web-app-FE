// Small, fast ID generator suitable for client and server
// Produces 24-char hex string, optionally prefixed
export function generateId(prefix: string = ''): string {
  const length = 12; // 12 bytes -> 24 hex chars
  const bytes = typeof crypto !== 'undefined' && 'getRandomValues' in crypto
    ? crypto.getRandomValues(new Uint8Array(length))
    : new Uint8Array(length).map(() => Math.floor(Math.random() * 256));
  let id = '';
  for (let i = 0; i < bytes.length; i++) {
    id += (bytes[i] + 256).toString(16).slice(1);
  }
  return prefix ? `${prefix}-${id}` : id;
}


