'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { createStore } = require('./lib/db');
const A = require('./lib/auth');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, 'public');
const MAX_BODY = 4 * 1024 * 1024;
const MAX_NOTES = 5000;
const SESSION_MS = 30 * 24 * 3600 * 1000;
const COOKIE = 'sid';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8'
};

const store = createStore();
const DATA = process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || path.join(__dirname, '..', 'data');
const FILES = path.join(DATA, 'files');
const MAX_FILE = 8 * 1024 * 1024, MAX_USER_FILES = 400 * 1024 * 1024;
function sniff(b) {   // trust bytes, never the client's content-type
  if (b.length > 12) {
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
    if (b.slice(0, 4).toString('hex') === '89504e47') return 'image/png';
    if (b.slice(0, 4).toString('latin1') === 'GIF8') return 'image/gif';
    if (b.slice(0, 4).toString('latin1') === 'RIFF' && b.slice(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  }
  return null;
}
function readRaw(req, max) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > max) { reject(Object.assign(new Error('too_large'), { status: 413 })); req.destroy(); return; } chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks))); req.on('error', reject);
  });
}
const userDirSize = dir => { try { return fs.readdirSync(dir).reduce((t, f) => t + (f.endsWith('.json') ? 0 : fs.statSync(path.join(dir, f)).size), 0); } catch { return 0; } };
const loginFails = A.limiter(10, 15 * 60 * 1000);   // per ip+email
const ipFails = A.limiter(40, 15 * 60 * 1000);      // per ip
const signups = A.limiter(10, 60 * 60 * 1000);      // per ip
const DUMMY = A.hashPassword('dummy-password-for-timing'); // equalises timing for unknown emails

/* ---------------- helpers ---------------- */
// Railway's proxy appends the real client IP; take the last hop so clients can't spoof the first.
const clientIp = req => {
  const x = String(req.headers['x-forwarded-for'] || '').split(',').map(s => s.trim()).filter(Boolean);
  return x.length ? x[x.length - 1] : req.socket.remoteAddress || 'unknown';
};
const isSecure = req => req.headers['x-forwarded-proto'] === 'https' || !!req.socket.encrypted;

