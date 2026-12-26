/* ask.js: the questions. The fox and the jackal stay at the foot of the window while the country behind them passes: a Flemish street, the dunes,
   a night at sea in a boat folded from an airmail letter, the Malabar coast, New Delhi. Every balloon pops when it has room, and whoever says it nods along.
   Without scripts, or with less movement, the two stand still beside a letterbox and all balloons are open. */
import {$, $$, calm} from './site.js'; import {Guide} from './guide.js';
if (!calm) {
  const root = document.documentElement, road = $('.road'), near = $$('.near', road), far = $('.far', road), sea = $$('.sea', road), sky = $('.sky'), boats = $$('.boat', road), scenes = $$('.sc'), last = $('.talk .last'), bals = $$('.bal'), moon = $('img', sky);
  const lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  /* where the walk stands at the start and at the end of each scene, in heights of the stage */
  const IN = [1.45, 5.15, 12, 20.9, 27.4], OUT = [2.75, 6.75, 17.2, 22.9, 28.8], END = 29.6, SHIP = [11.1, 19.1]; let KEEL = .16;
  const A = [{e: $('.fox', road), s: -1}, {e: $('.jackal', road), s: 1}].map(a => ({...a, say: 0, run: 0, go: false}));
  let W = 1, H = 1, R = 1, K = [], c = 0, v = 0, ph = 0, t = 0, dusk = 0, inside = false, old = performance.now(), bird = null, bw = 1, side = .29;
  /* a balanced question is narrower than its box: let the balloon close round the words */
  const hug = () => { const Q = $$('.bal.f'), T = $('.talk'); T.classList.add('flat'); Q.forEach(q => { q.style.width = ''; }); const w = Q.map(q => { const g = document.createRange(); g.selectNodeContents(q.lastChild); const b = g.getClientRects(), k = q.offsetWidth / (q.getBoundingClientRect().width || q.offsetWidth); if (!b.length) return 0; return Math.ceil((Math.max(...[...b].map(x => x.right)) - Math.min(...[...b].map(x => x.left))) * k); }); Q.forEach((q, i) => { if (w[i]) { const s = getComputedStyle(q); q.style.width = `${w[i] + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight) + 3}px`; } }); T.classList.remove('flat'); };
  const lay = () => {
    hug();
    W = innerWidth; H = innerHeight; R = road.offsetHeight / 1.9; bw = boats[0].offsetWidth; KEEL = parseFloat(getComputedStyle(road).getPropertyValue('--keel')); side = matchMedia('(max-width:819px),(max-aspect-ratio:82/100)').matches ? .33 : .29;
    const y = e => e.getBoundingClientRect().top + scrollY; K = [[0, 0]];
    scenes.forEach((s, i) => { const a = Math.max(y(s) - .5 * H, 1), b = y(scenes[i + 1] || last); K.push([a, IN[i]], [Math.max(a + 1, b - 1.05 * H), OUT[i]]); });
    K.push([Math.max(K[K.length - 1][0] + 1, Math.min(y(last) - .2 * H, root.scrollHeight - H)), END]);
  };
  const at = s => { let i = 1; while (i < K.length - 1 && K[i][0] < s) i++; const [a, x] = K[i - 1], [b, z] = K[i]; return lerp(x, z, cl((s - a) / (b - a))); };
  lay(); root.classList.add('live'); c = at(scrollY); addEventListener('resize', lay); addEventListener('load', lay); if (document.fonts) document.fonts.ready.then(lay); $('.all').addEventListener('toggle', lay);

  const pop = b => { if (b.classList.contains('pop')) return; b.classList.add('pop'); A[b.classList.contains('j') ? 1 : 0].say = 1.15; };
  const io = new IntersectionObserver(L => L.filter(e => e.isIntersecting).forEach((e, i) => { io.unobserve(e.target); setTimeout(pop, i * 170, e.target); }), {rootMargin: `0px 0px ${-Math.round(R * 1.12)}px 0px`, threshold: .3});
  bals.forEach(b => { io.observe(b); b.addEventListener('focusin', () => pop(b)); });
  /* the last words wait until they are clear of the roofs */
  const up = e => { end.unobserve(e); e.classList.add('up'); }, end = new IntersectionObserver(L => L.filter(e => e.isIntersecting).forEach(e => up(e.target)), {rootMargin: `0px 0px ${-Math.round(R * 1.12)}px 0px`, threshold: .9});
  [...last.children].forEach(e => { end.observe(e); e.addEventListener('focusin', () => up(e)); });

  /* what the bird can sit on: near things (place, height) or, at sea, the peak of the boat */
  const PERCH = [[-1, 3.9, 2.1, 1.215], [3.9, 9.4, 6.12, .985], [9.4, 19.3, null, 0], [19.3, 25, 20.72, 1.60], [25, 99, 28.15, 1.215]];
  const frame = now => {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - old) / 1000 || .016); old = now; t += dt;
    const r = road.getBoundingClientRect(); if (r.top > H + 40 || r.bottom < -40) { if (bird) bird.c.style.visibility = 'hidden'; return; }
    const g = at(scrollY), c0 = c; c += (g - c) * (1 - Math.exp(-dt * 5)); if (Math.abs(g - c) < .0005) c = g; v = lerp(v, (c - c0) / dt, Math.min(1, dt * 9)); ph += Math.abs(c - c0) * 7.6;
    for (const n of near) n.style.transform = `translate3d(${(-c * R).toFixed(2)}px,0,0)`; far.style.transform = `translate3d(${(-c * R * .5).toFixed(2)}px,0,0)`;
    /* on board, from the dunes to the beach */
    const b = ss(SHIP[0] - .75, SHIP[0] - .1, c) * (1 - ss(SHIP[1] + .1, SHIP[1] + .8, c)), hop = 4 * b * (1 - b), heave = Math.sin(t * 1.7 + 1), aboard = c > SHIP[0] - 4 && c < SHIP[1] + 4;
    const bx = c < SHIP[0] ? (SHIP[0] - c) * R : c > SHIP[1] ? (SHIP[1] - c) * R : 0, tilt = Math.sin(t * 1.15) * 1.7 + cl(v, -3, 3) * -.9;
    for (const e of boats) { e.style.visibility = aboard ? 'visible' : 'hidden'; if (aboard) e.style.transform = `translate3d(${bx.toFixed(1)}px,${(heave * R * .014).toFixed(1)}px,0) rotate(${tilt.toFixed(2)}deg)`; }
    for (const e of sea) e.style.setProperty('--wx', `${(-t * 11 % 100000).toFixed(1)}px`);
    const n = ss(8.9, 12.2, c) * (1 - ss(17.4, 20.2, c));
    if (Math.abs(n - dusk) > .0005 || n > 0) { dusk = n; sky.style.opacity = n.toFixed(3); sky.style.visibility = n > .004 ? 'visible' : 'hidden'; moon.style.transform = `translate(${((c - 14.5) * -1.6).toFixed(2)}vw,${((1 - n) * 46).toFixed(2)}vh) rotate(${((c - 14.5) * 1.6).toFixed(1)}deg)`; }
    if ((b > .5) !== inside) { inside = b > .5; road.classList.toggle('aboard', inside); }
    /* the two of them */
    const amid = bw * .265, up = R * (KEEL - .285) + bw * .1815 - A[0].e.offsetHeight * .36, step = Math.min(1, Math.abs(v) * 1.7);
    A.forEach((a, i) => {
      const x = a.s * lerp(W * side, amid, b), walk = Math.abs(Math.sin(ph + i * 1.3)) * .055 * step * (1 - b), idle = Math.sin(t * 1.5 + i * 2) * .5; a.say = Math.max(0, a.say - dt);
      const nod = a.say > 0 ? Math.sin(a.say * 17) * 4.2 * Math.min(1, a.say * 3) : 0, y = b > .5 ? heave * .014 * R : 0;
      a.e.style.transform = `translate3d(${x.toFixed(1)}px,${(y - up * b - R * (walk + hop * .42)).toFixed(1)}px,0) rotate(${(Math.sin(ph + i * 1.3) * 2.6 * step * (1 - b) + nod * a.s + idle + tilt * b * .8).toFixed(2)}deg)`;
      /* a real run only when the country flies past */
      const fast = Math.abs(v) > 1.5 && b < .1; a.run = fast ? Math.min(.35, a.run + dt) : Math.max(0, a.run - dt * .55); const go = a.go ? a.run > .02 : a.run > .12; if (go !== a.go) { a.go = go; a.e.classList.toggle('go', go); }
    });
    if (bird) {
      const P = PERCH.find(p => c >= p[0] && c < p[1]) || PERCH[0]; let X, Y;
      if (P[2] === null) { const h = bw * 445 / 900; X = W / 2 + bx + tilt * h * .012; Y = r.bottom - R * KEEL - h * .905 + heave * R * .014; } else { X = W / 2 + (P[2] - c) * R; Y = r.bottom - P[3] * R; }
      bird.aim(X, Y + 3, {sit: true, left: X > W / 2}); bird.c.style.visibility = ''; bird.tick(dt);
    }
  };
  requestAnimationFrame(frame);
  new Guide({size: innerWidth < 700 ? 56 : 76}).start().then(g => { bird = g; g.hop(innerWidth * .92, -90); g.c.style.zIndex = 6; }).catch(() => {});
  window.ask = {get c() { return c; }, get K() { return K; }};
}
