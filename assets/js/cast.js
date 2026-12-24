/* Orin, Pip, Moss, Sol and friends: a small puppet rig with springs. */
import { M, clamp } from './world.js';
const PARENT = { lids: 'head', lens: 'armR', gem: 'armL', glass: 'armR', bag: 'body', scarf: 'body', tailS: 'body', pack: 'body', beak: 'body', mail: 'body', tail: 'body' };
const BOUNCE = 90, DAMP = 11; // spring for every joint
const J = ['body', 'head', 'armL', 'armR', 'legL', 'legR', 'tail'];
export class Puppet {
  constructor(scene, name) { Object.assign(this, { s: scene, k: name, at: [0, 0, 0], yaw: 0, tilt: 0, size: 1, mood: 'idle', look: null, seed: name.length * 1.7 + name.charCodeAt(0) * .37, a: {}, v: {}, y: 0, vy: 0, sq: 0, vs: 0, last: 0, base: null }); for (const j of J) { this.a[j] = [0, 0, 0]; this.v[j] = [0, 0, 0]; } this.now = 0; if (scene.objs.lids) scene.objs.lids.on = false; }
  /* what each joint wants to do, in radians */
  want(t) {
    const s = Math.sin, c = Math.cos, k = this.k, q = t + this.seed, o = { body: [0, 0, 0], head: [s(q * .9) * .05, s(q * .53) * .22, s(q * .7) * .05], armL: [s(q * 1.6) * .06, 0, .10], armR: [-s(q * 1.6) * .06, 0, -.10], legL: [0, 0, 0], legR: [0, 0, 0], tail: [0, s(q * 2.6) * .32, 0], y: s(q * 2.2) * .02, sq: s(q * 2.2) * .018 };
    if (k === 'orin') { o.armL = [0, 0, .10 + s(q * 1.6) * .03]; o.armR = [-.55, 0, -.12]; o.head[2] = s(q * .6) * .16; }
    if (k === 'moss') { o.armR = [-1.15 + s(q * 1.2) * .08, .25, -.05]; o.armL = [-1.0 + s(q * 1.1) * .05, -.15, .05]; }
    if (k === 'sol') { const f = s(t * 34); return { body: [.28 + s(q * 1.3) * .06, 0, s(q * 1.1) * .06], head: [0, 0, 0], armL: [0, 0, f * .85 + .25], armR: [0, 0, -f * .85 - .25], legL: [0, 0, 0], legR: [0, 0, 0], tail: [-.25 + s(q * 3) * .12, 0, 0], y: s(q * 2.1) * .16, sq: 0, raw: true }; }
    switch (this.mood) {
      case 'wave': o.armR = [-.25, 0, -2.65 + s(t * 8.5) * .36]; o.head[2] = .13; o.y += Math.abs(s(t * 4.2)) * .05; break;
      case 'point': o.armL = [-1.35, -.55 + s(q * 3) * .05, .15]; o.head[1] = .35; o.body = [0, .15, 0]; break;
      case 'cheer': { const h = Math.abs(s(t * 5.2)); o.armL = [-.2, 0, 2.5 + s(t * 10) * .3]; o.armR = [-.2, 0, -2.5 - s(t * 10) * .3]; o.y = h * .55; o.sq = h * .08 - .04; o.legL = [.25 * h, 0, .1]; o.legR = [-.25 * h, 0, -.1]; break; }
      case 'run': { const w = t * 12; o.legL = [s(w) * 1.0, 0, 0]; o.legR = [-s(w) * 1.0, 0, 0]; o.armL = [-s(w) * .9, 0, .15]; o.armR = [s(w) * .9, 0, -.15]; o.body = [.16, 0, 0]; o.y = Math.abs(c(w)) * .14; o.tail = [-.5, s(w * .5) * .2, 0]; break; }
      case 'sit': o.legL = [-1.5, .16, 0]; o.legR = [-1.5, -.16, 0]; o.y = -.55; break;
      case 'hang': o.armL = [-2.9 + s(q * 1.8) * .12, 0, .1]; o.armR = [-2.9 + s(q * 1.8) * .12, 0, -.1]; o.body = [s(q * 1.8) * .16, 0, 0]; o.legL = [s(q * 1.8 + 1) * .4, 0, .1]; o.legR = [s(q * 1.8 + 1.6) * .4, 0, -.1]; break;
      case 'inspect': o.armR = [-1.9 + s(q * 1.4) * .1, .3, .12]; o.head = [.16, -.16 + s(q * .8) * .1, -.1]; o.body = [.12, 0, 0]; break;
      case 'scout': o.armR = [-1.75, .25, -.05]; o.head = [-.06, s(q * .7) * .5, 0]; o.body = [0, s(q * .7) * .22, 0]; break;
      case 'think': o.armR = [-2.1, .5, .25]; o.head = [-.1, .2, .16 + s(q) * .04]; break;
      case 'read': o.armL = [-1.15, -.3, 0]; o.armR = [-1.15, .3, 0]; o.head = [.32, s(q * .9) * .2, 0]; break;
      case 'hold': o.armR = [-2.35 + s(q * 1.1) * .05, 0, -.18]; o.y += Math.abs(s(t * 1.6)) * .03; break;
      case 'bow': o.body = [.42, 0, 0]; o.head = [.2, 0, 0]; break;
    }
    return o;
  }
  update(t) {
    const dt = clamp(t - this.last, 0, .05), first = !this.last; this.last = t; const w = this.want(t), S = this.s.objs;
    if (this.look) { const dx = this.look[0] - this.at[0], dy = this.look[1] - this.at[1] - 1.8 * this.size, dz = this.look[2] - this.at[2]; let a = Math.atan2(dx, dz) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); w.head = [clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -.5, .5), clamp(a, -1, 1), w.head[2]]; }
    for (const j of J) for (let i = 0; i < 3; i++) { const g = w[j][i]; if (w.raw || first) { this.a[j][i] = g; continue; } this.v[j][i] += ((g - this.a[j][i]) * BOUNCE - this.v[j][i] * DAMP) * dt; this.a[j][i] += this.v[j][i] * dt; }
    this.vy += ((w.y - this.y) * 160 - this.vy * 15) * dt; this.y += this.vy * dt; this.vs += ((w.sq - this.sq) * 160 - this.vs * 12) * dt; this.sq += this.vs * dt; if (first) { this.y = w.y; this.sq = w.sq; }
    const b = (t + this.seed * 3) % 3.7; if (S.lids) S.lids.on = this.mood === 'sleep' || b < .13 || (b > .28 && b < .37 && Math.floor((t + this.seed) / 3.7) % 3 === 0);
    const e = 1 + this.sq, z = this.size, R = M.chain(M.t(this.at[0], this.at[1] + this.y * z, this.at[2]), this.base || M.id(), M.ry(this.yaw), M.rx(this.tilt), M.s(z / Math.sqrt(e), z * e, z / Math.sqrt(e)));
    const rot = a => M.chain(M.ry(a[1]), M.rz(a[2]), M.rx(a[0])), loc = {}; loc.body = M.mul(R, M.about(S.body.p, rot(this.a.body))); const up = this.k === 'sol' ? loc.body : loc.body;
    for (const o of this.s.list) { let n = o.n, par = PARENT[n]; if (n === 'body') { o.m = loc.body; continue; } if (n === 'legL' || n === 'legR') { o.m = M.mul(R, M.about(o.p, rot(this.a[n]))); continue; } if (n === 'head' || n === 'armL' || n === 'armR' || n === 'tail') { o.m = loc[n] = loc[n] || M.mul(up, M.about(o.p, rot(this.a[n]))); continue; } }
    for (const o of this.s.list) { const par = PARENT[o.n]; if (!par || o.n === 'tail') continue; let m = loc[par] || loc.body; if (o.n === 'tailS') m = M.mul(m, M.about(o.p, M.rx(-.12 + Math.sin(t * 3 + this.seed) * .14 - (this.wind || 0)))); if (o.n === 'mail') m = M.mul(m, M.about(o.p, M.rx(Math.sin(t * 3.1) * .12))); if (o.n === 'bag') m = M.mul(m, M.about(o.p, M.rx(-this.a.body[0] + Math.sin(t * 2.4) * .04))); o.m = m; }
  }
}
