const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rs = n => 'Rs ' + Number(n || 0).toLocaleString('en-PK');

let services = [], stylists = [], times = [], booked = [];
let sel = { serviceId: '', stylist: '', date: '', time: '' };
let filter = 'All', loggedIn = false;

async function api(path, opt = {}) {
  const r = await fetch('/api/fullstack' + path, { headers: { 'Content-Type': 'application/json' }, ...opt });
  let d = {};
  try { d = await r.json(); } catch {}
  if (!r.ok) throw new Error(d.error || 'Something went wrong. Please try again.');
  return d;
}
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3600);
}
const svc = () => services.find(s => s.id === sel.serviceId);
const sty = () => stylists.find(s => s.id === sel.stylist);
const fmtDate = iso => iso ? new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '';

function renderServices() {
  const cats = ['All', ...new Set(services.map(s => s.category))];
  $('filters').innerHTML = cats.map(c =>
    `<button type="button" class="chip ${c === filter ? 'on' : ''}" onclick="setFilter('${esc(c)}')">${esc(c)}</button>`).join('');
  const list = services.filter(s => filter === 'All' || s.category === filter);
  $('serviceGrid').innerHTML = list.map(s => `
    <article class="service">
      <span class="cat">${esc(s.category)}</span>
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.desc)}</p>
      <div class="meta"><span class="price">${rs(s.price)}</span><span class="dur">${s.duration} min</span></div>
      <button type="button" class="btn btn-ghost btn-small" onclick="pickService('${s.id}', true)">Book this</button>
    </article>`).join('') || '<p class="muted">No services in this category.</p>';

  $('serviceChoices').innerHTML = services.map(s => `
    <button type="button" class="choice ${sel.serviceId === s.id ? 'on' : ''}" onclick="pickService('${s.id}')">
      <b>${esc(s.name)}</b>
      <small>${s.duration} min · <span class="cprice">${rs(s.price)}</span></small>
    </button>`).join('');
}
function setFilter(c) { filter = c; renderServices(); }
function pickService(id, scroll) {
  sel.serviceId = id; renderServices(); renderSummary();
  if (scroll) document.getElementById('book').scrollIntoView({ behavior: 'smooth' });
}
function renderStylists() {
  $('stylistChoices').innerHTML = stylists.map(s => `
    <button type="button" class="choice ${sel.stylist === s.id ? 'on' : ''}" onclick="pickStylist('${s.id}')">
      <b>${esc(s.name)}</b><small>${esc(s.role)}</small>
    </button>`).join('');
}
async function pickStylist(id) { sel.stylist = id; sel.time = ''; renderStylists(); await loadAvailability(); renderSummary(); }

function renderDays() {
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'short' });
    days.push(`<button type="button" class="day ${sel.date === iso ? 'on' : ''}" onclick="pickDay('${iso}')">${label}<small>${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></button>`);
  }
  $('dayRow').innerHTML = days.join('');
}
async function pickDay(iso) { sel.date = iso; sel.time = ''; renderDays(); await loadAvailability(); renderSummary(); }

async function loadAvailability() {
  if (!sel.date || !sel.stylist) {
    $('timeRow').innerHTML = '<p class="muted">Pick a stylist and day to see free slots.</p>';
    return;
  }
  $('timeRow').innerHTML = '<p class="muted">Checking availability…</p>';
  try {
    const d = await api(`/availability?date=${sel.date}&stylist=${sel.stylist}`);
    booked = d.booked || [];
    const now = new Date();
    $('timeRow').innerHTML = times.map(t => {
      const past = sel.date === now.toISOString().slice(0, 10) && t <= now.toTimeString().slice(0, 5);
      const taken = booked.includes(t);
      return `<button type="button" class="time ${sel.time === t ? 'on' : ''}" ${taken || past ? 'disabled' : ''} onclick="pickTime('${t}')">${t}${taken ? ' · booked' : past ? ' · passed' : ''}</button>`;
    }).join('');
  } catch (e) {
    $('timeRow').innerHTML = `<p class="muted">${esc(e.message)}</p>`;
  }
}
function pickTime(t) { sel.time = t; loadAvailability(); renderSummary(); }

function renderSummary() {
  $('sumService').textContent = svc() ? svc().name : '—';
  $('sumStylist').textContent = sty() ? sty().name : '—';
  $('sumWhen').textContent = sel.date && sel.time ? `${fmtDate(sel.date)} · ${sel.time}` : sel.date ? fmtDate(sel.date) + ' · pick a time' : '—';
  $('sumDuration').textContent = svc() ? svc().duration + ' minutes' : '—';
  $('sumPrice').textContent = svc() ? rs(svc().price) : '—';
}

