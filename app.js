import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const sb = createClient('https://olddthgdwylognkpptys.supabase.co', 'sb_publishable_Ooq78KXINnNwDplbAwKNhA__5nw8Q3i');

// ---------- content ----------
const MOODS = [
  ['😊', 'happy'], ['🥰', 'loved'], ['😌', 'calm'], ['💭', 'random'], ['😴', 'tired'],
  ['😔', 'low'], ['😢', 'sad'], ['😤', 'annoyed'], ['😰', 'anxious'], ['🤯', 'overwhelmed'],
];
const SOS = [
  ['need-you', '🫶', 'Need you'], ['hug', '🤗', 'Need a hug'], ['food', '🍫', 'Need food'],
  ['call', '📞', 'Call me'], ['space', '🌙', 'Need space'], ['missing', '🥺', 'Missing you'],
];
const REACTS = ['💗', '🫂', '🥺', '😂', 'I hear you', 'I’m here'];
const CATS = {
  date: { e: '💡', name: 'Date ideas', one: 'date idea', ph: 'Picnic on the roof at sunset…' },
  cafe: { e: '☕', name: 'Cafés', one: 'café', ph: 'That café with the swing seats…' },
  song: { e: '🎶', name: 'Drive songs', one: 'song', ph: 'Song for our next long drive…' },
  place: { e: '🗺️', name: 'Places', one: 'place', ph: 'Somewhere we have to go…' },
};
const PHASES = {
  menstrual: {
    name: 'D-day', color: '#e2437a',
    her: 'Go slow today. Warmth, rest and your favourite comfort food. You’re allowed to do less.',
    him: ['Bring a hot water bag and her comfort snack', 'Make the plans yourself so she doesn’t have to decide', 'Extra patience, zero period jokes', 'Check in once, then just be there'],
  },
  follicular: {
    name: 'Follicular', color: '#f59ab8',
    her: 'Your energy is coming back. A lovely week to start something new.',
    him: ['Plan something new: a café, a walk, a little adventure', 'She may feel more social and playful', 'A good time for deep talks and future plans'],
  },
  ovulation: {
    name: 'Ovulation', color: '#f2b84b',
    her: 'You’re glowing. Confidence and energy are at their peak.',
    him: ['Compliment her, it’ll land extra well now', 'Go out, dress up, make plans', 'Be present and a little flirty'],
  },
  luteal: {
    name: 'Luteal', color: '#b47b97',
    her: 'Slower, cosier days. Feelings can run bigger, and that’s okay.',
    him: ['Mood shifts are normal, don’t take them personally', 'Cravings are real, keep her favourites around', 'Ask “want advice, or want me to just listen?”', 'Low-key plans: movie night and cuddles'],
  },
};
const QUESTIONS = [
  'What’s a small thing that instantly makes your day better?',
  'What’s a memory of us you replay in your head?',
  'What’s something you’ve never told anyone but kind of want to?',
  'When do you feel most loved by me?',
  'What’s one thing you wish I understood better about you?',
  'What’s your comfort movie or show, and why?',
  'If we could teleport anywhere tonight, where would we go?',
  'What’s something you’re secretly proud of?',
  'What’s a fear you’ve had since you were little?',
  'What does your perfect lazy Sunday look like?',
  'What song reminds you of us?',
  'What’s been on your mind a lot lately?',
  'What’s one thing I do that you find cute?',
  'What’s a dream you’ve never said out loud?',
  'What’s the best compliment you’ve ever received?',
  'What would you want our life to look like in five years?',
  'What’s a food you could eat every day forever?',
  'What makes you feel safe?',
  'What’s something small I can do this week that would mean a lot?',
  'What did little-you want to be when she grew up?',
  'What’s a habit of yours you’d like to change?',
  'What’s your love language, honestly?',
  'What’s a moment you felt really proud of me?',
  'Who do you feel closest to right now, and why?',
  'What’s a place that feels like home to you?',
  'What annoyed you recently that you didn’t mention?',
  'What do you need more of in your life right now?',
  'What’s a tiny tradition you’d like us to start?',
  'What’s your favourite thing about yourself?',
  'What was the moment you knew you liked me?',
  'What’s something you want to learn this year?',
  'What’s the most “you” thing you’ve ever done?',
  'What are you looking forward to?',
  'How do you like to be comforted when you’re sad?',
  'What’s a date you’d love to go on that we haven’t yet?',
  'What’s your favourite smell, and what does it remind you of?',
  'If today had a colour, what would it be?',
  'What would you tell your younger self?',
  'What’s a gift you’d secretly love to get?',
  'What made you smile today?',
];

// ---------- state ----------
const S = {
  session: null, me: null, partner: null, tab: 'home', lastTab: null,
  entries: [], replies: [], cycles: [], sos: [], notes: [], answers: [], someday: [], settings: {},
  drafts: {}, compose: { mood: null, want_reply: false, is_private: false },
  authMode: 'signin', authRole: 'her', authErr: '', sheet: null, openReply: null,
  noteIdx: null, seenThoughts: Number(localStorage.getItem('seenThoughts') || 0),
  sdCat: 'all', sdAddCat: 'date', picked: null, spinning: false, showDone: false, preview: false,
};

