/* street.js: the field guide. On a wide screen scrolling walks you down the street: the houses move up, the front of the next one swings open,
   its rooms fill with things that stand up like a pop-up, and each is tied to its note. On a phone the houses stand below one another and open as you reach them.
   Without scripts, or with less movement, they simply stand open. */
import {$, $$, calm} from './site.js'; import {rope, measured} from './thread.js'; import {Guide} from './guide.js';
const root = document.documentElement, S = $('#street'), stg = $('.stg'), cord = $('.cord'), cx = cord.getContext('2d'), hello = $('.hello'), bye = $('.bye'), map = $('.map'), links = $$('.map a'), pv = $$('.pv');
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2, P2 = s => s.split(',').map(Number);
const A = $$('.hs').map((e, i) => ({e, i, id: e.id, ho: $('.ho', e), sh: $('.sh', e), W: +e.style.getPropertyValue('--W'), H: +e.style.getPropertyValue('--H'), r: P2(e.dataset.r), p: P2(e.dataset.p), t: P2(e.dataset.t), nt: $$('.nt', e), ob: $$('.ob', e), x: 0, s: 1, tie: 0})), N = A.length, GATE = 6;
/* the walk, in heights of the window: up to T0 the street comes closer; then DW standing still and TR walking, for each house; then it moves away again */
const T0 = 1, DW = 1.05, TR = .75, PER = DW + TR, END = T0 + N * DW + (N - 1) * TR, LAST = END + 1.25;
let mode = '', vw = 1280, vh = 720, d = 1, GY = 600, s0 = .28, GAP = 680, t = 0, goal = 0, time = 0, last = 0, cur = -1, hot = -1, want = -1 /* a house asked for on the map: its text gets the focus when its door opens */, bird = null, io = null, cam = 0, m = 0, qe = 0, walk = 0;

const size = () => {
  vw = stg.clientWidth; vh = stg.clientHeight; d = Math.min(devicePixelRatio || 1, 2); cord.width = Math.round(vw * d); cord.height = Math.round(vh * d); GY = .86 * vh; GAP = .535 * vw; s0 = Math.min(vw * 1.03 / A.reduce((a, h) => a + h.W, 0), .43 * vh / 1075);
  for (const h of A) { h.S = Math.min(.60 * vh / (h.r[1] - h.r[0]), (.525 * vw - 26) / h.W); h.hx = Math.min(.315 * vw, .525 * vw - 20 - h.W * h.S / 2); h.w = h.W * h.S; h.h = h.H * h.S; h.ho.style.width = h.w.toFixed(1) + 'px'; h.ho.style.height = h.h.toFixed(1) + 'px';
    h.ends = h.nt.map((n, k) => { const I = $$('img', h.ob[k]), im = I.reduce((a, b) => b.offsetLeft + b.offsetWidth / 2 > a.offsetLeft + a.offsetWidth / 2 ? b : a), q = $('h3', n); return [im.offsetLeft + im.offsetWidth * .40, im.offsetTop + im.offsetHeight * .42, h.sh.offsetLeft + n.offsetLeft + 3, h.sh.offsetTop + n.offsetTop + q.offsetTop + q.offsetHeight * .55]; }); }
};
const bow = (X, Y, r, w, a = 0) => { const x = cx; x.save(); x.translate(X, Y); x.rotate(a); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * r * .8, -r * .3, r * .85, r * .44, s * -.5, 0, TAU); x.lineWidth = w; x.strokeStyle = '#6f1711'; x.stroke(); x.lineWidth = w * .6; x.strokeStyle = '#b9382d'; x.stroke(); } x.fillStyle = '#8e231b'; x.beginPath(); x.arc(0, 0, w * .95, 0, TAU); x.fill(); x.restore(); };
const hang = (a, b, sag, w, k = 1) => { const Q = [], n = Math.max(8, Math.min(30, Math.hypot(b[0] - a[0], b[1] - a[1]) / 14 | 0)); for (let i = 0; i <= n * k; i++) { const s = i / n; Q.push([lerp(a[0], b[0], s), lerp(a[1], b[1], s) + 4 * sag * s * (1 - s)]); } if (Q.length > 1) rope(cx, measured(Q), w); return Q; };
const FLAG = ['#a5322a', '#f1dfb8', '#d99a2b', '#33435c', '#f1dfb8', '#6f8f5a'];
const flags = (a, b, sag, k, i0) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 30)), x = cx; for (let i = 0; i < n; i++) { const s = (i + .5) / n, u = cl(k * 1.6 - (i0 + s) / N * .9); if (!u) continue; const X = lerp(a[0], b[0], s), Y = lerp(a[1], b[1], s) + 4 * sag * s * (1 - s), an = Math.atan2(b[1] - a[1] + 4 * sag * (1 - 2 * s), b[0] - a[0]) + Math.sin(time * 1.7 + i * 2 + i0) * .09, z = 11 * cl(u * 3); x.save(); x.translate(X, Y); x.rotate(an); x.beginPath(); x.moveTo(-z, 0); x.lineTo(z, 0); x.lineTo(0, z * 2.3); x.closePath(); x.fillStyle = FLAG[(i + i0 * 2) % 6]; x.fill(); x.strokeStyle = '#1b1714'; x.lineWidth = 1.5; x.lineJoin = 'round'; x.stroke(); x.globalAlpha = .3; x.lineWidth = 1; x.beginPath(); for (let j = 1; j < 4; j++) { x.moveTo(z * (1 - j * .24), j); x.lineTo(z * .9 * (1 - j * .28), z * (.3 + .4 * (3 - j) / 3)); } x.stroke(); x.restore(); } };

