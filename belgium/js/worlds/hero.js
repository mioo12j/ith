/* World 0. A vase of flowers engraved in Antwerp about 1590, before a paper sun. The blue bird lands on the title; two old pigments come back. */
import {V, M, clamp, lerp, ease, step, prog, out, back} from '../gl.js'; import {Kit, OCHRE, PAPER} from '../kit.js';
const FOV = .5, Z = 1 / Math.tan(FOV / 2), PH = 1795, PW = 1269, AR = .7066, TOP = 48;
/* cell on the sheet · angle from upright, length, depth, moment · head x y r · the same on a phone: angle, length */
const F = [
  ['crown', 4, 1, 1.66, -.34, .10, .46, .55, .4, 0, 1.42], ['ca2', 5, -37, 1.52, -.22, .22, .53, .64, .25, -36, 1.32], ['palash', 2, 39, 1.42, -.24, .30, .42, .66, .42, 37, 1.24], ['dahl', 0, -72, 1.36, -.12, .42, .46, .60, .31, -68, 1.16],
  ['bomb', 3, 72, 1.34, -.16, .50, .5, .6, .45, 70, 1.12], ['mari1', 6, 106, 1.14, .06, .62, .46, .82, .32, 104, .94], ['peon', 1, -107, 1.14, .06, .70, .52, .57, .31, -103, .96], ['tulip', 7, -140, .98, .14, .80, .5, .62, .4, -138, .84]];

