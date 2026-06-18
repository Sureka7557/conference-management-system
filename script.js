/* ══════════════════════════════════════════════════════════════
   NexusConf — script.js
   Dual-portal conference management system
   ══════════════════════════════════════════════════════════════ */

/* ─────────────────────────────────────────────
   UNSPLASH IMAGES — curated per category
───────────────────────────────────────────── */
const IMGS = {
  tech: [
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=720&q=80',
    'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=720&q=80',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=720&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=720&q=80',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=720&q=80',
  ],
  business: [
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=720&q=80',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=720&q=80',
    'https://images.unsplash.com/photo-1560439514-4e9645039924?w=720&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=720&q=80',
  ],
  science: [
    'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=720&q=80',
    'https://images.unsplash.com/photo-1532094349884-543559b5e8fa?w=720&q=80',
    'https://images.unsplash.com/photo-1614935151651-0bea6508db6b?w=720&q=80',
    'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=720&q=80',
  ],
  design: [
    'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=720&q=80',
    'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=720&q=80',
    'https://images.unsplash.com/photo-1509395062183-a6e40e71f1cc?w=720&q=80',
    'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=720&q=80',
  ],
  health: [
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=720&q=80',
    'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=720&q=80',
    'https://images.unsplash.com/photo-1544717305-996b815c338c?w=720&q=80',
  ],
  other: [
    'https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=720&q=80',
    'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=720&q=80',
    'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=720&q=80',
  ],
};

/**
 * Returns a consistent Unsplash image URL for a given event.
 * Uses the last characters of the event ID to pick deterministically.
 */
function eventImg(evt) {
  const pool = IMGS[evt.category] || IMGS.other;
  const seed = parseInt(evt.id.replace(/\D/g,'').slice(-4)||'0') % pool.length;
  return pool[Math.abs(seed)];
}

/* ─────────────────────────────────────────────
   STORAGE KEYS
───────────────────────────────────────────── */
const K = {
  USERS:   'nc_users',
  EVENTS:  'nc_events',
  REGS:    'nc_regs',
  SESSION: 'nc_session',
  THEME:   'nc_theme',
};

/* Storage helpers */
const LS  = { get:(k,d=[])=>{ try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch{return d} }, set:(k,v)=>localStorage.setItem(k,JSON.stringify(v)) };
const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,8);

/* DOM helpers */
const $  = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

/* ─────────────────────────────────────────────
   SEED DATA — runs once on first load
───────────────────────────────────────────── */
function seed() {
  /* Admin account */
  let users = LS.get(K.USERS);
  if (!users.find(u => u.email === 'admin@conf.com')) {
    users.push({ id:'admin-001', name:'Administrator', email:'admin@conf.com', password:'admin123', role:'admin', joined:new Date().toISOString() });
    LS.set(K.USERS, users);
  }

  /* Sample conference events */
  if (!LS.get(K.EVENTS).length) {
    const add = (mo, d) => { const dt = new Date(); dt.setMonth(dt.getMonth()+mo); dt.setDate(dt.getDate()+d); return dt.toISOString().slice(0,10); };
    LS.set(K.EVENTS, [
      { id:uid(), title:'AI & Machine Learning Summit',    category:'tech',     desc:'Explore the frontiers of AI with industry leaders, researchers and innovators from around the globe.',      date:add(0,18), time:'09:00', location:'San Francisco, Moscone Center',  capacity:500, createdAt:new Date().toISOString() },
      { id:uid(), title:'Global Fintech Forum',            category:'business', desc:'Where finance meets technology — deep dives into digital payments, blockchain and DeFi regulation.',        date:add(1,5),  time:'10:00', location:'New York, Javits Center',         capacity:300, createdAt:new Date().toISOString() },
      { id:uid(), title:'Climate Science Symposium',       category:'science',  desc:'Interdisciplinary discussions on climate modelling, renewable energy, and sustainable policy frameworks.', date:add(1,20), time:'08:30', location:'London, ExCeL',                   capacity:250, createdAt:new Date().toISOString() },
      { id:uid(), title:'UX & Product Design Week',        category:'design',   desc:'Hands-on workshops on human-centred design, design systems, and next-gen prototyping tools.',              date:add(2,3),  time:'09:30', location:'Amsterdam, Beurs van Berlage',    capacity:180, createdAt:new Date().toISOString() },
      { id:uid(), title:'Cybersecurity World Congress',    category:'tech',     desc:'Zero-trust architectures, threat intelligence, and live red-team vs blue-team labs.',                      date:add(2,14), time:'09:00', location:'Berlin, CityCube',                capacity:400, createdAt:new Date().toISOString() },
      { id:uid(), title:'Future of Health Summit',         category:'health',   desc:'Gene editing, AI diagnostics and the ethics of personalised medicine explored by world-class clinicians.',  date:add(2,25), time:'08:00', location:'Singapore, Sands Expo',           capacity:320, createdAt:new Date().toISOString() },
      { id:uid(), title:'Startup Founders Retreat',        category:'business', desc:'A 2-day immersive retreat for early-stage founders: pitching, fundraising, and go-to-market strategy.',   date:add(3,2),  time:'08:00', location:'Austin, TX',                      capacity:120, createdAt:new Date().toISOString() },
      { id:uid(), title:'Open Source Dev Conference',      category:'tech',     desc:'Celebrating open-source culture with talks on Rust, WebAssembly, and building thriving OSS communities.',  date:add(3,10), time:'10:00', location:'Prague, Congress Centre',         capacity:600, createdAt:new Date().toISOString() },
    ]);
  }
}

