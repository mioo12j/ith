/* node pen.mjs <things|journey|loom|rooms> <folder> [name …] : draws with belgium/js/burin.js in a browser and writes <folder>/<name>.png (ink and wash, no paper yet). draw.py calls this and does the rest */
import {createRequire} from 'node:module'; import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'; import {dirname, join} from 'node:path'; import {fileURLToPath} from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), site = join(here, '../..'), [set, out, ...names] = process.argv.slice(2), {chromium} = createRequire(import.meta.url)('playwright'); mkdirSync(out, {recursive: true});
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERROR', e.message));
await p.route('**/*', r => { const f = new URL(r.request().url()).pathname.slice(1); if (!f) return r.fulfill({contentType: 'text/html', body: '<!doctype html><title>pen</title>'}); r.fulfill({contentType: f.endsWith('.js') ? 'text/javascript' : 'font/woff2', body: readFileSync(f === 'burin.js' ? join(site, 'belgium/js/burin.js') : f.startsWith('belgium/') ? join(site, f) : join(here, f))}); });
await p.goto('http://pen.local/'); const save = (n, d) => { writeFileSync(join(out, n + '.png'), Buffer.from(d.split(',')[1], 'base64')); console.log('drawn', n); };
if (names[0] === 'pave') for (const k of ['cob', 'slab']) save('p-' + k, await p.evaluate(async k => (await import('/rooms.js')).pave(k), k));
else for (const [n, d] of await p.evaluate(async ([s, n]) => (await import(`/${s}.js`)).run(n), [set, names])) save(n, d);
await b.close();