export default {
  own: .2,
  need: [...Kit.need, 'vase', ['vase-z', {same: true, nomip: true}], 'flowers'], turn: 8, turnColor: [.94, .85, .66], turnInk: [.12, .09, .07],
  build(E, S) { this.k = new Kit(E); this.title = this.k.type('title', ['Two', 'countries,', 'one history']); this.t0 = null; },
  lay(S) { const asp = S.asp; if (S.port) { const k = clamp(asp * 1.32, .56, .92), s = 2.05 / PH * k, ts = Math.min((asp * 2 - .13) / 3.62, .30) * .845; const f = .1366 + 2.417 * Math.min(.2541 * asp - .01652, .138) + (S.w < 520 ? 152 : 170) / S.h, dy = 1 - 2 * f; return {k, dy, vx: 0, vy: dy - (PH - TOP - 60) * s, ts, tx: -asp + .062, ty: .79 - ts * .78, lead: .88}; }
    const low = S.h < 560, ts = (low ? .28 : clamp(Math.min(asp * .235, asp * .370 - .2065), .24, .50)) * .845; const k = .96 * clamp(asp / 1.38, .64, 1); return {k, vx: Math.min(asp * lerp(.53, .47, clamp((asp - 1) * 3)), .86), vy: -1.17, ts, tx: -asp + .05, ty: (low ? .725 : .81) - ts * .70, lead: .88}; },
  px(L, x, y, z = 0) { const s = 2.05 / PH * L.k; return [L.vx + (x - PW / 2) * s, L.vy + (PH - TOP - y) * s, z]; },
  /* while the text is on the left, the vase stands right of the middle */
  camera(t, S) { const L = this.lay(S), go = step(t, .06, .30), p = S.port, near = step(t, .74, 1.02), r = this.px(L, 735, 650, .2), q = p ? 1 : L.k / .96, w = Math.max(S.asp, 1.8) * q, u = step(t, .38, .48), a = lerp(.536, .60, u), room = lerp(215, 277, u) + (S.w < 380 ? 25 : 0), far = Math.max(1.12, 1.953 * L.k / (a + 1 - 2 * room / S.h)); const x = lerp(0, L.vx - (p ? 0 : w * .30), go), y = lerp(0, p ? L.dy - a * far : L.vy + 1.01 * q, go), z = Z * lerp(1, p ? far : 1.06 * w / S.asp, go); return {eye: [lerp(x, r[0], near) + S.px * .13, lerp(y, r[1], near) + S.py * .08, lerp(z, p ? 1.7 : 1.45, near)], at: [lerp(x, r[0], near) + S.px * .02, lerp(y, r[1], near), 0], fov: FOV, near: .05, far: 14, shadow: {c: [lerp(L.vx * .75, L.vx, go), -.08, -.2], r: 1.8}}; },
  light(t, S) { return {dir: V.norm([-.55 + S.px * .2, .75 + S.py * .15, 1.0]), col: [.66, .64, .60], sky: [.42, .42, .43], ground: [.33, .31, .29], soft: 7}; },
  intro(S) { if (this.t0 === null) this.t0 = S.time; return S.time - this.t0; },
  perch(L) { const g = this.title.g.find(g => g.li === 1 && g.ch === 'i'); return [L.tx + g.x * L.ts, L.ty - L.ts * L.lead + L.ts * .635, -.30]; },
  anchor(n, S, t) { const L = this.lay(S); if (n === 'perch') return this.perch(L); if (n === 'rose') return this.px(L, 735, 640, .3); if (n === 'vase') return this.px(L, 800, 1330, .25); const f = F.find(f => f[0] === n); return f ? this.head(L, f, S) : [0, 0, 0]; },
  head(L, f, S) { const a = f[S.port ? 9 : 2] * Math.PI / 180, b = this.px(L, 645, 1125, f[4]), h = f[S.port ? 10 : 3] * L.k, y = f[7] * h, x = (f[6] - .5) * h * .667; return [b[0] + Math.cos(a) * x - Math.sin(a) * y, b[1] + Math.sin(a) * x + Math.cos(a) * y, f[4] + .08]; },
  /* he comes in from the right, over the flowers, and settles on the dot of the second i */
  enter(o, S, t) { const T = this.intro(S); if (T > 4.4 || t > .06) return; const k = prog(T, 1.5, 3.9), e = 1 - Math.pow(1 - k, 2.4), u = 1 - e; o.x += u * 1.7; o.y += u * 1.15 - Math.sin(Math.PI * e) * .10; o.s *= 1 + u * .9; o.yaw = Math.PI * step(u, .02, .10); o.roll += -.25 * Math.sin(Math.PI * e); const sit = step(k, .90, 1); Object.assign(o.pose, {sit, fly: 1 - step(k, .84, .97), open: Math.max(.02, 1 - step(k, .92, 1)), phase: S.time * 11, amp: (1 - sit) * (.6 + .4 * u), spread: .8}); o.op = k > .001 ? 1 : 0; },
  fly: [{t: -.2, at: 'perch', size: .34, sit: 1, p: {size: .22}}, {t: .055, at: 'perch', size: .34, sit: 1, p: {size: .22}}, {t: .17, x: -.40, y: .30, s: .46, d: 2.6, yaw: .55, pitch: .35, roll: .05, amp: 1, hz: 2.0, spread: .8, p: {x: -.1, y: .50, s: .25}}, {t: .36, x: -.42, y: .62, s: .31, d: 2.7, yaw: .4, pitch: .3, amp: .8, hz: 1.4, p: {x: .1, y: .70, s: .2}}, {t: .52, x: -.47, y: .67, s: .30, d: 2.5, yaw: .8, pitch: .5, roll: -.1, amp: .5, hz: .9, spread: .9, p: {x: -.1, y: .70, s: .2}}, {t: .72, x: -.32, y: .62, s: .35, d: 2.4, yaw: .3, pitch: .5, amp: .9, hz: 1.7, p: {x: .1, y: .62, s: .24}}, {t: .95, x: .40, y: .46, s: .38, d: 2.4, yaw: .2, pitch: .25, amp: .7, hz: 1.3, p: {x: .2, y: .60, s: .2}}],
  draw(E, t, S, bird) {
    const K = this.k, L = this.lay(S), T = this.intro(S), k = L.k, P = S.port, seen = step(t, .02, .10), drawn = Math.max(prog(T, .15, 2.3), seen), col = Math.max(ease(prog(T, 3.5, 6.0)), step(t, .03, .14)), burst = ease(prog(t, .72, 1.0));
    const s = 2.05 * k, sh = Math.max(ease(prog(T, .9, 2.4)), seen);
    K.ground({color: PAPER.buff, at: [L.vx, .1], sh, ghost: {tex: E.tex('vase'), x: P ? -.05 : -S.asp * .52, y: P ? .02 : -1.02, s: P ? 1.25 : 2.05, k: .07 * (1 - step(t, .04, .16)) + .03}});
    /* a paper sun rises behind the vase */
    const up = Math.max(out(prog(T, .3, 2.2)), seen), q = P ? 1 : k / .96, sun = [L.vx + (P ? .02 : .04), lerp(-1.0, P ? -.52 : 1.27 * q - 1.17, up), -.42], R = (P ? .40 : .70 * q) * lerp(1, 1.12, step(t, .1, .5));
    K.sheet({mesh: K.disc(3), m: M.chain(M.T(...sun), M.Z(.2 + t * .8), M.S(R, R, 1)), paper: PAPER.white, tint: [OCHRE, 1], gr: K.gr(R * 1.6)});
    /* the title: letters stand behind the flowers, then the wind of his wings takes them */
    K.write(this.title, {x: L.tx, y: L.ty, size: L.ts, lead: L.lead, color: '1d2f73', z: -.34, at: g => { const i = this.S.opt.titled ? 1 : prog(T, .25 + g.i * .05, .95 + g.i * .05), e = back(clamp(i)), a = ease(prog(t, .065 + g.i * .004, .18 + g.i * .006)), q = g.i * 1.7, n = 1 - Math.max(e, seen); return {op: Math.max(clamp(i * 2.5), seen) * (1 - prog(a, .55, 1)), m: M.chain(M.T(-a * (.7 + .3 * Math.sin(q)), a * (.25 + .5 * Math.cos(q * 1.3)) - n * .10, a * .8), M.Z(a * 1.4 * Math.sin(q) + n * .3 * Math.sin(q)), M.Y(a * 1.8))}; }});
    /* flowers of two countries, opening behind and around the vase */
    const tex = E.tex('flowers'), foot = this.px(L, 645, 1125);
    F.forEach((f, i) => { const c = f[1], an = f[P ? 9 : 2], len = f[P ? 10 : 3], z = f[4], at = f[5], g = step(t, .07 + at * .26, .20 + at * .30); if (g <= 0) return; const e = back(Math.min(1, g * 1.15)), w = S.time * (.7 + .1 * (i % 4)) + i * 1.9, a = (an + 1.6 * Math.sin(w * .8)) * Math.PI / 180, q = [foot[0] - Math.sin(a) * burst * (1.0 + (i % 3) * .3), foot[1] + Math.cos(a) * burst * (.8 + (i % 3) * .2), z + burst * (.5 + (i % 4) * .22)];
      K.cut({p: q, rot: a + burst * (i % 2 ? .5 : -.5), h: len * k * lerp(.35, 1, e), asp: .667, tex, uv: [(c % 4) / 4, Math.floor(c / 4) / 2, .25, .5], head: [f[6], f[7], f[8]], open: clamp(prog(g, .25, 1)), dome: .10, sway: .012 * Math.sin(w), curl: .05, ph: w, grow: clamp(g * 1.6), wash: step(g, .55, 1), gx: i * .17, gy: i * .31}); });
    /* the engraving itself */
    K.relief({m: M.chain(M.T(L.vx, L.vy - TOP / PH * s, 0), M.S(s)), asp: AR, tex: E.tex('vase'), z: E.tex('vase-z'), amp: .17 * Math.max(step(T, 1.2, 4), seen) + .10 * step(t, .1, .4), time: S.time, sway: 1, flood: [.375, .055, col < 1 ? col : 2], drawn, size: s * .7});
    bird();
  }
};