/* ─────────────────────────────────────────────
   PORTAL ENTRY — choose user or admin
───────────────────────────────────────────── */
let PORTAL = null; // 'user' | 'admin'
let ME     = null; // current logged-in user

function enterPortal(type) {
  PORTAL = type;
  show('screen-portal', false);
  if (type === 'user')  show('screen-user-auth');
  if (type === 'admin') show('screen-admin-auth');
}

function goBack() {
  ['screen-user-auth','screen-admin-auth','dash-user','dash-admin'].forEach(id => show(id, false));
  show('screen-portal');
}

/* ─────────────────────────────────────────────
   USER AUTH
───────────────────────────────────────────── */
function uSwitchTab(tab) {
  $('u-pane-login').classList.toggle('hidden', tab !== 'login');
  $('u-pane-reg').classList.toggle('hidden', tab !== 'register');
  $('u-tab-login').classList.toggle('active', tab === 'login');
  $('u-tab-reg').classList.toggle('active', tab === 'register');
}

function uLogin() {
  const email = $('ul-email').value.trim().toLowerCase();
  const pass  = $('ul-pass').value;
  const err   = $('ul-err');
  err.classList.add('hidden');

  if (!email || !pass) { showErr(err, 'Please fill in all fields.'); return; }

  const users = LS.get(K.USERS);
  const user  = users.find(u => u.email === email && u.password === pass && u.role === 'attendee');

  if (!user) { showErr(err, 'Incorrect email or password. Admin users must use the Admin Portal.'); return; }

  ME = user;
  LS.set(K.SESSION, { ...user, portal: 'user' });
  enterUserDash();
}

function uRegister() {
  const name  = $('ur-name').value.trim();
  const email = $('ur-email').value.trim().toLowerCase();
  const pass  = $('ur-pass').value;
  const err   = $('ur-err');
  err.classList.add('hidden');

  if (!name || !email || !pass) { showErr(err, 'All fields are required.'); return; }
  if (pass.length < 6)          { showErr(err, 'Password must be at least 6 characters.'); return; }
  if (!/\S+@\S+\.\S+/.test(email)) { showErr(err, 'Please enter a valid email address.'); return; }

  const users = LS.get(K.USERS);
  if (users.find(u => u.email === email)) { showErr(err, 'This email is already registered.'); return; }

  const newUser = { id:uid(), name, email, password:pass, role:'attendee', joined:new Date().toISOString() };
  users.push(newUser);
  LS.set(K.USERS, users);

  ME = newUser;
  LS.set(K.SESSION, { ...newUser, portal: 'user' });
  toast('Welcome to NexusConf, ' + name + '! 🎉', 'ok');
  enterUserDash();
}

/* ─────────────────────────────────────────────
   ADMIN AUTH
───────────────────────────────────────────── */
function aLogin() {
  const email = $('al-email').value.trim().toLowerCase();
  const pass  = $('al-pass').value;
  const err   = $('al-err');
  err.classList.add('hidden');

  if (!email || !pass) { showErr(err, 'Please fill in all fields.'); return; }

  const users = LS.get(K.USERS);
  const user  = users.find(u => u.email === email && u.password === pass && u.role === 'admin');

  if (!user) { showErr(err, 'Invalid admin credentials. Attendees must use the Attendee Portal.'); return; }

  ME = user;
  LS.set(K.SESSION, { ...user, portal: 'admin' });
  enterAdminDash();
}

