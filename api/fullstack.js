// Sania Sarwar — Saadia's Studio & Salon, Full-Stack Booking (Concept Demo)
// Vercel serverless REST API: services, availability, bookings, admin auth, stats.
// Demo data lives in /tmp + warm memory and resets on cold start (labelled on page).
const fs = require('fs'), crypto = require('crypto');
const DB = '/tmp/fullstack-salon-db-v2.json';

const SERVICES = [
  { id: 'signature-cut', name: 'Signature Haircut & Blowout', category: 'Hair', price: 2500, duration: 60, desc: 'Consultation, precision cut, wash and a polished blowout finish.' },
  { id: 'balayage', name: 'Balayage / Global Colour', category: 'Hair', price: 12000, duration: 180, desc: 'Hand-painted dimension with toner, treatment and styling.' },
  { id: 'keratin', name: 'Keratin Smooth Treatment', category: 'Hair', price: 15000, duration: 150, desc: 'Frizz-free, glossy, manageable hair for months.' },
  { id: 'bridal-makeup', name: 'Bridal Makeup — Signature', category: 'Makeup', price: 35000, duration: 120, desc: 'HD base, lashes, hairstyling and dupatta setting included.' },
  { id: 'party-makeup', name: 'Party Makeup', category: 'Makeup', price: 8000, duration: 75, desc: 'Soft glam or full glam, matched to your outfit and event.' },
  { id: 'hydra-facial', name: 'HydraGlow Facial', category: 'Skin', price: 6500, duration: 60, desc: 'Deep cleanse, hydration and instant glow for dull skin.' },
  { id: 'mani-pedi', name: 'Luxury Mani–Pedi', category: 'Nails', price: 3500, duration: 75, desc: 'Soak, scrub, massage and gel polish finish.' },
  { id: 'mehndi', name: 'Bridal Mehndi (Both Hands)', category: 'Mehndi', price: 10000, duration: 120, desc: 'Intricate bridal patterns with natural, dark-stain henna.' },
];
const STYLISTS = [
  { id: 'saadia', name: 'Saadia', role: 'Founder & Creative Director' },
  { id: 'ayesha', name: 'Ayesha', role: 'Senior Hair Stylist' },
  { id: 'mahnoor', name: 'Mahnoor', role: 'Makeup Artist' },
  { id: 'zainab', name: 'Zainab', role: 'Skin & Nail Specialist' },
];
const TIMES = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00'];
const PROJECTS = [{ id: 'salon', name: "Saadia's Studio & Salon", module: 'Bookings + Admin Dashboard', record: 'Salon booking' }];

function seed() {
  const d = new Date(); d.setDate(d.getDate() + 1);
  const iso = d.toISOString().slice(0, 10);
  return { users: [], records: [
    { id: crypto.randomUUID(), code: 'SS-DEMO1', projectId: 'salon', serviceId: 'signature-cut', title: 'Signature Haircut & Blowout', stylist: 'ayesha', date: iso, time: '13:00', price: 2500, duration: 60, name: 'Demo Customer', phone: '0300-0000000', detail: 'Concept demo booking.', status: 'confirmed', createdAt: new Date().toISOString() },
  ] };
}
function load() { try { const d = JSON.parse(fs.readFileSync(DB, 'utf8')); if (d && Array.isArray(d.records)) return d; } catch {} const d = seed(); save(d); return d; }
function save(d) { try { fs.writeFileSync(DB, JSON.stringify(d)); } catch {} }
let db = global.__fsdb2 || (global.__fsdb2 = load());

