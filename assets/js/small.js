/* The small print: a cookie, a level crossing, an island to pull apart, and a train on the map. */
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, { sin, cos, floor, hypot, random, PI } = Math;

  /* ---- the only cookie here ---- */
  const cv = $('.cookie canvas');
  if (cv) {
    const N = 48, g = cv.getContext('2d'), say = $('.cookie p'), LINE = ['Mm.', 'Crunchy.', 'Should have brought milk.', 'The raccoon is watching.', 'Nearly gone.'], END = 'That’s it. That was our only cookie.'; let px, crumbs = [], left, total, bites = 0, run = false; cv.width = N; cv.height = N + 8;
    const C = [null, '#8a4f22', '#c98743', '#dd9f58', '#efbd78', '#4a2615', '#6b3a20', '#a86a32'];
    const bake = () => { px = new Uint8Array(N * N); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x - 23.5, Y = y - 23.5, a = Math.atan2(Y, X), q = hypot(X, Y), R = 21 + sin(a * 5) * .7 + sin(a * 9 + 1) * .5; if (q < R) px[y * N + x] = q > R - 1.6 ? 1 : X + Y < -17 + r() * 5 ? 4 : X + Y > 19 + r() * 5 ? 7 : r() < .1 ? 2 : r() < .06 ? 4 : 3; } for (const [x, y, w] of [[14, 13, 5], [27, 9, 4], [35, 18, 5], [21, 22, 5], [9, 25, 4], [31, 29, 6], [17, 33, 5], [25, 39, 4], [38, 28, 3]]) for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) if (!((i % (w - 1) === 0) && (j % (w - 1) === 0)) && px[(y + j) * N + x + i]) px[(y + j) * N + x + i] = i + j < 2 ? 6 : 5; total = left = px.reduce((a, v) => a + !!v, 0); bites = 0; crumbs = []; draw(); };
    const draw = () => { g.clearRect(0, 0, N, N + 8); for (let i = 0; i < px.length; i++) if (px[i]) { g.fillStyle = C[px[i]]; g.fillRect(i % N, floor(i / N), 1, 1); } for (const c of crumbs) { g.fillStyle = C[c.c]; g.fillRect(floor(c.x), floor(c.y), 1, 1); } };
    const tick = () => { let live = false; for (const c of crumbs) if (c.y < N + 7) { c.vy += .09; c.x += c.vx; c.y = Math.min(N + 7, c.y + c.vy); live = true; } draw(); if (live) requestAnimationFrame(tick); else run = false; };
    const bite = (x, y) => { if (!left) { bake(); say.textContent = 'Fresh out of the oven.'; return; } let near = 1e9, bx = x, by = y; for (let i = 0; i < px.length; i++) if (px[i]) { const q = hypot(i % N - x, floor(i / N) - y); if (q < near) { near = q; bx = i % N; by = floor(i / N); } } const R = 8.5; for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) { const X = floor(bx + i), Y = floor(by + j), k = Y * N + X, q = Math.min(hypot(i, j), hypot(i - 5, j + 3) + 2.4, hypot(i + 5, j + 3) + 2.4); if (X < 0 || Y < 0 || X >= N || Y >= N || q > R || !px[k]) continue; if (random() < .07 && !calm) crumbs.push({ x: X, y: Y, vx: (random() - .5) * 1.1, vy: -random() * 1.3, c: px[k] }); px[k] = 0; left--; } if (left < total * .07) { px.fill(0); left = 0; } say.textContent = left ? LINE[bites++ % LINE.length] : END; if (!run && !calm) { run = true; requestAnimationFrame(tick); } else if (calm) draw(); };
    cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(); bite((e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * (N + 8)); }); cv.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bite(random() * N, random() * N); } }); bake();
  }

  /* ---- what this site has written in this browser ---- */
  const keep = $('.keep');
  if (keep) {
    const NAME = { ith_stats: ['Your Study Hub scores', 'Practice scores, streaks and the topics you find hard.'], ith_bookmarks: ['Your bookmarks', 'Chapters you’ve marked in the Study Hub.'], ith_goal: ['Your study goal', 'The daily goal you set.'], ith_attempts: ['Your tests', 'The last few scores for each chapter.'], ith_wrong: ['Questions to try again', 'The ones you got wrong, kept so you can practise them.'], ith_marks: ['Your highlights', 'Lines you’ve marked in the notes.'], ith_slow: ['How your device gets on with the 3D', 'So the next page starts with the lighter version. It goes when you close the tab.'], ith_last: ['Your place', 'The last chapter you had open.'], ith_prefs: ['Your two switches', 'Less movement and plainer letters, if you’ve turned them on.'], ith_tickets: ['Your tickets', 'What you’ve picked for Talent Utsav. It goes when you close the tab.'], mm_order: ['Your Talent Utsav ticket', 'Kept so that a refresh doesn’t lose it. It goes when you close the tab.'], txn_id: ['Your payment reference', 'Shown on the confirmation page, then cleared.'], txn_ref: ['Your order reference', 'Shown on the confirmation page, then cleared.'], txn_amount: ['The amount you paid', 'Shown on the confirmation page, then cleared.'] }, all = () => { const o = []; for (const S of [localStorage, sessionStorage]) for (let i = 0; i < S.length; i++) if (/^(ith|mm_|txn_|inspire)/.test(S.key(i))) o.push([S, S.key(i)]); return o; }, b = $('[data-forget]'), none = $('.keep-none');
    const list = () => { let L = []; try { L = all(); } catch (e) {} keep.replaceChildren(...L.map(([S, k]) => { const l = d.createElement('li'), t = d.createElement('b'), c = d.createElement('code'), s = d.createElement('span'), n = NAME[k] || ['A setting', 'Left over from an earlier version of this website.']; t.textContent = n[0]; c.textContent = k + ', ' + (S.getItem(k) || '').length + ' characters'; s.textContent = n[1]; l.append(t, c, s); return l; })); none.hidden = !!L.length; b.hidden = !L.length; }; list();
    let sure = false; b.addEventListener('click', () => { if (!sure) { sure = true; b.textContent = 'Really? Press again to delete it all'; setTimeout(() => { sure = false; b.textContent = 'Delete all of it'; }, 5000); return; } all().forEach(([S, k]) => S.removeItem(k)); sure = false; b.textContent = 'Delete all of it'; list(); });
  }

  /* ---- stop or go ---- */
  const X = $('.xing');
  if (X) {
    const L = $$('ol li', X).map(l => ({ q: $('b', l).textContent, ok: l.dataset.ok === '1', a: $('span', l).textContent })), ask = $('.ask p', X), why = $('.why', X), n = $('.n', X), go = $('.btn-go', X), stop = $('.btn-stop', X), next = $('.btn-next', X); let i = 0, right = 0; X.classList.add('live');
    const show = () => { X.classList.remove('stop', 'go'); n.textContent = `${i + 1} of ${L.length}`; ask.textContent = L[i].q; why.textContent = ''; go.hidden = stop.hidden = false; next.hidden = true; };
    const pick = g => { const q = L[i], ok = g === q.ok; if (ok) right++; X.classList.add(q.ok ? 'go' : 'stop'); why.className = 'why' + (q.ok ? '' : ' no'); why.textContent = (ok ? q.ok ? 'Right. ' : 'Right, stop. ' : q.ok ? 'This one’s fine, actually. ' : 'Stop, actually. ') + q.a; go.hidden = stop.hidden = true; next.hidden = false; next.textContent = i < L.length - 1 ? 'Next' : 'Finish'; next.focus({ preventScroll: true }); };
    go.addEventListener('click', () => pick(true)); stop.addEventListener('click', () => pick(false)); next.addEventListener('click', () => { if (i === -1) { i = right = 0; show(); return; } if (++i < L.length) { show(); go.focus({ preventScroll: true }); return; } i = -1; X.classList.remove('stop'); X.classList.add('go'); n.textContent = 'All clear'; ask.textContent = right === L.length ? 'All of them. Off you go.' : `${right} out of ${L.length}. Now you know the rest.`; why.className = 'why'; why.textContent = 'Each competition’s page has its own rules too. If in doubt, ask before you send it in.'; next.textContent = 'Again'; }); show();
  }

  /* ---- pull it apart ---- */
  const pull = $('.pull input'); if (pull) pull.addEventListener('input', () => dispatchEvent(new CustomEvent('apart', { detail: pull.value / 100 })));

  /* ---- the train on the map ---- */
  const net = $('.net'), tr = net && $('.tr', net), svg = net && $('svg', net);
  if (tr && !calm) {
    const P = $$('.l', svg), LN = $$('.route', net); let k = 0, at = 0, seen = false, last = 0, want = null; LN.forEach((l, i) => ['pointerenter', 'focusin'].forEach(e => l.addEventListener(e, () => { if (i !== k) want = i; }, { passive: true })));
    const step = now => { if (!seen || innerWidth < 1101) { last = 0; return; } requestAnimationFrame(step); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const p = P[k], T = p.getTotalLength(); at += dt * 9; if (want !== null || at > T + 9) { k = want ?? (k + 1) % P.length; want = null; at = 0; return; } const a = p.getPointAtLength(Math.min(T, at)), b = p.getPointAtLength(Math.min(T, at + .4)), c = p.getPointAtLength(Math.max(0, Math.min(T, at) - 3)), s = net.clientWidth / 100, an = Math.atan2(b.y - c.y, b.x - c.x), o = Math.min(1, at / 2, Math.max(0, (T + 8 - at) / 3)); tr.style.opacity = o > .5 ? 1 : 0; tr.style.transform = `translate(${Math.round(a.x * s)}px,${Math.round(a.y * s - 9)}px) rotate(${an * 180 / PI}deg)`; };
    new IntersectionObserver(L => { const v = L[0].isIntersecting; if (v && !seen) { seen = true; requestAnimationFrame(step); } else seen = v; }).observe(net); addEventListener('resize', () => { if (seen && !last) requestAnimationFrame(step); });
  }

  /* ---- a page that isn't there ---- */
  const lost = $('[data-lost]');
  if (lost) {
    $('.skip').addEventListener('click', e => { e.preventDefault(); const m = $('#main'); m.tabIndex = -1; m.focus(); });   // addresses on this page start at the top (<base>), so a plain #main would lead to the home page
    const w = decodeURIComponent(location.pathname).split('/').pop().replace(/\.\w+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), tri = s => { const o = new Set(), t = '  ' + s + ' '; for (let i = 0; i < t.length - 2; i++) o.add(t.slice(i, i + 3)); return o; }, like = (a, b) => { const A = tri(a), B = tri(b); let n = 0; A.forEach(x => B.has(x) && n++); return 2 * n / (A.size + B.size); };
    if (w) { let best = 0, hit; $$('#map a').forEach(a => { const h = a.getAttribute('href').replace(/-/g, ' '), s = Math.max(like(w, h), like(w, a.textContent.toLowerCase())); if (s > best) { best = s; hit = a; } }); if (best > .34) { const a = d.createElement('a'); a.href = hit.getAttribute('href'); a.className = 'link'; a.textContent = hit.textContent; lost.append('Were you looking for ', a, '?'); lost.hidden = false; } }
  }
})();
