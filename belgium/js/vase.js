/* vase.js: Collaert's vase, filled with what you chose. Used in the corner, in the cart, beside the letter and at the end. */
import {el, calm} from './site.js'; import {FIND} from './programme.js';
/* each cut-out: width, height, where its stem leaves the picture (0…1 from the left); then where a thread goes round the stem: x, y, half its width in px;
   and where a small bird can sit: x, y */
export const FLOWER = {tulip: [396, 620, .675, .645, .945, 11, .57, .03], violet: [477, 620, .787, .81, .90, 40, .30, .07], cornflower: [350, 620, .523, .525, .945, 13, .50, .03], camellia: [427, 620, .182, .20, .935, 11, .80, .05], dahlia: [497, 620, .505, .522, .91, 11, .42, .05], fritillary: [423, 620, .623, .545, .72, 13, .45, .04],
  narcissus: [355, 620, .385, .375, .90, 38, .39, .08], iris: [492, 620, .379, .387, .90, 19, .80, .05], bombax: [471, 620, .54, .553, .92, 20, .60, .06], peony: [508, 620, .534, .60, .83, 20, .50, .08], carnation: [295, 620, .511, .512, .95, 13, .48, .04], marigold: [406, 620, .456, .41, .955, 13, .53, .04], daisy: [485, 620, .351, .50, .91, 32, .465, .04], palash: [331, 620, .377, .392, .90, 14, .38, .02]};
/* fourteen places in the mouth of the vase, in the order they fill: lean, height, sideways, in front */
const SLOT = [[5, .93, .00, 5], [-20, .85, -.03, 4], [23, .85, .03, 4], [-42, .72, -.05, 6], [44, .72, .05, 6], [-6, .60, -.02, 9], [14, .66, .03, 7], [-60, .62, -.06, 7], [61, .62, .06, 7], [-30, 1.02, -.02, 2], [32, 1.02, .02, 2], [-3, 1.13, 0, 1], [-24, .54, -.04, 10], [27, .54, .04, 10]];
export class Vase {
  constructor(o = {}) { const e = this.e = el('div', 'bq' + (o.cls ? ' ' + o.cls : '')); e.setAttribute('aria-hidden', 'true'); const im = (n, c) => el('img', c, undefined, {src: `art/cut/${n}.webp`, alt: '', width: 504, height: 584, decoding: 'async'}); this.back = im('urn-b', 'ub'); this.front = im('urn', 'uf'); e.append(this.back, this.front); this.at = new Map(); }
  /* keep every flower where it is; give a new one the first free place */
  fill(ids, soft = true) {
    for (const [id, f] of [...this.at]) if (!ids.includes(id)) { this.at.delete(id); f.img.classList.add('out'); setTimeout(() => f.img.remove(), calm ? 0 : 420); }
    const got = []; for (const id of ids) { if (this.at.has(id)) continue; const used = new Set([...this.at.values()].map(f => f.k)); let k = 0; while (used.has(k)) k++; const c = FIND.get(id), F = FLOWER[c.flower], [a, h, dx, z] = SLOT[k % SLOT.length], i = el('img', 'fw', undefined, {src: `art/cut/f-${c.flower}.webp`, alt: '', width: F[0], height: F[1], decoding: 'async'}), w = h * F[0] / F[1];
      i.style.cssText = `width:${(w * 100).toFixed(1)}%;left:${(50 + dx * 100 - F[2] * w * 100).toFixed(1)}%;z-index:${z};transform-origin:${F[2] * 100}% 97%;--a:${a}deg;--s:${(k * 1.37 % 1).toFixed(2)}`; if (!soft || calm) i.classList.add('now'); this.e.insertBefore(i, this.front); this.at.set(id, {k, img: i}); got.push(i); requestAnimationFrame(() => requestAnimationFrame(() => i.classList.add('in'))); }
    return got; }
  img(id) { const f = this.at.get(id); return f && f.img; }
}
/* a flower flies from where it grew into the vase */
export const fly = (from, vase, id, done) => { const to = vase.img(id); if (calm || !from || !to || !from.animate) { done && done(); return; } const a = from.getBoundingClientRect(), v = vase.e.getBoundingClientRect(); if (!a.width || !v.width) { done && done(); return; } to.style.visibility = 'hidden';
  const g = from.cloneNode(true); g.removeAttribute('id'); g.className = 'flying'; g.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;z-index:40;pointer-events:none;transform-origin:50% 90%`; document.body.append(g);
  const w = parseFloat(to.style.width) / 100 * v.width, k = w / a.width, cx = v.left + v.width / 2, cy = v.bottom - v.width * .56, x = cx - (a.left + a.width / 2), y = cy - (a.top + a.height * .9), ang = to.style.getPropertyValue('--a');
  const K = []; for (let i = 0; i <= 18; i++) { const t = i / 18, e = t * t * (3 - 2 * t), s = 1 + (k - 1) * Math.pow(t, 1.3) + .10 * Math.sin(Math.PI * t) * (1 - t), h = -Math.sin(Math.PI * t) * Math.min(230, innerHeight * .26); K.push({transform: `translate(${(x * e).toFixed(1)}px,${(y * e + h).toFixed(1)}px) rotate(calc(${ang} * ${e.toFixed(3)} + ${(Math.sin(t * Math.PI * 2) * 13).toFixed(1)}deg)) scale(${s.toFixed(3)})`, offset: t}); }
  const A = g.animate(K, {duration: 980, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards'}); A.onfinish = () => { to.style.visibility = ''; g.remove(); vase.e.classList.remove('thud'); void vase.e.offsetWidth; vase.e.classList.add('thud'); done && done(); }; };
