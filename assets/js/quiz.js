/* One question at a time. The Practice Arena and every test in the Study Hub run on this.
   ITHQuiz.start([{ q, o: [options], a: index of the right one, e: why, meta: 'Science' }], {
     root      where it goes
     label     what this round is ("Class 8 Science, Friction")
     head      a line above the questions, such as "True or false?"
     timed     30 seconds a question
     instant   false: say nothing until the end, and let them change an answer before moving on (exam mode)
     buddy     'pip', 'orin', 'moss', 'coon' or 'cub' stands next to the explanation; leave it out for nobody
     again, back   words on the two buttons at the end
     onStep({ i, n, right, at, ok, end })   after every answer (at: which one was picked), and once more at the end
     onAsk(i)  when a new question goes up
     room      how much of the top of the window is covered by things that stay there (100)
     level     the heading level of the question, where the page's own title is out of sight meanwhile
     home      true: after an answer, scroll back as near to the top of the page as the explanation allows
     onFinish({ correct, total, pct, elapsed, wrong: [questions] }), onRetry() -> new questions or null, onExit()
   }) */
(() => {
  const d = document, SEC = 30, LET = 'ABCDEF', calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => { const n = d.createElement('i'); n.textContent = s == null ? '' : s; return n.innerHTML; };
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)], clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, took = s => s < 60 ? `${s} seconds` : `${Math.floor(s / 60)} min ${s % 60} s`;
  /* true or false, the four assertion-reason answers, and "none of these" only make sense in the order they were written */
  const fixed = o => /^true$/i.test(o[0]) || /^Both A and R/.test(o[0]) || o.some(x => /^(all|none|both|neither) of (these|the above|them)/i.test(x));
  const words = q => { const m = /^Assertion \(A\):\s*([\s\S]*?)\s+Reason \(R\):\s*([\s\S]*)$/.exec(q); return m ? `<span><small>Assertion (A)</small>${esc(m[1])}</span><span><small>Reason (R)</small>${esc(m[2])}</span>` : esc(q); };
  const petals = (el, n) => { if (calm()) return; const r = el.getBoundingClientRect(), C = ['#ff9fc0', '#ffd0e0', '#f3b73c', '#5ecabb', '#fff']; for (let i = 0; i < n; i++) { const p = d.createElement('i'), s = 7 + Math.random() * 8, x = (Math.random() - .5) * 260, up = 40 + Math.random() * 130; p.className = 'qz-bit'; p.style.cssText = `left:${r.left + r.width * (.1 + Math.random() * .8)}px;top:${r.top + r.height / 2}px;width:${s}px;height:${s * .7}px;background:${C[i % 5]}`; d.body.append(p); p.animate([{ transform: 'none' }, { transform: `translate(${x * .6}px, ${-up}px) rotate(90deg)`, easing: 'ease-in' }, { transform: `translate(${x}px, ${120 + Math.random() * 120}px) rotate(240deg)`, opacity: 0 }], { duration: 900 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove(); } };
  const YES = ['Yes!', 'Got it.', 'Exactly.', 'That’s the one.', 'Lovely.', 'Right.'], NO = ['Not this time.', 'Close.', 'Not quite.', 'Good try.'];
  let stop = null;

  function start(list, o = {}) {
    const root = o.root; if (!root || !list || !list.length) return; if (stop) stop();
    const lv = o.level ? ` aria-level="${o.level}"` : '';
    root.innerHTML = `<div class="qz">${o.head ? `<p class="qz-hd">${esc(o.head)}</p>` : ''}<div class="qz-top"><p class="qz-n"></p><p class="qz-run" hidden></p><p class="qz-t"><span class="vh">Time so far </span><span></span></p></div><ol class="qz-row" aria-hidden="true"></ol><div class="qz-fuse" hidden><i></i><b></b></div><div class="qz-ask"><p class="qz-tag"></p><h2${lv} tabindex="-1"></h2></div><ol class="qz-o"></ol><div class="qz-why" hidden><p role="status"></p><button class="btn btn-gold" type="button"></button></div><button class="link none qz-quit" type="button">Stop here</button></div><div class="qz-end" hidden></div>`;
    const $ = s => root.querySelector(s), box = $('.qz'), end = $('.qz-end'), num = $('.qz-n'), run = $('.qz-run'), time = $('.qz-t span:last-child'), row = $('.qz-row'), fuse = $('.qz-fuse'), h = $('h2'), tag = $('.qz-tag'), ol = $('.qz-o'), why = $('.qz-why'), say = $('.qz-why p'), next = $('.qz-why button'), quit = $('.qz-quit');
    let Q, n, t0, secs, tick, burn, streak, best, live = true; const room = o.room || 100;
    const halt = () => { clearInterval(tick); clearInterval(burn); }, tell = x => o.onStep && o.onStep(Object.assign({ i: n, n: Q.length, right: Q.filter(q => q.chosen === q.a).length }, x));
    stop = () => { live = false; halt(); d.removeEventListener('keydown', keys); };

    const round = L => { Q = L.map(q => { const order = fixed(q.o) ? q.o.map((_, i) => i) : mix(q.o.map((_, i) => i)); return { q: q.q, e: q.e || '', meta: q.meta || '', src: q, o: order.map(i => q.o[i]), a: order.indexOf(q.a), chosen: null }; }); n = 0; streak = best = secs = 0; t0 = Date.now(); end.hidden = true; box.hidden = false; row.classList.toggle('many', Q.length > 30); row.innerHTML = Q.map(() => '<li></li>').join(''); halt(); time.textContent = '0:00'; tick = setInterval(() => { secs = Math.floor((Date.now() - t0) / 1000); time.textContent = clock(secs); }, 500); ask(true); };

    const ask = first => {
      clearInterval(burn); const q = Q[n]; box.classList.remove('done', 'good', 'bad'); num.innerHTML = `<b>${n + 1}</b> of ${Q.length}`; [...row.children].forEach((x, i) => x.classList.toggle('now', i === n)); tag.textContent = q.meta; tag.hidden = !q.meta; h.innerHTML = words(q.q); h.classList.toggle('long', q.q.length > 110); why.hidden = true; quit.textContent = 'Stop here';
      ol.innerHTML = q.o.map((x, i) => `<li style="--i:${i}"><button type="button"><b>${LET[i]}</b><span>${esc(x)}</span></button></li>`).join(''); ol.querySelectorAll('button').forEach((b, i) => { b.onclick = () => answer(i); });
      if (o.onAsk) o.onAsk(n); if (!first) { h.focus({ preventScroll: true }); const y = box.getBoundingClientRect().top; if (y < room - 90 && !o.home) scrollBy({ top: y - room + 10, behavior: 'instant' }); }
      if (o.timed) { let left = SEC; const b = fuse.querySelector('b'), i = fuse.querySelector('i'), t = Date.now(); fuse.hidden = false; fuse.classList.remove('low'); b.textContent = SEC; i.style.animation = 'none'; void i.offsetWidth; i.style.animation = ''; burn = setInterval(() => { left = Math.max(0, SEC - Math.floor((Date.now() - t) / 1000)); b.textContent = left; fuse.classList.toggle('low', left <= 6); if (!left) { clearInterval(burn); answer(-1); } }, 250); } else fuse.hidden = true;
    };

    const answer = i => {
      const q = Q[n], B = [...ol.querySelectorAll('button')]; if (q.chosen !== null && (o.instant !== false || i < 0)) return; clearInterval(burn); q.chosen = i; const ok = i === q.a, last = n === Q.length - 1; box.classList.add('done'); next.textContent = last ? 'See how it went' : 'Next question';
      if (o.instant === false) { B.forEach((b, j) => { b.classList.toggle('mine', j === i); b.setAttribute('aria-pressed', j === i); }); row.children[n].className = 'mine'; say.innerHTML = i < 0 ? '<b>Time’s up.</b>' : 'You can still change it.'; why.className = 'qz-why plain'; }
      else {
        B.forEach((b, j) => { b.disabled = true; if (j === q.a) { b.classList.add('right'); b.insertAdjacentHTML('beforeend', '<em aria-label="Right answer">✓</em>'); } else if (j === i) { b.classList.add('wrong'); b.insertAdjacentHTML('beforeend', '<em aria-label="Your answer">✕</em>'); } }); streak = ok ? streak + 1 : 0; best = Math.max(best, streak); run.hidden = streak < 2; run.textContent = `${streak} in a row`; row.children[n].className = ok ? 'ok' : 'no'; box.classList.add(ok ? 'good' : 'bad'); if (ok) petals(B[i], 12 + Math.min(streak, 6) * 4);
        say.innerHTML = `<b>${ok ? streak > 2 && streak % 3 === 0 ? `${streak} in a row!` : pick(YES) : i < 0 ? 'Time’s up.' : pick(NO)}</b> ${esc(q.e || (ok ? '' : `The answer is ${LET[q.a]}.`))}`; why.className = 'qz-why ' + (ok ? 'good' : 'bad'); if (o.buddy) { why.dataset.who = ok ? o.buddy : 'moss'; const g = why.querySelector('img') || why.insertBefore(new Image(), say); g.alt = ''; g.src = `assets/art/${ok ? o.buddy + '-cheer' : 'moss-think'}.webp`; }
      }
      why.hidden = false; tell({ at: i, ok }); next.focus({ preventScroll: true }); requestAnimationFrame(() => { const y = Math.max(o.home ? 0 : scrollY, why.getBoundingClientRect().bottom + scrollY - innerHeight + 28); scrollTo({ top: y, behavior: calm() ? 'instant' : 'smooth' }); });
    };

    const finish = () => {
      halt(); const N = Q.length, ok = Q.filter(q => q.chosen === q.a).length, pct = Math.round(ok / N * 100), by = new Map(); Q.forEach(q => { if (!q.meta) return; const k = by.get(q.meta) || []; k.push(q.chosen === q.a); by.set(q.meta, k); });
      const W = pct === 100 ? 'All of them!' : pct >= 80 ? 'That was good.' : pct >= 50 ? 'More right than wrong.' : ok ? 'A start. It gets easier.' : 'Nought. It happens to owls too.';
      end.innerHTML = `<p class="qz-score"><b>${calm() ? ok : 0}</b><span>out of ${N}</span></p><h2${lv} tabindex="-1">${o.title ? esc(o.title(pct, ok, N)) : W}</h2><p class="qz-sum">${o.label ? esc(o.label) + '<br>' : ''}${took(secs)}${best > 2 ? `, best run ${best} in a row` : ''}.</p>${by.size > 1 ? `<dl class="qz-by">${[...by].map(([k, v]) => `<div><dt>${esc(k)}</dt><dd><span aria-hidden="true">${v.sort((a, b) => b - a).map(x => `<i${x ? ' class="ok"' : ''}></i>`).join('')}</span><b>${v.filter(Boolean).length}<span class="vh"> right</span> of ${v.length}</b></dd></div>`).join('')}</dl>` : ''}<div class="row"><button class="btn btn-gold" type="button" data-again>${esc(o.again || 'Go again')}</button><button class="link none" type="button" data-back>${esc(o.back || 'Back')}</button></div><h3${o.level ? ` aria-level="${o.level + 1}"` : ''}>Go over it</h3><ol class="qz-rev">${Q.map(q => { const good = q.chosen === q.a; return `<li class="${good ? 'ok' : 'no'}"><details><summary><i aria-hidden="true">${good ? '✓' : '✕'}</i><span class="vh">${good ? 'Right: ' : 'Wrong: '}</span><span>${words(q.q)}</span></summary><p><b>${LET[q.a]}.</b> ${esc(q.o[q.a])}</p>${good ? '' : `<p class="was">${q.chosen < 0 || q.chosen == null ? 'You ran out of time on this one.' : `You said ${LET[q.chosen]}. ${esc(q.o[q.chosen])}`}</p>`}${q.e ? `<p>${esc(q.e)}</p>` : ''}</details></li>`; }).join('')}</ol>`;
      box.hidden = true; end.hidden = false; if (o.instant === false) [...row.children].forEach((x, i) => { x.className = Q[i].chosen === Q[i].a ? 'ok' : 'no'; }); const b = end.querySelector('.qz-score b'); if (!calm() && ok) { const T = performance.now(), f = t => { if (!live || end.hidden) return; const k = Math.min(1, (t - T) / 900); b.textContent = Math.round(ok * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); else if (pct >= 70) petals(b, 40); }; requestAnimationFrame(f); }
      end.querySelector('[data-again]').onclick = () => { const L = o.onRetry && o.onRetry(); round(L && L.length ? L : Q.map(q => q.src)); if (o.onStart) o.onStart(); top(); }; end.querySelector('[data-back]').onclick = () => { stop(); if (o.onExit) o.onExit(); }; tell({ end: true, pct, i: N }); if (o.onFinish) o.onFinish({ correct: ok, total: N, pct, elapsed: secs, wrong: Q.filter(q => q.chosen !== q.a).map(q => ({ q: q.q, o: q.o.slice(), a: q.a, e: q.e, meta: q.meta })) }); top(); end.querySelector('h2').focus({ preventScroll: true });
    };
    const top = () => { const y = root.getBoundingClientRect().top; if (o.home || y < room - 40) scrollTo({ top: o.home ? 0 : Math.max(0, y + scrollY - room), behavior: 'instant' }); };

    next.onclick = () => { if (n < Q.length - 1) { n++; ask(); } else finish(); };
    let sure = 0; quit.onclick = () => { if (Date.now() - sure < 4000 || !Q.some(q => q.chosen !== null)) { stop(); if (o.onExit) o.onExit(); return; } sure = Date.now(); quit.textContent = 'Lose this round? Tap again'; setTimeout(() => { if (live) quit.textContent = 'Stop here'; }, 4000); };
    const keys = e => { if (box.hidden || !root.isConnected || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest('input, textarea, select, dialog, summary')) return; const k = e.key.toUpperCase(), i = /^true$/i.test(Q[n].o[0]) && 'TF'.includes(k) ? 'TF'.indexOf(k) : k.length === 1 ? LET.indexOf(k) >= 0 ? LET.indexOf(k) : '123456'.indexOf(k) : -1; if (i >= 0 && i < Q[n].o.length && (Q[n].chosen === null || o.instant === false)) { e.preventDefault(); answer(i); } };
    d.addEventListener('keydown', keys); round(list);
  }
  window.ITHQuiz = { start, stop: () => stop && stop(), petals };
})();
