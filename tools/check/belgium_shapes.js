// node tools/check/run.js "node tools/check/belgium_shapes.js 1024x768 844x390" : do the words of the moving pages still have their place when the window has another shape?
// Start page and history page: every text whole inside the window, clear of the names on the pictures, of the thread's knots and of the buttons in the corner. Field guide: the text beside each house fits its three floors.
// Competitions: the vase in the corner stays clear of the words. Run it after making a text longer.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), B = path.join(__dirname, '..', '..', 'belgium'), U = 'http://localhost:8099/belgium/', sizes = process.argv.slice(2).filter(x => /^\d+x\d+$/.test(x));
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
  for (const size of sizes) {
    const [width, height] = size.split('x').map(Number), touch = width < 1000 && (width < 900 || height > width), c = await b.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch }), out = [];
    await c.addInitScript(() => localStorage.setItem('ith_vase', JSON.stringify({ mode: 'me', n: { 'a-thousand-flowers': 1, 'the-next-praline': 2 } })));
    /* only the places matter here, so the scenes are drawn as coarse as possible */
    await c.route('**/js/story.js', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(B + '/js/story.js', 'utf8').replace('this.scale = 1;', 'this.scale = .12;') }));
    const open = async n => { const p = await c.newPage(); p.setDefaultTimeout(40000); p.on('pageerror', e => out.push(n + ': ' + e.message)); await p.goto(U + n, { waitUntil: 'load' }); return p; };

    let p; for (const page of ['?move', 'history?move']) { p = await open(page); await p.waitForFunction(() => window.exchange && window.exchange.S && document.documentElement.classList.contains('live'));
    out.push(...await p.evaluate(async () => {
      const S = exchange.S, bad = [], wait = ms => new Promise(r => setTimeout(r, ms)); S.stop(); const style = document.createElement('style'); style.textContent = '*{transition:none!important}'; document.head.append(style);
      const box = e => { const R = [...e.querySelectorAll('h1,h2,h3,p,a,button,small,b')].flatMap(x => [...x.getClientRects()]).filter(r => r.width > 2 && r.height > 2); return R.length ? [Math.min(...R.map(r => r.left)), Math.min(...R.map(r => r.top)), Math.max(...R.map(r => r.right)), Math.max(...R.map(r => r.bottom))] : null; };
      const seen = e => { let o = 1; for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden') return false; o *= +s.opacity; } return o > .3; };
      const hits = (a, r, g = 2) => a && r.width > 2 && Math.min(a[2], r.right) - Math.max(a[0], r.left) > g && Math.min(a[3], r.bottom) - Math.max(a[1], r.top) > g;
      for (let i = 0; i < S.beats.length; i++) { await Promise.all([S.load(i), i + 1 < S.beats.length ? S.load(i + 1) : 0]); for (const x of S.beats[i].filter(x => !x.at)) {
        const a = Math.max(0, x.a), z = Math.min(1, x.b); for (const u of [.3, .5, .72]) { const t = a + (z - a) * u, y = S.top[i] + S.len[i] * t; scrollTo({ top: y, behavior: 'instant' }); S.state.v = 0; S.seek(y, 8 + t * 3); await wait(30); S.seek(y, 8 + t * 3);
          const q = box(x.el), name = `${/history/.test(location.href) ? 'history' : 'start page'}, scene ${i}, "${(x.el.querySelector('h1,h2,h3,p') || x.el).textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}"`; if (!q) { bad.push(name + ' has no words'); break; } if (q[0] < 2 || q[2] > innerWidth - 2) bad.push(`${name} is cut off at the side`); if (q[1] < 2 || q[3] > innerHeight - 2) bad.push(`${name} leaves the window by ${Math.round(Math.max(-q[1], q[3] - innerHeight))} px`);
          for (const e of document.querySelectorAll('.pin.on,.knots a,.helm')) if (seen(e) && [e, ...e.querySelectorAll('*')].some(k => k.childElementCount === 0 && k.textContent.trim() && seen(k) && hits(q, k.getBoundingClientRect()))) bad.push(`${name} lies under "${e.textContent.trim().slice(0, 20)}"`);
          for (const o of S.beats[i]) if (o !== x && !o.at && o.on && +o.el.style.getPropertyValue('--k') > .5) { const w = box(o.el); if (w && hits(q, { left: w[0], top: w[1], right: w[2], bottom: w[3], width: w[2] - w[0] })) bad.push(`${name} and "${o.el.textContent.trim().slice(0, 20)}" are in one place`); }
        } } }
      return [...new Set(bad)];
    })); await p.close(); }

    p = await open('field-guide'); await p.waitForTimeout(700); out.push(...await p.evaluate(() => { if (!document.documentElement.classList.contains('wide')) return []; const bad = []; document.querySelectorAll('.hs').forEach(e => { const s = e.querySelector('.sh'), hd = e.querySelector('.hd'), N = [...e.querySelectorAll('.nt')], top = s.offsetTop + hd.offsetTop, n = `field guide, "${e.querySelector('h2').textContent}"`; if (top < 2) bad.push(`${n} begins ${2 - top} px too high`); if (hd.offsetTop + hd.offsetHeight - N[0].offsetTop > 6) bad.push(n + ': the introduction runs into the first note'); N.forEach(q => q.offsetHeight > innerHeight * .2 + 7 && bad.push(`${n}: "${q.querySelector('h3').textContent}" is too long`)); }); return bad; })); await p.close();

    p = await open('competitions'); await p.waitForTimeout(700); out.push(...await p.evaluate(() => { const v = document.querySelector('.crn .lb').getBoundingClientRect(); if (innerWidth < 820) return []; return [...document.querySelectorAll('.pk:not(.r) .tx')].filter(e => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()].some(x => x.width && x.right > v.left + 2 && x.right - x.left < e.clientWidth - 1); }).map(e => `competitions: "${e.querySelector('h3').textContent}" runs into the vase in the corner`); })); await p.close();
    console.log(`${out.length ? 'FAIL' : 'ok  '} ${size}${out.map(x => '\n     ' + x).join('')}`); bad += out.length; await c.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
