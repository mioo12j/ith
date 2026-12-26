/* herd.js: the page of the collaboration. Five elephants bring something to stand on, the bird ties their loads together,
   the years hang on one thread, and a bundle of sticks refuses to break. Without scripts, or with less movement, the page shows the last picture of the play. */
import {$, $$, calm} from './site.js'; import {rope, measured} from './thread.js'; import {Guide} from './guide.js';
const root = document.documentElement, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, back = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, TAU = Math.PI * 2;

/* ---- the play ---- */
const H = $('#herd'), sc = $('.sc'), stg = $('.stg'), cord = $('.cord'), cx = cord.getContext('2d'), under = $('.cord2'), ux = under.getContext('2d'), E = {}, L = {};
$$('.el').forEach(e => E[e.dataset.n] = {e}); $$('.ld').forEach(e => L[e.dataset.l] = {e});
const LAST = 6.5, beats = $$('.herd .beat'), W = {};
/* who comes when: from how far, how many steps, which way it leans when it puts its load down */
const WALK = {b: [-900, 0, 1.45, 2.05, 3.5, 5], a: [-760, 40, 2.45, 3.05, 3, 4], d: [560, -30, 3.42, 3.95, 3, -5], e: [700, -10, 3.52, 4.12, 3.5, -4], f: [900, 90, 4.46, 5.1, 3.5, -4], g: [-420, 12, 5.3, 6.6, 6, 0]};
/* the loads: whose, where in its picture, when it leaves and lands, how far the one in the pit climbs on it */
const LOAD = {log: ['b', 27.6, 206.600, 2.1, 2.4, 40], block: ['a', 328, 170, 3.1, 3.42, 42], rock: ['d', 39.400, 107.300, 4.0, 4.26, 26], log2: ['e', 30, 210, 4.16, 4.44, 30], palm: ['f', 0, 147.600, 5.16, 5.5, 58]};
const CAM = [[0, 0, -170, 1.12], [.75, 0, -40, 1.14], [1.4, -40, -14, 1.04], [2.3, -60, -8, 1.02], [3.2, -90, 6, 1.01], [4.2, 60, -20, 1.02], [5.2, 70, 8, 1], [6, 0, -52, 1], [7, 0, -52, 1]];
let u = .6, vw = 1280, vh = 720, port = false, t = 0, goal = 0, time = 0, last = 0, on = -1, mx = 0, my = 0, tx = 0, ty = 0, bird = null, live = false;
const num = (e, k) => parseFloat(getComputedStyle(e).getPropertyValue(k)) || 0;
const measure = () => {
  vw = stg.clientWidth; vh = stg.clientHeight; port = vw < 820 || vw / vh < .82; u = E.d.e.offsetWidth / num(E.d.e, '--w'); const d = Math.min(devicePixelRatio || 1, 2); if (cord.width !== Math.round(vw * d)) { cord.width = Math.round(vw * d); } cord.height = Math.round(vh * d); W.d = d; under.width = cord.width; under.height = cord.height; sc.style.setProperty('--cyp', sc.offsetTop + 'px'); sc.style.setProperty('--sth', vh + 'px');
  for (const k in E) { const o = E[k]; o.x = o.e.offsetLeft / u; o.y = o.e.offsetTop / u; o.w = o.e.offsetWidth / u; o.h = o.e.offsetHeight / u; } for (const k in L) { const o = L[k]; o.x = o.e.offsetLeft / u; o.y = o.e.offsetTop / u; o.w = o.e.offsetWidth / u; o.h = o.e.offsetHeight / u; o.r = num(o.e, '--r'); }
  W.cy = sc.offsetTop; years.size();
};
const cam = t => { let i = 0; while (i < CAM.length - 2 && CAM[i + 1][0] < t) i++; const a = CAM[i], b = CAM[i + 1], q = ss(a[0], b[0], t); return [1, 2, 3].map(k => lerp(a[k], b[k], q)); };
const put = (o, x, y, r = 0, s = 1) => { o.dx = x; o.dy = y; o.e.style.transform = `translate3d(${(x * u).toFixed(2)}px,${(y * u).toFixed(2)}px,0) rotate(${r.toFixed(3)}deg)${s === 1 ? '' : ` scale(${s.toFixed(4)})`}`; };
/* a point of the stage in pixels of the window */
let C = [0, 0, 1]; const px = (X, Y) => [vw / 2 + (X - C[0]) * u * C[2], W.cy + (Y - C[1]) * u * C[2]];
const heave = t => { let y = 0; for (const k in LOAD) y += LOAD[k][5] * back((t - LOAD[k][4] + .03) / .2); return y; };
function play(dt) {
  const c = cam(t); C = [c[0] * (port ? .25 : 1) + mx * 26, c[1] + my * 12, port ? lerp(1, c[2], .4) : c[2]]; sc.style.transform = `translate3d(${(-C[0] * u * C[2]).toFixed(2)}px,${(-C[1] * u * C[2]).toFixed(2)}px,0) scale(${C[2].toFixed(4)})`;
  $$('[data-d]', sc).forEach(e => { e.style.translate = `${(C[0] * u * -e.dataset.d).toFixed(1)}px ${(C[1] * u * -e.dataset.d * .5).toFixed(1)}px`; });
  /* the wings open like curtains, and a little more whenever somebody has to come through */
  const open = (1 - ss(.12, .95, t)) * (port ? 120 : 300) + mx * 14; W.wl.style.transform = `translate3d(${(-open * u - C[0] * u * .4).toFixed(1)}px,0,0) rotate(${(-.5 * Math.sin(time * .5)).toFixed(3)}deg)`; W.wr.style.transform = `translate3d(${(open * u - C[0] * u * .3).toFixed(1)}px,0,0) rotate(${(.6 * Math.sin(time * .43 + 1)).toFixed(3)}deg)`;
  for (const k in WALK) { const [dx, dy, a, b, n, lean] = WALK[k], q = cl((t - a) / (b - a)), e = q * q * (3 - 2 * q), go = Math.sin(q * Math.PI) ** .5, ph = e * n * Math.PI, nod = lean * (ss(b - .02, b + .1, t) - ss(b + .16, b + .42, t)), idle = Math.sin(time * 1.05 + k.charCodeAt(0) * 2) * .35; put(E[k], dx * (1 - e) * (port && k !== 'g' ? .8 : 1), dy * (1 - e) - Math.abs(Math.sin(ph)) * 11 * go * (k === 'g' ? .5 : 1), Math.sin(ph) * 1.9 * go + nod + idle, 1); E[k].e.style.visibility = q > 0 ? '' : 'hidden'; }
  /* the one in the pit: every load is a step */
  const up = heave(t), shake = Object.values(LOAD).reduce((s, l) => { const q = (t - l[4]) / .16; return q > 0 && q < 1 ? s + Math.sin(q * Math.PI * 3) * (1 - q) * 5 : s; }, 0), joy = ss(5.7, 6, t), y = 176 - up - joy * 8 + Math.sin(time * 1.3) * 1.6 - joy * Math.abs(Math.sin(time * 2.4)) * 7;
  put(E.c, 0, y, Math.sin(time * .8) * .7 + shake * .3 - joy * 2.5, 1 + Math.sin(time * 1.3) * .003); put(E.c2, Math.sin(time * .8) * 2, y + shake, Math.sin(time * .95) * 1.3 + shake * .5 + joy * (5 + Math.sin(time * 2.4) * 3));
  for (const k in LOAD) { const [who, lx, ly, a, b] = LOAD[k], o = L[k], w = E[who], q = cl((t - a) / (b - a)), e = q * q * (3 - 2 * q) * .5 + q * .5, sx = w.x + w.dx + lx, sy = w.y + w.dy + ly, thud = t > b ? Math.max(0, 1 - (t - b) / .16) : 0; o.e.style.visibility = q > 0 ? '' : 'hidden'; if (q <= 0) continue;
    put(o, (sx - o.x) * (1 - e), (sy - o.y) * (1 - e) - Math.sin(e * Math.PI) * 170 - Math.abs(Math.sin(thud * Math.PI * 2)) * thud * 14, o.r * e + Math.sin(e * Math.PI) * (who === 'a' || who === 'b' ? 26 : -26)); }
  thread(dt);
}
/* the thread: from the log in the pit to one load after the other. The bird carries the loose end */
const TIE = [['c2', 70, 96, 1.2], ['b', 210, 236, 2.05], ['a', 452, 250, 3.05], ['d', 64, 140, 3.98], ['e', 100, 238, 4.14], ['f', 86, 250, 5.12]];
const at = ([k, x, y]) => { const o = E[k]; return px(o.x + (o.dx || 0) + x, o.y + (o.dy || 0) + y); }, local = ([k, x, y]) => { const o = E[k]; return [vw / 2 + (o.x + (o.dx || 0) + x) * u, W.cy + (o.y + (o.dy || 0) + y) * u]; };
function thread() {
  const x = cx, d = W.d; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cord.width, cord.height); x.setTransform(d, 0, 0, d, 0, 0); const w = port ? 3.2 : 4.2, tight = ss(5.6, 5.95, t), P = TIE.map(at), n = TIE.filter(q => t > q[3]).length;
  const hang = (a, b, sag, x = cx) => { const Q = []; for (let i = 0; i <= 26; i++) { const s = i / 26; Q.push([lerp(a[0], b[0], s), lerp(a[1], b[1], s) + 4 * sag * s * (1 - s)]); } rope(x, measured(Q), w); }; ux.setTransform(1, 0, 0, 1, 0, 0); ux.clearRect(0, 0, under.width, under.height); ux.setTransform(d, 0, 0, d, 0, 0);
  /* the long stretch from the block to the boulder goes behind the one in the pit */
  for (let i = 1; i < n; i++) { const back = i === 3, [a, b] = back ? [local(TIE[2]), local(TIE[3])] : [P[i - 1], P[i]]; hang(a, b, lerp(.17, .02, tight) * Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.sin(time * 1.2 + i) * 3, back ? ux : cx); }
  for (let i = 0; i < n; i++) { x.save(); x.translate(P[i][0], P[i][1]); x.rotate(i * 1.3); const r = port ? 9 : 13; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * r * .8, -r * .35, r * .85, r * .46, s * -.5, 0, TAU); x.lineWidth = w; x.strokeStyle = '#6f1711'; x.stroke(); x.lineWidth = w * .6; x.strokeStyle = '#b9382d'; x.stroke(); } rope(x, measured([[-2, 0], [-r * .9, r * 1.1]]), w * .9, false); rope(x, measured([[2, 0], [r * .7, r * 1.25]]), w * .9, false); x.fillStyle = '#8e231b'; x.beginPath(); x.arc(0, 0, w * .95, 0, TAU); x.fill(); x.restore(); }
  /* where he is going now */
  const flying = n > 0 && n < TIE.length && t > TIE[n][3] - .95, top = px(E.c.x + 128, E.c.y + E.c.dy + 47); W.bird = {n, flying, to: flying ? at(TIE[n]) : null, rest: n === 0 || n === TIE.length ? top : at([TIE[n - 1][0], TIE[n - 1][1] + 10, TIE[n - 1][2] - (n === 1 ? 24 : 70)])};
  if (n && n < TIE.length && bird && bird.on && bird.beak) { const top0 = stg.getBoundingClientRect().top, b = [bird.beak[0], bird.beak[1] - top0]; hang(P[n - 1], b, Math.min(70, 12 + .16 * Math.hypot(b[0] - P[n - 1][0], b[1] - P[n - 1][1]))); }
}

