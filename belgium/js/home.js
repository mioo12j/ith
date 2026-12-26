/* home.js: the start page. Walks the visitor through the dyers' yard and looks after the small things that can be tried on each cloth.
   The words are in index.html, the six competitions in programme.js, the cloths in worlds/yard.js. */
import {$, $$, el, say, calm} from './site.js';
import {SIX} from './programme.js';
import './sewing.js';
const root = document.documentElement, yard = $('.yard'), prizes = $('.prizes'), q = new URLSearchParams(location.search), flat = () => root.classList.contains('flat'), six = Object.fromEntries(SIX.map(c => [c.id, c]));
const port = () => innerWidth / innerHeight < .82, turns = matchMedia('(max-width:1199px),(max-height:799px),(max-aspect-ratio:82/100)'), INK = {policy: 1, quiz: 1, music: 1, comic: 1, prizes: 1};       // cloths dark enough for light letters

/* ---- the yard ---- */
let S = null, W = null;
if (scrollY > innerHeight * .5) $('.open').classList.remove('on');
const go = async () => {
  const [{Story}, m, gold] = await Promise.all([import('./story.js'), import('./worlds/yard.js'), import('./worlds/coins.js')]), canvas = $('.stage'); W = m.default;
  /* a word on a cloth says when it comes and goes as a part of the time that cloth has */
  const time = () => { const p = port(); $$('.st [data-u]', yard).forEach(e => { const [a, b] = m.AT[e.closest('.st').dataset.st], [u, v] = (p && e.dataset.up || e.dataset.u).split(',').map(Number); e.dataset.t = [a + (b - a) * u, a + (b - a) * v, .007].join(); }); for (const i in m.AT) { const k = document.getElementById(i); if (k && k.matches('.mark')) k.style.setProperty('--t', m.AT[i][0] + (m.AT[i][1] - m.AT[i][0]) * .3); } if (S) S.beats[0].forEach(b => { [b.a, b.b] = b.el.dataset.t.split(',').map(Number); }); };
  /* a metre of cloth in pixels, and where the words may stand */
  const fit = () => { const w = innerWidth, h = innerHeight, f = W.frame({port: port(), asp: w / h}), k = w / 2 / f.hw, pad = Math.max(20, w * .04), edge = Math.max(pad, (f.hw - 1.467) * k + 28); root.style.setProperty('--px', k.toFixed(2) + 'px'); root.style.setProperty('--edge', Math.round(edge) + 'px'); root.style.setProperty('--tw', Math.round(Math.min(w / 2 - edge - 18, 640)) + 'px'); };
  time(); fit(); let was; addEventListener('resize', () => { time(); fit(); });
  let id = '', slow = 0; const t0 = {};
  S = new Story(canvas, [yard, prizes], [() => Promise.resolve(m), () => Promise.resolve(gold)], {base: 'art/', onlost: plain, ontick(st, {i, t}) {
    if (st.state.intro === undefined) st.state.intro = scrollY > innerHeight * .4 || calm ? 1 : 0; else if (st.state.intro < 1) st.state.intro = Math.min(1, st.state.intro + st.state.dt / 3.4);
    let now = i ? 'prizes' : ''; if (!i) for (const c of SIX) { const [a, b] = m.AT[c.id]; if (t >= a - .004 && t < b - .004) now = c.id; }
    if (now !== id) { id = now; root.classList.toggle('dark', !!INK[id]); $$('.dyes a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); $('.dyes').classList.toggle('on', !!six[id]); if (id !== 'speaking') hush(); }
    if (six[id]) { const [a, b] = m.AT[id], e = $(`.st[data-st=${id}] .say`), two = (t - a) / (b - a) > (turns.matches ? .47 : .34); if (e.classList.contains('two') !== two) { e.classList.toggle('two', two); if (two && id === 'policy') climb(); } }
    if (!q.has('move') && st.scale < .62 && st.acc > 105 && ++slow > 45) plain();
  }});
  addEventListener('pagehide', () => S.stop()); addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  addEventListener('scroll', () => { const o = prizes.getBoundingClientRect().bottom < -40; if (o === S.hold) return; S.hold = o; if (!o) { fit(); S.size(); } }, {passive: true});       // the wind drops when nobody is in the yard
  await S.start(); root.classList.add('live'); window.exchange.S = S;
};
function plain() { if (S) S.stop(); const e = S && $('.dyes a[aria-current]'); root.classList.add('flat'); root.classList.remove('live', 'dark'); if (e) $(e.hash).scrollIntoView(); }

/* ---- hopping from cloth to cloth ---- */
const dyes = el('nav', 'dyes', undefined, {'aria-label': 'The six cloths'}); SIX.forEach(c => { const a = el('a', 'd-' + c.id, undefined, {href: '#' + c.id}); a.append(el('span', '', c.name)); dyes.append(a); }); $('main').append(dyes);
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), m = a && a.hash.length > 1 && $(a.hash); if (!m || a.matches('.skip')) return; e.preventDefault(); history.replaceState(null, '', a.hash); const y = m.getBoundingClientRect().top + scrollY, far = Math.abs(y - scrollY) / innerHeight; scrollTo({top: y, behavior: calm || flat() || far > 7 ? 'instant' : 'smooth'}); });

/* ---- 1 policy: an idea goes up, storey by storey ---- */
const fl = $$('.floors li'), P = six.policy, ch = $$('[data-st=policy] .chip'); let up = 0;
function climb(i = up) { up = i; ch.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); fl.forEach((li, j) => { clearTimeout(li.t); li.classList.remove('in'); li.t = setTimeout(() => { li.lastElementChild.textContent = P.tries[i].a[j]; li.classList.add('in'); if (S) S.state['hop' + j] = S.state.time; }, calm ? 0 : 160 + j * 330); }); }
ch.forEach((b, i) => b.addEventListener('click', () => climb(i))); fl.forEach(li => li.classList.add('in')); ch[0].setAttribute('aria-pressed', 'true');

