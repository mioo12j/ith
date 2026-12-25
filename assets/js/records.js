/* Looking someone up in the certificate register (data/certificates.js, read through ith-cert-core.js).
   Shared by the results, verify and certificate pages. */
window.ITHRec = (() => {
  const C = window.ITHCert, d = document, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();

  /* an ID however it was typed: small letters, spaces for dashes, the letter O for a nought */
  const key = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  const byId = id => { const hit = C.findByCertId(String(id || '').trim()); if (hit) return hit; const k = key(id); if (k.length < 8) return null; const L = C.records().filter(r => key(r.certId) === k); return L.length === 1 ? L[0] : null; };

  /* the ID inside a scanned code, a link or a pasted line. Old codes used other names for it, so all of those still work */
  const KEYS = ['id', 'cert', 'certid', 'cert_id', 'certificate', 'code', 'c', 'ref', 'q'];
  const idFrom = text => { const s = String(text || '').trim(), m = s.match(new RegExp('[?&#](?:' + KEYS.join('|') + ')=([^&\\s#]+)', 'i')); if (m) { try { return decodeURIComponent(m[1].replace(/\+/g, ' ')).trim(); } catch { return m[1]; } } const t = s.match(/\b([A-Z]{2,5}\d{0,4}-[A-Z0-9-]{4,})\b/i); return t ? t[1] : ''; };
  const looksLikeId = s => /^\s*ITH[\s\-–_.]*\d{4}/i.test(s) || /^[A-Z]{2,5}\d{0,4}-[A-Z0-9-]{4,}$/i.test(String(s).trim());

  const txt = r => (r.resultStatus || '') + ' ' + (r.rank || ''), win = r => /winner|runner|1st|2nd|3rd|first|second|third|finalist|gold|silver|bronze/i.test(txt(r));
  const medal = r => /\bgold/i.test(txt(r)) ? 'gold' : /\bsilver/i.test(txt(r)) ? 'silver' : /\bbronze/i.test(txt(r)) ? 'bronze' : '';
  const place = r => { if (!win(r)) return /particip/i.test(txt(r)) || !txt(r).trim() ? 'Took part' : r.resultStatus; const s = txt(r), n = /1st|first/i.test(s) ? 'First place' : /2nd|second/i.test(s) ? 'Second place' : /3rd|third/i.test(s) ? 'Third place' : '', g = medal(r) ? medal(r) + ' medal' : ''; return n || g ? [n, g].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()) : r.rank || r.resultStatus; };
  const date = s => { const t = s ? new Date(s + 'T00:00:00') : 0; return t && !isNaN(t) ? t.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : s || ''; };
  const event = r => (r.eventName || (C.meta() || {}).event || 'Academic Kickoff Fest') + ' ' + r.year;

  /* every word you type has to begin some word of the name, in any order */
  const named = (r, q) => { const N = plain(r.name).split(' '); return plain(q).split(' ').every(w => N.some(n => n.startsWith(w))); };
  const far = (a, b) => { const p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let u = p[0]; p[0] = i; for (let j = 1; j <= b.length; j++) { const v = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, u + (a[i - 1] === b[j - 1] ? 0 : 1)); u = v; } } return p[b.length]; };
  const nearly = (r, q) => { const N = plain(r.name).split(' '), Q = plain(q).split(' ').filter(w => w.length > 2); return Q.length > 0 && Q.every(w => N.some(n => far(w, n) <= (w.length > 6 ? 2 : 1))); };

  /* a handful of petals thrown in the air */
  const petals = (x, y, n = 80) => {
    if (calm) return; const c = d.createElement('canvas'), g = c.getContext('2d'), S = 5, W = c.width = Math.ceil(innerWidth / S), H = c.height = Math.ceil(innerHeight / S); if (!g) return; c.className = 'toss'; c.setAttribute('aria-hidden', 'true'); d.body.append(c);
    const P = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 40 + Math.random() * 90; return { x: x / S, y: y / S, u: Math.cos(a) * v, v: Math.sin(a) * v, a: Math.random() * 6, c: ['#ff9fc0', '#ffc4d6', '#ffffff', '#f3b73c', '#5fc9bb'][i % 5] }; }); let t0 = 0, life = 0;
    requestAnimationFrame(function f(now) { const dt = Math.min(.05, (now - (t0 || now)) / 1000); t0 = now; life += dt; g.clearRect(0, 0, W, H); for (const p of P) { p.u *= 1 - 1.6 * dt; p.v += (26 - p.v * 1.5) * dt * 2; p.a += dt * 5; p.x += (p.u + Math.sin(p.a) * 8) * dt; p.y += p.v * dt; g.fillStyle = p.c; const X = Math.round(p.x), Y = Math.round(p.y); if (Math.sin(p.a) > 0) { g.fillRect(X, Y, 2, 1); g.fillRect(X + 1, Y + 1, 2, 1); } else g.fillRect(X, Y, 2, 2); } life < 5 && P.some(p => p.y < H + 3) ? requestAnimationFrame(f) : c.remove(); });
  };
  const copy = async (text, b, done = 'Copied') => { try { await navigator.clipboard.writeText(text); } catch { const t = d.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; d.body.append(t); t.select(); d.execCommand('copy'); t.remove(); } if (b) { const was = b.dataset.was || (b.dataset.was = b.textContent); b.textContent = done; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = was; }, 2200); } };
  const link = (page, r) => page + '.html?id=' + encodeURIComponent(r.certId);
  return { C, KEYS, calm, esc, plain, key, byId, idFrom, looksLikeId, win, medal, place, date, event, named, nearly, petals, copy, link, open: C.resultsPublished, ready: C.certificateEligible };
})();
