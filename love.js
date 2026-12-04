// Little moments of love: tap bursts, soft ripples, flipping notes, drifting petals and hidden easter eggs.
const app = document.getElementById('app');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- particle layer ----------
const layer = document.createElement('div');
layer.className = 'love-layer';
layer.setAttribute('aria-hidden', 'true');
document.body.appendChild(layer);

export function burst(x, y, emojis = ['💗'], n = 6, spread = 70) {
  if (reduce) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = emojis[i % emojis.length];
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.fontSize = 14 + Math.random() * 10 + 'px';
    layer.appendChild(s);
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9;
    const d = spread * (0.6 + Math.random() * 0.6);
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    s.animate([
      { transform: 'translate(-50%,-50%) scale(.3) rotate(0deg)', opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * 0.6}px), calc(-50% + ${dy * 0.6}px)) scale(1.1) rotate(${(Math.random() - 0.5) * 30}deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy - 30}px)) scale(.8) rotate(${(Math.random() - 0.5) * 60}deg)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => s.remove();
  }
}

function ripple(x, y) {
  if (reduce) return;
  const r = document.createElement('i');
  r.className = 'love-ripple';
  r.style.left = x + 'px'; r.style.top = y + 'px';
  layer.appendChild(r);
  r.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0.5 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }],
    { duration: 550, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => r.remove();
}

// ---------- which actions get which little celebration ----------
const BURSTS = {
  sendsos: ['💗', '💞', '💓'], post: ['💌', '💗', '✨'], answer: ['💞', '💗'], sendreply: ['💬', '💗'],
  sosseen: ['🏃', '💗'], addnote: ['💌', '✨'], addletter: ['💌', '💗'], addreason: ['🫙', '💗', '✨'],
  didit: ['🎉', '💗', '✨'], marklike: ['🎁', '✨'], addlike: ['🎁', '💗'], addcomfort: ['🧸', '💗'],
  savesince: ['💗', '💕'], savebdays: ['🎂', '🎈'], sdadd: ['🎟️', '✨'], periodtoday: ['🌸', '💗'],
};
let px = 0, py = 0;
app.addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; }, { passive: true });

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  if (act === 'closesheet' && e.target.closest('[data-stop]') && !e.target.closest('button')) return;
  const x = px || e.clientX, y = py || e.clientY;
  if (act === 'setmood') return burst(x, y, [el.querySelector('.f')?.textContent || '🌷'], 7, 80);
  if (act === 'quick') return burst(x, y, [/[a-z]/i.test(el.dataset.v) ? '💗' : el.dataset.v], 5, 60);
  if (act === 'nextnote') { flipNext = true; return; }
  if (BURSTS[act]) {
    // bursts for actions that save: wait a beat so it lands with the result
    setTimeout(() => burst(x, y, BURSTS[act], 7, 85), 120);
    return;
  }
  ripple(x, y);
}, true);

// ---------- note flips to the next one ----------
let flipNext = false;
new MutationObserver(() => {
  if (flipNext) {
    const n = app.querySelector('.note');
    if (n) { flipNext = false; n.classList.remove('flip-in'); void n.offsetWidth; n.classList.add('flip-in'); }
  }
  hookEasterEggs();
  developPhotos();
}).observe(app, { childList: true, subtree: true });

// ---------- polaroids "develop" when they load ----------
function developPhotos() {
  app.querySelectorAll('.pol img:not([data-dev])').forEach((img) => {
    img.dataset.dev = '1';
    if (img.complete) return;
    img.classList.add('developing');
    img.addEventListener('load', () => img.classList.add('developed'), { once: true });
  });
}

// ---------- easter eggs ----------
// double-tap your name for hearts; press and hold "days together" for a little love note
const LINES = ['you’re my favourite person 💗', 'every day with you counts', 'still choosing you, always', 'my heart is yours ✨', 'lucky me 🍀'];
let lastTap = 0, holdT = null;
function hookEasterEggs() {
  const name = app.querySelector('.hd h1 em');
  if (name && !name.dataset.egg) {
    name.dataset.egg = '1';
    name.addEventListener('click', (e) => {
      const now = Date.now();
      if (now - lastTap < 350) {
        const r = name.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, ['💗', '💖', '💕', '💓'], 12, 110);
        name.classList.remove('beat'); void name.offsetWidth; name.classList.add('beat');
      }
      lastTap = now;
    });
  }
  const tog = app.querySelector('.together');
  if (tog && !tog.dataset.egg) {
    tog.dataset.egg = '1';
    const start = () => { holdT = setTimeout(() => {
      const r = tog.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + 10, ['💗', '💞', '✨'], 10, 90);
      const t = document.getElementById('toast');
      t.textContent = LINES[Math.floor(Math.random() * LINES.length)]; t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 2400);
      try { navigator.vibrate?.([10, 40, 10]); } catch {}
    }, 550); };
    const stop = () => clearTimeout(holdT);
    tog.addEventListener('pointerdown', start); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => tog.addEventListener(ev, stop));
  }
}

// ---------- slow drifting petals in the background ----------
if (!reduce) {
  const petals = document.createElement('div');
  petals.className = 'petals'; petals.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 9; i++) {
    const p = document.createElement('span');
    p.textContent = i % 3 === 0 ? '♥' : '❀';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.fontSize = 10 + Math.random() * 12 + 'px';
    p.style.animationDuration = 22 + Math.random() * 18 + 's';
    p.style.animationDelay = -Math.random() * 30 + 's';
    petals.appendChild(p);
  }
  document.body.prepend(petals);
}
