/* guide.js: the same blue bird, on the reading pages. He lives on a small see-through canvas that moves with him, carries the red thread
   and sits down when you stop. Without WebGL, or if you asked for less movement, there simply is no bird. */
import {V, M, Engine, clamp, lerp, step} from './gl.js'; import {Bird} from './bird.js';
const SIZE = 380, CAM = {eye: [0, 0, 3], at: [0, 0, 0], fov: .5}, H3 = 2 * Math.tan(.25) * 3;   /* world height that fits the canvas at z = 0 */
export class Guide {
  /* big: how many pixels of canvas one unit of bird takes */
  constructor(o = {}) {
    this.k = o.size || (innerWidth < 700 ? 92 : 138); this.p = [innerWidth * .7, -120]; this.v = [0, 0]; this.to = {x: innerWidth * .7, y: 120}; this.sit = 0; this.yaw = .3; this.ph = 0; this.time = 0; this.on = false; this.beak = null; this.op = 1;
    const c = this.c = document.createElement('canvas'); c.className = 'guide'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = `position:fixed;left:0;top:0;width:${SIZE}px;height:${SIZE}px;pointer-events:none;z-index:7;will-change:transform`;
  }
  async start() {
    const d = Math.min(devicePixelRatio || 1, 2); this.c.width = this.c.height = SIZE * d; this.E = new Engine(this.c, {alpha: true, small: true, shadow: 16}); await Promise.all([this.E.load('bird'), this.E.load('paper', {repeat: true, same: true})]);
    this.b = new Bird(this.E); this.c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.off(); }); document.body.append(this.c); this.on = true; return this;
  }
  off() { this.on = false; this.beak = null; this.c.remove(); }
  /* where he should be. sit: x, y is what he stands on; otherwise it is where his beak wants to be. left: which way he looks */
  aim(x, y, o = {}) { this.to = {x, y, sit: !!o.sit, left: o.left}; }
  hop(x, y) { this.p = [x, y]; this.v = [0, 0]; }
  tick(dt) {
    if (!this.on) return; dt = Math.min(.05, dt); this.time += dt; const T = this.to, k = this.k, near = Math.hypot(T.x - this.p[0], T.y - this.p[1]) < k * .55;
    this.sit += ((T.sit && near ? 1 : 0) - this.sit) * (1 - Math.exp(-dt * (T.sit ? 7 : 10)));
    /* a soft spring, so he swings wide and settles */
    const w = T.sit && near ? 9 : 5.2, z = .92; for (let i = 0; i < 2; i++) { const g = i ? T.y : T.x; this.v[i] += ((g - this.p[i]) * w * w - this.v[i] * 2 * z * w) * dt; this.p[i] += this.v[i] * dt; }
    const sp = Math.hypot(...this.v), left = T.left ?? (Math.abs(this.v[0]) > 60 ? this.v[0] < 0 : this.yaw < -1.5), yaw = left ? -Math.PI - .34 : .34; this.yaw += (yaw - this.yaw) * (1 - Math.exp(-dt * 6.5));
    const f = 1 - this.sit, fast = clamp(sp / 900), rise = clamp(-this.v[1] / 700, -1, 1); this.ph += dt * 6.283 * lerp(1.35, 2.3, clamp(fast + Math.max(0, rise) * .6));
    const pose = {sit: step(this.sit, .55, .95), fly: 1 - step(this.sit, .15, .8), open: Math.max(.02, 1 - step(this.sit, .1, .75)), phase: this.ph, amp: lerp(.62, .95, clamp(fast + Math.max(0, rise))) * f, glide: .14 + .3 * Math.max(0, -rise), spread: .35, look: 0, nod: .05 * Math.sin(this.time * 1.7), time: this.time};
    const s = k / SIZE * H3, m = M.chain(M.Z((-rise * .0 + (left ? 1 : -1) * this.v[1] / 2600) * f), M.Y(-this.yaw), M.X(.26 * f), M.S(s)); this.b.set(pose);
    const bk = M.pt(m, this.b.beak || [.45, 0, 0]), px = SIZE / H3, foot = [0, -.325 * s], off = [lerp(bk[0], foot[0] - (left ? -1 : 1) * .14 * s * 0, this.sit), lerp(bk[1], foot[1], this.sit)];
    const bob = Math.sin(this.ph - 1.2) * 5 * f, x = this.p[0] - off[0] * px, y = this.p[1] + off[1] * px + bob; this.beak = [x + bk[0] * px, y - bk[1] * px]; this.at = [x, y];
    const E = this.E; E.bind(null); const gl = E.gl; gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); E.begin(CAM, {dir: V.norm([-.5, 1, .8]), col: [.70, .68, .62], sky: [.46, .47, .50], ground: [.36, .34, .30]}, null); E.view(this.c.width, this.c.height); E.shOn = 0; this.b.draw(m, null, {a: 0, b: 0, sweep: 9, op: this.op}); E.flush();
    this.c.style.transform = `translate3d(${(x - SIZE / 2).toFixed(1)}px,${(y - SIZE / 2).toFixed(1)}px,0)`;
  }
}
