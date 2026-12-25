/* The home page ride. Scrolling moves the Blossom Express from island to island. */
import { World, M, add, sub, mul, nrm, clamp, mix, mix3, smooth, lin } from './world.js';
import { ENV, blend } from './sky.js';
import { Line, Train, SCALE } from './line.js';
import { Puppet } from './cast.js';
import { cells } from './glyphs.js';
import { STOPS, SHOTS } from './stops.js';

const TAU = Math.PI * 2, rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const damp = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt)), damp3 = (a, b, k, dt) => a.map((v, i) => damp(v, b[i], k, dt));
/* smooth curve through [u, value] keys, never overshooting */
function curve(K, f) {
  const n = K.length, v = K.map(k => f(k)), arr = Array.isArray(v[0]), dim = arr ? v[0].length : 1, U = K.map(k => k.u), g = (i, d) => arr ? v[i][d] : v[i], m = [];
  for (let i = 0; i < n; i++) { m.push([]); for (let d = 0; d < dim; d++) { if (!i || i === n - 1) { m[i].push(0); continue; } const a = (g(i, d) - g(i - 1, d)) / (U[i] - U[i - 1]), b = (g(i + 1, d) - g(i, d)) / (U[i + 1] - U[i]); m[i].push(a * b <= 0 ? 0 : 2 * a * b / (a + b)); } }
  return u => { if (u <= U[0]) return v[0]; if (u >= U[n - 1]) return v[n - 1]; let i = 0; while (U[i + 1] < u) i++; const h = U[i + 1] - U[i], t = (u - U[i]) / h, t2 = t * t, t3 = t2 * t, o = []; for (let d = 0; d < dim; d++) o.push((2 * t3 - 3 * t2 + 1) * g(i, d) + (t3 - 2 * t2 + t) * h * m[i][d] + (3 * t2 - 2 * t3) * g(i + 1, d) + (t3 - t2) * h * m[i + 1][d]); return arr ? o : o[0]; };
}
/* how this device did with the 3D, kept until the tab closes: 1 = give it the lighter version, 2 = show the pictures instead */
export const heavy = { get() { try { return +sessionStorage.getItem('ith_slow') || 0; } catch (e) { return 0; } }, set(n) { try { sessionStorage.setItem('ith_slow', n); } catch (e) {} } };
export class Ride {
  constructor(canvas, opt = {}) {
    this.c = canvas; this.o = opt; this.u = 0; this.goal = 0; this.t = 0; this.mx = this.my = 0; this.px = this.py = 0; this.isl = {}; this.via = {}; this.ps = {}; this.puffs = []; this.sparks = []; this.boom = 0; this.intro = 0; this.scale = 1; this.rec = []; this.fast = this.drag = 0; this.born = 0; this.clicked = {}; this.debug = !!opt.debug;
    const small = Math.min(innerWidth, innerHeight) < 560, q = this.tier = small ? { shadow: 1536, msaa: 2, petals: 260, cubes: 2600 } : { shadow: 2560, msaa: 4, petals: 560, cubes: 3800 };
    this.maxDpr = Math.min(devicePixelRatio || 1, small ? 2 : 2); this.w = new World(canvas, { keep: !!opt.keep, quality: q }); if (window.ITH_KEEP_3D) opt.fixed = true; if (heavy.get() && !opt.fixed) { this.w.lean(); this.scale = .6; }
  }
  async start() {
    const w = this.w, b = this.o.base || '/assets/world/'; const boot = w.init(b), ride = w.load.bind(w); w.base = b;
    const [, r] = await Promise.all([boot, fetchHead(b + 'ride.bin')]); this.line = new Line(r); this.keys();
    const tr = ride('train').then(s => { this.train = new Train(s, this.line); s.on = false; });
    const cl = ride('clouds').then(s => { s.on = false; this.cloudSrc = s; this.clouds(); });
    await Promise.all([this.island(0), tr]); this.train.s.on = true; this.ready = true; this.o.onready && this.o.onready(); this.born = this.t;
    await cl; await this.crew(); this.island(1); return this;
  }
  /* ---- streaming ---- */
  async island(i) {
    if (i < 0 || i >= STOPS.length || this.isl[i]) return this.isl[i]; const st = STOPS[i], e = this.isl[i] = { i, st, k: 0 };
    try { const s = await this.w.load(st.key); s.at = this.line.at0[st.key]; const c = this.line.ctr[st.key]; s.build = [0, c[0] - s.at[0] - (i ? 34 : 0), c[2] - s.at[2] - (i ? 0 : 6), c[1] - s.at[1] - 1]; e.s = s; e.c = c; st.setup && st.setup(e, this); if (i) this.viaduct(i); } catch (err) { delete this.isl[i]; if (this.debug) console.error(err); }
    return e;
  }
  async viaduct(i) { if (this.via[i]) return; const e = this.via[i] = {}; const s = await this.w.load('via' + i); s.at = s.head.at; const c = this.line.ctr[STOPS[i - 1].key]; s.build = [0, c[0] + 46 - s.at[0], c[2] - s.at[2], 20]; e.s = s; }
  async crew() { const all = ['pip', 'orin', 'moss', 'sol', 'coon', 'cub']; await Promise.all(all.map(async n => { const s = await this.w.load(n); s.on = false; this.ps[n] = new Puppet(s, n); this.ps[n].st = null; })); }
  /* clones share buffers with the first copy, so extra clouds cost nothing to load */
  clone(s, only) { const c = Object.assign({}, s, { on: true, list: s.list.filter(o => !only || only.includes(o.n)).map(o => Object.assign({}, o)), objs: {}, build: [1, 0, 0, 0], at: [0, 0, 0] }); for (const o of c.list) c.objs[o.n] = o; this.w.scenes.push(c); return c; }
  clouds() { this.cl = []; const add = (i, x, y, z, k, v) => this.cl.push({ s: this.clone(this.cloudSrc, ['abc'[Math.floor(rnd(i) * 3)]]), x, y, z, k, v }); for (let i = 0; i < 26; i++) add(i, -130 + i * 72 + rnd(i + 9) * 30, 48 + rnd(i + 3) * 44 - i * .6, -170 - rnd(i + 5) * 70, 1.5 + rnd(i + 2) * 1.5, .5 + rnd(i) * .6); for (let i = 0; i < 40; i++) add(i + 40, -120 + i * 47 + rnd(i + 19) * 30, -30 + rnd(i + 3) * 18, rnd(i + 7) < .55 ? -50 - rnd(i + 5) * 60 : 40 + rnd(i + 5) * 26, 1.1 + rnd(i + 2) * .9, .4 + rnd(i) * .8); }
  /* ---- one timeline for engine and camera ---- */
  keys() {
    const L = this.line, S = [], C = [], tall = this.tall = innerWidth / innerHeight < .82; this.asp = innerWidth / innerHeight;
    STOPS.forEach((st, i) => { const c = L.ctr[st.key], s0 = L.stop[st.key], sh = SHOTS[st.key], H = sh.hold || [6, 15]; S.push({ u: i ? i - .06 : 0, v: s0 + H[0] }, { u: i + .40, v: s0 + H[1] }); sh.cam.forEach(k => { const q = tall ? Object.assign({}, k, k.tall) : k, w = fit(q, this.asp, tall); C.push({ u: i + k.u, eye: add(c, w.eye), at: add(c, w.at), fov: w.fov, sx: w.sx, sy: w.sy }); }); });
    this.head = curve(S, k => k.v); const n = STOPS.length;
    for (let i = 0; i < n - 1; i++) { const u = i + .68, p = L.at(this.head(u) - 12), q = SHOTS[STOPS[i + 1].key].pass || [-7, 7, 34, 7, 1.5, 0], f = tall ? 1.35 : 1; C.push({ u, eye: add(p, [q[0], q[1] * f, q[2] * f]), at: add(p, [q[3], q[4], q[5]]), fov: tall ? 46 : 36, sx: 0, sy: tall ? .1 : 0 }); }
    C.sort((a, b) => a.u - b.u); this.eye = curve(C, k => k.eye); this.look = curve(C, k => k.at); this.fov = curve(C, k => k.fov); this.sx = curve(C, k => k.sx || 0); this.sy = curve(C, k => k.sy || 0); this.title();
  }
  env(u) { const i = clamp(Math.floor(u + .32), 0, STOPS.length - 1), t = smooth(.22, .92, u + .32 - i), a = ENV[STOPS[i].env] || ENV.dawn, b = ENV[(STOPS[i + 1] || STOPS[i]).env] || a; return blend(a, b, t); }
  /* ---- the headline, laid block by block in the sky ---- */
  title() {
    const T = this.tall ? SHOTS.title.tall : SHOTS.title.wide, c = this.line.ctr.hero, B = this.blocks = []; let row = 0;
    T.lines.forEach((ln, r) => { const g = cells(ln), y0 = T.y - r * 13 * T.px; const top = {}; g.c.forEach(([x, y]) => top[x] = Math.max(top[x] ?? -99, y)); g.c.forEach(([x, y]) => { const i = B.length; B.push({ x: c[0] + T.x + (x - g.w / 2) * T.px, y: c[1] + y0 + y * T.px, z: c[2] + T.z, s: T.px, r, d: (x / 80) * .55 + r * .16 + rnd(i) * .22, h: rnd(i + 3), k: rnd(i + 5), cap: !g.c.some(q => q[0] === x && q[1] === y + 1) && rnd(i * 3 + 1) < .62, ln: r }); }); });
  }
  drawTitle(t, u) {
    const w = this.w, B = this.blocks, p = this.t - this.born, go = clamp((u - .05) / .34), wind = [1, .12, .4]; if (go >= 1 || !this.ready) return;
    const P = this.pick3; for (const b of B) {
      const a = clamp((p - .9 - b.d * 1.5) / .62), e = a <= 0 ? 0 : 1 + 2.1 * (a - 1) ** 3 + 1.1 * (a - 1) ** 2; if (a <= 0) continue; const f = 1 - e, g = clamp((go * 1.5 - b.d * .55 - b.h * .12) / .5), g2 = g * g;
      let x = b.x + (b.h - .5) * 16 * f, y = b.y - 20 * f, z = b.z + 26 * f, s = b.s, yaw = f * (b.h * 6 - 3), pit = f * (b.k * 5 - 2);
      y += Math.sin(t * 1.3 + b.x * .12) * .10; if (P) { const d = Math.hypot(P[0] - b.x, P[1] - b.y), k = Math.max(0, 1 - d / 5); z += k * k * 2.6; }
      let cr = 1, cg = .985, cb = .97; if (g > 0) { x += (wind[0] * 34 * b.h + 10) * g2 + Math.sin(t * 1.6 + b.k * 9) * 1.6 * g; y += (b.k - .62) * 26 * g2; z += (b.h - .3) * 34 * g2; s = b.s * mix(1, .42, g); yaw += g * (4 + b.h * 7) + t * g; pit += g * (3 + b.k * 6) + t * .7 * g; cg = mix(cg, .66, g); cb = mix(cb, .78, g); }
      if (a >= 1 && g < .5) w.addCube(x + s * .22, y - s * .34, z - s * 1.5, s * (1 - g * 2), .60, .11, .30, 1, yaw, pit, 0, 1, 1, 1.5, 0);
      w.addCube(x, y, z, s * (g > .98 ? 0 : 1), cr, cg, cb, 1, yaw, pit, 0, 1 - g * .8, 1, mix(1.9, 1, g), 1);
      if (b.cap && a >= 1 && g < .3) { const k = 1 - g / .3; w.addCube(x, y + s * .62, z, s * 1.04 * k, 1, mix(.62, .82, b.k), mix(.76, .89, b.k), 1, 0, 0, 0, .34, 1, 2.0, 1); }
    }
  }
  /* ---- steam, petals from the chimney, sparks ---- */
  puff(p, v, o = {}) { if (this.puffs.length < 420) this.puffs.push(Object.assign({ p, v, a: 0, life: 2.6, s: .5, g: 1.5, c: [1, .97, .98], r: Math.random() * 6, em: 0, d: .8 }, o)); }
  steam(dt, speed) {
    const n = this.train; if (!n || !n.m.loco) return; this.chuff = (this.chuff || 0) + dt * (1.6 + Math.min(10, Math.abs(speed) * .35)); while (this.chuff > 1) { this.chuff--; const p = n.on('loco', 1.82, 2.95, 0); this.puff(p, [(Math.random() - .3) * .5, 2.6 + Math.random(), (Math.random() - .5) * .5], { s: .34 + Math.random() * .34, life: 2.0 + Math.random() * 1.6, c: Math.random() < .3 ? [1, .74, .84] : [1, .97, .98] }); }
  }
  stepPuffs(dt) { const w = this.w; this.puffs = this.puffs.filter(q => (q.a += dt) < q.life); for (const q of this.puffs) { const k = q.a / q.life; q.v = [q.v[0] * (1 - dt * q.d), q.v[1] * (1 - dt * q.d) - (q.gy || 0) * dt, q.v[2] * (1 - dt * q.d)]; q.p = add(q.p, mul(q.v, dt)); const s = q.s * (1 + q.g * Math.sqrt(k)) * (k < .08 ? k / .08 : 1) * (1 - smooth(.55, 1, k)); w.addCube(...q.p, s, ...q.c, 1, q.r + q.a * .5, q.r, q.em); } }
  whistle() { if (!this.train) return; this.toot = 1; const p = this.train.on('loco', .1, 2.6, 0); for (let i = 0; i < 26; i++) this.puff(add(p, [0, 0, 0]), [(Math.random() - .5) * 2.4, 4 + Math.random() * 5, (Math.random() - .5) * 2.4], { s: .3 + Math.random() * .5, life: 1.1 + Math.random() }); }
  burst(p, n = 60, cols = [[1, .55, .7], [1, .8, .3], [.3, .8, .78], [1, 1, 1]], v = 9, em = .35) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, z = Math.random() * 2 - 1, r = Math.sqrt(1 - z * z), k = v * (.5 + Math.random() * .5); this.puff(p, [Math.cos(a) * r * k, z * k + v * .35, Math.sin(a) * r * k], { s: .28, g: 0, life: 1.4 + Math.random() * .8, c: cols[i % cols.length], gy: 7, d: 1.4, em }); } }
  /* ---- who is where ---- */
  cast(t, dt, i, u) {
    if (!this.ps.sol) return; const st = STOPS[i], c = this.line.ctr[st.key], isl = this.isl[i], show = isl && isl.s && isl.k > .7, list = SHOTS[st.key].cast || {};
    for (const n in this.ps) {
      const p = this.ps[n], r = list[n]; let want = show && r ? 'land' : 'train'; const key = want + (want === 'land' ? i : ''); if (p.st !== key) { p.from = p.at.slice(); p.fs = p.size; p.st = key; p.j = p.born ? 0 : 1; p.born = true; }
      p.j = Math.min(1, p.j + dt / .8); let pos, yaw, size, mood;
      if (want === 'land') { const q = this.tall && r.tall ? Object.assign({}, r, r.tall) : r; pos = add(c, q.p); yaw = q.yaw || 0; size = q.s || .9; mood = this.clicked[n] > t ? 'cheer' : q.mood || 'idle'; } else { const m = this.seat(n, t); pos = m.p; yaw = m.yaw; size = m.s; mood = m.mood; }
      const j = p.j; if (j < 1) { const e = smooth(0, 1, j), h = Math.sin(j * Math.PI) * 5; pos = add(mix3(p.from, pos, e), [0, h, 0]); size = mix(p.fs, size, e); if (n !== 'sol') mood = 'cheer'; }
      p.at = pos; p.yaw = yaw; p.size = size; p.mood = mood; p.look = want === 'land' && this.lookAt && !this.reduced ? this.lookAt : null; p.s.on = true; p.update(t);
    }
  }
  seat(n, t) {
    const T = this.train, f = this.line.dir(this.train.head - 14), a = Math.atan2(f[0], f[2]), side = a - Math.PI / 2; const S = { pip: ['loco', -1.75, .95, .34, .40, 'point'], orin: ['coachA', 1.9, 3.2, 0, .5, 'scout'], moss: ['coachB', 1.2, 3.2, .1, .5, 'inspect'], coon: ['coachA', -1.4, 3.2, .3, .55, 'wave'], cub: ['coachB', -1.3, 3.2, .2, .55, 'sit'] };
    if (n === 'sol') { const p = T.on('loco', 3.4, 4.2, 2.4); return { p: add(p, [Math.sin(t * .9) * 1.4, Math.sin(t * 1.4) * .8, Math.cos(t * .7) * 1.2]), yaw: a - .3, s: .62, mood: 'fly' }; }
    const s = S[n]; return { p: T.on(s[0], s[1], s[2], s[3]), yaw: n === 'pip' ? a - .5 : side + .25, s: s[4] * SCALE * .72, mood: s[5] };
  }
  /* ---- pointer ---- */
  point(x, y) { this.px = x * 2 - 1; this.py = 1 - y * 2; }
  tap(x, y) { const V = this.vp; if (!V) return null; let best = null, bd = .012; for (const n in this.ps) { const p = this.ps[n], q = proj(V, add(p.at, [0, 1.8 * p.size, 0])); if (q[2] < 0) continue; const d = ((q[0] - (x * 2 - 1)) * this.asp) ** 2 + (q[1] - (1 - y * 2)) ** 2; if (d < bd) { bd = d; best = n; } } if (best) { this.clicked[best] = this.t + 1.6; this.burst(add(this.ps[best].at, [0, 3 * this.ps[best].size, 0]), 26, undefined, 6); } return best; }
  where(n) { const p = this.ps[n]; if (!p || !this.vp) return null; const q = proj(this.vp, add(p.at, [0, 4.1 * p.size, 0])); return [q[0] * .5 + .5, .5 - q[1] * .5]; }
  resize() { const c = this.c, W = c.clientWidth, H = c.clientHeight; if (!W) return; if (this.line && Math.abs(W / H - this.asp) > .004) this.keys(); this.w.size(W, H, this.maxDpr * this.scale); }
  /* ---- every frame ---- */
  frame(now, still) {
    const ms = now - (this.now || now), dt = clamp(ms / 1000, 0, .05); this.now = now; this.t += dt; const t = this.t; if (!this.line) return; const w = this.w, last = this.u;
    this.u = still ? this.goal : damp(this.u, this.goal, 5.2, dt || .016); const u = clamp(this.u, 0, STOPS.length - 1 + .5), i = clamp(Math.floor(u + .30), 0, STOPS.length - 1), near = clamp(Math.round(u), 0, STOPS.length - 1);
    if (this.ready) { this.island(Math.min(STOPS.length - 1, Math.floor(u + 1.15))); if (u > .4) this.island(near - 1); }
    for (const k in this.isl) { const e = this.isl[k]; if (!e.s) continue; const d = u - e.i; e.s.on = d > -.93 && d < .95; const goal = still ? 1 : e.i === 0 ? 1 : smooth(-.80, -.14, d); e.k = still ? 1 : e.i === 0 ? Math.min(1, e.k + dt / 2.7) : Math.max(e.k, Math.min(goal, e.k + dt / 1.1)); e.s.build[0] = e.k; if (e.s.on && e.st.tick) e.st.tick(e, t, d, this, dt); }
    for (const k in this.via) { const e = this.via[k]; if (!e.s) continue; const d = u - k; e.s.on = d > -.72 && d < .5; e.s.build[0] = still ? 1 : smooth(-.70, -.30, d) * 1.001; }
    const near2 = this.near || (this.near = {}); let s = this.head(u); const first = this.reduced || still ? 1 : smooth(.1, 1, clamp((t - this.born - 1.2) / 3.0)); if (u < .3) s = mix(s - 74, s, first); const sp = this.train ? (s - (this.s0 ?? s)) / Math.max(dt, .008) : 0; this.s0 = s; this.speed = damp(this.speed || 0, sp, 6, dt || .016);
    if (this.train) { this.train.place(s, t, this.speed); this.steam(dt, this.speed); }
    /* camera */
    let eye = this.eye(u), at = this.look(u), fv = this.fov(u); this.mx = damp(this.mx, this.px, 3, dt); this.my = damp(this.my, this.py, 3, dt); const D = Math.hypot(...sub(eye, at)), f = nrm(sub(at, eye)), r = nrm([-f[2], 0, f[0]]); const q = this.reduced ? 0 : 1;
    eye = add(eye, add(mul(r, -this.mx * D * .035 * q), [0, this.my * D * .022 * q + Math.sin(t * .5) * .12 * q, 0])); if (!still && u < .2) { const k = (1 - smooth(0, 1, clamp((t - this.born) / 3.4))) * (1 - u / .2); eye = add(eye, [10 * k, 16 * k, 46 * k]); }
    const fov = fv * Math.PI / 180, e = Object.assign({}, this.env(u)); this.lookAt = add(add(eye, mul(f, D * .55)), add(mul(r, this.mx * D * .4), [0, this.my * D * .25, 0]));
    const sh = [this.sx(u), this.sy(u)]; this.vp = M.mul(M.persp(fov, w.w / Math.max(1, w.h), .3, 900), M.look(eye, at)); const T = M.id(); T[12] = sh[0]; T[13] = sh[1]; this.vp = M.mul(T, this.vp);
    if (u < .6) { const ty = this.blocks.length ? this.line.ctr.hero[2] + (this.tall ? SHOTS.title.tall : SHOTS.title.wide).z : 0, n = unproj(this.vp, this.mx, this.my, eye), k = (ty - eye[2]) / n[2]; this.pick3 = this.touch || k < 0 ? null : add(eye, mul(n, k)); }
    this.cast(t, dt, i, u); this.drawTitle(t, u); w.cubeShadows = u < .5 ? w.cube.n : 0; this.stepPuffs(dt);
    if (this.cl) for (const c of this.cl) { const dx = c.x + t * c.v * .6; const on = Math.abs(dx - at[0]) < 210; c.s.on = on; if (on) c.s.list[0].m = M.chain(M.t(dx, c.y, c.z), M.s(c.k)); }
    const st = this.isl[i] && this.isl[i].s && this.isl[i].st; if (st && st.light) st.light(this.isl[i], t, this); else for (const l of w.lights) l.c = [0, 0, 0];
    e.wind = [.35 + Math.sin(t * .4) * .25 + Math.min(1.4, Math.abs(this.speed) * .02), 0, .12]; if (this.reduced) e.petals = null; else if (e.petals) e.petals = Object.assign({}, e.petals, { vx: (e.petals.vx ?? 1.5) + clamp(this.speed * .02, -3, 3) });
    e.shR = SHOTS[STOPS[near].key].shR || (this.tall ? 58 : 64); w.render(t, { eye, at, fov, shift: sh, focus: mix3(at, this.train ? this.line.at(this.train.head - 14) : at, .3), dof: this.debug === 'dof' ? 60 : 0 }, e);
    this.pace(ms);
  }
  /* keep it smooth: trade sharpness for speed, then the extras, and if the machine still can't, step aside for the picture.
     It goes by the typical frame, so a hiccup while something loads doesn't count. */
  pace(ms) {
    if (!ms || ms > 1500 || this.o.fixed) return; const R = this.rec, q = this.w.q; R.push(ms); if (R.length > 30) R.shift(); this.fast++; if (R.length < (ms > 150 ? 4 : 6)) return;
    const m = [...R].sort((a, b) => a - b)[R.length >> 1], set = s => { this.scale = s; this.fast = this.drag = R.length = 0; this.resize(); };
    this.drag = m > 60 ? this.drag + ms : 0;
    if (this.drag > (q.lean ? 2600 : 1200)) { if (q.lean || m > 200) { heavy.set(2); this.drag = 0; return this.o.giveup && this.o.giveup(); } heavy.set(1); this.w.lean(); return set(.5); }
    if (this.fast < 50 || this.capped) return;
    if (m > 23) {
      if (this.scale > .5) { if (this.scale === 1) this.was = m; this.ceil = this.scale; return set(this.scale > .72 && m < 31 ? .7 : .5); }
      /* a quarter of the pixels made no difference: the screen itself is running at 30, as phones do to save the battery */
      if (this.was && m > this.was * .9 && m < 36) { this.capped = true; return set(1); }
      if (!q.lean && m > 30) { heavy.set(1); this.w.lean(); return set(.5); }
    } else if (m < 17.6 && this.fast > 260 && this.scale < 1) { const s = Math.min(1, this.scale * 1.2); if (!this.ceil || s < this.ceil) { this.was = 0; set(s); } }
  }
}
function fit(k, asp, tall) { let fov = k.fov || 34, eye = k.eye, at = k.at, sx = k.sx || 0, sy = k.sy ?? (tall ? 0 : .07); const want = k.w || 1.6; if (asp < want) { const h = Math.tan(fov * Math.PI / 360) * want / asp, m = Math.min(1, h); if (tall) { const nf = 2 * Math.atan(Math.min(h, Math.tan(27 * Math.PI / 180))) * 180 / Math.PI, g = h / Math.tan(nf * Math.PI / 360), d = sub(eye, at), z = k.zoom || .62; fov = nf; eye = add(at, mul(d, Math.max(1, g * z))); sx = k.tall ? sx : 0; sy = k.tall && k.tall.sy !== undefined ? sy : .30; } else fov = 2 * Math.atan(h) * 180 / Math.PI; } return { eye, at, fov, sx, sy }; }
function proj(m, p) { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; const q = M.pt(m, p); return [q[0] / w, q[1] / w, w]; }
function unproj(m, x, y, eye) { const v = invert(m), p = [x, y, 1], w = v[3] * x + v[7] * y + v[11] + v[15], q = M.pt(v, p).map(a => a / w); return nrm(sub(q, eye)); }
import { inv as invert } from './world.js';
async function fetchHead(url) { const r = await fetch(url), b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true); return JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); }
