/* The Practice Arena. Pick a climber and some questions; every right answer is a step up the temple stairs.
   The questions are in assets/official/data/practice-questions.js, the quiz itself is quiz.js, and the island reads window.ITHClimb (scenes.js). */
(() => {
  const d = document, $ = s => d.querySelector(s), DB = window.ITH_PRACTICE, box = $('.arena'), setup = $('#setup'), play = $('#play'), slab = $('.slab'), form = $('#setup form'), left = $('.left-n'), go = $('.go-row .btn'); if (!DB || !box || !window.ITHQuiz) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms)), mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NAME = {}; form.querySelectorAll('[name=topic]').forEach(x => { NAME[x.value] = x.dataset.name; }); const all = n => [...form.querySelectorAll(`[name=${n}]:checked`)].map(x => x.value), one = n => all(n)[0];

  /* tell the island what just happened */
  let n = 0, S = { who: 'pip', at: 0 }; const tell = x => { S = Object.assign({ who: S.who, at: S.at }, x, { n: ++n }); window.ITHClimb = S; dispatchEvent(new CustomEvent('cue', { detail: '' })); };

  const pool = () => { const t = all('topic'), h = one('hard'); return DB.questions.filter(q => (!t.length || t.includes(q.c)) && (h === 'any' || String(q.d) === h)); };
  const deal = () => { const p = mix(pool()), want = +one('many'), seen = deal.seen || (deal.seen = new Set()), fresh = p.filter(q => !seen.has(q.q)), L = fresh.concat(p.filter(q => seen.has(q.q))).slice(0, want); if (fresh.length <= want) seen.clear(); L.forEach(q => seen.add(q.q)); return mix(L).map(q => ({ q: q.q, o: q.o, a: q.a, e: q.e, meta: NAME[q.c] })); };
  const count = () => { const p = pool().length, want = +one('many'); left.textContent = p ? p < want ? `Only ${p} match that, so it’ll be a short climb.` : '' : 'Nothing matches that. Try another mix.'; go.disabled = !p; };
  form.addEventListener('change', e => { if (e.target.name === 'who') tell({ who: e.target.value, at: 0 }); count(); });

  const swap = async f => { slab.classList.add('away'); await wait(370); f(); scrollTo({ top: 0, behavior: 'instant' }); slab.classList.remove('away'); };
  form.addEventListener('submit', async e => {
    e.preventDefault(); const L = deal(); if (!L.length) return count(); const t = all('topic'), label = (t.length && t.length < 6 ? t.map(x => NAME[x]).join(', ') : 'A bit of everything');
    await swap(() => { setup.hidden = true; play.hidden = false; tell({ at: 0 });
      ITHQuiz.start(L, { root: play, home: true, level: 1, timed: form.elements.timed.checked, label, again: 'Climb again', back: 'Change the questions', onRetry: deal, onStart: () => { tell({ at: 0 }); scrollTo({ top: 0, behavior: 'instant' }); },
        title: (p, ok) => p === 100 ? 'You’re at the top!' : p >= 80 ? 'Nearly at the top.' : p >= 50 ? 'More than halfway up.' : ok ? 'A start. The stairs will wait.' : 'Nought. It happens to owls too.',
        onAsk: () => { scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' }); },
        onStep: x => tell({ at: x.right / x.n, last: x.end ? null : x.ok ? 'yes' : 'no', pick: x.end ? null : x.at, end: !!x.end }),
        onExit: () => swap(() => { play.replaceChildren(); play.hidden = true; setup.hidden = false; tell({ at: 0 }); count(); go.focus({ preventScroll: true }); }) });
    }); const h = play.querySelector('h2'); if (h) h.focus({ preventScroll: true });
  });

  const want = new URLSearchParams(location.search).get('topic'); if (want) form.querySelectorAll('[name=topic]').forEach(x => { x.checked = want.split(',').includes(x.value); }); S.who = one('who') || 'pip'; tell({}); count(); box.classList.add('live');
})();