/* ---- the years: down the page is along the thread ---- */
const years = {
  box: $('.yrs'), trk: $('.trk'), li: $$('.yrs li'), x: 0, v: 0, len: 0,
  size() { if (!live) return; const w = innerWidth, h = innerHeight; this.box.style.removeProperty('--yh'); this.len = Math.max(0, this.trk.scrollWidth - w); this.box.style.setProperty('--yh', `${Math.round(this.len * 1.05 + h * 1.05)}px`);
    const top = h * .13, P = [[-40, h * .30]], strings = [], N = this.li.map((l, i) => { const sag = [34, 62, 26, 54, 40, 30, 58, 36, 50, 28][i] * h / 720, X = l.offsetLeft + l.parentNode.offsetLeft + l.offsetWidth / 2, ob = $('.ob', l); l.style.setProperty('--sag', sag.toFixed(0) + 'px'); strings.push(ob); return [X, top + sag]; });
    /* and from each dip one string, or two, to where the object is tied */
    strings.forEach(ob => { let s = $('svg', ob); if (!s) { s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('aria-hidden', 'true'); ob.append(s); } const W = ob.clientWidth; s.innerHTML = $$('img', ob).map(im => { return (im.dataset.p || '.5,.02').split(' ').map(q => { const [a, b] = q.split(',').map(Number), x = im.offsetLeft - im.offsetWidth / 2 + a * im.offsetWidth, y = im.offsetTop + b * im.offsetHeight; return `<line x1="${W / 2}" y1="-1" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6"/>`; }).join(''); }).join(''); });
    /* nails between the objects, and the thread dips to each of them */
    N.forEach((n, i) => { const a = i ? N[i - 1][0] : n[0] - this.li[0].offsetWidth; P.push([(a + n[0]) / 2, top - 6], n); }); const e = N[N.length - 1]; P.push([e[0] + this.li[0].offsetWidth * .62, top - 6], [e[0] + this.li[0].offsetWidth * .62 + 60, top + 90]);
    let D = `M${P[0]}`; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], m = (b[0] - a[0]) * .5, flat = i % 2 === 0; D += `C${[a[0] + m * (flat ? .5 : 1), flat ? a[1] + (b[1] - a[1]) * .5 : a[1], b[0] - m * (flat ? 1 : .5), flat ? b[1] : b[1] + (a[1] - b[1]) * .5, b[0], b[1]].map(v => v.toFixed(1))}`; }
    this.sv ||= (() => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'ysv'); s.setAttribute('aria-hidden', 'true'); this.trk.append(s); return s; })(); const tw = this.trk.scrollWidth; this.sv.setAttribute('width', tw); this.sv.setAttribute('height', h);
    this.sv.innerHTML = `<path d="${D}" stroke="#3c230c" stroke-opacity=".16" stroke-width="7" transform="translate(3 6)"/><path d="${D}" stroke="#6f1711" stroke-width="4.600"/><path d="${D}" stroke="#ae3329" stroke-width="3"/><path d="${D}" stroke="rgba(236,150,132,.8)" stroke-width="1.6" stroke-dasharray="3 4" style="stroke-linecap:butt"/>` + P.filter((p, i) => i % 2 && i < P.length - 1).map(p => `<g transform="translate(${p[0]} ${p[1]})"><ellipse cx="4" cy="6" rx="8" ry="6" fill="#3c230c" opacity=".25"/><circle r="7" fill="#2b2119"/><circle cx="-2" cy="-2.4" r="2.2" fill="#c9b08a"/></g>`).join(''); this.N = N; this.end = P[P.length - 1]; },
  tick(dt) { if (!live) return; const r = this.box.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) { this.vis = false; return; } this.vis = true; const q = cl(-r.top / Math.max(1, r.height - innerHeight)), to = -q * this.len, x0 = this.x; this.x += (to - this.x) * (1 - Math.exp(-dt * 9)); if (Math.abs(to - this.x) < .05) this.x = to; const v = (this.x - x0) / Math.max(dt, .001); this.v += (v - this.v) * (1 - Math.exp(-dt * 6)); this.trk.style.transform = `translate3d(${this.x.toFixed(2)}px,0,0)`;
    this.li.forEach((l, i) => { const ob = l.ob ||= $('.ob', l), s = l.sw ||= {a: 0, v: 0}; const X = this.N[i][0] + this.x; if (X < -400 || X > innerWidth + 400) return; s.v += ((cl(this.v / 90, -13, 13) - s.a) * 34 - s.v * 2.6) * dt; s.a += s.v * dt; ob.style.transform = `rotate(${(s.a + Math.sin(time * 1.1 + i * 1.7) * 1.1).toFixed(3)}deg)`; }); }
};