/* ─────────────────────────────────────────────
   LOGOUT
───────────────────────────────────────────── */
function doLogout() {
  ME = null;
  localStorage.removeItem(K.SESSION);
  ['dash-user','dash-admin'].forEach(id => show(id, false));
  goBack();
}

/* ─────────────────────────────────────────────
   ENTER USER DASHBOARD
───────────────────────────────────────────── */
function enterUserDash() {
  show('screen-user-auth', false);
  show('dash-user');

  /* Set header info */
  const initial = (ME.name||'U')[0].toUpperCase();
  $('u-av').textContent   = initial;
  $('u-hav').textContent  = initial;
  $('u-uname').textContent = ME.name || 'User';
  $('u-hname').textContent = ME.name || 'User';

  renderBrowse();
}

/* View switcher — user */
function uView(id, el) {
  $$('#dash-user .dview').forEach(s => s.classList.add('hidden'));
  $$('#dash-user .sb-link').forEach(n => n.classList.remove('active'));
  $(id).classList.remove('hidden');
  el.classList.add('active');
  closeSidebar('sb-user','bd-user');
  if (id === 'uv-browse') renderBrowse();
  if (id === 'uv-mine')   renderMine();
}

/* ─────────────────────────────────────────────
   ENTER ADMIN DASHBOARD
───────────────────────────────────────────── */
function enterAdminDash() {
  show('screen-admin-auth', false);
  show('dash-admin');
  renderOverview();
  renderAdminEvents();
  renderAttendeesTable();
  fillAssignDropdowns();
}

/* View switcher — admin */
function aView(id, el) {
  $$('#dash-admin .dview').forEach(s => s.classList.add('hidden'));
  $$('#dash-admin .sb-link').forEach(n => n.classList.remove('active'));
  $(id).classList.remove('hidden');
  el.classList.add('active');
  closeSidebar('sb-admin','bd-admin');
  if (id === 'av-overview')  renderOverview();
  if (id === 'av-events')    renderAdminEvents();
  if (id === 'av-attendees') renderAttendeesTable();
  if (id === 'av-assign')    fillAssignDropdowns();
}

/* ─────────────────────────────────────────────
   USER: BROWSE EVENTS
───────────────────────────────────────────── */
function renderBrowse() {
  const q     = ($('u-search')?.value||'').toLowerCase();
  const cat   = $('u-cat')?.value || '';
  const regs  = LS.get(K.REGS);
  const myIds = regs.filter(r => r.userId === ME?.id).map(r => r.eventId);

  let evts = LS.get(K.EVENTS)
    .filter(e => {
      const mq = !q   || e.title.toLowerCase().includes(q) || (e.location||'').toLowerCase().includes(q);
      const mc = !cat || e.category === cat;
      return mq && mc;
    })
    .sort((a,b) => new Date(a.date)-new Date(b.date));

  const grid = $('browse-grid');
  grid.innerHTML = evts.length ? evts.map(e => userCard(e, regs, myIds)).join('') : emptyState('No events match your search.');
}

/* Build an attendee event card */
function userCard(e, allRegs, myIds) {
  const cnt   = allRegs.filter(r => r.eventId === e.id).length;
  const fill  = e.capacity ? Math.round((cnt/e.capacity)*100) : 0;
  const isReg = myIds.includes(e.id);
  const full  = e.capacity && cnt >= e.capacity && !isReg;

  return `
  <div class="evt-card c-${e.category}">
    <div class="evt-img">
      <img src="${eventImg(e)}" alt="${htmlEsc(e.title)}" loading="lazy"/>
      <div class="evt-img-shade"></div>
      <span class="evt-badge b-${e.category}">${capFirst(e.category)}</span>
      <span class="evt-img-date">📅 ${fmtDate(e.date)}</span>
    </div>
    <div class="evt-body">
      <div class="evt-title">${htmlEsc(e.title)}</div>
      <p class="evt-desc">${htmlEsc(e.desc||'')}</p>
      <div class="evt-meta">
        ${e.time ? `<div class="evt-meta-row"><span class="ico">🕐</span>${e.time}</div>` : ''}
        ${e.location ? `<div class="evt-meta-row"><span class="ico">📍</span>${htmlEsc(e.location)}</div>` : ''}
      </div>
      <div class="cap-row">
        <span class="cap-txt">${cnt}/${e.capacity||'∞'}</span>
        <div class="cap-bar"><div class="cap-fill" style="width:${fill}%"></div></div>
        <span class="cap-txt">${fill}%</span>
      </div>
      <div class="card-actions">
        ${isReg
          ? `<button class="btn-unregister" onclick="doUnreg('${e.id}')">✓ Registered · Cancel</button>`
          : `<button class="btn-register" onclick="doReg('${e.id}')" ${full?'disabled':''}>${full?'Event Full':'Register Now'}</button>`}
      </div>
    </div>
  </div>`;
}

