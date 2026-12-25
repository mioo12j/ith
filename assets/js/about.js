/* Ribbons you can read, a date for the newspaper, words for the press, and the enquiry window. */
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ribbons */
  const rack = $('.rack');
  if (rack) { const out = $('.worn'), B = $$('button', rack), pick = b => { if (b.getAttribute('aria-pressed') === 'true') return; B.forEach(x => x.setAttribute('aria-pressed', x === b)); $('i', out).style.setProperty('--g', b.style.getPropertyValue('--g')); $('h3', out).textContent = b.textContent; $('p', out).textContent = b.dataset.d; }; B.forEach(b => { b.addEventListener('click', () => pick(b)); b.addEventListener('focus', () => pick(b)); b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && pick(b)); }); }

  /* today's paper */
  const day = $('.g-date'); if (day) day.textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  $$('[data-left]').forEach(e => { const n = Math.ceil((Date.parse(e.dataset.left) - Date.now()) / 864e5); if (n > 1) e.textContent = `${n} days left`; else if (n === 1) e.textContent = 'last day'; else e.textContent = 'doors closed'; });

  /* words for the press */
  const copy = async (t, b, ok) => { let done = false; try { await navigator.clipboard.writeText(t); done = true; } catch (_) { const a = d.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; d.body.append(a); a.select(); try { done = d.execCommand('copy'); } catch (_) {} a.remove(); } const r = b.getBoundingClientRect(); if (window.ITHSay) ITHSay(done ? ok : 'Couldn’t copy. You can select it by hand.', r.left + r.width / 2, r.top); };
  const pr = $('.prompter');
  if (pr) { const T = $$('.p-text p', pr), show = v => T.forEach(p => { const on = p.dataset.len === v; p.hidden = !on; p.classList.toggle('go', on && !calm); }); $$('.seg input', pr).forEach(i => i.addEventListener('change', () => show(i.value))); show($('.seg input:checked', pr).value); const b = $('[data-copy]', pr); b.addEventListener('click', () => copy(T.filter(p => !p.hidden).map(p => p.textContent).join('\n\n'), b, 'Copied. Good luck with the deadline.')); }
  $$('.cubes button').forEach(b => b.addEventListener('click', () => copy(b.dataset.hex, b, b.dataset.hex + ' copied')));

  /* the enquiry window: finds the closest question while you type */
  const q = $('#q');
  if (q) {
    const box = $('.ans'), none = $('.none'), D = $$('.topic details').map(e => ({ e, t: $('summary', e).textContent, a: $('summary + div', e).textContent })), STOP = new Set('a an the is are was do does did can could i we you my our your to of in on for and or it if what when where who how which will would with at be from this that there any get have has not'.split(' '));
    const SAME = { money: 'fee', cost: 'fee', price: 'fee', costs: 'fee', charge: 'fee', fees: 'fee', pay: 'fee', paid: 'fee', payment: 'fee', cancel: 'refund', refunds: 'refund', back: 'refund', lost: 'lost', forgot: 'lost', missing: 'lost', fake: 'real', genuine: 'real', original: 'real', verify: 'real', wrong: 'mistake', privacy: 'details', data: 'details', information: 'details', personal: 'details', error: 'mistake', grade: 'class', grades: 'class', age: 'class', classes: 'class', group: 'team', teams: 'team', partner: 'team', alone: 'team', solo: 'team', exam: 'study', notes: 'study', chatgpt: 'ai', deadline: 'close', last: 'close', date: 'close', dates: 'close', result: 'results', marks: 'results', abroad: 'outside', foreign: 'outside', country: 'outside', international: 'outside', phone: 'phone', mobile: 'phone', app: 'app', hack: 'safe', safety: 'safe', secure: 'safe', cash: 'prize', prizes: 'prize', win: 'prize', trophy: 'prize', scholarship: 'scholarships', judge: 'judged', judges: 'judged', judging: 'judged', certificates: 'certificate', school: 'school', schools: 'school', contact: 'reach', email: 'reach', mail: 'reach', call: 'reach', number: 'reach', whatsapp: 'reach', address: 'reach', human: 'reach', talk: 'reach', support: 'reach', helpline: 'reach', dyslexia: 'disability', dyslexic: 'disability', disabled: 'disability', blind: 'disability', deaf: 'disability', wheelchair: 'disability', adhd: 'disability', autism: 'disability', autistic: 'disability', hearing: 'disability', eyesight: 'disability', accessible: 'disability', accessibility: 'disability', upi: 'fee', card: 'fee', gst: 'fee', wifi: 'internet', power: 'internet', electricity: 'internet', register: 'register', registration: 'register', enrol: 'register', join: 'register', sign: 'register' };
    const words = s => s.toLowerCase().replace(/[^a-z0-9₹ ]+/g, ' ').split(/\s+/).filter(w => w.length > 1 && !STOP.has(w)).map(w => SAME[w] || w).filter((w, i, a) => a.indexOf(w) === i); D.forEach(x => { x.k = words(x.t); x.b = new Set(words(x.a)); });
    const score = (x, W) => { let s = 0; for (const w of W) { if (x.k.includes(w)) s += 6; else if (w.length > 2 && x.k.some(k => k.startsWith(w))) s += 4; else if (x.b.has(w)) s += 1.5; else if (w.length > 3 && [...x.b].some(k => k.startsWith(w))) s += .8; } return s / Math.sqrt(W.length); };
    const run = () => {
      const W = words(q.value); box.replaceChildren(); if (!W.length) { D.forEach(x => { x.e.hidden = false; }); $$('.topic').forEach(t => { t.hidden = false; }); none.hidden = true; return; }
      const L = D.map(x => ({ x, s: score(x, W) })).sort((a, b) => b.s - a.s), top = L[0].s; D.forEach(x => { x.e.hidden = !(score(x, W) > Math.max(.7, top * .3)); }); $$('.topic').forEach(t => { t.hidden = !$('details:not([hidden])', t); }); none.hidden = top > .7; const c = d.createElement('div');
      if (top > .7) { const x = L[0].x, b = d.createElement('b'), p = d.createElement('p'), a = d.createElement('a'); b.textContent = x.t; p.textContent = x.a.length > 190 ? x.a.slice(0, x.a.lastIndexOf(' ', 185)) + '…' : x.a; a.href = '#' + x.e.id; a.textContent = 'Read all of it ↓'; a.addEventListener('click', () => { x.e.open = true; }); c.append(b, p, a); } else { const p = d.createElement('p'); p.innerHTML = 'I don’t have that one written down. Try one plain word, or <a href="contact.html">ask a person</a>.'; c.append(p); } box.append(c);
    };
    let w = 0; q.addEventListener('input', () => { clearTimeout(w); w = setTimeout(run, 140); }); q.form.addEventListener('submit', e => { e.preventDefault(); clearTimeout(w); run(); const a = $('.ans a'); if (a) { a.click(); } });
    const u = new URLSearchParams(location.search).get('q'); if (u) { q.value = u; run(); }
  }
})();