// ---------- utils ----------
const $app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNum = (s) => { const [y, m, d] = s.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); };
const today = () => ymd();
const fmtDate = (s, opts = { day: 'numeric', month: 'short' }) => new Date(s + 'T00:00').toLocaleDateString(undefined, opts);
function ago(ts) {
  const s = (Date.now() - new Date(ts)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}
function dayLabel(ts) {
  const d = dayNum(ymd(new Date(ts))), t = dayNum(today());
  if (d === t) return 'Today';
  if (d === t - 1) return 'Yesterday';
  return new Date(ts).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
}
// preview mode: he sees the app exactly as she does (nothing is saved)
const myId = () => (S.preview ? S.partner?.id ?? '__her__' : S.me.id);
const myName = () => (S.preview ? S.partner?.name || 'love' : S.me.name);
const nameOf = (id) => (id === myId() ? 'You' : S.preview ? (id === S.me.id ? S.me.name : 'Them') : S.partner?.id === id ? S.partner.name : 'Them');
const isHer = () => S.preview || S.me?.role === 'her';
const herName = () => (isHer() ? myName() : S.partner?.name || 'her');
const partnerName = () => (S.preview ? S.me.name : S.partner?.name || (isHer() ? 'him' : 'her'));
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2400);
}
function hearts(set = ['💗', '💖', '🌸', '💕']) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'hearts';
  for (let i = 0; i < 14; i++) {
    const h = document.createElement('span');
    h.textContent = set[i % set.length];
    h.style.left = Math.random() * 100 + 'vw';
    h.style.animationDelay = Math.random() * 0.5 + 's';
    box.appendChild(h);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 2800);
}
const questionFor = (d) => QUESTIONS[((dayNum(d) % QUESTIONS.length) + QUESTIONS.length) % QUESTIONS.length];
const bothAnswered = (d) => S.answers.filter((a) => a.question_date === d).length === 2;
function streak() {
  let n = 0, t = dayNum(today());
  if (!bothAnswered(today())) t -= 1;
  const set = new Set(S.answers.map((a) => a.question_date).filter(bothAnswered).map(dayNum));
  while (set.has(t)) { n++; t--; }
  return n;
}
function nextBday(mmdd) {
  if (!mmdd) return null;
  const [m, d] = mmdd.split('-').map(Number), now = new Date();
  let y = now.getFullYear();
  if (dayNum(ymd(new Date(y, m - 1, d))) < dayNum(today())) y++;
  return { days: dayNum(ymd(new Date(y, m - 1, d))) - dayNum(today()), date: new Date(y, m - 1, d) };
}
const myRole = () => (S.preview ? 'her' : S.me.role);
function bdays() {
  return ['her', 'him'].map((role) => {
    const nb = nextBday(S.settings[role + '_birthday']);
    if (!nb) return null;
    const mine = role === myRole();
    const name = mine ? 'You' : partnerName();
    return { role, mine, name, ...nb };
  }).filter(Boolean).sort((a, b) => a.days - b.days);
}
function bdayBlock() {
  const list = bdays();
  if (!list.length) return '';
  let html = '';
  for (const b of list.filter((x) => x.days === 0)) {
    html += `<div class="bday-today"><div class="cake">🎂</div><h2>${b.mine ? `Happy birthday, <em>${esc(myName())}</em>!` : `It’s ${esc(b.name)}’s <em>birthday</em>!`}</h2><p>${b.mine ? `${esc(partnerName())} loves you more than any cake.` : `Make today all about ${b.role === 'her' ? 'her' : 'him'}.`}</p></div>`;
  }
  const rest = list.filter((x) => x.days > 0);
  if (rest.length) html += `<div class="bdays">${rest.map((b) => `<div class="bday ${b.days <= 7 ? 'soon' : ''}">
      <div class="lbl">${b.mine ? 'Your birthday' : `${esc(b.name)}’s birthday`}</div>
      <div class="n">${b.days}<span>${b.days === 1 ? 'day' : 'days'}</span></div>
      <div class="when">${b.date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}${!b.mine && b.days <= 30 ? '<br>Plan something 🎁' : ''}</div>
    </div>`).join('')}</div>`;
  return html;
}
const daysTogether = () => (S.settings.together_since ? dayNum(today()) - dayNum(S.settings.together_since) : null);

// ---------- cycle ----------
function cycleInfo() {
  const starts = S.cycles.map((c) => c.start_date).sort().reverse();
  if (!starts.length) return null;
  const gaps = [];
  for (let i = 0; i < starts.length - 1 && gaps.length < 6; i++) {
    const g = dayNum(starts[i]) - dayNum(starts[i + 1]);
    if (g >= 21 && g <= 45) gaps.push(g);
  }
  const len = gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : 28;
  const periodLen = 5, ov = len - 14;
  const phaseOf = (day) => (day <= periodLen ? 'menstrual' : day < ov - 1 ? 'follicular' : day <= ov + 1 ? 'ovulation' : 'luteal');
  const day = dayNum(today()) - dayNum(starts[0]) + 1;
  const nextIn = len - day + 1;
  return { day, len, phase: phaseOf(Math.min(day, len)), phaseOf, nextIn, late: day > len, pms: day <= len && nextIn <= 5 && day > ov + 1 };
}
function ringSVG(c) {
  const R = 118, cx = 140, cy = 140, n = c.len, gap = 0.022;
  let out = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 + gap, a1 = ((i + 1) / n) * Math.PI * 2 - gap;
    const x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0), x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
    const ph = c.phaseOf(i + 1);
    const past = i + 1 <= Math.min(c.day, n);
    out += `<path d="M${x0.toFixed(2)} ${y0.toFixed(2)} A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}" stroke="${PHASES[ph].color}" stroke-width="18" stroke-linecap="butt" fill="none" opacity="${past ? 1 : 0.28}"/>`;
  }
  const d = Math.min(c.day, n) - 0.5;
  const am = (d / n) * Math.PI * 2;
  out += `<circle cx="${(cx + R * Math.cos(am)).toFixed(2)}" cy="${(cy + R * Math.sin(am)).toFixed(2)}" r="15" fill="#fff" stroke="${PHASES[c.phase].color}" stroke-width="5"/>`;
  return `<svg viewBox="0 0 280 280" aria-hidden="true">${out}</svg>`;
}

// ---------- data ----------
async function loadAll() {
  const q = (t) => sb.from(t).select('*');
  const [p, e, r, c, s, n, a, sd, st] = await Promise.all([
    q('profiles'),
    q('entries').order('created_at', { ascending: false }).limit(200),
    q('replies').order('created_at'),
    q('cycle_logs').order('start_date', { ascending: false }),
    q('sos').order('created_at', { ascending: false }).limit(30),
    q('love_notes').order('created_at', { ascending: false }),
    q('answers').order('question_date', { ascending: false }).limit(120),
    q('someday').order('created_at', { ascending: false }),
    q('space_settings').maybeSingle(),
  ]);
  const profiles = p.data || [];
  S.me = profiles.find((x) => x.id === S.session.user.id) || null;
  S.partner = profiles.find((x) => x.id !== S.session.user.id) || null;
  S.entries = e.data || []; S.replies = r.data || []; S.cycles = c.data || [];
  S.sos = s.data || []; S.notes = n.data || []; S.answers = a.data || [];
  S.someday = sd.data || []; S.settings = st.data || {};
}

