/* Ten stops: what the sky does, where the camera stands, who gets off the train, what moves. */
import { M, clamp, smooth } from './world.js';
const { sin, cos, PI } = Math;
/* place a moving part at its home spot, with an optional turn and nudge */
const P = (e, n, r, dx = 0, dy = 0, dz = 0, k = 1) => { const o = e.s.objs[n], q = e.s.head.put[n]; if (!o || !q) return; const m = [M.t(q[0] + dx, q[1] + dy, q[2] + dz), M.ry(q[4])]; if (r) m.push(r); m.push(M.s(q[3] * k)); o.m = M.chain(...m); };
const all = e => { for (const n in e.s.head.put || {}) P(e, n); };
const W = (e, n) => { const q = e.s.head.put[n], a = e.s.at; return [q[0] + a[0], q[1] + a[1], q[2] + a[2]]; };
export const STOPS = [
  { key: 'hero', env: 'dawn' },
  { key: 'science', env: 'alpine', setup: all, tick(e, t) {
    P(e, 'dome', M.ry(sin(t * .16) * .55)); P(e, 'dish1', M.chain(M.ry(sin(t * .3) * .4), M.rx(-.35))); P(e, 'dish3', M.chain(M.ry(sin(t * .3 + 1) * .5), M.rx(-.3))); P(e, 'dish4', M.chain(M.ry(sin(t * .3 + 1) * .5), M.rx(-.3)));
    P(e, 'ringA', M.chain(M.ry(t * .22), M.rz(.42))); P(e, 'ringB', M.chain(M.ry(-t * .31), M.rx(1.15), M.rz(.3))); P(e, 'ringC', M.chain(M.rz(t * .4), M.rx(1.57))); P(e, 'core', M.ry(t * .5));
    P(e, 'sat', M.chain(M.rz(.28), M.ry(t * .3)), 0, sin(t * .7) * 1.1); P(e, 'moon', M.ry(t * .12), 0, sin(t * .5 + 2) * .9); P(e, 'blue', M.ry(-t * .35), cos(t * .4) * 1.4, sin(t * .8 + 1) * .8);
  }, light(e, t, r) { const l = r.w.lights[0]; l.p = W(e, 'core'); l.r = 9; l.c = [1.6, 1.15, .5]; } },
  { key: 'maths', env: 'desert', setup: all, tick(e, t) {
    const b = i => sin(t * .9 + i * 1.7) * .8; P(e, 'cube', M.chain(M.ry(t * .5), M.rx(t * .33)), 0, b(0)); P(e, 'pyr', M.ry(-t * .55), 0, b(1)); P(e, 'oct', M.chain(M.ry(t * .7), M.rz(.2)), 0, b(2)); P(e, 'tor', M.chain(M.ry(t * .6), M.rx(.5)), 0, b(3)); P(e, 'pi', M.ry(sin(t * .7) * .7), 0, b(4)); P(e, 'sig', M.ry(sin(t * .6 + 1) * .7), 0, b(5)); P(e, 'inf', M.ry(sin(t * .55 + 2) * .8), 0, b(6)); P(e, 'op0', M.rz(t * .5), 0, b(7)); P(e, 'op1', M.rz(sin(t) * .3), 0, b(8));
  } },
  { key: 'writing', env: 'noon', setup: all, tick(e, t) {
    const tilt = M.rx(.62), q = (t * .16) % 1, a = smooth(.1, .8, q) * PI; P(e, 'book', tilt); const o = e.s.objs.leaf, h = e.s.head.put.leaf; o.on = a > .02 && a < 3.12; o.m = M.chain(M.t(h[0], h[1], h[2]), tilt, M.t(0, 2.1 + sin(a) * .3, 0), M.rz(a), M.s(h[3])); P(e, 'quill', M.chain(M.rz(-.22 + sin(t * .9) * .05), M.rx(sin(t * .7) * .04)));
    for (let i = 0; i < 6; i++) { const u = (t * .07 + i / 6) % 1; P(e, 'ch' + i, M.chain(M.ry(sin(t * .8 + i) * .9), M.rz(sin(t * .6 + i * 2) * .3)), sin(t * .5 + i * 1.3) * 2.4, u * 17 - 9, u * 6, smooth(0, .15, u) * (1 - smooth(.8, 1, u)) + .001); }
    for (let i = 0; i < 5; i++) { const u = (t * .06 + i / 5 + .1) % 1; P(e, 'ak' + i, M.chain(M.ry(sin(t * .7 + i * 2) * .9), M.rz(sin(t * .5 + i) * .25)), cos(t * .45 + i) * 2.4, u * 18 - 14, u * 8, smooth(0, .15, u) * (1 - smooth(.8, 1, u)) + .001); }
    P(e, 'boat', M.chain(M.rz(sin(t * .9) * .04), M.rx(sin(t * .7) * .03)), sin(t * .12) * 5, sin(t * 1.1) * .08); P(e, 'boat2', M.chain(M.rz(sin(t * .8 + 1) * .04)), sin(t * .1 + 2) * 4, sin(t) * .08);
  } },
  { key: 'art', env: 'golden', setup: all, tick(e, t) {
    P(e, 'brushA', M.chain(M.rz(-.5 + sin(t * .8) * .16), M.rx(.25 + cos(t * .8) * .12)), sin(t * .8) * 2, cos(t * 1.6) * .8); P(e, 'brushB', M.chain(M.rz(.42 + sin(t * .7 + 2) * .18), M.rx(-.2)), cos(t * .7) * 2.4, sin(t * 1.4) * .8); P(e, 'palette', M.chain(M.rx(.95), M.rz(sin(t * .6) * .05)), 0, 1.6);
  } },
  { key: 'coding', env: 'cave', setup(e) { all(e); e.v = [3, 7, 1, 5, 0, 6, 2, 4]; e.x = e.v.map((_, i) => i); e.n = 0; }, tick(e, t, d, r, dt) {
    /* the blocks really are sorting themselves: one bubble-sort swap at a time */
    e.n += dt; if (e.n > .75) { e.n = 0; let k = -1; for (let i = 0; i < 7; i++) if (e.v[i] > e.v[i + 1]) { k = i; break; } if (k < 0) { if ((e.rest = (e.rest || 0) + 1) > 4) { e.rest = 0; for (let i = 7; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [e.v[i], e.v[j]] = [e.v[j], e.v[i]]; } } } else [e.v[k], e.v[k + 1]] = [e.v[k + 1], e.v[k]]; }
    e.v.forEach((v, i) => { const x0 = e.x[v]; e.x[v] += (i - x0) * (1 - Math.exp(-7 * dt)); const off = Math.abs(i - e.x[v]), h = .55 + v * .34, o = e.s.objs['v' + v], q = e.s.head.put.v0; o.m = M.chain(M.t(q[0] + e.x[v] * 4 - 0, q[1] + sin(clamp(off) * PI) * 2.4, q[2]), M.s(q[3], q[3] * h, q[3])); });
    const hop = Math.abs(sin(t * 2.2)) * .5, B = M.ry(sin(t * .5) * .25); P(e, 'botB', B, 0, hop); P(e, 'botH', M.chain(M.t(0, 9, 0), M.ry(sin(t * .8) * .4), M.rz(sin(t * 1.1) * .07), M.t(0, -9, 0), B), 0, hop); const arm = (s, a) => M.chain(B, M.t(s * 4.4, 8, 0), M.rz(a), M.t(-s * 4.4, -8, 0)); P(e, 'botAL', arm(1, 2.4 + sin(t * 4) * .3), 0, hop); P(e, 'botAR', arm(-1, -.25 - sin(t * 2.2) * .2), 0, hop); P(e, 'botLL', B, 0, hop * .4); P(e, 'botLR', B, 0, hop * .4);
  }, light(e, t, r) { const L = r.w.lights, a = e.s.at; L[0].p = [a[0] + 50, a[1] + 42, a[2] + 34]; L[0].r = 16; L[0].c = [.5, 1.0, 1.3]; L[1].p = [a[0] + 26, a[1] + 38, a[2] + 44]; L[1].r = 13; L[1].c = [1.1, .55, 1.4]; L[2].p = [a[0] + 76, a[1] + 38, a[2] + 44]; L[2].r = 13; L[2].c = [1.4, .5, .95]; } },
  { key: 'quiz', env: 'mist', setup: all, tick(e, t, d, r) {
    P(e, 'q', M.chain(M.ry(sin(t * .55) * .75), M.rz(sin(t * .8) * .05)), 0, sin(t * 1.1) * .9); const hit = Math.floor(t / 1.1) % 4, k = (t / 1.1) % 1; for (let i = 0; i < 4; i++) { const q = e.s.head.put['bz' + i], sq = i === hit ? 1 - .22 * sin(clamp(k * 2.4) * PI) : 1; e.s.objs['bz' + i].m = M.chain(M.t(q[0], q[1], q[2]), M.s(q[3] * (2 - sq), q[3] * sq, q[3] * (2 - sq))); }
    const a = e.s.at; for (let i = 0; i < 26; i++) { const u = i * 7.31, x = a[0] + 50 + sin(t * .21 + u) * 38, y = a[1] + 38 + sin(t * .5 + u * 2) * 5 + (i % 5) * 1.6, z = a[2] + 44 + cos(t * .17 + u * 1.7) * 28; r.w.addCube(x, y, z, .16 + .08 * sin(t * 5 + u), 1, .95, .45, 1, t + u, u, 1); }
  }, light(e, t, r) { const l = r.w.lights[0]; l.p = W(e, 'q'); l.p[2] += 8; l.r = 9; l.c = [1.2, .85, .3]; } },
  { key: 'ideas', env: 'sunset', setup: all, tick(e, t, d, r, dt) {
    P(e, 'vanes', M.rz(t * .7)); P(e, 'boat', M.chain(M.rz(sin(t * .9) * .05), M.rx(sin(t * .7) * .03)), sin(t * .11) * 6, sin(t * 1.1) * .08, sin(t * .08) * 3);
    /* scrolling lights the engines */
    const f = clamp((d - .10) / .50), up = f * f * 150, q = e.s.head.put.rocket, a = e.s.at, o = e.s.objs.rocket, sh = f > 0 && f < .5 ? .12 : 0; e.up = up; o.on = up < 140; o.m = M.chain(M.t(q[0] + sin(t * 61) * sh, q[1] + up + sin(t * 53) * sh, q[2]), M.ry(f * 1.2), M.s(q[3]));
    const x = a[0] + q[0], y = a[1] + q[1] + up, z = a[2] + q[2]; if (f > .002 && f < .98) for (let i = 0; i < 16; i++) { const k = (i / 16 + t * 3.1) % 1, w = 1 - k; r.w.addCube(x + sin(i * 9 + t * 20) * 1.3 * k, y - k * 11, z + cos(i * 7 + t * 23) * 1.3 * k, 2.7 * w + .3, 1, .55 + .4 * w, .25 + .5 * w * w, 1, t * 5 + i, i, 1); }
    e.pf = (e.pf || 0) + dt * (f > .002 && f < .55 ? 46 : 3.2); while (e.pf > 1) { e.pf--; const an = Math.random() * PI * 2, v = f > .002 ? 9 + Math.random() * 9 : 1.6; r.puff([x + cos(an) * 2, a[1] + q[1] - 1.5 + up * .12 * Math.random(), z + sin(an) * 2], [cos(an) * v, .6 + Math.random() * 2.4, sin(an) * v], { s: f > .002 ? 1.7 : .6, g: 1.4, life: 2.4 + Math.random(), c: Math.random() < .35 ? [1, .80, .74] : [1, .95, .94], d: 1.7 }); }
  }, light(e, t, r) { const L = r.w.lights, a = e.s.at, q = e.s.head.put.rocket, on = e.up > .05 && e.up < 120 ? 1 : 0; L[0].p = [a[0] + q[0], a[1] + q[1] + (e.up || 0) - 3, a[2] + q[2]]; L[0].r = 22; L[0].c = [4.5 * on, 2.3 * on, .9 * on]; const b = t * .9; L[1].p = [a[0] + 17 + cos(b) * 9, a[1] + 66, a[2] + 20 + sin(b) * 9]; L[1].r = 12; L[1].c = [1.5, 1.0, .45]; } },
  { key: 'speaking', env: 'dusk', setup: all, tick(e, t, d, r) {
    const a = e.s.at, h = n => e.s.objs[n], q = e.s.head.put; P(e, 'mic', M.rz(sin(t * 1.3) * .03)); P(e, 'boat', M.chain(M.rz(sin(t * .9) * .04)), sin(t * .1) * 6, sin(t * 1.1) * .08); P(e, 'boat2', M.chain(M.rz(sin(t * .8 + 2) * .04)), sin(t * .09 + 2) * 5, sin(t) * .08);
    h('diya').ms = Array.from({ length: 34 }, (_, i) => { const x = 9 + (i * 37.7 % 86) + sin(t * .13 + i) * 1.6, z = 39 + (i * 13.3 % 20) + cos(t * .11 + i * 2) * 1.2, hid = x > 37 && x < 68 && z < 52; return M.chain(M.t(x, hid ? -999 : 32.95 + sin(t * 1.2 + i) * .06, z), M.ry(i), M.s(q.diya[3])); });
    const L = (n, k, o) => h(n).ms = Array.from({ length: k }, (_, i) => { const u = (t * .022 + i / k + o) % 1; return M.chain(M.t(6 + ((i * 29.3 + o * 50) % 92) + sin(t * .3 + i) * 2.4, 44 + u * 62, 2 + (i * 17.9 % 34) - u * 14), M.rz(sin(t * .9 + i) * .1), M.ry(i + t * .1), M.s(q[n][3] * smooth(0, .12, u) * (1 - smooth(.86, 1, u)) + .001)); }); L('lant', 15, 0); L('lant2', 11, .33);
  }, light(e, t, r) { const L = r.w.lights, a = e.s.at, fl = 1 + sin(t * 9) * .05; [[52.5, 46, 44, 13, 1.5], [18, 36, 50, 8, .8], [84, 36, 48, 8, .8]].forEach(([x, y, z, R, k], i) => { L[i].p = [a[0] + x, a[1] + y, a[2] + z]; L[i].r = R; L[i].c = [1.5 * k * fl, .85 * k * fl, .42 * k * fl]; }); L[3].c = [0, 0, 0]; } },
  { key: 'utsav', env: 'night', setup: all, tick(e, t, d, r, dt) {
    const a = e.s.at, h = n => e.s.objs[n], q = e.s.head.put, w = q.wheel, R = 51 / 16 * w[3], th = t * .16; h('wheel').m = M.chain(M.t(w[0], w[1], w[2]), M.rz(th), M.s(w[3])); P(e, 'carousel', M.ry(t * .55));
    for (let j = 0; j < 3; j++) h('gon' + j).ms = [0, 1, 2, 3].map(i => { const an = th + (i * 3 + j) / 12 * PI * 2; return M.chain(M.t(w[0] + cos(an) * R, w[1] + sin(an) * R, w[2]), M.rz(sin(t * 1.4 + i * 2 + j) * .07), M.s(q['gon' + j][3])); });
    const L = (n, k, o) => h(n).ms = Array.from({ length: k }, (_, i) => { const u = (t * .02 + i / k + o) % 1; return M.chain(M.t(4 + ((i * 31.7 + o * 50) % 112) + sin(t * .3 + i) * 2.4, 40 + u * 70, 4 + (i * 17.9 % 30) - u * 10), M.rz(sin(t * .9 + i) * .1), M.ry(i + t * .1), M.s(q[n][3] * smooth(0, .12, u) * (1 - smooth(.86, 1, u)) + .001)); }); L('lant', 12, 0); L('lant2', 12, .4);
    /* fireworks */
    e.fw = (e.fw || 0) - dt; if (d > -.35 && e.fw < 0) { e.fw = .55 + Math.random() * .8; const c = [[1, .45, .68], [1, .78, .3], [.4, .95, .88], [.72, .56, 1], [1, .92, .8]], k = Math.floor(Math.random() * 5), p = [a[0] + 14 + Math.random() * 96, a[1] + 74 + Math.random() * 26, a[2] - 6 - Math.random() * 20]; r.burst(p, 54, [c[k], c[(k + 1) % 5], [1, 1, 1]], 17, 1); e.fl = 1; e.fc = c[k]; e.fp = p; } e.fl = (e.fl || 0) * Math.exp(-dt * 3);
  }, light(e, t, r) { const L = r.w.lights, a = e.s.at; [[48, 48, 34, 16, 1.2, .9, .5], [92, 50, 40, 15, 1.3, .6, .9], [62, 41, 92, 17, .9, .62, .62]].forEach(([x, y, z, R, i, j, k], n) => { L[n].p = [a[0] + x, a[1] + y, a[2] + z]; L[n].r = R; L[n].c = [i, j, k]; }); if (e.fp) { L[3].p = e.fp; L[3].r = 34; L[3].c = e.fc.map(v => v * 3.2 * e.fl); } } },
];
/* positions are in blocks from the middle of the platform: x along the track, y up, z towards us */
const G = -.3;
export const SHOTS = {
  title: { wide: { lines: ['Your talent is', 'going places.'], px: .60, x: 0, y: 28.5, z: -20 }, tall: { lines: ['Your', 'talent is', 'going', 'places.'], px: .56, x: 0, y: 45, z: -14 } },
  hero: {
    hold: [15, 30],
    cam: [{ u: 0, eye: [1, 13, 74], at: [1, 14.6, 0], fov: 33, w: 1.6, tall: { eye: [0, 16, 76], at: [0, 17.5, 0], sy: .02 } }, { u: .40, eye: [22, 15, 58], at: [14, 6, 0], fov: 34 }],
    cast: { orin: { p: [-17, G, 17], yaw: .24, s: 1.45, mood: 'scout', tall: { p: [-13, G, 17] } }, pip: { p: [-9, G, 18.6], yaw: .1, s: 1.45, mood: 'wave', tall: { p: [-6.5, G, 18.6] } }, moss: { p: [-1, G, 17.2], yaw: 0, s: 1.45, mood: 'inspect', tall: { p: [0, G, 17.2] } }, sol: { p: [7, 6.4, 16], yaw: -.7, s: 1.5, mood: 'fly', tall: { p: [4.5, 7.4, 16] } }, coon: { p: [13, G, 17], yaw: -.12, s: 1.6, mood: 'cheer', tall: { p: [8, G, 17.4] } }, cub: { p: [20.5, G, 17.6], yaw: -.25, s: 1.6, mood: 'sit', tall: { p: [14, G, 17.6] } } },
  },
  science: { cam: [{ u: -.06, eye: [-26, 17, 58], at: [4, 11, -14], fov: 35, sx: .30 }, { u: .40, eye: [6, 20, 60], at: [6, 12, -16], fov: 35, sx: .28 }], cast: { orin: { p: [16, G, 12], yaw: -.3, s: 1.3, mood: 'scout' }, moss: { p: [6, G, 11], yaw: .1, s: 1.25, mood: 'think' } } },
  maths: { cam: [{ u: -.06, eye: [-20, 30, 52], at: [0, 2, -22], fov: 36, sx: -.28 }, { u: .40, eye: [10, 34, 50], at: [0, 1, -24], fov: 36, sx: -.26 }], cast: { moss: { p: [-14, G, 13], yaw: .3, s: 1.3, mood: 'think' }, cub: { p: [0, G, 13], yaw: 0, s: 1.3, mood: 'cheer' } } },
  writing: { cam: [{ u: -.06, eye: [-22, 16, 56], at: [3, 9, -20], fov: 35, sx: .30 }, { u: .40, eye: [8, 20, 58], at: [3, 9, -22], fov: 35, sx: .28 }], cast: { coon: { p: [10, G, 12], yaw: -.2, s: 1.4, mood: 'read' }, orin: { p: [22, G, 11], yaw: -.35, s: 1.25, mood: 'read' } } },
  art: { cam: [{ u: -.06, eye: [-24, 24, 54], at: [0, 6, -22], fov: 36, sx: -.28 }, { u: .40, eye: [6, 28, 56], at: [0, 5, -24], fov: 36, sx: -.26 }], cast: { pip: { p: [-14, G, 13], yaw: .3, s: 1.3, mood: 'point' }, cub: { p: [0, G, 13], yaw: 0, s: 1.3, mood: 'cheer' } } },
  coding: { cam: [{ u: -.06, eye: [-14, 12, 56], at: [2, 11, -18], fov: 36, sx: .28 }, { u: .40, eye: [10, 14, 54], at: [1, 11, -18], fov: 36, sx: .27 }], cast: { pip: { p: [12, G, 12], yaw: -.2, s: 1.3, mood: 'wave' }, coon: { p: [0, G, 12], yaw: 0, s: 1.4, mood: 'point' } } },
  quiz: { cam: [{ u: -.06, eye: [-24, 18, 58], at: [0, 14, -20], fov: 37, sx: -.28 }, { u: .40, eye: [8, 22, 60], at: [0, 14, -20], fov: 37, sx: -.27 }], cast: { moss: { p: [-13, G, 12.4], yaw: .2, s: 1.35, mood: 'think' }, coon: { p: [6, G, 13], yaw: -.1, s: 1.4, mood: 'cheer' }, pip: { p: [14, G, 12], yaw: -.25, s: 1.3, mood: 'point' } } },
  ideas: { cam: [{ u: -.06, eye: [-26, 14, 60], at: [6, 15, -18], fov: 38, sx: .28 }, { u: .20, eye: [-10, 15, 60], at: [8, 19, -18], fov: 39, sx: .28 }, { u: .44, eye: [6, 18, 60], at: [8, 34, -22], fov: 42, sx: .24 }], cast: { pip: { p: [16, G, 12], yaw: -.35, s: 1.35, mood: 'cheer' }, cub: { p: [6, G, 13], yaw: -.1, s: 1.4, mood: 'cheer' } } },
  speaking: { cam: [{ u: -.06, eye: [-22, 13, 56], at: [0, 9, -24], fov: 36, sx: -.27 }, { u: .40, eye: [12, 16, 56], at: [0, 9, -24], fov: 36, sx: -.26 }], cast: { orin: { p: [-5, 2.7, -20.5], yaw: .1, s: 1.35, mood: 'point' }, coon: { p: [-15, G, 13], yaw: 2.9, s: 1.4, mood: 'cheer' }, cub: { p: [-7, G, 14], yaw: 3.3, s: 1.35, mood: 'sit' }, moss: { p: [2, G, 13], yaw: 3.1, s: 1.3, mood: 'cheer' } } },
  utsav: { hold: [8, 16], cam: [{ u: -.06, eye: [-18, 14, 64], at: [4, 16, -24], fov: 42, sx: .12 }, { u: .45, eye: [6, 18, 78], at: [4, 19, -24], fov: 42, sx: .12 }], cast: { orin: { p: [-20, G, 12], yaw: .2, s: 1.4, mood: 'wave' }, pip: { p: [-11, G, 13], yaw: .1, s: 1.4, mood: 'cheer' }, moss: { p: [-2, G, 13], yaw: 0, s: 1.4, mood: 'cheer' }, sol: { p: [5, 6, 12], yaw: -.5, s: 1.4, mood: 'fly' }, coon: { p: [11, G, 13], yaw: -.1, s: 1.5, mood: 'cheer' }, cub: { p: [20, G, 12.6], yaw: -.2, s: 1.5, mood: 'cheer' } } },
};
