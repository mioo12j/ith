/* Every page: header, menu, reveals, the crew in the footer, and forms. No libraries. */
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* headings whose letters drop in one after another; the plain words stay in the page for readers (and for "Translate this page", see .translated-ltr) */
  window.ITHBlocks = h => { if (calm || $('.blk', h)) return; h.querySelectorAll('br').forEach(b => b.replaceWith(' \u0001 ')); const words = h.textContent.trim().split(/\s+/), say = d.createElement('span'), show = d.createElement('span'); say.className = 'vh'; say.textContent = words.filter(w => w !== '\u0001').join(' '); show.setAttribute('aria-hidden', 'true'); let k = 0; words.forEach((w, i) => { if (w === '\u0001') { show.append(d.createElement('br')); return; } const s = d.createElement('span'); s.className = 'blk'; for (const c of w) { const b = d.createElement('i'); b.textContent = c; b.style.setProperty('--c', ++k); b.style.setProperty('--a', (k * 7 % 3 ? k * 5 % 4 ? -5 : 11 : -14) + 'deg'); s.append(b); } if (i) show.append(' '); show.append(s); }); h.replaceChildren(say, show); };
  $$('[data-blk]').forEach(ITHBlocks);

  /* header steps aside on the way down and returns on the way up */
  const top = $('.top'); let last = scrollY, wait = 0;
  const bar = () => { wait = 0; const y = scrollY, c = d.body.classList, ride = c.contains('riding') && !c.contains('flat'); top.classList.toggle('solid', y > 40 && !ride); if (Math.abs(y - last) > 6) { top.classList.toggle('off', y > last && y > 260 && !ride); last = y; } };
  if (top) { addEventListener('scroll', () => wait || (wait = requestAnimationFrame(bar)), { passive: true }); bar(); }

  /* menu: a line map in a dialog; the link still leads to the sitemap without JavaScript */
  const map = $('#map'), open = $('a.menu-b');
  if (map && open && map.showModal) {
    open.setAttribute('role', 'button');
    const show = e => { e.preventDefault(); map.showModal(); d.documentElement.style.overflow = 'hidden'; };
    open.addEventListener('click', show); open.addEventListener('keydown', e => e.key === ' ' && show(e));
    map.addEventListener('close', () => { d.documentElement.style.overflow = ''; open.focus({ preventScroll: true }); });
    map.addEventListener('click', e => { if (e.target.closest('[data-close]')) map.close(); });
  }

  $$('.line ul').forEach(u => { const t = d.createElement('span'); t.className = 'ic loco'; t.style.cssText = '--i:20;--s:2'; t.setAttribute('aria-hidden', 'true'); u.append(t); u.addEventListener('pointerover', e => { const l = e.target.closest('li'); if (l) t.style.transform = `translate(${l.offsetLeft}px, ${l.offsetTop}px)`; }); u.addEventListener('focusin', e => { const l = e.target.closest('li'); if (l) t.style.transform = `translate(${l.offsetLeft}px, ${l.offsetTop}px)`; }); });

  /* things settle in as they reach the screen */
  const seen = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  const watch = (r = d) => $$('.r, .cut, h1, h2', r).forEach(x => { if (!x.closest('.stop')) seen.observe(x); }); watch(); window.ITHWatch = watch;

  /* a word from the crew */
  /* two switches at the foot of every page: less movement, plainer letters. They are remembered on this device only. */
  const prefs = () => { try { return JSON.parse(localStorage.getItem('ith_prefs') || '{}'); } catch (e) { return {}; } }, sw = $$('[data-pref]'), lit = () => sw.forEach(b => b.setAttribute('aria-checked', !!prefs()[b.dataset.pref])); lit();
  sw.forEach(b => b.addEventListener('click', () => { const p = prefs(), k = b.dataset.pref; if (p[k]) delete p[k]; else p[k] = 1; try { Object.keys(p).length ? localStorage.setItem('ith_prefs', JSON.stringify(p)) : localStorage.removeItem('ith_prefs'); } catch (e) { return; } lit(); if (k === 'calm') setTimeout(() => location.reload(), 180); else { d.documentElement.classList.toggle('plain-type', !!p[k]); dispatchEvent(new Event('resize')); } }));
  /* blossom for the picture version of an island: a dozen small blocks, moved by the browser itself so that even a slow phone can */
  window.ITHFall = (after, n = 14) => { if (calm || !after) return null; const f = d.createElement('div'), g = d.createElement('div'); f.className = 'fall'; f.setAttribute('aria-hidden', 'true'); for (let i = 1; i <= n; i++) { const p = d.createElement('i'), t = 10 + i * .37 % 1 * 9; p.style.cssText = `--x:${(i * .618 % 1 * 112 - 10).toFixed(1)}%;--t:${t.toFixed(1)}s;--d:-${(i * .71 % 1 * t).toFixed(1)}s;--w:${(7 + i * .53 % 1 * 15).toFixed(1)}vw;--z:${i % 3 ? 8 : 12}px`; g.append(p); } f.append(g); after.after(f); return f; };
  let bubble; window.ITHSay = (text, x, y) => { bubble && bubble.remove(); bubble = d.createElement('p'); bubble.className = 'say'; bubble.setAttribute('role', 'status'); bubble.textContent = text; d.body.append(bubble); bubble.style.position = 'fixed'; const w = bubble.offsetWidth, h = bubble.offsetHeight; bubble.style.left = Math.max(12, Math.min(innerWidth - w - 12, x - w / 2)) + 'px'; bubble.style.top = Math.max(12, y - h - 12) + 'px'; clearTimeout(bubble.t); const me = bubble; setTimeout(() => me.remove(), 3600); };
  $$('.crew button').forEach(b => b.addEventListener('click', () => { const r = b.getBoundingClientRect(); ITHSay(b.dataset.say, r.left + r.width / 2, r.top); if (!calm) b.animate([{ transform: 'none' }, { transform: 'translateY(-34px)' }, { transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 620, easing: 'steps(18)' }); }));
  addEventListener('scroll', () => bubble && bubble.remove(), { passive: true });

  /* forms go to our inbox without leaving the page; the plain form post still works on its own */
  $$('form[data-send]').forEach(f => {
    let out = $('.sent', f); if (!out) { out = d.createElement('p'); out.className = 'sent'; f.append(out); } out.setAttribute('role', 'status');
    f.addEventListener('submit', async ev => {
      ev.preventDefault(); if (!f.reportValidity()) return; const b = $('[type=submit]', f), was = b.textContent, data = new FormData(f), subject = data.get('_subject') || d.title; data.set('_captcha', 'false'); b.disabled = true; b.textContent = 'Sending'; out.textContent = '';
      try { const r = await fetch('https://formsubmit.co/ajax/info@inspiretalenthub.in', { method: 'POST', body: data, headers: { Accept: 'application/json' } }), j = await r.json().catch(() => ({})); if (!r.ok || String(j.success) === 'false') throw 0; f.reset(); out.textContent = f.dataset.send || 'Thank you. Your message is on its way, and we’ll reply from info@inspiretalenthub.in.'; f.dispatchEvent(new CustomEvent('sent')); }
      catch { const a = d.createElement('a'); a.textContent = 'info@inspiretalenthub.in'; a.href = 'mailto:info@inspiretalenthub.in?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent([...data].filter(([k]) => k[0] !== '_').map(([k, v]) => k + ': ' + v).join('\n')); out.replaceChildren('That didn’t send. Your message is safe: email it to ', a, ' instead.'); }
      b.disabled = false; b.textContent = was;
    });
  });
})();