/* Register for an event */
function doReg(evtId) {
  const regs = LS.get(K.REGS);
  if (regs.find(r => r.eventId === evtId && r.userId === ME.id)) return;
  const evt  = LS.get(K.EVENTS).find(e => e.id === evtId);
  if (!evt) return;
  if (evt.capacity && regs.filter(r => r.eventId === evtId).length >= evt.capacity) { toast('Sorry, this event is at full capacity.', 'err'); return; }
  regs.push({ id:uid(), eventId:evtId, userId:ME.id, registeredAt:new Date().toISOString() });
  LS.set(K.REGS, regs);
  toast('Registered for ' + evt.title + '! 🎉', 'ok');
  renderBrowse();
}

/* Cancel registration */
function doUnreg(evtId) {
  const regs = LS.get(K.REGS);
  const reg  = regs.find(r => r.eventId === evtId && r.userId === ME.id);
  if (!reg) return;
  LS.set(K.REGS, regs.filter(r => r.id !== reg.id));
  toast('Registration cancelled.', 'inf');
  renderBrowse();
  if (!$('uv-mine')?.classList.contains('hidden')) renderMine();
}

/* ─────────────────────────────────────────────
   USER: MY EVENTS
───────────────────────────────────────────── */
function renderMine() {
  const regs    = LS.get(K.REGS).filter(r => r.userId === ME?.id);
  const events  = LS.get(K.EVENTS);
  const allRegs = LS.get(K.REGS);
  const mine    = regs.map(r => events.find(e => e.id === r.eventId)).filter(Boolean);
  const grid    = $('mine-grid');
  grid.innerHTML = mine.length ? mine.map(e => userCard(e, allRegs, mine.map(x=>x.id))).join('') : emptyState("You haven't registered for any events yet. Browse available conferences to get started.");
}

/* ─────────────────────────────────────────────
   ADMIN: OVERVIEW
───────────────────────────────────────────── */
function renderOverview() {
  const events = LS.get(K.EVENTS);
  const users  = LS.get(K.USERS).filter(u => u.role === 'attendee');
  const regs   = LS.get(K.REGS);
  const fill   = fillRate(events, regs);

  /* Stats */
  $('a-stats').innerHTML = [
    { lbl:'Total Events',  val:events.length,  sub:'Conferences' },
    { lbl:'Attendees',     val:users.length,   sub:'Registered users' },
    { lbl:'Registrations', val:regs.length,    sub:'Event sign-ups' },
    { lbl:'Avg Fill Rate', val:fill+'%',       sub:'Capacity used' },
  ].map(s => `<div class="stat-card"><div class="stat-lbl">${s.lbl}</div><div class="stat-val">${s.val}</div><div class="stat-sub">${s.sub}</div></div>`).join('');

  /* Upcoming events */
  const upcoming = [...events].sort((a,b)=>new Date(a.date)-new Date(b.date)).slice(0,6);
  $('a-ov-events').innerHTML = upcoming.length
    ? upcoming.map(e => `<div class="mini-row"><div class="mini-dot" style="background:${catColor(e.category)}"></div><span class="mini-title">${htmlEsc(e.title)}</span><span class="mini-meta">${fmtDate(e.date)}</span></div>`).join('')
    : '<p style="color:var(--tc3);font-size:13px">No events yet.</p>';

  /* Recent registrations */
  const recent   = [...regs].sort((a,b)=>new Date(b.registeredAt)-new Date(a.registeredAt)).slice(0,6);
  const allUsers = LS.get(K.USERS);
  $('a-ov-regs').innerHTML = recent.length
    ? recent.map(r => {
        const u = allUsers.find(x=>x.id===r.userId);
        const e = events.find(x=>x.id===r.eventId);
        return u&&e ? `<div class="mini-row"><div class="mini-dot" style="background:var(--green)"></div><span class="mini-title">${htmlEsc(u.name)}</span><span class="mini-meta" title="${htmlEsc(e.title)}">${e.title.length>22?e.title.slice(0,22)+'…':htmlEsc(e.title)}</span></div>` : '';
      }).join('')
    : '<p style="color:var(--tc3);font-size:13px">No sign-ups yet.</p>';
}

