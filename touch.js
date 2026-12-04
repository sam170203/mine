// Touch polish for phones: reliable taps, soft press feedback, light haptics, and swipe-down sheets.
const app = document.getElementById('app');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. iOS only shows :active styles when a touch listener exists.
document.addEventListener('touchstart', () => {}, { passive: true });

// 2. Never swap the page out from under a finger, and skip redraws that change nothing.
let touching = false, pending = null, last = null;
const desc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
Object.defineProperty(app, 'innerHTML', {
  configurable: true,
  get() { return desc.get.call(this); },
  set(v) {
    if (v === last) return;
    if (touching) { pending = v; return; }
    pending = null; last = v; desc.set.call(this, v);
  },
});
// finger lifted: taps render straight away; a refresh that arrived mid-touch waits until the tap's click has fired
const lift = () => {
  touching = false;
  setTimeout(() => { if (pending !== null && !touching) { const v = pending; pending = null; app.innerHTML = v; } }, 80);
};
app.addEventListener('touchstart', () => { touching = true; }, { passive: true, capture: true });
app.addEventListener('touchend', lift, { passive: true, capture: true });
app.addEventListener('touchcancel', lift, { passive: true, capture: true });

// 3. Light haptic tick (Android vibrate, iOS 17.4+ switch trick).
const hapticEl = (() => {
  const label = document.createElement('label');
  label.setAttribute('aria-hidden', 'true');
  label.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden';
  const input = document.createElement('input');
  input.type = 'checkbox'; input.setAttribute('switch', ''); input.tabIndex = -1;
  label.appendChild(input); document.body.appendChild(label);
  return label;
})();
export function haptic() {
  try { if (navigator.vibrate) navigator.vibrate(8); else hapticEl.click(); } catch {}
}

// 4. Press feedback + double-tap guard.
const target = (e) => e.target.closest?.('[data-act], button, a, .chip, .sig, .env');
let pressed = null;
const release = () => { if (pressed) { const el = pressed; pressed = null; setTimeout(() => el.classList.remove('pressing'), 90); } };
app.addEventListener('pointerdown', (e) => {
  const el = target(e);
  if (!el || el.disabled) return;
  pressed = el; el.classList.add('pressing');
}, { passive: true });
['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => app.addEventListener(t, release, { passive: true }));
app.addEventListener('scroll', release, { passive: true, capture: true });

const QUIET = new Set(['closesheet', 'authmode', 'role']);
const ASYNC = new Set(['post', 'quick', 'sendreply', 'sendsos', 'sosseen', 'savelog', 'periodtoday', 'answer', 'addnote', 'sdadd', 'didit', 'undo', 'savesince', 'savebdays', 'setmood', 'addlike', 'marklike', 'addletter', 'openletter', 'addreason', 'addcomfort', 'uploadphoto', 'spin']);
let lastKey = '', lastAt = 0;
app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  if (act === 'closesheet' && e.target.closest('[data-stop]') && !e.target.closest('button')) return;
  const key = act + ':' + (el.dataset.id || el.dataset.v || '');
  const now = Date.now();
  if (ASYNC.has(act) && key === lastKey && now - lastAt < 1200) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  lastKey = key; lastAt = now;
  if (!QUIET.has(act)) haptic();
  if (ASYNC.has(act) && el.tagName === 'BUTTON') { el.classList.add('busy'); setTimeout(() => el.classList.remove("busy"), 1500); }
}, true);

// 5. Swipe a sheet down to close it.
let sy = 0, dy = 0, sheet = null;
app.addEventListener('touchstart', (e) => {
  const s = e.target.closest('.sheet');
  if (!s || s.scrollTop > 0 || e.target.closest('input, textarea, select, .letter-paper')) return;
  sheet = s; sy = e.touches[0].clientY; dy = 0; s.style.transition = 'none';
}, { passive: true });
app.addEventListener('touchmove', (e) => {
  if (!sheet) return;
  dy = Math.max(0, e.touches[0].clientY - sy);
  sheet.style.transform = `translateY(${dy}px)`;
}, { passive: true });
app.addEventListener('touchend', () => {
  if (!sheet) return;
  const s = sheet; sheet = null;
  s.style.transition = reduce ? 'none' : 'transform .32s cubic-bezier(.2,.8,.2,1)';
  if (dy > 90) {
    s.style.transform = 'translateY(110%)';
    setTimeout(() => s.querySelector('[data-act=closesheet]')?.click(), reduce ? 0 : 220);
  } else s.style.transform = '';
}, { passive: true });
