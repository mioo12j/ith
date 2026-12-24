/* The home page: scroll drives the train, then the station hall takes over. */
const d = document, root = d.documentElement, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, box = $('#ride'), cv = $('canvas', box), stops = $$('.stop'), hot = $('.hot'), go = $$('[data-go]', hot), xp = $('.xp i', hot), lvl = $('.xp b', hot), head = $('.top');
const how = $('.how'), H = $$('.halt'), W = { i: -1 };
let ride, tops = [], cur = -1, away = false, side = false;
const measure = () => { tops = stops.map(s => [s.offsetTop, s.offsetHeight]); };
const place = () => { const y = scrollY; let i = tops.findLastIndex(t => y >= t[0]); if (i < 0) i = 0; return i + clamp((y - tops[i][0]) / tops[i][1]); };

function scene() {
  const u = place(), end = tops[9][0] + tops[9][1], out = scrollY > end - innerHeight * .02, i = clamp(Math.floor(u + .28), 0, 9), s = stops[i];
  stops.forEach((x, k) => x.classList.toggle('in', k === 0 ? u < .34 : u > k - .16 && u < k + .47));
  const riding = scrollY < end - innerHeight * .35; d.body.classList.toggle('riding', riding); hot.classList.toggle('show', u > .22 && riding);
  const shown = stops.find(x => x.classList.contains('in')); box.dataset.side = shown ? (shown.classList.contains('hero') ? 'foot' : shown.classList.contains('left') ? 'left' : 'right') : ''; if (shown || cur !== i) box.dataset.tone = s.dataset.tone;
  head.classList.toggle('on-dark', riding && s.dataset.tone === 'dark');
  if (i !== cur) { cur = i; go.forEach(a => +a.dataset.go === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); const a = go[i - 1]; if (a && a.parentNode.parentNode.scrollWidth > a.parentNode.parentNode.clientWidth) a.parentNode.parentNode.scrollTo({ left: a.offsetLeft - a.parentNode.parentNode.clientWidth / 2 + 22, behavior: 'smooth' }); }
  xp.style.width = clamp((u - .2) / 9.2) * 100 + '%'; lvl.textContent = Math.max(1, i);
  if (ride) ride.goal = Math.min(u, 9.5); const wk = out && walking(); if (wk !== side) { side = wk; box.classList.toggle('side', wk); W.w && W.w.show(wk); } const gone = out && !wk; if (away !== gone) { away = gone; box.classList.toggle('gone', gone); if (!gone) tick(); }
}
let busy = false; const tick = () => { if (busy) return; busy = true; requestAnimationFrame(function f(now) { if (!ride || away || d.hidden) { busy = false; return; } if (side) { W.w.frame(now); halts(); } else ride.frame(now); requestAnimationFrame(f); }); };

async function start() {
  measure(); scene(); addEventListener('scroll', scene, { passive: true }); addEventListener('resize', () => { measure(); scene(); ride && ride.resize(); });
  new ResizeObserver(() => { measure(); scene(); }).observe(d.body);
  go.forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = tops[+a.dataset.go]; scrollTo({ top: t[0] + t[1] * .10, behavior: calm ? 'auto' : 'smooth' }); history.replaceState(null, '', a.hash); }));
  $$('a[href="#science"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go[0].click(); }));
  const save = navigator.connection && navigator.connection.saveData;
  try {
    if (save || !window.DecompressionStream) throw Error('light'); const t = d.createElement('canvas').getContext('webgl2'); if (!t) throw Error('no webgl2');
    const { Ride } = await import('./ride.js?v=1'); ride = new Ride(cv, { base: 'assets/world/' }); ride.reduced = calm; ride.touch = matchMedia('(hover: none)').matches;
    ride.o.onready = () => { root.classList.add('gl'); if (!calm) { how.classList.add('live'); measure(); } box.classList.add('on'); ride.resize(); tick(); }; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); flat(); }); scene(); if (ride.goal > .5) ride.u = ride.goal; await ride.start();
  } catch (e) { if (!/light|webgl/i.test(e.message)) console.error(e); flat(); return; }
  d.addEventListener('visibilitychange', () => { if (!d.hidden && !away) tick(); });
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { ride.point(e.clientX / innerWidth, e.clientY / innerHeight); } }, { passive: true });
  const LINES = { orin: ['I can see the next stop from here.', 'Look far. Start small.', 'Whoo’s ready?'], pip: ['Hello! Yes, you!', 'Pick the one that makes you nervous.', 'All aboard!'], moss: ['I read the rules. Twice.', 'Slow is fine. Stopping isn’t.', 'Checked, and checked again.'], sol: ['Express delivery!', 'Can’t stop, letters to post.', 'Bzzz.'], coon: ['Is that snack for everyone?', 'Best seat on the train.', 'Again! Again!'], cub: ['…hi.', 'It’s snowing petals.', 'Five more minutes.'] }, n = {};
  addEventListener('click', e => { if (away || e.target.closest('a, button, .hot, dialog, input, .sec:not(.how)')) return; const r = ride.tap(e.clientX / innerWidth, e.clientY / innerHeight); if (!r) return; const p = ride.where(r), L = LINES[r]; ITHSay(L[n[r] = ((n[r] ?? -1) + 1) % L.length], p[0] * innerWidth, p[1] * innerHeight); });
  addEventListener('pointermove', e => { if (e.pointerType === 'touch' || away) return; const p = ride.ps && Object.keys(ride.ps).some(k => { const q = ride.where(k); return q && Math.hypot(q[0] * innerWidth - e.clientX, q[1] * innerHeight + 40 - e.clientY) < 46; }); box.style.cursor = d.body.style.cursor = p ? 'pointer' : ''; }, { passive: true });
  if (d.body.classList.contains('riding')) $('.brand').addEventListener('click', e => { if (scrollY < 40) { e.preventDefault(); ride.whistle(); } });
}
/* stills of the islands stand in when the ride can't run */
function flat() { ride = null; root.classList.remove('gl'); d.body.classList.add('flat'); how.classList.remove('live'); const K = ['hero', 'science', 'maths', 'writing', 'art', 'coding', 'quiz', 'ideas', 'speaking', 'utsav']; stops.forEach((s, i) => { s.style.backgroundImage = `url(assets/world/still/${K[i]}.webp)`; s.classList.add('in'); }); measure(); }
start();

