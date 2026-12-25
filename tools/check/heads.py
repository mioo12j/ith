"""What search engines and link previews read, checked without opening a browser.

    python3 tools/check/heads.py

Titles (62 characters at most) and descriptions (160) are there and not shared by two pages, canonical and social
tags agree, structured data can be read, every question and answer in it is really on the page, and the sitemap
lists exactly the pages that want to be found."""
import collections, glob, html, json, os, re, sys

R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
bad, titles, descs, canons, asked = [], collections.defaultdict(list), collections.defaultdict(list), set(), 0
plain = lambda t: re.sub(r'[^a-z0-9₹%]+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t)).lower().replace('’', "'")).strip()

for path in sorted(glob.glob(os.path.join(R, '*.html'))):
    name = os.path.basename(path); s = open(path, encoding='utf-8').read(); head = s.split('</head>')[0]
    def get(rx):
        m = re.search(rx, head, re.S); return html.unescape(m.group(1)) if m else ''
    title, desc, canon = get(r'<title>(.*?)</title>'), get(r'<meta name="description" content="([^"]*)"'), get(r'<link rel="canonical" href="([^"]*)"')
    if not title or len(title) > 62: bad.append((name, 'title', len(title), title))
    if 'noindex' not in get(r'<meta name="robots" content="([^"]*)"'):
        titles[title].append(name); descs[desc].append(name); canons.add(canon)
        if not desc or len(desc) > 160: bad.append((name, 'description', len(desc), desc))
        for k in ('og:title', 'og:description', 'og:image', 'og:url'):
            if not get(r'<meta property="%s" content="([^"]*)"' % k): bad.append((name, 'no', k))
        if get(r'<meta property="og:url" content="([^"]*)"') != canon: bad.append((name, 'og:url is not the canonical address'))
    if canon.endswith('.html'): bad.append((name, 'canonical: this address is a redirect, leave .html off'))
    if name == '404.html' and '<base href="/">' not in head: bad.append((name, 'needs <base href="/">, because it also answers for /a/b/c'))
    text = plain(re.sub(r'<(script|style)\b.*?</\1>', ' ', s.split('<body', 1)[-1], flags=re.S))
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        try: x = json.loads(block)
        except ValueError as e: bad.append((name, 'structured data cannot be read:', e)); continue
        for y in x.get('@graph', [x]):
            if y.get('@type') != 'FAQPage': continue
            for q in y['mainEntity']:
                asked += 1
                for t in (q['name'], q['acceptedAnswer']['text']):
                    if plain(t) not in text: bad.append((name, 'in the FAQ data but not on the page:', t[:120]))

for d, what in ((titles, 'title'), (descs, 'description')):
    for k, L in d.items():
        if len(L) > 1 and {x.lower() for x in L} != {'contact.html'}: bad.append((', '.join(L), 'share a', what))
listed = set(re.findall(r'<loc>(.*?)</loc>', open(os.path.join(R, 'sitemap.xml'), encoding='utf-8').read()))
for u in canons - listed: bad.append(('sitemap.xml', 'does not list', u))
for u in listed - canons: bad.append(('sitemap.xml', 'lists a page that is not there or not indexed:', u))
for b in bad: print(*b)
print('%d pages to be found, %d questions in the FAQ data, %d problems' % (len(canons), asked, len(bad)))
sys.exit(1 if bad else 0)
