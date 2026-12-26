"""Which files does no page use any more?

    python3 tools/check/unused.py            a summary by folder
    python3 tools/check/unused.py --list     every file

Starts from the pages and follows what they load, then what those scripts and styles load, and so on. Scripts, styles
and data must be asked for by path. A picture or a font counts as used if anything mentions its name, even without the
folder or the ending ("orin-read" is enough for assets/art/orin-read.webp), or if a script builds names in its folder.
It only reports: deleting is a decision for a person, since an old address can still be linked from somewhere else."""
import collections, os, posixpath as P, re, subprocess, sys

R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
files = {f for f in subprocess.run(['git', 'ls-files'], cwd=R, capture_output=True, text=True).stdout.split('\n') if f and os.path.exists(os.path.join(R, f))}
CODE, TEXT = ('.js', '.mjs', '.css', '.html', '.json'), ('.html', '.css', '.js', '.mjs', '.json', '.webmanifest', '.svg', '.txt', '.xml')
# not loaded by a page and not meant to be: tools, documents, server files, licences, pictures other sites ask for
KEEP = re.compile(r'^(tools/|docs/|functions/|\.|_|README|robots\.txt|sitemap\.xml|llms\.txt|data/coverage/|assets/og-cover\.jpg|assets/og/|.*OFL.*\.txt$)')
aside = {f for f in files if KEEP.match(f)}
live = {f for f in files if re.fullmatch(r'(belgium/)?[^/]+\.html|manifest\.webmanifest', f)}
rest, todo = files - aside - live, sorted(live) + ['_headers']
words, folders, bare = set(), set(), set()

def use(f):
    if f in rest: rest.discard(f); live.add(f); todo.append(f)

while todo:
    while todo:
        f = todo.pop()
        if not f.endswith(TEXT) and f != '_headers': continue
        s = open(os.path.join(R, f), encoding='utf-8', errors='ignore').read()
        words |= set(re.findall(r'\w[\w.\-]*', s))
        for q in re.findall(r'["\'`(=]\s*([^"\'`()\s<>=]+?)(?:[?#][^"\'`()\s]*)?\s*["\'`)]', s):
            if q.endswith('/') and f.endswith('.js'): folders.add(q.lstrip('/'))
            if '/' not in q: bare.add(q)
            use(q.lstrip('/')); use(P.normpath(P.join(P.dirname(f), q)))
        if f.endswith('.js'):   # `./worlds/${name}.js`: the folder is in the script, the names are somewhere in the pages
            for q in re.findall(r'([\w./\-]*/)[\w\-]*\$\{', s): folders |= {P.normpath(P.join(d, q)) + '/' for d in (P.dirname(f), P.dirname(P.dirname(f)))}
    for g in sorted(rest):
        b = P.basename(g); d = P.dirname(g) + '/'
        if g.endswith(CODE): hit = (b in bare or b.rsplit('.', 1)[0] in words) and d in folders
        else: hit = b in words or b.rsplit('.', 1)[0] in words or d in folders
        if hit: use(g)

size = lambda L: sum(os.path.getsize(os.path.join(R, f)) for f in L) / 1024
groups = collections.defaultdict(list)
for f in sorted(rest): groups[P.dirname(f) or '(top folder)'].append(f)
for d, L in sorted(groups.items()):
    print('%4d files %7.0f KB  %s' % (len(L), size(L), d))
    if '--list' in sys.argv: print('\n'.join('                      ' + P.basename(f) for f in L))
print('%d of %d files are not used by any page (%.1f MB)' % (len(rest), len(files), size(rest) / 1024))