/* ---- 2 quiz: the crane asks ---- */
{ const Q = six.quiz.tries, box = $('.ask'); let n = 0; const put = () => { const t = Q[n], p = el('p', 'qq', t.q), g = el('div', 'chips', undefined, {role: 'group'}), r = el('p', 'res', '', {role: 'status'}), b = el('button', 'lnk', 'Another one', {type: 'button', hidden: ''});
    t.o.forEach((o, i) => { const c = el('button', 'chip', o, {type: 'button'}); c.addEventListener('click', () => { const ok = i === t.r; $$('button', g).forEach((x, j) => { x.disabled = true; x.classList.toggle('yes', j === t.r); x.classList.toggle('no', j === i && !ok); }); r.textContent = (ok ? '' : 'Not quite. ') + t.say; if (S) S.state[ok ? 'dance' : 'shake'] = S.state.time; b.hidden = false; }); g.append(c); });
    b.addEventListener('click', () => { n = (n + 1) % Q.length; put(); $('.chip', box).focus({preventScroll: true}); }); box.replaceChildren(p, g, r, b); }; put(); }

/* ---- 3 poetry: the flame likes company ---- */
$('#verse').addEventListener('input', () => { if (S) S.state.flare = Math.min(1, (S.state.flare || 0) + .38); });

/* ---- 4 music: five flowers, five notes ---- */
let ac = null; const N = six.music.notes;
function pluck(i) { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime + .01, f = 261.63 * 2 ** (N[i][1] / 12), out = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(4200, t); lp.frequency.exponentialRampToValueAtTime(700, t + 1.4); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(.20, t + .008); out.gain.exponentialRampToValueAtTime(.0006, t + 2.2); lp.connect(out); out.connect(ac.destination);
  for (const [k, g, ty] of [[1, .7, 'triangle'], [2.003, .28, 'sine'], [3.01, .16, 'sine'], [.5, .25, 'sine']]) { const o = ac.createOscillator(), a = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f * k * 1.012, t); o.frequency.exponentialRampToValueAtTime(f * k, t + .06); a.gain.value = g; o.connect(a); a.connect(lp); o.start(t); o.stop(t + 2.3); } }
const beats = [0, 0, 0, 0, 0]; let tick = 0; const fall = () => { let on = false; beats.forEach((b, i) => { beats[i] = b < .01 ? 0 : b * .9; on = on || beats[i] > 0; }); if (on) requestAnimationFrame(fall); else tick = 0; };
$$('[data-st=music] [data-n]').forEach(b => b.addEventListener('pointerdown', () => strike(b))); $$('[data-st=music] .keys button').forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) strike(b); } }));
function strike(b) { const i = +b.dataset.n; pluck(i); beats[i] = 1; if (S) S.state.beats = beats; $$(`[data-st=music] [data-n="${i}"]`).forEach(x => { x.classList.remove('hit'); void x.offsetWidth; x.classList.add('hit'); }); if (!tick) { tick = 1; requestAnimationFrame(fall); } }

/* ---- the coins: flick one and it spins ---- */
function ping(big) { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime + .005, f = big ? 1480 : 2100; for (const [k, g, d] of [[1, .10, 1.5], [2.76, .06, .9], [5.4, .035, .45], [8.93, .02, .25]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f * k; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d); } }
prizes.addEventListener('click', e => { if (!S || S.cur !== 1 || e.target.closest('a,button')) return; const w = S.W[1], c = w && w.ok && w.flick(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2, S.view(), S.local(1, S.pos)); if (c) ping(c.r > .7); });

/* ---- 6 speaking: a topic, and one minute ---- */
{ const T = six.speaking.topics, p = $('.topic'), b = $('[data-st=speaking] .go'), more = $('.another'); let n = 0, end = 0, id = 0; const stop = () => { clearInterval(id); id = 0; b.textContent = 'Start the minute'; b.style.removeProperty('--p'); b.classList.remove('run'); };
  more.addEventListener('click', () => { n = (n + 1) % T.length; p.textContent = T[n]; stop(); }); b.addEventListener('click', () => { if (id) { stop(); return; } end = performance.now() + 60000; b.classList.add('run'); const f = () => { const s = Math.max(0, Math.ceil((end - performance.now()) / 1000)); b.textContent = `0:${String(s).padStart(2, '0')}  Stop`; b.style.setProperty('--p', 1 - s / 60); if (!s) { stop(); b.textContent = 'Once more'; if (S) S.state.crow = S.state.time; say('Time!'); } }; f(); id = setInterval(f, 250); if (S) S.state.crow = S.state.time; }); window.hushTimer = stop; }
function hush() { window.hushTimer && window.hushTimer(); }

/* on paper: the still version */
const asked = $$('.qs details'); let was = null, opened = [];
addEventListener('beforeprint', () => { was = root.className; opened = asked.map(q => q.open); asked.forEach(q => { q.removeAttribute('name'); q.open = true; }); root.classList.remove('live', 'dark'); root.classList.add('flat'); $$('.still,.after img').forEach(i => { i.loading = 'eager'; }); }); 
addEventListener('afterprint', () => { if (was !== null) root.className = was; was = null; asked.forEach((q, i) => { q.open = !!opened[i]; q.setAttribute('name', 'ask'); }); });

window.exchange = {S: null, plain};
if (flat()) root.classList.add('ready'); else go().catch(e => { console.warn(e); plain(); });