let reloadTimer;
function subscribe() {
  sb.channel('all')
    .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
      if (payload.eventType === 'INSERT' && payload.new?.author && payload.new.author !== S.me?.id) notifyIncoming(payload.table, payload.new);
      clearTimeout(reloadTimer);
      reloadTimer = setTimeout(async () => { if (S.spinning) return; await loadAll(); render(); }, 250);
    })
    .subscribe();
}
function notifyIncoming(table, row) {
  const who = partnerName();
  let msg = null;
  if (table === 'sos') { const s = SOS.find((x) => x[0] === row.kind); msg = `${s?.[1] || '💗'} ${who}: ${s?.[2] || 'needs you'}`; }
  else if (table === 'entries') msg = `💭 ${who} wrote something`;
  else if (table === 'replies') msg = `💬 ${who} replied`;
  else if (table === 'answers') msg = `💞 ${who} answered today’s question`;
  else if (table === 'love_notes') msg = `💌 A new note for you`;
  else if (table === 'someday') msg = `${CATS[row.category]?.e || '✨'} ${who} added “${row.title}”`;
  if (!msg) return;
  toast(msg);
  if (table === 'sos' && navigator.vibrate) navigator.vibrate([200, 100, 200]);
  if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
    try { new Notification('Our Little Space', { body: msg, icon: '/icons/icon-192.png' }); } catch {}
  }
}

// ---------- views ----------
function viewAuth() {
  const up = S.authMode === 'signup';
  return `<div class="auth">
    <h1>Our little <em>space</em></h1>
    <p class="lede">Somewhere to be heard, every single day.</p>
    <div class="seg">
      <button data-act="authmode" data-v="signin" class="${!up ? 'on' : ''}">Sign in</button>
      <button data-act="authmode" data-v="signup" class="${up ? 'on' : ''}">Create account</button>
    </div>
    <form id="authform">
      ${up ? `
        <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" required maxlength="40" placeholder="What should we call you?" /></div>
        <div class="field"><label>I am</label>
          <div class="roles">
            <button type="button" class="role ${S.authRole === 'her' ? 'on' : ''}" data-act="role" data-v="her"><span class="e">🌷</span>Her</button>
            <button type="button" class="role ${S.authRole === 'him' ? 'on' : ''}" data-act="role" data-v="him"><span class="e">🧸</span>Him</button>
          </div>
        </div>` : ''}
      <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" required autocomplete="email" /></div>
      <div class="field"><label for="f-pw">Password</label><input id="f-pw" name="password" type="password" required minlength="6" autocomplete="${up ? 'new-password' : 'current-password'}" /></div>
      <div class="err" role="alert">${esc(S.authErr)}</div>
      <button class="btn block" type="submit">${up ? 'Create our space' : 'Come in'}</button>
    </form>
  </div>`;
}

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Hello' : h < 21 ? 'Good evening' : 'Goodnight';
}

function viewHome() {
  const dt = daysTogether();
  let html = `<header class="hd"><div class="hd-row">
    <div><h1>${greeting()},<br><em>${esc(myName())}</em></h1>
      <p class="sub">${S.partner ? (isHer() ? `${esc(partnerName())} is thinking of you.` : `Here’s how ${esc(herName())} is doing.`) : 'Waiting for your person to join.'}</p></div>
    ${dt != null && dt >= 0 ? `<div class="together"><b>${dt.toLocaleString()}</b><span>days together</span></div>` : ''}
  </div></header>`;

  html += bdayBlock();

  S.sos.filter((s) => !s.seen && s.author !== myId()).forEach((s) => {
    const k = SOS.find((x) => x[0] === s.kind) || ['', '💗', s.kind];
    html += `<div class="alert" role="status"><div class="e">${k[1]}</div><div class="grow"><b>${esc(partnerName())}: ${k[2]}</b>${s.note ? `<br>${esc(s.note)}` : ''}<br><small>${ago(s.created_at)}</small></div><button class="btn sm" data-act="sosseen" data-id="${s.id}">On my way</button></div>`;
  });

  if (isHer()) {
    const notes = S.notes.filter((n) => n.author !== myId());
    if (notes.length) {
      if (S.noteIdx == null || S.noteIdx >= notes.length) S.noteIdx = Math.floor(Math.random() * notes.length);
      html += `<div class="note" data-act="nextnote" role="button" tabindex="0"><div class="hand">${esc(notes[S.noteIdx].body)}</div><div class="from">— ${esc(partnerName())}</div>${notes.length > 1 ? '<div class="hint">tap for another note</div>' : ''}</div>`;
    }
  }

  html += cycleBlock();

  html += `<div class="sec"><h2>${isHer() ? 'Tell him what you need' : 'Send her a signal'}</h2></div>
    <div class="signals">${SOS.map(([k, e, l]) => `<button class="sig" data-act="sos" data-v="${k}"><span class="e">${e}</span>${l}</button>`).join('')}</div>
    ${mySosStatus()}`;

  if (!isHer()) {
    const waiting = S.entries.filter((e) => e.author !== myId() && e.want_reply && !S.replies.some((r) => r.entry_id === e.id && r.author === myId()));
    if (waiting.length) html += `<div class="callout"><div class="e">💬</div><div class="grow"><b>${esc(herName())} wants to hear from you.</b><br><span class="small">${waiting.length} thought${waiting.length > 1 ? 's' : ''} waiting for a reply.</span></div><button class="btn sm" data-act="tab" data-v="thoughts">Reply</button></div>`;
  }
  if (!S.answers.some((a) => a.question_date === today() && a.author === myId())) {
    html += `<div class="callout" data-act="tab" data-v="question" role="button" tabindex="0"><div class="e">💞</div><div class="grow"><b>Today’s question</b><br><span class="small">${esc(questionFor(today()))}</span></div></div>`;
  }
  const openIdeas = S.someday.filter((s) => !s.done_at && s.category !== 'song').length;
  if (openIdeas >= 2) html += `<div class="callout" data-act="tab" data-v="someday" role="button" tabindex="0"><div class="e">🎟️</div><div class="grow"><b>${openIdeas} ideas saved for someday</b><br><span class="small">Let fate pick your next date.</span></div></div>`;
  if ('Notification' in window && Notification.permission === 'default') {
    html += `<div class="callout"><div class="e">🔔</div><div class="grow small">Get a ping when ${esc(partnerName())} writes or needs you.</div><button class="btn sm soft" data-act="notif">Turn on</button></div>`;
  }
  return html;
}

