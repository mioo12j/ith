/* basket.js: the vase. Choosing a competition puts its flower in; the number is how many of you are going.
   What you chose stays in this browser. What you type about yourself stays in this tab only, and goes when you close it. */
import {PROGRAMME, FIND, quote} from './programme.js';
const KEY = 'ith_vase', WHO = 'ith_letter', DONE = 'ith_posted', on = new Set();
const get = (s, k) => { try { return JSON.parse(s.getItem(k) || 'null'); } catch (e) { return null; } }, put = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch (e) {} };
const none = {getItem: () => null, setItem() {}}, store = (() => { try { return window.localStorage || none; } catch (e) { return none; } })(), tab = (() => { try { return window.sessionStorage || none; } catch (e) { return none; } })();
let S = {mode: 'me', n: {}};
const read = () => { const o = get(store, KEY) || {}; S = {mode: o.mode === 'school' ? 'school' : 'me', n: {}}; for (const id in o.n || {}) { const v = Math.floor(+o.n[id]); if (FIND.has(id) && v >= 1 && v <= PROGRAMME.most) S.n[id] = v; } };
const tell = why => on.forEach(f => f(basket, why)), keep = why => { put(store, KEY, S); tell(why); };
export const basket = {
  get mode() { return S.mode; }, set mode(m) { S.mode = m === 'school' ? 'school' : 'me'; keep({mode: true}); },
  get ids() { return Object.keys(S.n); }, count: id => S.n[id] || 0, get size() { return Object.keys(S.n).length; },
  set(id, n) { if (!FIND.has(id)) return; const had = S.n[id] || 0, m = {...S.n}; n = Math.max(0, Math.min(PROGRAMME.most, Math.floor(n) || 0)); if (n) m[id] = n; S.n = n ? m : Object.fromEntries(Object.entries(m).filter(([k]) => k !== id)); keep({id, had, n}); },
  empty() { S.n = {}; keep({all: true}); },
  get items() { return basket.ids.map(id => ({id, n: S.n[id], c: FIND.get(id)})).sort((a, b) => a.c.no - b.c.no); },
  get price() { return quote(basket.items, S.mode, '') || {sub: 0, heads: 0, school: 0, cut: 0, total: 0, codes: []}; },
  on(f) { on.add(f); f(basket, {}); },
  letter: {get: () => get(tab, WHO), set: v => put(tab, WHO, v)}, posted: {get: () => get(tab, DONE), set: v => put(tab, DONE, v)}
};
read(); addEventListener('storage', e => { if (e.key === KEY) { read(); tell({away: true}); } });