const hash = (pw, salt = crypto.randomBytes(16).toString('hex')) => ({ salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') });
const pub = u => u && ({ id: u.id, name: u.name, email: u.email });
const SECRET = process.env.FULLSTACK_DEMO_SECRET || 'sania-fullstack-concept-demo';
function makeToken(u) {
  const payload = Buffer.from(JSON.stringify({ name: u.name, email: u.email, exp: Date.now() + 7 * 864e5 })).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return payload + '.' + sig;
}
function userOf(req) {
  const t = (req.headers.cookie || '').match(/session=([^;]+)/)?.[1];
  if (!t || !t.includes('.')) return null;
  const [payload, sig] = t.split('.');
  const good = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig), b = Buffer.from(good);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try { const u = JSON.parse(Buffer.from(payload, 'base64url').toString()); return u.exp > Date.now() ? u : null; } catch { return null; }
}
const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const active = r => ['new', 'confirmed'].includes(r.status);

module.exports = async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const qp = url.searchParams.get('__path');
  const p = qp ? '/' + qp.replace(/^\/+/, '') : (url.pathname.replace(/^\/api\/fullstack/, '') || '/');
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b || '{}'); } catch { b = {}; } }
  const send = (code, obj, headers = {}) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers }); res.end(JSON.stringify(obj)); };

  if (p === '/health') return send(200, { ok: true, service: "Saadia's Studio & Salon — Full-Stack Booking API", services: SERVICES.length, bookings: db.records.length });
  if (p === '/projects') return send(200, { projects: PROJECTS });
  if (p === '/services') return send(200, { services: SERVICES, stylists: STYLISTS, times: TIMES });

  if (p === '/availability' && req.method === 'GET') {
    const date = url.searchParams.get('date') || '', stylist = url.searchParams.get('stylist') || '';
    const booked = db.records.filter(r => active(r) && r.date === date && (!stylist || r.stylist === stylist)).map(r => r.time);
    return send(200, { date, stylist, times: TIMES, booked: [...new Set(booked)] });
  }

  if (p === '/auth/register' && req.method === 'POST') {
    const name = clean(b.name, 60), email = clean(b.email, 120).toLowerCase();
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || (b.password || '').length < 6) return send(400, { error: 'Name, a valid email and a 6+ character password are required.' });
    if (db.users.some(u => u.email === email)) return send(409, { error: 'This email is already registered. Please log in.' });
    const u = { id: crypto.randomUUID(), name, email, ...hash(b.password) };
    db.users.push(u); save(db);
    return send(201, { user: pub(u) }, { 'Set-Cookie': `session=${makeToken(u)}; HttpOnly; Path=/; SameSite=Lax; Secure` });
  }
  if (p === '/auth/login' && req.method === 'POST') {
    const u = db.users.find(x => x.email === clean(b.email, 120).toLowerCase());
    if (!u || hash(b.password || '', u.salt).hash !== u.hash) return send(401, { error: 'Email or password is incorrect.' });
    return send(200, { user: pub(u) }, { 'Set-Cookie': `session=${makeToken(u)}; HttpOnly; Path=/; SameSite=Lax; Secure` });
  }
  if (p === '/auth/me') return send(200, { user: pub(userOf(req)) || null });
  if (p === '/auth/logout' && req.method === 'POST') return send(200, { ok: true }, { 'Set-Cookie': 'session=; HttpOnly; Path=/; Max-Age=0; Secure' });

  if (p === '/records' && req.method === 'GET') {
    if (!userOf(req)) return send(401, { error: 'Admin login required to view bookings.' });
    const q = (url.searchParams.get('q') || '').toLowerCase(), status = url.searchParams.get('status') || '';
    const rows = db.records.filter(r => (!status || r.status === status) && (!q || JSON.stringify(r).toLowerCase().includes(q)));
    return send(200, { records: rows.sort((a, c) => (a.date + a.time).localeCompare(c.date + c.time)) });
  }
  if (p === '/records' && req.method === 'POST') {
    const svc = SERVICES.find(s => s.id === b.serviceId);
    const stylist = STYLISTS.find(s => s.id === b.stylist);
    const name = clean(b.name, 80), phone = clean(b.phone, 30), date = clean(b.date, 10), time = clean(b.time, 5);
    if (!svc) return send(400, { error: 'Please choose a service.' });
    if (!stylist) return send(400, { error: 'Please choose a stylist.' });
    if (!name) return send(400, { error: 'Please enter your name.' });
    if (!/^[+0-9][0-9\s-]{9,}$/.test(phone)) return send(400, { error: 'Please enter a valid phone / WhatsApp number.' });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !TIMES.includes(time)) return send(400, { error: 'Please choose a valid date and time slot.' });
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const when = new Date(date + 'T' + time + ':00');
    if (isNaN(when) || when < today) return send(400, { error: 'That date has passed. Please pick an upcoming day.' });
    if (db.records.some(r => active(r) && r.stylist === stylist.id && r.date === date && r.time === time))
      return send(409, { error: `${stylist.name} is already booked at ${time} on that day. Please pick another slot.` });
    const r = {
      id: crypto.randomUUID(), code: 'SS-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
      projectId: 'salon', serviceId: svc.id, title: svc.name, stylist: stylist.id, date, time,
      price: svc.price, duration: svc.duration, name, phone, detail: clean(b.detail, 500),
      status: 'new', createdAt: new Date().toISOString(),
    };
    db.records.unshift(r); save(db);
    return send(201, { record: r });
  }
  const m = p.match(/^\/records\/([\w-]+)$/);
  if (m && (req.method === 'PATCH' || req.method === 'DELETE')) {
    if (!userOf(req)) return send(401, { error: 'Admin login required.' });
    const i = db.records.findIndex(r => r.id === m[1]);
    if (i < 0) return send(404, { error: 'Booking not found.' });
    if (req.method === 'DELETE') { db.records.splice(i, 1); save(db); return send(200, { ok: true }); }
    if (['new', 'confirmed', 'done', 'cancelled'].includes(b.status)) db.records[i].status = b.status;
    save(db); return send(200, { record: db.records[i] });
  }
  if (p === '/stats') {
    const byStatus = {};
    db.records.forEach(r => { byStatus[r.status] = (byStatus[r.status] || 0) + 1; });
    const revenue = db.records.filter(r => ['confirmed', 'done'].includes(r.status)).reduce((s, r) => s + (r.price || 0), 0);
    return send(200, { total: db.records.length, users: db.users.length, byStatus, revenue });
  }
  return send(404, { error: 'API route not found.' });
};
