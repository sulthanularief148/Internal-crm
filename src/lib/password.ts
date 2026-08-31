import crypto from 'crypto';

// Salted scrypt password hashing (Node built-in, no extra dependency).
// Stored format: "<saltHex>:<hashHex>"

const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hashHex] = stored.split(':');
  if (!salt || !hashHex) return false;
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH);
  const storedHash = Buffer.from(hashHex, 'hex');
  if (hash.length !== storedHash.length) return false;
  return crypto.timingSafeEqual(hash, storedHash);
}

// Legacy support: the original implementation stored raw SHA-256 hex digests
// with no salt. Detect that shape so existing seeded accounts don't get
// locked out; verifyPassword should be paired with rehashIfLegacy after a
// successful legacy login so accounts upgrade transparently over time.
export function isLegacyHash(stored: string): boolean {
  return typeof stored === 'string' && /^[a-f0-9]{64}$/i.test(stored);
}

export function verifyLegacyPassword(password: string, stored: string): boolean {
  const hash = crypto.createHash('sha256').update(password).digest('hex');
  return hash.length === stored.length && crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(stored));
}