/* ---- the loop ---- */
const letters = $$('.ltr'), sticks = $('#sticks'); let dead = false, away = 0;
function where(dt) {
  if (!bird || !bird.on) return; const r = stg.getBoundingClientRect(), b = W.bird; let k = port ? 64 : 104, T = null;
  if (H.getBoundingClientRect().bottom > innerHeight * .55) { if (b && b.to) T = [b.to[0], b.to[1] + r.top - 4, {}]; else if (b) T = [b.rest[0], b.rest[1] + r.top, {sit: true, left: b.n > 0 && b.n < 3 ? false : true}]; }
  else if (years.vis) { const i = years.N.findIndex(n => n[0] + years.x > innerWidth * .56), n = years.N[i < 0 ? years.N.length - 1 : i], top = $('.yst').getBoundingClientRect().top; T = [Math.min(innerWidth * .9, Math.max(innerWidth * .1, (years.nail(i < 0 ? years.N.length - 1 : i)) + years.x)), top + innerHeight * .13 - 12, {sit: true, left: false}]; }
  else { const l = letters.find(e => { const q = e.getBoundingClientRect(); return q.top > -60 && q.top < innerHeight * .8; }); if (l) { const q = l.getBoundingClientRect(); T = [q.right - q.width * .16, q.top + 3, {sit: true, left: true}]; } else { const q = $('.tb').getBoundingClientRect(); if (q.top < innerHeight * .8 && q.bottom > 60) T = [q.left + q.width * .32, q.top + q.height * .5 - (sticks.classList.contains('two2') ? q.width * .15 : q.width * .042), {sit: true, left: false}]; } }
  if (!T) T = [innerWidth * (port ? .84 : .9), -160, {}]; bird.k += (k - bird.k) * .1; bird.aim(...T); if (bird.p[1] < -150 && T[1] < -150) { bird.c.style.visibility = 'hidden'; return; } bird.c.style.visibility = ''; bird.tick(dt);
}
years.nail = i => { const N = years.N, w = years.li[0].offsetWidth; return i ? (N[i - 1][0] + N[i][0]) / 2 : N[0][0] - w / 2; };
function frame(now) {
  if (dead) return; requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; time += dt; const r = H.getBoundingClientRect(); goal = cl(-r.top / Math.max(1, r.height - innerHeight)) * LAST; const seen = r.bottom > -40; t += (goal - t) * (1 - Math.exp(-dt * 6.5)); if (Math.abs(goal - t) < .0004) t = goal; mx += (tx - mx) * (1 - Math.exp(-dt * 3)); my += (ty - my) * (1 - Math.exp(-dt * 3));
  if (seen) { const n = t < .55 ? 0 : t < 1.42 ? 1 : t < 2.46 ? 2 : t < 3.44 ? 3 : t < 4.48 ? 4 : t < 5.62 ? 5 : 6; if (n !== on) { on = n; beats.forEach((b, i) => { b.classList.toggle('on', i === n); b.inert = i !== n; }); } play(dt); } years.tick(dt); where(dt);
}
window.herd = {at: v => { scrollTo({top: H.offsetTop + v / LAST * (H.offsetHeight - innerHeight), behavior: 'instant'}); t = goal = v; }, get t() { return t; }};

