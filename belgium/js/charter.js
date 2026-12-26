/* charter.js: the rules. The charter hangs from the red thread and unrolls as you read; at the end its seals drop out and swing. Then palm leaves are drawn from a pot.
   Without scripts, or with less movement, the sheet lies open and every leaf is on the thread. */
import {$, $$, calm, say} from './site.js'; import {rope, measured} from './thread.js'; import {Guide} from './guide.js';
const root = document.documentElement, char = $('.char'), cord = $('.char>.cord'), roll = $('.roll'), rail = $('.rail'), sheet = $('.sheet'), arts = $$('.arts li'), seals = $('.seals'), jar = $('.jar'), list = $('.leaves'), draw = $('#draw');
const lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
$('#print').addEventListener('click', () => print());

/* the thread it hangs from */
const bow = (x, X, Y, r) => { x.save(); x.translate(X, Y); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * r * .85, -r * .25, r * .95, r * .48, s * -.45, 0, 7); x.lineWidth = r * .42; x.strokeStyle = '#7a0f1d'; x.stroke(); x.lineWidth = r * .24; x.strokeStyle = '#d62a3a'; x.stroke(); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(s * r * .6, r * .9, s * r * .9, r * 2.1); x.lineWidth = r * .4; x.strokeStyle = '#7a0f1d'; x.stroke(); x.lineWidth = r * .22; x.strokeStyle = '#d62a3a'; x.stroke(); } x.fillStyle = '#a5182a'; x.beginPath(); x.arc(0, 0, r * .46, 0, 7); x.fill(); x.restore(); };
const string = () => { const w = cord.offsetWidth, h = cord.offsetHeight, d = Math.min(devicePixelRatio || 1, 2), x = cord.getContext('2d'), a = sheet.getBoundingClientRect(), o = cord.getBoundingClientRect(), W = w < 700 ? 4 : 5.5; cord.width = Math.round(w * d); cord.height = Math.round(h * d); x.scale(d, d); const y = a.top - o.top + 13, l = a.left - o.left + Math.min(70, a.width * .1), r = a.right - o.left - Math.min(70, a.width * .1), run = (p, q, s) => { const Q = []; for (let i = 0; i <= 26; i++) { const t = i / 26; Q.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t) + 4 * s * t * (1 - t)]); } rope(x, measured(Q), W); }; run([-20, y - 62], [l, y], 7); run([r, y], [w + 20, y - 78], 7); for (const X of [l, r]) { x.fillStyle = '#2b2118'; x.beginPath(); x.arc(X, y + 3, W * .9, 0, 7); x.fill(); bow(x, X, y, W * 2); } };
string(); document.fonts && document.fonts.ready.then(string); addEventListener('load', string);

