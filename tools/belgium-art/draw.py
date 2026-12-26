"""Draws the pen drawings of the Belgian edition again, or a new one, and puts them on the old paper.

    python3 tools/belgium-art/draw.py things frites waffle    two things from the houses    -> belgium/art/cut/t-frites.webp, t-waffle.webp
    python3 tools/belgium-art/draw.py journey mill            the stage of the questions    -> q-mill.webp
    python3 tools/belgium-art/draw.py loom                    the wood of the loom          -> l-beam, l-post, l-bob, l-wheel
    python3 tools/belgium-art/draw.py rooms guild             the inside of a house         -> i-guild.webp
    python3 tools/belgium-art/draw.py rooms pave              the two pavements             -> p-cob, p-slab
    add  --to some/folder  to look at the result first

Needs Node with Playwright, and Python with numpy, scipy and Pillow. To add a thing, write one more function in things.js:
it says which shapes there are, their colour and from which side they are in shade; the pen does the outline and the hatching."""
import os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__)); ART = os.path.normpath(os.path.join(HERE, '..', '..', 'belgium', 'art')); CUT = os.path.join(ART, 'cut')
A = sys.argv[1:]; OUT = CUT
if '--to' in A: i = A.index('--to'); OUT = A[i + 1]; del A[i:i + 2]
if not A or A[0] not in ('things', 'journey', 'loom', 'rooms'): sys.exit(__doc__)
os.makedirs(OUT, exist_ok=True); SET, NAMES = A[0], A[1:]

# ---- the paper: the same rule as the shader in belgium/js/kit.js -------------------------------------------------------------
H = np.asarray(Image.open(os.path.join(ART, 'paper.webp')).convert('L')).astype(np.float32) / 255
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * t
hx = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)
INK = hx('1b1714')
COLOUR = 1.32   # how much livelier than an old print


def grain(h, w, scale=1.35, ox=0, oy=0):
    yy = (np.arange(h) * scale + oy) % 1024; xx = (np.arange(w) * scale + ox) % 1024
    g = nd.map_coordinates(H, np.meshgrid(yy, xx, indexing='ij'), order=1, mode='wrap')
    return g, np.roll(g, -1, 1) - g, np.roll(g, 1, 0) - g


