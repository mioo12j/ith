/* The confirmation page. The flower carpet of the great square, seen from above. The bird flies over it and drops the flowers you chose, one after the other;
   they land in the middle, and the red thread goes round their stems. `chosen` is filled by js/kept.js: [{flower, F}], F as in js/vase.js */
import {V, M, LIGHT, clamp, lerp, ease, step, prog} from '../gl.js'; import {Kit, PAPER} from '../kit.js'; import {TAU} from '../burin.js'; import {carpet} from './square.js';
export const chosen = [];
/* a cut-out as it lies on the page (art/cut/f-*.webp, colours finished), put down flat in the light of this world. uK 1: only its shadow */
const QV = `layout(location=0) in vec3 aP; uniform mat4 uVP,uLVP,uM; out vec2 vT; out vec4 vS; void main(){ vT=vec2(aP.x+.5,.5-aP.y)*1.16-.08; vec4 w=uM*vec4(aP.xy*1.16,0.,1.); vS=uLVP*w; gl_Position=uVP*w; }`;
const QF = LIGHT + `uniform sampler2D uTex; uniform float uK,uSoftL; in vec2 vT; in vec4 vS; out vec4 o; void main(){ vec2 g=max(-vT,vT-1.); float inn=smoothstep(.07,0.,max(g.x,g.y)); if(uK>.0001){ float a=textureLod(uTex,clamp(vT,.002,.998),uSoftL).a*inn; o=vec4(.13,.08,.04,a*uK*.55); return; } if(max(g.x,g.y)>0.) discard; vec4 t=texture(uTex,vT); if(t.a<.02) discard; vec3 x=t.rgb*t.rgb*(mix(uAg,uAs,.8)+uLc*.84*mix(.62,1.,shade(vS)))*1.10; o=vec4(sqrt(max(x,0.)),t.a); }`;
const LAND = 1.25, high = S => (S.port ? Math.min(17, 6.7 / S.asp) : Math.max(6.75, 11.2 / S.asp)) * lerp(1.16, 1, ease(prog(S.time, 0, 4.2)));   // the camera's height: the whole carpet fits into any window
export default {
  own: 9,
  need: [...Kit.need], thread: 1, floor: .012, n: 0,
  async build(E) { const K = this.k = new Kit(E); carpet.sow(this, E); this.qp = E.program('laid', QV, QF); const n = this.n = chosen.length; await Promise.all(chosen.map(c => E.load('cut/f-' + c.flower, {same: true}))); this.from = [];
    /* up to four lie like a bunch, five or more like the rays of a flower */
    const fan = [[], [9], [-20, 24], [-37, 2, 39], [-56, -19, 18, 55]][n]; this.at = chosen.map((c, k) => { const a = (fan ? fan[k] : 360 / n * k + (n % 2 ? 0 : 180 / n) * 0) * Math.PI / 180, long = n < 9 ? 1.16 : k % 2 ? 1.22 : .98; return {a, h: fan ? [0, 2.15, 1.90, 1.78, 1.68][n] : long, r: fan ? -.14 : .10, z: fan ? [0, 1.02, .82, .72, .60][n] : 0, t: 1.5 + (n > 7 ? .20 : .34) * k, tex: 'cut/f-' + c.flower, F: c.F, y: .030 + .006 * (n < 9 ? k : k % 2 ? k * .5 : 8 + k * .5)}; });
    this.over = 1.5 + (n > 7 ? .20 : .34) * (n - 1) + LAND; this.length = this.over + 1.5;
    const z0 = fan ? this.at[0].z : 0, P = [], rr = fan ? .105 : .085; for (let i = 0; i <= 96; i++) { const u = i / 96, a = u * TAU * (fan ? 3 : 4), q = fan ? 1 : 1 + u * .7; P.push([Math.sin(a) * rr * q * (fan ? 1.15 : 1), .075 + .03 * u + .008 * Math.sin(a * 3), z0 - .22 * !!fan + Math.cos(a) * rr * q * (fan ? .42 : 1)]); }
    const e = P[P.length - 1]; for (let i = 1; i <= 60; i++) { const u = i / 60; P.push([e[0] - u * .52 + Math.sin(u * 7) * .13 * u, .075 - .04 * Math.min(1, u * 3), e[2] + u * (2.2 - e[2]) + Math.sin(u * 11) * .07]); } this.tieP = P; this.tm = K.ropes('laid-tie', [P]); },
  camera(t, S) { const p = S.port; return {eye: [S.px * .22, high(S), .95 + S.py * .12], at: [0, 0, .03], fov: .5, near: .1, far: 60, shift: p ? [0, -.30] : [Math.min(.36, .20 * S.asp), -.075], shadow: {c: [0, .3, 0], r: 2.6}}; },
  light(t, S) { return {dir: V.norm([-.60 - S.px * .12, 1.0, .72]), col: [.72, .68, .60], sky: [.42, .42, .43], ground: [.37, .345, .31], soft: 6}; },
  anchor() { return [0, 0, 0]; },
  /* he always flies a hand's breadth above the flowers. On a tablet a fixed distance would have put him under the paper */
  enter(o, S) { o.d = high(S) - 1.45; },
  fly: [{t: 0, x: -1.45, y: -0.86, s: .16, d: 5.7, yaw: 0.35, pitch: 0, amp: .88, hz: 1.8, spread: .8, p: {x: -1.5, y: 0.02, s: .12, d: 13}}, {t: 0.15, x: -0.22, y: -0.66, s: .16, d: 5.7, yaw: 0.35, pitch: 0, amp: .88, hz: 1.8, spread: .8, p: {x: -0.62, y: -0.02, s: .12, d: 13}}, {t: 0.3, x: 0.36, y: -0.4, s: .16, d: 5.7, yaw: 0.35, pitch: 0, amp: .88, hz: 1.8, spread: .8, p: {x: 0.1, y: -0.16, s: .12, d: 13}}, {t: 0.46, x: 0.8, y: 0.02, s: .16, d: 5.7, yaw: 0.32, pitch: 0, amp: .88, hz: 1.8, spread: .8, p: {x: 0.62, y: -0.34, s: .12, d: 13}}, {t: 0.6, x: 0.62, y: 0.46, s: .16, d: 5.7, yaw: -2.9, pitch: 0, amp: .88, hz: 1.8, spread: .8, p: {x: 0.3, y: -0.02, s: .12, d: 13}}, {t: 0.74, x: 0.16, y: 0.34, s: .16, d: 5.7, yaw: -2.9, pitch: 0, amp: .88, hz: 1.8, spread: .8, p: {x: -0.35, y: -0.18, s: .12, d: 13}}, {t: 0.87, x: 0.22, y: 0.02, s: .16, d: 5.7, yaw: 0.3, pitch: 0, amp: .88, hz: 1.8, spread: .8, p: {x: -0.05, y: -0.4, s: .12, d: 13}}, {t: 1, x: 1.35, y: 1.3, s: .16, d: 5.7, yaw: 0.3, pitch: 0.3, amp: .88, hz: 1.8, spread: .8, p: {x: 1.6, y: -0.1, s: .12, d: 13}}],
  draw(E, t, S, bird) {
    const K = this.k, T = S.time, calm = this.calm; K.sweep({color: PAPER.indigo, shadow: '0e1c52', at: [0, -2.4], r: 3, glow: .07, back: 4.6, bend: 2.0, stain: .40, edge: .85});
    carpet.draw(this, E, calm ? 1 : .32 * ease(prog(T, .1, 3.4)), T, calm ? 0 : step(T, 2, 5));
    const L = V.norm([-.60, 1.0, .72]);
    this.at.forEach((f, k) => { const q = calm ? 1 : clamp((T - f.t) / LAND); if (q <= 0) return; if (!this.from[k]) this.from[k] = S.beak ? S.beak.slice() : [0, 2, 0]; const e = q * q * (3 - 2 * q), g = 1 - e, B = this.from[k], sa = Math.sin(f.a), ca = Math.cos(f.a), end = [sa * f.r, f.y, f.z - ca * f.r], mid = [lerp(B[0], end[0], ease(Math.min(1, q * 1.15))) + Math.sin(q * 9 + k) * .12 * g, lerp(B[1], end[1], q * q), lerp(B[2], end[2], ease(Math.min(1, q * 1.15)))], h = f.h * lerp(.45, 1, ease(Math.min(1, q * 2.4))), asp = f.F[0] / f.F[1], local = M.chain(M.S(h * asp, h, 1), M.T(.5 - f.F[2], .5, 0)), sw = (k % 2 ? 1 : -1) * g * 2.1, hold = h * .5 * g, put = (y, lift, sx = 0, sz = 0) => M.chain(M.T(mid[0] + sx - Math.sin(f.a - sw) * hold, y, mid[2] + sz + Math.cos(f.a - sw) * hold), M.Y(-f.a + sw), M.X(-Math.PI / 2 + lift), local), tex = E.tex(f.tex), hgt = Math.max(0, mid[1] - f.y);
      E.add({fn: () => E.pass(this.qp, {uM: put(.022 + k * .0004, 0, -L[0] / L[1] * (hgt + .028), -L[2] / L[1] * (hgt + .028)), uTex: tex, uK: .9 / (1 + hgt * 1.1), uSoftL: 2.2 + hgt * 1.7}, K.q, {depth: true, nowrite: true, blend: true})});
      E.add({fn: () => E.pass(this.qp, {uM: put(mid[1], Math.sin(q * 8 + k) * .55 * g), uTex: tex, uK: 0}, K.q, {depth: true, nowrite: true, blend: true})}); });
    const w = calm ? 1 : prog(T, this.over - .15, this.over + 1.25); if (w > 0) K.ropesDraw(this.tm, .016, {grow: w});
    if (!calm && T < this.length + .4) bird();
  }
};
