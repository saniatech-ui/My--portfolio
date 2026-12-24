// Sania Sarwar — Full-Stack Backend Proof (Concept Demo), Vercel serverless version.
// One catch-all function so auth, records and stats share one warm instance.
// Demo data lives in /tmp and resets on cold start — honest demo behaviour.
const fs = require('fs'), crypto = require('crypto');
const DB = '/tmp/fullstack-salon-db.json';
const PROJECTS = [{ id: 'salon', name: "Saadia's Studio & Salon", module: 'Bookings + Admin Dashboard', record: 'Salon booking' }];
function seed() { return { users: [], sessions: {}, records: [{ id: crypto.randomUUID(), projectId: 'salon', title: 'Sample salon booking', name: 'Demo Customer', phone: '0300-0000000', detail: 'Concept demo record — backend se save hua hai.', status: 'new', createdAt: new Date().toISOString() }] }; }
function load() { try { return JSON.parse(fs.readFileSync(DB, 'utf8')); } catch { const d = seed(); save(d); return d; } }
function save(d) { try { fs.writeFileSync(DB, JSON.stringify(d)); } catch {} }
let db = global.__fsdb || (global.__fsdb = load());
const hash = (pw, salt = crypto.randomBytes(16).toString('hex')) => ({ salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') });
const pub = u => u && ({ id: u.id, name: u.name, email: u.email });
const SECRET = process.env.FULLSTACK_DEMO_SECRET || 'sania-fullstack-concept-demo';
function makeToken(u) { const payload = Buffer.from(JSON.stringify({ name: u.name, email: u.email })).toString('base64url'); const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url'); return payload + '.' + sig; }
function userOf(req) { const t = (req.headers.cookie || '').match(/session=([^;]+)/)?.[1]; if (!t || !t.includes('.')) return null; const [payload, sig] = t.split('.'); const good = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url'); if (sig !== good) return null; try { return JSON.parse(Buffer.from(payload, 'base64url').toString()); } catch { return null; } }

module.exports = async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const qp = url.searchParams.get('__path');
  const p = qp ? '/' + qp.replace(/^\/+/, '') : (url.pathname.replace(/^\/api\/fullstack/, '') || '/');
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b || '{}'); } catch { b = {}; } }
  const send = (code, obj, headers = {}) => { res.writeHead(code, { 'Content-Type': 'application/json', ...headers }); res.end(JSON.stringify(obj)); };

  if (p === '/health') return send(200, { ok: true, service: 'Sania Full-Stack Backend Proof', projects: PROJECTS.length, records: db.records.length });
  if (p === '/projects') return send(200, { projects: PROJECTS });
  if (p === '/auth/register' && req.method === 'POST') {
    if (!b.name || !/^\S+@\S+\.\S+$/.test(b.email || '') || (b.password || '').length < 6) return send(400, { error: 'Name, sahi email aur 6+ character password lazmi hai.' });
    if (db.users.some(u => u.email === b.email.toLowerCase())) return send(409, { error: 'Ye email pehle se registered hai.' });
    const u = { id: crypto.randomUUID(), name: b.name, email: b.email.toLowerCase(), ...hash(b.password) };
    db.users.push(u);
    save(db);
    return send(201, { user: pub(u) }, { 'Set-Cookie': `session=${makeToken(u)}; HttpOnly; Path=/; SameSite=Lax; Secure` });
  }
  if (p === '/auth/login' && req.method === 'POST') {
    const u = db.users.find(x => x.email === (b.email || '').toLowerCase());
    if (!u || hash(b.password || '', u.salt).hash !== u.hash) return send(401, { error: 'Email ya password ghalat hai.' });
    return send(200, { user: pub(u) }, { 'Set-Cookie': `session=${makeToken(u)}; HttpOnly; Path=/; SameSite=Lax; Secure` });
  }
  if (p === '/auth/me') return send(200, { user: pub(userOf(req)) || null });
  if (p === '/auth/logout' && req.method === 'POST') {
    save(db);
    return send(200, { ok: true }, { 'Set-Cookie': 'session=; HttpOnly; Path=/; Max-Age=0; Secure' });
  }
  if (p === '/records' && req.method === 'GET') {
    const q = (url.searchParams.get('q') || '').toLowerCase(), pid = url.searchParams.get('project');
    const rows = db.records.filter(r => (!pid || r.projectId === pid) && (!q || JSON.stringify(r).toLowerCase().includes(q)));
    return send(200, { records: rows.sort((a, c) => c.createdAt.localeCompare(a.createdAt)) });
  }
  if (p === '/records' && req.method === 'POST') {
    if (!PROJECTS.some(x => x.id === b.projectId) || !b.title || !b.name) return send(400, { error: 'Project, title aur customer name lazmi hai.' });
    const r = { id: crypto.randomUUID(), projectId: b.projectId, title: String(b.title).slice(0, 120), name: String(b.name).slice(0, 80), phone: String(b.phone || '').slice(0, 30), detail: String(b.detail || '').slice(0, 500), status: 'new', createdAt: new Date().toISOString() };
    db.records.unshift(r); save(db); return send(201, { record: r });
  }
  const m = p.match(/^\/records\/([\w-]+)$/);
  if (m && (req.method === 'PATCH' || req.method === 'DELETE')) {
    if (!userOf(req)) return send(401, { error: 'Pehle login karein.' });
    const i = db.records.findIndex(r => r.id === m[1]); if (i < 0) return send(404, { error: 'Record nahi mila.' });
    if (req.method === 'DELETE') { db.records.splice(i, 1); save(db); return send(200, { ok: true }); }
    if (['new', 'confirmed', 'done', 'cancelled'].includes(b.status)) db.records[i].status = b.status;
    save(db); return send(200, { record: db.records[i] });
  }
  if (p === '/stats') {
    const byStatus = {}, byProject = {};
    db.records.forEach(r => { byStatus[r.status] = (byStatus[r.status] || 0) + 1; byProject[r.projectId] = (byProject[r.projectId] || 0) + 1; });
    return send(200, { total: db.records.length, users: db.users.length, byStatus, byProject });
  }
  return send(404, { error: 'API route nahi mila.' });
};