function cycleBlock() {
  const c = cycleInfo();
  if (!c) {
    return `<div class="panel" style="text-align:center;padding:30px 22px">
      <div style="font-size:40px">🌸</div>
      <h2 style="font-size:28px;margin:8px 0">${isHer() ? 'Track your cycle' : 'Her cycle'}</h2>
      <p class="muted">${isHer() ? 'Add the day your last period started, and this will show which phase you’re in.' : `Once ${esc(herName())} adds her cycle, you’ll see her phase here, with ideas for how to be there for her.`}</p>
      ${isHer() ? `<div class="ring-cta"><button class="btn" data-act="openlog">Add my last period</button></div>` : ''}</div>`;
  }
  const P = PHASES[c.phase];
  let next = c.late ? `Period expected ${c.day - c.len} day${c.day - c.len === 1 ? '' : 's'} ago` : c.phase === 'menstrual' ? `Day ${c.day} of your period` : `Period in about ${c.nextIn} day${c.nextIn === 1 ? '' : 's'}`;
  if (!isHer() && c.phase === 'menstrual') next = `Day ${c.day} of her period`;
  let html = `<div class="panel" style="padding-top:24px">
    <div class="ring-wrap">${ringSVG(c)}
      <div class="ring-center"><div class="day">Day ${c.day} of ${c.len}</div><div class="phase p-${c.phase}">${P.name}</div><div class="next">${next}</div></div>
    </div>
    ${isHer() ? `<p class="ring-msg">${P.her}</p>` : c.pms ? `<p class="ring-msg">Her period is close. Be extra gentle this week.</p>` : ''}
    <div class="ring-legend">${Object.values(PHASES).map((p) => `<span><i style="background:${p.color}"></i>${p.name}</span>`).join('')}</div>
    ${isHer() && (c.phase !== 'menstrual' || c.late) ? `<div class="ring-cta"><button class="btn soft" data-act="periodtoday">🩸 My period started today</button></div>` : ''}
  </div>`;
  if (!isHer()) html += `<div class="sec"><h2>How to be there today</h2></div><div class="panel"><ul class="tips">${P.him.map((t) => `<li>${t}</li>`).join('')}</ul></div>`;
  return html;
}

function mySosStatus() {
  const mine = S.sos.find((s) => s.author === myId());
  if (!mine || Date.now() - new Date(mine.created_at) > 6 * 3600e3) return '';
  const k = SOS.find((x) => x[0] === mine.kind) || ['', '💗', mine.kind];
  return `<p class="sig-status">You sent “${k[2]}” ${ago(mine.created_at)}. ${mine.seen ? `${esc(partnerName())} is on it 💗` : 'Not seen yet.'}</p>`;
}

function viewThoughts() {
  const c = S.compose;
  let html = `<header class="hd"><h1>${isHer() ? 'Say it <em>out loud</em>' : `On her <em>mind</em>`}</h1>
    <p class="sub">${isHer() ? 'Vent, ramble, overthink. Everything is welcome here.' : `Everything ${esc(herName())} has shared with you.`}</p></header>`;
  html += `<div class="panel">
    <textarea class="write" data-draft="thought" aria-label="Write a thought" placeholder="${isHer() ? 'What’s on your mind, love?' : 'Write something for her…'}" maxlength="5000">${esc(S.drafts.thought || '')}</textarea>
    <div class="chips" role="group" aria-label="Mood">${MOODS.map(([e, m]) => `<button class="chip ${c.mood === m ? 'on' : ''}" data-act="mood" data-v="${m}">${e} ${m}</button>`).join('')}</div>
    <div class="opts">
      <button class="opt ${!c.want_reply && !c.is_private ? 'on' : ''}" data-act="want" data-v="0">🤍 Just listen</button>
      <button class="opt ${c.want_reply ? 'on' : ''}" data-act="want" data-v="1">💬 Reply to me</button>
      <button class="opt ${c.is_private ? 'on' : ''}" data-act="priv">🔒 Only me</button>
    </div>
    <button class="btn block" data-act="post">${c.is_private ? 'Keep it private' : 'Let it out'}</button>
  </div>`;
  if (!S.entries.length) return html + `<div class="empty"><span class="e">🌷</span><p>Nothing here yet. The first thought is always the hardest.</p></div>`;
  html += '<div class="feed">';
  let last = '';
  for (const e of S.entries) {
    const lbl = dayLabel(e.created_at);
    if (lbl !== last) { html += `<div class="day-label">${lbl}</div>`; last = lbl; }
    html += entryCard(e);
  }
  return html + '</div>';
}

function entryCard(e) {
  const mood = MOODS.find((m) => m[1] === e.mood);
  const reps = S.replies.filter((r) => r.entry_id === e.id);
  const mine = e.author === myId();
  const flag = e.is_private ? '<span class="flag">🔒 Only you</span>' : e.want_reply ? '<span class="flag ask">Wants a reply</span>' : '<span class="flag">Just listen</span>';
  return `<article class="entry ${mine ? 'mine' : 'theirs'} ${e.is_private ? 'private' : ''}">
    <div class="top">${mood ? `<span class="mood" title="${mood[1]}">${mood[0]}</span>` : ''}<div><div class="who">${esc(nameOf(e.author))}</div><div class="when">${ago(e.created_at)}${mood ? `, feeling ${mood[1]}` : ''}</div></div>${flag}</div>
    ${mine ? `<button class="del" data-act="delentry" data-id="${e.id}" aria-label="Delete thought">×</button>` : ''}
    <div class="text">${esc(e.body)}</div>
    ${reps.length ? `<div class="replies">${reps.map((r) => `<div class="bubble ${r.author === myId() ? 'me' : ''} ${r.emoji && !r.body ? 'emoji' : ''}">${r.emoji ? esc(r.emoji) + ' ' : ''}${esc(r.body || '')}</div>`).join('')}</div>` : ''}
    ${!e.is_private ? `<div class="reacts">${(mine ? [] : REACTS).map((q) => `<button class="react" data-act="quick" data-id="${e.id}" data-v="${esc(q)}">${esc(q)}</button>`).join('')}<button class="react" data-act="openreply" data-id="${e.id}">✍️ Reply</button></div>
      ${S.openReply === e.id ? `<div class="reply-box"><input data-draft="reply-${e.id}" aria-label="Reply" value="${esc(S.drafts['reply-' + e.id] || '')}" placeholder="Say something sweet…" maxlength="2000" /><button class="btn" data-act="sendreply" data-id="${e.id}">Send</button></div>` : ''}` : ''}
  </article>`;
}

