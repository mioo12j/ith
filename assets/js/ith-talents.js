/*!
 * ith-monsoon.js — Monsoon Minds Championship 2026 registration + checkout.
 *
 * Data mirrors the two official brochures (Science & Technology, 23 events;
 * Multidisciplinary, 23 events). Pricing per the organiser:
 *   Science & Technology  → ₹600 per participant, per event
 *   Multidisciplinary     → ₹400 per participant, per event
 * An event's price = per-head rate × number of participants (bounded by the
 * event's min–max team size). Schools entering 15+ participants get 40% off the
 * order AND Rolling-Trophy eligibility.
 *
 * Flow (ecommerce-style, one page, four views routed by #/ hash):
 *   browse (search + filter + add to cart, floating cart bar)
 *     → cart (review + adjust + promo)
 *     → details (registrant form)
 *     → review (confirm everything + terms + Pay)
 *   Pay → POST /api/create-order → Razorpay → store snapshot → success.html
 */
(function () {
  'use strict';

  var CONFIG = {
    razorpayKeyId: 'rzp_live_Si0l9ROHLTplT2',   // PUBLIC key id (secret stays server-side)
    createOrderUrl: '/api/create-order',
    successUrl: 'success.html',
    currencySymbol: '₹',
    unlockAt: '2026-11-01T09:00:00+05:30',        // registration opens; page unlocks then
    previewPassword: 'sid@1001',                   // soft gate for production checks
    schoolThreshold: 15,                           // events needed for discount + Rolling Trophy
    schoolDiscountRate: 0.40,                      // 40% off for schools at 15+ participants
    rateSci: 800,                                  // ₹ per participant — Science & Technology
    rateMulti: 500                                 // ₹ per participant — Multidisciplinary
  };

  var BROCHURE = {
    sci:   'assets/Talent-Utsav-2026-Brochure.pdf',
    multi: 'assets/Talent-Utsav-2026-Brochure.pdf'
  };

  /* ======================================================================
   * The 46 events, from the brochures. cat: 'sci' (₹600) | 'multi' (₹400).
   * min/max = participants per team; g = eligible grades (display only).
   * ==================================================================== */
  var COMPS = [
    {"id": "science-quest-quiz", "cat": "sci", "name": "Science Quest Quiz", "g": "6–12", "min": 2, "max": 2, "icon": "icon-star", "desc": "Understand how the physical and living world works."},
    {"id": "maths-masters-quiz", "cat": "sci", "name": "Maths Masters Quiz", "g": "6–12", "min": 2, "max": 2, "icon": "icon-star", "desc": "Use mathematics to solve unfamiliar problems."},
    {"id": "space-explorer-quiz", "cat": "sci", "name": "Space Explorer Quiz", "g": "6–12", "min": 2, "max": 2, "icon": "icon-star", "desc": "From our Solar System to the science of space missions."},
    {"id": "world-explorer-geography", "cat": "sci", "name": "World Explorer Geography Quiz", "g": "6–12", "min": 2, "max": 2, "icon": "icon-star", "desc": "Read the planet through maps, places and patterns."},
    {"id": "earthwise-environment-qu", "cat": "sci", "name": "Earthwise Environment Quiz", "g": "6–12", "min": 2, "max": 2, "icon": "icon-star", "desc": "Understand nature, resources and environmental choices."},
    {"id": "logic-league-reasoning-c", "cat": "sci", "name": "Logic League Reasoning Challenge", "g": "6–12", "min": 2, "max": 2, "icon": "icon-science", "desc": "Solve patterns, deductions and visual puzzles."},
    {"id": "science-in-two-minutes-c", "cat": "sci", "name": "Science in Two Minutes Challenge", "g": "6–12", "min": 1, "max": 3, "icon": "icon-science", "desc": "Explain a scientific idea so a younger student understands it."},
    {"id": "young-scientist-research", "cat": "sci", "name": "Young Scientist Research Challenge", "g": "6–12", "min": 2, "max": 3, "icon": "icon-science", "desc": "Investigate one testable question using a digital experiment."},
    {"id": "space-habitat-design-cha", "cat": "sci", "name": "Space Habitat Design Challenge", "g": "7–12", "min": 2, "max": 3, "icon": "icon-palette", "desc": "Plan a small lunar research base for six people."},
    {"id": "innovation-hub-challenge", "cat": "sci", "name": "Innovation Hub Challenge", "g": "6–12", "min": 2, "max": 3, "icon": "icon-science", "desc": "Build a useful solution to a real everyday problem."},
    {"id": "young-product-designers", "cat": "sci", "name": "Young Product Designers Challenge", "g": "6–12", "min": 1, "max": 3, "icon": "icon-palette", "desc": "Redesign an everyday object to make it easier to use and repair."},
    {"id": "green-campus-challenge", "cat": "sci", "name": "Green Campus Challenge", "g": "6–12", "min": 2, "max": 3, "icon": "icon-science", "desc": "Develop a practical plan to reduce a school's resource waste."},
    {"id": "robomission-virtual-robo", "cat": "sci", "name": "RoboMission Virtual Robotics Challenge", "g": "7–12", "min": 2, "max": 3, "icon": "icon-code", "desc": "Program a virtual delivery robot to navigate reliably."},
    {"id": "app-innovators-challenge", "cat": "sci", "name": "App Innovators Challenge", "g": "7–12", "min": 1, "max": 3, "icon": "icon-code", "desc": "Create an app that solves one student problem well."},
    {"id": "codecraft-programming-ch", "cat": "sci", "name": "CodeCraft Programming Challenge", "g": "7–12", "min": 1, "max": 2, "icon": "icon-code", "desc": "Write a program that makes a school library task easier."},
    {"id": "web-design-championship", "cat": "sci", "name": "Web Design Championship", "g": "6–12", "min": 1, "max": 3, "icon": "icon-palette", "desc": "Build a clear, accessible website for a useful initiative."},
    {"id": "game-makers-championship", "cat": "sci", "name": "Game Makers Championship", "g": "6–12", "min": 1, "max": 3, "icon": "icon-code", "desc": "Create a playable game that teaches or challenges the player."},
    {"id": "digital-3d-design-challe", "cat": "sci", "name": "Digital 3D Design Challenge", "g": "7–12", "min": 1, "max": 2, "icon": "icon-palette", "desc": "Model a useful object or imaginative environment in 3D."},
    {"id": "animation-story-challeng", "cat": "sci", "name": "Animation Story Challenge", "g": "6–12", "min": 1, "max": 3, "icon": "icon-pen", "desc": "Bring an impossible idea to life through animation."},
    {"id": "young-filmmakers-short-f", "cat": "sci", "name": "Young Filmmakers Short Film Competition", "g": "6–12", "min": 2, "max": 4, "icon": "icon-palette", "desc": "Tell a complete story in three minutes."},
    {"id": "logo-brand-identity-chal", "cat": "sci", "name": "Logo & Brand Identity Challenge", "g": "7–12", "min": 1, "max": 2, "icon": "icon-palette", "desc": "Give a fictional student initiative a recognisable identity."},
    {"id": "money-smart-financial-li", "cat": "sci", "name": "Money Smart Financial Literacy Challenge", "g": "7–12", "min": 1, "max": 2, "icon": "icon-palette", "desc": "Plan a school club event without exceeding its budget."},
    {"id": "business-case-challenge", "cat": "sci", "name": "Business Case Challenge", "g": "9–12", "min": 1, "max": 2, "icon": "icon-medal", "desc": "Turn a struggling fictional school stall around."},
    {"id": "student-startup-pitch-ch", "cat": "sci", "name": "Student Startup Pitch Challenge", "g": "8–12", "min": 2, "max": 3, "icon": "icon-palette", "desc": "Build a believable business around a useful student idea."},
    {"id": "sports-strategist-challe", "cat": "sci", "name": "Sports Strategist Challenge", "g": "7–12", "min": 1, "max": 2, "icon": "icon-medal", "desc": "Design and explain a football tactic on a digital board."},
    {"id": "brainquest-general-knowl", "cat": "multi", "name": "BrainQuest General Knowledge Quiz", "g": "6–12", "min": 2, "max": 2, "icon": "icon-star", "desc": "India and the world beyond the textbook."},
    {"id": "discover-india-heritage", "cat": "multi", "name": "Discover India Heritage Quiz", "g": "6–12", "min": 2, "max": 2, "icon": "icon-star", "desc": "Know the people, places and ideas that shaped India."},
    {"id": "wordwise-english-languag", "cat": "multi", "name": "WordWise English Language Quiz", "g": "6–12", "min": 2, "max": 2, "icon": "icon-star", "desc": "Read carefully and make language work."},
    {"id": "young-voices-essay-compe", "cat": "multi", "name": "Young Voices Essay Competition", "g": "6–12", "min": 1, "max": 2, "icon": "icon-pen", "desc": "Choose a question that deserves a thoughtful argument."},
    {"id": "short-story-writing-comp", "cat": "multi", "name": "Short Story Writing Competition", "g": "6–12", "min": 1, "max": 2, "icon": "icon-pen", "desc": "An unexpected discovery changes an ordinary day."},
    {"id": "young-poets-poetry-compe", "cat": "multi", "name": "Young Poets Poetry Competition", "g": "6–12", "min": 1, "max": 2, "icon": "icon-pen", "desc": "Give an ordinary experience an original voice."},
    {"id": "comic-strip-challenge", "cat": "multi", "name": "Comic Strip Challenge", "g": "6–12", "min": 1, "max": 2, "icon": "icon-palette", "desc": "Tell a story through pictures and economical dialogue."},
    {"id": "readers-review-book-chal", "cat": "multi", "name": "Readers Review Book Challenge", "g": "6–12", "min": 1, "max": 1, "icon": "icon-pen", "desc": "Explain why a book is worth discussing."},
    {"id": "storytelling-spotlight-c", "cat": "multi", "name": "Storytelling Spotlight Competition", "g": "6–12", "min": 1, "max": 2, "icon": "icon-pen", "desc": "Hold a listener's attention through the spoken story."},
    {"id": "speak-up-speech-competit", "cat": "multi", "name": "Speak Up Speech Competition", "g": "6–12", "min": 1, "max": 1, "icon": "icon-mic", "desc": "Make an audience care about a worthwhile idea."},
    {"id": "debate-challenge-recorde", "cat": "multi", "name": "Debate Challenge · Recorded Arguments", "g": "7–12", "min": 1, "max": 2, "icon": "icon-mic", "desc": "Argue a position and answer its strongest objection."},
    {"id": "young-journalist-reporti", "cat": "multi", "name": "Young Journalist Reporting Challenge", "g": "8–12", "min": 1, "max": 2, "icon": "icon-pen", "desc": "Explain a real issue through evidence and clear reporting."},
    {"id": "young-news-anchor-challe", "cat": "multi", "name": "Young News Anchor Challenge", "g": "7–12", "min": 1, "max": 2, "icon": "icon-mic", "desc": "Present a clear, responsible student news bulletin."},
    {"id": "student-podcast-challeng", "cat": "multi", "name": "Student Podcast Challenge", "g": "7–12", "min": 1, "max": 2, "icon": "icon-mic", "desc": "Make a short episode that helps a listener understand."},
    {"id": "ad-mad-advertising-chall", "cat": "multi", "name": "Ad Mad Advertising Challenge", "g": "6–12", "min": 1, "max": 3, "icon": "icon-mic", "desc": "Make a memorable advertisement for a useful product."},
    {"id": "poster-for-a-purpose-com", "cat": "multi", "name": "Poster for a Purpose Competition", "g": "6–12", "min": 1, "max": 2, "icon": "icon-palette", "desc": "Turn an important message into a strong visual."},
    {"id": "young-artists-drawing-pa", "cat": "multi", "name": "Young Artists Drawing & Painting Competition", "g": "6–12", "min": 1, "max": 1, "icon": "icon-palette", "desc": "Interpret a theme through original visual art."},
    {"id": "through-my-lens-photogra", "cat": "multi", "name": "Through My Lens Photography Competition", "g": "6–12", "min": 1, "max": 1, "icon": "icon-palette", "desc": "Find a strong story in an ordinary moment."},
    {"id": "voice-of-tomorrow-singin", "cat": "multi", "name": "Voice of Tomorrow Singing Competition", "g": "6–12", "min": 1, "max": 2, "icon": "icon-mic", "desc": "Perform a song with musical control and expression."},
    {"id": "instrumental-music-compe", "cat": "multi", "name": "Instrumental Music Competition", "g": "6–12", "min": 1, "max": 1, "icon": "icon-mic", "desc": "Communicate a musical idea through your instrument."},
    {"id": "dance-expressions-compet", "cat": "multi", "name": "Dance Expressions Competition", "g": "6–12", "min": 1, "max": 5, "icon": "icon-mic", "desc": "Tell a story or express an idea through movement."},
    {"id": "solo-acting-monologue-co", "cat": "multi", "name": "Solo Acting Monologue Competition", "g": "6–12", "min": 1, "max": 1, "icon": "icon-mic", "desc": "Bring one character and one turning point to life."},
    {"id": "social-enterprise-challe", "cat": "multi", "name": "Social Enterprise Challenge", "g": "8–12", "min": 2, "max": 3, "icon": "icon-medal", "desc": "Earn revenue while addressing a social need."},
    {"id": "young-museum-curators-ch", "cat": "multi", "name": "Young Museum Curators Challenge", "g": "6–12", "min": 1, "max": 2, "icon": "icon-medal", "desc": "Tell a historical story through six carefully chosen objects."},
    {"id": "young-diplomats-position", "cat": "multi", "name": "Young Diplomats Position Paper Challenge", "g": "9–12", "min": 1, "max": 2, "icon": "icon-pen", "desc": "Develop a country's evidence-based position on a global issue."}
  ];

  var COUPONS = {
    'UTSAV15':  { kind: 'percent', value: 15, label: '15% off — early bird' },
    // Internal payment-gateway test code: collapses the entire order to ₹1 so the
    // full Razorpay flow can be verified end-to-end. Remove after testing.
    'ITH01': { kind: 'test1', value: 0, label: 'Payment test — order set to ₹1' }
  };

  function rate(c) { return c.cat === 'sci' ? CONFIG.rateSci : CONFIG.rateMulti; }

  /* state */
  var mode = 'individual';
  var debateAck = false;               // acknowledged the Rain Check Debate format
  var filter = 'all';
  var search = '';
  var view = 'browse';
  var parts = {};                    // compId -> participants (0 = not in cart)
  var coupon = null;
  // c.no = brochure serial (Tech 1–25, Multi 26–50).
  // Register per PARTICIPANT (head): from 1 up to many — fee is per head, schools enter many students.
  // Keep the original team size as a readable hint (teamMin/teamMax).
  COMPS.forEach(function (c, i) {
    parts[c.id] = 0;
    c.no = i + 1;
    c.teamMin = c.min; c.teamMax = c.max;
    c.min = 1;
    c.max = 99;
  });
  function teamLabel(c) {
    if (!c.teamMax || c.teamMax <= 1) return 'Solo entry';
    return 'Solo or team (up to ' + c.teamMax + ')';
  }

  function el(id) { return document.getElementById(id); }
  function money(n) { return CONFIG.currencySymbol + Math.round(n).toLocaleString('en-IN'); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function comp(id) { for (var i = 0; i < COMPS.length; i++) if (COMPS[i].id === id) return COMPS[i]; return null; }
  function catName(cat) { return cat === 'sci' ? 'Technology & Innovation' : 'Multidisciplinary'; }

  /* ======================================================================
   * Gate: countdown + password unlock
   * ==================================================================== */
  var unlockTime = Date.parse(CONFIG.unlockAt);
  function isPreviewed() { try { return sessionStorage.getItem('mm_ok') === '1'; } catch (e) { return false; } }
  function locked() { return false; }   // registration OPEN for Talent Utsav 2026
  function applyGate() { document.body.classList.toggle('mm-locked', locked()); updateCartBar(); }

  function initGate() {
    try {
      var m = location.search.match(/[?&]key=([^&]+)/);
      if (m && decodeURIComponent(m[1]) === CONFIG.previewPassword) sessionStorage.setItem('mm_ok', '1');
    } catch (e) {}
    applyGate();

    var cd = el('mmGateCd');
    if (locked() && cd && !isNaN(unlockTime)) {
      var cells = { d: el('mmCdD'), h: el('mmCdH'), m: el('mmCdM'), s: el('mmCdS') };
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      var tick = function () {
        var left = unlockTime - Date.now();
        if (left <= 0) {
          try { sessionStorage.setItem('mm_ok', '1'); } catch (e) {}
          applyGate(); maybeExtendPop();
          if (cells.d) cells.d.textContent = cells.h.textContent = cells.m.textContent = cells.s.textContent = '00';
          clearInterval(timer); return;
        }
        var secs = Math.floor(left / 1000);
        if (cells.d) cells.d.textContent = pad(Math.floor(secs / 86400));
        if (cells.h) cells.h.textContent = pad(Math.floor(secs / 3600) % 24);
        if (cells.m) cells.m.textContent = pad(Math.floor(secs / 60) % 60);
        if (cells.s) cells.s.textContent = pad(secs % 60);
      };
      tick(); var timer = setInterval(tick, 1000);
    }

    var form = el('mmGateForm');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      if ((el('mmPass').value || '') === CONFIG.previewPassword) {
        try { sessionStorage.setItem('mm_ok', '1'); } catch (e2) {}
        applyGate(); maybeExtendPop(); window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        form.classList.remove('mm-gate__form--bad'); void form.offsetWidth;
        form.classList.add('mm-gate__form--bad'); el('mmPass').value = '';
      }
    });
  }

  /* ======================================================================
   * View routing (browse / cart / details / review) via #/ hash
   * ==================================================================== */
  var VIEWS = { browse: 'mmViewBrowse', cart: 'mmViewCart', details: 'mmViewDetails', review: 'mmViewReview' };

  function parseHash() {
    var raw = location.hash || '';
    var m = raw.match(/^#\/(cart|details|review)/);
    return m ? m[1] : 'browse';
  }

  /* Set the hash — the hashchange handler does the actual work. */
  function navigate(name) {
    if (name !== 'browse' && eventCount() === 0) name = 'browse';
    var target = '#/' + name;
    if (location.hash === target) applyRoute();     // same hash: apply directly
    else location.hash = target;
  }

  function applyRoute() {
    var raw = location.hash || '';
    // In-page anchor (e.g. #mmPick) — let the browser scroll, don't switch views.
    if (raw && raw.indexOf('#/') !== 0) return;

    var name = parseHash();
    if (name !== 'browse' && eventCount() === 0) name = 'browse';
    view = name;

    for (var k in VIEWS) {
      if (!VIEWS.hasOwnProperty(k)) continue;
      var node = el(VIEWS[k]);
      if (node) node.classList.toggle('is-active', k === name);
    }

    if (name === 'cart') renderCart();
    if (name === 'review') { renderCart(); renderReview(); }
    updateCartBar();
    armReveal();

    // scroll to top of the active checkout view (browse scrolls to top)
    var top = el(VIEWS[name]);
    if (name === 'browse') window.scrollTo({ top: 0, behavior: 'auto' });
    else if (top) {
      var y = top.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: Math.max(y, 0), behavior: 'auto' });
      try { top.focus({ preventScroll: true }); } catch (e) { top.focus(); }
    }
  }

  /* ======================================================================
   * Competition cards (filterable + searchable)
   * ==================================================================== */
  function matchSearch(c) {
    if (!search) return true;
    var q = search.toLowerCase();
    return c.name.toLowerCase().indexOf(q) !== -1 ||
           c.desc.toLowerCase().indexOf(q) !== -1 ||
           catName(c.cat).toLowerCase().indexOf(q) !== -1;
  }

  function renderComps() {
    var host = el('mmComps'); if (!host) return;
    host.innerHTML = '';
    var shown = 0;
    COMPS.forEach(function (c) {
      if (filter !== 'all' && c.cat !== filter) return;
      if (!matchSearch(c)) return;
      shown++;
      var n = parts[c.id];
      var card = document.createElement('article');
      card.className = 'mm-comp mm-reveal' + (n > 0 ? ' is-on' : '');
      card.setAttribute('data-cat', c.cat);
      card.innerHTML =
        '<div class="mm-comp__top">' +
          '<span class="mm-comp__no" aria-hidden="true">' + (c.no || '') + '</span>' +
          '<span class="mm-comp__tier">' + (c.cat === 'sci' ? 'Technology &amp; Innovation' : 'Multidisciplinary') + '</span>' +
        '</div>' +
        '<h3 class="mm-comp__n">' + esc(c.name) + '</h3>' +
        '<p class="mm-comp__d">' + esc(c.desc) + '</p>' +
        '<div class="mm-comp__foot">' +
          '<span class="mm-comp__price">' + money(rate(c)) + ' <span>/ participant</span></span>' +
          '<span class="mm-comp__pax">Grades ' + c.g + ' · ' + teamLabel(c) + '</span>' +
        '</div>' +
        '<div class="mm-comp__actions">' +
          (n > 0
            ? '<div class="mm-comp__cartctl">' +
                '<div class="mm-step" role="group" aria-label="Participants for ' + esc(c.name) + '">' +
                  '<button type="button" class="mm-step__btn' + (n <= c.min ? ' is-min' : '') + '" data-act="dec" data-id="' + c.id + '" aria-label="Fewer participants" title="' + (n <= c.min ? 'Minimum ' + c.min + ' — use Remove to delete' : 'Fewer participants') + '">–</button>' +
                  '<input type="number" class="mm-step__n" inputmode="numeric" min="' + c.min + '" max="' + c.max + '" value="' + n + '" data-id="' + c.id + '" aria-label="Number of participants for ' + esc(c.name) + '">' +
                  '<button type="button" class="mm-step__btn" data-act="inc" data-id="' + c.id + '" aria-label="More participants" title="More participants">+</button>' +
                '</div>' +
                '<button type="button" class="mm-comp__rm" data-act="rm" data-id="' + c.id + '" aria-label="Remove ' + esc(c.name) + ' from cart" title="Remove from cart"><svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#icon-trash"></use></svg><span>Remove</span></button>' +
              '</div>'
            : '<button type="button" class="mm-comp__add" data-act="inc" data-id="' + c.id + '"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#icon-cart"></use></svg> Add to cart</button>') +
          '<button type="button" class="mm-comp__pdf" data-pdf="' + c.cat + '">Brochure</button>' +
        '</div>';
      host.appendChild(card);
    });
    var count = el('mmShownCount'); if (count) count.textContent = shown + (shown === 1 ? ' event' : ' events');
    var none = el('mmNoResults'); if (none) none.hidden = shown !== 0;
    if (window.ITHReveal) window.ITHReveal();
  }

  function step(id, dir) {
    var c = comp(id); if (!c) return;
    var n = parts[id];
    if (dir > 0) { n = (n <= 0) ? c.min : Math.min(n + 1, c.max); }
    else { n = (n <= c.min) ? 0 : n - 1; }
    parts[id] = n;
    renderComps(); renderCart(); updateCartBar();
    if (view === 'review') renderReview();
  }

  /* ======================================================================
   * Cart + totals
   * ==================================================================== */
  function lines() {
    var out = [];
    COMPS.forEach(function (c) {
      if (parts[c.id] > 0) out.push({ id: c.id, name: c.name, n: parts[c.id], price: rate(c), sum: rate(c) * parts[c.id], cat: c.cat });
    });
    return out;
  }
  function eventCount() { var t = 0; COMPS.forEach(function (c) { if (parts[c.id] > 0) t++; }); return t; }
  function headCount() { var t = 0; COMPS.forEach(function (c) { t += (parts[c.id] || 0); }); return t; }

  function totals() {
    var items = lines();
    var subtotal = 0; items.forEach(function (l) { subtotal += l.sum; });
    var events = eventCount();
    var heads = headCount();
    var school = (mode === 'school' && heads >= CONFIG.schoolThreshold) ? subtotal * CONFIG.schoolDiscountRate : 0;
    var afterSchool = subtotal - school;
    var couponCut = 0, testOne = false;
    if (coupon && items.length) {
      if (coupon.kind === 'test1') { couponCut = afterSchool - 1; testOne = true; }
      else if (coupon.kind === 'percent') { couponCut = afterSchool * (coupon.value / 100); }
    }
    var total = testOne ? 1 : Math.max(afterSchool - couponCut, 0);
    return { items: items, subtotal: subtotal, school: school, couponCut: couponCut, total: total, events: events, heads: heads };
  }

  function cartItemHTML(l) {
    var c = comp(l.id);
    var cmin = c ? c.min : 1, cmax = c ? c.max : 99;
    return '<div class="mm-item mm-item--lg">' +
      '<div class="mm-item__main"><span class="mm-item__n">' + esc(l.name) + '</span>' +
      '<span class="mm-item__meta">' + catName(l.cat) + ' · ' + money(l.price) + ' / participant</span></div>' +
        '<div class="mm-step" role="group" aria-label="Participants for ' + esc(l.name) + '">' +
            '<button type="button" class="mm-step__btn' + (l.n <= cmin ? ' is-min' : '') + '" data-act="dec" data-id="' + l.id + '" aria-label="Fewer participants" title="' + (l.n <= cmin ? 'Minimum ' + cmin + ' — tap the bin to remove' : 'Fewer participants') + '">–</button>' +
            '<input type="number" class="mm-step__n" inputmode="numeric" min="' + cmin + '" max="' + cmax + '" value="' + l.n + '" data-id="' + l.id + '" aria-label="Number of participants for ' + esc(l.name) + '">' +
            '<button type="button" class="mm-step__btn" data-act="inc" data-id="' + l.id + '" aria-label="More participants" title="More participants">+</button>' +
          '</div>' +
      '<span class="mm-item__sum">' + money(l.sum) + '</span>' +
      '<button type="button" class="mm-item__rm" data-rm="' + l.id + '" aria-label="Remove ' + esc(l.name) + ' from cart" title="Remove from cart">' +
        '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><use href="#icon-trash"></use></svg></button>' +
    '</div>';
  }

  function renderCart() {
    var t = totals();
    var box = el('mmItems');
    if (box) {
      if (!t.items.length) {
        box.innerHTML = '<p class="mm-cart__empty">Your cart is empty. <button type="button" class="mm-linkbtn" data-goto="browse">Browse competitions</button></p>';
      } else {
        box.innerHTML = t.items.map(cartItemHTML).join('');
      }
    }

    if (el('mmCount')) el('mmCount').textContent = t.events + (t.events === 1 ? ' event' : ' events');
    if (el('mmSubtotal')) el('mmSubtotal').textContent = money(t.subtotal);
    if (el('mmTotal')) el('mmTotal').textContent = money(t.total);

    var sRow = el('mmSchoolRow');
    if (sRow) { if (t.school > 0) { sRow.hidden = false; el('mmSchoolCut').textContent = '−' + money(t.school); } else { sRow.hidden = true; } }
    var cRow = el('mmCouponRow');
    if (cRow) { if (coupon && t.items.length) { cRow.hidden = false; el('mmCouponCut').textContent = '−' + money(t.couponCut); el('mmCouponTag').textContent = coupon.code; } else { cRow.hidden = true; } }

    var track = el('mmTrack');
    if (track) {
      if (mode === 'school') {
        track.hidden = false;
        var pct = Math.min((t.heads / CONFIG.schoolThreshold) * 100, 100);
        el('mmTrackFill').style.width = pct + '%';
        el('mmTrackFrac').textContent = t.heads + ' / ' + CONFIG.schoolThreshold;
        el('mmTrackFill').classList.toggle('is-done', t.heads >= CONFIG.schoolThreshold);
        el('mmTrackNote').textContent = t.heads >= CONFIG.schoolThreshold
          ? '40% school discount unlocked \ud83c\udfc6'
          : 'Add ' + (CONFIG.schoolThreshold - t.heads) + ' more participants to unlock 40% off.';
      } else { track.hidden = true; }
    }

    var toDetails = el('mmToDetails');
    if (toDetails) {
      if (!t.items.length) { toDetails.disabled = true; toDetails.textContent = 'Add a competition to continue'; }
      else { toDetails.disabled = false; toDetails.textContent = 'Continue to details'; }
    }
  }

  /* ======================================================================
   * Review (confirm) view
   * ==================================================================== */
  function renderReview() {
    var t = totals();
    var d = formData();

    var who = el('mmRevWho');
    if (who) {
      var rows = [
        ['Name', d.name], ['Email', d.email], ['Phone', d.phone],
        ['Grade', d.grade], ['School', d.schoolName], ['City & state', d.schoolAddress]
      ];
      if (mode === 'school') {
        rows.push(['Coordinator', d.teacherName]);
        rows.push(['Coordinator phone', d.teacherPhone]);
        rows.push(['Coordinator email', d.teacherEmail]);
      }
      who.innerHTML = rows.map(function (r) {
        return '<div class="mm-review__row"><dt>' + esc(r[0]) + '</dt><dd>' + (r[1] ? esc(r[1]) : '<span class="mm-review__miss">—</span>') + '</dd></div>';
      }).join('');
    }

    var items = el('mmRevItems');
    if (items) {
      items.innerHTML = t.items.length
        ? t.items.map(function (l) {
            return '<div class="mm-review__item"><span>' + esc(l.name) + ' <em>' + l.n + ' × ' + money(l.price) + '</em></span><span>' + money(l.sum) + '</span></div>';
          }).join('')
        : '<p class="mm-cart__empty">No competitions selected.</p>';
    }

    if (el('mmRevSubtotal')) el('mmRevSubtotal').textContent = money(t.subtotal);
    if (el('mmRevTotal')) el('mmRevTotal').textContent = money(t.total);
    var sr = el('mmRevSchoolRow');
    if (sr) { if (t.school > 0) { sr.hidden = false; el('mmRevSchoolCut').textContent = '−' + money(t.school); } else { sr.hidden = true; } }
    var cr = el('mmRevCouponRow');
    if (cr) { if (coupon && t.items.length) { cr.hidden = false; el('mmRevCouponCut').textContent = '−' + money(t.couponCut); el('mmRevCouponTag').textContent = coupon.code; } else { cr.hidden = true; } }

    updatePay();
  }

  /* ======================================================================
   * Floating cart bar (browse view only)
   * ==================================================================== */
  function updateCartBar() {
    var bar = el('mmCartBar'); if (!bar) return;
    var t = totals();
    var showable = view === 'browse' && t.events > 0 && !locked() && !document.body.classList.contains('mm-modal-open');
    bar.hidden = !showable;
    if (showable) {
      el('mmCartBadge').textContent = t.events;
      el('mmBarCount').textContent = t.events + (t.events === 1 ? ' event' : ' events');
      el('mmBarTotal').textContent = money(t.total);
    }
  }

  /* coupon */
  function applyCoupon() {
    var code = (el('mmCoupon').value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); /* ignore spaces and dots phone keyboards add */ var msg = el('mmCouponMsg');
    if (!code) return;
    var def = COUPONS[code];
    if (!def) { coupon = null; msg.textContent = 'That code isn’t valid.'; msg.className = 'mm-coupon__msg is-bad'; }
    else { coupon = { code: code, kind: def.kind, value: def.value }; msg.textContent = def.label + ' applied.'; msg.className = 'mm-coupon__msg is-ok'; }
    renderCart(); updateCartBar(); if (view === 'review') renderReview();
  }
  function clearCoupon() { coupon = null; el('mmCoupon').value = ''; var m = el('mmCouponMsg'); m.textContent = ''; m.className = 'mm-coupon__msg'; renderCart(); updateCartBar(); if (view === 'review') renderReview(); }

  /* mode */
  function setMode(next) {
    mode = next;
    [].forEach.call(document.querySelectorAll('.mm-modepop__opt'), function (b) { b.classList.toggle('is-on', b.getAttribute('data-mode') === mode); });
    var txt = mode === 'school' ? 'a School' : 'an Individual';
    if (el('mmModeLabel')) el('mmModeLabel').textContent = txt;
    if (el('mmModeLabel2')) el('mmModeLabel2').textContent = txt;
    var coord = el('mmCoord'); var req = ['mm-tname', 'mm-tphone', 'mm-temail'];
    if (coord) {
      if (mode === 'school') { coord.hidden = false; req.forEach(function (id) { if (el(id)) el(id).required = true; }); }
      else { coord.hidden = true; req.forEach(function (id) { if (el(id)) el(id).required = false; }); }
    }
    renderCart(); updateCartBar(); if (view === 'review') renderReview();
  }
  function showModePopup() { var m = el('mmModePopup'); if (m) { m.hidden = false; document.body.classList.add('mm-modal-open'); updateCartBar(); } }
  function hideModePopup() { var m = el('mmModePopup'); if (m) { m.hidden = true; document.body.classList.remove('mm-modal-open'); updateCartBar(); } }
  function showDebateModal() { var m = el('mmDebateModal'); if (m) { m.hidden = false; document.body.classList.add('mm-modal-open'); } }
  function hideDebateModal() { var m = el('mmDebateModal'); if (m) { m.hidden = true; document.body.classList.remove('mm-modal-open'); } }
  function maybePopup() { if (locked()) return; var a; try { a = sessionStorage.getItem('mm_mode_asked') === '1'; } catch (e) { a = false; } if (!a) showModePopup(); }

  // date-extension announcement — shown once per browser, then hands off to the mode popup
  function showExtendPop() { var m = el('mmExtendPop'); if (m) { m.hidden = false; document.body.classList.add('mm-modal-open'); } }
  function dismissExtendPop() { var m = el('mmExtendPop'); if (m) m.hidden = true; document.body.classList.remove('mm-modal-open'); try { localStorage.setItem('mm_extend_seen', '1'); } catch (e) {} maybePopup(); }
  function maybeExtendPop() {
    if (locked()) { maybePopup(); return; }
    var seen; try { seen = localStorage.getItem('mm_extend_seen') === '1'; } catch (e) { seen = false; }
    if (seen || !el('mmExtendPop')) { maybePopup(); return; }
    showExtendPop();
  }

  /* pay */
  function updatePay() {
    var t = totals(); var btn = el('mmPay'); if (!btn) return;
    if (!t.items.length) { btn.disabled = true; btn.textContent = 'Your cart is empty'; return; }
    var terms = el('mmTerms');
    if (terms && !terms.checked) { btn.disabled = true; btn.textContent = 'Accept the terms to pay'; return; }
    btn.disabled = false; btn.textContent = 'Pay ' + money(t.total) + ' securely';
  }

  function formData() {
    var g = function (id) { var n = el(id); return n ? n.value.trim() : ''; };
    return {
      name: g('mm-name'), email: g('mm-email'), phone: g('mm-phone'),
      grade: g('mm-grade'), schoolName: g('mm-school'), schoolAddress: g('mm-city'),
      teacherName: g('mm-tname') || 'N/A',
      teacherPhone: g('mm-tphone') || 'N/A',
      teacherEmail: g('mm-temail') || 'N/A'
    };
  }

  function pay() {
    // Hard gate: no payment without explicit consent to Terms & Refund Policy.
    var terms = el('mmTerms');
    if (terms && !terms.checked) { navigate('review'); updatePay(); if (terms.focus) terms.focus(); return; }
    var f = el('mmForm');
    if (f && !f.checkValidity()) { navigate('details'); setTimeout(function () { f.reportValidity(); }, 60); return; }
    // Rain Check Debate — require the participant to read the format first.
    if (parts['debate'] > 0 && !debateAck) { showDebateModal(); return; }
    if (!window.Razorpay) { alert('Payment library failed to load. Please refresh and try again.'); return; }
    var t = totals(); if (!t.items.length || t.total < 1) return;
    var d = formData();
    var summary = t.items.map(function (l) { return l.n + '× ' + l.name; }).join(', ');
    if (coupon) summary += ' [coupon:' + coupon.code + ']';
    var amountText = money(t.total);
    var btn = el('mmPay'); var restore = btn.textContent; btn.disabled = true; btn.textContent = 'Securing…';

    fetch(CONFIG.createOrderUrl, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amountToPay: t.total, mode: mode,
        cart: t.items.map(function (l) { var c = comp(l.id); return { no: c ? c.no : 0, n: l.n }; }),
        couponCode: coupon ? coupon.code : '',
        name: d.name, email: d.email, phone: d.phone, grade: d.grade,
        schoolName: d.schoolName, schoolAddress: d.schoolAddress,
        teacherName: d.teacherName, teacherPhone: d.teacherPhone, teacherEmail: d.teacherEmail,
        cartSummary: summary.substring(0, 200)
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (order) {
        if (!order || !order.id) throw new Error((order && order.error) || 'Could not start the payment. Please try again.');
        var rzp = new Razorpay({
          key: CONFIG.razorpayKeyId, amount: order.amount, currency: order.currency || 'INR',
          name: 'Inspire Talent Hub', description: 'Talent Utsav 2026 — Registration',
          order_id: order.id, prefill: { name: d.name, email: d.email, contact: d.phone }, theme: { color: '#4d8dff' },
          handler: function (res) {
            try {
              localStorage.setItem('txn_id', res.razorpay_payment_id || '');
              localStorage.setItem('txn_ref', res.razorpay_order_id || order.id || '');
              localStorage.setItem('txn_amount', amountText);
              localStorage.setItem('mm_order', JSON.stringify({
                txnId: res.razorpay_payment_id || '', txnRef: res.razorpay_order_id || order.id || '',
                amountText: amountText, mode: mode,
                name: d.name, email: d.email, phone: d.phone, grade: d.grade, school: d.schoolName, city: d.schoolAddress,
                items: t.items, subtotal: t.subtotal, schoolCut: t.school, couponCut: t.couponCut,
                coupon: coupon ? coupon.code : '', total: t.total, events: t.events
              }));
            } catch (e) {}
            window.location.href = CONFIG.successUrl;
          },
          modal: { ondismiss: function () { btn.disabled = false; updatePay(); } }
        });
        rzp.on('payment.failed', function (resp) { alert('Payment failed: ' + (resp.error && resp.error.description ? resp.error.description : 'please try again.')); btn.disabled = false; updatePay(); });
        rzp.open(); btn.textContent = restore;
      })
      .catch(function (err) { alert(err.message || 'Something went wrong. Please try again.'); btn.disabled = false; updatePay(); });
  }

  /* reveal */
  function armReveal() {
    var items = [].slice.call(document.querySelectorAll('.mm-reveal:not(.is-in)'));
    if (!items.length) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) { items.forEach(function (n) { n.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (n) { io.observe(n); setTimeout(function () { n.classList.add('is-in'); }, 2500); });
  }
  window.ITHReveal = armReveal;

  /* transient toast message */
  function toast(text, kind) {
    var host = el('mmToast');
    if (!host) { return; }
    var t = document.createElement('div');
    t.className = 'mm-toast__item' + (kind ? ' mm-toast__item--' + kind : '');
    t.textContent = text;
    host.appendChild(t);
    setTimeout(function () { t.classList.add('is-out'); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 320); }, 3000);
  }

  /* cart stepper — at the minimum, warn instead of removing (trash removes) */
  function stepCart(id, dir) {
    var c = comp(id); if (!c) return;
    if (dir < 0 && parts[id] <= c.min) {
      toast('“' + c.name + '” needs at least ' + c.min + ' participant' + (c.min === 1 ? '' : 's') + '. Tap Remove to take it out of your cart.', 'error');
      return;
    }
    step(id, dir);
  }

  /* Directly type a participant count (schools entering many students). */
  function setCount(id, raw) {
    var c = comp(id); if (!c) return;
    var n = parseInt(raw, 10);
    if (isNaN(n)) { renderComps(); renderCart(); return; }   // revert to current
    if (n < c.min) { n = c.min; toast('Minimum ' + c.min + ' participant' + (c.min === 1 ? '' : 's') + ' — tap Remove to delete this competition.', 'error'); }
    if (n > c.max) { n = c.max; toast('You can enter up to ' + c.max + ' participants per competition here.', 'error'); }
    parts[id] = n;
    renderComps(); renderCart(); updateCartBar();
    if (view === 'review') renderReview();
  }

  /* search */
  function onSearch() {
    search = (el('mmSearch').value || '').trim();
    var clr = el('mmSearchClear'); if (clr) clr.hidden = !search;
    renderComps();
  }
  function clearSearch() { search = ''; if (el('mmSearch')) el('mmSearch').value = ''; if (el('mmSearchClear')) el('mmSearchClear').hidden = true; renderComps(); }

  function clearAllFilters() {
    filter = 'all'; clearSearch();
    [].forEach.call(document.querySelectorAll('.mm-filter__btn'), function (x) { x.classList.toggle('is-on', x.getAttribute('data-filter') === 'all'); });
    renderComps();
  }

  function init() {
    initGate();
    renderComps();
    renderCart();
    armReveal();

    // add / stepper on the browse grid
    el('mmComps').addEventListener('click', function (e) {
      var s = e.target.closest ? e.target.closest('[data-act]') : null;
      if (s && s.getAttribute('data-id')) {
        var id = s.getAttribute('data-id'), act = s.getAttribute('data-act');
        if (act === 'rm') {
          var cc = comp(id); parts[id] = 0;
          renderComps(); renderCart(); updateCartBar(); if (view === 'review') renderReview();
          toast('Removed “' + (cc ? cc.name : 'competition') + '” from your cart.', 'ok');
          return;
        }
        stepCart(id, act === 'inc' ? 1 : -1);   // stepCart guards the minimum and shows a message
        return;
      }
      var pdf = e.target.closest ? e.target.closest('.mm-comp__pdf') : null;
      if (pdf) { window.open(BROCHURE[pdf.getAttribute('data-pdf')], '_blank', 'noopener'); }
    });
    // browse grid: typed participant count
    el('mmComps').addEventListener('change', function (e) {
      var inp = e.target.closest ? e.target.closest('input.mm-step__n') : null;
      if (inp && inp.getAttribute('data-id')) setCount(inp.getAttribute('data-id'), inp.value);
    });

    // cart: steppers + remove
    var itemsBox = el('mmItems');
    if (itemsBox) itemsBox.addEventListener('click', function (e) {
      var s = e.target.closest ? e.target.closest('.mm-step__btn') : null;
      if (s && s.getAttribute('data-id')) { stepCart(s.getAttribute('data-id'), s.getAttribute('data-act') === 'inc' ? 1 : -1); return; }
      var b = e.target.closest ? e.target.closest('.mm-item__rm') : null;
      if (b) { parts[b.getAttribute('data-rm')] = 0; renderComps(); renderCart(); updateCartBar(); if (view === 'review') renderReview(); }
    });
    // cart: typed participant count
    if (itemsBox) itemsBox.addEventListener('change', function (e) {
      var inp = e.target.closest ? e.target.closest('input.mm-step__n') : null;
      if (inp && inp.getAttribute('data-id')) setCount(inp.getAttribute('data-id'), inp.value);
    });

    // search
    var sInput = el('mmSearch');
    if (sInput) { sInput.addEventListener('input', onSearch); sInput.addEventListener('search', onSearch); }
    if (el('mmSearchClear')) el('mmSearchClear').addEventListener('click', clearSearch);
    if (el('mmClearAll')) el('mmClearAll').addEventListener('click', clearAllFilters);

    // filter
    [].forEach.call(document.querySelectorAll('.mm-filter__btn'), function (b) {
      b.addEventListener('click', function () {
        filter = b.getAttribute('data-filter');
        [].forEach.call(document.querySelectorAll('.mm-filter__btn'), function (x) { x.classList.toggle('is-on', x === b); });
        renderComps();
      });
    });

    // mode
    [].forEach.call(document.querySelectorAll('.mm-modepop__opt'), function (b) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); try { sessionStorage.setItem('mm_mode_asked', '1'); } catch (e) {} hideModePopup(); });
    });
    if (el('mmModeChange')) el('mmModeChange').addEventListener('click', showModePopup);
    if (el('mmModeChange2')) el('mmModeChange2').addEventListener('click', showModePopup);

    // date-extension announcement popup
    if (el('mmExtendClose')) el('mmExtendClose').addEventListener('click', dismissExtendPop);
    if (el('mmExtendCta')) el('mmExtendCta').addEventListener('click', dismissExtendPop);
    var exp = el('mmExtendPop');
    if (exp) exp.addEventListener('click', function (e) { if (e.target === exp) dismissExtendPop(); });

    // coupon
    if (el('mmCouponBtn')) el('mmCouponBtn').addEventListener('click', applyCoupon);
    if (el('mmCouponClear')) el('mmCouponClear').addEventListener('click', clearCoupon);
    if (el('mmCoupon')) el('mmCoupon').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); applyCoupon(); } });

    // terms + pay
    if (el('mmTerms')) el('mmTerms').addEventListener('change', updatePay);
    if (el('mmPay')) el('mmPay').addEventListener('click', pay);
    if (el('mmDebateOk')) el('mmDebateOk').addEventListener('click', function () { debateAck = true; hideDebateModal(); pay(); });
    if (el('mmDebateRemove')) el('mmDebateRemove').addEventListener('click', function () {
      parts['debate'] = 0; debateAck = false; hideDebateModal();
      renderComps(); renderCart(); updateCartBar(); if (view === 'review') renderReview();
      toast('Rain Check Debate removed from your cart.');
    });
    var dbm = el('mmDebateModal');
    if (dbm) dbm.addEventListener('click', function (e) { if (e.target === dbm) hideDebateModal(); });

    // step navigation buttons
    if (el('mmToDetails')) el('mmToDetails').addEventListener('click', function () { if (eventCount() > 0) navigate('details'); });
    if (el('mmToReview')) el('mmToReview').addEventListener('click', function () {
      var f = el('mmForm');
      if (f && !f.checkValidity()) { f.reportValidity(); return; }
      navigate('review');
    });

    // any [data-goto] (cart bar, backlinks, stepbar, empty-state)
    document.addEventListener('click', function (e) {
      var g = e.target.closest ? e.target.closest('[data-goto]') : null;
      if (!g) return;
      e.preventDefault();
      navigate(g.getAttribute('data-goto'));
    });

    // brochure buttons
    [].forEach.call(document.querySelectorAll('[data-brochure]'), function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); window.open(BROCHURE[b.getAttribute('data-brochure')], '_blank', 'noopener'); });
    });

    initNotify();

    window.addEventListener('hashchange', applyRoute);
    applyRoute();     // honour a deep link on load (falls back to browse when cart is empty)
    updateCartBar();
    maybeExtendPop();
  }

  /* ======================================================================
   * Notify-me: email capture on the pre-launch gate (FormSubmit.co)
   * ==================================================================== */
  var NOTIFY_ENDPOINT = 'https://formsubmit.co/ajax/info@inspiretalenthub.in';

  function notifyDone(msg, ok) {
    var m = el('mmNotifyMsg'); if (!m) return;
    m.textContent = msg;
    m.className = 'mm-notify__msg ' + (ok ? 'is-ok' : 'is-bad');
  }

  function initNotify() {
    var form = el('mmNotifyForm'); if (!form) return;

    // Native FormSubmit fallback returns to ?notified=1 — greet those visitors.
    try { if (/[?&]notified=1/.test(location.search)) { form.classList.add('is-done'); notifyDone('You’re on the list! We’ll email you the moment registration opens. ☔', true); } } catch (e) {}

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = el('mmNotifyEmail');
      var honey = form.querySelector('.mm-notify__honey');
      if (honey && honey.value) return;                 // bot trap
      if (!input.value || (form.checkValidity && !form.checkValidity())) { if (form.reportValidity) form.reportValidity(); return; }

      var btn = form.querySelector('.mm-notify__btn');
      var restore = btn.textContent; btn.disabled = true; btn.textContent = 'Sending…';
      notifyDone('', true);

      fetch(NOTIFY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          email: input.value.trim(),
          _subject: 'Monsoon Minds 2026 — Notify me when registration opens',
          _template: 'table',
          _captcha: 'false'
        })
      })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (res) {
          if (res && (res.success === 'true' || res.success === true)) {
            form.classList.add('is-done');
            notifyDone('You’re on the list! We’ll email you the moment registration opens. ☔', true);
          } else {
            throw new Error('unexpected');
          }
        })
        .catch(function () {
          // Network/CORS failed — fall back to a normal FormSubmit POST (redirects).
          btn.textContent = restore; btn.disabled = false;
          form.submit();
        });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
