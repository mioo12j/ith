/* The season pages: rain that lands on umbrellas, envelopes to open, a candle that keeps time, a book that turns. */
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, R = Math.random;

  /* rain. Every drop falls until it meets an umbrella or the grass, then breaks into two smaller ones */
  const wet = $('.wet');
  if (wet && d.createElement('canvas').getContext('2d')) {
    const S = 4, c = d.createElement('canvas'), g = c.getContext('2d'), F = [], B = []; let W, H, U = [], mine = null, on = false, last = 0; c.className = 'drops'; c.setAttribute('aria-hidden', 'true'); wet.prepend(c);
    const fresh = y => ({ x: R() * (W + 40), y: y ?? -R() * 60, v: 150 + R() * 90, l: 3 + (R() * 4 | 0) });
    const measure = () => { const b = wet.getBoundingClientRect(); W = c.width = Math.ceil(b.width / S); H = c.height = Math.ceil(b.height / S); U = $$('.brolly .um', wet).map(e => { const r = e.parentNode.getBoundingClientRect(), w = e.offsetWidth; return { x: (r.left + r.width / 2 - b.left) / S, y: (r.top - b.top + w * .46) / S, r: w * .45 / S, h: w * .37 / S }; }); const n = Math.min(240, Math.round(W * H / 330)); F.length = 0; for (let i = 0; i < n; i++) F.push(fresh(R() * H)); };
    const roof = (u, x) => { const k = (x - u.x) / u.r; return Math.abs(k) < 1 ? u.y - u.h * Math.sqrt(1 - k * k) : null; }, splash = (x, y) => { for (const s of [-1, 1]) B.push({ x, y, vx: s * (6 + R() * 16), vy: -14 - R() * 18, t: .28 + R() * .12 }); };
    const frame = now => {
      if (!on || d.hidden) { last = 0; return; } if (!calm) requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; g.clearRect(0, 0, W, H); const all = mine ? U.concat(mine) : U, floor = H - 24;
      for (const p of F) { const y0 = p.y; p.y += p.v * dt; p.x -= p.v * .09 * dt; let hit = p.y > floor ? floor - (R() * 4 | 0) : null; for (const u of all) { const y = roof(u, p.x); if (y !== null && y0 <= y + 3 && p.y >= y) { hit = y; break; } if (y !== null && y0 > y + 3 && y0 < u.y + 20 && y0 > u.y - u.h) hit = -1; } if (hit !== null) { if (hit > 0) splash(p.x, hit); Object.assign(p, fresh()); continue; } g.fillStyle = p.v > 200 ? '#dcecfb' : '#a9c4dc'; g.fillRect(Math.round(p.x), Math.round(p.y), 1, p.l); }
      g.fillStyle = '#eef7ff'; for (let i = B.length; i--;) { const b = B[i]; b.t -= dt; if (b.t < 0) { B.splice(i, 1); continue; } b.vy += 130 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.fillRect(Math.round(b.x), Math.round(b.y), 1, 1); }
    };
    measure(); let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0) { w0 = innerWidth; measure(); } }); addEventListener('load', measure); d.fonts && d.fonts.ready.then(measure);
    new IntersectionObserver(L => { const v = L[0].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(frame); } else if (!v) on = false; }).observe(wet); d.addEventListener('visibilitychange', () => { if (!d.hidden && on) requestAnimationFrame(frame); });
    /* one more umbrella, for you */
    if (!calm && matchMedia('(hover: hover)').matches) { const m = d.createElement('i'); m.className = 'um mine'; m.style.setProperty('--c', 7); wet.append(m); let tx = 0, vx = 0; wet.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const b = wet.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; vx = vx * .8 + (x - tx) * .2; tx = x; m.style.transform = `translate(${x}px,${y}px) rotate(${Math.max(-14, Math.min(14, vx * .6)).toFixed(1)}deg)`; m.classList.add('on'); mine = { x: x / S, y: (y - 12) / S, r: 23.4, h: 19 }; }); wet.addEventListener('pointerleave', () => { m.classList.remove('on'); mine = null; }); }
  }

  /* envelopes */
  $$('.env button').forEach(b => b.addEventListener('click', () => { const e = b.closest('.env'), l = $('.letter', e); e.classList.add('open'); b.setAttribute('aria-expanded', 'true'); b.disabled = true; l.tabIndex = -1; l.focus({ preventScroll: true }); }));

  /* the candle. It keeps real time, so it is right even if this tab was asleep */
  const cv = $('#candle');
  if (cv) {
    const g = cv.getContext('2d'), out = $('.vigil .left'), go = $('#light'), say = $('.vigil [role=status]'), W = 64, H = 96, px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, title = d.title; let len = 90, end = 0, puff = 0, was = -1, spent = false;
    const pick = () => len = +($('.vigil .seg input:checked') || { value: 90 }).value, fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const draw = now => {
      const t = now / 1000, left = spent ? 0 : end ? Math.max(0, (end - Date.now()) / 1000) : len * 60, k = left / (len * 60), top = Math.round(86 - 12 - 40 * k), lit = end && left > 0, f = calm ? 0 : Math.sin(t * 9) * .8 + Math.sin(t * 23) * .5; g.clearRect(0, 0, W, H);
      if (lit) { for (const [r, a] of [[30, .10], [22, .13], [14, .16]]) { g.fillStyle = `rgba(255,190,90,${a})`; for (let y = -r; y <= r; y += 2) { const w = Math.floor(Math.sqrt(r * r - y * y) / 2) * 2; g.fillRect(32 - w, top - 9 + y, w * 2, 2); } } }
      px(12, 88, 40, 4, '#b5751b'); px(14, 86, 36, 2, '#f3b73c'); px(18, 92, 28, 4, '#8a4f12'); px(52, 82, 8, 2, '#f3b73c'); px(58, 84, 2, 6, '#f3b73c'); px(52, 90, 8, 2, '#b5751b');
      px(22, top, 20, 86 - top, '#fff0dc'); px(22, top, 4, 86 - top, '#fffaf0'); px(36, top, 6, 86 - top, '#efcfc0'); px(24, top, 16, 2, lit ? '#ffd9a0' : '#fff8ea');
      const drip = Math.round((1 - k) * 22); px(20, top + 2, 2, Math.min(6 + drip, 84 - top), '#fff0dc'); px(42, top + 4, 2, Math.min(3 + drip * .7, 80 - top), '#efcfc0'); px(28, top, 2, Math.min(4 + drip * .5, 80 - top), '#fffaf0'); if (k < .7) { px(16, 84, 32, 2, '#fff0dc'); } if (k < .35) px(14, 82, 36, 2, '#f8e2cc');
      px(31, top - 4, 2, 4, '#4a2c16');
      if (lit) { const h = 14 + f; px(28 + f * .3, top - 6 - h * .62, 8, h * .62, '#ff8a2a'); px(29 + f * .5, top - 6 - h, 6, h, '#ffb52e'); px(30 + f * .8, top - 9 - h, 4, 4, '#ffb52e'); px(31 + f, top - 12 - h, 2, 3, '#ff8a2a'); px(30, top - 5 - h * .5, 4, h * .5, '#fff3b0'); px(31, top - 4, 2, 2, '#4a2c16'); }
      else if (puff && t - puff < 5) for (let i = 0; i < 6; i++) { const q = (t - puff) * 1.1 - i * .35; if (q > 0 && q < 3) px(31 + Math.sin(q * 3 + i) * 4, top - 8 - q * 16, 2 + (q > 1), 2 + (q > 1), `rgba(210,205,235,${.6 - q * .2})`); }
      const s = Math.ceil(left); if (s !== was && !spent) { was = s; out.textContent = fmt(s); if (end) d.title = left > 0 ? fmt(s) + ' left' : 'Pens down'; }
      if (end && left <= 0) { end = 0; puff = t; spent = true; out.textContent = 'Pens down'; go.textContent = 'Light it again'; say.textContent = 'Time’s up. Stop where you are, even in the middle of a sentence. That’s how it felt in May.'; }
      if (!calm || end || puff) requestAnimationFrame(draw);
    };
    go.addEventListener('click', () => { spent = false; if (end) { end = 0; puff = performance.now() / 1000; d.title = title; go.textContent = 'Light the candle'; say.textContent = 'Blown out. No hard feelings.'; was = -1; } else { pick(); end = Date.now() + len * 6e4; go.textContent = 'Blow it out'; say.textContent = `${len} minutes, starting now. Go.`; was = -1; } if (calm) requestAnimationFrame(draw); });
    $$('.vigil .seg input').forEach(i => i.addEventListener('change', () => { if (end) return; spent = false; pick(); was = -1; go.textContent = 'Light the candle'; if (calm) requestAnimationFrame(draw); })); requestAnimationFrame(draw);
  }

  /* the storybook */
  const bk = $('.book');
  if (bk) {
    const T = $$('.tale', bk), [prev, next] = $$('.leafs button', bk), num = $('.leafs span', bk); let i = 0, busy = false, seen = false;
    const show = n => { T[i].classList.remove('now', 'up'); i = n; const t = T[i]; t.classList.add('now'); void t.offsetWidth; if (seen) requestAnimationFrame(() => t.classList.add('up')); num.textContent = `${i + 1} of ${T.length}`; prev.disabled = !i; next.disabled = i === T.length - 1; };
    const turn = (n, focus) => { if (n < 0 || n >= T.length || n === i || busy) return; if (calm || innerWidth <= 860) { show(n); if (bk.getBoundingClientRect().top < 0) bk.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); return; } busy = true; const f = n > i, l = d.createElement('div'); l.className = 'leaf'; l.innerHTML = '<i></i><i></i>'; bk.append(l); l.animate([{ transform: `rotateY(${f ? 0 : -180}deg)` }, { transform: `rotateY(${f ? -180 : 0}deg)` }], { duration: 760, easing: 'steps(18)' }).onfinish = () => { l.remove(); busy = false; }; setTimeout(() => show(n), 330); };
    show(0); prev.addEventListener('click', () => turn(i - 1)); next.addEventListener('click', () => turn(i + 1)); bk.addEventListener('keydown', e => { if (e.key === 'ArrowRight') turn(i + 1); if (e.key === 'ArrowLeft') turn(i - 1); });
    let x0 = null; bk.addEventListener('pointerdown', e => { x0 = e.pointerType === 'touch' ? e.clientX : null; }); bk.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 60) turn(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    new IntersectionObserver((L, o) => { if (L.some(x => x.isIntersecting)) { seen = true; T[i].classList.add('up'); o.disconnect(); } }, { threshold: .3 }).observe(bk);
  }
})();
