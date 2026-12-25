/* "Five stops": the same train on a straight line, seen from the side, one little station per step. */
import { M, add, sub, mul, nrm, clamp, mix, smooth } from './world.js';
import { ENV } from './sky.js';
const damp = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt));
export class Walk {
  constructor(ride) { this.r = ride; this.p = this.goal = 0; this.k = 0; }
  async load() { const r = this.r, s = this.s = await r.w.load('walk'); s.on = false; s.at = [0, 0, 0]; const q = s.head.put.cert, o = s.objs.cert; o.m = M.chain(M.t(q[0], q[1], q[2]), M.ry(q[4]), M.s(q[3])); this.xs = s.head.xs; this.y = s.head.G + 1.32; this.z = s.head.T; this.line = { at: v => [v, this.y, this.z], dir: () => [1, 0, 0] }; this.ready = true; return this; }
  /* visible width decides how far back the camera stands: about one and a half stations on a desktop, one on a phone */
  cam(p) { const a = innerWidth / innerHeight, tall = a < .82, x = mix(this.xs[0], this.xs[4], p) - (tall ? 1 : 2), w = tall ? 31 : clamp(a * 33, 44, 78), fov = tall ? 34 : 30, d = w / 2 / (Math.tan(fov * Math.PI / 360) * a); return { eye: [x + (tall ? 0 : 5), this.y + (tall ? 9 : 10.5), this.z + d], at: [x, this.y + 5, this.z - 6], fov, sy: tall ? -.40 : -.42 }; }
  /* where a station stands on the screen, 0..1 */
  spot(i) { if (!this.vp) return null; const p = [this.xs[i], this.y + 6, this.z - 10], m = this.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return (M.pt(m, p)[0] / w) * .5 + .5; }
  show(on) { const r = this.r; if (on === !!this.on) return; this.on = on; this.s.on = on; if (on) { for (const k in r.isl) if (r.isl[k].s) r.isl[k].s.on = false; for (const k in r.via) if (r.via[k].s) r.via[k].s.on = false; this.keep = r.train.l; r.train.l = this.line; this.s0 = null; this.p = this.goal; r.puffs = []; for (const n in r.ps) r.ps[n].st = null; } else { r.train.l = this.keep; r.puffs = []; for (const n in r.ps) { r.ps[n].st = null; r.ps[n].born = false; } } }
  frame(now, still) {
    const r = this.r, w = r.w, ms = now - (r.now || now), dt = clamp(ms / 1000, 0, .05); r.now = now; r.t += dt; const t = r.t; this.p = still ? this.goal : damp(this.p, this.goal, 6, dt || .016); const p = this.p, c = this.cam(p), X = this.xs;
    const s = mix(X[0], X[4], p) - 8.6, sp = this.s0 == null ? 0 : (s - this.s0) / Math.max(dt, .008); this.s0 = s; r.speed = damp(r.speed || 0, sp, 6, dt || .016); r.train.s.on = true; r.train.place(s, t, r.speed); r.steam(dt, r.speed);
    r.mx = damp(r.mx, r.px, 3, dt); r.my = damp(r.my, r.py, 3, dt); const q = r.reduced ? 0 : 1; let eye = add(c.eye, [r.mx * 1.6 * q, -r.my * .9 * q, 0]); const at = add(c.at, [0, 0, 0]), fov = c.fov * Math.PI / 180, sh = [0, c.sy], T = M.id(); T[13] = sh[1]; this.vp = r.vp = M.mul(T, M.mul(M.persp(fov, w.w / Math.max(1, w.h), .3, 900), M.look(eye, at)));
    const D = Math.hypot(...sub(eye, at)); r.lookAt = add(eye, mul(nrm(sub(at, eye)), D * .5)); this.cast(t, dt, p); r.stepPuffs(dt);
    if (r.cl) r.cl.forEach((k, i) => { const on = i < 9, dx = ((i * 47 + t * k.v * .5 - at[0] * .55 + 900) % 300) - 110 + at[0]; k.s.on = on; if (on) k.s.list[0].m = M.chain(M.t(dx, 20 + (i * 17 % 31), -96 - (i * 13 % 30)), M.s(.62 + (i * .37 % .5))); });
    const L = w.lights, i = clamp(Math.round(p * 4), 0, 4); L[0].p = [X[i], this.y + 9, this.z - 4]; L[0].r = 16; L[0].c = [.35, .26, .16]; for (let k = 1; k < 4; k++) L[k].c = [0, 0, 0];
    const e = Object.assign({}, ENV.dawn); e.wind = [.35 + Math.sin(t * .4) * .25 + Math.min(1.4, Math.abs(r.speed) * .02), 0, .12]; if (r.reduced) e.petals = null; e.shR = 46; w.cubeShadows = 0; w.render(t, { eye, at, fov, shift: sh, focus: [at[0], this.y, this.z - 4], dof: 0 }, e); r.pace(ms);
  }
  /* the crew wait at the stop where they are most use */
  cast(t, dt, p) {
    const r = this.r, X = this.xs, y = this.y + .7, z = this.z; if (!r.ps.sol) return; const at = p * 4;
    const S = { pip: [X[0] + 1.5, y, z - 5.0, -.15, 'wave', 0], coon: [X[1] - 1.6, y, z - 5.0, .1, 'point', 1], moss: [X[2] + 2, y, z - 5.0, 0, 'read', 2], sol: [X[2] + 8.2, y + 5.8, z - 6, -.5, 'fly', 2], cub: [X[3] + 1, y, z - 5.0, -.1, 'cheer', 3], orin: [X[4] - 2, y + 2.6, z - 11.4, .1, 'cheer', 4] };
    for (const n in S) { const q = r.ps[n], v = S[n], near = Math.abs(at - v[5]) < .3; q.at = n === 'sol' ? [v[0] + Math.sin(t * .8) * .8, v[1] + Math.sin(t * 1.7) * .5, v[2]] : [v[0], v[1], v[2]]; q.yaw = v[3]; q.size = 1.25; q.mood = r.clicked[n] > t ? 'cheer' : near || n === 'sol' ? v[4] : n === 'orin' ? 'scout' : 'idle'; q.look = !r.reduced ? r.lookAt : null; q.s.on = Math.abs(v[0] - X[0] - (X[4] - X[0]) * p) < 60; q.update(t); }
    if (at > 3.9 && !this.done) { this.done = true; r.burst([X[4], this.y + 12, z - 6], 90, undefined, 13); r.toot = 1; } if (at < 3) this.done = false;
  }
}
