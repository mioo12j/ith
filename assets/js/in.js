/* Inside pages: headings built block by block, the rail that keeps your place, the journey you scroll along, and a few petals. */
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  /* letters drop in one after another; the plain words stay in the page for readers */
  const blocks = h => { h.querySelectorAll('br').forEach(b => b.replaceWith(' \u0001 ')); const words = h.textContent.trim().split(/\s+/), say = d.createElement('span'), show = d.createElement('span'); say.className = 'vh'; say.textContent = words.filter(w => w !== '\u0001').join(' '); show.setAttribute('aria-hidden', 'true'); let k = 0; words.forEach((w, i) => { if (w === '\u0001') { show.append(d.createElement('br')); return; } const s = d.createElement('span'); s.className = 'blk'; for (const c of w) { const b = d.createElement('i'); b.textContent = c; b.style.setProperty('--c', ++k); b.style.setProperty('--a', (k * 7 % 3 ? k * 5 % 4 ? -5 : 11 : -14) + 'deg'); s.append(b); } if (i) show.append(' '); show.append(s); }); h.replaceChildren(say, show); }; window.ITHBlocks = h => calm || blocks(h); if (!calm) $$('.dio h1, .plain h1, [data-blk]').forEach(blocks);

  /* the rail */
  const paper = $('.paper'), marks = $$('[data-stop]'); let rail, car, stops = [];
  if (paper && marks.length > 3) {
    d.body.classList.add('has-rail'); rail = d.createElement('nav'); rail.className = 'rail'; rail.setAttribute('aria-label', 'On this page'); const ol = d.createElement('ol'), clip = d.createElement('div'); clip.className = 'rail-clip'; car = new Image(42, 189); car.src = 'assets/art/rail.png'; car.alt = ''; car.className = 'car'; clip.append(car);
    marks.forEach((m, i) => { m.id ||= 's' + i; const li = d.createElement('li'), a = d.createElement('a'), s = d.createElement('span'); a.href = '#' + m.id; s.textContent = m.dataset.stop; a.append(s); li.append(a); li.style.top = i / (marks.length - 1) * 100 + '%'; ol.append(li); stops.push({ m, a }); }); rail.append(clip, ol); paper.append(rail);
  }

  /* the journey */
  const trips = $$('.trip').map(t => { const line = $('.trip-line', t), L = [...line.children], land = $('.trip-land', t); t.style.setProperty('--n', L.length); if (!calm && L.length > 2) { t.classList.add('live'); L.forEach(l => l.classList.remove('r', 'in')); } return { t, line, L, bg: $$('.far, .near, .turf, .rails, .soil, .turf2', land), x: 0, to: 0 }; }).filter(o => o.t.classList.contains('live'));
  /* the header takes its colours from whatever is under it */
  const bar = $('.top');
  if (bar && 'IntersectionObserver' in window) {
    const near = new Set(), tone = () => { let hit; near.forEach(e => { const r = e.getBoundingClientRect(); if (!hit || (r.top <= 40 && r.bottom > 40)) hit = e; }); if (hit) bar.classList.toggle('on-dark', hit.matches('.dio.dark, .sec.dark, .sec.earth, .pond, .mine, .night-room, .gate, .tb')); };
    const io = new IntersectionObserver(L => { L.forEach(x => near[x.isIntersecting ? 'add' : 'delete'](x.target)); tone(); }, { rootMargin: '-3% 0px -92% 0px' });
    $$('.dio, .plain, .sec, .pond, .next, .gate, .adm-top, .tb').forEach(e => io.observe(e));
  }
  const full = [...trips.map(o => o.t), ...$$('.pond, .coach-bay')], K = { far: .25, near: .6, turf: 1, rails: 1, soil: 1, turf2: 1 };

  let ask = 0, last = 0; const vh = () => innerHeight;
  const place = now => {
    ask = 0; const H = vh(), dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let again = false;
    if (rail) { const y = scrollY, a = stops.map(s => s.m.getBoundingClientRect().top + y - H * .38), n = a.length; let i = 0; while (i < n - 1 && y >= a[i + 1]) i++; const end = d.documentElement.scrollHeight - H, nx = i < n - 1 ? a[i + 1] : end, f = clamp((y - a[i]) / Math.max(1, nx - a[i])), p = i < n - 1 ? (i + f) / (n - 1) : 1; car.style.transform = `translateY(${Math.round(p * rail.clientHeight / 3) * 3}px)`; const b = paper.getBoundingClientRect(); const riding = full.some(o => { const r = o.getBoundingClientRect(); return r.top < H * .3 && r.bottom > H * .7; }); rail.classList.toggle('show', !riding && b.top < H * .35 && b.bottom > H * 1.1); stops.forEach((s, j) => j === i ? s.a.setAttribute('aria-current', 'true') : s.a.removeAttribute('aria-current')); const mid = d.elementFromPoint(6, H / 2); d.body.classList.toggle('on-night', !!(mid && mid.closest('.sec.dark, .sec.earth'))); }
    for (const o of trips) { const r = o.t.getBoundingClientRect(); if (r.bottom < -80 || r.top > H + 80) continue; const w = o.L[0].offsetWidth, p = clamp(-r.top / Math.max(1, r.height - H)), n = o.L.length; const q = p * (n - 1), i = Math.floor(q), f = q - i, e = i + (f < .18 ? 0 : f > .82 ? 1 : (f - .18) / .64); o.to = e * w; const d0 = o.to - o.x; o.x = Math.abs(d0) < .3 ? o.to : o.x + d0 * (1 - Math.exp(-10 * dt)); if (o.x !== o.to) again = true; const x0 = Math.max(24, (innerWidth - Math.min(1240, innerWidth * .9)) / 2); o.line.style.transform = `translate3d(${x0 - o.x}px,0,0)`; o.L.forEach((l, j) => l.classList.toggle('on', j === Math.round(o.x / w))); o.bg.forEach(b => { const k = K[b.className.split(' ')[0]]; b.style.backgroundPositionX = -Math.round(o.x * k * 1.6) + 'px'; }); }
    if (again) queue();
  };
  const queue = () => ask || (ask = requestAnimationFrame(place)); if (rail || trips.length) { addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); queue(); }

  /* petals crossing the page, behind the words */
  if (!calm && paper && !('petals' in paper.dataset && paper.dataset.petals === 'no') && d.createElement('canvas').getContext('2d')) {
    const c = d.createElement('canvas'), g = c.getContext('2d'), P = []; c.className = 'petals'; c.setAttribute('aria-hidden', 'true'); paper.prepend(c); let W, H, on = false, t0 = 0; const S = 4, size = () => { W = c.width = Math.ceil(innerWidth / S); H = c.height = Math.ceil(innerHeight / S); }; size(); addEventListener('resize', size);
    const add = y => P.push({ x: Math.random() * (W + 60) - 30, y: y ?? -4, v: 5 + Math.random() * 6, a: Math.random() * 6, s: .6 + Math.random(), c: ['#ffc4d6', '#ffb0c8', '#ffd7e3'][Math.random() * 3 | 0] }); const N = Math.round(Math.min(18, innerWidth / 90)); for (let i = 0; i < N; i++) add(Math.random() * H);
    const step = now => { if (!on || d.hidden) { t0 = 0; return; } requestAnimationFrame(step); if (now - t0 < 40) return; const dt = Math.min(.1, (now - t0) / 1000 || .04); t0 = now; g.clearRect(0, 0, W, H); for (const p of P) { p.y += p.v * dt; p.a += p.s * dt * 2; p.x += (6 + Math.sin(p.a) * 9) * dt; if (p.y > H + 4) { p.y = -4; p.x = Math.random() * (W + 60) - 50; } const f = Math.sin(p.a * 1.3), x = Math.round(p.x), y = Math.round(p.y); g.fillStyle = p.c; if (f > .3) { g.fillRect(x, y, 2, 1); g.fillRect(x + 1, y + 1, 2, 1); } else if (f > -.3) g.fillRect(x, y, 2, 2); else { g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y + 1, 2, 1); } } };
    /* they wait until the island, which has its own, is off the screen: two canvases on top of each other make Chrome blank part of the lower one */
    const show = w => { if (w === on) return; on = w; c.style.display = w ? '' : 'none'; if (w) requestAnimationFrame(step); }; c.style.display = 'none'; const hero = $('.dio, .tb'); if (hero) new IntersectionObserver(L => show(!L[0].isIntersecting)).observe(hero); else show(true); d.addEventListener('visibilitychange', () => { if (!d.hidden && on) requestAnimationFrame(step); });
  }
  const seen = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); } }), { rootMargin: '0px 0px -14% 0px', threshold: .1 }); $$('.chat, .next, .stops > li').forEach(x => seen.observe(x));

  /* the crew answer when you say hello */
  $$('[data-hello]').forEach(b => b.addEventListener('click', () => { const r = b.getBoundingClientRect(); ITHSay(b.dataset.hello, r.left + r.width / 2, r.top); if (!calm) b.animate([{ transform: 'none' }, { transform: 'translateY(-46px)' }, { transform: 'none' }, { transform: 'translateY(-12px)' }, { transform: 'none' }], { duration: 640, easing: 'steps(18)' }); }));

  /* a plaque anyone can try their name on; nothing leaves the page */
  { const f = $('#reserve'); if (f) { const i = $('input', f), b = $('b', f); i.addEventListener('input', () => { b.textContent = i.value.trim() || 'you?'; }); f.addEventListener('submit', e => e.preventDefault()); } }

  /* links that open an answer on the same page */
  const open = () => { let x; try { x = location.hash.length > 1 && d.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { /* not a real address */ } if (x && x.tagName === 'DETAILS') { x.open = true; x.scrollIntoView({ block: 'center' }); } }; addEventListener('hashchange', open); open();
})();
