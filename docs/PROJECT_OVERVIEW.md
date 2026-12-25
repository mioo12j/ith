# The Study Hub up close

What you need to know to add content to the Study Hub or change how it works. The rest of the site is in
[ENGINEERING_HANDBOOK.md](ENGINEERING_HANDBOOK.md).

The Study Hub is `study-learn.html`: a notebook on a table under a cherry tree. It runs in the browser. There is no server and no
account, and everything it remembers stays on the device.

| File | What it does |
|---|---|
| `assets/js/study-core.js` | Syllabus, questions, exam papers, printing, saved progress. No page code |
| `assets/js/study-app.js` | What you see: the notebook, its pages, the diary |
| `assets/js/quiz.js` | Asks the questions, for the Study Hub and the Practice Arena |
| `assets/js/study-files.js` | Which data files each class needs. Written by `tools/site/study-map.mjs` |
| `assets/official/data/` | The content |
| `assets/print-paper.css` | The printed exam paper |

## The content

Each file sets or extends one `window` name.

| Name | Shape |
|---|---|
| `ITH_SYLLABUS` | `{ boards: […], grades: […], tree: { board: { class: [{ id, name, icon, chapters: […] }] } } }` |
| `ITH_STUDY_Q` | `{ key: [{ q, o: [4], a, e, d }] }` |
| `ITH_STUDY_CONTENT` | `{ key: { notes: […], formulas: [{ n, x }], cards: [{ f, b }] } }` |
| `ITH_QBANK` | `{ key: { mcq, ar, vsa, sa, ma, la, cs } }` |

The key is `board|class|subject|slug`, with `slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')`.
A key that doesn't match a chapter in the syllabus is never shown, and nothing complains.

**In the question bank**

- `mcq`: `{ q, o: [4], a, e, d, comp? }`. `a` is the position of the right answer, `d` is 1 to 3, `comp` marks a competency question.
- `ar`: `{ A, R, a }`. `a` is 0 (both true, R explains A), 1 (both true, R doesn't), 2 (A true, R false) or 3 (A false, R true).
- `vsa` 2 marks, `sa` 3, `ma` 4, `la` up to 5: `{ q, a, k: [words to look for], cm: a common mistake }`.
- `cs`: `{ p: passage, q: [{ q, a, m, k?, cm? }] }`. The marks of one passage add up to 5.

A chapter without written key words gets them from its questions. A chapter without a bank gets its paper from its notes, key words
and general prompts, which is weaker. Writing banks is the most useful thing anyone can add.

## The exam paper

`paper()` in `study-core.js`. Always 80 marks:

| Section | | Marks |
|---|---|---|
| A | Twenty objective questions, assertion-reason included | 20 × 1 |
| B | Very short answers | 3 × 2 |
| C | Short answers | 4 × 3 |
| D | Medium answers | 3 × 4 |
| E | Long answers. Takes up whatever A falls short by | the rest |
| F | Three case studies | 3 × 5 |

D, E and F are competency questions, which keeps at least half of every paper so. The answer key gives a model answer, the words to look for and the common
mistake. After any change: `node tools/site/check-papers.mjs`.

It is printed from a hidden page of its own (§8.6 in the handbook). **Never print the whole window.**

## What it remembers

Only through `window.ITHDash` and `window.ITHStudy`, never by reading the storage directly.

| Key | What |
|---|---|
| `ith_stats` | Every test, newest last, 600 at most: time, chapter, right answers, total, percentage, seconds, competency questions |
| `ith_attempts`, `ith_wrong` | Attempts for each chapter; questions answered wrongly |
| `ith_bookmarks`, `ith_marks` | Saved chapters; highlighted notes |
| `ith_goal`, `ith_last` | Questions a day; where you stopped |

The names are the ones the earlier Study Hub used, so nobody loses a streak. The diary works everything else out from `ith_stats`: streak,
accuracy, weak topics, time. A chapter counts as mastered at 85%.

## The bar for a question bank

1. Written by someone who teaches it. No question made by changing the numbers or names in another.
2. Every subtopic covered, with the misconceptions students really have.
3. `node data/coverage/_coverage_report.js` passes: how many of each type, difficulty, competency share, subtopics, near-duplicates.
4. The report is saved in `data/coverage/`.

*Chemical Reactions and Equations* (Class 10) is the model: 300 questions, `data/coverage/chemical-reactions-and-equations.txt`.
