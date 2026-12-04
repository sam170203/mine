import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

import { praiseFor, dailyPraise, praisePop } from './praise.js';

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
    her: 'You’re glowing. Energy and confidence peak, and these are your most fertile days.',
    him: ['Compliment her, it’ll land extra well now', 'Go out, dress up, make plans', 'Be present and a little flirty'],
  },
  luteal: {
    name: 'Luteal', color: '#b47b97',
    her: 'Slower, cosier days. Feelings can run bigger, and that’s okay.',
    him: ['Mood shifts are normal, don’t take them personally', 'Cravings are real, keep her favourites around', 'Ask “want advice, or want me to just listen?”', 'Low-key plans: movie night and cuddles'],
  },
};
const FLOWERS = [['glowing', '🌻'], ['happy', '🌷'], ['calm', '🌼'], ['tired', '🍃'], ['low', '🥀'], ['sad', '🌧️']];
const LIKE_KINDS = { gift: ['🎁', 'gift'], food: ['🍰', 'food'], place: ['📍', 'place'], other: ['✨', 'anything'] };
const COMFORT_KINDS = { craving: ['🍫', 'craving'], comfort: ['🧸', 'comfort'] };
const LETTER_PRESETS = ['you’re sad', 'you can’t sleep', 'you miss me', 'you’re stressed', 'you need a laugh', 'you doubt yourself', 'it’s your birthday'];
const PLANT = [[0, 'A tiny seed'], [1, 'Sprouting'], [3, 'Little leaves'], [6, 'Growing tall'], [10, 'First bloom'], [18, 'Full bloom'], [30, 'Thriving']];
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
  moods: [], likes: [], marks: [], letters: [], bodies: {}, reasons: [], comfort: [], photos: [], photoUrls: {},
  usTab: 'letters', praiseLine: null, likeKind: 'gift', comfortKind: 'craving', letterTitle: '', uploading: false,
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
const herId = () => (myRole() === 'her' ? myId() : S.partner?.id);
const himId = () => (myRole() === 'him' ? myId() : S.partner?.id);
const flower = (m) => (FLOWERS.find((f) => f[0] === m) || [])[1];
function gardenBlock() {
  const mine = S.moods.find((m) => m.author === myId() && m.day === today());
  const days = Array.from({ length: 7 }, (_, i) => ymd(new Date(Date.now() - (6 - i) * 864e5)));
  const bed = (id, label) => `<div class="bed"><div class="who">${label}</div>${days.map((d) => {
    const m = S.moods.find((x) => x.author === id && x.day === d);
    return `<div class="plot ${d === today() ? 'today' : ''}" title="${m ? m.mood : ''}">${m ? `<span class="f">${flower(m.mood)}</span>` : '<span class="empty-seed"></span>'}</div>`;
  }).join('')}</div>`;
  const people = [[herId(), myRole() === 'her' ? 'You' : esc(partnerName())], [himId(), myRole() === 'him' ? 'You' : esc(partnerName())]].filter((x) => x[0]);
  const partnerToday = S.moods.find((m) => m.author !== myId() && m.day === today());
  return `<div class="sec"><h2>${myRole() === 'her' ? 'Your little garden' : 'Our little garden'}</h2><span class="aside">one flower a day</span></div>
  <div class="panel garden">
    <div class="ask">${mine ? `Today you’re feeling ${mine.mood} ${flower(mine.mood)}` : 'How are you feeling today?'}</div>
    <div class="mood-pick" role="group" aria-label="Today’s mood">${FLOWERS.map(([m, f]) => `<button class="${mine?.mood === m ? 'on' : ''}" data-act="setmood" data-v="${m}"><span class="f">${f}</span>${m}</button>`).join('')}</div>
    <div class="beds">${people.map(([id, l]) => bed(id, l)).join('')}</div>
    <div class="days-row"><span></span>${days.map((d) => `<span class="${d === today() ? 't' : ''}">${new Date(d + 'T00:00').toLocaleDateString(undefined, { weekday: 'narrow' })}</span>`).join('')}</div>
    ${S.partner ? `<p class="mood-today">${partnerToday ? `${esc(partnerName())} is feeling ${partnerToday.mood} today ${flower(partnerToday.mood)}` : `${esc(partnerName())} hasn’t planted today’s flower yet.`}</p>` : ''}
  </div>`;
}
function plantInfo() {
  const days = [...new Set(S.answers.map((a) => a.question_date))].filter(bothAnswered);
  const grown = days.length;
  let level = 0; PLANT.forEach(([n], i) => { if (grown >= n) level = i; });
  const t = dayNum(today());
  const recent = days.some((d) => dayNum(d) >= t - 1);
  return { grown, level, wilted: grown > 0 && !recent, next: PLANT[level + 1] };
}
function plantSVG(level, wilted) {
  const stem = [0, 22, 40, 58, 72, 82, 90][level];
  const green = wilted ? '#8a9a6a' : '#7dd3a0', petal = wilted ? '#c98aa5' : '#ff8fb7';
  let g = '';
  if (level === 0) g += `<ellipse cx="80" cy="122" rx="7" ry="5" fill="#8b5e3c"/>`;
  else {
    const top = 124 - stem;
    g += `<path d="M80 124 C ${wilted ? 92 : 76} ${124 - stem / 2}, ${wilted ? 96 : 84} ${top + 10}, ${wilted ? 98 : 80} ${top}" stroke="${green}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    const leaves = Math.min(level * 2, 8);
    for (let i = 0; i < leaves; i++) {
      const y = 118 - (i + 1) * (stem / (leaves + 1)), left = i % 2 === 0;
      g += `<ellipse cx="${left ? 70 : 90}" cy="${y.toFixed(1)}" rx="10" ry="5" fill="${green}" transform="rotate(${left ? (wilted ? 40 : -30) : (wilted ? -40 : 30)} ${left ? 70 : 90} ${y.toFixed(1)})"/>`;
    }
    if (level >= 4) {
      const cx = wilted ? 98 : 80, cy = top - 4;
      const n = level >= 5 ? 6 : 5;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; g += `<circle cx="${(cx + Math.cos(a) * 9).toFixed(1)}" cy="${(cy + Math.sin(a) * 9).toFixed(1)}" r="7" fill="${petal}"/>`; }
      g += `<circle cx="${cx}" cy="${cy}" r="5.5" fill="#f4c77e"/>`;
      if (level >= 6) g += `<circle cx="62" cy="${top + 26}" r="6" fill="${petal}"/><circle cx="99" cy="${top + 34}" r="6" fill="${petal}"/>`;
    }
  }
  return `<svg viewBox="0 0 160 180" class="${wilted ? '' : 'happy'}" aria-hidden="true">
    <ellipse cx="80" cy="172" rx="44" ry="5" fill="rgba(0,0,0,.35)"/>
    <path d="M48 128 L112 128 L104 170 L56 170 Z" fill="#c4507f"/><rect x="44" y="120" width="72" height="12" rx="5" fill="#e0679a"/>
    <ellipse cx="80" cy="124" rx="32" ry="4" fill="#4a2a22"/>${g}</svg>`;
}
function reasonCard() {
  if (myRole() !== 'her') return '';
  const r = S.reasons.find((x) => x.author !== myId() && x.revealed_on === today());
  if (!r) return '';
  const n = S.reasons.filter((x) => x.author !== myId() && x.revealed_on).length;
  return `<div class="reason"><div class="k">Reason #${n} from the jar</div><div class="hand">${esc(r.body)}</div></div>`;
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
  const periodLen = Math.min(S.settings.period_len || 5, len - 10), ov = len - 14;
  const phaseOf = (day) => (day <= periodLen ? 'menstrual' : day < ov - 3 ? 'follicular' : day <= ov + 1 ? 'ovulation' : 'luteal');
  const day = dayNum(today()) - dayNum(starts[0]) + 1;
  const nextIn = len - day + 1;
  const ranges = [];
  for (let d = 1; d <= len; d++) { const ph = phaseOf(d), last = ranges[ranges.length - 1]; if (last && last.phase === ph) last.to = d; else ranges.push({ phase: ph, from: d, to: d }); }
  let next = null;
  if (day < len) { const r = ranges.find((x) => x.from > day); if (r) next = { phase: r.phase, inDays: r.from - day }; }
  if (!next) next = { phase: 'menstrual', inDays: Math.max(nextIn, 0) };
  return { day, len, ov, phase: phaseOf(Math.min(day, len)), phaseOf, nextIn, ranges, next, estimated: gaps.length === 0, late: day > len, pms: day <= len && nextIn <= 5 && day > ov + 1 };
}
const RING_NAMES = { menstrual: 'Period', follicular: 'Follicular', ovulation: 'Ovulation', luteal: 'Luteal' };
function ringSVG(c) {
  const C = 140, R = 100, W = 16, n = c.len, gap = 0.05;
  const today = Math.min(c.day, n);
  const ang = (d) => (d / n) * Math.PI * 2 - Math.PI / 2; // day 0 at the top, clockwise
  const pt = (a, r) => `${(C + r * Math.cos(a)).toFixed(2)} ${(C + r * Math.sin(a)).toFixed(2)}`;
  const arc = (a0, a1, r, rev = false) => `M${pt(rev ? a1 : a0, r)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} ${rev ? 0 : 1} ${pt(rev ? a0 : a1, r)}`;
  // today's dot sits clearly inside the current phase's arc, never on a boundary
  const cur = c.ranges.find((r) => r.phase === c.phase) || c.ranges[c.ranges.length - 1];
  const ca0 = ang(cur.from - 1) + gap / 2, ca1 = ang(cur.to) - gap / 2, pad = Math.min(0.17, (ca1 - ca0) / 2);
  const tA = Math.min(Math.max(ang(today - 0.5), ca0 + pad), ca1 - pad);
  let base = '', fill = '', labels = '';
  c.ranges.forEach((rg, i) => {
    const col = PHASES[rg.phase].color;
    const a0 = ang(rg.from - 1) + gap / 2, a1 = ang(rg.to) - gap / 2;
    base += `<path d="${arc(a0, a1, R)}" stroke="${col}" stroke-opacity=".32" stroke-width="${W}" stroke-linecap="round" fill="none"/>`;
    if (today >= rg.from) {
      const e = rg === cur ? tA : today >= rg.to ? a1 : ang(today - 0.5);
      if (e > a0) fill += `<path d="${arc(a0, e, R)}" stroke="${col}" stroke-width="${W}" stroke-linecap="round" fill="none"/>`;
    }
    if (a1 - a0 > 0.38) {
      const mid = (a0 + a1) / 2, bottom = Math.sin(mid) > 0.15;
      const lr = bottom ? R + W / 2 + 15 : R + W / 2 + 6;
      labels += `<path id="rl${i}" d="${arc(a0, a1, lr, bottom)}" fill="none"/><text font-size="11" font-weight="700" fill="${col}" letter-spacing=".4"><textPath href="#rl${i}" startOffset="50%" text-anchor="middle">${RING_NAMES[rg.phase]}</textPath></text>`;
    }
  });
  // ovulation day dot, day-1 tick, today marker
  const ovA = ang(c.ov - 0.5);
  const ovDot = c.ov > 0 && c.ov <= n ? `<circle cx="${pt(ovA, R).split(' ')[0]}" cy="${pt(ovA, R).split(' ')[1]}" r="3.2" fill="#fff" opacity=".95"><title>Ovulation day</title></circle>` : '';
  const [tx, ty] = pt(tA, R).split(' '), [lx, ly] = pt(tA, R - W / 2 - 15).split(' ');
  const nearTop = tA < -Math.PI / 2 + 0.4 || tA > Math.PI * 1.5 - 0.4;
  const startTick = nearTop ? '' : `<text x="${C}" y="${C - R + W / 2 + 15}" font-size="10" font-weight="700" fill="#b58ba0" text-anchor="middle">day 1</text>`;
  const marker = `<circle class="ring-today" cx="${tx}" cy="${ty}" r="11" fill="#fff" stroke="${PHASES[c.phase].color}" stroke-width="4"/><circle cx="${tx}" cy="${ty}" r="3.5" fill="${PHASES[c.phase].color}"/>
    <text x="${lx}" y="${ly}" dy="3.5" font-size="10" font-weight="800" fill="${PHASES[c.phase].color}" text-anchor="middle">today</text>`;
  return `<svg viewBox="0 0 280 280" role="img" aria-label="Cycle ring, day ${c.day} of ${c.len}, ${RING_NAMES[c.phase]} phase">${base}${fill}${labels}${ovDot}${startTick}${marker}</svg>`;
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
  const since = ymd(new Date(Date.now() - 13 * 864e5));
  const [mo, li, mk, le, lb, re, co, ph] = await Promise.all([
    q('moods').gte('day', since),
    q('likes').order('created_at', { ascending: false }),
    q('like_marks'),
    q('letters').order('created_at', { ascending: false }),
    q('letter_bodies'),
    q('reasons').order('created_at', { ascending: true }),
    q('comfort').order('created_at', { ascending: true }),
    q('photos').order('created_at', { ascending: false }),
  ]);
  S.moods = mo.data || []; S.likes = li.data || []; S.marks = (mk.data || []).map((m) => m.like_id);
  S.letters = le.data || []; S.bodies = Object.fromEntries((lb.data || []).map((b) => [b.letter_id, b.body]));
  S.reasons = re.data || []; S.comfort = co.data || []; S.photos = ph.data || [];
  const need = S.photos.filter((x) => !S.photoUrls[x.path]).map((x) => x.path);
  if (need.length) {
    const { data } = await sb.storage.from('photos').createSignedUrls(need, 60 * 60 * 12);
    (data || []).forEach((d) => { if (d.signedUrl) S.photoUrls[d.path] = d.signedUrl; });
  }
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
  else if (table === 'moods') msg = `${flower(row.mood)} ${who} is feeling ${row.mood}`;
  else if (table === 'letters') msg = `💌 ${who} sealed a new letter for you`;
  else if (table === 'likes') msg = `🎁 ${who} saved something she likes`;
  else if (table === 'photos') msg = `📸 ${who} added a polaroid`;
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
      <p class="sub">${S.partner ? (isHer() ? `${esc(partnerName())} is thinking of you 💗` : `Here’s how ${esc(herName())} is doing.`) : 'Waiting for your person to join.'}</p></div>
    ${dt != null && dt >= 0 ? `<div class="together"><b>${dt.toLocaleString()}</b><span>days together</span></div>` : ''}
  </div></header>`;

  html += bdayBlock();
  {
    const her = myRole() === 'her', hisName = her ? partnerName() : myName();
    if (!S.praiseLine) S.praiseLine = dailyPraise(hisName, today());
    html += `<div class="praise-card" data-act="morepraise" role="button" tabindex="0"><span class="pc-k">${her ? 'a little reminder' : `what ${esc(herName())} is hearing today`}</span><p>${esc(S.praiseLine)}</p><span class="pc-tap">${her ? 'tap for another 💗' : 'tap to see another she might get 💗'}</span></div>`;
  }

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

  html += reasonCard();
  if (myRole() === 'her') {
    const sealed = S.letters.filter((l) => l.author !== myId() && !l.opened_at).length;
    if (sealed) html += `<div class="callout gold" data-act="goletters" role="button" tabindex="0"><div class="e">💌</div><div class="grow"><b>${sealed} sealed letter${sealed > 1 ? 's' : ''} from ${esc(partnerName())}</b><br><span class="small">Open each one when the moment is right.</span></div></div>`;
  }
  html += gardenBlock();
  html += `<div class="sec"><h2>${isHer() ? 'Your cycle' : 'Her cycle'}</h2></div>`;
  html += cycleBlock();

  html += `<div class="sec"><h2>${isHer() ? 'Tell him what you need' : 'Send her a signal'}</h2></div>
    <div class="signals">${SOS.map(([k, e, l]) => `<button class="sig" data-act="sos" data-v="${k}"><span class="e">${e}</span>${l}</button>`).join('')}</div>
    ${mySosStatus()}`;

  if (!isHer()) {
    const hb = nextBday(S.settings.her_birthday), nl = S.likes.filter((l) => l.author !== myId() && !S.marks.includes(l.id)).length;
    if (hb && hb.days <= 45 && nl) html += `<div class="callout gold" data-act="golikes" role="button" tabindex="0"><div class="e">🎁</div><div class="grow"><b>Gift ideas for her birthday</b><br><span class="small">She’s saved ${nl} thing${nl > 1 ? 's' : ''} she likes.</span></div></div>`;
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
  const plural = (n) => `${n} day${n === 1 ? '' : 's'}`;
  const nextName = c.next.phase === 'menstrual' ? 'Period' : PHASES[c.next.phase].name;
  let next = c.late ? `Period expected ${plural(c.day - c.len)} ago` : `Next: ${nextName} in ${plural(c.next.inDays)}`;
  if (c.next.inDays === 1 && !c.late) next = `Next: ${nextName} tomorrow`;
  let html = `<div class="panel" style="padding-top:24px">
    <div class="ring-wrap">${ringSVG(c)}
      <div class="ring-center"><div class="day">Day ${c.day} of ${c.len}</div><div class="phase p-${c.phase}">${P.name}</div><div class="next">${next}</div></div>
    </div>
    ${isHer() ? `<p class="ring-msg">${P.her}</p>` : c.pms ? `<p class="ring-msg">Her period is close. Be extra gentle this week.</p>` : ''}
    <div class="phase-list">${c.ranges.map((r) => { const P2 = PHASES[r.phase]; const now = r.phase === c.phase && !c.late; return `<div class="ph ${now ? 'now' : ''}"><i style="background:${P2.color}"></i><span class="nm">${r.phase === 'menstrual' ? 'D-day <small>(period)</small>' : P2.name}</span><span class="dr">${r.from === r.to ? `day ${r.from}` : `days ${r.from}–${r.to}`}</span>${now ? '<b>now</b>' : ''}${r.phase === 'ovulation' ? `<span class="ov-note">⚪ the white dot on the ring is ovulation day (day ${c.ov})</span>` : ''}</div>`; }).join('')}</div>
    <p class="cycle-note">${c.estimated ? `Using a typical 28-day cycle for now. ${isHer() ? 'Add one more period date' : 'Once she adds one more period date'} and it learns ${isHer() ? 'your' : 'her'} real rhythm.` : `Based on ${isHer() ? 'your' : 'her'} last ${Math.min(S.cycles.length, 7)} period dates.`} These are estimates, not medical advice.</p>
    ${isHer() && (c.phase !== 'menstrual' || c.late) ? `<div class="ring-cta"><button class="btn soft" data-act="periodtoday">🩸 My period started today</button></div>` : ''}
  </div>`;
  const kit = S.comfort.filter((x) => x.author === herId());
  const showKit = !isHer() && kit.length && (c.phase === 'menstrual' || c.pms || c.late);
  if (!isHer()) html += `<div class="sec"><h2>How to be there today</h2></div><div class="panel"><ul class="tips">${P.him.map((t) => `<li>${t}</li>`).join('')}</ul>${showKit ? `<div class="bring">🩹 <b>Bring her:</b> ${kit.map((x) => esc(x.body)).join(', ')}</div>` : ''}</div>`;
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
    <textarea class="write" data-draft="thought" aria-label="Write a thought" placeholder="${isHer() ? 'What’s on that beautiful mind?' : 'Write something for her…'}" maxlength="5000">${esc(S.drafts.thought || '')}</textarea>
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
  html += `<div class="sec"><h2>Our polaroids</h2><button class="aside textlink" data-act="openphoto">Add a photo</button></div>`;
  if (!S.photos.length) html += `<div class="empty"><span class="e">📸</span><p>Your first date photo goes here.</p></div>`;
  else html += `<div class="polaroids">${S.photos.map((ph) => {
    const sd = S.someday.find((x) => x.id === ph.someday_id);
    return `<figure class="pol" style="margin:0"><div class="img">${S.photoUrls[ph.path] ? `<img src="${S.photoUrls[ph.path]}" alt="${esc(ph.caption || 'Our photo')}" loading="lazy">` : ''}</div>
      ${ph.caption ? `<figcaption class="cap">${esc(ph.caption)}</figcaption>` : ''}${sd ? `<div class="link">${CATS[sd.category].e} ${esc(sd.title)}</div>` : ''}
      ${ph.author === myId() ? `<button class="x" data-act="delphoto" data-id="${ph.id}" aria-label="Delete photo">×</button>` : ''}</figure>`;
  }).join('')}</div>`;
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
  const pi = plantInfo();
  html += `<div class="sec"><h2>Our plant</h2><span class="aside">grows when you both answer</span></div><div class="panel"><div class="plant">${plantSVG(pi.level, pi.wilted)}<div>
    <div class="stage">${PLANT[pi.level][1]}</div><h3>${pi.grown} day${pi.grown === 1 ? '' : 's'} grown together</h3>
    <p>${pi.wilted ? 'It’s a little thirsty. Answer today’s question together to perk it up.' : pi.grown ? 'Keep answering together every day to help it grow.' : 'Answer today’s question together to plant the seed.'}</p>
    ${pi.next ? `<div class="meter"><i style="width:${Math.round(((pi.grown - PLANT[pi.level][0]) / (pi.next[0] - PLANT[pi.level][0])) * 100)}%"></i></div><p>${pi.next[0] - pi.grown} more to “${pi.next[1].toLowerCase()}”</p>` : ''}
  </div></div></div>`;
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
  const dt = daysTogether(), her = myRole() === 'her';
  let html = `<header class="hd"><h1>${S.partner ? `${esc(myName())} <em>&</em> ${esc(partnerName())}` : 'Just <em>you</em> so far'}</h1>
    <p class="sub">${S.partner ? (dt != null && dt >= 0 ? `Together for ${dt.toLocaleString()} days.` : 'Add the day you got together under More.') : 'Send your person the link so they can join.'}</p></header>`;
  const both = [...new Set(S.answers.map((a) => a.question_date))].filter(bothAnswered).length;
  html += `<div class="stats">
    <div class="stat"><b>${S.entries.filter((e) => !e.is_private).length}</b><span>thoughts shared</span></div>
    <div class="stat"><b>${both}</b><span>questions answered</span></div>
    <div class="stat"><b>${S.someday.filter((s) => s.done_at).length}</b><span>somedays done</span></div>
  </div>`;
  const tabs = her
    ? [['letters', '💌 Letters'], ['jar', '🫙 Jar'], ['likes', '🎁 My likes'], ['comfort', '🩹 Comfort'], ['more', '⚙️ More']]
    : [['letters', '💌 Letters'], ['jar', '🫙 Jar'], ['likes', '🎁 Her likes'], ['notes', '✍️ Notes'], ['more', '⚙️ More']];
  if (!tabs.some((t) => t[0] === S.usTab)) S.usTab = 'letters';
  html += `<div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${S.usTab === k}" class="${S.usTab === k ? 'on' : ''}" data-act="ustab" data-v="${k}">${l}</button>`).join('')}</div>`;
  html += ({ letters: usLetters, jar: usJar, likes: usLikes, comfort: usComfort, notes: usNotes, more: usMore })[S.usTab]();
  return html;
}

function usLetters() {
  if (myRole() === 'her') {
    const ls = S.letters.filter((l) => l.author !== myId());
    if (!ls.length) return `<div class="empty"><span class="e">💌</span><p>No letters yet. ${esc(partnerName())} might be writing one.</p></div>`;
    return `<p class="small muted" style="margin:0 4px 14px">Letters from ${esc(partnerName())}. Open each one only when the moment comes.</p>
      <div class="envelopes">${ls.map((l) => `<button class="env ${l.opened_at ? 'opened' : ''}" data-act="${l.opened_at ? 'readletter' : 'openletter'}" data-id="${l.id}">
        <span class="ow">${l.opened_at ? `Opened ${fmtDate(ymd(new Date(l.opened_at)))}` : 'Open when…'}</span><span class="tt">${esc(l.title)}</span></button>`).join('')}</div>`;
  }
  const mine = S.letters.filter((l) => l.author === myId());
  return `<div class="panel">
    <div class="field"><label>Open when…</label>
      <div class="chips" style="margin:0 0 8px">${LETTER_PRESETS.map((t) => `<button class="chip ${S.letterTitle === t ? 'on' : ''}" data-act="letterpreset" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <input id="lt" data-draft="lettertitle" maxlength="80" placeholder="…you’re sad" value="${esc(S.drafts.lettertitle ?? S.letterTitle)}" /></div>
    <textarea data-draft="letterbody" aria-label="Letter" placeholder="Write it like she’s reading it at exactly that moment…" maxlength="5000">${esc(S.drafts.letterbody || '')}</textarea>
    <button class="btn block" style="margin-top:12px" data-act="addletter">Seal this letter 💌</button>
  </div>
  ${mine.length ? `<div class="sec"><h2>Your letters</h2><span class="aside">${mine.filter((l) => l.opened_at).length} of ${mine.length} opened</span></div><div class="panel">${mine.map((l) => `<div class="row-item"><div class="grow"><span>Open when ${esc(l.title)}</span><div class="meta">${l.opened_at ? `💌 She opened it ${ago(l.opened_at)}` : '🔒 Still sealed'}</div></div><button class="x" data-act="readletter" data-id="${l.id}" aria-label="Read">👁</button><button class="x" data-act="delletter" data-id="${l.id}" aria-label="Delete letter">×</button></div>`).join('')}</div>` : ''}`;
}

function usJar() {
  if (myRole() === 'her') {
    const got = S.reasons.filter((r) => r.author !== myId() && r.revealed_on).sort((a, b) => b.revealed_on.localeCompare(a.revealed_on));
    return `<div class="panel jar-wrap"><div class="jar"><div class="slips">${'<i></i>'.repeat(Math.min(got.length, 40))}</div></div>
      <div class="jar-count">${got.length} reason${got.length === 1 ? '' : 's'} so far</div><p class="small muted" style="margin-top:4px">A new one appears on Home every day.</p></div>
      ${got.map((r) => `<div class="slip">${esc(r.body)}<small>${fmtDate(r.revealed_on)}</small></div>`).join('')}`;
  }
  const mine = S.reasons.filter((r) => r.author === myId());
  const waiting = mine.filter((r) => !r.revealed_on).length;
  return `<div class="panel">
    <p class="small muted" style="margin-bottom:12px">She gets one a day, in the order you add them. ${waiting ? `${waiting} waiting, enough for ${waiting} more day${waiting > 1 ? 's' : ''}.` : 'The jar is empty, so add a few.'}</p>
    <textarea data-draft="reason" aria-label="Reason" placeholder="I love you because…" maxlength="300" style="min-height:80px">${esc(S.drafts.reason || '')}</textarea>
    <button class="btn block" style="margin-top:12px" data-act="addreason">Drop it in the jar 🫙</button>
  </div>
  ${mine.length ? `<div class="sec"><h2>In the jar</h2></div><div class="panel">${mine.slice().reverse().map((r) => `<div class="row-item"><div class="grow"><span>${esc(r.body)}</span><div class="meta">${r.revealed_on ? `Shown ${fmtDate(r.revealed_on)}` : 'Waiting in the jar'}</div></div>${!r.revealed_on ? `<button class="x" data-act="delreason" data-id="${r.id}" aria-label="Delete">×</button>` : ''}</div>`).join('')}</div>` : ''}`;
}

function usLikes() {
  const hers = S.likes.filter((l) => l.author === herId());
  if (myRole() === 'her') {
    return `<div class="panel">
      <p class="small muted" style="margin-bottom:10px">Save anything you like as it comes up: a gift, a snack, a place. ${esc(partnerName())} will see this list.</p>
      <div class="chips" style="margin-top:0">${Object.entries(LIKE_KINDS).map(([k, [e, l]]) => `<button class="chip ${S.likeKind === k ? 'on' : ''}" data-act="likekind" data-v="${k}">${e} ${l}</button>`).join('')}</div>
      <div class="add-row"><input data-draft="like" aria-label="Something you like" placeholder="That lavender candle from…" maxlength="300" value="${esc(S.drafts.like || '')}" /><button class="btn" data-act="addlike">Save</button></div>
    </div>
    ${hers.length ? `<div class="panel" style="margin-top:14px">${hers.map((l) => `<div class="row-item"><div class="grow"><span>${LIKE_KINDS[l.kind][0]} ${esc(l.body)}</span></div><button class="x" data-act="dellike" data-id="${l.id}" aria-label="Delete">×</button></div>`).join('')}</div>` : `<div class="empty"><span class="e">🎁</span><p>Nothing saved yet.</p></div>`}`;
  }
  const kit = S.comfort.filter((x) => x.author === herId());
  return `<p class="small muted" style="margin:0 4px 12px">Things she’s saved. Only you see the “got it” marks.</p>
    ${hers.length ? `<div class="panel">${hers.map((l) => { const got = S.marks.includes(l.id); return `<div class="row-item ${got ? 'got' : ''}"><div class="grow"><span>${LIKE_KINDS[l.kind][0]} ${esc(l.body)}</span><div class="meta">${ago(l.created_at)}</div></div><button class="got-btn ${got ? 'on' : ''}" data-act="marklike" data-id="${l.id}">${got ? 'Got it ✓' : 'Got it?'}</button></div>`; }).join('')}</div>` : `<div class="empty"><span class="e">🎁</span><p>She hasn’t saved anything yet.</p></div>`}
    <div class="sec"><h2>Her comfort kit</h2></div>
    <div class="panel">${kit.length ? kit.map((x) => `<div class="row-item"><span>${COMFORT_KINDS[x.kind][0]} ${esc(x.body)}</span></div>`).join('') : '<p class="small muted">She hasn’t added anything yet. You’ll see it on Home during her period.</p>'}</div>`;
}

function usComfort() {
  const kit = S.comfort.filter((x) => x.author === myId());
  return `<div class="panel">
    <p class="small muted" style="margin-bottom:10px">What helps on hard days? During your period, ${esc(partnerName())} will see this on his Home screen.</p>
    <div class="chips" style="margin-top:0">${Object.entries(COMFORT_KINDS).map(([k, [e, l]]) => `<button class="chip ${S.comfortKind === k ? 'on' : ''}" data-act="comfortkind" data-v="${k}">${e} ${l}</button>`).join('')}</div>
    <div class="add-row"><input data-draft="comfort" aria-label="Comfort item" placeholder="${S.comfortKind === 'craving' ? 'Dark chocolate, ginger tea…' : 'Hot water bag, a long hug…'}" maxlength="120" value="${esc(S.drafts.comfort || '')}" /><button class="btn" data-act="addcomfort">Add</button></div>
  </div>
  ${kit.length ? `<div class="panel" style="margin-top:14px">${kit.map((x) => `<div class="row-item"><span>${COMFORT_KINDS[x.kind][0]} ${esc(x.body)}</span><button class="x" data-act="delcomfort" data-id="${x.id}" aria-label="Delete">×</button></div>`).join('')}</div>` : ''}`;
}

function usNotes() {
  const mine = S.notes.filter((n) => n.author === myId());
  return `<div class="panel"><p class="small muted" style="margin-bottom:10px">She sees one at random at the top of her Home screen.</p>
    <textarea data-draft="note" aria-label="Love note" placeholder="Something she needs to hear…" maxlength="1000" style="min-height:84px">${esc(S.drafts.note || '')}</textarea>
    <button class="btn block" style="margin-top:12px" data-act="addnote">Leave this note for her</button>
    <div style="margin-top:10px">${mine.map((n) => `<div class="row-item"><span class="hand">${esc(n.body)}</span><button class="x" data-act="delnote" data-id="${n.id}" aria-label="Delete note">×</button></div>`).join('') || '<p class="small muted" style="margin-top:8px">No notes yet. Write a few so she gets a different one each time.</p>'}</div></div>`;
}

function usMore() {
  let html = '';
  if (!S.preview && S.me.role === 'him') html += `<div class="callout"><div class="e">👀</div><div class="grow"><b>See what ${esc(S.partner?.name || 'she')} sees</b><br><span class="small">Open the app the way it looks for her.</span></div><button class="btn sm" data-act="preview">Preview</button></div>`;
  html += `<div class="sec"><h2>Together since</h2></div><div class="panel"><div class="add-row"><input type="date" id="since" aria-label="Date you got together" max="${today()}" value="${S.settings.together_since || ''}" /><button class="btn" data-act="savesince">Save</button></div></div>`;
  const bv = (r) => (S.settings[r + '_birthday'] ? `2000-${S.settings[r + '_birthday']}` : '');
  const hisName = myRole() === 'him' ? 'Your' : `${esc(partnerName())}’s`, herBd = myRole() === 'her' ? 'Your' : `${esc(partnerName())}’s`;
  html += `<div class="sec"><h2>Birthdays</h2></div><div class="panel">
    <div class="field"><label for="bd-her">${herBd} birthday</label><input type="date" id="bd-her" value="${bv('her')}" /></div>
    <div class="field"><label for="bd-him">${hisName} birthday</label><input type="date" id="bd-him" value="${bv('him')}" /></div>
    <button class="btn soft block" data-act="savebdays">Save birthdays</button><p class="small muted" style="margin-top:10px">Only the day and month are used.</p></div>`;
  const c = cycleInfo();
  html += `<div class="sec"><h2>Cycle</h2>${c ? `<span class="aside">${c.estimated ? 'about 28 days (estimate)' : `avg ${c.len} days`}</span>` : ''}</div><div class="panel">`;
  if (isHer()) html += `<div class="field"><label for="plen">Your period usually lasts</label><div class="add-row"><select id="plen">${[2,3,4,5,6,7,8,9,10].map((n) => `<option value="${n}" ${(S.settings.period_len || 5) === n ? 'selected' : ''}>${n} days</option>`).join('')}</select><button class="btn" data-act="saveplen">Save</button></div></div>
    <label style="display:block;font-weight:600;font-size:14px;margin:6px 0 4px;color:var(--muted)">Period start dates</label>`;
  html += S.cycles.slice(0, 8).map((x) => `<div class="row-item"><span>🩸 ${fmtDate(x.start_date, { day: 'numeric', month: 'long', year: 'numeric' })}</span>${isHer() ? `<button class="x" data-act="delcycle" data-id="${x.id}" aria-label="Remove date">×</button>` : ''}</div>`).join('') || '<p class="small muted">No dates added yet.</p>';
  if (isHer()) html += `<button class="btn soft block" style="margin-top:12px" data-act="openlog">Add a period start date</button>`;
  html += `<p class="small muted" style="margin-top:12px">Add each new period’s first day. Two or more dates let it learn the real cycle length.</p></div>`;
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
  if (S.sheet.type === 'letter') {
    const l = S.letters.find((x) => x.id === S.sheet.id);
    if (!l) return '';
    const from = l.author === myId() ? 'you' : partnerName();
    return wrap(`<h2>Open when ${esc(l.title)}</h2><p class="muted small" style="margin-bottom:14px">From ${esc(from)}</p>
      <div class="letter-paper"><div class="hand">${esc(S.bodies[l.id] || '')}</div><div class="from">— ${esc(from === 'you' ? myName() : partnerName())}</div></div>
      <div class="row"><button class="btn line" data-act="closesheet">Close</button></div>`);
  }
  if (S.sheet.type === 'photo') {
    const opts = S.someday.slice().sort((a, b) => (b.done_at ? 1 : 0) - (a.done_at ? 1 : 0));
    return wrap(`<h2>Add a polaroid</h2><p class="muted small" style="margin-bottom:14px">A photo from a date, a trip, or just a good day.</p>
      <div class="field"><input type="file" id="ph-file" accept="image/*" aria-label="Photo" /></div>
      <div class="field"><input id="ph-cap" maxlength="200" placeholder="Write a little caption" aria-label="Caption" /></div>
      <div class="field"><label for="ph-sd">Which memory is it?</label><select id="ph-sd"><option value="">Not linked</option>${opts.map((o) => `<option value="${o.id}" ${S.sheet.someday === o.id ? 'selected' : ''}>${CATS[o.category].e} ${esc(o.title)}${o.done_at ? ' ✓' : ''}</option>`).join('')}</select></div>
      <div class="row"><button class="btn line" data-act="closesheet">Cancel</button><button class="btn" data-act="uploadphoto" ${S.uploading ? 'disabled' : ''}>${S.uploading ? 'Uploading…' : 'Add photo'}</button></div>`);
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
function praiseHer(extra = {}) {
  if (myRole() !== 'her') return;
  const c = cycleInfo();
  setTimeout(() => praisePop(praiseFor({ him: partnerName(), phase: c?.phase, ...extra })), 650);
}
async function run(promise, ok) {
  const { error } = await promise;
  if (error) { toast(error.message || 'That didn’t save. Try again.'); return false; }
  if (ok) toast(ok);
  if (ok && S.lastAct && S.lastAct !== 'setmood') praiseHer({ act: S.lastAct });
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

async function shrink(file) {
  try {
    const img = await createImageBitmap(file);
    const k = Math.min(1, 1400 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob((b) => r(b || file), 'image/jpeg', 0.85));
  } catch { return file; }
}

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

const WRITES = new Set(['post', 'delentry', 'quick', 'openreply', 'sendreply', 'sos', 'sendsos', 'sosseen', 'openlog', 'savelog', 'periodtoday', 'delcycle', 'answer', 'addnote', 'delnote', 'sdadd', 'didit', 'undo', 'sddel', 'savesince', 'savebdays', 'saveplen', 'notif', 'signout', 'setmood', 'addlike', 'dellike', 'marklike', 'addletter', 'delletter', 'openletter', 'addreason', 'delreason', 'addcomfort', 'delcomfort', 'openphoto', 'uploadphoto', 'delphoto']);
async function act(a, v, el) {
  if (S.preview && WRITES.has(a)) { if (a === 'setmood' || a === 'post') praiseHer({ act: a === 'post' ? 'post' : undefined, mood: a === 'setmood' ? v : undefined }); return toast('This is a preview. Exit to make changes.'); }
  S.lastAct = a;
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
      if (ok) { if (S.picked === v) S.picked = null; hearts(['🎉', '💗', '✨']); S.sheet = { type: 'photo', someday: v }; render(); }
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
    case 'saveplen': {
      const n = Number(document.getElementById('plen').value);
      await run(sb.from('space_settings').update({ period_len: n, updated_at: new Date().toISOString() }).eq('id', 1), 'Saved 🌸');
      return;
    }
    case 'morepraise': S.praiseLine = praiseFor({ him: myRole() === 'her' ? partnerName() : myName(), phase: cycleInfo()?.phase }); return render();
    case 'ustab': S.usTab = v; return render();
    case 'goletters': S.tab = 'us'; S.usTab = 'letters'; render(); return window.scrollTo({ top: 0 });
    case 'golikes': S.tab = 'us'; S.usTab = 'likes'; render(); return window.scrollTo({ top: 0 });
    case 'setmood': {
      const ok = await run(sb.from('moods').upsert({ author: S.me.id, day: today(), mood: v }, { onConflict: 'author,day' }), `${flower(v)} planted in your garden`);
      if (ok) praiseHer({ mood: v });
      return;
    }
    case 'likekind': S.likeKind = v; return render();
    case 'addlike': {
      const body = (S.drafts.like || '').trim();
      if (!body) return toast('Type something you like first');
      const ok = await run(sb.from('likes').insert({ body, kind: S.likeKind }), 'Saved 🎁');
      if (ok) { S.drafts.like = ''; render(); $app.querySelector('[data-draft="like"]')?.focus(); }
      return;
    }
    case 'dellike': await run(sb.from('likes').delete().eq('id', v), 'Removed'); return;
    case 'marklike':
      if (S.marks.includes(v)) await run(sb.from('like_marks').delete().eq('like_id', v), 'Unmarked');
      else await run(sb.from('like_marks').insert({ like_id: v }), 'Marked as got. She won’t see this 🤫');
      return;
    case 'letterpreset': S.letterTitle = v; S.drafts.lettertitle = v; return render();
    case 'addletter': {
      const title = (S.drafts.lettertitle ?? S.letterTitle ?? '').trim().replace(/^open when\s*/i, ''), body = (S.drafts.letterbody || '').trim();
      if (!title || !body) return toast('Add who it’s for and write the letter');
      const { data, error } = await sb.from('letters').insert({ title }).select().single();
      if (error) return toast(error.message);
      const r = await sb.from('letter_bodies').insert({ letter_id: data.id, body });
      if (r.error) { await sb.from('letters').delete().eq('id', data.id); return toast(r.error.message); }
      S.drafts.letterbody = ''; S.drafts.lettertitle = ''; S.letterTitle = '';
      toast('Sealed 💌 She’ll see it in her letters'); hearts(['💌', '💗', '✨']);
      await loadAll(); return render();
    }
    case 'delletter': if (confirm('Delete this letter?')) await run(sb.from('letters').delete().eq('id', v), 'Letter deleted'); return;
    case 'openletter': {
      const l = S.letters.find((x) => x.id === v);
      if (!confirm(`Open “${l.title}” now? You can only open it for the first time once.`)) return;
      const { data, error } = await sb.rpc('open_letter', { lid: v });
      if (error) return toast(error.message);
      S.bodies[v] = data; await loadAll(); S.sheet = { type: 'letter', id: v }; render(); hearts(['💌', '💗']);
      return;
    }
    case 'readletter': S.sheet = { type: 'letter', id: v }; return render();
    case 'addreason': {
      const body = (S.drafts.reason || '').trim();
      if (!body) return toast('Write a reason first');
      const ok = await run(sb.from('reasons').insert({ body }), 'In the jar 🫙');
      if (ok) { S.drafts.reason = ''; render(); $app.querySelector('[data-draft="reason"]')?.focus(); }
      return;
    }
    case 'delreason': await run(sb.from('reasons').delete().eq('id', v), 'Removed from the jar'); return;
    case 'comfortkind': S.comfortKind = v; return render();
    case 'addcomfort': {
      const body = (S.drafts.comfort || '').trim();
      if (!body) return toast('Type something first');
      const ok = await run(sb.from('comfort').insert({ body, kind: S.comfortKind }), 'Added to your comfort kit');
      if (ok) { S.drafts.comfort = ''; render(); $app.querySelector('[data-draft="comfort"]')?.focus(); }
      return;
    }
    case 'delcomfort': await run(sb.from('comfort').delete().eq('id', v), 'Removed'); return;
    case 'openphoto': S.sheet = { type: 'photo', someday: v && S.someday.some((x) => x.id === v) ? v : null }; return render();
    case 'uploadphoto': {
      const f = document.getElementById('ph-file').files[0];
      if (!f) return toast('Choose a photo first');
      const caption = document.getElementById('ph-cap').value.trim() || null, someday_id = document.getElementById('ph-sd').value || null;
      S.uploading = true; render();
      document.getElementById('ph-cap').value = caption || ''; document.getElementById('ph-sd').value = someday_id || '';
      const blob = await shrink(f);
      const path = `${S.me.id}/${Date.now()}.jpg`;
      const up = await sb.storage.from('photos').upload(path, blob, { contentType: blob.type || 'image/jpeg' });
      if (up.error) { S.uploading = false; render(); return toast(up.error.message); }
      const ins = await sb.from('photos').insert({ path, caption, someday_id });
      S.uploading = false;
      if (ins.error) { await sb.storage.from('photos').remove([path]); render(); return toast(ins.error.message); }
      S.sheet = null; toast('Added to your polaroids 📸'); hearts(['📸', '💗', '✨']);
      await loadAll(); return render();
    }
    case 'delphoto': {
      if (!confirm('Delete this photo?')) return;
      const ph = S.photos.find((x) => x.id === v);
      await sb.storage.from('photos').remove([ph.path]);
      await run(sb.from('photos').delete().eq('id', v), 'Photo deleted');
      return;
    }
    case 'notif': {
      const p = await Notification.requestPermission();
      toast(p === 'granted' ? 'Alerts are on 🔔' : 'Alerts stay off');
      return render();
    }
    case 'signout': await fetch('/api/keep', { method: 'DELETE' }).catch(() => {}); await sb.auth.signOut(); return;
  }
}

// ---------- boot ----------
let subscribed = false, triedRestore = false, keptToken = null;
// Backup of the sign-in in a server cookie, for when Safari clears the page's own storage.
function keepSession(session) {
  const t = session?.refresh_token;
  if (!t || t === keptToken) return;
  keptToken = t;
  fetch('/api/keep', { method: 'POST', body: t, credentials: 'same-origin' }).catch(() => {});
}
async function restoreSession() {
  try {
    const r = await fetch('/api/keep', { credentials: 'same-origin', cache: 'no-store' });
    const { t } = r.ok ? await r.json() : {};
    if (!t) return false;
    const { data, error } = await sb.auth.refreshSession({ refresh_token: t });
    return !error && !!data?.session;
  } catch { return false; }
}
sb.auth.onAuthStateChange((_event, session) => {
  setTimeout(async () => {
    if (session) keepSession(session);
    else if (!triedRestore && _event !== 'SIGNED_OUT') { triedRestore = true; if (await restoreSession()) return; }
    const changed = session?.user?.id !== S.session?.user?.id;
    S.session = session;
    if (session) {
      if (changed || !S.me) await loadAll();
      if (S.me?.role === 'her' && localStorage.getItem('revealed') !== today()) {
        await sb.rpc('reveal_reason', { d: today() }); localStorage.setItem('revealed', today()); await loadAll();
      }
      if (!subscribed) { subscribe(); subscribed = true; }
    } else { S.me = null; }
    render();
    if (session && S.me && bdays().some((b) => b.days === 0) && !sessionStorage.getItem('bdayParty')) { sessionStorage.setItem('bdayParty', '1'); hearts(['🎂', '🎉', '🎈', '💗']); }
  }, 0);
});
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || !S.session || S.spinning) return;
  if (S.me?.role === 'her' && localStorage.getItem('revealed') !== today()) { await sb.rpc('reveal_reason', { d: today() }); localStorage.setItem('revealed', today()); }
  await loadAll(); render();
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
