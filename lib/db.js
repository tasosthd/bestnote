'use strict';
// Zero-dependency JSON file store. No database server needed.
// On Railway, attach a Volume (mounted at /data) so data survives deploys.
const fs = require('fs');
const path = require('path');

function fileStore(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'db.json');
  const tmp = file + '.tmp';
  let d = { users: [], sessions: [], notes: [], shares: [] };
  try { d = { ...d, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; }
  catch (e) { if (e.code !== 'ENOENT') { console.error('[db] cannot read db.json, refusing to start:', e.message); process.exit(1); } }

  // Debounced, atomic (write temp + rename) saves. Rapid edits coalesce into one write.
  let timer = null, writing = Promise.resolve();
  const writeNow = () => {
    writing = writing
      .then(() => fs.promises.writeFile(tmp, JSON.stringify(d)))
      .then(() => fs.promises.rename(tmp, file))
      .catch(e => console.error('[db] save failed:', e));
    return writing;
  };
  const save = () => { if (!timer) timer = setTimeout(() => { timer = null; writeNow(); }, 150); };
  const flush = async () => { if (timer) { clearTimeout(timer); timer = null; } await writeNow(); };

  const upsert = (uid, n) => {
    const i = d.notes.findIndex(x => x.userId === uid && x.id === n.id);
    if (i < 0) d.notes.push({ userId: uid, ...n });
    else if (d.notes[i].updated <= n.updated) d.notes[i] = { ...d.notes[i], ...n, userId: uid, created: d.notes[i].created };
  };
  const strip = ({ userId, ...n }) => n;

  return {
    kind: 'file:' + dir,
    async init() {},
    async createUser(u) {
      if (d.users.some(x => x.email === u.email)) throw new Error('email_taken');
      d.users.push({ ...u, settings: {} }); await flush();
    },
    async userByEmail(email) { return d.users.find(x => x.email === email) || null; },
    async userByCustomer(c) { return c ? d.users.find(x => x.stripeCustomer === c) || null : null; },
    async setBilling(id, patch) { const u = d.users.find(x => x.id === id); if (u) { Object.assign(u, patch); await flush(); } return u || null; },
    async userById(id) { return d.users.find(x => x.id === id) || null; },
    async setSettings(id, s) { const u = d.users.find(x => x.id === id); if (u) { u.settings = s; save(); } },
    async deleteUser(id) {
      d.users = d.users.filter(x => x.id !== id); d.sessions = d.sessions.filter(x => x.userId !== id);
      d.notes = d.notes.filter(x => x.userId !== id); d.shares = d.shares.filter(x => x.userId !== id); await flush();
    },
    async addSession(hash, userId, expires) { d.sessions.push({ hash, userId, expires }); await flush(); },
    async getSession(hash) { return d.sessions.find(x => x.hash === hash) || null; },
    async delSession(hash) { d.sessions = d.sessions.filter(x => x.hash !== hash); save(); },
    async purgeSessions() { d.sessions = d.sessions.filter(x => x.expires > Date.now()); save(); },
    async listNotes(uid) { return d.notes.filter(x => x.userId === uid).sort((a, b) => b.updated - a.updated).map(strip); },
    async listShares(uid) { return d.shares.filter(x => x.userId === uid).map(({ token, noteId, mode }) => ({ token, noteId, mode })); },
    async shareByToken(token) { return d.shares.find(x => x.token === token) || null; },
    async setShare(uid, noteId, mode, token) {
      const s = d.shares.find(x => x.userId === uid && x.noteId === noteId);
      if (s) s.mode = mode; else d.shares.push({ token, userId: uid, noteId, mode, created: Date.now() });
      await flush(); return d.shares.find(x => x.userId === uid && x.noteId === noteId);
    },
    async delShare(uid, noteId) { d.shares = d.shares.filter(x => !(x.userId === uid && x.noteId === noteId)); save(); },
    async sharedNote(sh) { const n = d.notes.find(x => x.userId === sh.userId && x.id === sh.noteId); return n && !n.deleted ? strip(n) : null; },
    async editShared(sh, title, body) {
      const n = d.notes.find(x => x.userId === sh.userId && x.id === sh.noteId); if (!n || n.deleted) return false;
      n.title = title; n.body = body; n.updated = Math.max(Date.now(), n.updated + 1); save(); return true;
    },
    async countNotes(uid) { return d.notes.filter(x => x.userId === uid).length; },
    async upsertNote(uid, n) { upsert(uid, n); save(); },
    async deleteNote(uid, id) { d.notes = d.notes.filter(x => !(x.userId === uid && x.id === id)); d.shares = d.shares.filter(x => !(x.userId === uid && x.noteId === id)); save(); },
    async applySync(uid, list, delIds) {
      const del = new Set(delIds);
      d.notes = d.notes.filter(x => !(x.userId === uid && del.has(x.id)));
      list.forEach(n => upsert(uid, n)); save();
    },
    async close() { await flush(); }
  };
}

function createStore() {
  const vol = process.env.RAILWAY_VOLUME_MOUNT_PATH;
  const dir = process.env.DATA_DIR || vol || path.join(__dirname, '..', 'data');
  if (process.env.RAILWAY_ENVIRONMENT && !process.env.DATA_DIR && !vol) {
    console.warn('[db] WARNING: running on Railway without a Volume. Data is wiped on every deploy. Add a Volume mounted at /data.');
  }
  return fileStore(dir);
}

module.exports = { createStore };
