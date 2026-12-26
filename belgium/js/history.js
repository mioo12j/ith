/* history.js: starts the scroll story, opens the pins, ties the ten knots, and lets the bird lead if you'd rather sit back. */
import {$, $$, el, say} from './site.js';
const root = document.documentElement, q = new URLSearchParams(location.search), secs = $$('.w'), flat = () => root.classList.contains('flat');

/* ---- ten knots on one thread ---- */
const knots = $('.knots'); secs.forEach(s => { const a = el('a', '', undefined, {href: '#' + $('.mark', s)?.id}); a.append(el('span', '', s.dataset.name)); knots.append(a); }); const ties = $$('a', knots);

if (scrollY > innerHeight * .5) $('.hero-t').classList.remove('on');   /* the first words don't wait for the pictures, unless you arrive further down */
let S = null, lead = false;
const go = async () => {
  const {Story} = await import('./story.js'), canvas = $('.stage');
  await Promise.all([document.fonts.load('600 100px "EB Garamond"'), document.fonts.load('italic 600 100px "EB Garamond"'), document.fonts.load('100px "Tiro Devanagari Hindi"', 'क')]);
  let slow = 0, was = -1;
  S = new Story(canvas, secs, secs.map(s => () => import(`./worlds/${s.dataset.world}.js`)), {base: 'art/', titled: true, onlost: plain, onpin: place, ontick(st, L) {
    if (L.i !== was) { was = L.i; ties.forEach((a, i) => i === was ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
    const w = secs[L.i].dataset.world, dark = /^(thread|unicorn|panels)$/.test(w) || (w === 'day' ? L.t < .845 : w === 'praline' && L.t > .945); if (dark !== root.classList.contains('dark')) root.classList.toggle('dark', dark);
    if (open && (!open.pin.classList.contains('on') || Math.abs(scrollY - open.y) > innerHeight * .4)) fold();
    if (!q.has('move') && st.scale < .62 && st.acc > 105 && ++slow > 45) plain();   /* a computer without a graphics card gets the illustrated paper */
  }});
  addEventListener('pagehide', () => { S.stop(); });
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  await S.start(); root.classList.add('live');
};
/* no WebGL, lost it, or it is too slow here: the same stories as an illustrated page, with the pins as small notes under the words */
const notes = () => secs.forEach(s => { const P = $$('.pin', s); if (!P.length || $('.notes', s)) return; const n = el('div', 'notes'); n.append(...P); s.append(n); });
function plain() { notes(); if (S) S.stop(); const y = S ? S.cur || 0 : 0; root.classList.add('flat'); root.classList.remove('live', 'dark'); lead = false; if (y) secs[y].scrollIntoView(); }
/* paper gets the illustrated page too */
let was = ''; addEventListener('beforeprint', () => { if (flat()) return; was = root.className; root.classList.remove('live', 'dark'); root.classList.add('flat'); $$('.still').forEach(i => { i.loading = 'eager'; }); });
addEventListener('afterprint', () => { if (was) root.className = was; was = ''; });
if (flat()) notes(); else go().catch(e => { console.warn(e); plain(); });

/* ---- pins: press one and a slip of paper unfolds beside it ---- */
let open = null; const slip = el('aside', 'slip', undefined, {hidden: '', tabindex: '-1'}); document.body.append(slip);
const fold = back => { if (!open) return; const b = $('button', open.pin); b.setAttribute('aria-expanded', 'false'); slip.classList.remove('in'); const o = open; open = null; setTimeout(() => { if (!open) slip.hidden = true; }, 300); if (back) b.focus({preventScroll: true}); return o; };
/* a name never leaves the screen: it changes sides if there is no room, and slides in if there still isn't */
function hang(p, k) { p.far = k[1]; p.south = k[2] > 0; p.style.setProperty('--r', k[0] + 'deg'); p.style.setProperty('--x', k[1] + 'px'); p.style.setProperty('--y', k[2] + 'px'); p.style.setProperty('--w', Math.hypot(k[1], k[2]) - 11 + 'px'); }
function place(p, x, y, fresh) { const n = $('.nm', p), w = p.w || (p.w = n.offsetWidth), W = innerWidth; if (!w) return; if (fresh) { const u = $('.beat.on', p.closest('.w')), q = u && u.getBoundingClientRect(), floor = q && q.top > y - 8 && x > q.left - 150 && x < q.right + 150 ? q.top + 6 : innerHeight, south = p.low ? y + 56 < floor : y < 56; if (south !== p.south) hang(p, south ? DIR.se : DIR.ne); } const X = p.far; if (fresh) { const b = $('.beat.on:not(.c)', p.closest('.w')), r = b && b.getBoundingClientRect(), by = r && y > r.top - 20 && y < r.bottom + 60, e = x + X + w < (by && r.left > x ? r.left - 12 : W - 8), o = x - X - w > (by && r.right < x ? r.right + 12 : 8), west = p.side ? o || !e : !e && o; p.classList.toggle('west', west); } const west = p.classList.contains('west'), s = west ? Math.max(0, 8 - (x - X - w)) : Math.min(0, W - 8 - (x + X + w)); if (s !== p.slid) { p.slid = s; n.style.setProperty('--s', s.toFixed(1) + 'px'); } }
addEventListener('resize', () => $$('.pin').forEach(p => { p.w = 0; }));
const DIR = {ne: [-38, 40, -31], nw: [-38, 40, -31, 1], se: [34, 44, 30], sw: [34, 44, 30, 1]};
$$('.pin').forEach((p, i) => { const b = $('button', p), k = DIR[p.dataset.d || 'ne'], name = b.textContent; b.textContent = ''; b.append(el('i', 'ln'), el('span', 'nm', name)); b.setAttribute('aria-expanded', 'false'); p.side = k[3]; p.low = k[2] > 0; if (k[3]) p.classList.add('west'); hang(p, k);
  b.addEventListener('click', () => { if (open && open.pin === p) { fold(); return; } if (open) fold(); const src = $('div[hidden]', p), kids = [...src.cloneNode(true).children], a = el('div', 'a'), c = el('div', 'b'), x = el('button', 'cl', '×', {type: 'button', 'aria-label': 'Fold it up again'}); a.append(kids[0]); c.append(...kids.slice(1)); x.addEventListener('click', () => fold(true)); slip.replaceChildren(a, c, x); slip.setAttribute('aria-label', name); slip.hidden = false; slip.classList.remove('in');
    const r = b.getBoundingClientRect(), n = $('.nm', b).getBoundingClientRect(), w = slip.offsetWidth, h = slip.offsetHeight, mid = r.left + 24; let left = p.classList.contains('west') ? n.right - w : n.left, topp = n.bottom + 10; if (topp + h > innerHeight - 16) topp = Math.max(76, n.top - h - 10); left = Math.max(16, Math.min(innerWidth - w - 16, left)); slip.style.left = left + 'px'; slip.style.top = topp + 'px';
    b.setAttribute('aria-expanded', 'true'); open = {pin: p, y: scrollY}; void slip.offsetWidth; slip.classList.add('in'); slip.focus({preventScroll: true}); }); });
addEventListener('keydown', e => { if (e.key === 'Escape' && open) fold(true); });
addEventListener('scroll', () => { if (flat() && open && Math.abs(scrollY - open.y) > innerHeight * .4) fold(); }, {passive: true});

/* ---- hopping to a story: the paper goes blank for a moment ---- */
const hop = el('div', 'hop'); document.body.append(hop);
const jump = id => { const m = document.getElementById(id); if (!m) return; const f = () => { m.scrollIntoView({block: 'start', behavior: 'instant'}); history.replaceState(null, '', '#' + id); }; if (flat()) { m.closest('.w').scrollIntoView(); return; } hop.classList.add('on'); setTimeout(() => { f(); requestAnimationFrame(() => setTimeout(() => hop.classList.remove('on'), 120)); }, 260); };
document.addEventListener('click', e => { const a = e.target.closest('.knots a, a.go-1'); if (a) { e.preventDefault(); if (a.matches('.go-1') && !flat()) { lets(true); return; } lets(false); jump(a.hash.slice(1)); } });

/* ---- sit back: the page scrolls by itself, slower where there is something to read ---- */
const play = $('.play'), lets = on => { on = on && !flat(); if (lead === on) return; lead = on; play.setAttribute('aria-pressed', on); $('.a', play).toggleAttribute('hidden', on); $('.b', play).toggleAttribute('hidden', !on); $('span', play).textContent = on ? 'Pause' : 'Play the story'; if (on) { let y = scrollY, n0 = performance.now(), v = 0; const f = n => { if (!lead) return; const dt = Math.min(.05, (n - n0) / 1000); n0 = n; const read = secs[S?.cur || 0].querySelector('.beat.on'); v += ((open ? 0 : read ? .155 : .42) * innerHeight - v) * Math.min(1, dt * 2.2); y += v * dt; const end = secs.at(-1).getBoundingClientRect().bottom + scrollY - innerHeight; if (y >= end) { lets(false); return; } scrollTo({top: y, behavior: 'instant'}); requestAnimationFrame(f); }; requestAnimationFrame(f); } };
play.addEventListener('click', () => lets(!lead)); ['wheel', 'touchmove'].forEach(t => addEventListener(t, () => lets(false), {passive: true})); addEventListener('keydown', e => { if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test(e.key) && !e.target.closest('button,a,input')) lets(false); });
window.exchange = {get S() { return S; }, jump, plain};
