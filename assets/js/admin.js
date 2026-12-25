/* The records office. Reads a spreadsheet, checks it, gives every row a certificate ID and hands back data/certificates.js,
   with everyone who was already on the register still in it: their printed codes have to keep working.
   Everything happens in this browser tab: nothing is uploaded, and nothing is published until the new file is committed. */
(() => {
  const C = window.ITHCert, d = document, $ = s => d.querySelector(s), id = s => d.getElementById(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---- the door. SHA-256 of the password; it keeps casual visitors out and is no substitute for a server ---- */
  const HASH = 'bf5415673de990354652f4efe1619670b8d7aa714f70ba2a11b6823d00886cb4', KEY = 'ith_admin_unlocked', gate = id('adminGate'), app = id('adminApp'), f = id('adminGateForm'), pass = id('adminPass'), wrong = id('adminGateErr');
  const bar = $('.top'); if (bar) bar.classList.add('on-dark'); const enter = () => { gate.remove(); app.hidden = false; if (bar) bar.classList.remove('on-dark'); };
  const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
  let known = false; try { known = sessionStorage.getItem(KEY) === '1'; } catch {} if (known) enter();
  else f.addEventListener('submit', async e => { e.preventDefault(); wrong.hidden = true; let ok = false; try { ok = await sha(pass.value) === HASH; } catch {} if (ok) { try { sessionStorage.setItem(KEY, '1'); } catch {} gate.classList.add('open'); setTimeout(() => { enter(); $('#adminApp h1').focus(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 520); return; } wrong.hidden = false; gate.classList.remove('shake'); void gate.offsetWidth; gate.classList.add('shake'); pass.value = ''; pass.focus(); });

  /* ---- the desk ---- */
  const COLS = ['regNo', 'certId', 'name', 'email', 'school', 'eventName', 'competition', 'category', 'year', 'participationStatus', 'resultStatus', 'rank', 'issueDate', 'certificateAvailable'];
  const LAB = { regNo: 'Reg No', certId: 'Certificate ID', name: 'Name', email: 'Email', school: 'School', eventName: 'Event Name', issueDate: 'Issue Date', competition: 'Competition', category: 'Category', year: 'Year', participationStatus: 'Participation', resultStatus: 'Result', rank: 'Rank', certificateAvailable: 'Cert' };
  let rows = [], t;
  const say = (m, bad) => { const p = id('told'); p.textContent = m; p.className = 'told-bar on' + (bad ? ' bad' : ''); clearTimeout(t); t = setTimeout(() => p.classList.remove('on'), bad ? 6000 : 3200); };

  const file = x => { if (!/\.csv$/i.test(x.name)) return say('That’s not a .csv file. In Excel, use “Save As” and choose CSV first.', true); const r = new FileReader(); r.onload = () => csv(r.result); r.readAsText(x); };
  const csv = text => { if (!String(text || '').trim()) return say('There’s nothing in it.', true); const L = C.parseCSV(text); if (L.length < 2) return say('It needs a heading row and at least one row of data.', true); take(C.rowsToRecords(L)); };
  const current = () => { const m = C.meta(); if (m.organizer) id('metaOrganizer').value = m.organizer; if (m.event) id('metaEvent').value = m.event; id('metaPublished').checked = C.resultsPublished(); id('metaDownloads').checked = C.downloadsEnabled(); take(C.records().map(r => ({ ...r })), true); };
  /* 25/05/2026 the way a spreadsheet writes it, 2026-05-25 the way the register does */
  const iso = s => { const m = String(s || '').trim().match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : String(s || '').trim(); };

  /* check each row, and give an ID to any good row that hasn't got one. An ID that exists is never changed */
  let old = false; const have = () => C.records();
  const take = (raw, isOld = false) => {
    old = isOld; const used = new Set([...raw, ...have()].map(r => String(r.certId || '').trim()).filter(Boolean)), seen = new Set();
    rows = raw.map((x, i) => { const r = C.normalizeRecord(x), v = C.validateRow(r, i); r.issueDate = iso(r.issueDate); if (r.issueDate && !/^\d{4}-\d\d-\d\d$/.test(r.issueDate)) { v.errors.push('Issue date should look like 25/05/2026'); v.ok = false; } if (v.ok && !r.certId) { let n = 0, k; do { k = C.makeCertId(r.year, r.competition, [r.regNo || r.name, r.name, r.competition, r.year], n ? String(n) : ''); n++; } while (used.has(k)); r.certId = k; used.add(k); } if (r.certId) { if (seen.has(r.certId)) { v.errors.push('Duplicate Certificate ID'); v.ok = false; } seen.add(r.certId); } return { r, ok: v.ok, errors: v.errors }; });
    id('keepRow').hidden = old || !have().length; draw(); say(`${rows.length} row${rows.length === 1 ? '' : 's'} read`);
  };
  const good = () => rows.filter(x => x.ok);
  const draw = () => {
    const G = good(), bad = rows.length - G.length; id('statTotal').textContent = rows.length; id('statValid').textContent = G.length; id('statErrors').textContent = bad; id('statCerts').textContent = G.filter(x => x.r.certId && x.r.certificateAvailable).length; $('.tally .bad').classList.toggle('some', bad > 0);
    const L = [...rows].sort((a, b) => a.ok - b.ok).slice(0, 200), val = (r, k) => k === 'certificateAvailable' ? (r[k] ? 'Yes' : 'No') : r[k];
    id('previewHead').innerHTML = `<tr><th scope="col">Check</th>${COLS.map(k => `<th scope="col">${LAB[k]}</th>`).join('')}</tr>`; id('previewBody').innerHTML = L.map(x => `<tr${x.ok ? '' : ' class="off"'}><td>${x.ok ? 'OK' : esc(x.errors.join('; '))}</td>${COLS.map(k => `<td>${esc(val(x.r, k))}</td>`).join('')}</tr>`).join('');
    id('reviewNote').textContent = (rows.length > 200 ? `The first 200 of ${rows.length}, problems first.` : bad ? 'Problems first.' : '') + (bad ? ' Rows with a problem are left out of the file.' : ''); id('reviewPanel').hidden = false; id('exportPanel').hidden = id('searchPanel').hidden = !G.length; find(); sum();
    id('reviewPanel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  const find = () => { const q = id('adminSearch').value.trim().toLowerCase(), L = good().filter(x => !q || [x.r.certId, x.r.name, x.r.school, x.r.competition, x.r.regNo].join(' ').toLowerCase().includes(q)).slice(0, 100); id('adminSearchBody').innerHTML = L.map(({ r }) => `<tr><td>${esc(r.certId)}</td><td>${esc(r.name)}</td><td>${esc(r.competition)}</td><td>${esc(r.resultStatus)}</td><td>${r.certificateAvailable ? 'Yes' : 'No'}</td></tr>`).join('') || '<tr><td colspan="5">Nobody by that name.</td></tr>'; };

  /* what goes in the file: the rows on screen, plus everyone already on the register unless you say otherwise. Email addresses stay out: anybody can open that file */
  const keeping = () => !old && id('metaKeep').checked, set = () => {
    const ev = id('metaEvent').value.trim() || 'Academic Kickoff Fest', day = id('metaIssued').value, mine = good().map(x => old ? x.r : { ...x.r, eventName: x.r.eventName || ev, issueDate: x.r.issueDate || day }), ids = new Set(mine.map(r => r.certId)), kept = keeping() ? have().filter(r => !ids.has(r.certId)) : [];
    return { meta: { ...C.meta(), source: 'import', generated: new Date().toISOString().slice(0, 10), resultsPublished: id('metaPublished').checked, downloadsEnabled: id('metaDownloads').checked, organizer: id('metaOrganizer').value.trim() || 'Inspire Talent Hub', event: kept.length ? C.meta().event || ev : ev }, records: [...kept, ...mine].map(({ email, ...r }) => r) };
  };
  const sum = () => { const n = good().length, k = keeping() ? set().records.length - n : 0, lost = !old && !keeping() ? have().filter(r => !good().some(x => x.r.certId === r.certId)).length : 0; id('sum').textContent = `${n + k} ${n + k === 1 ? 'person' : 'people'} in the file` + (k ? `: ${k} already on the register and ${n} from this sheet.` : '.') + (lost ? ` ${lost} certificate${lost === 1 ? '' : 's'} already issued would stop working.` : ''); id('sum').classList.toggle('bad', lost > 0); };
  const save = (name, text, type) => { const u = URL.createObjectURL(new Blob([text], { type })), a = d.createElement('a'); a.href = u; a.download = name; d.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); say(name + ' is in your downloads'); };
  const cell = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v, head = COLS.map(k => LAB[k]).join(',');
  const on = (k, ev, fn) => id(k).addEventListener(ev, fn);
  on('exportJs', 'click', () => save('certificates.js', '/* Inspire Talent Hub: published certificate & results dataset.\n * Generated by admin.html. Commit to data/certificates.js to publish.\n */\nwindow.ITH_CERT_DB = ' + JSON.stringify(set(), null, 2) + ';\n', 'text/javascript'));
  on('exportJson', 'click', () => save('certificates.json', JSON.stringify(set(), null, 2), 'application/json'));
  on('exportCsv', 'click', () => save('certificates.csv', head + '\n' + set().records.map(r => COLS.map(k => cell(k === 'certificateAvailable' ? (r[k] ? 'Yes' : 'No') : String(r[k] ?? ''))).join(',')).join('\n') + '\n', 'text/csv'));
  on('downloadTemplate', 'click', () => save('participants-template.csv', head + '\nITH2026-1001,,Sample Student,,Example Public School,Monsoon Minds,Poetry Writing Competition,Grades 6-8,2026,Participated,Winner,1st Place - Gold Medalist,25/10/2026,Yes\n', 'text/csv'));
  on('fileInput', 'change', e => { const x = e.target.files[0]; e.target.value = ''; if (x) file(x); }); on('loadPaste', 'click', () => csv(id('pasteArea').value)); on('loadCurrent', 'click', current); on('adminSearch', 'input', find); on('metaKeep', 'change', sum);
  const z = id('dropZone'); for (const e of ['dragover', 'dragenter']) z.addEventListener(e, x => { x.preventDefault(); z.classList.add('over'); }); for (const e of ['dragleave', 'drop']) z.addEventListener(e, x => { x.preventDefault(); z.classList.remove('over'); }); z.addEventListener('drop', e => { const x = e.dataTransfer.files[0]; if (x) file(x); });
})();
