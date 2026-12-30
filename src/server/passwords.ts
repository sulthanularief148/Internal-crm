import 'server-only';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

// Stored as "<salt hex>:<hash hex>", the same format as scripts/hash-password.mjs.
const LENGTH = 64;

function derive(password: string, salt: string, length: number): Promise<Buffer> {
  return new Promise((done, fail) => scrypt(password, salt, length, (err, key) => (err ? fail(err) : done(key))));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${(await derive(password, salt, LENGTH)).toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string | null | undefined): Promise<boolean> {
  const [salt, hex] = (stored ?? '').split(':');
  if (!salt || !hex) return false;
  const want = Buffer.from(hex, 'hex');
  if (want.length !== LENGTH) return false;
  return timingSafeEqual(await derive(password, salt, LENGTH), want);
}

export function sha256(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

/** Compares secrets without giving away how much of them matched. */
export function sameSecret(a: string, b: string): boolean {
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
}

/** A long random secret, safe in links and headers. */
export function newSecret(prefix = ''): string {
  return prefix + randomBytes(32).toString('base64url');
}
