/* Study Hub, the part you can't see: which chapters there are, what's in them, the questions, the exam papers and the progress kept on this device.
   No page code in here (that's study-app.js). A place in the syllabus is always { b: 'cbse', g: 8, s: 'science', ch: 'Friction' }.

   Data: assets/official/data/syllabus*.js list every chapter. study-questions*.js, study-content*.js and qbank-*.js hold the material, keyed
   'cbse|8|science|friction'. study-files.js says which of those a class needs, so nobody downloads all fourteen classes. After adding a data
   file, run  node tools/site/study-map.mjs  to rebuild that list. */
(() => {
  const W = window, SYL = W.ITH_SYLLABUS, DATA = 'assets/official/data/', BAGS = ['ITH_STUDY_Q', 'ITH_STUDY_CONTENT', 'ITH_QBANK']; if (!SYL) return;
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)], esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private window or full: carry on without */ } };

  /* ---------------------------------------------------------------- the syllabus */
  const boards = () => (SYL.boards || []).filter(b => b.active && SYL.tree[b.id]), subjects = (b, g) => (SYL.tree[b] && SYL.tree[b][g]) || [], subject = (b, g, s) => subjects(b, g).find(x => x.id === s);
  const key = c => `${c.b}|${c.g}|${c.s}|${slug(c.ch)}`, chapter = (b, g, s, sl) => { const S = subject(b, g, s); return S && S.chapters.find(x => slug(x) === sl); };

  /* ---------------------------------------------------------------- fetching one class
     study-questions.js and study-content.js replace the whole list instead of adding to it, so whatever was there is put back after each file. */
  const bag = {}, files = {}, ready = {}; const gather = () => { for (const n of BAGS) if (W[n] !== bag[n]) W[n] = bag[n] = Object.assign(bag[n] || {}, W[n]); }; gather();
  const fetchFile = f => files[f] || (files[f] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = DATA + f; s.async = false; s.onload = () => { gather(); ok(); }; s.onerror = () => { delete files[f]; s.remove(); no(new Error(f)); }; document.head.append(s); }));
  const need = (b, g) => (W.ITH_STUDY_FILES || {})[`${b}/${g}`] || [];
  const load = (b, g) => ready[b + g] || (ready[b + g] = Promise.all(need(b, g).map(fetchFile)).then(() => { load[b + g] = true; }, e => { delete ready[b + g]; throw e; }));
  const loaded = (b, g) => !!load[b + g], warm = (b, g) => { if (loaded(b, g) || warm[b + g]) return; warm[b + g] = 1; for (const f of need(b, g)) if (!files[f]) { const l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = DATA + f; document.head.append(l); } };

  /* ---------------------------------------------------------------- what a chapter holds */
  const Q = c => (W.ITH_STUDY_Q || {})[key(c)] || [], bank = c => (W.ITH_QBANK || {})[key(c)] || null;
  /* where nobody has written notes or cards yet, they're made from the questions, so an open chapter always has more than a test */
  const derive = c => { const qs = Q(c), seen = {}, notes = []; qs.forEach(q => { const t = q.e || q.q + ' ' + q.o[q.a]; if (t && !seen[t]) { seen[t] = 1; notes.push(t); } }); return { notes, cards: qs.map(q => ({ f: q.q, b: q.o[q.a] + (q.e ? '. ' + q.e : '') })) }; };
  const content = c => { const a = (W.ITH_STUDY_CONTENT || {})[key(c)] || {}, d = derive(c), own = !!(a.cards && a.cards.length); return { cards: own ? a.cards : d.cards, notes: a.notes && a.notes.length ? a.notes : d.notes, formulas: a.formulas || [], own }; };
  const open = c => { const x = content(c); return Q(c).length > 0 || x.cards.length > 0 || x.notes.length > 0 || x.formulas.length > 0; };

  const term = f => String(f).replace(/[:?.\s]+$/, '').trim(), lc = s => { s = String(s).trim(); return s.charAt(0).toLowerCase() + s.slice(1); }, cap = s => { s = String(s).trim(); return s.charAt(0).toUpperCase() + s.slice(1); }, bare = s => String(s).replace(/[.\s]+$/, ''), norm = s => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
  const terms = c => { const seen = {}; return content(c).cards.filter(x => { const k = norm(term(x.f)); return seen[k] ? false : (seen[k] = 1); }); };

  /* ---------------------------------------------------------------- questions */
  const AR = ['Both A and R are true and R is the correct explanation of A', 'Both A and R are true but R is not the correct explanation of A', 'A is true but R is false', 'A is false but R is true'];
  const shuffled = x => { const right = x.o[x.a], o = mix(x.o); return { q: x.q, o, a: o.indexOf(right), e: x.e, comp: x.comp, diff: x.diff }; };
  const four = (right, others) => { const seen = { [norm(right)]: 1 }, d = []; mix(others).forEach(x => { const k = norm(x); if (!seen[k]) { seen[k] = 1; d.push(x); } }); return d.length < 3 ? null : mix([right].concat(d.slice(0, 3))); };

  /* every one-mark question a chapter can give: written ones first, then ones made from the key words */
  function objective(c) {
    const cards = terms(c), backs = cards.map(x => x.b), names = cards.map(x => term(x.f)), often = {}, pool = [], seen = {}; cards.forEach(x => { const k = norm(bare(x.b)); often[k] = (often[k] || 0) + 1; });
    const add = (it, k) => { k = norm(k); if (!seen[k]) { seen[k] = 1; pool.push(it); } }, bk = bank(c);
    if (bk) { (bk.mcq || []).forEach(q => add(shuffled({ q: q.q, o: q.o, a: q.a, e: q.e || '', comp: !!q.comp, diff: q.d || 2 }), q.q)); (bk.ar || []).forEach((r, i) => add({ ar: true, A: r.A, R: r.R, a: r.a, e: r.e, comp: true, diff: 3 }, 'bank-ar-' + i)); }
    Q(c).forEach(q => add(shuffled({ q: q.q, o: q.o, a: q.a, e: q.e, comp: false, diff: q.d || 2 }), q.q));
    cards.forEach((x, i) => { const t = term(x.f), o = four(x.b, backs.filter((b, j) => j !== i && b !== x.b)); if (o) add({ q: /\?$/.test(x.f) ? x.f : `Which of the following correctly describes “${t}”?`, o, a: o.indexOf(x.b), e: `${t}: ${x.b}`, comp: false, diff: 1 }, 'fwd-' + t); });
    /* the other way round only works when the meaning belongs to exactly one word */
    cards.forEach((x, i) => { if (/\?$/.test(x.f)) return; const k = norm(bare(x.b)); if (often[k] !== 1 || bare(x.b).replace(/[^a-z0-9]/gi, '').length < 8) return; const t = term(x.f), o = four(t, names.filter((n, j) => j !== i && n !== t)); if (o) add({ q: `Identify the correct term: “${bare(x.b)}.”`, o, a: o.indexOf(t), e: `${t}: ${x.b}`, comp: true, diff: 2 }, 'rev-' + k); });
    const says = (x, back) => `${cap(term(x.f))} is correctly described as “${bare(back)}”.`;
    if (cards.length >= 2) { const idx = mix(cards.map((_, i) => i)); for (let n = 0; n < Math.min(4, cards.length); n++) { const i = idx[n], j = idx[(n + 1) % idx.length], x = cards[i], y = cards[j]; if (i === j) continue; if (n % 2 === 0) add({ ar: true, A: says(x, x.b), R: says(y, x.b), a: 2, comp: true, diff: 3 }, `ar-c-${i}-${j}`); else add({ ar: true, A: says(x, y.b), R: says(y, y.b), a: 3, comp: true, diff: 3 }, `ar-d-${i}-${j}`); } }
    return pool;
  }
  const test = c => objective(c).map(o => o.ar ? { q: `Assertion (A): ${o.A}  Reason (R): ${o.R}`, o: AR.slice(), a: o.a, e: o.e || 'Decide on A and R one at a time first. Only then ask whether R explains A.', diff: 3, comp: true } : { q: o.q, o: o.o.slice(), a: o.a, e: o.e, diff: o.diff || 2, comp: !!o.comp });
  const choose = (pool, level, n) => { let L = pool.slice(); if (level && level !== 'mixed') { const f = L.filter(q => String(q.diff) === String(level)); if (f.length >= 3) L = f; } L = mix(L); return L.slice(0, n === 'all' ? L.length : Math.min(+n || 10, L.length)); };

  /* lines from the notes, and key words with their own meaning or someone else's, so the way a line is written gives nothing away */
  function trueFalse(c) {
    const m = mix(terms(c)), line = (x, y) => `${cap(term(x.f))}: ${bare(y.b)}.`, TF = ['True', 'False'], L = mix(content(c).notes).slice(0, 4).map(n => ({ q: n, o: TF, a: 0, e: 'True. It’s straight from the notes.' }));
    m.slice(0, 6).forEach((x, i) => { const y = i % 3 === 1 ? x : m.slice(i + 1).concat(m.slice(0, i)).find(z => norm(bare(z.b)) !== norm(bare(x.b))); if (y) L.push({ q: line(x, y), o: TF, a: y === x ? 0 : 1, e: `${y === x ? 'True. ' : ''}${line(x, x)}` }); });
    return mix(L).slice(0, 10);
  }
  function gaps(c) {
    const cards = terms(c), names = cards.map(x => term(x.f)), L = [];
    cards.forEach((x, i) => { if (/\?$/.test(x.f)) return; const t = term(x.f), others = names.filter((n, j) => j !== i && n !== t); if (others.length < 3) return; const o = mix([t].concat(mix(others).slice(0, 3))); L.push({ q: `______: ${bare(x.b)}.`, o, a: o.indexOf(t), e: `The word is ${t}.` }); });
    return mix(L);
  }

  /* ---------------------------------------------------------------- the 80-mark paper
     A objective (1 mark, assertion-reason and competency included), B very short (2), C short (3), D medium (4), E long (up to 5), F three case studies (5).
     E takes up whatever A falls short by, so a paper is always exactly 80 marks, and D, E and F keep at least half of it competency-based. */
  const LET = 'ABCDEF', lines = n => `<div class="ws__lines ws__lines--${n}" aria-hidden="true"></div>`;
  const chunks = t => { const L = []; while (t > 0) { if (t >= 8) { L.push(5); t -= 5; } else if (t === 7) { L.push(4, 3); t = 0; } else if (t === 6) { L.push(3, 3); t = 0; } else { L.push(t); t = 0; } } return L; };
  function paper(c, set) {
    const S = subject(c.b, c.g, c.s), name = c.ch, cards = mix(terms(c)), notes = mix(content(c).notes), bk = bank(c); let at = 0; const some = k => Array.from({ length: k }, () => notes[at++ % notes.length] || notes[0] || name);
    const A = mix(objective(c)).sort((a, b) => (a.diff || 1) - (b.diff || 1)).slice(0, 20), from = v => ({ q: v.q, a: v.a, k: v.k, cm: v.cm });
    const B = bk && bk.vsa && bk.vsa.length >= 3 ? mix(bk.vsa).slice(0, 3).map(from) : cards.slice(0, 3).map(x => ({ q: /\?$/.test(x.f) ? 'Answer in brief: ' + x.f : pick(['Define the term ', 'State the meaning of ', 'What is meant by ']) + term(x.f) + '?', a: x.b }));
    let C; if (bk && bk.sa && bk.sa.length >= 4) C = mix(bk.sa).slice(0, 4).map(from); else { C = cards.slice(3, 6).map(x => ({ q: pick(['Explain, with a suitable example, ', 'Give reasons to support the statement about ', 'Briefly describe ']) + term(x.f) + '.', a: x.b })); while (C.length < 4) { const n = some(1)[0]; C.push({ q: `Give reasons: ${lc(bare(n))}. Explain why.`, a: n }); } }
    const D = bk && bk.ma && bk.ma.length >= 3 ? mix(bk.ma).slice(0, 3).map(from) : mix([`Apply the concepts of “${name}” to a real-life situation and explain your reasoning.`, `Analyse how the key ideas of “${name}” are connected, using suitable examples.`, `A student observes something related to “${name}”. Explain what happens and why.`, `Justify, with examples, why the concepts of “${name}” are important in everyday life.`, `Compare and contrast two important ideas from “${name}”, giving reasons.`]).slice(0, 3).map(q => ({ q, a: some(2).join(' ') }));
    const la = bk && bk.la && bk.la.length ? mix(bk.la) : null, long = mix([`Explain in detail, with suitable examples, the important principles of “${name}”.`, `Discuss comprehensively the main concepts of “${name}” and their significance.`, `Evaluate the importance of “${name}” and describe how it applies in practice.`, `Describe, step by step, how the key ideas of “${name}” work together.`, `With reference to real situations, critically explain the concepts of “${name}”.`, `Summarise the essential ideas of “${name}” and explain their practical uses with examples.`, `Explain the cause-and-effect relationships involved in “${name}”, using examples.`]);
    let F; if (bk && bk.cs && bk.cs.length >= 3) F = mix(bk.cs).slice(0, 3).map(x => ({ p: x.p, q: x.q.slice() })); else { const ask = mix(['explain one real-life application of the idea described.', 'analyse why this idea is important, giving an example.', 'explain how this concept can be applied to solve a problem.', 'justify the main conclusion using evidence from the passage.']); F = [0, 1, 2].map(i => { const p = some(2).join(' '); return { p, q: [{ q: `With reference to Passage ${i + 1}, state the main idea it presents.`, a: p, m: 2 }, { q: `From Passage ${i + 1}, ${ask[i]}`, a: p, m: 3 }] }; }); }

    const ans = []; let comp = 0, h = ''; const note = (a, x) => ans.push({ a, k: x && x.k, cm: x && x.cm }), row = (q, m, n) => `<li><div class="ws__qrow"><p class="ws__q">${q}</p><span class="ws__marks">[${m}]</span></div>${n}</li>`, head = (l, t, n) => `<h2 class="ws__sec">Section ${l} &middot; ${t} <span class="ws__sec-note">(${n})</span></h2>`;
    h += head('A', 'Objective', `${A.length} questions &times; 1 mark; includes assertion-reason &amp; competency items`) + '<p class="ws__secinstr">Choose the correct option. For assertion-reason questions, mark the option using the code: (a) both A and R true, R explains A; (b) both true, R does not explain A; (c) A true, R false; (d) A false, R true.</p><ol class="ws__list">';
    A.forEach(o => { if (o.comp) comp++; const O = o.ar ? AR : o.o; note(`(${LET[o.a].toLowerCase()}) ${O[o.a]}`); h += row(o.ar ? `Assertion (A): ${esc(o.A)}<br>Reason (R): ${esc(o.R)}` : esc(o.q), 1, `<div class="ws__opts${o.ar ? ' ws__opts--ar' : ''}">${O.map((t, i) => `<span class="ws__opt">(${LET[i].toLowerCase()}) ${esc(t)}</span>`).join('')}</div>`); });
    h += '</ol>' + head('B', 'Very Short Answer', '2 marks each') + '<ol class="ws__list">'; B.forEach(x => { note(x.a, x); h += row(esc(x.q), 2, lines(2)); });
    h += '</ol>' + head('C', 'Short Answer', '3 marks each') + '<ol class="ws__list">'; C.forEach(x => { note(x.a, x); h += row(esc(x.q), 3, lines(3)); });
    h += '</ol>' + head('D', 'Medium Answer', 'competency-based, 4 marks each') + '<ol class="ws__list">'; D.forEach(x => { comp += 4; note(x.a, x); h += row(esc(x.q), 4, lines(5)); });
    const sum = L => L.reduce((t, x) => t + (x.m || 0), 0), fm = F.reduce((t, x) => t + sum(x.q), 0), em = 80 - (A.length + B.length * 2 + C.length * 3 + D.length * 4 + fm);
    h += '</ol>' + head('E', 'Long Answer', `HOTS / analysis, ${em} marks`) + '<ol class="ws__list">'; chunks(em).forEach((m, i) => { const x = la && la[i]; comp += m; if (x) note(x.a, x); else note(some(3).join(' ')); h += row(esc(x ? x.q : long[i % long.length]), m, lines(m >= 5 ? 8 : 6)); });
    h += '</ol>' + head('F', 'Case-Based Study', 'source-based competency, 5 marks each') + '<p class="ws__secinstr">Read each passage carefully and answer the questions that follow.</p>';
    F.forEach((x, i) => { comp += sum(x.q); h += `<div class="ws__case"><p class="ws__case-lead">Passage ${i + 1}</p><p class="ws__case-body">${esc(x.p)}</p></div><ol class="ws__list ws__list--case">`; x.q.forEach(q => { note(q.a, q); h += row(esc(q.q), q.m, lines(q.m >= 3 ? 3 : 2)); }); h += '</ol>'; });

    const total = A.length + B.length * 2 + C.length * 3 + D.length * 4 + em + fm, share = Math.round(comp / total * 100), logo = n => `<img class="ws__logo" src="assets/cert/logo.png" alt="${n === 120 ? 'Inspire Talent Hub' : ''}" width="${n}" height="${n}">`, mark = '<img class="ws__wm" src="assets/cert/seal.png" alt="" aria-hidden="true">';
    const scheme = [['A', 'Objective', A.length], ['B', 'Very Short', B.length * 2], ['C', 'Short', C.length * 3], ['D', 'Medium', D.length * 4], ['E', 'Long', em], ['F', 'Case-Based', fm]].map(r => `<span class="ws__scheme-cell"><b>${r[0]}</b> ${r[1]} &middot; ${r[2]}m</span>`).join('');
    const top = `<div class="ws__head">${logo(120)}<div class="ws__headtext"><div class="ws__brand">Inspire Talent Hub &middot; Study Hub</div><h1 class="ws__title">${esc(name)}</h1><p class="ws__meta">Class ${c.g} &middot; ${esc(S ? S.name : '')} &middot; Sample Question Paper, Set ${set}</p></div><div class="ws__stamp"><span>Time: 3 hours</span><span>Max Marks: ${total}</span></div></div><p class="ws__namebar">Name: __________________________   Class/Sec: _________   Roll No.: ______   Date: __________</p><div class="ws__instr"><strong>General Instructions:</strong> (i) All questions are compulsory. (ii) The question paper has six sections, A to F. (iii) Section A has ${A.length} objective questions of 1 mark each (with assertion-reason). (iv) Section B has very short answer questions (2 marks), Section C short answer (3 marks), Section D medium answer (4 marks), Section E long answer (5 marks) and Section F case/source-based questions (5 marks each). (v) Marks are indicated against each question. (vi) About ${share}% of the paper is competency-based (application, analysis, reasoning and case study). (vii) Write neatly in the space provided; there is no overall choice.</div><div class="ws__scheme"><span class="ws__scheme-title">Marking scheme:</span>${scheme}<span class="ws__scheme-cell ws__scheme-cell--tot"><b>Total</b> ${total}m</span></div><hr class="ws__rule">`;
    const answers = `<div class="ws__keypage"><div class="ws__head ws__head--key">${logo(70)}<div class="ws__headtext"><div class="ws__brand">Inspire Talent Hub &middot; Marking Scheme / Answer Key</div><h2 class="ws__title ws__title--sm">${esc(name)}, Set ${set}</h2></div></div><ol class="ws__keylist">${ans.map((x, i) => `<li><span class="ws__keyq">Q${i + 1}.</span> ${esc(x.a)}${x.k && x.k.length ? `<br><span class="ws__keyhint"><b>Expected key terms:</b> ${esc(x.k.join(', '))}</span>` : ''}${x.cm ? `<br><span class="ws__keyhint"><b>Common error to avoid:</b> ${esc(x.cm)}</span>` : ''}</li>`).join('')}</ol><p class="ws__keynote">For subjective and case-based questions the key gives the expected points; award full marks for any correct equivalent explanation with valid examples. Deduct for missing key terms or the common errors noted above.</p></div>`;
    return `<section class="ws-paper">${mark}<div class="ws__inner">${top}${h}</div></section><section class="ws-paper ws-paper--key">${mark}<div class="ws__inner">${answers}</div></section>`;
  }
  const papers = (c, n) => Array.from({ length: n }, (_, i) => paper(c, i + 1)).join('');
  /* its own small document at A4 width, so a phone's narrow screen and the site's styles can't touch it */
  const sheet = html => `<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="${location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '')}"><meta name="viewport" content="width=794"><title>Inspire Talent Hub exam paper</title><link rel="stylesheet" href="assets/print-paper.css"></head><body><div id="wsSheet">${html}</div></body></html>`;
  function print(html) {
    const old = document.getElementById('wsPrintFrame'); if (old) old.remove(); const f = document.createElement('iframe'); let done = false; f.id = 'wsPrintFrame'; f.setAttribute('aria-hidden', 'true'); f.title = 'Exam paper for printing'; f.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none;'; document.body.append(f);
    const go = () => { if (done) return; done = true; try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { W.print(); } }; f.onload = () => setTimeout(go, 400); const d = f.contentWindow.document; d.open(); d.write(sheet(html)); d.close(); setTimeout(go, 1400);
  }

  /* ---------------------------------------------------------------- progress, on this device only
     ith_stats, ith_bookmarks, ith_goal, ith_last, ith_attempts and ith_wrong are what the old Study Hub used, unchanged, so nobody loses their streak. ith_marks (highlighted notes) is new. */
  const day = t => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }, pct = (a, b) => b ? Math.round(a / b * 100) : 0, GOAL = 20;
  const Dash = {
    record: e => { if (!e) return; if (e.elapsed > 6000) e.elapsed = Math.round(e.elapsed / 1000); save('ith_stats', read('ith_stats', []).concat(e).slice(-600)); },
    stats: () => read('ith_stats', []), setLast: e => e && save('ith_last', e), getLast: () => read('ith_last', null),
    isBookmarked: k => !!read('ith_bookmarks', {})[k], listBookmarks: () => Object.values(read('ith_bookmarks', {})).sort((a, b) => b.ts - a.ts),
    toggleBookmark: e => { const m = read('ith_bookmarks', {}); if (m[e.key]) { delete m[e.key]; save('ith_bookmarks', m); return false; } m[e.key] = Object.assign({}, e, { ts: Date.now() }); save('ith_bookmarks', m); return true; },
    chapterProgress: k => { let n = 0, best = 0, last = 0, c = 0, t = 0; Dash.stats().forEach(r => { if (r.key === k) { n++; best = Math.max(best, r.pct); last = r.pct; c += r.correct; t += r.total; } }); return { attempts: n, best, last, avg: pct(c, t), mastered: n > 0 && best >= 85 }; },
    hasActivity: () => Dash.stats().length > 0 || Dash.listBookmarks().length > 0 || !!Dash.getLast(),
    goal: () => +read('ith_goal', { target: GOAL }).target || GOAL, setGoal: n => save('ith_goal', { target: Math.max(5, Math.min(500, n)) }),
    marks: k => read('ith_marks', {})[k] || [], toggleMark: (k, t) => { const m = read('ith_marks', {}), L = m[k] || [], on = !L.includes(t); m[k] = on ? L.concat(t) : L.filter(x => x !== t); if (!m[k].length) delete m[k]; save('ith_marks', m); return on; },
    summary: () => {
      const S = { tests: 0, asked: 0, right: 0, time: 0, compT: 0, compC: 0, chapters: {}, subjects: {}, days: {} };
      Dash.stats().forEach(r => { S.tests++; S.asked += r.total || 0; S.right += r.correct || 0; S.time += r.elapsed || 0; S.compT += r.compTotal || 0; S.compC += r.compCorrect || 0; const d = day(r.ts); S.days[d] = (S.days[d] || 0) + (r.total || 0);
        const x = S.chapters[r.key] || (S.chapters[r.key] = { key: r.key, board: r.board, grade: r.grade, subjectId: r.subjectId, subjectName: r.subjectName, chapter: r.chapter, best: 0, correct: 0, total: 0 }); x.best = Math.max(x.best, r.pct); x.correct += r.correct || 0; x.total += r.total || 0;
        const k = `${r.board}|${r.grade}|${r.subjectId}`, u = S.subjects[k] || (S.subjects[k] = { board: r.board, grade: r.grade, subjectId: r.subjectId, name: r.subjectName, correct: 0, total: 0, chapters: {} }); u.correct += r.correct || 0; u.total += r.total || 0; u.chapters[r.key] = 1; });
      const L = Object.values(S.chapters).map(x => Object.assign(x, { pct: pct(x.correct, x.total) })); S.weak = L.filter(x => x.total >= 4 && x.pct < 60).sort((a, b) => a.pct - b.pct); S.strong = L.filter(x => x.total >= 4 && x.pct >= 85).sort((a, b) => b.pct - a.pct); S.bySubject = Object.values(S.subjects).map(u => Object.assign(u, { pct: pct(u.correct, u.total), n: Object.keys(u.chapters).length })).sort((a, b) => b.total - a.total);
      S.practised = L.length; S.accuracy = pct(S.right, S.asked); S.thinking = pct(S.compC, S.compT); S.today = S.days[day(Date.now())] || 0;
      const back = n => { const d = new Date(); d.setDate(d.getDate() - n); return d; }; let n = S.today ? 0 : 1, run = 0; while (S.days[day(back(n))]) { run++; n++; } S.streak = run; S.week = [6, 5, 4, 3, 2, 1, 0].map(i => ({ date: back(i), n: S.days[day(back(i))] || 0 })); return S;
    },
  };
  const attempts = c => read('ith_attempts', {})[key(c)] || [], wrong = c => read('ith_wrong', {})[key(c)] || [];
  function saveTest(c, res, asked, mode) {
    const k = key(c), all = read('ith_attempts', {}), w = read('ith_wrong', {}), S = subject(c.b, c.g, c.s); all[k] = (all[k] || []).concat({ date: new Date().toLocaleDateString(), correct: res.correct, total: res.total, pct: res.pct }).slice(-10); save('ith_attempts', all); w[k] = (res.wrong || []).slice(0, 20); save('ith_wrong', w);
    const missed = new Set((res.wrong || []).map(x => x.q)), comp = (asked || []).filter(q => q.comp);
    Dash.record({ ts: Date.now(), key: k, board: c.b, grade: c.g, subjectId: c.s, subjectName: S ? S.name : c.s, chapter: c.ch, correct: res.correct, total: res.total, pct: res.pct, elapsed: res.elapsed || 0, mode: mode || 'practice', compTotal: comp.length, compCorrect: comp.filter(q => !missed.has(q.q)).length });
  }

  W.ITHDash = Dash; W.ITHStudy = { SYL, slug, mix, key, boards, subjects, subject, chapter, load, loaded, warm, questions: Q, content, open, term, terms, test, choose, trueFalse, gaps, papers, sheet, print, attempts, wrong, saveTest };
  /* for checking papers by script: __ithPaper('cbse', 8, 'science', 'Friction', 1) */
  W.__ithPaper = (b, g, s, ch, set) => paper({ b, g, s, ch }, set || 1);
})();
