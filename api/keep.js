// Keeps the sign-in in a cookie set by the server (HttpOnly, 400 days).
// Safari wipes data saved by page scripts; it does not cap cookies the site's own server sets.
const NAME = 'ols_rt';
const MAX = 400 * 24 * 60 * 60;
const read = (req) => {
  const m = (req.headers.cookie || '').match(new RegExp('(?:^|; )' + NAME + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : null;
};
const set = (res, v, age) => res.setHeader('Set-Cookie', `${NAME}=${encodeURIComponent(v)}; Max-Age=${age}; Path=/api; HttpOnly; Secure; SameSite=Lax`);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ t: read(req) });
  if (req.method === 'DELETE') { set(res, '', 0); return res.status(204).end(); }
  if (req.method === 'POST') {
    if (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') return res.status(403).end();
    let body = '';
    for await (const c of req) { body += c; if (body.length > 4096) return res.status(413).end(); }
    const t = body.trim();
    if (!/^[A-Za-z0-9_\-.]{8,512}$/.test(t)) return res.status(400).end();
    set(res, t, MAX); return res.status(204).end();
  }
  res.status(405).end();
};
