# Inspire Talent Hub: engineering and product handbook

> **Read this first.** It is written for a person or an AI agent who arrives knowing nothing about this
> repository. Read from the top and you will know what the product is, how each part works, which file does
> what, which rules matter and where the traps are.
>
> **Checked against the code:** December 2026, after the rebuild around the Blossom Express.
> **Repository:** `mioo12j/ith`
>
> The whole repository is published with the site, this file included. Don't write anything here that you
> wouldn't put on a page: no names of students, no certificate IDs, no keys.
>
> **The site with the Embassy of Belgium** (`belgium/`) has a look, scripts and checks of its own, and its own handbook:
> [BELGIUM.md](BELGIUM.md). Nothing below is about it, except where it says so.

## Contents

1. [What this is](#1-what-this-is)
2. [Where things stand](#2-where-things-stand)
3. [Architecture in one page](#3-architecture-in-one-page)
4. [Repository map](#4-repository-map)
5. [The pages](#5-the-pages)
6. [The scripts](#6-the-scripts)
7. [The data](#7-the-data)
8. [How the difficult parts work](#8-how-the-difficult-parts-work)
9. [Design](#9-design)
10. [Search engines and AI assistants](#10-search-engines-and-ai-assistants)
11. [Rules that must not be broken](#11-rules-that-must-not-be-broken)
12. [Traps](#12-traps)
13. [Recipes](#13-recipes)
14. [Testing](#14-testing)
15. [Deployment](#15-deployment)
16. [Open issues](#16-open-issues)
17. [Features](#17-features)
18. [Journeys](#18-journeys)
19. [Forms](#19-forms)
20. [Runbooks](#20-runbooks)
21. [Why it is like this](#21-why-it-is-like-this)
22. [Glossary](#22-glossary)

---

## 1. What this is

Inspire Talent Hub is an Indian education platform with **two products** under one name.

**A. National student competitions** (the business). Online academic and creative competitions for school
students in Classes 6 to 12 across India. The promise is fairness: how entries are marked is published
before anyone enters, entries are judged against those criteria, and everyone who takes part gets a
certificate that anybody can check online.

There are eight arenas: Science & STEM, Mathematics, Creative Writing, Art & Design, Coding & AI, Quiz & GK,
Innovation & Projects, and Public Speaking. Competitions run in **seasons**: announced, open, held, judged,
results, certificates. The site has to say correctly which season is open. That is what goes out of date first.

**B. The Study Hub** (free). Notes, key words, formulas, flashcards, tests and printable 80-mark exam papers
for CBSE and ICSE, Classes 6 to 12, in the browser and without an account.

| Who reads the site | What they need |
|---|---|
| Students, Classes 6 to 12 | What to enter, how to prepare, results, study tools |
| Parents | Is it real? Is it safe? What does it cost? |
| Teachers, school coordinators | How do I bring forty students in at once? |
| Principals | Taking part as a school, recognition |
| Journalists, researchers | Facts they can check |
| Search engines, AI assistants | The same facts, readable without JavaScript |

---

## 2. Where things stand

**This section goes out of date fastest. Check it before you trust it.** Last updated 25 December 2026.

- **Talent Utsav 2026**: registration open until **10 January 2027, 11:59 PM IST**. Begins 16 January 2027 and
  runs for one week. Fifty online competitions: 25 in Technology and Innovation at ₹800, 25 Multidisciplinary
  at ₹500. Schools that bring 15 or more students save 40%.
- **Monsoon Minds Championship 2026**: registration closed 30 September, held 6 to 15 October, 46 events. Its
  results are **not in the certificate register** yet.
- **Back to School Competition 2026**: over, July 2026. The site speaks of it in the past tense.
- **Academic Kickoff Fest 2026**: the event in the certificate register (`data/certificates.js`), issued
  25 May 2026. These names are historical. Don't "correct" one to match the other without asking the owner.

**Real photographs:** two. `assets/felicitation.jpg` (students honoured at Delhi Public School, Raipur) and the
portrait of General J.J. Singh. Everything else is drawn. Don't use what is in `assets/temporary-photos/` (see §16).

---

## 3. Architecture in one page

```
   Browser ── asks for a page ──▶ Cloudflare Pages: the files in this repository, as they are
      │
      │   in the visitor's browser
      ├── the block world          assets/js/world.js, ride.js, diorama.js + assets/world/*.bin
      ├── Study Hub, practice      assets/js/study-*.js, quiz.js + assets/official/data/*.js
      ├── results, certificates    assets/js/records.js, ith-cert-core.js + data/certificates.js
      └── progress and choices     localStorage on that device, sent nowhere
      │
      ├── registration ──▶ /api/create-order, /api/verify-payment  (two Cloudflare Functions) ──▶ Razorpay
      └── every other form ──▶ FormSubmit ──▶ info@inspiretalenthub.in
```

1. **No build step.** No npm, bundler, framework or transpiler. What is in the repository is what the browser
   gets. The Python and Node files in `tools/` help whoever maintains it; the site never needs them.
2. **No libraries.** The 3D engine, the quiz, the QR codes and the printing are written here. One exception:
   `assets/js/vendor/jsqr.js` reads QR codes from a camera where the browser can't.
3. **Two small functions, no database.** They create and check payments. Certificates and results are a file in
   this repository. Registrations live in Razorpay (in each order's notes), and also in a Cloudflare KV store if
   one is bound (§8.3).

### Everyone else involved

This list is published on `technology.html` and `privacy.html`. **If you add a third party, update both**, or the
site is no longer telling the truth.

| Service | What it receives | Why |
|---|---|---|
| Cloudflare | The ordinary details of a web request | Serves the files, runs the two functions |
| Razorpay | Registration and payment details, only when someone pays | Takes payments |
| FormSubmit | What somebody types into a form, only when they send it | Turns forms into email |

There is no analytics, advertising, tracking, chat widget or font service. Fonts are in `assets/fonts/`. The site
sets no cookies of its own.

---

## 4. Repository map

```
/
├── *.html                  59 pages (§5). They are the source: edit them directly
├── belgium/                the Curiosity Exchange, eleven pages with everything they need (BELGIUM.md)
├── functions/api/          create-order.js, verify-payment.js, exchange-order.js for belgium/ (Cloudflare Functions)
├── functions/index.js      only on hosts that begin with “belg”: the front page leads to /belgium/
├── _headers                response headers: caching, what stays out of search
├── sitemap.xml             written by tools/site/sitemap.py
├── llms.txt                the site in plain words, for AI assistants (kept by hand)
├── robots.txt, manifest.webmanifest, .well-known/security.txt
│
├── assets/
│   ├── css/                ith.css (everywhere), in.css (inside pages), one file per group of pages,
│   │                       cert-sheet.css (the certificate), calm.css (written by tools/site/calm.py)
│   ├── js/                 §6
│   ├── fonts/              Jersey 10, Jersey 15, Anek Latin; fonts/cert/ is for the certificate
│   ├── world/              the islands: *.bin scenes, blocks.bin (textures), still/ (a picture of each)
│   ├── art/                pixel art: the cast, icons, objects, landscapes
│   ├── wallpaper/          the twelve postcards on the gallery page
│   ├── cert/               emblem, seal and signature for the certificate
│   ├── official/data/      Study Hub and Practice Arena content (§7)
│   ├── print-paper.css     the A4 stylesheet for exam papers
│   └── og-cover.jpg        the 1200 × 630 picture shown when a link is shared
│
├── data/certificates.js    the certificate register: real people's results. Only admin.html writes it
├── data/coverage/          the question bank report
├── docs/                   this handbook, BELGIUM.md and a short overview
└── tools/
    ├── site/               shared parts of the pages, sitemap, calm.css, study file list, stills
    ├── world/              builds the islands (Python + C)
    ├── check/              the checks (§14)
    └── check-prices.mjs    compares the price list on the page with the one in the function
```

**Leftovers.** About 170 files from earlier versions are still here and no page uses them, among them `style.css`,
`script.js`, most of `assets/*.css` and `assets/*.js`, the `assets/js/ith-*.js` files other than `ith-cert-core.js`
and `ith-qr.js`, `assets/minecraft/`, and the copies in `data/` (the pages load the ones in
`assets/official/data/`). `python3 tools/check/unused.py --list` prints the exact list. Before you edit a file,
make sure it isn't on it.

---

## 5. The pages

Pages are ordinary HTML. Between `<!--chrome:head-->`, `<!--chrome:top-->` and `<!--chrome:foot-->` markers sit the
head tags, the header with its menu, and the footer. `tools/site/stamp.py` writes those three from
`tools/site/chrome.py`; everything else in a page belongs to the page.

The idea that holds it together: a hill train, the **Blossom Express**, runs through a blocky India. The home page is
the ride. Every inside page is a stop with its own small island behind the title, and its last link is the next stop.

| Page | What it's for | Island |
|---|---|---|
| **`index.html`** | The ride past ten islands, dawn to night, then the station hall: departures, the five steps, the Study Hub, certificates, questions | ten |
| **Compete** | | |
| `competition.html` | All fifty competitions, filtered by carriage, with a short "which one is me?" quiz and past seasons | utsav, golden |
| `talent-utsav.html` | Registration: tickets, details, review, payment | utsav |
| `how-competitions-work.html` | From signing up to the certificate | hero |
| `judging-process.html` | How entries are marked, with a filled-in score sheet | signal |
| `events.html` | The departure board of dates | signal, dusk |
| `hall-of-fame.html` | Winners, once there are names to put up | podium |
| `scholarships.html` | An honest page: there is no scholarship yet, and why | ideas |
| `learnmore.html` | For someone who has never entered anything | hero, golden |
| `benefits-of-student-competitions.html` | Why entering is worth it | science |
| **Learn** | | |
| `study.html` | What the Study Hub is, with a chapter finder | library |
| `study-learn.html` | The Study Hub itself | none |
| `practice.html` | What the Practice Arena is, with a question to try | quiz |
| `practice-play.html` | The Practice Arena itself: a climb up the temple stairs | climb |
| `competition-preparation-guide.html` | A two-week plan, with a planner | maths |
| `workshops.html`, `resources.html`, `downloads.html` | Workshops, study habits, things to download | workshop, coding, post |
| **Results** | | |
| `student-portal.html` | Find a result by name | records |
| `verifycertificate.html` | Check a certificate by ID, camera or photo | check |
| `certificate.html` | One certificate, to print. `noindex` | none |
| `championship.html` | Monsoon Minds 2026, in the past tense | monsoon |
| `back-to-school.html` | Back to School 2026, in the past tense | school, alpine |
| `success-stories.html` | Four stories told by the crew, and how to send a real one | camp, night |
| **Take part** | | |
| `schools.html`, `teachers.html`, `parent-guide.html` | One page for each | school, school, garden |
| `campus-ambassador.html`, `careers.html`, `partners.html` | Ways to help | camp, workshop, garden |
| `join.html` | Free stickers | none |
| **About us** | | |
| `about.html`, `how-we-work.html`, `impact.html`, `technology.html` | Who we are, how a season is made, what's true today, how the site is built | garden, workshop, garden, hero |
| `message-for-participants.html` | General J.J. Singh | garden |
| `news.html`, `media.html`, `gallery.html`, `reviews.html`, `faq.html`, `contact.html` | News, press, pictures, notes, questions, contact | news has none; speaking, art, wish, signal, post |
| `writingcompetitionthemereveal.html` | A look back at the writing competition | writing |
| **Small print** | | |
| `privacy.html`, `terms.html`, `refund.html`, `cookies.html`, `disclaimer.html`, `accessibility.html`, `security.html` | Policies | none |
| `safety.html`, `code-of-conduct.html` | Safety, fair play | crossing |
| `sitemap.html` | Every page, as a map of the line | none |
| **Not in search** | | |
| `success.html` | The ticket after paying | utsav, golden |
| `admin.html` | The records office (§8.4) | none |
| `404.html` | The end of the line | end |
| `StudentPortal.html`, `talents.html` | Old addresses that send people on to `student-portal.html` and `talent-utsav.html` | none |

`Contact.html` and `contact.html` are the same page, because both addresses are in circulation. **Change one and
change the other.** Both name `/contact` as the canonical address.

---

## 6. The scripts

Plain JavaScript, no dependencies. Ordinary files are wrapped in a function and share a few `window.ITH…` names; the 3D
files are ES modules. **Every file starts with a comment that says what it does.** Read that first.

### On every page

| File | What it does |
|---|---|
| `site.js` | Header, line-map menu, reveals, the crew in the footer, the two switches, sending forms. Gives `ITHSay(text, x, y)` (a speech bubble), `ITHBlocks(heading)` (letters that drop in), `ITHFall(after, n)` (petals drawn with CSS) |
| `in.js` | Inside pages: the title, the rail with the small train, journeys you scroll along, petals |

### The block world (modules)

| File | What it does |
|---|---|
| `world.js` | The WebGL2 renderer. No libraries |
| `ride.js` | The home page ride, and the parts every scene shares: camera, sky, people, speed control |
| `diorama.js` | One small island behind a title |
| `walk.js` | "Five stops" on the home page, seen from the side |
| `stops.js` | What each of the ten home islands looks like and what happens there |
| `scenes.js` | The same for the small islands |
| `sky.js` | Times of day: `dawn`, `alpine`, `desert`, `golden`, `dusk`, `night` and others |
| `cast.js` | The puppets: Orin, Pip, Moss, Sol, the raccoon, the cub |
| `line.js`, `glyphs.js` | The track and train; letters made of blocks |

### Pages

| File | Used by |
|---|---|
| `home.js`, `board.js` | Home; the departure board on home and `competition.html` |
| `fair.js`, `ticket.js` | Registration; the ticket after paying |
| `learn.js`, `season.js`, `about.js`, `small.js`, `play.js` | Small machines on the learning, season, about, small-print and playful pages. Each one starts from HTML that reads properly without it |
| `study-app.js` | The Study Hub you see: the notebook, its pages, the diary |
| `study-core.js` | The Study Hub you don't: syllabus, questions, exam papers, printing, progress. `window.ITHStudy`, `window.ITHDash` |
| `study-files.js` | Which data files each class needs. Written by `tools/site/study-map.mjs` |
| `quiz.js` | `window.ITHQuiz.start(questions, options)`: one question at a time, for every test on the site |
| `arena.js` | The Practice Arena |
| `ith-cert-core.js` | `window.ITHCert`: the register, searching it, certificate IDs, checking a spreadsheet |
| `records.js` | `window.ITHRec`: looking someone up; shared by results, verify and certificate |
| `cabinet.js`, `verify.js`, `certificate.js`, `admin.js` | One page each |
| `ith-qr.js` | `window.ITHQR.toSVG(text, options)`: draws a QR code |

### How the parts talk

- A page asks its island to react with `dispatchEvent(new CustomEvent('cue', { detail: 'yes' | 'no' | 'look' | '' }))`;
  the scene reads `data-cue` on `.dio`.
- `security.html` pulls its island apart with the `apart` event.
- The Practice Arena tells its island how high the climber is through `window.ITHClimb`.
- `window.ITH_KEEP_3D = true`, set before anything loads, stops the speed control from stepping down. Only the
  checks and `tools/site/stills.mjs` use it.

---

## 7. The data

Content is plain JavaScript that sets a `window` name. The pages load the files in **`assets/official/data/`**.

| Name | Files | What's inside |
|---|---|---|
| `ITH_SYLLABUS` | `syllabus.js`, `syllabus-icse.js` | `boards: [{id, name, active}]`, `tree[board][class] = [{id, name, icon, chapters: [text]}]` |
| `ITH_STUDY_Q` | `study-questions*.js` | Questions for each chapter |
| `ITH_STUDY_CONTENT` | `study-content*.js` | Notes, key words, formulas |
| `ITH_QBANK` | `qbank-science-10*.js` | The deep bank for 13 Class 10 science chapters |
| `ITH_PRACTICE` | `practice-questions.js` | The Practice Arena's questions |
| `ITH_CERT_DB` | **`data/certificates.js`** | `{ meta: {…}, records: [{ certId, name, school, competition, … }] }` |

**Totals:** 860 chapters, 3,657 chapter questions, two boards, seven classes, plus the question bank.

### The key that ties it together

```
board | class | subject | slug(chapter)        cbse|10|science|acids-bases-and-salts
```

Every lookup uses it. Get it wrong and there is no error: the chapter just has nothing to show.

### Questions in the bank

```js
mcq  { q, o: [4 options], a: index, e: explanation, d: difficulty, comp?: true }
ar   { A: assertion, R: reason, a: 0-3 }
vsa, sa, ma, la  { q, a, k: [keywords], cm: marks }       // very short, short, medium, long answer
cs   { p: passage, q: [{ q, a, m, k?, cm? }] }            // case study
```

An extension file **adds to** a bank and must load after the file it extends:

```js
(function () {
  var b = window.ITH_QBANK['cbse|10|science|acids-bases-and-salts'];
  function add(kind, list) { (b[kind] = b[kind] || []).push.apply(b[kind], list); }
  add('mcq', [ /* new questions */ ]);
})();
```

### The standard for questions

Written by an educator, never made by swapping the names or numbers in an existing question. Answer keys checked. At
least half of every exam paper is competency-based. Aim for about 300 to 450 items a chapter (100 to 150 MCQ, 25 to 40
assertion-reason, 30 to 50 very short, 40 to 60 short, 30 to 40 medium, 25 to 35 long, 20 to 30 case studies), and cover
every subtopic. `node data/coverage/_coverage_report.js` counts these for one chapter and looks for near-duplicates.

---

## 8. How the difficult parts work

### 8.1 The block world

Everything you see in 3D was made for this site: the textures, the buildings, the characters, the renderer.

**Making it.** `tools/world/` describes each island in Python, block by block. `bake.c` works out how much sky each face
sees and what the lamps light. The result is a gzip file in `assets/world/`: four bytes with the length of the
header, a JSON header, then 32 bytes for each visible face. `blocks.bin` holds the textures and the colours, shared
by every scene, and is written from `tex.py` and `pal.json` on every run.

**Showing it.** `world.js` draws the faces as instanced quads in WebGL2, with a live sun, shadows, water, wind, petals and
fog. `ride.js` moves the train and the camera along the home page; `diorama.js` turns one island behind a title.

**When it can't run.** Without JavaScript, WebGL2 or a fast enough device, or with data saver on, the page shows a
picture of the same island from `assets/world/still/` (`body.flat`), with petals in CSS. With reduced motion the island
is there and stands still. **Every page has to read well in all of these.**

### 8.2 Keeping it fast

`pace(ms)` in `ride.js` watches how long frames take. A slow device first gets fewer pixels, then a lighter picture
(`lean()`: no shadows or effects), then the still pictures (`giveup()`). Pages opened later in the same tab start at the level the last
one settled on (`sessionStorage.ith_slow`: 1 light, 2 pictures), so nobody waits twice.

### 8.3 Registration and payment

`talent-utsav.html` with `fair.js`. The address keeps the place: `#/cart` on small screens, `#/details`, `#/review`. Tickets chosen are kept in
`sessionStorage.ith_tickets`.

1. The page sends the tickets, the person's details and the total it showed to **`/api/create-order`**.
2. The function works out the price itself (`quote()`), from its own list of the fifty competitions. If the two
   totals differ, it refuses. **The browser never decides what someone pays.**
3. It creates the Razorpay order and writes the whole registration into the order's notes. Notes are cut at 256
   characters, so the tickets are also listed by brochure number, `7x2` being two people in competition 7.
4. After paying, **`/api/verify-payment`** checks Razorpay's signature. If a KV store is bound as `REGISTRATIONS`, it
   keeps a copy there.
5. `success.html` prints the ticket from a copy left in the browser.

| Setting (Cloudflare, Settings, Variables) | |
|---|---|
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Needed. Use **test** keys on the preview environment |
| `REG_CLOSES` | Optional. Overrides the closing time written in the function |
| `REGISTRATIONS` (KV binding) | Optional. A second copy of each registration |

Prices, the school saving and promo codes are written in **both** `functions/api/create-order.js` and the page (`data-fee` on each ticket,
constants at the top of `fair.js`). Change both, then run `node tools/check-prices.mjs`.

### 8.4 Certificates

This is what the organisation's word rests on.

- **The register** is `data/certificates.js`. If an ID isn't in it, the certificate isn't real.
- **An ID** looks like `ITH-2026-MATHQZ-7K10VX`: year, competition, six characters. IDs are permanent.
- **The QR code** on a certificate holds the address of the verify page with the ID, not the result. Making a new QR
  code gets a forger nowhere: it still has to be in the register.
- **Printed codes open `https://www.inspiretalenthub.in/verifycertificate.html?id=…`.** That `www` address has to keep working
  for as long as the certificates exist, and any redirect has to keep the `?id=` part.
- **`admin.html`** (the records office) reads a spreadsheet, checks every row, gives an ID to those without one and hands back a new
  `certificates.js`. People already on the register are kept unless a box is unticked. It all happens in the
  browser. Its password keeps casual visitors out; it is not security, because everything it opens is already public.
- **The register is a public file.** Anyone can download it. It holds names, schools and results, and it never holds
  email addresses: the records office checks that column and leaves it out.

### 8.5 The camera on the verify page

`verify.js` uses the browser's own `BarcodeDetector` where there is one and loads `assets/js/vendor/jsqr.js` where there isn’t
(iPhones, Firefox). A photo of the code works too. Nothing leaves the device.

### 8.6 Printing on A4

Browsers print the page as laid out, and on a phone that is about 390 px wide. So certificates and exam papers are
printed from a hidden `<iframe>` holding a complete small document with `<meta name="viewport" content="width=794">` (794 px is
210 mm at 96 dpi), its own stylesheet and `@page { size: A4 }`. The result is the same from a phone and a desktop. The
code is `print()` in `study-core.js` and the print function in `certificate.js`. **If you touch either, print to PDF at 375 px and at 1440 px and compare.**

### 8.7 Exam papers

`papers()` in `study-core.js` builds an 80-mark paper with the CBSE section pattern, an answer key and a marking scheme,
different every time, at least half competency-based. `node tools/site/check-papers.mjs` builds papers for every chapter and checks those
promises.

### 8.8 What stays on the visitor's device

Nothing below is sent anywhere. `privacy.html` and `cookies.html` list all of it by name: **add a key and you add a line there.**

| Where | Key | What |
|---|---|---|
| localStorage | `ith_prefs` | The two switches in the footer |
| | `ith_stats`, `ith_attempts`, `ith_wrong`, `ith_bookmarks`, `ith_marks`, `ith_goal`, `ith_last` | Study Hub progress. Only through `ITHDash` and `ITHStudy` |
| | `mm_order` | The ticket, until `success.html` has moved it |
| sessionStorage | `ith_tickets`, `mm_order`, `ith_slow`, `ith_admin_unlocked` | Tickets being chosen, the ticket, speed level, records office door |

### 8.9 Less movement, plainer letters

Two switches in the footer. A short script in every page's head reads `ith_prefs` before anything is drawn. *Less movement* makes the page
behave as if the device had asked for reduced motion and adds `calm.css`; *Plainer letters* swaps the pixel type for a plain one.
**Never link `calm.css` from a page**: it would switch the animations off for everybody. `stamp.py` stops if one does.

---

## 9. Design

**Your talent is going places.** A small hill train under cherry blossom, built from blocks, calling at places where children do things
they're good at. It should feel made by people: warm, a little funny, precise.

**The crew.** Orin the owl (looks far ahead), Pip the fox (goes first), Moss the turtle (checks twice), Sol the
hummingbird (delivers), a raccoon and a polar bear cub. They are the brand's own characters. Use them to help or to
react, not as wallpaper.

**Type.** Jersey 10 for titles, Jersey 15 for labels and numbers, Anek Latin for reading. The two pixel fonts are only
sharp at certain sizes: Jersey 10 at multiples of 18.67 px, Jersey 15 at 27 px (24, 21 or 18 where space is tight).
The certificate has its own fonts, and they belong to the certificate alone. Until a font has arrived, words are
drawn in one every device has, scaled to the same width (`Stand-in 10`, `Stand-in 15`, `Stand-in Anek` in `ith.css`), so
nothing jumps when it does. A new font needs a new scale.

**Words on 3D.** Islands are bright and busy, so words over them sit on a soft wash: `.mist` on the ride, `.dio::after` on
inside pages, a haze under the header. Text needs a contrast of 4.5 to 1 against what is really behind it, also after you
move a camera or change a sky.

**Colour** (`:root` in `ith.css`): `--ink #12284f`, `--paper #fff8f2`, `--pink #ff9fc0`, `--rose #b8285f`, `--gold #f3b73c`,
`--teal`, `--navy`, `--night #101237`. Text on paper is `--ink` or `--rose`; `--pink` is for blossom, never for words on white.

**Shape.** Hard pixel edges: `clip-path` corners, `image-rendering: pixelated`, borders in whole blocks. No blur, no glass, no
gradients on buttons, no soft shadows.

**Layout.** Each section is an object that belongs to its subject: a cabinet with drawers, a score sheet, a departure
board, a noticeboard, luggage. **Not a grid of bordered cards**, which is what made the old site look machine-made.

**Movement.** Something should answer when you scroll, point or press, and then stop. Content is never hidden by an
animation that might not run.

**Words.** Short, warm, specific, Indian English, "you" and "we". Say what a thing is. No uppercase labels above headings, no
slogans in threes, no "unlock your potential". If something doesn't exist yet, say so.

**Pages in `ith.css` terms:** `.dio` (island and title), `.paper` with `.edge` (everything below), `.sec` and `.sec.blush`
(sections), `data-stop="…"` (a stop on the rail), `.r` (arrives on scroll), `.next` (the next stop). Copy
`judging-process.html` to see them together.

---

## 10. Search engines and AI assistants

- Every page in search has its own title (62 characters at most) and description (160 at most), a canonical address, social
  tags and breadcrumbs. Question-and-answer sections also have `FAQPage` data, word for word what the page says.
- **Every page reads fully without JavaScript.** Many crawlers don't run it. Animations hide things only under the `.js`
  class, which the head script adds; no script, nothing hidden.
- `sitemap.xml` lists the 53 pages that want to be found. `python3 tools/site/sitemap.py` writes it.
- `llms.txt` says what the site is, what's open and where things are. It is written by hand and **goes out of date with the season**.
- Photographs are kept out of image search except the one from Raipur (`_headers`, `robots.txt`).
- `python3 tools/check/heads.py` checks all of this in a second.

---

## 11. Rules that must not be broken

1. **Nothing untrue is published.** No invented numbers, quotes, winners, partners or events. The whole proposition is that
   you can check.
2. **Only real photographs, and drawings that are plainly drawings.** No stock or generated picture that suggests an event took place.
3. **No student's name, picture or words without consent**, and none in documents, tests or examples.
4. **The function decides the price.** Never trust an amount from the browser.
5. **Certificate IDs are permanent.** Never renumber or drop a record. Never edit `data/certificates.js` by hand.
6. **The `www` address keeps working**, with `?id=`.
7. **No email addresses or phone numbers in the register.** It is public.
8. **No build step, no libraries, no framework.**
9. **Readable without JavaScript, without WebGL and with reduced motion.**
10. **No sideways scrolling at 375 px, no script errors, 44 px targets, a visible focus ring.**
11. **At least half of every exam paper is competency-based.**
12. **Printing is true A4** through the hidden iframe.
13. **A new third party, or a new key in the browser's storage, means updating `privacy.html`, `cookies.html` and `technology.html`.**
14. **No artwork from other games or companies, and no State Emblem.** Our blocks are our own. (The State Emblem of India is restricted by
    law; it was on an earlier version and was removed.)

---

## 12. Traps

- **Old files look alive.** `script.js`, `style.css`, `assets/js/ith-study.js` and about 170 others do nothing. See §4.
- **Two folders called data.** Study content loads from `assets/official/data/`; the register from `data/`.
- **Version numbers.** Files are loaded as `ith.css?v=1`. When you change CSS or JavaScript, raise `V` in `tools/site/chrome.py` and run `stamp.py`, or returning
  visitors get the old one.
- **Islands are cached for a day.** After baking one again, people who came yesterday can see the old one until tomorrow.
- **`contact.html` and `Contact.html` are two files.** Edit both.
- **`404.html` answers for any address**, `/a/b/c` too, so it alone has `<base href="/">`: its files are looked up from the top.
- **`admin.html` has two `<h1>`s** on purpose: the door, then the room. Only one shows at a time.
- **Class names are shared.** `ith.css` and `in.css` already use short ones such as `.in`, `.r`, `.top`, `.line`, `.say`, `.next`, `.post`, `.who`. Search before you
  invent one.
- **Testing without a graphics card is slow.** The speed control will step down to pictures in a few seconds, which is right. Set `window.ITH_KEEP_3D = true` before the page loads
  to look at the 3D.
- **Many test pages in one browser starve each other.** Wait for a state, not for a number of milliseconds.
- **Printing in Safari** ignores some `@page` rules. `print-paper.css` handles it; read its comments before changing it.
- **Study Hub chapter names** follow the books as they were when written. NCERT's new books may name some chapters
  differently.

---

## 13. Recipes

### Change words on a page
Edit the HTML. If the words are a question and answer, change the `FAQPage` data in the same file too; `heads.py` compares them.

### Change the header, menu, footer or head tags
Edit `tools/site/chrome.py`, then `python3 tools/site/stamp.py`. `--check` shows what would change without writing.

### Change CSS or JavaScript
Raise `V` at the top of `tools/site/chrome.py`, run `stamp.py`. If you changed anything inside a `prefers-reduced-motion` block, run `python3 tools/site/calm.py`.

### Add a page
1. Copy `judging-process.html`. Change the title, description, canonical address and `og:url` (no `.html`), the breadcrumb, and `data-scene` on `.dio`.
2. Add it to the right line in `tools/site/chrome.py` (that feeds the menu and the footer) and to `sitemap.html`.
3. `stamp.py`, `sitemap.py`, `heads.py`, then the page checks (§14).
4. Add it to `llms.txt` if an assistant should know about it.

### Reuse or adjust an island
On `<section class="dio …">`: `data-scene` picks it, `data-env` the time of day, `data-yaw`, `data-pitch` and `data-w` the camera, `data-cast="moss,pip"` or `none` who is there. The
second class (`golden`, `dusk`…) is the sky colour shown before the island is ready; keep it the same as `data-env`.

### Change or build an island
Needs Python with NumPy and Pillow, and gcc. The small islands are in `tools/world/dio.py`, the home ones in `isl_*.py`, buildings and trees in
`kit.py` and `props.py`.

```
bash tools/world/build.sh d_wish                                  # or hero, science, train, cast, walk, via3 …
node tools/check/run.js "node tools/site/stills.mjs d_wish"       # its still picture
```

A build repeats to within a rounding error, so a changed `.bin` you didn't expect means something is wrong. `blocks.bin` is
rewritten every time and must come out the same unless you changed `tex.py` or `pal.json`.

### Add questions
1. Find the key (§7) and check the chapter is in the syllabus.
2. Add to the matching file in `assets/official/data/`, or make a new one there that adds to it.
3. `node tools/site/study-map.mjs` (which class loads which file), then `node tools/site/check-papers.mjs`.
4. Open the chapter and look at it.

### Change a price or a promo code
`functions/api/create-order.js` **and** `talent-utsav.html` with `fair.js`, then `node tools/check-prices.mjs`.

### Change the shared picture
`assets/og-cover.jpg`, 1200 × 630. A page can have its own: put `assets/og/PAGE.jpg` (name in small letters) there and run `stamp.py`.

---

## 14. Testing

The checks drive a real browser with [Playwright](https://playwright.dev) (Node). Nothing else is needed.

```
node tools/check/run.js                     everything, seven to eight minutes on four cores
node tools/check/run.js heads               titles, FAQ data, shared parts, prices, exam papers (seconds)
node tools/check/run.js pages               every page: desktop, phone, reduced motion, no JavaScript
node tools/check/run.js forms               registration and payment, results, verify, records office, the ticket
node tools/check/run.js study               the Study Hub and the Practice Arena
node tools/check/run.js belgium             the site with the Embassy (BELGIUM.md, section 7)
node tools/check/run.js "node tools/check/pages.js 375x812 0/4"      or any command, with the site running beside it
```

| Check | What it promises |
|---|---|
| `pages.js` | No script errors, nothing wider than the screen, no broken links or anchors, one `<h1>`, labels on fields, alt text, 44 px targets on a phone, nothing left invisible after scrolling, no request to anybody outside |
| `home.js` | The home page without 3D (slow phones, no JavaScript): every stop has its picture and words, and pictures load one by one |
| `jumps.js` | Nothing moves under the reader's eyes while a page loads (with the fonts arriving late) or is scrolled. Google calls this CLS |
| `tickets.js` | The whole registration with the **real** payment functions and a stand-in for Razorpay, including a tampered price, a blocked window, a school order and the closing time |
| `results.js` | Results, verify (typed, camera, photo), certificate and records office, with an invented register |
| `study.js`, `arena.js` | Every way of studying, saved progress, printing, search, keyboard, no storage |
| `heads.py` | What search engines read |
| `unused.py` | Files no page uses |

The tests never contact Razorpay or FormSubmit, and they never read the real register: they swap it for one with made-up people. Keep it that way.

For accessibility there is an outside opinion, [axe-core](https://github.com/dequelabs/axe-core) (`npm i axe-core` in a
folder outside this repo, then run it in the page). Its one standing complaint is the header's contrast on `404.html` and
`admin.html`: it can't see the dark picture behind it.

The last line says `Everything passed`, or names the commands to look at.

They can't tell you whether something looks right. After a visual change, look at it: 1440, 1024 and 375 px wide, by scrolling as a person would.

---

## 15. Deployment

- **Cloudflare Pages** publishes `main` as it is. Every other branch gets its own preview address, shown on the commit in GitHub under "Cloudflare
  Pages". Previews run the two functions as well, so give the preview environment Razorpay's **test** keys.
- **One address.** Every page names `https://inspiretalenthub.in/` as canonical. `http://`, `www.` and the `pages.dev` address should
  redirect to it with a 301 that **keeps the path and the `?id=`**. That is a setting at Cloudflare (Bulk Redirects or a Redirect Rule), not in this repository.
- **Addresses have no `.html`.** The file is `about.html`, the page lives at `/about`, and Cloudflare sends `/about.html` there.
  Old links keep working because of that. New ones leave the ending off, in links, canonical addresses, `og:url` and the
  sitemap; with it every click takes a detour. `run.js serve` behaves the same way, and the checks complain.
- After a release: open home, `talent-utsav`, `student-portal` and `verifycertificate`, and submit `sitemap.xml` in Search Console if pages were added.

---

## 16. Open issues

| Issue | Note |
|---|---|
| **The register is one public file** | That is how checking works without a server, and `privacy.html` says so. A small function that answers one ID or name at a time would show less |
| **Terms and safety page disagree** | `terms.html` gives a broad licence to publish entries; `safety.html` promises that work isn't shown without consent. One should follow the other |
| **Automated marking** | The terms allow it; `judging-process.html` and the brochure say subject experts read the work. Decide and align |
| **Brochure PDF** | Still says registration closes on 5 January 2027 |
| **Monsoon Minds results** | Not in the register |
| **Leftover files** | About 170, 12 MB (§4), among them old photographs (`assets/temporary-photos/`), third-party textures (`assets/minecraft/`) and scripts with retired codes. No page needs them. Removing them is the owner's call |
| **General's video message** | Not recorded yet; the page says so |
| **Older season facts** | What `competition.html` says about seasons before 2026 came from the old site and hasn't been checked |
| **Study Hub depth** | Only Class 10 Science is close to the standard in §7 |

---

## 17. Features

### Competitions
| Feature | Where |
|---|---|
| All fifty competitions with filters by class, team size and carriage | `competition.html`, `board.js` |
| Registration for one student or a school, promo code, payment, printed ticket, calendar file | `talent-utsav.html`, `success.html` |
| Closing by itself at the deadline, on the page and in the function | `fair.js`, `create-order.js` |
| How entries are marked, with a real rubric | `judging-process.html` |

### Results and certificates
| Feature | Where |
|---|---|
| Search by name; two people with the same name are told apart by school | `student-portal.html` |
| Check an ID by typing it, with the camera, or from a photo | `verifycertificate.html` |
| Print or save the certificate on one A4 page | `certificate.html` |
| Turn a spreadsheet into the register | `admin.html` |

### Study Hub (`study-learn.html`)
The address says where you are, so links and the back button work: `#cbse/8/science/friction/test`. Up to ten ways to study a chapter; each
appears only when there is something in it.

| Tool | Needs |
|---|---|
| Notes | notes or formulas |
| Key words, Flashcards | key words |
| Formulas | formulas |
| Match | at least three written key words |
| Test, Exam paper | questions |
| True or false | notes |
| Blanks | at least four key words |
| Exam tips | notes or key words |

Also: search across chapters, bookmarks, highlights, a diary with streaks and weak topics, a daily goal, a list of questions answered wrongly, and "carry
on where you stopped". A test score of 85% or more marks a chapter as mastered.

### Practice Arena
Pick a climber, topics and a length; each right answer is a step up the stairs. With or without a clock.

---

## 18. Journeys

Use these as a checklist after a large change.

- **A student enters.** Home → `competition.html` or `talent-utsav.html` → tickets → details → review → pay → `success.html`. If home and
  the ticket page disagree about dates, trust is gone at the first step.
- **A student looks for a result.** `student-portal.html` → name → card → certificate → print. `meta.resultsPublished` and
  `meta.downloadsEnabled` in the register open these two doors.
- **A stranger checks a certificate.** Scans the code → `verifycertificate.html?id=…` → sees the name, competition and result, or that there is no such certificate.
- **A student studies.** `study.html` → class → subject → chapter → tool → score saved on the device.
- **A teacher brings a class.** `schools.html` → `talent-utsav.html`, "a school" → fifteen or more, 40% off.
- **A parent worries.** `parent-guide.html` → `safety.html`, `judging-process.html`, `refund.html`.
- **A search engine or assistant reads.** `robots.txt` → `sitemap.xml` → pages without JavaScript; `llms.txt`.

---

## 19. Forms

Everything except registration goes through **FormSubmit** to `info@inspiretalenthub.in`. `site.js` sends the form without leaving the page; without
JavaScript it is an ordinary form post. **The inbox is the only record**: there is no database of enquiries, so someone has to read it and keep it.

The hidden `_subject` field is the only thing that tells enquiries apart. Keep each one different. Every subject ends in "- Inspire Talent Hub".

| Page | Subject |
|---|---|
| `contact.html`, `Contact.html` | New Contact Form Submission |
| `schools.html` | School Partnership Enquiry |
| `teachers.html` | Educator Interest |
| `campus-ambassador.html` | Campus Ambassador Application |
| `careers.html` | Careers Interest |
| `partners.html` | Partnership Enquiry |
| `workshops.html` | Workshop Updates |
| `scholarships.html` | Scholarship Notifications |
| `events.html` | Event Announcements |
| `news.html` | News Subscription |
| `resources.html` | Resource Updates Subscription |
| `student-portal.html` | Result Lookup Request |
| `success-stories.html` | Student Story |
| `reviews.html` | My Inspire Experience |
| `join.html` | sticker signup request |

- FormSubmit has to be confirmed once for each address: the first form sends a confirmation email.
- To change the address, search the repository for `formsubmit.co`: it is in each form and once in `site.js`.
- Forms on `admin`, `certificate`, `faq`, `hall-of-fame`, `verifycertificate`, `study` and the search on `student-portal` work in the browser and send nothing.

---

## 20. Runbooks

### A new season
Search for the old season's name and dates first: `grep -rn "10 January 2027\|2027-01-1" *.html llms.txt functions assets/js/fair.js`

| When | What to change |
|---|---|
| Announced | `talent-utsav.html` or its successor; home (countdown, board, ticket, structured data); `events.html`, `competition.html`, `news.html`, `faq.html`, `schools.html`, `llms.txt`; the brochure |
| Open | `functions/api/create-order.js`: competitions, prices, `REG_CLOSES_DEFAULT`; the same in `fair.js`; `check-prices.mjs` |
| Closed | Happens by itself at the closing time. Then put the page in the past tense |
| Results | The runbook below; `student-portal.html`, `news.html`, `hall-of-fame.html` |
| Over | Past tense everywhere. Add photographs only if they exist and the people in them agreed |

**One page saying "open" while another says "closed" is the most common mistake in this repository's history.** Search again before you commit.

### Issuing certificates
1. Get the final list as a CSV: name, school, competition, year, result, rank.
2. Open `admin.html`, bring in the sheet, and fix every row it complains about.
3. Set the event's name and the issue date. Leave **"Keep everyone who's already on the register"** on.
4. Download `certificates.js`, replace `data/certificates.js` with it, commit.
5. Look up three people and one invented ID, which has to fail. Print one certificate from a phone.

### Adding to the Study Hub
The recipe in §13. New questions are written, not produced by changing the numbers in old ones.

### A security report
Reports come to `info@inspiretalenthub.in`. `security.html` says what we promise. Move `Expires:` in `.well-known/security.txt` forward before 11 August 2027.

### Somebody asks to be removed
Take the record out with the records office (open the current register, export a CSV, delete the row, bring it back in with "keep everyone" off), and tell them that the
certificate can no longer be checked online.

---

## 21. Why it is like this

| Decision | Why |
|---|---|
| No build step, no libraries | Anyone can open a file and change it, and the site can't stop building in three years |
| Our own 3D engine | It draws exactly these blocks, with their light baked in, in under 40 KB compressed. The general library on the old site was several times that before it drew anything |
| Light baked in advance | Soft light on a phone without a graphics card to speak of |
| Still pictures of every island | The site has to be good on a ₹8,000 phone, without JavaScript and for a search engine |
| Each page looks like its subject | The old site used one card layout everywhere, and people said it looked machine-made |
| No accounts in the Study Hub | No sign-up to put students off, and no children's data to protect |
| The register is a file | Checking works for anyone, without a service that can go down |
| The QR code holds an address | One that held the result could be forged with any QR generator |
| The function works out the price | The old one trusted the browser: a changed page could pay ₹1 |
| A hidden page for printing | Phones print the screen's layout, which ruined certificates |
| Fonts from our own server | One company fewer that sees who visits |
| The certificate keeps its old design | Certificates already issued have to look like the ones issued next |

---

## 22. Glossary

| Word | Meaning |
|---|---|
| **Arena** | One of the eight subject areas |
| **Season** | One full round: announce, open, compete, judge, results, certificates |
| **Island, scene** | A piece of the block world: `assets/world/*.bin` |
| **Stop** | One of the ten islands on the home page; also a section on the rail of an inside page (`data-stop`) |
| **The rail** | The table of contents at the edge of an inside page, with a small train |
| **Still** | A picture of an island for devices that can't draw it |
| **Bake** | Working out light and shadow once, on a computer, instead of on every phone |
| **Flat** | The version of a page with stills (`body.flat`) |
| **Content key** | `board\|class\|subject\|slug`, how the Study Hub finds a chapter |
| **Competency question** | One that asks a student to use an idea rather than repeat it |
| **Register** | `data/certificates.js`, the list every certificate is checked against |
| **Chrome** | The header, menu, footer and head tags that `stamp.py` looks after |

---

## Starting out

1. Read §1 to §3, then §11 and §12.
2. Run `node tools/check/run.js heads pages`, so you know it was fine before you touched it.
3. Find the page in §5, its script in §6, and the recipe in §13.
4. Change it, look at it on a wide and a narrow screen, run the checks again, commit.

If you are about to change the season, the certificates, the prices or anything that is printed, read the matching runbook first. Those are the
mistakes that reach people.
