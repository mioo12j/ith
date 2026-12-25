/* Is this certificate real? Type the ID, scan the code or pick a photo of it. The slip on the counter turns over with the answer. */
(() => {
  const R = window.ITHRec, { C, esc } = R, d = document, $ = (s, r = d) => r.querySelector(s), calm = R.calm, wait = ms => new Promise(r => setTimeout(r, ms));
  const desk = $('#desk'), f = $('#verify-form'), inp = f.elements.id, slip = $('#slip'), front = $('.front', desk), isle = $('.dio');
  const cue = c => { isle.dataset.cue = c; dispatchEvent(new CustomEvent('cue', { detail: c })); };
  const turn = back => { front.inert = back; slip.inert = !back; desk.classList.toggle('over', back); };
  let busy = 0;

  const rows = r => [['Competition', r.competition], ['Category', r.category], ['Event', R.event(r)], ['Issued', R.date(r.issueDate)], ['ID', r.certId]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd${a === 'ID' ? ' class="id"' : ''}>${esc(b)}</dd></div>`).join('');
  const yes = r => `<h2 class="d3" aria-level="1" tabindex="-1">Yes, it’s real</h2><p class="to">This certificate belongs to</p><p class="name">${esc(r.name)}</p><p class="res">${R.win(r) ? `<i class="medal ${R.medal(r) || 'gold'}" aria-hidden="true"></i>` : ''}${esc(R.place(r))}</p><dl class="fact">${rows(r)}</dl><p class="tip">Does the paper say the same? If anything on it is different, it’s been changed.</p><div class="row">${R.ready(r) ? `<a class="btn btn-gold btn-s" href="${R.link('certificate', r)}">See the certificate</a>` : ''}<button class="btn btn-cream btn-s" type="button" data-again>Check another</button></div>`;
  const no = id => `<h2 class="d3" aria-level="1" tabindex="-1">We don’t know this one</h2><p>Nothing in our register has the ID <b class="id">${esc(id)}</b></p><p>One wrong character is enough to miss, so read it again from the bottom of the certificate. Scanning the code is safer than typing.</p><p>Still nothing? <a href="contact.html">Send it to us</a> and a person will look.</p><div class="row"><button class="btn btn-gold btn-s" type="button" data-again>Try again</button></div>`;

  const check = async raw => {
    const id = String(raw || '').trim().slice(0, 80); if (!id) { hint('Type the ID first. It’s printed along the bottom of the certificate.', true); inp.focus(); return; }
    if (!C.records().length) { hint('We couldn’t open the register. Check your connection and load the page again.', true); return; }
    const me = ++busy; inp.value = id; desk.classList.add('busy'); hint('Looking…'); cue('look'); await wait(calm ? 0 : 950); if (me !== busy) return; desk.classList.remove('busy'); hint();
    const r = R.byId(id) || R.byId(R.idFrom(id)); slip.className = 'side back ' + (r ? 'yes' : 'no'); slip.innerHTML = r ? yes(r) : no(id); turn(true); cue(r ? 'yes' : 'no'); $('h2', slip).focus({ preventScroll: true });
    history.replaceState(null, '', r ? '?id=' + encodeURIComponent(r.certId) : location.pathname);
    if (scrollY > innerHeight * .5) scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
  };
  const said = $('.hint', f), first = said.innerHTML; const hint = (t, bad) => { if (t) said.textContent = t; else said.innerHTML = first; said.classList.toggle('bad', !!bad); };
  f.addEventListener('submit', e => { e.preventDefault(); check(inp.value); });
  slip.addEventListener('click', e => { if (!e.target.closest('[data-again]')) return; turn(false); cue(''); history.replaceState(null, '', location.pathname); inp.value = ''; inp.focus({ preventScroll: true }); });

  /* ---- the camera ---- */
  const box = $('#scan'), video = $('video', box), msg = $('.scan-say', box), pic = $('#scan-file'); let stream = null, on = false, reader = null;
  const load = src => new Promise((ok, bad) => { const s = d.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad; d.head.append(s); });
  /* most phones and laptops can't read codes by themselves, so bring a reader along when that's the case */
  const getReader = async () => { if (reader) return reader; try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) { const b = new BarcodeDetector({ formats: ['qr_code'] }); return reader = async x => { const c = await b.detect(x); return c.length ? c[0].rawValue : ''; }; } } catch {} if (!window.jsQR) await load('assets/js/vendor/jsqr.js'); const c = d.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); return reader = async x => { const w = x.videoWidth || x.naturalWidth || x.width, h = x.videoHeight || x.naturalHeight || x.height; if (!w) return ''; for (const m of x.videoWidth ? [640] : [1000, 1800, 600]) { const k = Math.min(1, m / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k); g.drawImage(x, 0, 0, c.width, c.height); const i = g.getImageData(0, 0, c.width, c.height), q = window.jsQR(i.data, c.width, c.height); if (q && q.data) return q.data; } return ''; }; };
  const stop = () => { on = false; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; };
  const got = text => { const id = R.idFrom(text); stop(); if (box.open) box.close(); if (id) check(id); else { inp.value = ''; hint('That code isn’t from one of our certificates. Ours open this website.', true); } };
  const scan = async () => {
    box.classList.remove('off'); msg.textContent = 'Starting the camera…'; box.showModal();
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) return blind('This browser can’t open a camera here.');
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); } catch { return blind('We couldn’t use the camera. You may have to allow it in your browser.'); }
    if (!box.open) return stop(); video.srcObject = stream; try { await video.play(); const read = await getReader(); on = true; msg.textContent = 'Hold the code inside the frame.'; while (on) { const t = video.readyState > 1 ? await read(video).catch(() => '') : ''; if (!on) return; if (t) return got(t); await wait(110); } } catch { blind('The scanner didn’t load.'); }
  };
  const blind = t => { stop(); box.classList.add('off'); msg.textContent = t + ' Pick a photo of the code instead, or point your phone’s own camera app at it. It opens this page.'; };
  $('#scan-go').addEventListener('click', scan); box.addEventListener('close', stop); $('[data-close]', box).addEventListener('click', () => box.close());
  pic.addEventListener('change', async () => { const file = pic.files[0]; pic.value = ''; if (!file) return; msg.textContent = 'Reading your photo…'; const i = new Image(), u = URL.createObjectURL(file); try { i.src = u; await i.decode(); const t = await (await getReader())(i); if (t) return got(t); msg.textContent = 'We couldn’t find a code in that photo. Try one that’s closer and in focus.'; } catch { msg.textContent = 'We couldn’t open that photo.'; } finally { URL.revokeObjectURL(u); } });

  /* ---- a whole pile ---- */
  const many = $('#many-form'), list = $('#many'); many.addEventListener('submit', e => { e.preventDefault(); const L = [...new Set(many.elements.ids.value.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean))].slice(0, 200); if (!L.length) { list.innerHTML = '<p class="note bad">Paste at least one ID.</p>'; return; }
    const out = L.map(s => [s, R.byId(s) || R.byId(R.idFrom(s))]), n = out.filter(x => x[1]).length;
    list.innerHTML = `<h3 tabindex="-1">${n === L.length ? (n === 1 ? 'It’s on our register' : `All ${n} are on our register`) : `${n} of ${L.length} ${n === 1 ? 'is' : 'are'} on our register`}</h3><ol class="pile">${out.map(([s, r], i) => `<li class="${r ? 'ok' : 'bad'}" style="--i:${Math.min(i, 14)}"><i aria-hidden="true">${r ? '✓' : '✕'}</i><span class="id">${esc(r ? r.certId : s)}</span><span>${r ? `<b>${esc(r.name)}</b>${esc(R.place(r))}, ${esc(r.competition)}` : '<b>Not found</b>Check the ID for a slip'}</span></li>`).join('')}</ol>`; $('h3', list).focus(); });

  /* a link or a scanned code brings its own ID */
  const p = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)); let id = ''; for (const k of R.KEYS) if (!id) id = (p.get(k) || h.get(k) || '').trim(); id ||= R.idFrom(location.search + ' ' + location.hash); if (id) check(id);
})();
