// node tools/site/study-map.mjs
// Works out which study data files each class needs and writes assets/js/study-files.js. Run it after adding or changing a file in assets/official/data/.
// It also checks that loading only those files gives a class exactly what loading everything would.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), DATA = path.join(ROOT, 'assets/official/data'), OUT = path.join(ROOT, 'assets/js/study-files.js'), BAGS = ['ITH_STUDY_Q', 'ITH_STUDY_CONTENT', 'ITH_QBANK'];
// base files first (they replace the whole list), then the numbered ones, then the extensions that add to them
const num = f => +(f.match(/-(\d+)[a-z]?(\.js|-)/) || [0, 0])[1];
const order = p => fs.readdirSync(DATA).filter(f => f.startsWith(p) && f.endsWith('.js')).sort((a, b) => /icse/.test(a) - /icse/.test(b) || /ext\d/.test(a) - /ext\d/.test(b) || num(a) - num(b) || (a < b ? -1 : 1));
const files = [...order('study-questions'), ...order('study-content'), ...order('qbank-')], src = Object.fromEntries(files.map(f => [f, fs.readFileSync(path.join(DATA, f), 'utf8')]));
const run = (w, ctx, f) => { const was = BAGS.map(b => w[b]); vm.runInContext(src[f], ctx); BAGS.forEach((b, i) => { if (was[i] && w[b] !== was[i]) w[b] = Object.assign(was[i], w[b]); }); };
const world = () => { const w = {}; w.window = w; return [w, vm.createContext(w)]; }, snap = w => { const o = {}; for (const b of BAGS) for (const k in w[b] || {}) o[b + ' ' + k] = JSON.stringify(w[b][k]); return o; };
const [w, ctx] = world(), need = {}; let was = {}; for (const f of files) { run(w, ctx, f); const now = snap(w); for (const k in now) if (now[k] !== was[k]) { const [b, g] = k.split(' ')[1].split('|'); (need[`${b}/${g}`] ||= new Set()).add(f); } was = now; }
let bad = 0; for (const c of Object.keys(need)) { const [q, x] = world(); need[c].forEach(f => run(q, x, f)); const part = snap(q), tag = c.replace('/', '|') + '|'; for (const k in was) if (k.split(' ')[1].startsWith(tag) && part[k] !== was[k]) { bad++; console.log('differs:', k); } }
if (bad) { console.error(bad, 'chapters differ. Nothing written.'); process.exit(1); }
const sort = ([a], [b]) => { const [x, m] = a.split('/'), [y, n] = b.split('/'); return x < y ? -1 : x > y ? 1 : m - n; };
fs.writeFileSync(OUT, `/* Which files in assets/official/data/ each class needs, in the order they must load. Written by tools/site/study-map.mjs: don't edit by hand. */\nwindow.ITH_STUDY_FILES = {\n${Object.entries(need).sort(sort).map(([c, L]) => `  '${c}': ${JSON.stringify([...L]).replace(/"/g, "'").replace(/,/g, ', ')}`).join(',\n')}\n};\n`);
console.log('ok:', Object.keys(need).length, 'classes,', files.length, 'files,', Object.keys(was).length, 'chapter entries checked');
