// The checks. They need Playwright (npm i -g playwright, or have it on NODE_PATH); the site itself needs nothing.
//
//   node tools/check/run.js                    everything, as many at a time as there are cores (four: about eight minutes)
//   node tools/check/run.js pages              one group, or several: heads, pages, forms, study, belgium
//   node tools/check/run.js "node ..." "..."   any commands
//   node tools/check/run.js serve              nothing but the site, until you press Ctrl+C
//
// The site is served on http://localhost:8099 while they run, the way Cloudflare Pages serves it.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process'), R = path.join(__dirname, '..', '..');
const parts = (size, mode = '') => [0, 1, 2, 3].map(i => `node tools/check/pages.js ${size} ${i}/4 ${mode}`.trim());
const share = (size, K, mode = '') => Array.from({ length: K }, (_, i) => `node tools/check/belgium.js ${size} ${i}/${K} ${mode}`.trim());
const GROUPS = {   // the long ones first, so that nobody waits for them at the end
  belgium: [...share('1280x720', 5), ...share('390x844', 5), ...share('820x1180', 3, 'calm'), ...share('360x640', 3, 'flat'), ...share('1440x900', 2, 'nojs'), ...['1024x768 844x390 2560x1080', '960x950 1180x820 667x375', '1280x800 375x667 1920x940', '1366x657 360x800 820x1180'].map(x => 'node tools/check/belgium_shapes.js ' + x), ...['walk', 'pay', 'school', 'trouble', 'quiet', 'server'].map(x => 'node tools/check/exchange.js ' + x), ...[0, 1, 2].map(i => `node tools/check/belgium_paper.js ${i}/3`), 'python3 tools/check/belgium_files.py', 'python3 tools/site/belgium.py --check'],
  study: ['node tools/check/arena.js', "node tools/check/study.js 'routes|turning|tools|cards|match|home'", "node tools/check/study.js 'test|paper|offline|plain|phone'"],
  forms: ['tickets', 'results', 'ticket'].map(x => `node tools/check/${x}.js`),
  pages: [...parts('1440x900'), ...parts('375x812'), ...parts('375x812', 'calm'), ...parts('1440x900', 'nojs'), 'node tools/check/home.js 390x844', 'node tools/check/home.js 1440x900', ...['390x844 0/2', '390x844 1/2', '1440x900 0/2', '1440x900 1/2'].map(x => 'node tools/check/jumps.js ' + x)],
  heads: ['python3 tools/check/heads.py', 'python3 tools/site/stamp.py --check', 'node tools/check-prices.mjs', 'node tools/site/check-papers.mjs 1'],
};
const T = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', bin: 'application/octet-stream', xml: 'application/xml', txt: 'text/plain; charset=utf-8', pdf: 'application/pdf' };
const S = http.createServer((q, r) => {
  let u; try { u = decodeURIComponent(q.url.split(/[?#]/)[0]); } catch { r.writeHead(400); return r.end(); }
  let f = path.normalize(path.join(R, u)); if (!f.startsWith(R)) { r.writeHead(403); return r.end(); }
  if (/\.html$/.test(u) && fs.existsSync(f)) { r.writeHead(308, { location: u.replace(/(^|\/)index\.html$|\.html$/, '$1') + (q.url.includes('?') ? q.url.slice(q.url.indexOf('?')) : '') }); return r.end(); }   // /about.html is sent to /about
  if (u.endsWith('/')) f = path.join(f, 'index.html'); if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': e ? T.html : T[f.split('.').pop()] || T.bin, 'cache-control': 'no-store' }); r.end(e ? fs.readFileSync(path.join(R, '404.html')) : d); });
});
S.on('error', e => { console.log('Port 8099:', e.message); process.exit(1); });
S.listen(8099, async () => {
  const a = process.argv.slice(2); if (a[0] === 'serve') return console.log('The site is at http://localhost:8099 until you press Ctrl+C');
  const jobs = a.length ? a.flatMap(x => GROUPS[x] || x) : Object.values(GROUPS).flat(), bad = [], t0 = Date.now();
  const one = c => new Promise(done => {
    const p = spawn('sh', ['-c', c], { cwd: R }), t = Date.now(); let s = ''; p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d);
    p.on('close', n => { if (n) bad.push(c); const quiet = s.split('\n').filter(l => !/^ok\b/.test(l)).join('\n').trim(); console.log(`$ ${c}   ${Math.round((Date.now() - t) / 1000)} s\n${quiet}${n ? '\n(exit ' + n + ')' : ''}\n`); done(); });
  });
  await Promise.all(Array.from({ length: Math.max(2, Math.min(6, os.cpus().length)) }, async () => { while (jobs.length) await one(jobs.shift()); }));   // as many at a time as the computer has cores
  console.log(bad.length ? 'Something to look at in:\n  ' + bad.join('\n  ') : 'Everything passed', `(${Math.round((Date.now() - t0) / 1000)} s)`); S.close(); process.exit(bad.length ? 1 : 0);
});