/* ---- countdown ---- */
{ const c = $('[data-count]'), t = Date.parse(c.dataset.count), k = ['d', 'h', 'm', 's'].map(x => $(`[data-${x}]`, c)); const run = () => { const s = Math.max(0, Math.floor((t - Date.now()) / 1000)), v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; k.forEach((e, i) => { const q = String(v[i]).padStart(2, '0'); if (e.textContent !== q) e.textContent = q; }); if (!s) c.remove(); }; run(); setInterval(run, 1000); }

/* ---- departures ---- */
{
  const led = $('.led'), rows = $$('.led-rows li'), more = $('.led-more'), sel = $('[data-class]'), btn = $$('.filters button'); let cat = 'all'; const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  rows.forEach(r => { r.t = $('.nm', r).textContent; });
  const spell = (r, w) => { if (calm) return; const e = $('.nm', r), t = r.t, t0 = performance.now() + w; const f = n => { const k = Math.floor((n - t0) / 13); if (k < t.length + 7) { e.textContent = [...t].map((c, i) => i < k - 6 ? c : i < k && c !== ' ' ? AZ[(i * 7 + k * 5) % 36] : i < k ? c : ' ').join(''); requestAnimationFrame(f); } else e.textContent = t; }; e.textContent = ' '; requestAnimationFrame(f); };
  const draw = anim => { let n = 0; rows.forEach(r => { const c = +sel.value, ok = (cat === 'all' || r.dataset.cat === cat) && (!c || (c >= +r.dataset.lo && c <= +r.dataset.hi)); r.hidden = !ok; if (ok) { n++; r.classList.toggle('cutoff', n > 10); if (anim && n <= 10) spell(r, n * 45); } }); more.hidden = n <= 10; if (!led.classList.contains('all')) more.textContent = `Show ${n - 10} more`; };
  btn.forEach(b => b.addEventListener('click', () => { cat = b.dataset.f; btn.forEach(x => x.setAttribute('aria-pressed', x === b)); draw(true); })); sel.addEventListener('change', () => draw(true));
  more.addEventListener('click', () => { const a = led.classList.toggle('all'); more.setAttribute('aria-expanded', a); more.textContent = a ? 'Show fewer' : ''; draw(); if (!a) $('#departures').scrollIntoView(); }); draw();
  new IntersectionObserver((L, o) => L.forEach(x => { if (x.isIntersecting) { draw(true); o.disconnect(); } }), { threshold: .2 }).observe(led);
  const ck = $('.led-clock'), T = () => { ck.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Kolkata' }) + ' IST'; }; T(); setInterval(T, 1000);
}

/* ---- five stops: the train again, side on, one small station per step ---- */
async function walkOn() { if (W.go) return; W.go = true; try { const { Walk } = await import('./walk.js?v=1'); W.w = await new Walk(ride).load(); how.classList.add('ready'); scene(); } catch (e) { console.error(e); how.classList.remove('live'); measure(); } }
function walking() {
  if (!ride || calm) return false; const r = how.getBoundingClientRect(), H0 = innerHeight; if (r.top < H0 * 2.5 && r.bottom > -H0) walkOn(); if (!W.w || !W.w.ready) return false; const on = r.top < H0 && r.bottom > 0; if (!on) { return false; }
  W.w.goal = clamp((-r.top - H0 * .06) / (r.height - H0 * 1.16)); return true;
}
function halts() { const p = W.w.p * 4, n = Math.round(p); H.forEach((h, i) => { const x = W.w.spot(i); h.style.transform = `translate3d(calc(${(x * innerWidth).toFixed(1)}px - 50%),0,0)`; }); if (n !== W.i) { W.i = n; H.forEach((h, i) => h.classList.toggle('on', i === n)); } }

/* ---- one quick question ---- */
{
  const Q = [['Which is the largest planet in our solar system?', ['Saturn', 'Earth', 'Jupiter', 'Neptune'], 2, 'Jupiter. It has more mass than all the other planets put together.'], ['Which river is generally regarded as the longest?', ['Amazon', 'Nile', 'Ganga', 'Yangtze'], 1, 'The Nile, though the Amazon is close and carries far more water.'], ['What is the next number? 2, 6, 12, 20, 30 …', ['36', '40', '42', '48'], 2, '42. The gaps go 4, 6, 8, 10, so the next gap is 12.'], ['Which gas do plants take in for photosynthesis?', ['Oxygen', 'Nitrogen', 'Hydrogen', 'Carbon dioxide'], 3, 'Carbon dioxide goes in, oxygen comes out.'], ['Who was the first Prime Minister of independent India?', ['Sardar Patel', 'Jawaharlal Nehru', 'Mahatma Gandhi', 'Rajendra Prasad'], 1, 'Jawaharlal Nehru, from 1947 to 1964.']];
  const z = $('[data-quiz]'), q = $('.q', z), o = $('.opts', z), w = $('.why', z), hp = $('.hearts', z); let i = 0, life = 3;
  const deal = () => { const [t, a, ok, y] = Q[i % Q.length]; q.textContent = t; w.textContent = ''; o.replaceChildren(...a.map((x, k) => { const b = d.createElement('button'); b.type = 'button'; b.textContent = x; b.onclick = () => { const good = k === ok; [...o.children].forEach((c, j) => { c.disabled = true; if (j === ok) c.className = 'good'; }); if (!good) { b.className = 'bad'; life = Math.max(0, life - 1); hp.textContent = '♥'.repeat(life); } const n = d.createElement('button'); n.type = 'button'; n.textContent = life ? 'Next question' : 'Start again'; n.onclick = () => { if (!life) { life = 3; hp.textContent = '♥♥♥'; } i++; deal(); o.firstChild.focus(); }; w.replaceChildren((good ? 'Right. ' : 'Not this time. ') + y + ' ', n); }; return b; })); }; deal();
}

/* ---- the lens over the certificate ---- */
{
  const b = $('[data-lens]'), g = $('.glass', b); let x = .3, y = .4, tx = .5, ty = .8, on = false, live = false, hand = false;
  const f = n => { if (!on) { live = false; return; } if (!hand) { tx = .5 + Math.sin(n / 1900) * .33; ty = .55 + Math.sin(n / 1300) * .28; } x += (tx - x) * .1; y += (ty - y) * .1; g.style.clipPath = `circle(${Math.round(b.clientWidth * .15)}px at ${x * 100}% ${y * 100}%)`; requestAnimationFrame(f); };
  new IntersectionObserver(L => { on = L[0].isIntersecting; if (on && !live) { live = true; requestAnimationFrame(f); } }).observe(b);
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); hand = true; tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; }); b.addEventListener('pointerleave', () => hand = false);
}

/* ---- the photograph arrives in blocks ---- */
{ const f = $('.shown figure'), im = $('img', f); if (!calm) { const t = d.createElement('div'); t.className = 'tiles'; const W = 16, H = 10; t.style.gridTemplate = `repeat(${H}, 1fr) / repeat(${W}, 1fr)`; for (let i = 0; i < W * H; i++) { const c = d.createElement('i'); c.style.transitionDelay = ((i % W) * 22 + Math.floor(i / W) * 40 + Math.random() * 240 | 0) + 'ms'; t.append(c); } const w = d.createElement('div'); w.style.position = 'relative'; im.replaceWith(w); w.append(im, t); } }
