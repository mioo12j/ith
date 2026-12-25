# Inspire Talent Hub

The website of [Inspire Talent Hub](https://inspiretalenthub.in): online competitions for school students in India, Classes 6 to 12,
and a free Study Hub.

Plain HTML, CSS and JavaScript. No build step and no libraries: what is in this repository is what the browser gets.

**See it on your computer**

```
node tools/check/run.js serve
```

Then open <http://localhost:8099>. Opening the files straight from a folder won't do: links
leave off `.html` and the 3D needs a server. Paying needs Cloudflare's functions.

**Change something**

| To change | Edit | Then run |
|---|---|---|
| Words on a page | the `.html` file | `python3 tools/check/heads.py` |
| Header, menu, footer, head tags | `tools/site/chrome.py` | `python3 tools/site/stamp.py` |
| CSS or JavaScript | `assets/css/`, `assets/js/` | raise `V` in `tools/site/chrome.py`, then `stamp.py` |
| Prices, promo codes, closing time | `functions/api/create-order.js`, `talent-utsav.html`, `assets/js/fair.js` | `node tools/check-prices.mjs` |
| Results and certificates | bring a sheet into `admin.html`, never edit by hand | look up three people |
| Questions | `assets/official/data/` | `node tools/site/study-map.mjs`, `node tools/site/check-papers.mjs` |

**Check it**

```
node tools/check/run.js
```

Pushing to `main` publishes the site. Every other branch gets a preview address from Cloudflare Pages.

**Read more:** [the handbook](docs/ENGINEERING_HANDBOOK.md) explains how everything works and why, and lists what's still open.
[The Study Hub up close](docs/PROJECT_OVERVIEW.md) is for anyone adding content.
