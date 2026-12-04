// Supabase client with sturdier session storage, so the app stays signed in after it's closed.
// The login is kept in localStorage, IndexedDB and a long-lived cookie; if one gets cleared, the others restore it.
import { createClient as realCreateClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm?real';

const DB = 'our-space', STORE = 'kv';
let dbp;
const db = () => (dbp ??= new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
}));
const idb = {
  async get(k) { try { const d = await db(); return await new Promise((res) => { const q = d.transaction(STORE).objectStore(STORE).get(k); q.onsuccess = () => res(q.result ?? null); q.onerror = () => res(null); }); } catch { return null; } },
  async set(k, v) { try { const d = await db(); await new Promise((res) => { const t = d.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(v, k); t.oncomplete = t.onerror = () => res(); }); } catch {} },
  async del(k) { try { const d = await db(); await new Promise((res) => { const t = d.transaction(STORE, 'readwrite'); t.objectStore(STORE).delete(k); t.oncomplete = t.onerror = () => res(); }); } catch {} },
};

const CH = 3000, YEAR = 60 * 60 * 24 * 365;
const jar = () => Object.fromEntries(document.cookie.split('; ').filter(Boolean).map((c) => { const i = c.indexOf('='); return [c.slice(0, i), c.slice(i + 1)]; }));
const cookie = {
  get(k) {
    const all = jar(); let out = '', i = 0;
    while (all[`${k}.${i}`] !== undefined) { out += all[`${k}.${i}`]; i++; }
    try { return out ? decodeURIComponent(out) : null; } catch { return null; }
  },
  set(k, v) {
    const enc = encodeURIComponent(v), n = Math.ceil(enc.length / CH);
    for (let i = 0; i < n; i++) document.cookie = `${k}.${i}=${enc.slice(i * CH, (i + 1) * CH)}; max-age=${YEAR}; path=/; samesite=lax; secure`;
    const all = jar(); for (let i = n; all[`${k}.${i}`] !== undefined; i++) document.cookie = `${k}.${i}=; max-age=0; path=/`;
  },
  del(k) { const all = jar(); for (let i = 0; all[`${k}.${i}`] !== undefined; i++) document.cookie = `${k}.${i}=; max-age=0; path=/`; },
};

const ls = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};

export const durableStorage = {
  async getItem(k) {
    let v = ls.get(k) || (await idb.get(k)) || cookie.get(k);
    if (v) ls.set(k, v);
    return v;
  },
  async setItem(k, v) { ls.set(k, v); cookie.set(k, v); await idb.set(k, v); },
  async removeItem(k) { ls.del(k); cookie.del(k); await idb.del(k); },
};

try { navigator.storage?.persist?.(); } catch {}

export function createClient(url, key, opts = {}) {
  return realCreateClient(url, key, {
    ...opts,
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: durableStorage, ...(opts.auth || {}) },
  });
}
export * from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm?real';