function viewSomeday() {
  const open = S.someday.filter((s) => !s.done_at);
  const done = S.someday.filter((s) => s.done_at).sort((a, b) => b.done_at.localeCompare(a.done_at));
  const pool = open.filter((s) => s.category !== 'song');
  const picked = S.someday.find((s) => s.id === S.picked);
  let html = `<header class="hd"><h1>Let’s do this <em>someday</em></h1><p class="sub">Cafés, drive songs and ridiculous date ideas, saved by both of you.</p></header>`;
  html += `<section class="pick">
    <div class="lbl">${picked && !S.spinning ? 'Your next date' : 'Can’t decide?'}</div>
    <div class="slot ${S.spinning ? 'spin' : picked ? 'land' : ''}" id="slot">${picked ? `${CATS[picked.category].e} ${esc(picked.title)}` : pool.length ? 'Let fate choose' : 'Add a few ideas first'}</div>
    <div class="row">
      ${picked && !S.spinning
        ? `<button class="btn" data-act="didit" data-id="${picked.id}">We did it ✓</button><button class="btn ghost" data-act="spin">Pick again</button>`
        : `<button class="btn" data-act="spin" ${pool.length < 2 || S.spinning ? 'disabled' : ''}>🎲 Pick our next date</button>`}
    </div>
  </section>`;
  const cats = [['all', 'All'], ['date', 'Dates'], ['cafe', 'Cafés'], ['song', 'Songs'], ['place', 'Places']];
  html += `<div class="tabs" role="tablist">${cats.map(([k, l]) => `<button role="tab" aria-selected="${S.sdCat === k}" class="${S.sdCat === k ? 'on' : ''}" data-act="sdcat" data-v="${k}">${l}</button>`).join('')}</div>`;
  const addCat = S.sdCat === 'all' ? S.sdAddCat : S.sdCat;
  html += `<div class="panel">
    ${S.sdCat === 'all' ? `<div class="chips" style="margin-top:0">${Object.entries(CATS).map(([k, v]) => `<button class="chip ${addCat === k ? 'on' : ''}" data-act="sdaddcat" data-v="${k}">${v.e} ${v.one}</button>`).join('')}</div>` : ''}
    <div class="add-row"><input data-draft="someday" aria-label="New idea" placeholder="${CATS[addCat].ph}" maxlength="200" value="${esc(S.drafts.someday || '')}" /><button class="btn" data-act="sdadd">Add</button></div>
  </div>`;
  const list = open.filter((s) => S.sdCat === 'all' || s.category === S.sdCat);
  if (!list.length) html += `<div class="empty"><span class="e">${S.sdCat === 'all' ? '🎟️' : CATS[S.sdCat].e}</span><p>${S.sdCat === 'song' ? 'Start your drive playlist.' : 'Nothing saved yet. Add the first one.'}</p></div>`;
  else html += `<div style="margin-top:6px">${list.map(ticket).join('')}</div>`;
  const doneList = done.filter((s) => S.sdCat === 'all' || s.category === S.sdCat);
  if (doneList.length) {
    html += `<div class="sec"><h2>Done together</h2><button class="aside textlink" data-act="toggledone">${S.showDone ? 'Hide' : `Show ${doneList.length}`}</button></div>`;
    if (S.showDone) html += doneList.map(ticket).join('');
  }
  return html;
}

function ticket(s) {
  const c = CATS[s.category];
  const link = s.category === 'song' ? `https://open.spotify.com/search/${encodeURIComponent(s.title)}` : s.category === 'cafe' || s.category === 'place' ? `https://www.google.com/maps/search/${encodeURIComponent(s.title)}` : null;
  const meta = s.done_at ? `Done ${fmtDate(ymd(new Date(s.done_at)))}` : `Added by ${esc(nameOf(s.author))}`;
  return `<div class="ticket ${s.done_at ? 'done' : ''} ${S.picked === s.id ? 'hot' : ''}">
    <div class="ic">${c.e}</div>
    <div class="grow"><div class="t">${esc(s.title)}</div><div class="m">${meta}</div></div>
    <div class="act">
      ${link ? `<a href="${link}" target="_blank" rel="noopener" aria-label="Open ${s.category === 'song' ? 'in Spotify' : 'in Maps'}">${s.category === 'song' ? '▶' : '📍'}</a>` : ''}
      ${!s.done_at && s.category !== 'song' ? `<button data-act="didit" data-id="${s.id}" aria-label="Mark done">✓</button>` : ''}
      ${s.done_at ? `<button data-act="undo" data-id="${s.id}" aria-label="Move back">↺</button>` : ''}
      ${s.author === myId() ? `<button data-act="sddel" data-id="${s.id}" aria-label="Delete">×</button>` : ''}
    </div>
  </div>`;
}

function viewQuestion() {
  const d = today(), q = questionFor(d);
  const mine = S.answers.find((a) => a.question_date === d && a.author === myId());
  const theirs = S.answers.find((a) => a.question_date === d && a.author !== myId());
  const st = streak();
  let html = `<header class="hd"><h1>One <em>question</em> a day</h1><p class="sub">Answer it to see what ${esc(partnerName())} said.</p></header>`;
  html += `<section class="q"><div class="date">${new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</div><h2>${esc(q)}</h2>`;
  if (mine) {
    html += `<div class="ans"><div class="w">You</div>${esc(mine.body)}</div>`;
    html += theirs ? `<div class="ans"><div class="w">${esc(partnerName())}</div>${esc(theirs.body)}</div>` : `<div class="sealed">Waiting for ${esc(partnerName())} to answer</div>`;
  } else {
    html += `<textarea data-draft="answer" aria-label="Your answer" placeholder="Be honest. Only ${esc(partnerName())} will see this." maxlength="3000">${esc(S.drafts.answer || '')}</textarea>
      <button class="btn block" data-act="answer">Answer and unlock</button>
      <div class="sealed">🔒 ${esc(partnerName())}’s answer ${theirs ? 'is ready, and ' : ''}unlocks when you answer</div>`;
  }
  html += `</section>`;
  if (st > 0) html += `<div class="streak"><b>${st}</b><div><b style="font-family:var(--sans);font-size:15px;font-weight:700">day streak 🔥</b><br><span class="small muted">You’ve both answered ${st} day${st > 1 ? 's' : ''} in a row.</span></div></div>`;
  const past = [...new Set(S.answers.map((a) => a.question_date))].filter((x) => x !== d && bothAnswered(x)).sort().reverse().slice(0, 20);
  if (past.length) {
    html += `<div class="sec"><h2>What you’ve shared</h2></div><div class="panel">`;
    for (const p of past) {
      const as = S.answers.filter((a) => a.question_date === p);
      html += `<div class="past"><div class="small muted">${fmtDate(p)}</div><h3>${esc(questionFor(p))}</h3>${as.map((a) => `<div class="a"><b>${esc(nameOf(a.author))}</b><br>${esc(a.body)}</div>`).join('')}</div>`;
    }
    html += `</div>`;
  }
  return html;
}

