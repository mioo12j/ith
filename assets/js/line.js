/* The Blossom Express: the line it runs on and how its coaches follow it. */
import { M, sub, nrm, crs, mix3, clamp } from './world.js';
export const SCALE = 1.5;
/* cars, front to back: name, half length between couplings, distance between bogies */
export const CARS = [['loco', 2.95, 2.9], ['tender', 1.62, 1.5], ['coachA', 3.0, 3.1], ['coachB', 3.0, 3.1]];
export class Line {
  constructor(head) { const [x, y, z] = head.path; this.n = x.length; this.p = []; for (let i = 0; i < this.n; i++) this.p.push([x[i] / 32, y[i] / 32, z[i] / 32]); this.at0 = head.at; this.stop = head.stop; this.ctr = head.ctr; }
  /* one sample per block of track */
  at(s) { s = clamp(s, 0, this.n - 1.001); const i = Math.floor(s); return mix3(this.p[i], this.p[i + 1], s - i); }
  dir(s) { return nrm(sub(this.at(s + .6), this.at(s - .6))); }
}
export class Train {
  constructor(scene, line, cars = CARS) { this.s = scene; this.l = line; this.cars = cars; this.len = cars.reduce((a, c) => a + c[1] * 2, 0) * SCALE; this.m = {}; for (const o of scene.list) o.on = cars.some(c => c[0] === o.n); }
  /* s: where the engine's nose is, in blocks along the line */
  place(s, t, speed = 0) {
    let q = s; const k = SCALE; this.head = s;
    for (const [n, half, bog] of this.cars) {
      const c = q - half * k, a = this.l.at(c + bog * k * .5), b = this.l.at(c - bog * k * .5), f = nrm(sub(a, b)), z = nrm(crs(f, [0, 1, 0])), y = crs(z, f), sw = Math.min(1, Math.abs(speed) / 14), r = Math.sin(t * 7.3 + c * .4) * .006 * sw, bob = Math.abs(Math.sin(t * 9.1 + c)) * .03 * sw;
      const m = M.chain(M.basis(f, y, z, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + bob, (a[2] + b[2]) / 2]), M.rx(r), M.s(k)); this.m[n] = m; if (this.s.objs[n]) this.s.objs[n].m = m; q -= half * 2 * k;
    }
    return this.m;
  }
  /* a point on a car, given in that car's own blocks */
  on(n, x, y, z) { return M.pt(this.m[n], [x, y, z]); }
}
