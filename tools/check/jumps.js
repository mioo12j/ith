// Does anything jump while a page loads and is scrolled? Adds up the layout shifts the browser reports (Google's "CLS", which should stay below 0.1).
//   node tools/check/run.js "node tools/check/jumps.js 390x844 0/2" "node tools/check/jumps.js 390x844 1/2"      a size and a part
//   node tools/check/run.js "node tools/check/jumps.js 390x844 0/1 index 3d"                                       words from the names of the pages, and the 3D version (slow here)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), [size = '390x844', part = '0/1', only, mode] = process.argv.slice(2), [W, H] = size.split('x').map(Number), [k, K] = part.split('/').map(Number);
const pages = fs.readdirSync(R).filter(f => f.endsWith('.html') && !/^(StudentPortal|talents)\.html$/.test(f) && (!only || new RegExp(only).test(f))).sort().filter((_, i) => i % K === k);
const watch = deep => {
  if (deep) window.ITH_KEEP_3D = true; else { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : get.call(this, t, ...a); }; }
  window.jumps = []; const name = n => { n = n && n.nodeType === 3 ? n.parentNode : n; return n ? n.nodeName.toLowerCase() + (n.id ? '#' + n.id : n.className && n.className.split ? '.' + n.className.split(' ')[0] : '') : '?'; };
  new PerformanceObserver(L => L.getEntries().forEach(e => { if (!e.hadRecentInput) jumps.push({ v: e.value, y: Math.round(scrollY), what: e.sources.slice(0, 3).map(s => `${name(s.node)} ${Math.round(s.previousRect.y)}→${Math.round(s.currentRect.y)}, ${Math.round(s.previousRect.height)}→${Math.round(s.currentRect.height)} high`) }); })).observe({ type: 'layout-shift', buffered: true });
};
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), left = pages.slice(); let bad = 0, most = 0;
  await Promise.all([0, 1].map(async () => { while (left.length) { const f = left.shift(), c = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: W < 700 }), p = await c.newPage(); await p.addInitScript(watch, mode === '3d'); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
    await p.route(/\.woff2/, async r => { await new Promise(f => setTimeout(f, 600)); await r.continue().catch(() => {}); });   /* fonts arrive late, as they do on a phone network */
    await p.goto('http://localhost:8099/' + f, { waitUntil: 'load' }); await p.waitForTimeout(500); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    for (let y = 0; y < Math.min(await p.evaluate(() => document.documentElement.scrollHeight), H * 40); y += H * .7) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(90); }
    const J = await p.evaluate(() => jumps), sum = J.reduce((a, j) => a + j.v, 0); most = Math.max(most, sum); if (sum >= .1) { bad++; console.log(f, sum.toFixed(3)); J.sort((a, b) => b.v - a.v).slice(0, 3).forEach(j => console.log(`   ${j.v.toFixed(3)} at ${j.y}: ${j.what.join(' | ')}`)); } await c.close(); } }));
  console.log(`${pages.length} pages at ${size}, part ${part}: ${bad ? bad + (bad === 1 ? ' jumps' : ' jump') : 'nothing jumps'}, the most ${most.toFixed(3)}`); await b.close(); process.exit(bad ? 1 : 0);
})();