function viewUs() {
  const dt = daysTogether();
  let html = `<header class="hd"><h1>${S.partner ? `${esc(myName())} <em>&</em> ${esc(partnerName())}` : 'Just <em>you</em> so far'}</h1>
    <p class="sub">${S.partner ? (dt != null && dt >= 0 ? `Together for ${dt.toLocaleString()} days.` : 'Add the day you got together below.') : 'Send your person the link so they can join.'}</p></header>`;
  const both = [...new Set(S.answers.map((a) => a.question_date))].filter(bothAnswered).length;
  html += `<div class="stats">
    <div class="stat"><b>${S.entries.filter((e) => !e.is_private).length}</b><span>thoughts shared</span></div>
    <div class="stat"><b>${both}</b><span>questions answered</span></div>
    <div class="stat"><b>${S.someday.filter((s) => s.done_at).length}</b><span>somedays done</span></div>
  </div>`;
  if (!isHer()) {
    const mine = S.notes.filter((n) => n.author === myId());
    html += `<div class="sec"><h2>Love notes</h2><span class="aside">She sees one at random</span></div><div class="panel">
      <textarea data-draft="note" aria-label="Love note" placeholder="Something she needs to hear…" maxlength="1000" style="min-height:84px">${esc(S.drafts.note || '')}</textarea>
      <button class="btn block" style="margin-top:12px" data-act="addnote">Leave this note for her</button>
      <div style="margin-top:10px">${mine.map((n) => `<div class="row-item"><span class="hand">${esc(n.body)}</span><button class="x" data-act="delnote" data-id="${n.id}" aria-label="Delete note">×</button></div>`).join('') || '<p class="small muted" style="margin-top:8px">No notes yet. Write a few so she gets a different one each time.</p>'}</div></div>`;
  }
  if (!S.preview && S.me.role === 'him') html += `<div class="callout"><div class="e">👀</div><div class="grow"><b>See what ${esc(S.partner?.name || 'she')} sees</b><br><span class="small">Open the app the way it looks for her, with your notes and ideas in it.</span></div><button class="btn sm" data-act="preview">Preview</button></div>`;
  html += `<div class="sec"><h2>Together since</h2></div><div class="panel"><div class="add-row"><input type="date" id="since" aria-label="Date you got together" max="${today()}" value="${S.settings.together_since || ''}" /><button class="btn" data-act="savesince">Save</button></div></div>`;
  const bv = (r) => (S.settings[r + '_birthday'] ? `2000-${S.settings[r + '_birthday']}` : '');
  const hisName = myRole() === 'him' ? 'Your' : `${esc(partnerName())}’s`, herBd = myRole() === 'her' ? 'Your' : `${esc(partnerName())}’s`;
  html += `<div class="sec"><h2>Birthdays</h2></div><div class="panel">
    <div class="field"><label for="bd-her">${herBd} birthday</label><input type="date" id="bd-her" value="${bv('her')}" /></div>
    <div class="field"><label for="bd-him">${hisName} birthday</label><input type="date" id="bd-him" value="${bv('him')}" /></div>
    <button class="btn soft block" data-act="savebdays">Save birthdays</button><p class="small muted" style="margin-top:10px">Only the day and month are used.</p></div>`;
  const c = cycleInfo();
  html += `<div class="sec"><h2>Cycle</h2>${c ? `<span class="aside">Avg ${c.len} days</span>` : ''}</div><div class="panel">`;
  html += S.cycles.slice(0, 8).map((x) => `<div class="row-item"><span>🩸 ${fmtDate(x.start_date, { day: 'numeric', month: 'long', year: 'numeric' })}</span>${isHer() ? `<button class="x" data-act="delcycle" data-id="${x.id}" aria-label="Remove date">×</button>` : ''}</div>`).join('') || '<p class="small muted">No dates added yet.</p>';
  if (isHer()) html += `<button class="btn soft block" style="margin-top:12px" data-act="openlog">Add a period start date</button>`;
  html += `<p class="small muted" style="margin-top:12px">Phases are estimates based on these dates, not medical advice.</p></div>`;
  html += `<div class="sec"><h2>On your phone</h2></div><div class="panel"><p class="small">Open this site on your phone, tap <b>Share</b> (iPhone) or the <b>⋮ menu</b> (Android), then <b>Add to Home Screen</b>. It’ll open like an app.</p></div>`;
  html += `<div style="margin-top:22px"><button class="btn line block" data-act="signout">Sign out</button></div>`;
  return html;
}

function viewSheet() {
  if (!S.sheet) return '';
  const wrap = (inner) => `<div class="sheet-bg" data-act="closesheet"><div class="sheet" data-stop role="dialog" aria-modal="true"><div class="grab"></div>${inner}</div></div>`;
  if (S.sheet.type === 'sos') {
    const k = SOS.find((x) => x[0] === S.sheet.kind);
    return wrap(`<h2>${k[1]} ${k[2]}</h2><p class="muted small" style="margin-bottom:14px">Add a few words if you like.</p>
      <input data-draft="sosnote" aria-label="Note" placeholder="Bad day at work, call me when you’re free" maxlength="500" value="${esc(S.drafts.sosnote || '')}" />
      <div class="row"><button class="btn line" data-act="closesheet">Cancel</button><button class="btn" data-act="sendsos">Send to ${esc(partnerName())}</button></div>`);
  }
  if (S.sheet.type === 'log') {
    return wrap(`<h2>When did it start?</h2><p class="muted small" style="margin-bottom:14px">Add the first day of your period. The more dates you add, the better the predictions.</p>
      <input type="date" id="logdate" aria-label="Start date" max="${today()}" value="${today()}" />
      <div class="row"><button class="btn line" data-act="closesheet">Cancel</button><button class="btn" data-act="savelog">Save date</button></div>`);
  }
  return '';
}

