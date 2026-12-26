#!/usr/bin/env python3
"""Writes sitemap.xml from the pages themselves, so it can't disagree with them.

A page is listed when it doesn't say noindex. Its address is its own canonical link, its date is the last
commit that touched it (today, if it has changes that aren't committed yet).

    python3 tools/site/sitemap.py
"""
import datetime, pathlib, re, subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
FIRST = ['index.html', 'competition.html', 'talent-utsav.html', 'study.html', 'study-learn.html', 'schools.html',
         'verifycertificate.html', 'student-portal.html']


def git(*a):
    return subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


def main():
    changed = {l[3:] for l in git('status', '--porcelain').splitlines()}
    today = datetime.date.today().isoformat()
    rows, seen = [], set()
    belgium = [f for f in sorted((ROOT / 'belgium').glob('*.html')) if f.name[0] != '_']   # all noindex while it's a proposal, so they appear by themselves once it's open
    for f in sorted(ROOT.glob('*.html'), key=lambda f: (FIRST.index(f.name) if f.name in FIRST else 99, f.name.lower())) + belgium:
        s, name = f.read_text(encoding='utf-8'), str(f.relative_to(ROOT))
        robots = re.search(r'<meta name="robots" content="([^"]*)"', s)
        if robots and 'noindex' in robots.group(1):
            continue
        canon = re.search(r'<link rel="canonical" href="([^"]+)"', s)
        if not canon:
            raise SystemExit(f'{name}: no canonical link')
        if canon.group(1) in seen:
            continue
        seen.add(canon.group(1))
        date = today if name in changed else (git('log', '-1', '--format=%cs', '--', name) or today)
        rows.append(f'  <url><loc>{canon.group(1)}</loc><lastmod>{date}</lastmod></url>')
    (ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(rows) + '\n</urlset>\n', encoding='utf-8')
    print(len(rows), 'addresses')


if __name__ == '__main__':
    main()
