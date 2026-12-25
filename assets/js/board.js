/* The departure board, the carriages that filter it, and the station clock. */
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, ist = o => new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', ...o });
  const led = $('.led'), rows = $$('.led-rows li');
  if (led && rows.length) {
    const more = $('.led-more'), cls = $('[data-class]'), team = $('[data-team]'), btn = $$('.filters button[data-f]'), cars = $$('button[data-arena]'), all = $('.led-pick'), CUT = +led.dataset.cut || 10, AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; let cat = 'all', arena = '';
    rows.forEach(r => { r.t = $('.nm', r).textContent; });
    /* names roll through the alphabet before they settle. What is still to come is there, only not shown, and a name keeps its height meanwhile, so nothing below it jumps */
    const spell = (r, w, h) => { const e = $('.nm', r), t = r.t, t0 = performance.now() + w, id = r.id2 = (r.id2 || 0) + 1, on = new Text(), yet = d.createElement('span'); yet.className = 'yet'; yet.textContent = t; e.replaceChildren(on, yet); e.style.height = h + 'px'; const f = n => { if (r.id2 !== id) return; const k = Math.max(0, Math.floor((n - t0) / 13)); if (k < t.length + 7) { on.data = [...t.slice(0, k)].map((c, i) => i < k - 6 || c === ' ' ? c : AZ[(i * 7 + k * 5) % 36]).join(''); yet.textContent = t.slice(k); requestAnimationFrame(f); } else { e.textContent = t; e.style.height = ''; } }; requestAnimationFrame(f); };
    const draw = anim => {
      const c = +(cls && cls.value) || 0, m = team ? team.value : '', roll = []; let n = 0;
      rows.forEach(r => { const q = r.dataset, ok = (cat === 'all' || q.cat === cat) && (!arena || q.arena === arena) && (!c || (c >= +q.lo && c <= +q.hi)) && (!m || (+m >= +q.min && +m <= +q.max)); r.hidden = !ok; if (ok) { n++; r.classList.toggle('cutoff', n > CUT); if (anim && n <= CUT && !calm) roll.push([r, n * 45]); } });
      roll.forEach(([r]) => { const e = $('.nm', r); e.textContent = r.t; e.style.height = ''; }); roll.map(([r]) => $('.nm', r).offsetHeight).forEach((h, i) => spell(...roll[i], h));
      let none = $('.led-none', led); if (!n) { if (!none) { none = d.createElement('p'); none.className = 'led-none'; none.textContent = 'Nothing on this line for that class or team size. Try another carriage.'; $('.led-rows', led).after(none); } } else if (none) none.remove();
      more.hidden = n <= CUT; if (!led.classList.contains('all')) more.textContent = `Show ${n - CUT} more`; if (all) { all.hidden = !arena; }
      const live = $('.led-live', led); if (live && anim) live.textContent = `${n} competition${n === 1 ? '' : 's'} on the board`;
    };
    const pick = (a, go) => { arena = arena === a ? '' : a; cars.forEach(b => b.setAttribute('aria-pressed', b.dataset.arena === arena)); d.body.classList.toggle('picked', !!arena); led.classList.remove('all'); more.setAttribute('aria-expanded', 'false'); draw(true); if (go && arena) $('.board').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };
    cars.forEach(b => b.addEventListener('click', () => pick(b.dataset.arena, true))); all && all.addEventListener('click', () => pick(arena));
    $$('[data-go-arena]').forEach(b => b.addEventListener('click', () => { if (arena !== b.dataset.goArena) pick(b.dataset.goArena, true); else $('.board').scrollIntoView(); }));
    btn.forEach(b => b.addEventListener('click', () => { cat = b.dataset.f; btn.forEach(x => x.setAttribute('aria-pressed', x === b)); draw(true); })); [cls, team].forEach(s => s && s.addEventListener('change', () => draw(true)));
    more.addEventListener('click', () => { const a = led.classList.toggle('all'); more.setAttribute('aria-expanded', a); more.textContent = a ? 'Show fewer' : ''; draw(); if (!a) $('.board').scrollIntoView(); }); draw();
    const h = location.hash.slice(1); if (h && cars.some(b => b.dataset.arena === h)) pick(h, true);
    new IntersectionObserver((L, o) => L.forEach(x => { if (x.isIntersecting) { draw(true); o.disconnect(); } }), { threshold: .2 }).observe(led);
  }
  const ck = $('.led-clock'); if (ck) { const T = () => { ck.textContent = ist({ hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' IST'; }; T(); setInterval(T, 1000); }
  const y = $('.yard'); if (y) new IntersectionObserver((L, o) => L.forEach(x => { if (x.isIntersecting) { y.classList.add('in'); o.disconnect(); } }), { threshold: .12 }).observe(y);

  /* a clock drawn at 72 by 72, always on Indian time */
  const cv = $('canvas.clock');
  if (cv) {
    const g = cv.getContext('2d'), C = 36, dot = (x, y, c, s = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), s, s); }, disc = (r, c) => { g.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + r * .8)); g.fillRect(C - w, C + y, w * 2 + 1, 1); } }, hand = (a, l, c, s) => { for (let k = 0; k <= l * 2; k++) dot(C + Math.sin(a) * k / 2 - (s > 1 ? .5 : 0), C - Math.cos(a) * k / 2 - (s > 1 ? .5 : 0), c, s); };
    const tick = () => { const [h, m, s] = ist({ hour: '2-digit', minute: '2-digit', second: '2-digit' }).split(':').map(Number); g.clearRect(0, 0, 72, 72); disc(35, '#0a2a55'); disc(33, '#f3b73c'); disc(31, '#0a2a55'); disc(29, '#fff8ec'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; dot(C + Math.sin(a) * 25 - .5, C - Math.cos(a) * 25 - .5, i % 3 ? '#c79aa6' : '#12284f', i % 3 ? 1 : 3); } hand((h % 12 + m / 60) * Math.PI / 6, 14, '#12284f', 3); hand((m + s / 60) * Math.PI / 30, 21, '#12284f', 2); hand(s * Math.PI / 30, 23, '#b8285f', 1); dot(C - 1, C - 1, '#f3b73c', 3); cv.setAttribute('aria-label', `Station clock: ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} in India`); }; tick(); setInterval(tick, 1000);
  }
  $$('[data-days]').forEach(e => { const n = Math.ceil((Date.parse(e.dataset.days) - Date.now()) / 864e5); if (n > 0) e.textContent = n === 1 ? '1 day left' : n + ' days left'; else if (e.dataset.past) e.textContent = e.dataset.past; });
})();
