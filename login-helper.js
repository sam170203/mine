// Small sign-in comforts: remember the email, stop double taps, and suggest the Home Screen app on iPhone.
const app = document.getElementById('app');
const EMAIL_KEY = 'ols-email';
const getEmail = () => { try { return localStorage.getItem(EMAIL_KEY) || ''; } catch { return ''; } };
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
const standalone = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
let lastSubmit = 0;

// Run before the app's own submit handler (capture phase).
app.addEventListener('submit', (ev) => {
  if (ev.target.id !== 'authform') return;
  const now = Date.now();
  if (now - lastSubmit < 3000) { ev.preventDefault(); ev.stopImmediatePropagation(); return; }
  lastSubmit = now;
  const email = ev.target.querySelector('#f-email')?.value.trim();
  if (email) try { localStorage.setItem(EMAIL_KEY, email); } catch {}
  const btn = ev.target.querySelector('button[type=submit]');
  if (btn) { btn.disabled = true; btn.textContent = 'One moment…'; }
}, true);

function enhance() {
  const form = document.getElementById('authform');
  if (!form) return;
  const email = form.querySelector('#f-email');
  if (email && !email.value && getEmail()) {
    email.value = getEmail();
    const pw = form.querySelector('#f-pw');
    if (pw && document.activeElement?.tagName !== 'INPUT') pw.focus({ preventScroll: true });
  }
  if (email) email.setAttribute('autocomplete', 'username email');
  if (isIOS && !standalone && !form.querySelector('.ios-tip')) {
    const tip = document.createElement('p');
    tip.className = 'small muted ios-tip';
    tip.style.cssText = 'margin-top:16px;line-height:1.5;text-align:center';
    tip.innerHTML = 'Tip: tap <b>Share</b> → <b>Add to Home Screen</b>. It opens like an app and keeps you signed in.';
    form.appendChild(tip);
  }
}
new MutationObserver(enhance).observe(app, { childList: true, subtree: true });
enhance();
