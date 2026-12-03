# Our Little Space 🌸

A private, two-person web app for a couple: a vent space, cycle phase tracker, quick signals, a daily question, a shared "someday" list with a date picker, love notes and birthday countdowns.

Live: https://our-little-space-ebon.vercel.app

## Stack
- Plain HTML, CSS and JavaScript (no build step), installable as a PWA
- Supabase for auth, Postgres (with row-level security) and realtime updates
- Hosted on Vercel as a static site

## Files
- `index.html` – shell, fonts, manifest
- `style.css` – the whole look (pink paper-journal theme)
- `app.js` – all views and logic
- `sw.js`, `manifest.webmanifest`, `icons/` – install-to-home-screen support
- `supabase/schema.sql` – database tables and security rules

## Run locally
Any static server works, e.g. `npx serve .`, then open the printed URL.

## Notes
- Only two accounts can ever join (one "her", one "him"), enforced in the database.
- Thoughts marked "Only me" are hidden from the partner by row-level security, not just in the UI.
- Daily-question answers stay locked until both people have answered.
