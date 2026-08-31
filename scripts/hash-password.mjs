#!/usr/bin/env node
// Generate an ADMIN_PASSWORD_HASH value for .env
//   node scripts/hash-password.mjs 'your-password'
import crypto from 'crypto';

const password = process.argv[2];
if (!password) {
  console.error("Usage: node scripts/hash-password.mjs 'your-password'");
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.scryptSync(password, salt, 64).toString('hex');
console.log(`ADMIN_PASSWORD_HASH=${salt}:${hash}`);