function fillRate(events, regs) {
  if (!events.length) return 0;
  const total = events.reduce((s,e) => s + (e.capacity ? (regs.filter(r=>r.eventId===e.id).length/e.capacity) : 0), 0);
  return Math.round((total/events.length)*100);
}

/* ─────────────────────────────────────────────
   ADMIN: EVENTS (CRUD)
───────────────────────────────────────────── */
function renderAdminEvents() {
  const q    = ($('a-search')?.value||'').toLowerCase();
  const cat  = $('a-cat')?.value || '';
  const regs = LS.get(K.REGS);

  let evts = LS.get(K.EVENTS).filter(e => {
    const mq = !q   || e.title.toLowerCase().includes(q) || (e.location||'').toLowerCase().includes(q);
    const mc = !cat || e.category === cat;
    return mq && mc;
  });

  $('a-events-grid').innerHTML = evts.length
    ? evts.map(e => adminCard(e, regs.filter(r=>r.eventId===e.id).length)).join('')
    : emptyState('No events found. Click "Add Event" to create your first conference.');
}

/* Admin card with Edit/Delete actions */
function adminCard(e, cnt) {
  const fill = e.capacity ? Math.round((cnt/e.capacity)*100) : 0;
  return `
  <div class="evt-card c-${e.category}">
    <div class="evt-img">
      <img src="${eventImg(e)}" alt="${htmlEsc(e.title)}" loading="lazy"/>
      <div class="evt-img-shade"></div>
      <span class="evt-badge b-${e.category}">${capFirst(e.category)}</span>
      <span class="evt-img-date">📅 ${fmtDate(e.date)}</span>
    </div>
    <div class="evt-body">
      <div class="evt-title">${htmlEsc(e.title)}</div>
      <p class="evt-desc">${htmlEsc(e.desc||'No description.')}</p>
      <div class="evt-meta">
        ${e.time ? `<div class="evt-meta-row"><span class="ico">🕐</span>${e.time}</div>` : ''}
        ${e.location ? `<div class="evt-meta-row"><span class="ico">📍</span>${htmlEsc(e.location)}</div>` : ''}
      </div>
      <div class="cap-row">
        <span class="cap-txt">${cnt}/${e.capacity||'∞'} registered</span>
        <div class="cap-bar"><div class="cap-fill" style="width:${fill}%"></div></div>
        <span class="cap-txt">${fill}%</span>
      </div>
      <div class="card-actions">
        <button class="btn-edit-sm" onclick="openEvtModal('${e.id}')">✏ Edit</button>
        <button class="btn-del-sm"  onclick="openDelModal('${e.id}','${escAttr(e.title)}')">✕ Delete</button>
      </div>
    </div>
  </div>`;
}

/* ─────────────────────────────────────────────
   ADMIN: ATTENDEES TABLE
───────────────────────────────────────────── */
function renderAttendeesTable() {
  const users = LS.get(K.USERS).filter(u => u.role === 'attendee');
  const regs  = LS.get(K.REGS);
  const tbody = $('att-tbody');

  if (!users.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--tc3);padding:2.5rem">No attendees registered yet.</td></tr>';
    return;
  }

  tbody.innerHTML = users.map((u,i) => `
    <tr>
      <td style="color:var(--tc3)">${i+1}</td>
      <td><strong>${htmlEsc(u.name)}</strong></td>
      <td>${htmlEsc(u.email)}</td>
      <td><span style="background:var(--glass2);border:1px solid var(--bdr);border-radius:20px;padding:3px 10px;font-size:12px">${regs.filter(r=>r.userId===u.id).length}</span></td>
      <td>${fmtDate(u.joined?.slice(0,10))}</td>
    </tr>`).join('');
}

