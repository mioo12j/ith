/* letter.js: "Write your letter". The form is a letter, and the gaps in its sentences are the fields. A feather keeps up with your typing,
   and when it's finished the letter folds itself in three, goes into an envelope and is off to be stamped. */
import {$, $$, calm, el, say} from './site.js'; import {basket} from './basket.js'; import {PROGRAMME as P, fits, team} from './programme.js';
import {Vase} from './vase.js'; import {Thread, flow} from './thread.js'; import {Guide} from './guide.js'; import {envelope} from './envelope.js';
const form = $('#letter'), sway = $('.sway'), quill = $('.quill'), F = Object.fromEntries(['name', 'grade', 'grades', 'school', 'city', 'email', 'phone', 'tname', 'temail', 'tphone', 'same'].map(k => [k, $('#l-' + k)]));
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], word = n => WORD[n] || String(n), Cap = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
const school = () => basket.mode === 'school';

/* ---- what the letter is about ---- */
const vase = new Vase(); $('.life .pic').append(vase.e);
const wish = () => { const L = basket.items, all = L.reduce((a, i) => a + i.n, 0), f = document.createDocumentFragment(); f.append(school() || all > L.length ? 'We’d like to enter ' : 'I’d like to enter '); L.forEach((it, k) => { if (k) f.append(k === L.length - 1 ? ' and ' : ', '); f.append(el('b', '', it.c.name)); if (school()) f.append(` (${word(it.n)} ${it.n === 1 ? 'student' : 'students'})`); else if (it.n > 1) f.append(` (${word(it.n)} of us)`); }); f.append('.'); return f; };
const odd = () => basket.items.find(it => !fits(it.c, it.n));
basket.on(() => {
  const L = basket.items, n = L.length, p = basket.price; $('#nil').hidden = !!n; $('#desk').hidden = !n; if (!n) return;
  vase.fill(L.map(i => i.id), true); $('.life p').textContent = `${Cap(word(n))} ${n === 1 ? 'flower' : 'flowers'}, ${word(p.heads)} ${p.heads === 1 ? 'place' : 'places'}`;
  const w = $('#what'), o = odd(); w.replaceChildren(wish(), ' ', el('a', '', 'Change the flowers', {href: 'competitions#/vase'})); if (o) w.append(el('span', 'bad', ` ${o.c.name} is for ${team(o.c).toLowerCase()}, and ${word(o.n)} doesn’t come out even.`, {role: 'alert'}));
  form.elements.mode.value = basket.mode; turn();
});
/* one letter, two ways of putting it */
function turn() { $$('[data-for]', form).forEach(e => { const on = e.dataset.for === basket.mode; e.hidden = !on; $$('input,select', e).forEach(i => { i.disabled = !on; }); }); const own = F.same.checked; $('#tch').hidden = own; [F.tname, F.temail, F.tphone].forEach(i => { i.disabled = own || !school(); }); }
$$('[name=mode]', form).forEach(r => r.addEventListener('change', () => { basket.mode = form.elements.mode.value; say(school() ? 'The letter now speaks for your school.' : 'The letter now speaks for you.'); rest(); })); F.same.addEventListener('change', () => { turn(); lay(); });

/* ---- what you wrote stays in this tab ---- */
const text = ['name', 'grade', 'grades', 'school', 'city', 'email', 'phone', 'tname', 'temail', 'tphone'];
{ const v = basket.letter.get() || {}; text.forEach(k => { if (typeof v[k] === 'string') F[k].value = v[k]; }); F.same.checked = !!v.same; turn(); }
const keep = () => basket.letter.set({...Object.fromEntries(text.map(k => [k, F[k].value.trim()])), same: F.same.checked}), sign = () => { $('#sign').textContent = F.name.value.trim(); };
$('#day').textContent = new Date().toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'}); sign();