/* one picture of the walk */
function draw() {
  m = ss(.08, .96, t) * (1 - (qe = ss(END, END + .9, t))); const u = cl(t - T0, 0, END - T0), i = Math.min(N - 1, Math.floor(u / PER)), r = u - i * PER, q = i === N - 1 ? 0 : cl((r - DW) / TR), e = q * q * (3 - 2 * q); walk = i + e;
  const gx = lerp(-3, 16, m); let X = 0; for (const h of A) { h.s = lerp(s0, h.S, m); h.x = X; X += h.W * h.s + gx + m * GAP * (h.i === i ? 1 - e : h.i === i + 1 ? e : 0); }
  const c = h => h.x + h.W * h.s / 2 - h.hx; if (m < 1) { const a = A[i], w0 = A.reduce((s, h) => s + h.W * s0 - 3, 0), x0 = A.slice(0, i).reduce((s, h) => s + h.W * s0 - 3, 0) + a.W * s0 / 2 - w0 / 2 + vw / 2; cam = a.x + a.W * a.s / 2 - lerp(x0, a.hx, m); } else cam = i < N - 1 ? lerp(c(A[i]), c(A[i + 1]), e) : c(A[i]); const gy = lerp(.90 * vh, GY, m);
  for (const h of A) { const x = h.x - cam, on = x < vw + 60 && x + h.W * h.s > -360; if (on) h.ho.style.transform = `translate3d(${x.toFixed(2)}px,${(gy - h.h).toFixed(2)}px,0) scale(${(h.s / h.S).toFixed(5)})`; if (on !== h.vis) { h.vis = on; h.ho.style.visibility = on ? '' : 'hidden'; }
    const near = m > .5 && (h.i === i || h.i === i + 1), off = x + h.W * h.s / 2 - h.hx; if (near !== h.near) { h.near = near; h.sh.style.visibility = near ? '' : 'hidden'; } if (near) h.sh.style.transform = `translate3d(${off.toFixed(1)}px,0,0)`; }
  const B = A[GATE].x - cam - gx / 2; pv.forEach((p, k) => { p.style.top = gy.toFixed(1) + 'px'; p.style.backgroundPositionX = (-cam % 100000).toFixed(1) + 'px'; p.style.clipPath = k ? `inset(0 0 0 ${cl(B, 0, vw).toFixed(1)}px)` : ''; p.style.visibility = k && B > vw ? 'hidden' : ''; });
  hello.style.opacity = 1 - ss(.05, .36, t); hello.style.transform = `translate3d(0,${(-t * 90).toFixed(1)}px,0)`; hello.style.visibility = t > .4 ? 'hidden' : ''; bye.classList.toggle('on', qe > .62); map.classList.toggle('on', m > .9); root.classList.toggle('walking', m > .6 && qe < .2);
  /* whose door is open */
  const calmNow = Math.abs(goal - t) < .5, open = m > .93 && calmNow ? (q < .1 ? i : q > .93 ? i + 1 : -1) : -1; if (open !== cur) { if (A[cur]) A[cur].e.classList.remove('on'); cur = open; if (A[cur]) A[cur].e.classList.add('on'); if (cur >= 0 && cur === want) { want = -1; const h = $('h2', A[cur].sh); h.tabIndex = -1; h.focus({preventScroll: true}); } } const near = Math.round(walk); if (near !== draw.near) { draw.near = near; links.forEach((a, k) => k === near ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
  return gy;
}
const roof = (h, gy, P = h.t) => [h.x - cam + P[0] * h.s, gy - (h.H - P[1]) * h.s];
function thread(gy, dt) {
  const x = cx; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cord.width, cord.height); x.setTransform(d, 0, 0, d, 0, 0); const w = lerp(3, 4, m), n = t < T0 - .2 ? 0 : Math.min(N, Math.floor(walk + .02) + 1), sag = lerp(16, 46, m);
  if (n) hang([-30, gy - vh * .30], roof(A[0], gy), 20, w); for (let i = 1; i < n; i++) { const a = roof(A[i - 1], gy), b = roof(A[i], gy); if (b[0] < -40 || a[0] > vw + 40 || (a[1] < -80 && b[1] < -80)) continue; hang(a, b, sag, w); if (qe > .4) flags(a, b, sag, ss(.4, 1, qe), i); bow(...b, lerp(5, 9, m), w * .9, i); } if (qe > .3) { const a = roof(A[N - 1], gy), b = [vw + 30, gy - vh * .34]; hang(a, b, sag, w); flags(a, b, sag, ss(.4, 1, qe), N); }
  if (n && n < N && bird && bird.on && bird.beak && t > T0 + .2 && walk % 1 > .02) hang(roof(A[n - 1], gy), [bird.beak[0], bird.beak[1] - stg.getBoundingClientRect().top], 40, w);
  /* from the things to the notes */
  for (const h of A) { h.tie = cl(h.tie + (h.i === cur ? dt * .8 : -dt * 4)); if (!h.tie || !h.vis) continue; const ox = h.x - cam, oy = gy - h.h; h.ends.forEach((q, k) => { const g = cl((h.tie * 1.9 - .85 - k * .16) * 2.4), z = g * g * (3 - 2 * g); if (z <= 0) return; const a = [ox + q[0], oy + q[1]], b = [q[2] + (h.x - cam + h.W * h.s / 2 - h.hx), q[3]]; hang(a, b, 13 + Math.sin(time * 1.3 + k * 2) * 2.4, 3, z); x.fillStyle = '#8e231b'; x.beginPath(); x.arc(a[0], a[1], 3.4, 0, TAU); x.fill(); if (z > .98) bow(b[0], b[1], 7.5, 2.8, -.2 + k * .3); }); }
}
function where(gy, dt) {
  if (!bird || !bird.on) return; const r = stg.getBoundingClientRect(), k = lerp(62, vw < 1100 ? 74 : 86, m); let T; bird.k += (k - bird.k) * Math.min(1, dt * 4);
  if (r.bottom < 60) T = [vw * .85, -160, {}]; else if (m < .5) { const h = A[hot >= 0 ? hot : t > END ? 7 : 3]; T = [...roof(h, gy), {sit: true, left: h.i > 5}]; T[1] += r.top + 3; } else { const h = A[Math.min(N - 1, Math.round(walk + .22))], q = roof(h, gy, h.p); T = [walk % 1 > .04 && walk % 1 < .96 ? q[0] + 4 : Math.min(q[0] + 4, .525 * vw - k * .8), Math.max(q[1], vh * .09) + r.top + 3, {sit: true, left: walk % 1 < .04 || walk % 1 > .9}]; }
  bird.aim(...T); const gone = bird.p[1] < -150 && T[1] < -150; bird.c.style.visibility = gone ? 'hidden' : ''; if (!gone) bird.tick(dt);
}
function frame(now) {
  if (mode !== 'wide') return; requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; time += dt; const r = S.getBoundingClientRect(); goal = cl(-r.top / vh, 0, LAST); t += cl((goal - t) * (1 - Math.exp(-dt * 6.5)), -dt * 13, dt * 13); if (Math.abs(goal - t) < .0004) t = goal;
  if (r.bottom > -80) { const gy = draw(); thread(gy, dt); where(gy, dt); label(gy); } else where(GY, dt); if (r.bottom < vh) root.classList.remove('walking');
}
const top = i => S.offsetTop + (T0 + i * PER + DW * .5) * vh;
const go = (i, now) => { scrollTo({top: top(i), behavior: 'instant'}); if (now) t = goal = cl((scrollY - S.offsetTop) / vh, 0, LAST); };
const hash = now => { const i = A.findIndex(h => '#' + h.id === location.hash); if (i >= 0 && mode === 'wide') go(i, now); };
/* knock: in one of the languages of the street */
const TOK = [['klop klop', 'nl'], ['toc toc', 'fr'], ['klopf klopf', 'de'], ['खट खट', 'hi'], ['knock knock', 'en']]; let tok = 0;
const knock = (h, then) => { const [s, l] = TOK[tok++ % TOK.length], k = document.createElement('span'); k.className = 'knock'; k.lang = l; k.textContent = s; const f = h.s / h.S || 1; k.style.fontSize = (mode === 'wide' ? lerp(2.6, 1.8, m) / f : 1.8).toFixed(2) + 'rem'; h.ho.append(k); setTimeout(() => k.remove(), 960); setTimeout(then, 520); };

let paper = false, y0 = 0; /* on paper the houses stand open, one below the other */
function setup() {
  const w = !paper && !calm && innerWidth >= 900 && innerWidth / innerHeight > 1.12 && innerHeight >= 560 ? 'wide' : calm || paper ? 'calm' : 'tall'; if (w === mode) { if (w === 'wide') { const k = (scrollY - S.offsetTop) / vh; size(); if (k > 0 && k < LAST) scrollTo({top: S.offsetTop + k * vh, behavior: 'instant'}); draw(); } return; }
  mode = w; root.classList.toggle('live', w !== 'calm'); root.classList.toggle('wide', w === 'wide'); root.classList.toggle('tall', w === 'tall'); if (io) { io.disconnect(); io = null; } A.forEach(h => { h.e.classList.remove('on'); h.near = h.vis = undefined; for (const e of [h.ho, h.sh]) e.removeAttribute('style'); }); hello.removeAttribute('style'); root.classList.remove('walking'); cur = -1;
  if (w === 'wide') { S.style.setProperty('--len', `${((LAST + 1) * 100).toFixed(0)}vh`); size(); t = goal = cl((scrollY - S.offsetTop) / vh, 0, LAST); last = performance.now(); draw(); requestAnimationFrame(frame); if (!bird) new Guide({size: 62}).start().then(g => { bird = g; g.hop(vw * .92, -90); g.c.style.zIndex = 5; }).catch(() => {}); else if (!bird.on) { document.body.append(bird.c); bird.on = true; } }
  else { if (bird && bird.on) bird.off(); if (w === 'tall') { io = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) x.target.closest('.hs').classList.add('on'); else if (x.boundingClientRect.top > 0) x.target.closest('.hs').classList.remove('on'); }), {rootMargin: '0px 0px -30% 0px', threshold: .35}); A.forEach(h => io.observe(h.ho)); } }
}
addEventListener('beforeprint', () => { y0 = scrollY; paper = true; setup(); }); addEventListener('afterprint', () => { paper = false; setup(); scrollTo({top: y0, behavior: 'instant'}); });
A.forEach((h, i) => { h.ho.style.setProperty('--n', i); h.ho.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hot = i; }); h.ho.addEventListener('pointerleave', () => { if (hot === i) hot = -1; });
  h.ho.addEventListener('click', () => { if (mode === 'wide') { if (cur !== i) knock(h, () => { history.replaceState(null, '', '#' + h.id); go(i); }); } else if (mode === 'tall') knock(h, () => h.e.classList.toggle('on')); });
  h.nt.forEach((n, k) => { const j = () => { const o = h.ob[k]; o.classList.remove('jig'); void o.offsetWidth; o.classList.add('jig'); }; n.addEventListener('pointerenter', j); n.addEventListener('click', j); h.ob[k].addEventListener('animationend', e => { if (e.animationName === 'jig') h.ob[k].classList.remove('jig'); }); });
  h.e.addEventListener('focusin', () => { if (mode === 'wide' && Math.round(walk) !== i) go(i); }); });
