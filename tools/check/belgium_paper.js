// node tools/check/run.js "node tools/check/belgium_paper.js [names or 0/3]" : prints the Belgian pages, counts the sheets, looks for texts that would be missing on paper,
// and checks that the page is back where you were afterwards. An embassy prints things, and a page that scrolls through scenes can easily turn into fifty empty sheets.
const { chromium } = require('playwright');
const U = 'http://localhost:8099/belgium/', arg = process.argv[2] || '', [k, K] = /^\d+\/\d+$/.test(arg) ? arg.split('/').map(Number) : [0, 1], only = K === 1 && !/^\d/.test(arg) ? arg : '';
const SHEETS = { index: [4, 8], history: [4, 6], collaboration: [3, 3], competitions: [4, 6], 'field-guide': [4, 6], stories: [10, 10], rules: [1, 1], questions: [2, 2], credits: [5, 7], confirmed: [1, 1] };
/* left out on purpose: what only makes sense on a screen */
const SCREEN = '.row,.btn,.lnk,.go,.hint,.act,.last,.skip,.nojs,[hidden]:not(.pin>div),nosc' + 'ript,script,dialog,.vh,button,.snap,[role=status],[aria-hidden=true],.live-only,.tag,.map,.bye,.urn,.chp .first,.askp .all,.boards,.above,.wait2,.inked,.loom,.ten,.tb,.hang,.pin p:has(>a:only-child),.home .cert .back,.home .say h3+p:not(.topic):not(.couplet),.home .sky.end,.home .pick,.home .nm,.home [data-st=music] .b,.home :is([data-st=poetry],[data-st=speaking]) small,.home .asked .lede';
const letter = { name: 'Asha Example', grade: 'Class 8', grades: '', school: 'Example Public School', city: 'Raipur, Chhattisgarh', email: 'parent@example.com', phone: '98765 43210', tname: '', temail: '', tphone: '', same: false };
const posted = { at: Date.now(), mode: 'me', letter, items: [{ id: 'day-one', n: 2 }], price: { sub: 1000, heads: 2, school: 0, cut: 0, total: 1000 }, trial: true };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
  const one = async n => {
    const c = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage(), out = []; p.setDefaultTimeout(60000); p.on('pageerror', e => out.push('ERROR ' + e.message.slice(0, 200)));
    if (n === 'confirmed') await c.addInitScript(o => sessionStorage.setItem('ith_posted', JSON.stringify(o)), posted);
    await p.goto(U + (n === 'index' ? '?move' : n === 'history' ? 'history?move' : n), { waitUntil: 'load' }); await p.waitForTimeout(1500);
    const now = () => p.evaluate(() => [Math.round(scrollY), document.documentElement.className]);
    /* where the page stands once it has come to rest: the same place and the same state five times in a row */
    const rest = async () => { let a = await now(), same = 0; for (let i = 0; i < 60 && same < 5; i++) { await p.waitForTimeout(200); const z = await now(); same = String(z) === String(a) ? same + 1 : 0; a = z; } return a; };
    await p.evaluate(() => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * .4, behavior: 'instant' })); await p.waitForTimeout(500); const was = await rest();
    const pdf = await p.pdf({ format: 'A4', margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' } }), sheets = (pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) || []).length, [lo, hi] = SHEETS[n]; if (sheets < lo || sheets > hi) out.push(`${sheets} sheets, expected ${lo === hi ? lo : lo + ' to ' + hi}`);
    await p.waitForTimeout(300); const is = await rest(); if (Math.abs(is[0] - was[0]) > 4) out.push(`after printing the page stands at ${is[0]} and not at ${was[0]}`); if (is[1] !== was[1]) out.push(`after printing the page is "${is[1]}" and not "${was[1]}"`);
    await p.evaluate(() => dispatchEvent(new Event('beforeprint'))); await p.emulateMedia({ media: 'print' }); await p.waitForTimeout(2600);
    const gone = await p.evaluate(SCREEN => [...document.querySelectorAll('main :is(h1,h2,h3,h4,p,li,dt,dd,figcaption,small)')].filter(e => { const t = e.textContent.trim(); if (!t || e.querySelector('p,li,h2,h3,h4,dl') || e.closest(SCREEN)) return false; let o = 1, off = false; for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden') off = true; o *= +s.opacity; } const r = e.getBoundingClientRect(); return off || o < .9 || r.width < 2 || r.height < 2; }).map(e => `${e.tagName} "${e.textContent.trim().slice(0, 40)}"`), SCREEN);
    if (gone.length) out.push(`${gone.length} texts missing on paper: ` + gone.slice(0, 8).join(' | ')); const last = await p.evaluate(() => { const e = document.querySelector('.foot'); return e && getComputedStyle(e).display !== 'none' && /Curiosity Exchange/.test(e.innerText); }); if (!last) out.push('the last line is missing');
    if (out.length) { bad++; console.log(`${n}\n   ${out.join('\n   ')}`); } else console.log(`ok   ${n}: ${sheets} sheet${sheets === 1 ? '' : 's'}`); await c.close();
  };
  for (const n of Object.keys(SHEETS).filter((n, i) => only ? only.split(',').includes(n) : i % K === k)) try { await one(n); } catch (e) { bad++; console.log(n, 'FAILED', e.message.slice(0, 300)); }
  await b.close(); process.exit(bad ? 1 : 0);
})();
