// Takes the still pictures that stand in for the islands (no JavaScript, no WebGL, data saver, slow phones).
//
//   node tools/check/run.js "node tools/site/stills.mjs d_wish hero"        a few, by file name
//   node tools/check/run.js "node tools/site/stills.mjs all"                all of them (slow without a graphics card)
//
// Run it after baking an island again. Pictures are 1600 x 900, in assets/world/still/. Needs Playwright.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), OUT = process.env.OUT || path.join(R, 'assets/world/still'), site = 'http://localhost:8099/';
const HOME = ['hero', 'science', 'maths', 'writing', 'art', 'coding', 'quiz', 'ideas', 'speaking', 'utsav'], all = fs.readdirSync(path.join(R, 'assets/world/still')).map(f => f.replace('.webp', '')), want = process.argv[2] === 'all' ? all : process.argv.slice(2);

// which page shows a small island: the one that uses it in its own light, if there is one
const page = name => { const s = name.replace(/^d_/, ''), L = fs.readdirSync(R).filter(f => f.endsWith('.html')).map(f => [f, fs.readFileSync(path.join(R, f), 'utf8').match(new RegExp(`<[^>]*data-scene="${s}"[^>]*>`))]).filter(x => x[1]); return (L.find(x => !/data-(env|cast|yaw|w|sx)=/.test(x[1][0])) || L[0] || [])[0]; };

const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const name of want) {
  const i = HOME.indexOf(name), url = i < 0 ? page(name) : 'index.html'; if (!url) { console.log(name, 'is not on any page'); continue; }
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('pageerror', e => console.log(name, e.message));
  await p.addInitScript(() => { window.ITH_KEEP_3D = true; });
  // the title in the sky is words, and the page already has those
  await p.route(/assets\/js\/ride\.js/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(R, 'assets/js/ride.js'), 'utf8') + '\nRide.prototype.drawTitle = () => {};' }));
  await p.goto(site + url); await p.waitForSelector(i < 0 ? '.dio.on' : '.ride.on', { timeout: 90000 });
  await p.addStyleTag({ content: 'body *, .dio::after { visibility: hidden !important; } canvas:not(.petals), .dio, .ride { visibility: visible !important; }' });
  if (i > 0) await p.evaluate(i => { const s = document.querySelectorAll('.stop')[i]; scrollTo({ top: s.offsetTop + s.offsetHeight * .1, behavior: 'instant' }); }, i);
  // everybody has to have arrived: count frames, since a slow machine draws few of them
  await p.evaluate(() => new Promise(done => { let n = 0; requestAnimationFrame(function f() { ++n < 90 ? requestAnimationFrame(f) : done(); }); }));
  const png = (await p.screenshot()).toString('base64'); await p.close();
  const q = await b.newPage(), webp = await q.evaluate(async s => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/webp', .82).split(',')[1]; }, png); await q.close();
  fs.writeFileSync(path.join(OUT, name + '.webp'), Buffer.from(webp, 'base64')); console.log(name, 'from', url, Math.round(webp.length * .75 / 1024) + ' KB');
}
await b.close();
