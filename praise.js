// Compliments for her: picked by moment (mood, cycle phase, time of day, what she just did).
const P = {
  general: [
    'You make every room softer just by being in it.', 'Your smile could fix a bad week.', 'You’re honestly the prettiest person {he} has ever seen.',
    'The way you care about people is rare.', 'You’re smart in a way that makes people want to listen.', 'You have the kindest heart.',
    'Your laugh is {his} favourite sound.', 'You’re doing so much better than you think.', 'You’re so easy to love.',
    'Everything feels lighter when you’re around.', 'You’re beautiful, inside and out. Both.', 'Your eyes are unfair, honestly.',
    'You handle hard things with so much grace.', 'You make ordinary days feel special.', 'Being yours is {his} favourite thing.',
    'You’re stronger than you give yourself credit for.', 'You have the cutest little expressions.', 'You’re the definition of “worth it”.',
    'You’re a whole vibe, every single day.', 'Your heart is the best thing about the world.', 'You make {him} want to be better.',
    'You’re funny in the best way.', 'You glow. Even on tired days.', 'You deserve every good thing coming your way.',
    'You’re magic, and you don’t even notice.', 'The world is lucky you’re in it. {he} is luckier.', 'You’re so thoughtful, it’s adorable.',
    'You look good in literally everything.', 'Your vibe is soft and powerful at once.', 'You’re {his} calm place.',
  ],
  morning: ['Good morning, gorgeous ☀️', 'Morning, prettiest girl in the world 🌸', 'Rise and shine, beautiful 💗'],
  night: ['Goodnight, beautiful. You did amazing today 🌙', 'Sleep well, cutest human alive 💤', 'Rest that pretty head 🌙'],
  mood: {
    glowing: ['Of course you’re glowing. You always do 🌻', 'That glow suits you so well ✨'],
    happy: ['Your happiness is contagious 🌷', 'Seeing you happy is the best thing 💗'],
    calm: ['Calm looks beautiful on you 🌼', 'You bring peace to everyone around you'],
    tired: ['You’ve been working so hard. So proud of you 🍃', 'Rest, love. You’ve earned it.'],
    low: ['Even on low days you’re the strongest person {he} knows 🥀', 'It’s okay to feel low. You’re still wonderful.'],
    sad: ['Sending the biggest hug. You’re so loved 🌧️💗', 'Your feelings matter, and so do you. Always.'],
  },
  phase: {
    menstrual: ['You’re literally a superhero right now 🩸💪', 'Doing all this on D-day? Queen behaviour.'],
    follicular: ['New-week energy looks good on you 🌱', 'Watch out world, she’s back ✨'],
    ovulation: ['You’re radiant today. Like, actually ✨', 'Main character energy, fully unlocked 💫'],
    luteal: ['Cosy and still the cutest 🌙', 'Even moody, you’re adorable. Sorry, it’s true.'],
  },
  act: {
    post: ['Thank you for sharing that. You’re so brave 💌', 'Your thoughts are safe here, and so worth hearing.', 'Love how honest you are 💗'],
    answer: ['Your mind is beautiful 💞', 'That answer was so you. Love it.'],
    sendsos: ['Asking for what you need is strong 💗', 'You deserve all the hugs.'],
    addlike: ['Great taste. As always 🎁', 'Noted, your majesty 👑'],
    addcomfort: ['Taking care of yourself is so attractive 🧸'],
    sdadd: ['Best date ideas ever. You’re so fun 🎟️'],
    savelog: ['Look at you, taking care of yourself 🌸'], periodtoday: ['Be gentle with yourself today. You’re doing great 🌸'],
    quick: ['You’re sweet 💗'], sendreply: ['You’re the cutest 💬'],
  },
};
let recent = [];
const fill = (t, him) => t.replaceAll('{he}', him).replaceAll('{him}', him).replaceAll('{his}', him + '’s');
function pick(list, him) {
  const pool = list.filter((x) => !recent.includes(x));
  const t = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length || list.length))];
  recent = [t, ...recent].slice(0, 12);
  return fill(t, him);
}
export function praiseFor({ him = 'he', act, mood, phase } = {}) {
  if (act && P.act[act]) return pick(P.act[act], him);
  if (mood && P.mood[mood]) return pick(P.mood[mood], him);
  if (phase && P.phase[phase] && Math.random() < 0.35) return pick(P.phase[phase], him);
  return pick(P.general, him);
}
// Same line for both of you on a given day (so he sees what she sees)
export function dailyPraise(him, day = new Date().toISOString().slice(0, 10)) {
  let h = 0; for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return fill(P.general[h % P.general.length], him);
}
export function greetingPraise(him) {
  const h = new Date().getHours();
  if (h >= 5 && h < 11 && Math.random() < 0.6) return pick(P.morning, him);
  if ((h >= 22 || h < 4) && Math.random() < 0.6) return pick(P.night, him);
  return pick(P.general, him);
}

let popT;
export function praisePop(text) {
  let el = document.querySelector('.praise-pop');
  if (!el) { el = document.createElement('div'); el.className = 'praise-pop'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = `<span class="pp-heart">💗</span><span>${text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>`;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(popT); popT = setTimeout(() => el.classList.remove('show'), 3400);
}
