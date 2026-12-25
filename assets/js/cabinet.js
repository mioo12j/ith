/* Find your result: a cabinet with one drawer for each competition. Type a name, the drawers rattle, yours opens and your card comes out. */
(() => {
  const R = window.ITHRec, { C, esc } = R, d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)], calm = R.calm;
  const f = $('#find-form'), q = f.elements.who, school = f.elements.school, out = $('#found'), cab = $('.cab'), box = $('.drawers', cab), all = C.records(), wait = ms => new Promise(r => setTimeout(r, ms));
  let pick = '', busy = 0;

  /* one drawer for each competition on file, and one that belongs to somebody else */
  const names = [...new Set(all.map(r => r.competition).filter(Boolean))].sort((a, b) => a.localeCompare(b)), D = {};
  const short = t => t.replace(/\s+(competition|contest|challenge)$/i, ''), face = t => `<span class="files" aria-hidden="true"><i></i><i></i><i></i></span><span class="face"><span class="tag">${esc(t)}</span></span>`;
  box.replaceChildren(...names.map(n => { const b = d.createElement('button'); b.type = 'button'; b.className = 'dr'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', n); b.innerHTML = face(short(n)); b.onclick = () => choose(pick === n ? '' : n, true); D[n] = b; return b; }));
  { const n = names.length, cols = 5, b = d.createElement('button'); b.type = 'button'; b.className = 'dr odd'; b.innerHTML = face('Lost and found') + '<img src="assets/art/cub-sleep.webp" width="306" height="440" alt="">'; b.onclick = () => { b.classList.toggle('open'); if (b.classList.contains('open')) { const r = b.getBoundingClientRect(); ITHSay('…five more minutes.', r.left + r.width / 2, r.top); } }; box.append(b); while ((box.children.length % cols) && n > cols) { const x = d.createElement('span'); x.className = 'dr blank'; x.setAttribute('aria-hidden', 'true'); x.innerHTML = face(''); box.append(x); } }

  /* only ask for things the register can answer */
  const has = k => all.some(r => String(r[k] || '').trim()), years = [...new Set(all.map(r => String(r.year)))].sort().reverse();
  for (const [k, lab, type] of [['regNo', 'Registration number', 'text'], ['email', 'Email you registered with', 'email']]) if (has(k)) { const p = d.createElement('div'); p.innerHTML = `<label for="q-${k}">${lab} <span class="opt">(optional)</span></label><input id="q-${k}" name="${k}" type="${type}" autocomplete="off">`; $('.f-more', f).append(p); }
  if (years.length > 1) { const p = d.createElement('div'); p.innerHTML = `<label for="q-year">Year <span class="opt">(optional)</span></label><select id="q-year" name="year"><option value="">Any year</option>${years.map(y => `<option>${esc(y)}</option>`).join('')}</select>`; $('.f-more', f).append(p); }

  const choose = (n, say) => { pick = n; for (const k in D) { D[k].setAttribute('aria-pressed', String(k === n)); D[k].classList.toggle('open', k === n); } $('.only', f).hidden = !n; $('.only b', f).textContent = n; if (say && n && !q.value.trim()) { tell(`<p class="note">That’s the ${esc(n)} drawer. Type your name and we’ll look in this one only.</p>`); } };
  $('.only button', f).onclick = () => { choose(''); q.focus(); };
  const tell = html => { out.innerHTML = html; };

  const card = (r, i) => { const w = R.win(r), g = R.medal(r); return `<article class="idx${w ? ' won' : ''}" style="--i:${i}" aria-label="${esc(r.competition)}"><h3 class="tab">${esc(r.competition)}</h3><div class="idx-in"><p class="name">${esc(r.name)}</p><p class="ev">${esc(R.event(r))}</p><p class="res">${w ? `<i class="medal ${g || 'gold'}" aria-hidden="true"></i>` : ''}${esc(R.place(r))}</p><dl class="fact">${[['Category', r.category], ['School', r.school], ['Issued', R.date(r.issueDate)], ['ID', r.certId]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd${a === 'ID' ? ' class="id"' : ''}>${esc(b)}</dd></div>`).join('')}</dl>${r.certId ? `<div class="row">${R.ready(r) ? `<a class="btn btn-gold" href="${R.link('certificate', r)}">Open the certificate</a>` : ''}<button class="link none" type="button" data-copy="${esc(r.certId)}">Copy the ID</button><a class="link" href="${R.link('verifycertificate', r)}">Check it’s genuine</a></div>` : ''}</div></article>`; };
  const cheer = L => { const n = L.filter(R.win).length; return L.length > 1 ? `${L.length} cards with your name on.` : n ? 'There you are. Look at that.' : 'There you are.'; };

  const show = async (L, from) => {
    tell(`<h2 class="d3" tabindex="-1">${cheer(L)}</h2><div class="cards">${L.map(card).join('')}</div>`); $('h2', out).focus({ preventScroll: true });
    if (L.length === 1 && L[0].certId) history.replaceState(null, '', '?id=' + encodeURIComponent(L[0].certId) + location.hash); into(out);
    if (!calm) $$('.idx', out).forEach((c, i) => { const s = D[L[i].competition], a = s && s.getBoundingClientRect(), b = c.getBoundingClientRect(); if (a) c.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(.16)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'none' }], { duration: 760, delay: i * 120, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }); });
    if (L.some(R.win)) { await wait(calm ? 0 : 620); const c = $('.won', out); if (!c) return; const b = c.getBoundingClientRect(); R.petals(b.left + b.width / 2, Math.min(innerHeight * .7, Math.max(120, b.top + 60)), 100); dispatchEvent(new CustomEvent('cue', { detail: 'yes' })); }
  };
  const into = x => { const r = x.getBoundingClientRect(); if (r.top < 90 || r.top > innerHeight * .55) scrollBy({ top: r.top - 110, behavior: calm ? 'instant' : 'smooth' }); };
  /* the same person in three competitions is one person; two people with one name are two */
  const people = L => { const m = new Map(); for (const r of L) { const k = R.plain(r.name) + '|' + R.plain(r.school); m.has(k) ? m.get(k).push(r) : m.set(k, [r]); } return [...m.values()]; };
  const which = (G, h) => { tell(`<h2 class="d3" tabindex="-1">${h}</h2><ul class="which">${G.map((g, i) => `<li><button type="button" data-i="${i}"><b>${esc(g[0].name)}</b><span>${esc([g[0].school, g.map(r => r.competition).join(', ')].filter(Boolean).join(' · '))}</span></button></li>`).join('')}</ul>`); $('h2', out).focus({ preventScroll: true }); into(out); $$('.which button', out).forEach(b => b.onclick = () => { const g = G[+b.dataset.i]; light(g); show(g); }); };
  const light = L => { const S = new Set(L.map(r => r.competition)); for (const k in D) D[k].classList.toggle('open', S.has(k)); };
  const none = (h, p) => { light([]); tell(`<h2 class="d3" tabindex="-1">${h}</h2><p>${p}</p>`); $('h2', out).focus({ preventScroll: true }); into(out); };

  const look = async () => {
    const v = q.value.trim(), sc = school.value.trim(), more = ['regNo', 'email', 'year'].map(k => [k, f.elements[k] ? f.elements[k].value.trim() : '']).filter(x => x[1]);
    if (!R.open() || !all.length) return none('Not open yet', 'Results for this event haven’t been published. They’ll be here as soon as they are.');
    if (!v && !more.some(([k]) => k !== 'year')) { tell(`<p class="note bad">${pick || sc ? 'Almost. We need your name as well, so that nobody can leaf through everyone else’s cards.' : 'Type your name first, or the ID from your certificate.'}</p>`); q.focus(); return; }
    const isId = R.looksLikeId(v); if (v && !isId && R.plain(v).replace(/ /g, '').length < 3) { tell('<p class="note bad">A little more of your name, please. Three letters at least.</p>'); q.focus(); return; }
    const me = ++busy; tell('<p class="note">Looking…</p>'); cab.classList.add('look'); light([]); await wait(calm ? 0 : 640); if (me !== busy) return; cab.classList.remove('look');
    if (isId) { const r = R.byId(v); if (!r) return none('No card has that ID', `We looked for “${esc(v)}”. Try it once more from the bottom of the certificate, or type your name instead.`); light([r]); return show([r]); }
    const ok = r => (!pick || r.competition === pick) && (!sc || R.plain(r.school).includes(R.plain(sc))) && more.every(([k, x]) => String(r[k] || '').trim().toLowerCase() === x.toLowerCase());
    let L = all.filter(r => ok(r) && (!v || R.named(r, v))), G = people(L);
    if (G.length === 1) { light(G[0]); return show(G[0]); }
    if (G.length > 8) return none('That’s a popular name', `It’s on ${G.length} people’s cards. Add your surname or your school and we’ll find the right one.`);
    if (G.length) { light(L); return which(G, 'Which one is you?'); }
    G = v ? people(all.filter(r => ok(r) && R.nearly(r, v))) : []; if (G.length && G.length < 7) { light(G.flat()); return which(G, 'Not that spelling. Is one of these you?'); }
    none('No card with that name', (pick || sc ? 'Not with those details, anyway. Try your name on its own.' : 'Try the spelling you used when you registered.') + ' If it still isn’t here, <a href="#ask">ask us to look</a>.');
  };

  f.addEventListener('submit', e => { e.preventDefault(); look(); });
  out.addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (b) R.copy(b.dataset.copy, b); });
  /* the short form up on the island hands over to this one */
  const h = $('#hero-find'); h && h.addEventListener('submit', e => { e.preventDefault(); const v = h.elements.id.value.trim(); if (!v) { h.elements.id.focus(); return; } q.value = v; choose(''); $('#find').scrollIntoView({ behavior: calm ? 'instant' : 'smooth' }); setTimeout(look, calm ? 0 : 700); });
  const u = new URLSearchParams(location.search), start = u.get('id') || u.get('name') || u.get('regNo') || ''; if (start.trim()) { q.value = start.trim(); $('#find').scrollIntoView({ behavior: 'instant' }); setTimeout(look, 250); }
})();
