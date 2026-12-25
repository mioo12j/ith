/* One small island behind the title of an inside page. The camera swings as you scroll; the page slides over it. */
import { M, add, sub, mul, nrm, clamp, mix, mix3, smooth } from './world.js';
import { ENV } from './sky.js';
import { Puppet } from './cast.js';
import { Train, CARS } from './line.js';
import { Ride, heavy } from './ride.js';
import { SCENES } from './scenes.js';
const damp = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt));
class Diorama extends Ride {
  async start(name) {
    const at = this.o.look || {}, S = SCENES[name], w = this.w, b = this.o.base, q = this.q = Object.assign({}, S, at.env && { env: at.env }, { view: Object.assign({}, S.view, at.view), cast: !at.cast ? S.cast : at.cast === 'none' ? {} : Object.fromEntries(at.cast.split(',').filter(n => S.cast[n]).map(n => [n, S.cast[n]])) }), boot = w.init(b), ld = n => boot.then(() => w.load(n)); w.base = b; this.k = this.goal = 0; this.isBig = !!q.c;
    const [s, cl] = await Promise.all([boot.then(() => w.load(q.file || 'd_' + name, { outline: true })), ld('clouds')]); s.on = true; s.at = [0, 0, 0]; const e = this.e = { s, st: q, i: 0, k: 0, G: s.head.G }; this.C = q.c || [30, s.head.G + 1, 26]; s.build = [0, this.C[0], this.C[2] - (q.c ? 20 : 0), s.head.G ?? this.C[1] - 1];
    this.parts = s.outline.map(p => [p[0] - this.C[0], p[1] - this.C[2]]);
    if (q.setup) q.setup(e, this); cl.on = false; this.cl = Array.from({ length: 10 }, (_, i) => ({ s: this.clone(cl, ['abc'[i % 3]]), v: .5 + (i * .37 % .6), i }));
    this.ready = true; this.o.onready && this.o.onready(); this.born = this.t;
    if (q.train !== undefined && q.train !== null) { ld('train').then(t => { this.line = { at: v => [v, this.C[1] + (q.rail || 0), this.C[2]], dir: () => [1, 0, 0] }; this.train = new Train(t, this.line, q.cars ? CARS.filter(c => q.cars.includes(c[0])) : CARS); this.train.s.on = true; }); }
    for (const n in q.cast) ld(n).then(c => { c.on = false; const p = this.ps[n] = new Puppet(c, n); p.d = .5 + Object.keys(this.ps).length * .16; });
    return this;
  }
  resize() { const c = this.c, W = c.clientWidth, H = c.clientHeight; if (W) { this.w.size(W, H, this.maxDpr * this.scale); let r = 0; const g = document.createRange(), t = document.querySelector('.dio .talk'), x0 = t ? t.getBoundingClientRect().left : 0; if (t) { const B = t.querySelectorAll('h1 .blk'); B.forEach(b => r = Math.max(r, x0 + b.offsetLeft + b.offsetWidth)); t.querySelectorAll((B.length ? '' : 'h1, ') + '.lede, .row > *').forEach(n => { g.selectNodeContents(n); for (const b of g.getClientRects()) r = Math.max(r, b.right); }); } this.text = 2 * r / W - 1; } }
  /* how far right the island has to sit so the words have clear sky behind them */
  beside(W, a, v) {
    if (v.sx || !this.parts || !(this.text > -1)) return [clamp((v.sx ?? .37) * (a / 1.7), .26, .48), W];
    const key = [W, a, this.text].join(); if (key === this.fitKey) return this.fit; const y = v.yaw * Math.PI / 180, c = Math.cos(y), s = Math.sin(y), t = Math.tan(13.5 * Math.PI / 180) * a;
    const ends = W => { const D = W / 2 / t; let lo = 0, hi = 0; for (const [x, z] of this.parts) { const X = x - (v.x || 0), Z = z - (v.z || 0), n = (X * c - Z * s) / (W / 2) * D / (D - X * s - Z * c); lo = Math.min(lo, n); hi = Math.max(hi, n); } return [lo, hi]; };
    const from = this.text + .045; let w = W, e = ends(w); for (let i = 0; i < 16 && from - e[0] + e[1] > 1.16; i++) { w *= 1.025; e = ends(w); } this.fitKey = key; return this.fit = [clamp(from - e[0], .2, .8), w];
  }
  frame(now, still) {
    const w = this.w, ms = now - (this.now || now), dt = clamp(ms / 1000, 0, .05); this.now = now; this.t += dt; if (!this.ready) return; const t = this.t, q = this.q, e = this.e, v = q.view, a = w.w / Math.max(1, w.h), tall = a < .9, C = this.C;
    this.k = still ? this.goal : damp(this.k, this.goal, 6, dt); const k = this.k * (v.swing ?? 1); e.k = Math.min(1, e.k + dt / 2.1); this.apart = damp(this.apart || 0, this.pull || 0, 9, dt); e.s.build[0] = (this.reduced || still ? 1 : e.k) * (1 - this.apart * .82); if (q.tick) q.tick(e, this.reduced ? 2 : t, 0, this, dt);
    this.mx = damp(this.mx, this.px, 3, dt); this.my = damp(this.my, this.py, 3, dt); const z = this.reduced ? 0 : 1, big = this.isBig, W0 = tall ? v.tw || 46 : (v.w || 88) * clamp(a / 1.7, .8, 1.25), [sx, W] = tall ? [0, W0] : this.beside(W0, a, v), fov = (tall ? 32 : 27) * Math.PI / 180, yaw = (v.yaw * (tall ? .7 : 1) + this.mx * -4 * z + Math.sin(t * .13) * 2 * z + k * (v.yaw < 0 ? 34 : -34) * z) * Math.PI / 180, pit = (v.pitch + k * 20 * z - this.my * 1.6 * z) * Math.PI / 180, D = W / 2 / (Math.tan(fov / 2) * a) * (1 + (1 - smooth(0, 1, e.k)) * .16 * z);
    const at = add(C, [(v.x || 0), v.y ?? 6, v.z || 0]), eye = add(at, [Math.sin(yaw) * Math.cos(pit) * D, Math.sin(pit) * D, Math.cos(yaw) * Math.cos(pit) * D]), sh = tall ? [0, v.tsy ?? -.36] : [sx, (v.sy ?? -.04) + k * .30]; if (this.o.centre && !tall) sh[0] = 0;
    const T = M.id(); T[12] = sh[0]; T[13] = sh[1]; this.asp = a; this.vp = M.mul(T, M.mul(M.persp(fov, a, .3, 900), M.look(eye, at))); const f = nrm(sub(at, eye)), rt = nrm([-f[2], 0, f[0]]); this.lookAt = add(add(eye, mul(f, D * .45)), add(mul(rt, (this.mx - sh[0]) * D * .3), [0, this.my * D * .2, 0]));
    for (const n in this.ps) { const p = this.ps[n], c = q.cast[n], j = this.reduced || still ? 1 : clamp((t - this.born - p.d) / .6), h = j < 1 ? Math.sin(j * Math.PI) * 4 : 0; p.s.on = j > 0; p.size = (c[5] || 1.3) * smooth(0, .5, j) + .001; p.at = add(C, [c[0], c[1] + h, c[2]]); if (n === 'sol') p.at = add(p.at, [Math.sin(t * .8) * .9, Math.sin(t * 1.6) * .6, Math.cos(t * .7) * .6]); p.yaw = c[3]; p.mood = j < 1 && n !== 'sol' ? 'cheer' : this.clicked[n] > t ? 'cheer' : c[4]; p.look = this.reduced || c[4] === 'sleep' ? null : this.lookAt; p.update(this.reduced ? 1 : t); }
    if (this.train) { this.speed = 0; const s = C[0] + (q.run ? q.run(this.reduced ? 0 : t) : q.train) - (this.reduced || q.run ? 0 : (1 - smooth(0, 1, clamp((t - this.born) / 3.2))) * 60); this.speed = damp(this.speed0 || 0, (s - (this.s0 ?? s)) / Math.max(dt, .008), 6, dt); this.speed0 = this.speed; this.s0 = s; this.train.place(s, t, this.speed); this.steam(dt, this.speed); }
    this.stepPuffs(dt); w.cubeShadows = 0; const R = big ? 110 : 74; for (const c of this.cl) { const i = c.i, an = (i / 10) * Math.PI * 1.5 - Math.PI * .25 + yaw + Math.PI + t * .0016 * c.v, r = R + (i * 37 % 46); c.s.list[0].m = M.chain(M.t(C[0] + Math.sin(an) * r, C[1] + (i * 23 % 34) - (big ? 6 : 12), C[2] + Math.cos(an) * r), M.ry(an), M.s((big ? .9 : .62) + (i * .29 % .4))); }
    if (q.light) q.light(e, t, this); else for (const l of w.lights) l.c = [0, 0, 0];
    const E = Object.assign({}, ENV[q.env]); E.wind = [.35 + Math.sin(t * .4) * .25, 0, .12]; if (this.reduced) E.petals = null; E.shR = q.shR || 36; E.fogStart = Math.max(E.fogStart, D - 34); w.render(t, { eye, at, fov, shift: sh, focus: at, dof: 0 }, E); if (!this.reduced) this.pace(ms);
  }
}
const d = document, box = d.querySelector('.dio[data-scene]'); let dio = null;
export async function stage(box) {
  const cv = box.querySelector('canvas'), root = d.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, save = navigator.connection && navigator.connection.saveData; let on = true, busy = false;
  const flat = () => { box.classList.add('flat'); d.body.classList.add('flat'); dio = null; if (box.querySelector('img.still')) return; const n = box.dataset.scene, i = new Image(); i.className = 'still'; i.alt = ''; i.src = 'assets/world/still/' + (SCENES[n].still || (SCENES[n].c ? n : 'd_' + n)) + '.webp'; box.prepend(i); const E = ENV[box.dataset.env || SCENES[n].env]; if (E && E.petals && window.ITHFall) ITHFall(i, Math.round(12 * E.petals.n)); };
  try {
    if (save || (heavy.get() > 1 && !window.ITH_KEEP_3D) || !window.DecompressionStream || !d.createElement('canvas').getContext('webgl2')) return flat();
    const v = box.dataset, view = {}; for (const k of ['yaw', 'pitch', 'w', 'tw', 'sx', 'y']) if (v[k]) view[k] = +v[k];
    const y = new Diorama(cv, { base: 'assets/world/' }); y.o.look = { env: v.env, cast: v.cast, view }; dio = y; y.reduced = calm; y.touch = matchMedia('(hover: none)').matches;
    const tick = () => { if (busy) return; busy = true; requestAnimationFrame(function f(now) { if (!on || d.hidden || !dio) { busy = false; return; } y.frame(now); if (calm && y.t > 0 && Object.keys(y.ps).length === Object.keys(y.q.cast).length && (y.stop = (y.stop || 0) + 1) > 20) { busy = false; return; } requestAnimationFrame(f); }); };
    const scroll = () => { const h = box.offsetHeight, s = scrollY; y.goal = clamp(s / h); const o = h > 0 && s < h + 40; if (o !== on) { on = o; cv.parentNode.classList.toggle('gone', !o); if (o) tick(); } };
    y.o.giveup = () => { flat(); const x = y.w.gl.getExtension('WEBGL_lose_context'); if (x) setTimeout(() => x.loseContext(), 900); };
    y.o.onready = () => { if (v.cue) { y.cue = v.cue; y.cueAt = y.t + 1.3; } root.classList.add('gl'); box.classList.add('on'); y.resize(); scroll(); tick(); }; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); flat(); });
    addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', () => { y.resize(); y.stop = 0; tick(); }); d.addEventListener('visibilitychange', () => { if (!d.hidden) tick(); });
    addEventListener('apart', e => { y.pull = e.detail; y.stop = 0; tick(); });
    /* something happened on the page: a certificate was found, or it wasn't */
    addEventListener('cue', e => { if (!y.ready) return; y.cue = e.detail; y.cueAt = y.t; y.stop = 0; tick(); });
    addEventListener('pointermove', e => { if (e.pointerType !== 'touch') y.point(e.clientX / innerWidth, e.clientY / innerHeight); }, { passive: true });
    const SAY = { orin: ['Look far. Start small.', 'I can see your stop from here.'], pip: ['Hello! Yes, you!', 'Come on, this way.'], moss: ['I read it twice. It checks out.', 'Slow is fine. Stopping isn’t.'], sol: ['Express delivery!', 'Bzzz.'], coon: ['Is that snack for everyone?', 'Again! Again!'], cub: ['…hi.', 'Five more minutes.'] }, n = {};
    box.addEventListener('click', e => { if (e.target.closest('a, button, input, select')) return; const r = y.tap(e.clientX / innerWidth, e.clientY / innerHeight); if (!r || !window.ITHSay) return; const p = y.where(r); ITHSay(SAY[r][n[r] = ((n[r] ?? -1) + 1) % SAY[r].length], p[0] * innerWidth, p[1] * innerHeight); });
    await y.start(box.dataset.scene);
  } catch (e) { console.error(e); flat(); }
}
if (box) stage(box);
