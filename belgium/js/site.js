/* site.js: what every page of the Exchange shares: the menu that unfolds, the number on the vase, words that arrive one by one, things that open when you reach them. */
import {basket} from './basket.js';
const d = document; export const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const el = (tag, cls, text, at = {}) => { const e = d.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; for (const k in at) e.setAttribute(k, at[k]); return e; };
const live = el('p', 'vh', '', {role: 'status'}); d.body.append(live); export const say = t => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 60); };

/* ---- the vase ---- */
basket.on((b, why) => $$('.vase-b').forEach(a => { $('b', a).textContent = b.size || ''; $('.vh', a).textContent = b.size ? `Your vase, ${b.size} ${b.size === 1 ? 'flower' : 'flowers'}` : 'Your vase, empty'; if (why.id && why.n && !why.had) { a.classList.remove('pop'); void a.offsetWidth; a.classList.add('pop'); } }));

/* ---- the menu ---- */
const menu = $('#menu'); if (menu && menu.showModal) $$('.menu-b').forEach(b => { b.setAttribute('role', 'button'); b.setAttribute('aria-haspopup', 'dialog'); b.addEventListener('click', e => { e.preventDefault(); menu.showModal(); requestAnimationFrame(() => menu.classList.add('in')); }); });
if (menu) { const shut = () => { menu.classList.remove('in'); setTimeout(() => menu.close(), calm ? 0 : 330); }; menu.addEventListener('cancel', e => { e.preventDefault(); shut(); }); menu.addEventListener('click', e => { if (e.target === menu || e.target.closest('[data-shut]')) shut(); else if (e.target.closest('a')) { menu.classList.remove('in'); menu.close(); } }); }

/* ---- the header steps aside while you read down ---- */
const head = $('.top'); if (head) { let y0 = scrollY, on = false; const f = () => { on = false; const y = scrollY, dn = y > y0 + 6 && y > innerHeight * .5, up = y < y0 - 6; if (dn) head.classList.add('up'); else if (up || y < 60) head.classList.remove('up'); if (!d.body.classList.contains('story')) head.classList.toggle('paper', y > (+head.dataset.from || 40)); if (Math.abs(y - y0) > 6) y0 = y; }; addEventListener('scroll', () => { if (!on) { on = true; requestAnimationFrame(f); } }, {passive: true}); f(); head.addEventListener('focusin', () => head.classList.remove('up')); }

/* ---- paper presses the page flat, and afterwards you are back where you were ---- */
let at = 0; const back = () => scrollTo({top: at, behavior: 'instant'}); addEventListener('beforeprint', () => { at = scrollY; }); addEventListener('afterprint', () => requestAnimationFrame(() => { back(); setTimeout(back, 60); }));

/* ---- words arrive one by one ---- */
export const words = e => { let i = 0; const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = d.createDocumentFragment(); c.data.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { f.append(' '); return; } const s = el('span', 'wd', w); s.style.setProperty('--i', i++); f.append(s); }); c.replaceWith(f); } else if (c.nodeType === 1 && !c.matches('a,.btn,.row,.b,button,svg,.vh')) walk(c); }); }; walk(e); };
if (!calm) $$('.beat').forEach(words);

/* ---- anything marked data-in wakes when it comes into view ---- */
const wake = $$('[data-in]'); if (calm || !('IntersectionObserver' in window)) wake.forEach(e => e.classList.add('in')); else { const io = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), {rootMargin: '0px 0px -14% 0px', threshold: .12}); wake.forEach(e => io.observe(e)); }
