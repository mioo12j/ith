/* One certificate. The sheet is the official artwork (cert-sheet.css); this fills it in, unrolls it, and prints it alone on one A4 page. */
(() => {
  const R = window.ITHRec, { C, esc } = R, d = document, $ = (s, r = d) => r.querySelector(s), calm = R.calm, page = $('.hall');
  const id = R.idFrom(location.search) || (new URLSearchParams(location.search).get('id') || '').trim(), r = id ? R.byId(id) : null, sheet = $('#certSheet'), vp = $('#certViewport');
  const put = (k, t) => { d.getElementById(k).textContent = t; };

  const head = (h, l) => { const x = $('.told h1'); x.textContent = h; if (window.ITHBlocks) ITHBlocks(x); requestAnimationFrame(() => requestAnimationFrame(() => x.classList.add('in'))); if (l) $('.told .lede').innerHTML = l; };
  if (!r || !R.ready(r)) {
    if (r) head('Not ready yet', 'We have a record for this ID, but its certificate can’t be opened at the moment. If that seems wrong, <a href="contact.html">write to us</a>.');
    else if (id) head('We can’t find that one', `Nothing on our register has the ID “${esc(id)}”. Check it once more, or look yourself up by name.`);
    else head('Which certificate?', 'Type its ID and we’ll open it.'); page.classList.add('none'); return;
  }

  /* the sheet */
  const won = R.win(r), ev = R.event(r), comp = `<strong>${esc(r.competition)}</strong>`;
  put('cKind', 'of ' + (won ? 'Achievement' : 'Participation')); put('cName', r.name); put('cEvent', ev); put('cId', r.certId);
  $('#cCite').innerHTML = won
    ? `For ${r.rank ? `securing <strong>${esc(r.rank)}</strong>` : 'an outstanding performance'} in the ${comp} at ${esc(ev)}, a prestigious national-level academic competition, demonstrating exceptional talent, innovation, academic excellence, and outstanding performance among participants from over 500 schools across the nation. This achievement reflects remarkable dedication, perseverance, creativity, and a strong commitment to excellence. May this accomplishment inspire continued learning, growth, and even greater success in the future.`
    : `For active and enthusiastic participation in the ${comp} at ${esc(ev)}, a prestigious national-level academic competition, demonstrating commendable curiosity, effort, and a genuine spirit of learning alongside participants from over 500 schools across the nation. This certificate celebrates the dedication, courage, and commitment shown throughout the competition. May this experience inspire continued learning, growth, and even greater success in the future.`;
  try { $('#cQr').innerHTML = window.ITHQR.toSVG(C.verifyUrl(r.certId), { margin: 2, size: 200, dark: '#12305c', light: '#ffffff' }); } catch { put('cQr', 'QR'); }

  /* the words beside it */
  head(won ? 'Look at that.' : 'You did it.', `<b>${esc(r.name)}</b>${won ? ', ' + esc(R.place(r)[0].toLowerCase() + R.place(r).slice(1)) + ' in ' : ' took part in '}${esc(r.competition)}, ${esc(ev)}.`); $('.told .id').textContent = r.certId; $('.told .day').textContent = R.date(r.issueDate); $('[data-verify]').href = R.link('verifycertificate', r); page.classList.add(won ? 'won' : 'went');
  d.title = `Certificate: ${r.name} | Inspire Talent Hub`; page.classList.add('has');

  /* always drawn at 794 x 1123 and scaled as one piece, so nothing on it ever moves */
  const fit = () => { const k = vp.clientWidth / 794; sheet.style.transform = `scale(${k})`; vp.style.height = 1123 * k + 'px'; page.style.setProperty('--drop', 1123 * k + 'px'); }; fit(); addEventListener('resize', fit);
  const start = () => { page.classList.add('open'); if (won && !calm) setTimeout(() => { const b = vp.getBoundingClientRect(); R.petals(b.left + b.width / 2, Math.min(innerHeight * .55, b.top + 160), 130); }, 1250); }; Promise.race([d.fonts ? d.fonts.ready : 0, new Promise(x => setTimeout(x, 1500))]).then(() => requestAnimationFrame(start));

  /* printing the whole page lets a phone shrink the certificate to its own screen, so a copy goes into a frame that is exactly one A4 page wide */
  const print = b => {
    const was = b.textContent; b.disabled = true; b.textContent = 'Getting it ready…'; const old = $('#certPrintFrame'); if (old) old.remove();
    const x = d.createElement('iframe'); x.id = 'certPrintFrame'; x.title = 'Certificate, ready to print'; x.setAttribute('aria-hidden', 'true'); x.tabIndex = -1; x.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none'; d.body.append(x);
    const w = x.contentWindow, back = () => { b.disabled = false; b.textContent = was; }; let sent = false; const go = () => { if (sent) return; sent = true; back(); try { w.focus(); w.print(); } catch { window.print(); } };
    x.onload = async () => { const D = w.document; try { await Promise.race([Promise.all([D.fonts.ready, ...[...D.images].map(i => i.decode().catch(() => 0))]), new Promise(q => setTimeout(q, 2500))]); } catch {} setTimeout(go, 150); };
    const D = w.document; D.open(); D.write(`<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="${esc(location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, ''))}"><meta name="viewport" content="width=794"><title>${esc(r.name)}, certificate ${esc(r.certId)}</title><link rel="stylesheet" href="${esc($('link[href*="cert-sheet"]').getAttribute('href'))}"><style>@page{size:A4 portrait;margin:0}html,body{margin:0;padding:0;background:#fff}#certSheet{position:static!important;transform:none!important;width:210mm!important;height:296.9mm!important;border:0!important;box-shadow:none!important;border-radius:0!important}</style></head><body>${sheet.outerHTML.replace(/transform:[^;"]*;?/, '')}</body></html>`); D.close(); setTimeout(go, 5000);
  };
  $('[data-print]').addEventListener('click', e => print(e.currentTarget));
  $('[data-copy]').addEventListener('click', e => R.copy(location.origin + location.pathname + '?id=' + encodeURIComponent(r.certId), e.currentTarget, 'Link copied'));
})();