/* ─────────────────────────────────────────────
   ADMIN: ASSIGN
───────────────────────────────────────────── */
function fillAssignDropdowns() {
  const events = LS.get(K.EVENTS);
  const users  = LS.get(K.USERS).filter(u => u.role === 'attendee');

  $('asgn-evt').innerHTML = '<option value="">— Choose Event —</option>' +
    events.map(e => `<option value="${e.id}">${htmlEsc(e.title)}</option>`).join('');
  $('asgn-att').innerHTML = '<option value="">— Choose Attendee —</option>' +
    users.map(u => `<option value="${u.id}">${htmlEsc(u.name)} (${htmlEsc(u.email)})</option>`).join('');
  renderAssignList();
}

function renderAssignList() {
  const evtId = $('asgn-evt').value;
  const el    = $('assign-chips');
  if (!evtId) { el.innerHTML = '<p style="color:var(--tc3);font-size:13px;padding-top:.25rem">Select an event above to see its registrations.</p>'; return; }
  const regs  = LS.get(K.REGS).filter(r => r.eventId === evtId);
  const users = LS.get(K.USERS);
  if (!regs.length) { el.innerHTML = '<p style="color:var(--tc3);font-size:13px;padding-top:.25rem">No attendees assigned to this event yet.</p>'; return; }
  el.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:.5rem">' +
    regs.map(r => {
      const u = users.find(x => x.id === r.userId);
      return u ? `<span class="chip">${htmlEsc(u.name)}<button class="chip-rm" onclick="removeAssignment('${r.id}')">✕</button></span>` : '';
    }).join('') + '</div>';
}

function doAssign() {
  const evtId = $('asgn-evt').value;
  const attId = $('asgn-att').value;
  if (!evtId || !attId) { toast('Please select both an event and an attendee.', 'err'); return; }
  const regs = LS.get(K.REGS);
  if (regs.find(r => r.eventId === evtId && r.userId === attId)) { toast('This attendee is already registered for this event.', 'err'); return; }
  const evt  = LS.get(K.EVENTS).find(e => e.id === evtId);
  if (evt?.capacity && regs.filter(r=>r.eventId===evtId).length >= evt.capacity) { toast('This event is at full capacity.', 'err'); return; }
  regs.push({ id:uid(), eventId:evtId, userId:attId, registeredAt:new Date().toISOString() });
  LS.set(K.REGS, regs);
  renderAssignList();
  toast('Attendee successfully assigned! ✓', 'ok');
}

function removeAssignment(regId) {
  LS.set(K.REGS, LS.get(K.REGS).filter(r => r.id !== regId));
  renderAssignList();
  toast('Assignment removed.', 'inf');
}

/* ─────────────────────────────────────────────
   EVENT MODAL — Add / Edit
───────────────────────────────────────────── */
function openEvtModal(evtId = null) {
  ['m-id','m-title','m-desc','m-date','m-time','m-loc','m-cap'].forEach(id => $(id).value='');
  $('m-cat').value = 'tech';
  $('m-err').classList.add('hidden');

  if (evtId) {
    const e = LS.get(K.EVENTS).find(x => x.id === evtId);
    if (!e) return;
    $('modal-title').textContent = 'Edit Event';
    $('m-id').value    = e.id;
    $('m-title').value = e.title;
    $('m-desc').value  = e.desc || '';
    $('m-date').value  = e.date;
    $('m-time').value  = e.time || '';
    $('m-loc').value   = e.location || '';
    $('m-cap').value   = e.capacity || '';
    $('m-cat').value   = e.category || 'tech';
  } else {
    $('modal-title').textContent = 'Add New Event';
  }
  $('evt-modal').classList.remove('hidden');
}

function closeEvtModal() { $('evt-modal').classList.add('hidden'); }
function closeEvtBg(e) { if (e.target === e.currentTarget) closeEvtModal(); }

function saveEvt() {
  const id    = $('m-id').value;
  const title = $('m-title').value.trim();
  const date  = $('m-date').value;
  const err   = $('m-err');
  err.classList.add('hidden');

  if (!title) { showErr(err, 'Event title is required.'); return; }
  if (!date)  { showErr(err, 'Event date is required.'); return; }

  let events = LS.get(K.EVENTS);
  const data = {
    title, date,
    desc:     $('m-desc').value.trim(),
    time:     $('m-time').value,
    location: $('m-loc').value.trim(),
    capacity: parseInt($('m-cap').value)||0,
    category: $('m-cat').value,
  };

  if (id) {
    events = events.map(e => e.id === id ? {...e,...data} : e);
    toast('Event updated successfully ✓', 'ok');
  } else {
    events.push({ id:uid(), ...data, createdAt:new Date().toISOString() });
    toast('Event created successfully! ✓', 'ok');
  }

  LS.set(K.EVENTS, events);
  closeEvtModal();
  renderAdminEvents();
  fillAssignDropdowns();
}