$('bookForm').addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('bookMsg'); msg.className = 'form-msg'; msg.textContent = '';
  const name = $('custName').value.trim(), phone = $('custPhone').value.trim();
  const missing = !sel.serviceId ? 'Please choose a service (step 1).'
    : !sel.stylist ? 'Please choose your stylist (step 2).'
    : !sel.date || !sel.time ? 'Please pick a day and a free time slot (step 3).'
    : !name ? 'Please enter your name.'
    : !phone ? 'Please enter your phone / WhatsApp number.' : '';
  if (missing) { msg.textContent = missing; msg.classList.add('err'); return; }
  const btn = $('bookBtn'); btn.disabled = true; btn.textContent = 'Saving your booking…';
  try {
    const d = await api('/records', { method: 'POST', body: JSON.stringify({
      serviceId: sel.serviceId, stylist: sel.stylist, date: sel.date, time: sel.time,
      name, phone, detail: $('custDetail').value.trim(),
    }) });
    const r = d.record;
    const box = $('successBox'); box.hidden = false;
    box.innerHTML = `<b>✓ Booked!</b><br>Code <b>${esc(r.code)}</b><br>${esc(r.title)} with ${esc(sty().name)}<br>${fmtDate(r.date)} at ${esc(r.time)} · ${rs(r.price)}<br><small>Status: ${esc(r.status)} — the salon will confirm shortly.</small>`;
    msg.textContent = 'Booking saved in the database ✓'; msg.classList.add('ok');
    toast('Appointment booked — code ' + r.code);
    sel.time = ''; await loadAvailability(); renderSummary(); loadStats();
    if (loggedIn) loadRecords();
  } catch (err) {
    msg.textContent = err.message; msg.classList.add('err');
    if (/already booked/.test(err.message)) { sel.time = ''; loadAvailability(); }
  } finally { btn.disabled = false; btn.textContent = 'Confirm booking'; }
});

async function auth(kind) {
  const msg = $('authMsg'); msg.className = 'form-msg'; msg.textContent = '';
  try {
    const d = await api('/auth/' + kind, { method: 'POST', body: JSON.stringify({
      name: $('authName').value.trim(), email: $('authEmail').value.trim(), password: $('authPass').value,
    }) });
    loggedIn = true;
    $('meLine').textContent = `Logged in as ${d.user.name} (${d.user.email})`;
    msg.textContent = kind === 'register' ? 'Admin account created ✓' : 'Welcome back ✓';
    msg.classList.add('ok');
    loadRecords(); loadStats();
  } catch (e) { msg.textContent = e.message; msg.classList.add('err'); }
}
async function logout() {
  try { await api('/auth/logout', { method: 'POST' }); } catch {}
  loggedIn = false;
  $('meLine').textContent = 'Not logged in.';
  $('records').innerHTML = '<p class="muted">Login to see bookings.</p>';
  toast('Logged out');
}

async function loadRecords() {
  if (!loggedIn) return;
  const q = encodeURIComponent($('q').value), st = $('statusFilter').value;
  try {
    const d = await api(`/records?q=${q}&status=${st}`);
    $('records').innerHTML = d.records.map(r => `
      <div class="record">
        <div class="record-head"><h4>${esc(r.title)}</h4><span class="pill ${esc(r.status)}">${esc(r.status)}</span></div>
        <p><b>${esc(r.code || '')}</b> · ${esc(r.name)} · ${esc(r.phone)}<br>
        ${fmtDate(r.date)} at ${esc(r.time)} · with ${esc((stylists.find(s => s.id === r.stylist) || {}).name || r.stylist)} · ${rs(r.price)}${r.detail ? '<br>' + esc(r.detail) : ''}</p>
        <div class="row">
          <button onclick="setStatus('${r.id}','confirmed')">Confirm</button>
          <button onclick="setStatus('${r.id}','done')">Done</button>
          <button onclick="setStatus('${r.id}','cancelled')">Cancel</button>
          <button onclick="delRecord('${r.id}')">Delete</button>
        </div>
      </div>`).join('') || '<p class="muted">No bookings match.</p>';
  } catch (e) {
    $('records').innerHTML = `<p class="muted">${esc(e.message)}</p>`;
  }
}
async function setStatus(id, status) {
  try { await api('/records/' + id, { method: 'PATCH', body: JSON.stringify({ status }) }); toast('Booking ' + status); loadRecords(); loadStats(); }
  catch (e) { toast(e.message); }
}
async function delRecord(id) {
  try { await api('/records/' + id, { method: 'DELETE' }); toast('Booking deleted'); loadRecords(); loadStats(); }
  catch (e) { toast(e.message); }
}

async function loadStats() {
  try {
    const s = await api('/stats');
    $('heroStats').innerHTML = `
      <div><b>${services.length}</b><span>services on the menu</span></div>
      <div><b>${stylists.length}</b><span>expert stylists</span></div>
      <div><b>${s.total}</b><span>bookings in the database</span></div>`;
    $('dashStats').innerHTML = [
      ['Total bookings', s.total], ['New', s.byStatus.new || 0],
      ['Confirmed', s.byStatus.confirmed || 0], ['Done', s.byStatus.done || 0],
      ['Confirmed revenue', rs(s.revenue)],
    ].map(x => `<div><b>${x[1]}</b><span>${x[0]}</span></div>`).join('');
  } catch {}
}

(async function init() {
  try {
    const d = await api('/services');
    services = d.services; stylists = d.stylists; times = d.times;
    sel.serviceId = services[0].id; sel.stylist = stylists[0].id;
    sel.date = new Date().toISOString().slice(0, 10);
    renderServices(); renderStylists(); renderDays(); renderSummary();
    await loadAvailability();
  } catch (e) {
    $('serviceGrid').innerHTML = `<p class="muted">Could not load services: ${esc(e.message)}</p>`;
  }
  try {
    const me = await api('/auth/me');
    if (me.user) { loggedIn = true; $('meLine').textContent = `Logged in as ${me.user.name} (${me.user.email})`; loadRecords(); }
  } catch {}
  loadStats();
})();