links.forEach((a, i) => a.addEventListener('click', e => { if (mode !== 'wide' || e.metaKey || e.ctrlKey) return; e.preventDefault(); history.replaceState(null, '', a.hash); want = i; go(i); }));
const tag = document.createElement('span'); tag.className = 'tag'; tag.setAttribute('aria-hidden', 'true'); stg.append(tag); const label = gy => { const h = A[hot], on = h && m < .3; tag.classList.toggle('on', !!on); if (on) { if (tag.k !== hot) { tag.k = hot; tag.textContent = $('h2', h.e).textContent; } const p = roof(h, gy); tag.style.transform = `translate3d(${cl(p[0], 110, vw - 110).toFixed(1)}px,${(p[1] - 74).toFixed(1)}px,0)`; } };
let z; addEventListener('resize', () => { clearTimeout(z); z = setTimeout(setup, 140); }); addEventListener('hashchange', () => hash()); setup(); hash(true); document.fonts && document.fonts.ready.then(() => { if (mode === 'wide') { size(); hash(true); } }); addEventListener('load', () => { if (mode === 'wide') { size(); hash(true); } });
window.street = {at: v => { scrollTo({top: S.offsetTop + v * vh, behavior: 'instant'}); t = goal = v; }, stop: i => { go(i, true); }, get t() { return t; }, END};
