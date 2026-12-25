// The home page where the 3D ride can't run: slow phones, old computers, no JavaScript. Each stop shows a picture of its island instead.
//   node tools/check/run.js "node tools/check/home.js 390x844"
const { chromium } = require('playwright'), [W, H] = process.argv[2].split('x').map(Number), U = 'http://localhost:8099/', IDS = ['start', 'science', 'maths', 'writing', 'art', 'coding', 'quiz', 'ideas', 'speaking', 'utsav'];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (n, v, got) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + n + (v ? '' : '  got ' + JSON.stringify(got))); };
  const open = async (o = {}) => { const c = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: W < 700, ...o }), p = await c.newPage(); p.pics = []; p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('requestfinished', r => { const x = /still\/(\w+)\.webp/.exec(r.url()); if (x) p.pics.push(x[1]); });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; }); await p.goto(U, { waitUntil: 'load' }); return p; };
  const p = await open(); await p.waitForFunction(() => document.body.classList.contains('flat')); await p.waitForTimeout(500); ok('two pictures at the start, not ten', p.pics.length === 2 && p.pics.includes('hero') && p.pics.includes('science'), p.pics);
  for (const id of IDS) { await p.evaluate(id => scrollTo({ top: document.getElementById(id).offsetTop, behavior: 'instant' }), id);
    const seen = await p.waitForFunction(id => { const s = document.getElementById(id), h = s.querySelector('h1, h2'), r = h.getBoundingClientRect(); return /still\//.test(getComputedStyle(s).backgroundImage) && s.classList.contains('in') && r.width > 40 && getComputedStyle(h).visibility === 'visible'; }, id, { timeout: 4000 }).then(() => true, () => false); ok(id + ': picture and words', seen); }
  ok('each picture once', new Set(p.pics).size === 10 && p.pics.length === 10, p.pics); ok('no errors', !p.errs.length, p.errs);
  const z = await open({ javaScriptEnabled: false }); await z.waitForTimeout(400); ok('without JavaScript all ten are there', z.pics.length === 10, z.pics);
  await b.close(); console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
})();