/* ---- a gap that is still empty says so, and stops saying it as soon as it's right ---- */
const WHY = {name: ['We need a name.'], grade: ['Which class?'], grades: ['Which classes?'], school: ['Which school?'], city: ['Which city or town?'], email: ['We need an email address, to send you everything.', 'That doesn’t look like an email address.'], phone: ['We need a phone number, for WhatsApp.', 'Digits only, please. A plus sign is fine.'], tname: ['Who’s in charge?'], temail: ['We need their email address.', 'That doesn’t look like an email address.'], tphone: ['We need their phone number.', 'Digits only, please. A plus sign is fine.']};
const clear = i => { i.setAttribute('aria-invalid', 'false'); i.removeAttribute('aria-describedby'); const p = $('.bad', i.parentNode); if (p) p.remove(); };
const mark = i => { if (i.type !== 'email' && !i.matches('select') && i.value !== i.value.trim()) i.value = i.value.trim(); const v = i.validity; if (v.valid) { clear(i); return true; } let p = $('.bad', i.parentNode); if (!p) { p = el('span', 'bad'); p.id = i.id + '-why'; i.parentNode.append(p); } const W = WHY[i.id.slice(2)]; p.textContent = W[v.valueMissing ? 0 : 1] || W[0]; i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', p.id); return false; };
const live = () => text.map(k => F[k]).filter(i => !i.disabled);
form.addEventListener('input', e => { const i = e.target; if (i === F.name) sign(); keep(); if (i.matches('[aria-invalid=true]') && i.validity.valid) clear(i); if (i.closest('.f')) nib(i, true); });
form.addEventListener('focusout', e => { if (e.target.matches('.f [aria-invalid=true]')) mark(e.target); keep(); });

/* ---- the feather: its point stands where the next letter will go ---- */
const pen = document.createElement('canvas').getContext('2d'); let tilt = 13, idle = 0;
const put = (x, y, a) => { const w = quill.offsetWidth, h = quill.offsetHeight; quill.style.transform = `translate(${(x - .281 * w).toFixed(1)}px,${(y - .992 * h).toFixed(1)}px) rotate(${a}deg)`; };
function nib(i, typed) { clearTimeout(idle); idle = setTimeout(rest, typed ? 1500 : 2300); const o = sway.getBoundingClientRect(), r = i.getBoundingClientRect(), s = getComputedStyle(i); pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; let t = i.matches('select') ? (i.selectedOptions[0] || {}).text || '' : i.value; try { if (i.selectionStart !== null && i.selectionStart !== undefined) t = t.slice(0, i.selectionStart); } catch (e) {} if (typed) tilt = 13 + (Math.random() - .5) * 15; put(r.left - o.left + parseFloat(s.paddingLeft) + Math.min(pen.measureText(t).width - i.scrollLeft + 2, r.width - 6), r.bottom - o.top - r.height * .24, tilt); }
function rest() { const low = innerWidth < 700, h = low ? $('#sign') : $('#lh'), g = document.createRange(); if (low && !h.firstChild) { const r = h.getBoundingClientRect(), o = sway.getBoundingClientRect(); put(Math.min(r.left - o.left + 186, o.width - quill.offsetWidth * 2.6), r.bottom - o.top - 6, 24); return; } g.selectNodeContents(h); const L = [...g.getClientRects()].filter(q => q.width > 8), r = L[L.length - 1], o = sway.getBoundingClientRect(); if (r) put(Math.min(r.right - o.left + 26, o.width - quill.offsetWidth * 1.7), r.bottom - o.top - 6, 24); }
form.addEventListener('focusin', e => { if (e.target.closest('.f')) nib(e.target); }); ['keyup', 'click'].forEach(k => form.addEventListener(k, e => { if (e.target.closest && e.target.closest('.f')) nib(e.target); }));

/* ---- the letter hangs on the red thread, and the bird sits next to it ---- */
const T = new Thread(), G = new Guide({size: innerWidth < 700 ? 84 : 128}); let perch = [0, 0], line = null, gone = false, sy = scrollY;
function lay() { const y = $('.lt-w').getBoundingClientRect(), W = innerWidth, a = $('.peg.a').getBoundingClientRect(), b = $('.peg.b').getBoundingClientRect(), t = scrollY, h = (a.top + b.top) / 2 + t + a.height * .3, x0 = a.left + a.width / 2, x1 = b.left + b.width / 2; if (!y.width) return; const sag = Math.min(20, (x1 - x0) * .03); line = flow([[-70, h - 74], [x0 * .55, h - 9], [x0, h], [(x0 + x1) / 2, h + sag], [x1, h], [x1 + (W - x1) * .5, h - 2], [W + 70, h - 58]], 16); T.set(line); const bx = x0 + (x1 - x0) * (W < 700 ? .5 : W < 1024 ? .72 : .44), q = line.reduce((m, p) => Math.abs(p[0] - bx) < Math.abs(m[0] - bx) ? p : m, line[0]); perch = [q[0], q[1] - 2]; rest(); }
addEventListener('resize', lay); if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay); addEventListener('load', lay); lay();
if ('ResizeObserver' in window) new ResizeObserver(lay).observe(form);
let last = 0; const loop = now => { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (!line || $('#desk').hidden) return; T.draw(1e9); if (!G.on) return; const d = scrollY - sy; sy = scrollY; G.p[1] -= d; const y = perch[1] - scrollY; if (gone) G.aim(innerWidth * .2, -500, {left: true}); else { const off = y < -40; G.c.style.visibility = off ? 'hidden' : ''; if (off) { G.p = [perch[0], y]; G.v = [0, 0]; return; } G.aim(perch[0], y, {sit: true, left: true}); } G.c.style.visibility = ''; G.tick(dt); };
if (calm) { T.draw(1e9); addEventListener('scroll', () => T.draw(1e9), {passive: true}); } else { G.hop(innerWidth + 160, 60); requestAnimationFrame(loop); G.start().catch(() => { G.on = false; }); }