def bake(im, paper='f4ead6', rim=.9, seed=0, fine=1):
    """ink stays ink; a colour lies on the paper as a thin wash, so the grain shows through; the scissors leave a lit edge"""
    a = np.asarray(im.convert('RGBA')).astype(np.float32) / 255; al = a[..., 3]; c = a[..., :3]; h, w = al.shape
    g, gx, gy = grain(h, w, 1.35 / fine, seed * 137, seed * 311); gx, gy = gx * fine, gy * fine; k = c.max(2); tn = c / np.maximum(k, .02)[..., None]
    tn = mix(1., tn, ss(.10, .34, k)[..., None]); tn = mix(tn, tn.mean(2, keepdims=True), .07); ink = np.clip((1 - k) * 1.13, 0, 1)
    n = nd.zoom(np.random.default_rng(seed + 5).random((h // 40 + 3, w // 40 + 3)), 40, order=3)[:h, :w]
    sat = 1 - tn.min(2); cool = ss(.02, .22, np.maximum(tn[..., 1], tn[..., 2]) - tn[..., 0])
    f = mix(mix(.63, .90, tn[..., 1]), .68 + .18 * ss(-.10, .25, tn[..., 2] - tn[..., 1]), cool) * (1 + (g - .5) * .45 + (n - .5) * .16)
    pg = tn * f[..., None]; pp = (hx(paper) ** 2) * (1 + (g - .5) * .30)[..., None]
    x = pp * mix(1., pg * pg, ss(.05, .30, sat)[..., None]); ink = ink * (1 - .30 * ss(.60, .82, g))
    x = mix(x, (INK ** 2) * (1 + (g - .5) * .6)[..., None], np.clip(ink, 0, 1)[..., None])
    if rim: r = max(1, round(w / 420)); x = x * (1 + rim * (.22 * (al - np.roll(al, (r, r), (0, 1))) - .38 * (al - np.roll(al, (-r, -r), (0, 1)))))[..., None]
    li = np.clip(1 + (gx * -.5 + gy * .72) * 1.2 / fine ** .5, .8, 1.2) * .985; x = np.sqrt(np.clip(x * li[..., None], 0, 1)); g_ = x @ np.array([.3, .59, .11], np.float32); x = np.clip(g_[..., None] + (x - g_[..., None]) * COLOUR, 0, 1) ** .94
    return Image.fromarray((np.dstack([x, al]) * 255 + .5).astype(np.uint8), 'RGBA')


def trim(im, pad=2):
    b = im.getchannel('A').point(lambda v: 255 * (v > 12)).getbbox(); return im.crop((max(0, b[0] - pad), max(0, b[1] - pad), min(im.width, b[2] + pad), min(im.height, b[3] + pad)))


def fit(im, most): k = min(1, most / max(im.size)); return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
TWICE = {'t-airmail', 't-bubbles', 't-letterbox', 't-poets', 'q-boat', 'q-boatb'}   # they carry words, so they are twice as large and called …-2x
def save(n, im, q): n += '-2x' * (n in TWICE); f = os.path.join(OUT, n + '.webp'); im.save(f, quality=q, method=6, alpha_quality=90); print(n, im.size, os.path.getsize(f) // 1024, 'KB')


def seamless(im, seed=4, rim=0., fade=60):
    """a strip that repeats: the grain has to meet itself at the ends"""
    w, h = im.size; big = Image.new('RGBA', (w * 2, h)); big.paste(im, (0, 0)); big.paste(im, (w, 0)); o = np.asarray(bake(big, seed=seed, rim=rim)).astype(float)
    a = o[:, w // 2:w // 2 + w].copy(); t = np.linspace(0, 1, fade)[None, :, None]; a[:, :fade] = o[:, w // 2 + w:w // 2 + w + fade] * (1 - t) + a[:, :fade] * t; return a


# ---- one rule for each set ---------------------------------------------------------------------------------------------------
BIG = {'plain': 1920, 'front': 1920, 'bundle': 840, 'stick': 780, 'stickl': 470, 'stickr': 470, 'jar': 980, 'jarb': 980, 'pleaf': 620, 'airmail': 840, 'bubbles': 840, 'letterbox': 840, 'poets': 840}
STAGE = {'land1': 1680, 'land2': 1680, 'boat': 1500, 'boatb': 1500, 'mill': 440, 'sails': 440, 'poplar': 480, 'palm': 640, 'cafe': 440, 'moon': 330}


def things(n, im):
    if n == 'shade': a = 255 - np.asarray(im.convert('L')); return save('t-shade', Image.fromarray(np.dstack([np.full(a.shape, v, np.uint8) for v in (27, 23, 20)] + [(a * .8).astype(np.uint8)]), 'RGBA'), 70)
    wide = n in ('plain', 'front'); save('t-' + n, bake(fit(im if wide else trim(im), BIG.get(n, 420)), seed=len(n), fine=2 if BIG.get(n) == 840 and n != 'bundle' else 1), 62 if wide else 80)


def journey(n, im):
    if n == 'wave': a = np.roll(seamless(im.crop((14, 0, 1214, 184)), rim=.9), 600, 1); return save('q-wave', Image.fromarray(a.astype(np.uint8), 'RGBA'), 66)
    save('q-' + n, bake(fit(im if n in ('boat', 'boatb') else trim(im), STAGE.get(n, 480)), seed=len(n), fine=1.6 if n.startswith('boat') else 1), 68 if n.startswith('land') else 80)


def loom(n, im):
    b = im.getchannel('A').getbbox()
    if n == 'beam': save('l-beam', bake(im.crop((b[0] + 7, b[1], b[2] - 20, b[3])), rim=0, seed=4), 76)
    if n == 'post': save('l-post', bake(im.crop((b[0], b[1] + 6, b[2], b[3] - 20)), rim=0, seed=7), 76)
    if n == 'bobbin': o = trim(im); save('l-bob', bake(o.resize((round(o.width * .8), round(o.height * .8)), Image.LANCZOS), seed=2), 86)
    if n == 'wheel': o = trim(im); save('l-wheel', bake(o.resize((260, round(260 * o.height / o.width)), Image.LANCZOS), rim=0, seed=9), 84)


def rooms(n, im):
    if n.startswith('p-'): return save(n, Image.fromarray(seamless(im).astype(np.uint8), 'RGBA').convert('RGB'), 60)
    # cut out along the outline of the front, with a thin line where the walls are
    front = Image.open(os.path.join(CUT, f'h-{n}.webp')).convert('RGBA'); k = 1.45; w, h = round(front.width * k), round(front.height * k); al = np.asarray(front.getchannel('A').resize((w, h), Image.LANCZOS)).astype(np.float32) / 255
    solid = nd.gaussian_filter(al, .8); inside = nd.distance_transform_edt(al > .5); r = 7.5 * k; ins = np.clip((inside - r) / 1.6, 0, 1); x = np.asarray(im.convert('RGB').resize((w, h), Image.LANCZOS)).astype(np.float32)
    x = 255 + (x - 255) * ins[..., None]; edge = np.clip(1 - np.abs(inside - r - 1.2) / 1.9, 0, 1)[..., None]; x = x * (1 - edge) + np.array([27, 23, 20]) * edge
    save('i-' + n, bake(Image.fromarray(np.dstack([x, solid * 255]).clip(0, 255).astype(np.uint8), 'RGBA'), seed=len(n)), 74)


with tempfile.TemporaryDirectory() as T:
    r = subprocess.run(['node', os.path.join(HERE, 'pen.mjs'), SET, T, *NAMES], capture_output=True, text=True); print(r.stdout.strip() or r.stderr.strip()[-600:])
    for f in sorted(os.listdir(T)): globals()[SET](f[:-4], Image.open(os.path.join(T, f)).convert('RGBA'))
