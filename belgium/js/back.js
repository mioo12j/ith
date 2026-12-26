/* back.js: the credits. Everything we cut out hangs on a washing line. While you read the ledger, each piece lets go of its peg, sails down and
   drops into its own hole; when an entry is complete, the stamp comes down. Click a sheet and it comes closer.
   Without scripts, or with less movement, everything is at home already and this file only opens the sheets. */
import {$, $$, calm, el} from './site.js'; import {rope} from './thread.js'; import {PEG} from './pegs.js'; import {Guide} from './guide.js';
const root = document.documentElement, body = document.body, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, PI = Math.PI, live = !calm && !!Element.prototype.animate;

/* ---- a sheet picked up ---- */
const look = el('dialog', 'look', null, {'aria-labelledby': 'look-h'}); look.innerHTML = '<div class="desk"><div class="big"></div><div class="card"></div></div>'; body.append(look);
const big = $('.big', look), card = $('.card', look); let from = null, busy = false;
const way = () => { const a = from.getBoundingClientRect(), b = big.getBoundingClientRect(); return `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) rotate(${turnOf(from)}deg) scale(${from.offsetWidth / big.offsetWidth})`; };
const turnOf = pl => parseFloat(getComputedStyle($('.pg', pl)).rotate) || 0;
const pick = pl => {
  if (busy || look.open || !look.showModal) return false; from = pl; const link = $('.hit', pl).href;
  big.style.setProperty('--a', getComputedStyle(pl).getPropertyValue('--a')); big.replaceChildren(...[$('.pg', pl), $('.pw', pl)].map(e => e.cloneNode(true))); $$('.pc', big).forEach(e => e.classList.remove('hung')); $$('img', big).forEach(e => { e.loading = 'eager'; });
  card.replaceChildren(...[...$('.cap', pl).children].map(e => e.cloneNode(true))); $('h3', card).id = 'look-h'; const row = el('p', 'row'), shut = el('button', 'lnk', 'Put it back', {type: 'button'}); row.append(el('a', 'btn s', 'See it at the library', {href: link, rel: 'noopener'}), shut); shut.onclick = put; card.append(row);
  look.showModal(); look.scrollTop = 0; requestAnimationFrame(() => look.classList.add('on'));
  if (live) { pl.style.visibility = 'hidden'; big.animate([{transform: way()}, {transform: 'none'}], {duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)'}); $$('.pc', big).forEach((e, i) => e.animate([{translate: '0 0'}, {translate: '0 0', offset: .1}, {translate: '0 -14px'}], {duration: 700, delay: 420 + i * 70, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'both'})); }
  return true;
};
const put = () => { if (busy) return; look.classList.remove('on'); const end = () => { busy = false; from.style.visibility = ''; look.close(); big.replaceChildren(); }; if (!live) return end(); busy = true; $$('.pc', big).forEach(e => e.animate([{translate: '0 0'}], {duration: 160, fill: 'forwards'})); const a = big.animate([{transform: 'none'}, {transform: way()}], {duration: 430, delay: 90, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards'}); a.onfinish = () => { end(); a.cancel(); }; };
look.addEventListener('cancel', e => { e.preventDefault(); put(); });
look.addEventListener('click', e => { if (!e.target.closest('.card') || e.target.closest('.met a')) { if (e.target.closest('a')) look.close(); else put(); } });
if (live) look.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || busy) return; const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; big.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`); big.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`); big.style.setProperty('--mx', `${(x * 26).toFixed(1)}px`); big.style.setProperty('--my', `${(y * 20).toFixed(1)}px`); });
$$('.pl .hit').forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; const pl = a.parentNode; if (window.back) window.back.home(pl); if (pick(pl)) e.preventDefault(); }));

/* in the swatch book a name lifts its cloth, and a cloth lights up its name */
const same = e => $$(`#cloths [data-c="${e.dataset.c}"]`), lift = (e, up) => same(e).forEach(x => x.classList.toggle('up', up));
$$('#cloths [data-c]').forEach(e => { for (const n of ['pointerenter', 'focus']) e.addEventListener(n, () => lift(e, true)); for (const n of ['pointerleave', 'blur']) e.addEventListener(n, () => lift(e, false)); });