if (!calm) {
  live = true; root.classList.add('live'); W.wl = $('.wl'); W.wr = $('.wr'); const all = () => { measure(); play(0); }; all(); let z; addEventListener('resize', () => { clearTimeout(z); z = setTimeout(all, 120); }); document.fonts && document.fonts.ready.then(all); $$('.yrs img').forEach(i => { i.loading = 'eager'; if (!i.complete) i.addEventListener('load', () => { clearTimeout(z); z = setTimeout(() => years.size(), 80); }); });
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, {passive: true});
  t = goal = cl(-H.getBoundingClientRect().top / Math.max(1, H.offsetHeight - innerHeight)) * LAST; requestAnimationFrame(frame);
  new Guide({size: port ? 64 : 104}).start().then(g => { bird = g; g.hop(innerWidth * .9, -120); g.c.style.zIndex = 5; }).catch(() => {});
  /* on paper: the last picture, the words under it, and the years as a list */
  addEventListener('beforeprint', () => { live = false; root.classList.remove('live'); years.trk.style.transform = ''; $$('.yrs .ob').forEach(o => { o.style.transform = ''; }); });
  addEventListener('afterprint', () => { live = true; root.classList.add('live'); all(); });
  /* somebody tabbing through the years should see them */
  years.li.forEach((l, i) => l.addEventListener('focusin', () => scrollTo({top: years.box.offsetTop + cl((years.N[i][0] - innerWidth / 2) / years.len) * (years.box.offsetHeight - innerHeight)})));
}