/* ---- folding ---- */
const fair = () => { const v = basket.letter.get(), s = el('div', 'copy'), p = (...k) => { const e = el('p'); e.append(...k); s.append(e); }, i = t => el('i', '', t); s.append(el('p', 'd8', $('#day').textContent), el('h2', '', 'Dear friends,')); if (school()) p('My name is ', i(v.name), '. I’m writing for ', i(v.school), ', in ', i(v.city), ', and for students from Classes ', i(v.grades), '.'); else p('My name is ', i(v.name), '. I’m in ', i(v.grade), ' at ', i(v.school), ', in ', i(v.city), '.'); const w = el('p'); w.append(wish()); s.append(w); p('When there’s news, write to me at ', i(v.email), ', or on WhatsApp at ', i(v.phone), '.'); p('Yours curiously,'); s.append(el('p', 'sg', v.name)); return s; };
async function fold() {
  if (calm || !form.animate) return; const EW = Math.min(576, innerWidth * .88, innerHeight * .70), W = EW * .92, H = W * 1.32, r = form.getBoundingClientRect(), v = basket.letter.get();
  const o = el('div', 'folding', undefined, {'aria-hidden': 'true'}), rig = el('div', 'rig'), sh = el('div', 'sh3'); sh.style.cssText = `width:${W}px;height:${H}px;margin:${-H / 2}px 0 0 ${-W / 2}px;font-size:${W / 27}px`;
  const th = [0, 1, 2].map(k => { const t = el('div', 'th'), f = el('span', 'fr'), c = fair(); t.style.cssText = `top:${H / 3 * k}px;height:${H / 3 + .5}px;transform-origin:50% ${k ? 0 : 100}%`; c.style.cssText = `top:${-H / 3 * k}px;height:${H}px`; f.append(c); t.append(f, el('span', 'bk')); sh.append(t); return t; });
  const X = envelope(basket.items, [v.name, v.school, v.city]), pk = el('div', 'pkt'); X.e.classList.add('open'); X.e.style.cssText = `--ew:${EW}px;margin:${-EW * 25 / 76}px 0 0 ${-EW / 2}px`; pk.style.height = H / 3 + 'px'; X.back.insertBefore(pk, X.pocket); rig.append(X.e, sh); const st = el('div', 'stg'); st.append(rig); o.append(st); document.body.append(o); document.body.style.overflow = 'hidden';
  const go = (e, K, ms, ease = 'cubic-bezier(.45,.05,.3,1)', delay = 0) => { const a = e.animate(K, {duration: ms, easing: ease, delay, fill: 'both'}); return a.finished.catch(() => {}); }; let skip; const quick = new Promise(k => { skip = k; }); o.addEventListener('click', () => skip()); addEventListener('keydown', () => skip(), {once: true});
  const EB = 'rotateY(180deg)', y0 = EW * .36; X.e.style.transform = `translateY(${innerHeight}px) ${EB}`; gone = true;
  const play = async () => {
    await go(sh, [{transform: `translate(${r.left + r.width / 2 - innerWidth / 2}px,0) scale(${r.width / W})`, opacity: 0}, {opacity: 1, offset: .35}, {transform: 'none', opacity: 1}], 520);
    const a = go(th[2], [{transform: 'none'}, {transform: 'translateZ(1px) rotateX(179.300deg)'}], 520); const b = go(th[0], [{transform: 'none'}, {transform: 'translateZ(2px) rotateX(-179deg)'}], 540, undefined, 360);
    const c = go(X.e, [{transform: `translateY(${innerHeight}px) ${EB}`}, {transform: `translateY(${y0 * .55}px) ${EB}`}], 720, 'cubic-bezier(.2,.8,.25,1)', 560); const top = -EW * 25 / 76 + y0 * .55; await a; await b;
    await go(sh, [{transform: 'none'}, {transform: `translateY(${top - H * .09}px)`}], 330); await c; sh.style.visibility = 'hidden'; pk.style.opacity = 1; const at = -H * .09 - H / 6 ;
    await go(pk, [{transform: `translateY(${at}px)`}, {transform: `translateY(${EW * .07}px)`}], 470, 'cubic-bezier(.5,0,.35,1)');
    X.e.classList.remove('open'); await go(X.flap, [{transform: 'rotateX(180deg)'}, {transform: 'rotateX(0deg)'}], 420);
    await go(X.e, [{transform: `translateY(${y0 * .55}px) ${EB}`}, {transform: 'translateY(0) rotateY(360deg)'}], 640);
    X.back.style.display = 'none'; X.e.style.viewTransitionName = 'letter'; await new Promise(k => setTimeout(k, 260)); };
  await Promise.race([play(), quick]);
}
form.addEventListener('submit', async e => { e.preventDefault(); const bad = live().filter(i => !mark(i)); keep(); if (bad[0]) { bad[0].focus(); return; } if (odd()) { $('#what a').focus(); return; } say('Folding the letter.'); await fold(); location.href = 'payment'; });
/* coming back with the back button */
addEventListener('pageshow', e => { if (!e.persisted) return; $$('.folding').forEach(x => x.remove()); document.body.style.overflow = ''; gone = false; if (G.on) G.hop(innerWidth + 160, 60); });
