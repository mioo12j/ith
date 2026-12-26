/* thread.js: the red thread on the reading pages. One canvas the size of the screen; only the part you can see is drawn.
   The line is a list of points in page coordinates. How far it has got is a height on the page, but loops take their time too. */
const TAU = Math.PI * 2;
/* one stretch of twisted cord, on any 2d context. P: [x, y, length so far] */
export const rope = (x, P, w = 4.4, shade = true) => {
  if (P.length < 2) return; const go = () => { x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); }; x.lineCap = x.lineJoin = 'round';
  if (shade) { x.save(); x.translate(3, 5); x.globalAlpha = .16; x.strokeStyle = '#3c230c'; x.lineWidth = w + 2.5; go(); x.stroke(); x.lineWidth = w; go(); x.stroke(); x.restore(); }
  x.strokeStyle = '#7a0f1d'; x.lineWidth = w; go(); x.stroke(); x.strokeStyle = '#c92434'; x.lineWidth = w * .66; go(); x.stroke();
  x.strokeStyle = 'rgba(236,150,132,.85)'; x.lineWidth = w * .216; x.beginPath(); const g = w * 1.45;
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = b[2] - a[2]; if (l < .01) continue; const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, h = w * .36, k = w * .43; for (let s = Math.ceil(a[2] / g) * g; s < b[2]; s += g) { const t = s - a[2], X = a[0] + ux * t, Y = a[1] + uy * t; x.moveTo(X - ux * k - uy * h, Y - uy * k + ux * h); x.lineTo(X + ux * k + uy * h, Y + uy * k - ux * h); } }
  x.stroke();
};
export const measured = (P, L = 0) => P.map((p, i) => { if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return [p[0], p[1], L]; });
/* a lazy line through the given points. A point with a third number is a loop of that radius (minus: the other way round) */
export const flow = (Q, n = 18) => { const P = [], C = Q.map(q => [q[0], q[1]]), at = i => C[Math.max(0, Math.min(C.length - 1, i))];
  for (let i = 0; i < C.length - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], r = Q[i][2];
    if (r) { const tx = c[0] - a[0], ty = c[1] - a[1], l = Math.hypot(tx, ty) || 1, ux = tx / l, uy = ty / l, R = Math.abs(r), s = Math.sign(r); for (let j = 0; j < 26; j++) { const q = j / 26 * TAU; P.push([b[0] + ux * Math.sin(q) * R * 1.15 + ux * j / 26 * 14 + uy * s * (1 - Math.cos(q)) * R, b[1] + uy * Math.sin(q) * R * 1.15 + uy * j / 26 * 14 - ux * s * (1 - Math.cos(q)) * R]); } b[0] += ux * 14; b[1] += uy * 14; }
    for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t, f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3); P.push([f(0), f(1)]); } }
  P.push(at(C.length - 1).slice()); return P; };
/* the turns of the thread in front of a stem, on a small canvas of their own. r: half the width of the stem, in pixels */
export const tie = (c, r, w = 4.4) => { const d = Math.min(devicePixelRatio || 1, 2), W = Math.ceil(r * 2 + 26), H = 40; c.width = W * d; c.height = H * d; c.style.width = W + 'px'; c.style.height = H + 'px'; const x = c.getContext('2d'); x.scale(d, d); const cx = W / 2; for (let q = 0; q < 3; q++) { const P = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; P.push([cx - Math.cos(a) * (r + 2), 9 + q * w * 1.35 + Math.sin(a) * (3 + r * .12) + i * .28]); } rope(x, measured(P), w, q === 2); } return c; };
export class Thread {
  constructor(z = 3, w = 4.4) { const c = this.c = document.createElement('canvas'); c.className = 'thread'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = `position:fixed;inset:0;width:100%;height:100vh;height:100lvh;pointer-events:none;z-index:${z}`; document.body.append(c); this.x = c.getContext('2d'); this.w = w; this.P = []; this.time = 0; this.size(); addEventListener('resize', () => this.size()); }
  size() { const d = this.d = Math.min(devicePixelRatio || 1, 2); this.vh = this.c.clientHeight || innerHeight; const W = Math.round(innerWidth * d), H = Math.round(this.vh * d); if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; } this.old = ''; }
  /* points → each with its length so far, so the twist does not swim, and the height at which it is reached */
  set(P) { let L = 0, k = -1e9; this.P = P.map((p, i) => { const l = i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0; L += l; k = Math.max(k + l * .3, p[1]); return [p[0], p[1], L, k]; }); this.old = ''; }
  get finish() { return this.P[this.P.length - 1]; }
  /* the loose end at height y (page coordinates), or nothing if it has not started */
  tip(y) { const P = this.P; if (!P.length || y < P[0][3]) return null; let a = 0, b = P.length - 1; if (y >= P[b][3]) return P[b]; while (b - a > 1) { const m = a + b >> 1; P[m][3] <= y ? a = m : b = m; } const p = P[a], q = P[b], t = (y - p[3]) / Math.max(.001, q[3] - p[3]); this.i = a; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; }
  /* y: how far down the page it has got. beak: [x, y] on the screen; from there it hangs to the loose end */
  draw(y, beak) {
    const top = scrollY, key = `${top.toFixed(1)}|${y.toFixed(1)}|${beak ? beak.map(v => v.toFixed(1)) : ''}`; if (key === this.old) return; this.old = key; const x = this.x, d = this.d, P = this.P;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.c.width, this.c.height); x.setTransform(d, 0, 0, d, 0, -top * d); const e = this.tip(y);
    if (e) { const n = y >= P[P.length - 1][3] ? P.length : this.i + 1, lo = top - 60, hi = top + this.vh + 60; let run = []; for (let i = 0; i < n; i++) { const p = P[i], on = (p[1] > lo && p[1] < hi) || (i + 1 < n && P[i + 1][1] > lo && P[i + 1][1] < hi) || (i && P[i - 1][1] > lo && P[i - 1][1] < hi); if (on) run.push(p); else if (run.length) { rope(x, run, this.w); run = []; } } if (run.length) { if (n < P.length) run.push(e); rope(x, run, this.w); } }
    if (beak) { const b = [beak[0], beak[1] + top], Q = []; if (e) { const l = Math.hypot(b[0] - e[0], b[1] - e[1]), sag = Math.min(110, 10 + l * .2); for (let i = 0; i <= 26; i++) { const t = i / 26; Q.push([e[0] + (b[0] - e[0]) * t, e[1] + (b[1] - e[1]) * t + 4 * sag * t * (1 - t) * (1 - t * .5)]); } rope(x, measured(Q, e[2]), this.w); }
      else { for (let i = 0; i <= 22; i++) { const t = i / 22; Q.push([b[0] + Math.sin(t * 5.2 + this.time * 1.6) * 15 * t, b[1] + t * 92 - Math.sin(t * 3.1) * 6]); } rope(x, measured(Q), this.w); } }
  }
}