if (calm) addEventListener('resize', string);
else {
  root.classList.add('live'); requestAnimationFrame(() => setTimeout(() => char.classList.add('go'), 260));
  /* each article gets its seal when you reach it */
  const io = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('pr'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -27% 0px', threshold: .1}); arts.forEach(a => io.observe(a));
  const hey = id => { const a = document.getElementById(id); if (a && a.matches('.arts li')) { a.classList.remove('hey'); void a.offsetWidth; a.classList.add('hey', 'pr'); } }; addEventListener('hashchange', () => hey(location.hash.slice(1))); if (location.hash) hey(location.hash.slice(1));
  /* pendulums: gravity, a little friction, and whatever the page or the pointer does to them */
  const P = $$('.sl', seals).map((e, i) => ({e, a: 0, v: 0, w: 9.4 - .62 * (+e.style.getPropertyValue('--l')) + (i % 3) * .3, i})); let sy = scrollY, open = false, seen = false, last = performance.now(), H = 0, bird = null, t = 0;
  const kick = (s, f) => { for (const p of P) p.v += s * (.7 + .6 * Math.sin(p.i * 2.4 + 1)) * (f ? 1 : (p.i % 2 ? 1 : -.6)); };
  seals.addEventListener('pointermove', e => { const r = seals.getBoundingClientRect(); for (const p of P) { const X = r.left + p.e.offsetLeft + p.e.offsetWidth / 2, d = Math.abs(X - e.clientX); if (d < 70) p.v += cl(e.movementX, -30, 30) * -.0042 * (1 - d / 70); } });
  addEventListener('resize', () => { string(); H = 0; });
  const frame = now => {
    requestAnimationFrame(frame); const dt = Math.min(.04, (now - last) / 1000 || .016); last = now; t += dt; const dy = scrollY - sy; sy = scrollY; const c = char.getBoundingClientRect(), vis = c.top < innerHeight && c.bottom > -40, u = jar.getBoundingClientRect(); H = H || sheet.offsetHeight;
    if (vis) { const y = roll.offsetTop, k = cl(y / H), up = y >= H - 2; roll.style.setProperty('--rk', lerp(1, .34, k).toFixed(3)); roll.style.setProperty('--ry', `${(y * 1.6).toFixed(1)}px`); roll.style.setProperty('--by', `${(-(scrollY + c.top + y)).toFixed(1)}px`); if (up !== open) { open = up; char.classList.toggle('open', up); if (up) P.forEach((p, i) => { p.a = 0; p.v = (i % 2 ? 1 : -1) * (1 + (i * 7 % 5) * .3); }); }
      if (open) { if (Math.abs(dy) > .5) kick(cl(dy, -60, 60) * .0075); for (const p of P) { p.v += (-p.w * p.w * .55 * Math.sin(p.a) - p.v * .85) * dt + Math.sin(t * 1.1 + p.i) * .012 * dt * 8; p.a = cl(p.a + p.v * dt, -1, 1); p.e.style.setProperty('--a', p.a.toFixed(4)); } } }
    if (bird) { let T; const W = innerWidth, s = sheet.getBoundingClientRect(); if (u.top < innerHeight * .72 && u.bottom > 90) T = [u.left + u.width * .262, u.top + u.height * .035, {sit: true, left: false}]; else if (vis && !open) { const r = roll.getBoundingClientRect().top; T = [Math.min(s.right - 6, W - (W < 700 ? 40 : 47)), r - (W < 700 ? 16 : 40) * lerp(1, .34, cl(roll.offsetTop / H)), {sit: true, left: true}]; } else if (vis && s.bottom > 120 && s.bottom < innerHeight) T = [Math.min(s.right - 22, W - (W < 700 ? 40 : 47)), s.bottom - 7, {sit: true, left: true}]; else T = [W * .9, -160, {}];
      bird.aim(...T); const off = bird.p[1] < -150 && T[1] < -150; bird.c.style.visibility = off ? 'hidden' : ''; if (!off) bird.tick(dt); }
  }; requestAnimationFrame(frame);
  new Guide({size: innerWidth < 700 ? 62 : 84}).start().then(g => { bird = g; g.hop(innerWidth * .95, -90); g.c.style.zIndex = 8; }).catch(() => {});

  /* a leaf comes out of the pot, turns round in the air, and is threaded on top of the others */
  const L = $$('li', list), stand = $$('.lv img', jar); let n = 0; const left = () => L.length - n;
  const one = quiet => {
    if (!left()) return; const li = L[n], src = stand[stand.length - 1 - n]; n++; const from = src.getBoundingClientRect(), old = $$('.out', list).map(e => [e, e.getBoundingClientRect().top]); list.prepend(li); li.classList.add('out'); const to = li.getBoundingClientRect(); old.forEach(([e, y]) => { const d = y - e.getBoundingClientRect().top; if (d) e.animate([{translate: `0 ${d}px`}, {translate: '0 0'}], {duration: 520, delay: 380, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'backwards'}); });
    src.classList.add('gone'); jar.classList.remove('dip'); void jar.offsetWidth; jar.classList.add('dip'); const f = new Image(); f.src = src.src; f.alt = ''; f.className = 'fly'; f.style.height = `${src.offsetHeight}px`; f.style.width = `${src.offsetWidth}px`; document.body.append(f);
    f.style.left = scrollX + 'px'; f.style.top = scrollY + 'px'; const w = src.offsetWidth, h = src.offsetHeight, X0 = from.left + from.width / 2 - w / 2, Y0 = from.top + from.height / 2 - h / 2, X1 = to.left + to.width / 2 - w / 2, Y1 = to.top + to.height / 2 - h / 2, kx = to.height / w, ky = to.width / h, r0 = parseFloat(getComputedStyle(src).getPropertyValue('--r')) || 0;
    f.animate([{transform: `translate(${X0}px,${Y0}px) rotate(${r0}deg)`}, {transform: `translate(${X0}px,${Y0 - h * .75}px) rotate(${r0 * .4}deg)`, offset: .34, easing: 'cubic-bezier(.5,0,.3,1)'}, {transform: `translate(${lerp(X0, X1, .62)}px,${Math.min(Y0, Y1) - h * .5}px) rotate(-70deg) scale(${lerp(1, kx, .6)},${lerp(1, ky, .6)})`, offset: .7}, {transform: `translate(${X1}px,${Y1}px) rotate(-90deg) scale(${kx},${ky})`}], {duration: 980, easing: 'cubic-bezier(.3,0,.4,1)', fill: 'forwards'}).finished.then(() => { f.animate([{opacity: 1}, {opacity: 0}], {duration: 180, fill: 'forwards'}).finished.then(() => f.remove()); }, () => f.remove());
    li.animate([{opacity: 0}, {opacity: 0, offset: .86}, {opacity: 1}], {duration: 1080}); if (!quiet) say(li.textContent.trim());
    draw.textContent = left() ? 'Draw another' : 'The pot is empty'; if (!left()) { draw.disabled = true; }
  };
  draw.addEventListener('click', () => one()); new IntersectionObserver((E, o) => E.forEach(e => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => { if (!n) one(true); }, 700); } }), {threshold: .9}).observe(draw);
}