/* ─────────────────────────────────────────────
   DELETE MODAL
───────────────────────────────────────────── */
let PENDING_DEL = null;

function openDelModal(id, title) {
  PENDING_DEL = id;
  $('del-txt').innerHTML = `Are you sure you want to delete <strong>${htmlEsc(title)}</strong>?<br><br>This will also remove all ${LS.get(K.REGS).filter(r=>r.eventId===id).length} registration(s) for this event. This action cannot be undone.`;
  $('del-modal').classList.remove('hidden');
}
function closeDel() { $('del-modal').classList.add('hidden'); PENDING_DEL = null; }
function closeDelBg(e) { if (e.target === e.currentTarget) closeDel(); }

function confirmDel() {
  if (!PENDING_DEL) return;
  LS.set(K.EVENTS, LS.get(K.EVENTS).filter(e => e.id !== PENDING_DEL));
  LS.set(K.REGS,   LS.get(K.REGS).filter(r => r.eventId !== PENDING_DEL));
  closeDel();
  renderAdminEvents();
  fillAssignDropdowns();
  toast('Event deleted.', 'inf');
}

/* ─────────────────────────────────────────────
   THEME
───────────────────────────────────────────── */
function toggleTheme() {
  const cur  = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  LS.set(K.THEME, next);
  updateThemeIcons(next);
}
function updateThemeIcons(t) {
  ['portal-theme-icon','u-theme-icon','a-theme-icon'].forEach(id => {
    const el = $(id);
    if (el) el.textContent = t === 'dark' ? '☀' : '🌙';
  });
}

/* ─────────────────────────────────────────────
   SIDEBAR (mobile)
───────────────────────────────────────────── */
function openSidebar(sbId, bdId) {
  $(sbId).classList.add('open');
  $(bdId).classList.add('open');
}
function closeSidebar(sbId, bdId) {
  $(sbId)?.classList.remove('open');
  $(bdId)?.classList.remove('open');
}

/* ─────────────────────────────────────────────
   TOAST NOTIFICATIONS
───────────────────────────────────────────── */
let toastTimer = null;
function toast(msg, type='inf') {
  const el = $('toast');
  el.textContent = msg;
  el.className   = 'toast ' + type;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3800);
}

/* ─────────────────────────────────────────────
   UTILITY FUNCTIONS
───────────────────────────────────────────── */
function show(id, visible=true) { $(id)?.classList.toggle('hidden', !visible) }
function showErr(el, msg) { el.textContent=msg; el.classList.remove('hidden') }

function emptyState(msg) {
  return `<div class="empty-state" style="grid-column:1/-1"><span class="empty-state-icon">◷</span><p>${htmlEsc(msg)}</p></div>`;
}

function fmtDate(s) {
  if (!s) return '—';
  return new Date(s+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
}

function capFirst(s) { return s ? s[0].toUpperCase()+s.slice(1) : '' }
function htmlEsc(s)  { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') }
function escAttr(s)  { return String(s||'').replace(/'/g,"\\'") }

/* Category dot colour */
function catColor(cat) {
  return {tech:'#6366f1',business:'#f59e0b',science:'#34d399',design:'#8b5cf6',health:'#f87171',other:'#94a3b8'}[cat]||'#94a3b8';
}

/* ─────────────────────────────────────────────
   INITIALISE
───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  /* Apply saved theme */
  const savedTheme = LS.get(K.THEME, 'dark');
  const theme = typeof savedTheme === 'string' ? savedTheme : 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcons(theme);

  /* Populate sample data */
  seed();

  /* Restore active session */
  const session = LS.get(K.SESSION, null);
  if (session?.id) {
    ME = session;
    if (session.portal === 'admin' && session.role === 'admin') {
      show('screen-portal', false);
      enterAdminDash();
    } else if (session.portal === 'user' && session.role === 'attendee') {
      show('screen-portal', false);
      enterUserDash();
    }
  }
});
