"""python3 tools/site/desk_art.py   (needs Pillow)
Draws the small pixel pieces on the Study Hub's table: brown paper, the shadow of the cherry branch, a pencil, a rubber, a sharpener and petals.
Everything is drawn at 1x and enlarged in CSS with image-rendering: pixelated."""
import math, os, random
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/art/')
random.seed(7)

def save(im, name, n=32):
    im = im.quantize(n, method=Image.Quantize.FASTOCTREE) if im.mode == 'RGBA' else im.quantize(n)
    im.save(OUT + name, optimize=True); print(name, im.size, os.path.getsize(OUT + name), 'bytes')

# ------------------------------------------------ brown paper, 48 x 48, seamless
W = 48; k = Image.new('RGB', (W, W)); T = [(200, 157, 106), (194, 150, 99), (206, 164, 114), (187, 143, 93)]
for y in range(W):
    for x in range(W): k.putpixel((x, y), T[0] if random.random() < .55 else random.choice(T))
for _ in range(46):                       # fibres
    x, y, n, c = random.randrange(W), random.randrange(W), random.randrange(3, 9), random.choice([(214, 174, 126), (180, 136, 86), (176, 131, 82)])
    d = random.choice([(1, 0), (1, 0), (1, 1), (0, 1)])
    for i in range(n): k.putpixel(((x + d[0] * i) % W, (y + d[1] * (i // 2)) % W), c)
save(k, 'kraft.png', 12)

# ------------------------------------------------ the shadow a cherry branch throws on the table
W, H = 260, 150; b = Image.new('RGBA', (W, H), (0, 0, 0, 0)); INK = (58, 26, 48, 255)
def dot(x, y, r=0):
    for yy in range(int(y - r), int(y + r) + 1):
        for xx in range(int(x - r), int(x + r) + 1):
            if 0 <= xx < W and 0 <= yy < H and (xx - x) ** 2 + (yy - y) ** 2 <= r * r + .6: b.putpixel((xx, yy), INK)
FLOWER = ['.##.##.', '#######', '.#####.', '#######', '.##.##.', '..###..']
def flower(x, y, big=True):
    if big:
        for j, row in enumerate(FLOWER):
            for i, c in enumerate(row):
                if c == '#': dot(x + i - 3, y + j - 3)
    else: dot(x, y, 1)
def branch(x, y, a, n, w, depth=0):
    for i in range(n):
        x += math.cos(a); y += math.sin(a); a += random.uniform(-.14, .14); dot(x, y, max(0, w * (1 - i / n)))
        if depth < 3 and i > n * .18 and random.random() < .085: branch(x, y, a + random.choice((-1, 1)) * random.uniform(.5, 1.1), int((n - i) * random.uniform(.4, .8)), w * .55, depth + 1)
        if depth > 0 and random.random() < .1: flower(x + random.randint(-8, 8), y + random.randint(-8, 8), random.random() < .7)
    for _ in range(3 + depth): flower(x + random.randint(-12, 12), y + random.randint(-10, 10), random.random() < .7)
branch(-4, 16, .42, 150, 3); branch(W + 4, -4, 2.45, 120, 2.6); branch(W * .52, -6, 1.2, 62, 1.8)
b.quantize(2, method=Image.Quantize.FASTOCTREE).save(OUT + 'branch.png', optimize=True); print('branch.png', b.size, os.path.getsize(OUT + 'branch.png'), 'bytes')

# ------------------------------------------------ things on the table, one strip: pencil (upright), rubber, sharpener, two shavings
def art(rows, pal):
    im = Image.new('RGBA', (max(map(len, rows)), len(rows)), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in pal: im.putpixel((x, y), pal[c] + (255,))
    return im
P = {'k': (30, 24, 44), 'r': (196, 44, 74), 'R': (228, 84, 108), 'd': (138, 24, 54), 'b': (44, 38, 66), 'B': (76, 68, 104), 'w': (232, 196, 146), 'W': (246, 220, 178), 'e': (244, 160, 186), 'E': (255, 200, 214), 'g': (196, 204, 214), 'G': (148, 158, 174), 's': (214, 222, 232), 'v': (120, 130, 150)}
tip = ['....k....', '....k....', '...kkk...', '...wWw...', '..wwWww..', '..wwWww..', '.wwWWwww.', '.wwWWwww.', 'rwwWwwwbr']
body = ['rRRbBbrrd'] * 62; end = ['gsssgggGG', 'GgggGGGvv', 'gsssgggGG', 'eEEEeeeer', 'eEEEeeeer', 'eEEEeeeer', '.eEEeeee.']
pencil = art(tip + body + end, P)
rubber = art(['.wwwwwwwwwwwwww.'.replace('w', 'E')] + ['EEEEEEEEEEEEEEEe'] * 4 + ['bBBBBBBBBBBBBBBb'] * 2 + ['bbbbbbbbbbbbbbbb'] * 8 + ['kbbbbbbbbbbbbbbk'], P)
sharp = art(['MMMMMMMMMMMMMMMM', 'MNMNMNMNMNMNMNMO', '.LLLLLLLLLLLLLO.', '.LXXXXXXXXXXXYO.', '..LXXXXXXXXXYO..', '..LXXXYYXXXXYO..', '..LXXYMMYXXXYO..', '..LXXXYYXXXXYO..', '..LXXXXXXXXXYO..', '.LXXXXXXXXXXXYO.', '.LLLLLLLLLLLLLO.', 'MNMNMNMNMNMNMNMO', 'OOOOOOOOOOOOOOOO'], dict(P, M=(214, 219, 230), N=(150, 158, 176), O=(98, 106, 128), L=(182, 189, 204), X=(238, 243, 250), Y=(96, 104, 126)))
curl = art(['..rrrr..', '.wwwwwr.', 'ww..wwwr', 'w....wwr', '.....wwr', 'w...wwr.', '.wwwwr..'], P)
strip = Image.new('RGBA', (56, 78), (0, 0, 0, 0)); strip.paste(pencil, (0, 0)); strip.paste(rubber, (12, 0)); strip.paste(sharp, (12, 20)); strip.paste(curl, (12, 34)); strip.paste(curl.transpose(Image.Transpose.ROTATE_90), (24, 34))
save(strip, 'desk.png', 24)

# ------------------------------------------------ the ring a teacher draws round a mark, in red ink, not quite closed
R = Image.new('RGBA', (44, 26), (0, 0, 0, 0)); RED = (204, 34, 82, 255)
for i in range(0, 1180):
    a = math.radians(i * .335 - 118); g = i / 1180; rx, ry = 19.4 - 1.6 * g + math.sin(a * 2) * .7, 10.6 - 1.3 * g + math.cos(a * 3) * .5; x, y = 22 + math.cos(a) * rx + g * 1.4, 13 + math.sin(a) * ry
    for dx, dy in ((0, 0), (1, 0)) if .12 < g < .8 else ((0, 0),):
        if 0 <= int(x + dx) < 44 and 0 <= int(y + dy) < 26: R.putpixel((int(x + dx), int(y + dy)), RED)
save(R, 'ring.png', 4)

# ------------------------------------------------ the table top: long old planks. Repeats both ways, 192 x 128, shown at 4x
def wood():
    r = random.Random(11); W, H, PH = 192, 128, 32; I = Image.new('RGB', (W, H)); px = I.load(); base = [(150, 99, 68), (141, 91, 62), (156, 105, 72), (145, 95, 66)]
    mixc = lambda c, k: tuple(max(0, min(255, round(v * k))) for v in c)
    for p in range(4):
        b = base[p]
        for y in range(PH):
            for x in range(W): px[x, p * PH + y] = mixc(b, 1.0)
        for _ in range(46):  # the grain: long thin streaks that drift up or down a little
            y = r.randrange(3, PH - 2); x = r.randrange(W); n = r.randrange(18, 90); k = r.choice((.93, .95, .9, 1.05, 1.04, .96)); drift = 0
            for i in range(n):
                if r.random() < .03: drift += r.choice((-1, 1))
                yy = min(PH - 2, max(2, y + drift)); px[(x + i) % W, p * PH + yy] = mixc(b, k)
        for _ in range(2 if p % 2 else 1):  # knots
            kx, ky = r.randrange(W), r.randrange(9, PH - 9)
            for q, k in ((7, .95), (5, .88), (3, .8), (1.6, .68)):
                for dy in range(-8, 9):
                    for dx in range(-14, 15):
                        e = math.hypot(dx / 1.8, dy)
                        if q - 1.0 < e <= q: px[(kx + dx) % W, p * PH + ky + dy] = mixc(b, k)
        for x in range(W):  # the gap between two planks, with light on the edge below it
            px[x, p * PH] = mixc(b, .52); px[x, p * PH + 1] = mixc(b, 1.13 if (x * 7 + p) % 23 else 1.0); px[x, p * PH + PH - 1] = mixc(b, .84)
        jx = [30, 126, 78, 170][p]  # where one plank ends and the next begins, held down with nails
        for y in range(PH): px[jx, p * PH + y] = mixc(b, .55); px[jx + 1, p * PH + y] = mixc(b, 1.1)
        for nx in (jx - 6, jx + 7):
            for ny in (7, PH - 8):
                for dx, dy, k in ((0, 0, .45), (1, 0, .5), (0, 1, .5), (1, 1, .6), (0, -1, 1.12), (1, -1, 1.12)): px[(nx + dx) % W, p * PH + ny + dy] = mixc(b, k)
    return I
wood().save(OUT + 'wood.png', optimize=True); print('wood.png')

# ------------------------------------------------ a cup of chai on a saucer with two biscuits, seen from above. 64 x 48, shown at 4x
C = Image.new('RGBA', (66, 48), (0, 0, 0, 0))
def disc(I, cx, cy, r, c, light=None, dark=None):
    for y in range(I.height):
        for x in range(I.width):
            e = math.hypot(x + .5 - cx, y + .5 - cy)
            if e <= r:
                q = c
                if light and e > r - 1.6 and (x - cx) + (y - cy) < -r * .55: q = light
                if dark and e > r - 1.6 and (x - cx) + (y - cy) > r * .55: q = dark
                I.putpixel((x, y), q)
disc(C, 24, 24, 23, (247, 238, 226, 255), (255, 255, 255, 255), (214, 196, 180, 255))
for k in range(0, 360, 20): x, y = 24 + math.cos(math.radians(k)) * 20.6, 24 + math.sin(math.radians(k)) * 20.6; C.putpixel((int(x), int(y)), (42, 90, 170, 255))
disc(C, 24, 24, 18, (236, 224, 210, 255)); disc(C, 24.5, 25, 15, (201, 182, 165, 255)); disc(C, 24, 24, 14, (252, 246, 238, 255), (255, 255, 255, 255), (224, 208, 194, 255)); disc(C, 24, 24, 11.6, (150, 82, 44, 255), (112, 56, 28, 255), (178, 104, 58, 255)); disc(C, 24, 24.6, 9.6, (186, 112, 64, 255))
for x, y in ((19, 20), (20, 19), (21, 19), (27, 29), (28, 28), (22, 27), (29, 22)): C.putpixel((x, y), (222, 158, 104, 255))
for y in range(20, 28):  # the handle
    for x in range(37, 43):
        if x > 40 or y in (20, 21, 26, 27): C.putpixel((x, y), (252, 246, 238, 255) if y < 26 else (224, 208, 194, 255))
def biscuit(ox, oy):
    for y in range(12):
        for x in range(19):
            if (x in (0, 18)) and (y in (0, 11)): continue
            edge = x in (0, 18) or y in (0, 11); dot = (x - 3) % 4 == 0 and (y - 3) % 5 == 0 and 2 < x < 16
            C.putpixel((ox + x, oy + y), (176, 112, 44, 255) if edge and (y == 11 or x == 18) else (226, 168, 88, 255) if edge else (182, 120, 52, 255) if dot else (240, 190, 112, 255))
biscuit(43, 27); biscuit(46, 35)
save(C, 'chai.png', 28)