function viewNav() {
  const unread = S.entries.some((e) => e.author !== myId() && new Date(e.created_at).getTime() > S.seenThoughts);
  const qPending = !S.answers.some((a) => a.question_date === today() && a.author === myId());
  const sosPending = S.sos.some((s) => !s.seen && s.author !== myId());
  const items = [['home', '🏡', 'Home', sosPending], ['thoughts', '💭', 'Thoughts', unread], ['someday', '🎟️', 'Someday', false], ['question', '💞', 'Question', qPending], ['us', '💗', 'Us', false]];
  return `<nav class="nav" aria-label="Main">${items.map(([k, e, l, dot]) => `<button class="${S.tab === k ? 'on' : ''}" data-act="tab" data-v="${k}" aria-current="${S.tab === k ? 'page' : 'false'}"><span class="e">${e}</span>${l}${dot ? '<span class="dot"></span>' : ''}</button>`).join('')}</nav>`;
}

// ---------- render ----------
function render() {
  const focused = document.activeElement;
  const fKey = focused?.dataset?.draft;
  const fPos = focused?.selectionStart;
  if (!S.session) { $app.innerHTML = viewAuth(); return; }
  if (!S.me) { $app.innerHTML = `<div class="auth"><h1>Hmm…</h1><p class="lede">This account isn’t part of this space. It’s only for two people.</p><button class="btn block" data-act="signout">Sign out</button></div>`; return; }
  if (S.tab === 'thoughts') { S.seenThoughts = Date.now(); localStorage.setItem('seenThoughts', S.seenThoughts); }
  const views = { home: viewHome, thoughts: viewThoughts, someday: viewSomeday, question: viewQuestion, us: viewUs };
  const enter = S.lastTab !== S.tab; S.lastTab = S.tab;
  const bar = S.preview ? `<div class="preview-bar" role="status"><span>👀 You’re seeing what ${esc(myName())} sees. Nothing here is saved.</span><button data-act="exitpreview">Exit</button></div>` : '';
  $app.innerHTML = `${bar}<main class="shell ${enter ? 'enter' : ''} ${S.preview ? 'previewing' : ''}">${views[S.tab]()}</main>${viewNav()}${viewSheet()}`;
  if (fKey) {
    const el = $app.querySelector(`[data-draft="${fKey}"]`);
    if (el) { el.focus(); try { el.setSelectionRange(fPos, fPos); } catch {} }
  }
}

// ---------- actions ----------
async function run(promise, ok) {
  const { error } = await promise;
  if (error) { toast(error.message || 'That didn’t save. Try again.'); return false; }
  if (ok) toast(ok);
  await loadAll(); render();
  return true;
}

$app.addEventListener('input', (ev) => { const k = ev.target.dataset?.draft; if (k) S.drafts[k] = ev.target.value; });
$app.addEventListener('keydown', (ev) => {
  const k = ev.target.dataset?.draft;
  if (ev.key === 'Enter' && k?.startsWith('reply-')) { ev.preventDefault(); act('sendreply', k.slice(6)); }
  if (ev.key === 'Enter' && k === 'someday') { ev.preventDefault(); act('sdadd'); }
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.getAttribute('role') === 'button') { ev.preventDefault(); ev.target.click(); }
});

$app.addEventListener('submit', async (ev) => {
  if (ev.target.id !== 'authform') return;
  ev.preventDefault();
  const f = new FormData(ev.target);
  const email = f.get('email').trim(), password = f.get('password');
  S.authErr = '';
  if (S.authMode === 'signup') {
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name: f.get('name').trim(), role: S.authRole }, emailRedirectTo: location.origin } });
    if (error) {
      S.authErr = /Database error/i.test(error.message) ? `This space already has ${S.authRole === 'her' ? 'a “her”' : 'a “him”'}, or it’s full.` : error.message;
      return render();
    }
    if (!data.session) { S.authMode = 'signin'; S.authErr = 'Check your email to confirm, then sign in here.'; return render(); }
  } else {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) { S.authErr = error.message === 'Invalid login credentials' ? 'That email and password don’t match. Check for a typo.' : error.message; return render(); }
  }
});

$app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  if (el.dataset.act === 'closesheet' && ev.target.closest('[data-stop]') && !ev.target.closest('button')) return;
  act(el.dataset.act, el.dataset.id || el.dataset.v, el);
});

async function spin() {
  const pool = S.someday.filter((s) => !s.done_at && s.category !== 'song');
  if (pool.length < 2) return;
  S.spinning = true; S.picked = null; render();
  const slot = () => document.getElementById('slot');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let delay = 60, t = 0;
  while (!reduce && t < 1700) {
    const r = pool[Math.floor(Math.random() * pool.length)];
    if (slot()) slot().textContent = `${CATS[r.category].e} ${r.title}`;
    await new Promise((res) => setTimeout(res, delay));
    t += delay; delay *= 1.12;
  }
  let pick; do { pick = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && pick.id === S.lastPick);
  S.lastPick = pick.id; S.picked = pick.id; S.spinning = false;
  render(); hearts(['🎉', '💗', '✨', '🎟️']);
}

