#!/usr/bin/env python3
"""python3 tools/check/belgium_files.py : the Belgian pages without a browser. Links, anchors, ids, pictures (there, with alt and size), and files nobody uses."""
import os, re, sys, glob, html
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); B = os.path.join(R, 'belgium'); bad = []
read = lambda f: open(f, encoding='utf-8').read()
pages = {os.path.basename(f)[:-5]: read(f) for f in glob.glob(B + '/*.html') if not os.path.basename(f).startswith('_')}
ids = {n: re.findall(r'\sid="([^"]+)"', s) for n, s in pages.items()}
comps = re.findall(r"id: '([\w-]+)', no:", read(B + '/js/programme.js')); made = {'competitions': set(comps) | {'/vase'}}   # what the scripts understand after the #
for n, s in pages.items():
    twice = {i for i in ids[n] if ids[n].count(i) > 1}
    if twice: bad.append(f'{n}: id used twice: {sorted(twice)}')
    for u in {html.unescape(u) for u in re.findall(r'<a\b[^>]*\shref="([^"]*)"', s)}:
        if re.match(r'https?:|mailto:|tel:', u): continue
        path, _, frag = u.partition('#'); path = path.split('?')[0]
        if path.startswith('/'):
            f = os.path.join(R, path.strip('/')) if path != '/' else os.path.join(R, 'index'); p = None
            if not any(os.path.exists(f + x) for x in ('.html', '/index.html')): bad.append(f'{n}: {u} leads nowhere'); continue
            if frag: t = read(f + '.html') if os.path.exists(f + '.html') else read(f + '/index.html'); bad += [] if f'id="{frag}"' in t else [f'{n}: no #{frag} in {path}']
            continue
        p = n if not path else 'index' if path in ('./', '.') else path
        if p not in pages: bad.append(f'{n}: {u} leads nowhere'); continue
        if frag and frag not in ids[p] and frag not in made.get(p, ()): bad.append(f'{n}: no #{frag} in {p}')
    for t in re.findall(r'<img\b[^>]*>', s):
        src = re.search(r'\ssrc="([^"]+)"', t)
        if ' alt="' not in t: bad.append(f'{n}: picture without alt: {t[:90]}')
        if not re.search(r'\swidth="\d+"[^>]*\sheight="\d+"', t) and 'width:' not in t: bad.append(f'{n}: picture without size: {t[:90]}')
        if src and not re.match(r'https?:|data:', src[1]) and not os.path.exists(os.path.join(R, src[1].lstrip('/')) if src[1][0] == '/' else os.path.join(B, src[1])): bad.append(f'{n}: missing picture {src[1]}')
    for u in re.findall(r'<(?:script|link)\b[^>]*\s(?:src|href)="([^"]+)"', s):
        if not re.match(r'https?:', u) and '.' in os.path.basename(u) and not os.path.exists(os.path.join(R, u.split('?')[0].lstrip('/')) if u[0] == '/' else os.path.join(B, u.split('?')[0])): bad.append(f'{n}: missing file {u}')
# files that nothing mentions (by their name without the ending: scripts put paths together)
text = '\n'.join(list(pages.values()) + [read(f) for f in glob.glob(B + '/js/**/*.js', recursive=True) + glob.glob(B + '/css/*.css')]); idle = []
for f in glob.glob(B + '/**/*', recursive=True):
    r = os.path.relpath(f, B); stem = os.path.splitext(os.path.basename(f))[0]
    if re.fullmatch(r'art/cloth/[cm]\d+\.webp', r): continue   # the ten bands of the tapestry, wide and narrow: tell.js counts them
    if os.path.isfile(f) and not f.endswith('.html') and not re.search(r'(?<![\w-])' + re.escape(stem) + r'(?![\w-])', text): idle.append(r)
if idle: print('Nothing mentions:', ', '.join(sorted(idle)))
print('\n'.join(bad) if bad else f'ok   {len(pages)} Belgian pages: links, anchors, ids and pictures')
sys.exit(1 if bad else 0)
