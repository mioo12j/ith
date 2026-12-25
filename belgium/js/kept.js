/* kept.js: the confirmation. Above, your flowers land in the carpet; below, the answer unrolls. The letter was put together by seal.js and lives in this tab only. */
import {$, $$, calm, el, say} from './site.js'; import {basket} from './basket.js'; import {PROGRAMME as P, FIND, rupees} from './programme.js'; import {FLOWER} from './vase.js'; import {stamp, postmark, today} from './envelope.js';
const o = basket.posted.get(), root = document.documentElement, WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], word = n => WORD[n] || String(n), Cap = t => t[0].toUpperCase() + t.slice(1), items = o && Array.isArray(o.items) ? o.items.map(i => ({...i, c: FIND.get(i.id)})).filter(i => i.c && i.n > 0) : [];
if (!items.length) { $('#nil').hidden = false; $('#kept').hidden = true; } else show();

function show() {
  const v = o.letter || {}, q = o.price || {heads: 0, total: 0}, n = items.length, many = n > 1, day = new Date(o.at || Date.now()), date = day.toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'}), trial = !!o.trial;
  $('#kept h1').textContent = many ? 'Your flowers are in the carpet.' : 'Your flower is in the carpet.'; document.title = (many ? 'Your flowers are' : 'Your flower is') + ' in the carpet: The Curiosity Exchange';
  $('#kept .lede').textContent = trial ? 'This is how it will look when registration opens. Nothing was sent today, and nobody paid.' : `${Cap(word(q.heads))} ${q.heads === 1 ? 'student' : 'students'}, ${word(n)} ${many ? 'competitions' : 'competition'}. There’s a reply for you further down, and it’s worth keeping.`;
  /* ---- the reply ---- */
  const name = String(v.name || '').trim(), hello = o.mode === 'school' ? name : name.split(/\s+/)[0]; $('#hello').textContent = `Dear ${hello || 'friend'},`; $('#date').textContent = date;
  const st = $('.row-s'); items.forEach((it, i) => st.append(stamp(it, i))); st.append(postmark(trial ? 'REHEARSAL' : 'NEW DELHI · BRUSSELS', today(o.at))); st.dataset.n = n;
  $('.goes').append(...items.map(it => { const li = el('li'); li.append(el('span', '', it.c.name), el('b', '', `${it.n} ${it.n === 1 ? 'student' : 'students'}`)); return li; }));
  const D = $('.paid'), row = (a, ...b) => { const d = el('div'), dd = el('dd'); dd.append(...b); d.append(el('dt', '', a), dd); D.append(d); }; row(trial ? 'It would have cost' : 'Paid', rupees(q.total)); if (q.school) row('School saving', '−' + rupees(q.school));
  if (trial) row('Reference', 'none, this was a rehearsal'); else { const b = el('button', 'lnk', 'Copy', {type: 'button'}); b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(o.txn); b.textContent = 'Copied'; say('Copied.'); } catch (e) { getSelection().selectAllChildren($('.ref')); b.textContent = 'Selected'; } setTimeout(() => { b.textContent = 'Copy'; }, 1800); }); row('Payment reference', el('span', 'ref', o.txn || 'on its way to you by email'), ...(o.txn ? [' ', b] : [])); if (o.order) row('Order', el('span', '', o.order)); }
  row(o.mode === 'school' ? 'School' : 'From', [name, o.mode === 'school' ? '' : v.grade, v.school, v.city].filter(Boolean).join(', '));
  $$('.mail').forEach(e => { e.textContent = v.email || 'your email address'; }); $('.wait').hidden = trial || o.ok === true; $$('.if-trial').forEach(e => { e.hidden = !trial; });
  $$('[data-print]').forEach(b => b.addEventListener('click', () => print()));
  /* the flowers have moved from the vase to the carpet, and the letter is on its way */
  if (!o.seen) { basket.posted.set({...o, seen: true}); basket.empty(); basket.letter.set(null); }

  /* ---- the carpet ---- */
  const hero = $('.above'), canvas = $('canvas', hero), lie = el('div', 'strewn', undefined, {'aria-hidden': 'true'}); lie.append(...items.map((i, k) => { const F = FLOWER[i.c.flower], im = el('img', '', undefined, {src: `art/cut/f-${i.c.flower}.webp`, alt: '', width: F[0], height: F[1]}); im.style.cssText = `--a:${n < 5 ? [[9], [-20, 24], [-37, 2, 39], [-56, -19, 18, 55]][n - 1][k] : 360 / n * k}deg;--o:${(F[2] * 100).toFixed(1)}%`; return im; })); hero.insertBefore(lie, canvas); const go = async () => {
    const [{Story}, laid] = await Promise.all([import('./story.js'), import('./worlds/laid.js')]); laid.chosen.push(...items.map(i => ({flower: i.c.flower, F: FLOWER[i.c.flower]}))); laid.default.calm = calm;
    class One extends Story { size() { super.size(); this.top = [0]; this.len = [1000]; } read() { this.target = 0; } }
    const S = new One(canvas, [hero], [() => Promise.resolve(laid)], {base: 'art/', manual: true, onlost: () => { root.classList.remove('live'); root.classList.add('still-c'); }}); await S.start(); root.classList.add('live');
    if (calm) { const once = () => { S.seek(1000, 20); }; once(); addEventListener('resize', once); return; }
    let time = 0, was = 0, seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) was = 0; }).observe(hero);
    const run = now => { requestAnimationFrame(run); if (!seen || document.hidden || S.dead) return; const raw = was ? now - was : 16; was = now; const dt = Math.min(.05, raw / 1000), g = 1 - Math.exp(-dt * 3), s = S.state; time += dt; s.dt = dt; s.v = 0; s.px += (S.ptr[0] - s.px) * g; s.py += (S.ptr[1] - s.py) * g; const w = S.W[0]; S.seek(Math.min(1, time / (w.length || 6)) * 1000, time); S.pace(raw); }; requestAnimationFrame(run); window.kept = {S, at: t => { time = t; }};
  };
  go().catch(e => { console.warn(e); root.classList.remove('live'); root.classList.add('still-c'); });
}