const WRITES = new Set(['post', 'delentry', 'quick', 'openreply', 'sendreply', 'sos', 'sendsos', 'sosseen', 'openlog', 'savelog', 'periodtoday', 'delcycle', 'answer', 'addnote', 'delnote', 'sdadd', 'didit', 'undo', 'sddel', 'savesince', 'savebdays', 'notif', 'signout']);
async function act(a, v, el) {
  if (S.preview && WRITES.has(a)) return toast('This is a preview. Exit to make changes.');
  switch (a) {
    case 'preview': S.preview = true; S.tab = 'home'; S.lastTab = null; S.noteIdx = null; render(); return window.scrollTo({ top: 0 });
    case 'exitpreview': S.preview = false; S.tab = 'us'; S.lastTab = null; render(); return window.scrollTo({ top: 0 });
    case 'authmode': S.authMode = v; S.authErr = ''; return render();
    case 'role': S.authRole = v; return render();
    case 'tab': S.tab = v; S.openReply = null; render(); return window.scrollTo({ top: 0 });
    case 'mood': S.compose.mood = S.compose.mood === v ? null : v; return render();
    case 'want': S.compose.want_reply = v === '1'; S.compose.is_private = false; return render();
    case 'priv': S.compose.is_private = !S.compose.is_private; if (S.compose.is_private) S.compose.want_reply = false; return render();
    case 'post': {
      const body = (S.drafts.thought || '').trim();
      if (!body) return toast('Write a little something first');
      const ok = await run(sb.from('entries').insert({ body, mood: S.compose.mood, want_reply: S.compose.want_reply, is_private: S.compose.is_private }), S.compose.is_private ? 'Kept, just for you 🔒' : isHer() ? 'Heard 💗' : 'Sent 💗');
      if (ok) { S.drafts.thought = ''; S.compose = { mood: null, want_reply: false, is_private: false }; hearts(); render(); }
      return;
    }
    case 'delentry': if (confirm('Delete this thought?')) await run(sb.from('entries').delete().eq('id', v), 'Thought deleted'); return;
    case 'quick': {
      const q = el.dataset.v, isEmoji = !/[a-z]/i.test(q);
      await run(sb.from('replies').insert({ entry_id: el.dataset.id, ...(isEmoji ? { emoji: q } : { body: q }) }), 'Sent 💗');
      return;
    }
    case 'openreply': S.openReply = S.openReply === v ? null : v; render(); $app.querySelector(`[data-draft="reply-${v}"]`)?.focus(); return;
    case 'sendreply': {
      const body = (S.drafts['reply-' + v] || '').trim();
      if (!body) return;
      const ok = await run(sb.from('replies').insert({ entry_id: v, body }), 'Sent 💗');
      if (ok) { S.drafts['reply-' + v] = ''; S.openReply = null; render(); }
      return;
    }
    case 'sos': S.sheet = { type: 'sos', kind: v }; S.drafts.sosnote = ''; render(); return $app.querySelector('[data-draft="sosnote"]')?.focus();
    case 'sendsos': {
      const kind = S.sheet.kind; S.sheet = null;
      const ok = await run(sb.from('sos').insert({ kind, note: (S.drafts.sosnote || '').trim() || null }), `Sent to ${partnerName()} 💗`);
      if (ok) hearts();
      return;
    }
    case 'sosseen': await run(sb.from('sos').update({ seen: true }).eq('id', v), `${partnerName()} will see you’re on your way`); return;
    case 'closesheet': S.sheet = null; return render();
    case 'openlog': S.sheet = { type: 'log' }; return render();
    case 'savelog': {
      const d = document.getElementById('logdate').value;
      if (!d) return;
      S.sheet = null;
      if (S.cycles.some((c) => c.start_date === d)) { toast('That date is already added'); return render(); }
      await run(sb.from('cycle_logs').insert({ start_date: d }), 'Date saved 🌸');
      return;
    }
    case 'periodtoday':
      if (S.cycles.some((c) => c.start_date === today())) return toast('Today is already saved');
      if (confirm('Save today as day 1 of your period?')) await run(sb.from('cycle_logs').insert({ start_date: today() }), 'Saved. Take it easy today 🩸');
      return;
    case 'delcycle': if (confirm('Remove this date?')) await run(sb.from('cycle_logs').delete().eq('id', v), 'Date removed'); return;
    case 'answer': {
      const body = (S.drafts.answer || '').trim();
      if (!body) return toast('Write your answer first');
      const ok = await run(sb.from('answers').insert({ question_date: today(), body }), 'Answered 💞');
      if (ok) { S.drafts.answer = ''; hearts(); render(); }
      return;
    }
    case 'addnote': {
      const body = (S.drafts.note || '').trim();
      if (!body) return;
      const ok = await run(sb.from('love_notes').insert({ body }), 'Note left for her 💌');
      if (ok) { S.drafts.note = ''; render(); }
      return;
    }
    case 'delnote': await run(sb.from('love_notes').delete().eq('id', v), 'Note deleted'); return;
    case 'nextnote': {
      const notes = S.notes.filter((n) => n.author !== myId());
      if (notes.length > 1) { let i; do { i = Math.floor(Math.random() * notes.length); } while (i === S.noteIdx); S.noteIdx = i; render(); }
      return;
    }
    case 'sdcat': S.sdCat = v; return render();
    case 'sdaddcat': S.sdAddCat = v; return render();
    case 'sdadd': {
      const title = (S.drafts.someday || '').trim();
      if (!title) return toast('Type an idea first');
      const category = S.sdCat === 'all' ? S.sdAddCat : S.sdCat;
      const ok = await run(sb.from('someday').insert({ title, category }), `Saved to ${CATS[category].name.toLowerCase()} ${CATS[category].e}`);
      if (ok) { S.drafts.someday = ''; render(); $app.querySelector('[data-draft="someday"]')?.focus(); }
      return;
    }
    case 'spin': return spin();
    case 'didit': {
      const ok = await run(sb.from('someday').update({ done_at: new Date().toISOString() }).eq('id', v), 'Another memory made 💗');
      if (ok) { if (S.picked === v) S.picked = null; hearts(['🎉', '💗', '✨']); render(); }
      return;
    }
    case 'undo': await run(sb.from('someday').update({ done_at: null }).eq('id', v), 'Moved back to someday'); return;
    case 'sddel': if (confirm('Delete this idea?')) { if (S.picked === v) S.picked = null; await run(sb.from('someday').delete().eq('id', v), 'Idea deleted'); } return;
    case 'toggledone': S.showDone = !S.showDone; return render();
    case 'savesince': {
      const d = document.getElementById('since').value || null;
      const ok = await run(sb.from('space_settings').update({ together_since: d, updated_at: new Date().toISOString() }).eq('id', 1), 'Saved 💗');
      if (ok && d) hearts();
      return;
    }
    case 'savebdays': {
      const md = (id) => { const v = document.getElementById(id).value; return v ? v.slice(5) : null; };
      await run(sb.from('space_settings').update({ her_birthday: md('bd-her'), him_birthday: md('bd-him'), updated_at: new Date().toISOString() }).eq('id', 1), 'Birthdays saved 🎂');
      return;
    }
    case 'notif': {
      const p = await Notification.requestPermission();
      toast(p === 'granted' ? 'Alerts are on 🔔' : 'Alerts stay off');
      return render();
    }
    case 'signout': await sb.auth.signOut(); return;
  }
}

// ---------- boot ----------
let subscribed = false;
sb.auth.onAuthStateChange((_event, session) => {
  setTimeout(async () => {
    const changed = session?.user?.id !== S.session?.user?.id;
    S.session = session;
    if (session) {
      if (changed || !S.me) await loadAll();
      if (!subscribed) { subscribe(); subscribed = true; }
    } else { S.me = null; }
    render();
    if (session && S.me && bdays().some((b) => b.days === 0) && !sessionStorage.getItem('bdayParty')) { sessionStorage.setItem('bdayParty', '1'); hearts(['🎂', '🎉', '🎈', '💗']); }
  }, 0);
});
document.addEventListener('visibilitychange', async () => { if (!document.hidden && S.session && !S.spinning) { await loadAll(); render(); } });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
