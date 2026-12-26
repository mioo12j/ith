/* World 1. A unicorn in a round fence, as the weavers of the southern Netherlands showed it about 1500. The fence falls open like a flower,
   he leaps out, and stands face to face with the one-horned animal of an Indus seal, 4,000 years old. */
import {V, M, clamp, lerp, ease, step, prog, out, back} from '../gl.js'; import {Kit, PAPER, OCHRE} from '../kit.js';
const TAU = Math.PI * 2, R = 1.14, N = 14, DA = TAU / N, FH = .40, AU = 1500 / 973, rnd = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
/* the meadow: angle round the fence, distance, height, which plant (daisy corn mary pink viol narc peo frit) */
const MEAD = []; for (let i = 0; i < 46; i++) { const ring = i < 9 ? 0 : i < 26 ? 1 : 2, n = [9, 17, 20][ring], j = i - [0, 9, 26][ring], a = (j + .5 * ring + (rnd(i) - .5) * .5) / n * TAU; const r = ring === 0 ? .62 + rnd(i, 2) * .28 : ring === 1 ? 1.34 + rnd(i, 2) * .18 : 1.72 + rnd(i, 2) * .42; const c = [4, 0, 2, 1, 6, 3, 5, 0, 7, 4, 3, 1][(i * 5 + ring) % 12]; MEAD.push({a, r, c, h: (ring ? .40 : .24) * (.82 + rnd(i, 3) * .42) * (c === 4 ? .72 : c === 7 ? 1.22 : 1), i, d: ring * .05 + rnd(i, 4) * .05, f: rnd(i, 5) > .5}); }

