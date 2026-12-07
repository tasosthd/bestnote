'use strict';
const crypto = require('crypto');

const N = 32768; // scrypt cost (32 MB), ~80ms per hash
const scrypt = (pw, salt, n) => new Promise((res, rej) =>
  crypto.scrypt(pw, salt, 64, { N: n, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }, (e, k) => (e ? rej(e) : res(k))));

async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const k = await scrypt(pw, salt, N);
  return `scrypt$${N}$${salt.toString('hex')}$${k.toString('hex')}`;
}

async function verifyPassword(pw, stored) {
  const [alg, n, s, h] = String(stored).split('$');
  if (alg !== 'scrypt' || !s || !h) return false;
  const k = await scrypt(pw, Buffer.from(s, 'hex'), +n);
  const hb = Buffer.from(h, 'hex');
  return hb.length === k.length && crypto.timingSafeEqual(hb, k);
}

const uid = () => crypto.randomUUID();
const newToken = () => crypto.randomBytes(32).toString('base64url');
const hashToken = t => crypto.createHash('sha256').update(t).digest('hex');

// Tiny in-memory fixed-window limiter
function limiter(max, windowMs) {
  const m = new Map();
  const get = k => { const e = m.get(k); if (e && e.reset > Date.now()) return e; m.delete(k); return null; };
  const timer = setInterval(() => { for (const k of m.keys()) get(k); }, windowMs);
  timer.unref();
  return {
    hit(k) { const e = get(k) || { n: 0, reset: Date.now() + windowMs }; e.n++; m.set(k, e); return e.n; },
    blocked(k) { const e = get(k); return !!e && e.n >= max; },
    clear(k) { m.delete(k); }
  };
}

module.exports = { hashPassword, verifyPassword, uid, newToken, hashToken, limiter };