function baseHeaders(req) {
  const h = {
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'SAMEORIGIN',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'"
  };
  if (isSecure(req)) h['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
  return h;
}
function send(req, res, status, obj, extra) {
  res.writeHead(status, { ...baseHeaders(req), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > MAX_BODY) { reject(Object.assign(new Error('too_large'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (!size) return resolve({});
      try { const v = JSON.parse(Buffer.concat(chunks).toString('utf8')); resolve(v && typeof v === 'object' ? v : {}); }
      catch { reject(Object.assign(new Error('invalid'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}
const getCookie = (req, name) => {
  for (const p of String(req.headers.cookie || '').split(';')) {
    const i = p.indexOf('='); if (i > 0 && p.slice(0, i).trim() === name) return decodeURIComponent(p.slice(i + 1).trim());
  }
  return null;
};
const cookieHeader = (req, value, maxAge) =>
  `${COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${isSecure(req) ? '; Secure' : ''}`;

async function startSession(req, userId) {
  const token = A.newToken();
  await store.addSession(A.hashToken(token), userId, Date.now() + SESSION_MS);
  return { 'Set-Cookie': cookieHeader(req, token, SESSION_MS / 1000) };
}
async function auth(req) {
  const token = getCookie(req, COOKIE); if (!token) return null;
  const hash = A.hashToken(token);
  const s = await store.getSession(hash);
  if (!s) return null;
  if (s.expires < Date.now()) { await store.delSession(hash); return null; }
  const user = await store.userById(s.userId);
  return user ? { user, hash } : null;
}
/* ---- billing (Stripe). Dormant until STRIPE_SECRET_KEY is set: then everyone keeps every feature. ---- */
const BILLING = !!process.env.STRIPE_SECRET_KEY, FREE_NOTES = 100;
const PRO_EMAILS = new Set(String(process.env.PRO_EMAILS || '').toLowerCase().split(/[\s,;]+/).filter(Boolean));
const STRIPE = process.env.STRIPE_API_BASE || 'https://api.stripe.com';
const isPro = u => !BILLING || PRO_EMAILS.has(String(u.email).toLowerCase()) || u.plan === 'pro';
const pub = u => ({ id: u.id, email: u.email, name: u.name, settings: u.settings || {}, plan: isPro(u) ? 'pro' : 'free', billing: BILLING, canManage: !!u.stripeCustomer, price: process.env.PRICE_LABEL || '€3 / month', freeNotes: FREE_NOTES });
async function stripe(pathname, params) {
  const r = await fetch(STRIPE + pathname, { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.STRIPE_SECRET_KEY, 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(params) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error('stripe'), { status: 502, detail: j.error && j.error.message }); return j;
}
function verifyStripe(raw, header) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET; if (!secret || !header) return false;
  const parts = Object.fromEntries(String(header).split(',').map(p => p.split('=')));
  const t = +parts.t; if (!t || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const want = require('crypto').createHmac('sha256', secret).update(t + '.' + raw).digest('hex'), got = String(parts.v1 || '');
  return got.length === want.length && require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(want));
}
const appUrl = req => process.env.APP_URL || ((req.headers['x-forwarded-proto'] || (req.socket.encrypted ? 'https' : 'http')) + '://' + req.headers.host);

function normEmail(e) {
  if (typeof e !== 'string') return null;
  e = e.trim().toLowerCase();
  return e.length <= 254 && /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(e) ? e : null;
}
const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
function cleanNote(x) {
  if (!x || typeof x !== 'object' || typeof x.id !== 'string' || !ID_RE.test(x.id)) return null;
  const now = Date.now(), ts = v => (Number.isFinite(+v) && +v > 0 ? Math.min(Math.floor(+v), now + 86400000) : now);
  return {
    id: x.id, folder: typeof x.folder === 'string' && ID_RE.test(x.folder) ? x.folder : '', deleted: Number.isFinite(+x.deleted) && +x.deleted > 0 ? ts(x.deleted) : 0,
    title: String(x.title ?? '').slice(0, 200), body: String(x.body ?? '').slice(0, 300000),
    color: Math.min(5, Math.max(0, Math.floor(+x.color) || 0)), pinned: !!x.pinned, created: ts(x.created), updated: ts(x.updated)
  };
}
function cleanSettings(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
  const out = {}; const keys = Object.keys(s);
  if (keys.length > 40) return null;
  for (const k of keys) {
    const v = s[k];
    if (!/^[A-Za-z0-9_]{1,40}$/.test(k)) continue;
    if (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= (k === 'folders' ? 4000 : 64))) out[k] = v;
  }
  return out;
}

function serveFile(req, res, userId, fid, cache) {
  const dir = path.join(FILES, userId); let meta, buf;
  try { meta = JSON.parse(fs.readFileSync(path.join(dir, fid + '.json'), 'utf8')); buf = fs.readFileSync(path.join(dir, fid)); } catch { return send(req, res, 404, { error: 'not_found' }); }
  const inline = /^image\/(jpeg|png|gif|webp)$/.test(meta.type);
  res.writeHead(200, { ...baseHeaders(req), 'Content-Type': inline ? meta.type : 'application/octet-stream', 'Content-Length': buf.length,
    'Content-Disposition': (inline ? 'inline' : 'attachment') + "; filename*=UTF-8''" + encodeURIComponent(meta.name), 'Cache-Control': cache + ', max-age=3600' });
  res.end(buf);
}
const pubGets = A.limiter(400, 60 * 1000), pubPuts = A.limiter(90, 10 * 60 * 1000);

/* ---------------- API ---------------- */
async function handleApi(req, res, pathname) {
  const m = req.method;
  if (m !== 'GET' && m !== 'HEAD') {
    const o = req.headers.origin;
    if (o) { let h; try { h = new URL(o).host; } catch {} if (h !== req.headers.host) return send(req, res, 403, { error: 'forbidden' }); }
  }
  const ip = clientIp(req);

  if (pathname === '/api/signup' && m === 'POST') {
    const b = await readBody(req);
    if (signups.hit(ip) > 10) return send(req, res, 429, { error: 'rate_limited' });
    const email = normEmail(b.email); if (!email) return send(req, res, 400, { error: 'invalid_email' });
    const pw = typeof b.password === 'string' ? b.password : '';
    if (pw.length < 8 || pw.length > 200) return send(req, res, 400, { error: 'weak_password' });
    const name = String(b.name || '').trim().slice(0, 60) || email.split('@')[0];
    const user = { id: A.uid(), email, name, passHash: await A.hashPassword(pw), created: Date.now() };
    try { await store.createUser(user); } catch (e) { if (e.message === 'email_taken') return send(req, res, 409, { error: 'email_taken' }); throw e; }
    return send(req, res, 201, { user: pub({ ...user, settings: {} }) }, await startSession(req, user.id));
  }

  if (pathname === '/api/login' && m === 'POST') {
    const b = await readBody(req);
    const email = normEmail(b.email) || '', key = ip + '|' + email;
    if (loginFails.blocked(key) || ipFails.blocked(ip)) return send(req, res, 429, { error: 'rate_limited' });
    const pw = typeof b.password === 'string' && b.password.length <= 200 ? b.password : '';
    const u = email ? await store.userByEmail(email) : null;
    const ok = await A.verifyPassword(pw, u ? u.passHash : await DUMMY);
    if (!u || !ok) { loginFails.hit(key); ipFails.hit(ip); return send(req, res, 401, { error: 'bad_credentials' }); }
    loginFails.clear(key);
    return send(req, res, 200, { user: pub(u) }, await startSession(req, u.id));
  }

  if (pathname === '/api/logout' && m === 'POST') {
    const token = getCookie(req, COOKIE); if (token) await store.delSession(A.hashToken(token));
    return send(req, res, 200, { ok: true }, { 'Set-Cookie': cookieHeader(req, '', 0) });
  }

  if (pathname === '/api/stripe/webhook' && m === 'POST') {
    const raw = (await readRaw(req, 1024 * 1024)).toString('utf8');
    if (!verifyStripe(raw, req.headers['stripe-signature'])) return send(req, res, 400, { error: 'bad_signature' });
    let ev; try { ev = JSON.parse(raw); } catch { return send(req, res, 400, { error: 'invalid' }); }
    const o = (ev.data && ev.data.object) || {};
    if (ev.type === 'checkout.session.completed' && o.client_reference_id && o.mode === 'subscription') {
      await store.setBilling(o.client_reference_id, { plan: 'pro', stripeCustomer: o.customer || null, stripeSub: o.subscription || null });
    } else if ((ev.type === 'customer.subscription.updated' || ev.type === 'customer.subscription.deleted') && o.customer) {
      const u = await store.userByCustomer(o.customer);
      if (u) await store.setBilling(u.id, { plan: ev.type.endsWith('deleted') || !['active', 'trialing', 'past_due'].includes(o.status) ? 'free' : 'pro', stripeSub: o.id || u.stripeSub });
    }
    return send(req, res, 200, { received: true });
  }

  const pm = pathname.match(/^\/api\/public\/([A-Za-z0-9_-]{20,40})(?:\/files\/([A-Za-z0-9]{8,40}))?$/);
  if (pm) {   // public link access: no account needed
    const sh = await store.shareByToken(pm[1]), n = sh && await store.sharedNote(sh);
    if (!n || String(n.body).startsWith('LOCK1:')) return send(req, res, 404, { error: 'not_found' });
    if (m === 'GET' && pm[2]) { if (pubGets.hit(ip) > 400 || !String(n.body).includes('data-f="' + pm[2] + '"')) return send(req, res, 404, { error: 'not_found' }); return serveFile(req, res, sh.userId, pm[2], 'public'); }
    if (m === 'GET') { if (pubGets.hit(ip) > 400) return send(req, res, 429, { error: 'rate_limited' }); return send(req, res, 200, { title: n.title, body: n.body, mode: sh.mode, updated: n.updated }); }
    if (m === 'PUT' && sh.mode === 'edit') {
      if (pubPuts.hit(ip) > 90) return send(req, res, 429, { error: 'rate_limited' });
      const b = await readBody(req), title = String(b.title ?? '').slice(0, 200), body = String(b.body ?? '').slice(0, 300000);
      if (body && !body.startsWith('<!--h-->')) return send(req, res, 400, { error: 'invalid' });
      await store.editShared(sh, title, body); return send(req, res, 200, { ok: true });
    }
    return send(req, res, 405, { error: 'method' });
  }

  const a = await auth(req);
  if (!a) return send(req, res, 401, { error: 'unauthorized' });
  const uid = a.user.id;

  if (pathname === '/api/me' && m === 'GET') return send(req, res, 200, { user: pub(a.user) });

  if (pathname === '/api/billing/checkout' && m === 'POST') {
    if (!BILLING || !process.env.STRIPE_PRICE_ID) return send(req, res, 503, { error: 'billing_off' });
    if (isPro(a.user)) return send(req, res, 409, { error: 'already_pro' });
    const p = { mode: 'subscription', 'line_items[0][price]': process.env.STRIPE_PRICE_ID, 'line_items[0][quantity]': '1', client_reference_id: uid, allow_promotion_codes: 'true',
      success_url: appUrl(req) + '/?upgraded=1', cancel_url: appUrl(req) + '/' };
    if (a.user.stripeCustomer) p.customer = a.user.stripeCustomer; else p.customer_email = a.user.email;
    const ss = await stripe('/v1/checkout/sessions', p); return send(req, res, 200, { url: ss.url });
  }
  if (pathname === '/api/billing/portal' && m === 'POST') {
    if (!BILLING || !a.user.stripeCustomer) return send(req, res, 400, { error: 'no_customer' });
    const ss = await stripe('/v1/billing_portal/sessions', { customer: a.user.stripeCustomer, return_url: appUrl(req) + '/' }); return send(req, res, 200, { url: ss.url });
  }

  if (pathname === '/api/settings' && m === 'PUT') {
    const s = cleanSettings(await readBody(req)); if (!s) return send(req, res, 400, { error: 'invalid' });
    await store.setSettings(uid, s); return send(req, res, 200, { ok: true });
  }

  if (pathname === '/api/files' && m === 'POST') {
    if (!isPro(a.user)) return send(req, res, 402, { error: 'pro_required' });
    const dir = path.join(FILES, uid); fs.mkdirSync(dir, { recursive: true });
    const buf = await readRaw(req, MAX_FILE);
    if (!buf.length) return send(req, res, 400, { error: 'invalid' });
    if (userDirSize(dir) + buf.length > MAX_USER_FILES) return send(req, res, 413, { error: 'quota' });
    const id = A.uid().replace(/-/g, '').slice(0, 24);
    let name = 'file'; try { name = decodeURIComponent(String(req.headers['x-file-name'] || 'file')); } catch {}
    name = name.replace(/[\u0000-\u001f\\/:*?"<>|]/g, '_').slice(0, 120) || 'file';
    const type = sniff(buf) || 'application/octet-stream';
    fs.writeFileSync(path.join(dir, id), buf); fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify({ name, type, size: buf.length }));
    return send(req, res, 200, { id, name, type, size: buf.length });
  }
  const fm = pathname.match(/^\/api\/files\/([A-Za-z0-9]{8,40})$/);
  if (fm && m === 'GET') return serveFile(req, res, uid, fm[1], 'private');

  if (pathname === '/api/shares' && m === 'GET') return send(req, res, 200, { shares: await store.listShares(uid) });
  const sm = pathname.match(/^\/api\/notes\/([^/]+)\/share$/);
  if (sm && (m === 'PUT' || m === 'DELETE')) {
    const id = decodeURIComponent(sm[1]); if (!ID_RE.test(id)) return send(req, res, 400, { error: 'invalid' });
    if (m === 'DELETE') { await store.delShare(uid, id); return send(req, res, 200, { ok: true }); }
    if (!isPro(a.user)) return send(req, res, 402, { error: 'pro_required' });
    const b = await readBody(req), mode = b.mode === 'edit' ? 'edit' : 'view';
    const n = (await store.listNotes(uid)).find(x => x.id === id);
    if (!n || n.deleted) return send(req, res, 404, { error: 'not_found' });
    if (String(n.body).startsWith('LOCK1:')) return send(req, res, 400, { error: 'locked' });
    const sh = await store.setShare(uid, id, mode, require('crypto').randomBytes(18).toString('base64url'));
    return send(req, res, 200, { token: sh.token, mode: sh.mode });
  }

  if (pathname === '/api/notes' && m === 'GET') return send(req, res, 200, { notes: await store.listNotes(uid) });

  if (pathname === '/api/sync' && m === 'POST') {
    const b = await readBody(req);
    const rawNotes = Array.isArray(b.notes) ? b.notes : [], rawDel = Array.isArray(b.deleted) ? b.deleted : [];
    if (rawNotes.length > MAX_NOTES || rawDel.length > MAX_NOTES) return send(req, res, 413, { error: 'too_large' });
    const del = rawDel.filter(x => typeof x === 'string' && ID_RE.test(x));
    const delSet = new Set(del);
    const list = rawNotes.map(cleanNote).filter(n => n && !delSet.has(n.id));
    if (!isPro(a.user)) { const have = new Set((await store.listNotes(uid)).map(x => x.id)); if (have.size + list.filter(n => !have.has(n.id)).length > FREE_NOTES) return send(req, res, 402, { error: 'limit' }); }
    await store.applySync(uid, list, del);
    return send(req, res, 200, { notes: await store.listNotes(uid) });
  }

  const nm = pathname.match(/^\/api\/notes\/([^/]+)$/);
  if (nm && (m === 'PUT' || m === 'DELETE')) {
    const id = decodeURIComponent(nm[1]); if (!ID_RE.test(id)) return send(req, res, 400, { error: 'invalid' });
    if (m === 'DELETE') { await store.deleteNote(uid, id); return send(req, res, 200, { ok: true }); }
    const n = cleanNote({ ...(await readBody(req)), id }); if (!n) return send(req, res, 400, { error: 'invalid' });
    if ((await store.countNotes(uid)) >= MAX_NOTES) return send(req, res, 413, { error: 'too_large' });
    if (!isPro(a.user) && (await store.countNotes(uid)) >= FREE_NOTES && !(await store.listNotes(uid)).some(x => x.id === id)) return send(req, res, 402, { error: 'limit' });
    await store.upsertNote(uid, n); return send(req, res, 200, { ok: true });
  }

  if (pathname === '/api/account' && m === 'DELETE') {
    const b = await readBody(req);
    if (loginFails.blocked(uid)) return send(req, res, 429, { error: 'rate_limited' });
    const ok = typeof b.password === 'string' && b.password.length <= 200 && await A.verifyPassword(b.password, a.user.passHash);
    if (!ok) { loginFails.hit(uid); return send(req, res, 401, { error: 'bad_credentials' }); }
    await store.deleteUser(uid);
    try { fs.rmSync(path.join(FILES, uid), { recursive: true, force: true }); } catch {}
    return send(req, res, 200, { ok: true }, { 'Set-Cookie': cookieHeader(req, '', 0) });
  }

  return send(req, res, 404, { error: 'not_found' });
}

/* ---------------- static ---------------- */
function serveStatic(req, res, pathname) {
  const headers = baseHeaders(req);
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = path.normalize(path.join(ROOT, pathname));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) { res.writeHead(403, headers); return res.end('Forbidden'); }
  const out = (f, status) => fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404, { ...headers, 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    const ext = path.extname(f).toLowerCase();
    res.writeHead(status, { ...headers, 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': ext === '.html' ? 'no-cache' : 'no-cache, max-age=0, must-revalidate' });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
  fs.stat(file, (err, st) => {
    if (!err && st.isFile()) return out(file, 200);
    if (!path.extname(pathname)) return out(path.join(ROOT, 'index.html'), 200);
    out(file, 404);
  });
}

const server = http.createServer(async (req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400); return res.end('Bad request'); }

  if (pathname === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  if (pathname.startsWith('/api/')) {
    try { await handleApi(req, res, pathname); }
    catch (e) {
      if (e.status) return send(req, res, e.status, { error: e.message });
      console.error('[api]', e); if (!res.headersSent) send(req, res, 500, { error: 'server' });
    }
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  if (/^\/s\/[A-Za-z0-9_-]{20,40}$/.test(pathname)) return serveStatic(req, res, '/share.html');
  serveStatic(req, res, pathname);
});

(async () => {
  await store.init();
  setInterval(() => store.purgeSessions().catch(() => {}), 3600 * 1000).unref();
  server.listen(PORT, '0.0.0.0', () => console.log(`Notes running on port ${PORT} (db: ${store.kind})`));
})().catch(e => { console.error('Startup failed:', e); process.exit(1); });

for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { server.close(() => store.close().finally(() => process.exit(0))); setTimeout(() => process.exit(0), 5000).unref(); });