export default {
  need: [...Kit.need, 'unicorn', 'meadow', 'seal'], turn: 1, turnColor: [.95, .92, .84], turnInk: [.12, .09, .07],
  build(E) { const K = this.k = new Kit(E), h = FH;
    this.panel = E.grid((u, v) => { const a = (u - .5) * DA; return [Math.sin(a) * R, v * h, Math.cos(a) * R - R]; }, 8, 2);
    this.tile = E.box(1, 1, .11, [[0, 0, 1, 1], ...Array(5).fill([.002, .002, .004, .004])]);
    /* a piece of the fence: three rails, three pointed posts, wood drawn with the burin */
    const P = [.165, .5, .835], RL = [.30, .56, .82], post = (x, c, w, H, g = 0) => { const pw = w * .042 + g; x.beginPath(); x.moveTo(c * w - pw, H * .995); x.lineTo(c * w - pw, H * .15); x.lineTo(c * w, H * .055 - g); x.lineTo(c * w + pw, H * .15); x.lineTo(c * w + pw, H * .995); x.closePath(); };
    this.wood = K.sketch('fence', E.small ? 420 : 760, E.small ? 330 : 596, (x, w, H) => { for (const r of RL) { x.fillRect(-20, H * r - H * .030, w + 40, H * .060); x.strokeRect(-20, H * r - H * .030, w + 40, H * .060); } for (const c of P) { post(x, c, w, H); x.fill(); x.stroke(); } },
      (x, w, H) => { const s = w / 760, ln = (a, b, c, d, k = 1.6) => { x.lineWidth = k * s; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2 + (rnd(a + b) - .5) * 4 * s, (b + d) / 2 + (rnd(a * 3 + d) - .5) * 4 * s, c, d); x.stroke(); };
        for (const r of RL) { const y = H * r, q = H * .030; ln(0, y - q, w, y - q, 3); ln(0, y + q, w, y + q, 3.6); for (let i = 0; i < 7; i++) { const a = rnd(i + r * 9) * w * .8, l = w * (.10 + rnd(i, 2) * .25); ln(a, y - q + (i + 1) / 8 * q * 2, a + l, y - q + (i + 1) / 8 * q * 2, 1.5); } for (let i = 0; i < w / (5 * s); i++) ln(i * 5 * s, y + q * .98, i * 5 * s + 5 * s, y + q * (.15 + rnd(i, 7) * .4), 1.3); }
        for (const c of P) { x.fillStyle = '#fff'; post(x, c, w, H, 1); x.fill(); const pw = w * .042; for (let i = 0; i < 6; i++) { const X = c * w - pw + (i + .7) / 6.4 * pw * 2, a = H * (.17 + rnd(i + c * 7) * .2); ln(X, a, X + (rnd(i) - .5) * 6 * s, a + H * (.2 + rnd(i, 3) * .5), 1.5); } for (let i = 0; i < H * .8 / (6 * s); i++) { const y = H * .17 + i * 6 * s; ln(c * w + pw, y, c * w + pw * (.45 - rnd(i, 9) * .35), y + 6 * s, 1.4); } x.strokeStyle = '#1b1714'; x.lineWidth = 3.4 * s; post(x, c, w, H); x.stroke(); } }, E.small ? 4 : 7); },
  lay(S) { return S.port ? {c: [0, 0, -.35], u1: [.10, 0, .75], s1: [-.02, 1.16, .30], sh: 1.02} : {c: [.05, 0, -.35], u1: [.60, 0, .72], s1: [-.765, .0, .94], sh: .95}; },
  camera(t, S) { const p = S.port, a = step(t, 0, .46), b = step(t, .48, .76), c = step(t, .90, 1.05), L = this.lay(S), eye = p ? [lerp(-.5, .6, a) * (1 - b), lerp(3.4, lerp(2.5, 1.7, b), a), lerp(9.6, lerp(8.7, 8.8, b), a)] : [lerp(lerp(-1.1, .9, a), .15, b), lerp(lerp(2.3, 1.55, a), 1.0, b), lerp(lerp(5.7, 5.0, a), 5.45, b)], at = p ? [0, lerp(.30, 1.02, b), 0] : [lerp(.04, -.06, b), lerp(.36, .60, b), lerp(-.1, .6, b)];
    return {eye: [eye[0] + S.px * .22, eye[1] + S.py * .10, eye[2] - c * .6], at, fov: .5, near: .1, far: 40, shift: p ? [0, lerp(.26, .20, b)] : [.325, -.02], shadow: {c: [L.c[0], .4, .15], r: p ? 2.2 : 2.5}}; },
  light(t, S) { return {dir: V.norm([-.55 + S.px * .15, 1.05, .80]), col: [.66, .64, .60], sky: [.42, .42, .43], ground: [.34, .32, .29], soft: 6}; },
  uni(t, S) { const L = this.lay(S), up = back(prog(t, .035, .16)), w = S.time, j = prog(t, .50, .685), e = ease(j), fl = Math.sin(Math.PI * e), p = V.add(V.lerp(L.c, L.u1, e), [0, fl * .62, 0]), br = .012 * Math.sin(w * 1.3) * (1 - fl);
    return {m: M.chain(M.T(...p), M.Y(.12 * Math.sin(e * 3.1)), M.X(-Math.PI / 2 * (1 - Math.min(1, up)) + Math.max(0, up - 1) * .5), M.T(AU * .40, 0, 0), M.Z(br + .20 * Math.sin(Math.PI * 2 * e) * -1), M.T(-AU * .40, 0, 0), M.S(AU, 1, 1)), on: prog(t, .02, .05)}; },
  seal(t, S) { const L = this.lay(S), e = back(prog(t, .56, .74)), h = L.sh; return M.chain(M.T(L.s1[0], L.s1[1] + h / 2, L.s1[2]), M.T(0, (1 - Math.min(1, e)) * -1.5, 0), M.Y(lerp(-2.6, S.port ? .06 : .20, e) + S.px * .06), M.X(-.03), M.S(h)); },
  anchor(n, S, t) { const L = this.lay(S); if (n === 'post') { const a = S.port ? 1.0 : 1.18; return [L.c[0] + Math.sin(a) * R, FH * .95, L.c[2] + Math.cos(a) * R]; } if (n === 'horn') return M.pt(this.uni(t, S).m, [-.372, .905, .012]).slice(0, 3); if (n === 'uni') return M.pt(this.uni(t, S).m, [-.02, .60, .02]).slice(0, 3); if (n === 'fence') { const a = -.45; return [L.c[0] + Math.sin(a) * R, FH * .55, L.c[2] + Math.cos(a) * R]; } if (n === 'seal') return M.pt(this.seal(t, S), [-.20, -.12, .06]).slice(0, 3); if (n === 'sign') return M.pt(this.seal(t, S), [-.02, .24, .06]).slice(0, 3); const f = MEAD[+n.slice(1)] || MEAD[9]; return [L.c[0] + Math.sin(f.a) * f.r, f.h * .8, L.c[2] + Math.cos(f.a) * f.r]; },
  fly: [{t: .05, x: .75, y: .55, s: .40, d: 3.2, yaw: .5, pitch: .3, amp: .9, hz: 1.7, spread: .8, p: {x: .4, y: .62, s: .2}}, {t: .20, at: 'post', size: .30, sit: 1, p: {size: .34}}, {t: .47, at: 'post', size: .30, sit: 1, p: {size: .34}}, {t: .575, x: .86, y: .74, s: .22, d: 5, yaw: -.2, pitch: .4, amp: 1, hz: 2, spread: .8, p: {x: .6, y: .84, s: .13}}, {t: .66, x: .50, y: .80, s: .20, d: 5, yaw: -3.05, pitch: .3, amp: .8, hz: 1.6, spread: .8, p: {x: .1, y: .86, s: .12}}, {t: .76, at: 'horn', size: .32, sit: 1, p: {size: .36}}, {t: .93, at: 'horn', size: .32, sit: 1, p: {size: .36}}, {t: 1.02, x: .1, y: .45, s: .36, d: 2.4, yaw: .3, pitch: .3, amp: .9, hz: 1.8, p: {x: .1, y: .6, s: .2}}],
  draw(E, t, S, bird) {
    const K = this.k, L = this.lay(S), T = S.time, C = L.c, fall = t => 0;
    K.sweep({color: PAPER.leaf, at: [C[0], -2.4], r: 2.6, shadow: '0c3b22', glow: .22, back: 3.4, bend: 1.5, stain: .34});
    /* one quiet circle on the wall behind him */
    const d = out(prog(t, 0, .14)), hi = step(t, .48, .78); K.sheet({mesh: K.disc(5), m: M.chain(M.T(C[0] + (S.port ? .1 : .34) , lerp(-1.1, S.port ? lerp(1.0, 1.52, hi) : lerp(.62, 1.12, hi), d), -1.66), M.Z(.4 + t * .5), M.S(S.port ? .92 : lerp(.84, 1.0, hi))), paper: 'f7c551', gr: K.gr(1.6), cast: false});
    /* the fence rises piece by piece; later it falls open like petals */
    for (let i = 0; i < N; i++) { const a = i * DA, near = Math.cos(a) * .5 + .5, r0 = .012 + (1 - near) * .06, up = back(prog(t, r0, r0 + .075)), dn = prog(t, .455 + (1 - near) * .035 + rnd(i) * .012, .545 + (1 - near) * .035), f = Math.min(1, up) * Math.PI / 2 - ease(dn) * Math.PI / 2 * .985 - Math.max(0, up - 1) * .3 + Math.sin(Math.PI * clamp(dn * 1.0)) * .02;
      if (up <= .01) continue; K.sheet({mesh: this.panel, m: M.chain(M.T(C[0], .004 + i * .0006, C[2]), M.Y(a), M.T(0, 0, R), M.X(Math.PI / 2 - f)), tex: this.wood, gr: K.gr(.5, i * .13), rim: .8}); }
    /* the meadow springs up around him */
    const tex = E.tex('meadow'); for (const f of MEAD) { const x = C[0] + Math.sin(f.a) * f.r, z = C[2] + Math.cos(f.a) * f.r; if (!S.port && x < -1.22) continue; if (S.small && f.i % 4 === 3) continue; const g = prog(t, .07 + f.d + f.r * .035, .17 + f.d + f.r * .035), e = back(g), bow = !S.port && t > .5 && x < .1 && z > -.1 ? step(t, .52, .64) : 0; if (g <= 0) continue; const w = T * (.8 + rnd(f.i, 8) * .5) + f.i * 1.3;
      K.cut({p: [x, 0, z], ry: (rnd(f.i, 6) - .5) * .7, rx: -1.35 * bow, h: f.h * lerp(.2, 1, e), asp: .7314, tex, uv: [(f.c % 4) / 4, Math.floor(f.c / 4) / 2, .25, .5], sway: .018 * Math.sin(w), curl: -.04, ph: w, flip: f.f, grow: clamp(g * 1.7), gx: f.i * .13, gy: f.i * .29, rim: .7}); }
    /* he himself */
    const u = this.uni(t, S); K.cut({m: u.m, h: 1, asp: AU, tex: E.tex('unicorn'), head: [.45, .52, .62], dome: .10, op: u.on, sway: .006 * Math.sin(T * 1.1), ph: T});
    /* the seal */
    if (t > .55) K.sheet({mesh: this.tile, m: this.seal(t, S), tex: E.tex('seal'), paper: 'd98a5c', gr: K.gr(.9, .3, .1), rim: 0});
    bird();
  }
};