/* ---- the washing line ---- */
const wash = $('.wash'); if (!live) wash.prepend(el('img', 'asleep', null, {src: 'art/home/wash.webp', alt: '', width: 1700, height: 336})); else {
  root.classList.add('go'); const cv = $('canvas', wash), x = cv.getContext('2d'), tag = $('.tag', wash), num = $('b', tag), word = $('span', tag), head = $('.top'), op = $('.op'), free = [], air = new Set();
  const day = new Date().toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'}), pic = src => { const i = new Image(); i.src = src; return i; }, sheet = pic('art/home/line.webp'), pin = pic('art/cut/t-peg.webp');
  const A = $$('.pc').map((e, i) => { e.classList.add('hung'); return {e, i, g: PEG[e.dataset.n], X: parseFloat(e.style.left) / 100, Y: parseFloat(e.style.top) / 100, t: parseFloat(e.style.getPropertyValue('--t')) * PI / 180 || 0, pl: e.closest('.pl'), en: e.closest('.en'), s: 'hung', u: 0, a: 0, va: 0, px: -999, py: 0}; });
  const plates = [...new Set(A.map(p => p.pl))].map(pl => ({pl, ps: A.filter(p => p.pl === pl), asked: false})), due = [];
  let W = 1, H = 1, d = 1, LH = 336, nat = 1, big1 = 1.2, small = .42, S = 1.2, k = 0, drop = 0, gone = 0, crowd = 0, left = A.length, next = 0, t = 0, old = performance.now(), sy = -1, gust = 0, jumps = [], tx = 0, R0 = 0, mouse = null, bird = null, rested = false, wet = true;
  const size = () => { W = root.clientWidth; H = innerHeight; d = Math.min(devicePixelRatio || 1, 2); LH = wash.offsetHeight; const w = Math.round(W * d), h = Math.round(LH * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = W + 'px'; } nat = Math.max(1, op.offsetTop + op.offsetHeight); big1 = LH * .00357; small = W < 700 ? .34 : .42; wash.style.setProperty('--f', `${(W < 700 ? 48 : 62) + small * 205}px`); tx = W - Math.max(tag.offsetWidth * .5 + 14, W * .085); R0 = tx - tag.offsetWidth * .5 - (W < 700 ? 6 : 18); sy = -1; };
  /* places on the line, from the front (right) backwards, measured in pixels of the sheet, so that they grow and shrink with it */
  const queue = snap => { let r = 0; for (const p of A) if (p.s === 'hung' || p.s === 'due') { p.to = r + p.g[8] * .95; r = p.to + p.g[7] * .95 + 7; if (snap) p.u = p.to; } };
  /* a cut-out as it hangs, with its shadow. q: pixels of the picture per pixel of the sheet */
  const hang = (p, im, box, q) => { const [, , w, h, px, py, rest, l, r, dn, up] = p.g, m = 14 * q, c = document.createElement('canvas'); c.width = Math.ceil((l + r) * q + 2 * m); c.height = Math.ceil((dn + up) * q + 2 * m); const o = c.getContext('2d'); o.shadowColor = 'rgba(62,38,14,.40)'; o.shadowBlur = 6 * q; o.shadowOffsetX = 2.4 * q; o.shadowOffsetY = 5 * q; o.imageSmoothingQuality = 'high'; o.translate(m + l * q, m + up * q); o.rotate(rest); o.drawImage(im, ...box, -px * w * q, -py * h * q, w * q, h * q); p.sp = {c, q, x: m + l * q, y: m + up * q}; };
  const ropeY = X => { const q = X / W; let y = lerp(LH * .135, W < 700 ? 44 : 58, k) + lerp(LH * .06, 9, k) * 4 * q * (1 - q) + drop - gone * 260; for (const j of jumps) { const a = t - j.t; y -= j.a * Math.exp(-3.4 * a) * Math.sin(17 * a) * Math.exp(-(((X - j.x) / 170) ** 2)); } return y; };
  const home = p => { if (p.s === 'home') return; p.s = 'home'; p.e.classList.remove('hung'); left--; num.textContent = left || A.length; if (!left) word.textContent = 'all home'; if (A.every(q => q.en !== p.en || q.s === 'home')) { const s = $('.stp time', p.en); if (s) s.textContent = day; p.en.classList.add('done'); } };
  const letGo = (p, hop) => { free.push({x: R0 - p.px, y: 0, v: hop ? -190 : 0, a: 0, w: hop ? (p.i % 2 ? 9 : -9) : 0}); if (hop) jumps = [...jumps.filter(j => t - j.t < 1.6), {x: p.px, t, a: 13 * S + 3}]; };
  /* down it sails: up from the peg, over in a bow, a little tumbling, and into the hole from above. All in page coordinates */
  const sail = p => {
    const e = p.e, pw = e.parentNode, b = pw.getBoundingClientRect(), r = p.r, w = pw.offsetWidth, h = pw.offsetHeight, c = cv.getBoundingClientRect(), hx = (p.X - .5) * w, hy = (p.Y - .5) * h, w1 = e.offsetWidth, h1 = e.offsetHeight, g = p.g, th = p.a + g[6], ox = (.5 - g[4]) * g[2] * S, oy = (.5 - g[5]) * g[3] * S, top = scrollY;
    const P = [Math.max(-120, p.px) + c.left + Math.cos(th) * ox - Math.sin(th) * oy, p.py + c.top + top + Math.sin(th) * ox + Math.cos(th) * oy], Q = [b.left + b.width / 2 + Math.cos(r) * hx - Math.sin(r) * hy, b.top + top + b.height / 2 + Math.sin(r) * hx + Math.cos(r) * hy], dx = Q[0] - P[0], dy = Q[1] - P[1], far = Math.hypot(dx, dy), side = dx < 0 ? -1 : 1, s0 = g[2] * S / w1;
    const C = [P[0] + dx * .1, P[1] - 40 - far * .05], D = [Q[0] - side * Math.min(150, far * .16), Q[1] - Math.min(230, far * .36)]; let turn = r + p.t - th; turn = ((turn + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; if (Math.abs(turn) > 2 && Math.sign(turn) !== side) turn += side * 2 * PI;
    const K = [], N = 20; for (let i = 0; i <= N; i++) { const q = i / N, v = lerp(ss(0, 1, q), 1 - (1 - q) ** 2.2, .55), u = 1 - v, f = Math.sin(PI * q) ** .8, z = u * u * u, y = 3 * u * u * v, o = 3 * u * v * v, n = v * v * v; const X = z * P[0] + y * C[0] + o * D[0] + n * Q[0], Y = z * P[1] + y * C[1] + o * D[1] + n * Q[1]; K.push({offset: q, transform: `translate(${(X - w1 / 2).toFixed(1)}px,${(Y - h1 / 2).toFixed(1)}px) perspective(1100px) rotateX(${(Math.sin(q * 8 + p.i) * 24 * f * (1 - q)).toFixed(1)}deg) rotateY(${(Math.sin(q * 6.5 + p.i * 2) * 34 * f * (1 - q)).toFixed(1)}deg) rotate(${(th + turn * ss(0, .92, q) + side * .2 * Math.sin(q * 9) * f * (1 - q)).toFixed(3)}rad) scale(${(lerp(s0, 1, v) * (1 + .09 * f)).toFixed(4)})`, filter: `drop-shadow(${(1 + 5 * f).toFixed(1)}px ${(2 + 24 * f).toFixed(1)}px ${(2 + 11 * f).toFixed(1)}px rgba(66,42,18,${(.36 * Math.min(1, (1 - q) * 5)).toFixed(3)}))`}); }
    const m = e.cloneNode(); m.className = 'air'; m.removeAttribute('style'); m.style.width = w1 + 'px'; m.loading = 'eager'; body.append(m); p.s = 'air'; air.add(p); const a = m.animate(K, {duration: 1000 + Math.min(700, far * .55), fill: 'both'});
    a.onfinish = () => { home(p); m.remove(); air.delete(p); for (const n of [pw, pw.previousElementSibling]) n.animate([{scale: 1}, {scale: .994}, {scale: 1.003}, {scale: 1}], {duration: 320}); };
  };
  const ask = (P, now) => { if (P.asked) return; P.asked = true; for (const p of P.ps) { if (p.s !== 'hung') continue; if (now) { if (p.px) letGo(p); home(p); continue; } p.s = 'due'; p.ok = false; const y = () => { p.ok = true; }; (p.e.decode ? p.e.decode() : Promise.resolve()).then(y, y); due.push(p); } };
  /* which sheets have come within reach */
  const reach = () => { if (scrollY < 12) return; const end = scrollY + H > root.scrollHeight - 4; for (const P of plates) { if (P.asked) continue; const b = P.pl.getBoundingClientRect(); if (b.bottom < 0) ask(P, true); else if (b.top + b.height / 2 < H * .76 || end && b.top < H) ask(P); } };
  window.back = {home: pl => { const P = plates.find(q => q.pl === pl); if (P) ask(P, true); queue(); }, all: () => { plates.forEach(P => ask(P, true)); due.splice(0).forEach(p => { letGo(p); home(p); }); $$('.air').forEach(e => e.remove()); air.forEach(home); air.clear(); queue(true); }, get left() { return left; }, get bird() { return bird; }};
  addEventListener('beforeprint', () => window.back.all());

  /* ---- where the bird sits: on the line, on his own empty page, on a roof, on our emblem, on the last cord ---- */
  const seat = (s, fx, fy, k) => ({e: $(s), fx, fy, k}), SEATS = [seat('#pl-bird .rim', 0, 0, 1.12), seat('#ours .our:nth-of-type(2)', .5, .012, .8), seat('#emblems img:last-child', .5, .02, .9), seat('.cord', .76, .53, 1)].filter(q => q.e), base = () => W < 700 ? 84 : 124;
  const roost = () => { for (let i = SEATS.length; i--;) { const q = SEATS[i], b = q.e.getBoundingClientRect(), Y = b.top + b.height * q.fy; if (Y > H * .13 && Y < H * (i ? .72 : .84)) return [b.left + b.width * q.fx, Y, base() * q.k, i]; } return null; };

  const frame = now => {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - old) / 1000 || .016); old = now; t += dt; const top = scrollY, moved = top !== sy, sp = sy < 0 ? 0 : (top - sy) / dt; sy = top; gust += (cl(Math.abs(sp) / 2600) - gust) * (1 - Math.exp(-dt * 5)); if (moved) reach();
    const b = wash.getBoundingClientRect(), at = left || air.size ? null : roost(); k = cl(1 - b.top / nat); S = lerp(big1, small, ss(.12, 1, k)); const stuck = k > .985;
    /* the first of those that are due lets go */
    if (due.length && now > next && due[0].ok) { const p = due.shift(), q = p.pl.getBoundingClientRect(); if (q.bottom < -40) { letGo(p); home(p); } else { letGo(p, true); sail(p); } queue(); next = now + (due.length > 9 ? 60 : 125); }
    const want = head && !head.classList.contains('up') ? Math.max(0, head.offsetHeight - 14 - b.top) * +(b.top < 80) : 0; drop += (Math.min(want, 90) - drop) * (1 - Math.exp(-dt * 9)); if (at) rested = true; gone += ((!left && rested && stuck ? 1 : 0) - gone) * (1 - Math.exp(-dt * 3.2));
    const see = b.bottom > -20 && gone < .985; wash.style.setProperty('--k', (ss(.72, 1, k) * (1 - gone)).toFixed(3)); wash.style.setProperty('--d', `${drop.toFixed(1)}px`);
    if (see) draw(dt, b); else if (wet) { wet = false; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); tag.style.visibility = 'hidden'; }
    if (bird && bird.on) { const s = at || (see && gone < .1 ? [tx - (W < 700 ? 12 : 2), ropeY(tx) + b.top, lerp(LH * .37, W < 700 ? 50 : 62, ss(.2, 1, k))] : [W * .9, -160, base()]); bird.k += (s[2] - bird.k) * (1 - Math.exp(-dt * 6)); bird.aim(s[0], s[1], {sit: s[1] > -100, left: at ? at[3] !== 1 : true}); if (!at && see && moved) { bird.p[1] += (s[1] - bird.p[1]) * .5; } bird.tick(dt); }
  };
  const draw = (dt, b) => {
    wet = true; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(d, 0, 0, d, 0, 0); const P = [], ph = 12 + 40 * S, pw = ph * 106 / 420, step = pw * (W < 700 ? .5 : .98); crowd += (free.length * step - crowd) * (1 - Math.exp(-dt * 7)); let L = 0;
    for (let X = -20, i = 0; X <= W + 44; X += 22, i++) { const Y = ropeY(X); if (i) L += Math.hypot(22, Y - P[i - 1][1]); P.push([X, Y, L]); } rope(x, P, lerp(5, 4, k)); const w0 = lerp(3.7, 5.6, k), pins = [];
    const m = mouse; let n = 0;
    for (const p of A) { if (p.s !== 'hung' && p.s !== 'due') continue; const v0 = p.px; n++; p.u += (p.to - p.u) * (1 - Math.exp(-dt * (6.4 - Math.min(3.4, n * .3)))); p.px = R0 - crowd - (free.length ? 4 : 0) - p.u * S; const vx = v0 < -900 ? 0 : (p.px - v0) / dt; if (p.px < -g8(p) * S - 40) { p.a = p.va = 0; continue; }
      p.py = ropeY(p.px); const wind = .03 * Math.sin(t * .93 + p.i * 1.7) + .018 * Math.sin(t * 2.2 + p.i * .9) + gust * .13 * Math.sin(t * 8.5 + p.i * 1.3); if (m && Math.abs(m.x - p.px) < 74 * S && m.y > p.py + b.top - 30 * S && m.y < p.py + b.top + 230 * S) p.va -= cl(m.v * .0045, -2.2, 2.2);
      p.va += (w0 * w0 * (cl(-vx * .0011, -.5, .5) + wind - p.a) - 1.5 * p.va) * dt; p.a = cl(p.a + p.va * dt, -.75, .75); if (!p.sp) { if (!sheet.complete || !sheet.naturalWidth) continue; hang(p, sheet, p.g.slice(0, 4), 1); }
      const c = p.sp, z = S / c.q; x.save(); x.translate(p.px, p.py); x.rotate(p.a); x.drawImage(c.c, -c.x * z, -c.y * z, c.c.width * z, c.c.height * z); x.restore(); pins.push([p.px, p.py, p.a * .4]); }
    free.forEach((f, i) => { f.x += ((i + .5) * step - f.x) * (1 - Math.exp(-dt * 5)); if (f.y < 0 || f.v < 0) { f.v += 900 * dt; f.y = Math.min(0, f.y + f.v * dt); f.a += f.w * dt; } else { f.v = 0; f.a *= Math.exp(-dt * 9); } const X = R0 - f.x; pins.push([X, ropeY(X) + f.y, f.a + .05 * Math.sin(i * 7)]); });
    if (pin.naturalWidth) for (const [X, Y, a] of pins) { x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(pin, -pw / 2, -ph * .5, pw, ph); x.restore(); }
    if (m) m.v *= Math.exp(-dt * 8); const z = lerp(1, W < 700 ? .84 : .88, k); tag.style.visibility = 'visible'; tag.style.transform = `translate3d(${tx.toFixed(1)}px,${(ropeY(tx) - 11.6 * z).toFixed(1)}px,0) rotate(${(1.6 * Math.sin(t * 1.1) + gust * 7 * Math.sin(t * 9)).toFixed(2)}deg) scale(${z.toFixed(3)})`;
  };
  const g8 = p => p.g[8];
  size(); queue(true); for (const p of A) p.r = (parseFloat(getComputedStyle(p.e.parentNode).rotate) || 0) * PI / 180; addEventListener('resize', () => { size(); queue(); for (const p of A) p.r = (parseFloat(getComputedStyle(p.e.parentNode).rotate) || 0) * PI / 180; }); addEventListener('load', size); if (document.fonts) document.fonts.ready.then(size);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = {x: e.clientX, y: e.clientY, v: mouse ? mouse.v * .5 + (e.clientX - mouse.x) : 0}; }, {passive: true});
  /* the ones you see first are large: take them from the big pictures */
  A.slice(0, 9).forEach(p => { const im = pic(`art/${p.e.dataset.n}.webp`); im.onload = () => hang(p, im, [0, 0, im.naturalWidth, im.naturalHeight], Math.min(im.naturalWidth / p.g[2], big1 * d * 1.02)); });
  new Guide({size: LH * .37}).start().then(g => { bird = g; g.hop(W * .9, -120); }).catch(() => {});
  requestAnimationFrame(frame);
}