/* ---- the sticks ---- */
const snap = $('#snap'), tale = $('.tl'), tell = $('#snap-say'); let step = 0;
const crack = () => { const q = calm ? {duration: 1, fill: 'forwards'} : {duration: 900, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards'}; $('.one .w').style.opacity = 0; $('.one .l').animate([{opacity: 1, transform: 'none'}, {opacity: 1, transform: 'translate(-3%,-40%) rotate(-13deg)', offset: .18}, {opacity: 1, transform: 'translate(-9%,260%) rotate(-34deg)', offset: .85}, {opacity: 0, transform: 'translate(-10%,330%) rotate(-38deg)'}], q); $('.one .r').animate([{opacity: 1, transform: 'none'}, {opacity: 1, transform: 'translate(3%,-50%) rotate(16deg)', offset: .18}, {opacity: 1, transform: 'translate(8%,240%) rotate(41deg)', offset: .85}, {opacity: 0, transform: 'translate(9%,320%) rotate(46deg)'}], q); };
const strain = () => $('.bn').animate(calm ? [{transform: 'none'}, {transform: 'none'}] : [{transform: 'none'}, {transform: 'rotate(-1.5deg) scaleY(1.05)'}, {transform: 'rotate(1.6deg) scaleY(.94)'}, {transform: 'rotate(-1.8deg) scaleY(1.06)'}, {transform: 'rotate(1.2deg) scaleY(.97)'}, {transform: 'none'}], {duration: 850, easing: 'ease-in-out'});
snap.addEventListener('click', () => {
  if (!step) { step = 1; crack(); tell.textContent = 'The stick breaks at once.'; snap.disabled = true; setTimeout(() => { sticks.classList.add('two2'); $('.bn').animate(calm ? [{opacity: 0}, {opacity: 1}] : [{opacity: 0, transform: 'translateY(-90px) rotate(-5deg)'}, {opacity: 1, transform: 'translateY(6px) rotate(1deg)', offset: .7}, {opacity: 1, transform: 'none'}], {duration: calm ? 1 : 700, easing: 'cubic-bezier(.3,0,.3,1)'}); tale.textContent = 'Easy. Then he tied the rest together, and said: now this one.'; snap.textContent = 'Now this one'; snap.disabled = false; tell.textContent = 'He ties the other sticks into a bundle. Try to break the bundle.'; }, calm ? 30 : 950); }
  else { step++; strain(); if (step === 2) { tale.textContent = 'It creaked. It bent a little. That was all.'; snap.textContent = 'Once more'; sticks.classList.add('done'); tell.textContent = 'The bundle bends a little and does not break.'; } else if (step === 4) { tale.textContent = 'You can go on all afternoon. The sons did.'; tell.textContent = 'It still does not break.'; } }
});
