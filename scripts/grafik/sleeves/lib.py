# -*- coding: utf-8 -*-
"""Baukasten der Sleeves (data/shop/sleeves/*.png, 750×1050): ein gemeinsamer Stil für alle.

Stilregeln (gelten für jede Sleeve):
  • Raster 125×175 Zellen zu 6 px. Nichts ist feiner als eine Zelle: Hintergrund, Partikel, Licht und Rahmen liegen genau darauf.
    Figuren dürfen größer sein (k = 2 … 8, 1 k = 3 px); je wichtiger, desto größer.
  • Übergänge nur über dieselbe 4×4-Bayer-Rasterung in festen Stufen, nie weich.
  • Jede Szene hat EINE Lichtquelle: Hintergrund, Lichtkante der Figuren (`rim`) und Bodenschatten richten sich danach.
  • Figuren sind Original-Sprites des Spielgestalters (Helden-/Kreaturen-Sheets, freigestellte XCF-Objekte in quellen/); gezeichnet
    werden hier nur Hintergründe, Partikel, Licht und Rahmen.
  • Am Ende rastet alles auf data/palette.json ein (Lab-Abstand); eine Rahmenfamilie, die nur Material, Band und Eckzeichen wechselt.

Koordinaten in Zellen. Szenen stehen in szenen_*.py, gebaut wird mit bauen.py.
"""
import colorsys, glob, json, math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HIER, '..', '..', '..'))
QUELLEN = os.path.join(HIER, 'quellen')
XCF = os.environ.get('SLEEVE_XCF', '')          # Ordner mit zerlegten XCF-Ebenen (nur nötig, wenn ein Ausschnitt noch nicht in quellen/ liegt)
W, H = 125, 175
YY, XX = np.mgrid[0:H, 0:W].astype(float)
YC, XC = YY + .5, XX + .5
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
BAY = np.tile(B4, (H // 4 + 1, W // 4 + 1))[:H, :W]


def rgb(c):
    if isinstance(c, str):
        c = c.lstrip('#')
        return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float)
    return np.array(c, float)


# ------------------------------------------------------------------ Palette
def _lab(a):
    a = np.asarray(a, float) / 255
    a = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    x = (a @ [0.4124, 0.3576, 0.1805]) / 0.95047; y = a @ [0.2126, 0.7152, 0.0722]; z = (a @ [0.0193, 0.1192, 0.9505]) / 1.08883
    f = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    x, y, z = f(x), f(y), f(z)
    return np.stack([116 * y - 16, 500 * (x - y), 200 * (y - z)], -1)


PAL = np.array([rgb(f['hex']) for f in json.load(open(os.path.join(REPO, 'data', 'palette.json'), encoding='utf-8'))['farben']])
PLAB = _lab(PAL)


def einrasten(a):
    q = np.clip(np.rint(a), 0, 255).astype(np.int64)
    k = q[..., 0] << 16 | q[..., 1] << 8 | q[..., 2]
    u, inv = np.unique(k, return_inverse=True)
    lab = _lab(np.stack([u >> 16, u >> 8 & 255, u & 255], -1))
    idx = np.concatenate([((lab[i:i + 4000, None] - PLAB[None]) ** 2).sum(-1).argmin(1) for i in range(0, len(u), 4000)])
    return PAL[idx][inv.reshape(k.shape)].astype(np.uint8)


# ------------------------------------------------------------------ Rauschen
def rausch(seed, sx, sy, okt=3, w=W, h=H):
    """Wertrauschen 0…1; sx/sy = Zellengröße der gröbsten Oktave."""
    r = np.random.default_rng(seed); out = np.zeros((h, w)); g = 0
    for o in range(okt):
        gx, gy = max(1.0, sx / 2 ** o), max(1.0, sy / 2 ** o); a = .5 ** o; g += a
        n = r.random((int(h / gy) + 3, int(w / gx) + 3))
        x = np.arange(w) / gx; y = np.arange(h) / gy; xi = x.astype(int); yi = y.astype(int)
        fx = x - xi; fy = (y - yi)[:, None]; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
        t = n[yi][:, xi] * (1 - fx) + n[yi][:, xi + 1] * fx; b = n[yi + 1][:, xi] * (1 - fx) + n[yi + 1][:, xi + 1] * fx
        out += a * (t * (1 - fy) + b * fy)
    return out / g


def linie(seed, welle, okt=4):
    return rausch(seed, welle, 1, okt, W, 1)[0]


# ------------------------------------------------------------------ Sprites
_C = {}


def _sheet(ordner, name):
    fs = sorted(glob.glob(os.path.join(REPO, 'data', ordner, name + '*.json')), key=len)
    if not fs: raise KeyError(ordner + '/' + name)
    j = json.load(open(fs[0], encoding='utf-8'))
    return Image.open(os.path.join(REPO, 'data', ordner, j['sheet'])).convert('RGBA'), j


def spr(key):
    """Sprite als RGBA-Array. h:<held>[#frame], c:<kreatur>[#frame], s:<skript-src>, p:<runde>/<name> (freigestellte XCF-Objekte),
    q:<datei> (fertig freigestellt in quellen/), x:<Xcf><Ebene>@x0,y0,x1,y1 (Ausschnitt einer XCF-Ebene); Zusätze: '!' am Ende = nur das größte zusammenhängende Stück."""
    if key in _C: return _C[key]
    k = key; haupt = k.endswith('!'); k = k.rstrip('!')
    art, n = k.split(':', 1)
    if art in 'hc':
        n, _, fr = n.partition('#'); fr = int(fr or 0)
        im, j = _sheet('hero-animations' if art == 'h' else 'creature-animations', n)
        fw = j['frameWidth']; im = im.crop((fr * fw, 0, fr * fw + fw, j['frameHeight']))
    elif art == 's':
        im = Image.open(glob.glob(os.path.join(REPO, 'scripts', '*-animations', 'src', n + '.png'))[0]).convert('RGBA')
    elif art == 'p':
        r, m = n.split('/')
        fs = sorted(glob.glob(os.path.join(REPO, 'data', 'sleeve-proposals', 'runde' + r, 'generator', 'sprites' + r, m + '*.png')), key=lambda f: (len(f), f))
        im = Image.open(fs[0]).convert('RGBA')
    elif art == 'x':
        f = os.path.join(QUELLEN, n.replace('@', '_').replace(',', '-') + '.png')
        if not os.path.exists(f):
            nm, _, bx = n.partition('@'); m = nm.rstrip('0123456789'); i = int(nm[len(m):])
            im = Image.open(os.path.join(XCF, m, f'{i:04d}.png')).convert('RGBA')
            if bx: im = im.crop(tuple(int(v) for v in bx.split(',')))
            im.save(f, optimize=True)
        im = Image.open(f).convert('RGBA')
    elif art == 'q': im = Image.open(os.path.join(QUELLEN, n + '.png')).convert('RGBA')
    a = np.array(im)
    if art != 'x':
        ys, xs = np.where(a[..., 3] > 0); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    if haupt:
        lab = teile(a[..., 3] > 0); g = max(range(1, lab.max() + 1), key=lambda i: (lab == i).sum())
        a = a.copy(); a[lab != g] = 0
        ys, xs = np.where(a[..., 3] > 0); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    _C[key] = a
    return a


def solide(key, hell=0, schwelle=40):
    """Durchscheinendes Sprite (Geister) deckend machen."""
    a = spr(key).copy(); m = a[..., 3] > schwelle; a[..., 3] = m * 255
    a[..., :3] = np.clip(a[..., :3] * (1 + hell), 0, 255); return a


def satt(key, f):
    """Sprite in kräftigeren Farben (blasse, halb durchscheinende Quellen würden sonst auf Grau einrasten)."""
    a = spr(key).copy(); c = a[..., :3].astype(float); g = (c @ [.3, .59, .11])[..., None]; a[..., :3] = np.clip(g + (c - g) * f, 0, 255); return a


def teile(m):
    lab = np.zeros(m.shape, int); n = 0; h, w = m.shape
    for y0, x0 in zip(*np.where(m)):
        if lab[y0, x0]: continue
        n += 1; st = [(y0, x0)]; lab[y0, x0] = n
        while st:
            y, x = st.pop()
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    v, u = y + dy, x + dx
                    if 0 <= v < h and 0 <= u < w and m[v, u] and not lab[v, u]: lab[v, u] = n; st.append((v, u))
    return lab


def ausschnitt(a, x0, y0, x1, y1): return a[y0:y1, x0:x1]


# ------------------------------------------------------------------ Szene
class Szene:
    def __init__(s, seed=1, grund='#12101f', licht=(-1, -1), rim=None, ton=None):
        """licht = Richtung ZUR Lichtquelle; rim = Farbe der Lichtkante; ton = (Umgebungsfarbe, Stärke) für alle Figuren."""
        s.seed = seed; s.r = random.Random(seed); s.licht = licht; s.rim = rim; s.ton = ton; s.ueber = []
        s.c = np.zeros((2 * H, 2 * W, 3)); s.c[:] = rgb(grund)

    # ---- Grundoperationen
    def sub(s): s.seed += 1; return s.seed * 7919 % 100003

    def leg(s, farbe, t, n=4, modus='mix'):
        """Farbe mit Deckung t (0…1, Feld 175×125) in n gerasterten Stufen auflegen. modus: mix, add, mul."""
        t = np.clip(np.broadcast_to(t, (H, W)), 0, 1); q = np.floor(t * n + BAY * .999) / n
        q = np.where(t <= 0, 0, np.minimum(q, 1)); q = q.repeat(2, 0).repeat(2, 1)[..., None]
        f = rgb(farbe) if isinstance(farbe, (str, tuple, list)) else farbe
        if getattr(f, 'ndim', 1) == 3 and f.shape[0] == H: f = f.repeat(2, 0).repeat(2, 1)
        if modus == 'mix': s.c = s.c * (1 - q) + f * q
        elif modus == 'add': s.c = np.minimum(255, s.c + f * q)
        else: s.c = s.c * (1 - q + q * f / 255)
        return s

    def ramp(s, farben, t, maske=None):
        """Feld t (0…1) auf eine Farbrampe rastern (harte Palettenstufen mit Bayer-Übergang)."""
        c = np.array([rgb(f) for f in farben]); v = np.clip(np.broadcast_to(t, (H, W)), 0, 1) * (len(c) - 1)
        # Übergang nur im mittleren Teil jeder Stufe rastern – ruhige Flächen, klare Bänder
        f = v - np.floor(v); f = np.clip((f - .2) / .6, 0, 1)
        i = np.minimum(np.floor(v) + (f > BAY), len(c) - 1).astype(int); a = c[i]
        if maske is None: s.c = a.repeat(2, 0).repeat(2, 1)
        else:
            m = maske.repeat(2, 0).repeat(2, 1); s.c[m] = a.repeat(2, 0).repeat(2, 1)[m]
        return s

    def zelle(s, x, y, f, a=1.0):
        x, y = int(x), int(y)
        if 0 <= x < W and 0 <= y < H:
            z = s.c[2 * y:2 * y + 2, 2 * x:2 * x + 2]; z[:] = z * (1 - a) + rgb(f) * a

    # ---- Himmel und Licht
    def himmel(s, farben, bis=H, p=1.0): return s.ramp(farben, (np.clip(YC / bis, 0, 1)) ** p, YC < bis + 1)

    def glanz(s, cx, cy, r, farbe, st=.8, p=1.4, modus='mix', ry=None, n=5):
        d = np.hypot(XC - cx, (YC - cy) * (r / (ry or r))) / r
        return s.leg(farbe, st * np.clip(1 - d, 0, 1) ** p, n, modus)

    def scheibe(s, cx, cy, r, farben, halo=None, krater=0, st=.55):
        """Mond/Sonne: Kugel mit gerasterter Schattierung; farben dunkel→hell."""
        if halo: s.glanz(cx, cy, r * 2.4, halo, st, 1.6)
        d = np.hypot(XC - cx, YC - cy); m = d < r
        lx, ly = s.licht_ein(); t = 1 - np.clip((d / r) ** 3 * .55 - ((XC - cx) * lx + (YC - cy) * ly) / r * .32 + .12, 0, 1)
        rr = random.Random(s.sub())
        for _ in range(krater):
            a = rr.random() * 6.28; q = rr.random() ** .6 * r * .75; kr = r * rr.uniform(.08, .24)
            kd = np.hypot(XC - cx - math.cos(a) * q, YC - cy - math.sin(a) * q); t = np.where(kd < kr, t - .3, t)
        return s.ramp(farben, t, m)

    def licht_ein(s): l = math.hypot(*s.licht) or 1; return s.licht[0] / l, s.licht[1] / l

    def sichel(s, cx, cy, r, farben, halo=None, dx=.45, dy=-.2):
        if halo: s.glanz(cx, cy, r * 2.4, halo, .5, 1.6)
        m = (np.hypot(XC - cx, YC - cy) < r) & (np.hypot(XC - cx - dx * r, YC - cy - dy * r) > r * .92)
        return s.ramp(farben, np.clip(.5 - (XC - cx) / r * .5, 0, 1), m)

    def strahlen(s, cx, cy, n, farbe, st=.35, r1=170, breite=.5, phase=0., r0=0, p=1.0):
        a = np.arctan2(YC - cy, XC - cx) + phase; d = np.hypot(XC - cx, YC - cy)
        m = ((a / (2 * math.pi) * n) % 1) < breite
        return s.leg(farbe, np.where(m & (d > r0), st * np.clip(1 - d / r1, 0, 1) ** p, 0))

    def kegel(s, x, y, x2, y2, b0, b1, farbe, st=.4, modus='mix', p=.6):
        """Lichtkegel von (x,y) nach (x2,y2), Breite b0→b1."""
        L = math.hypot(x2 - x, y2 - y); ux, uy = (x2 - x) / L, (y2 - y) / L
        l = ((XC - x) * ux + (YC - y) * uy) / L; q = np.abs(-(XC - x) * uy + (YC - y) * ux); b = b0 + (b1 - b0) * l
        return s.leg(farbe, np.where((l > 0) & (l < 1) & (q < b), st * np.clip(1 - l, 0, 1) ** p, 0), 4, modus)

    def sterne(s, n=70, bis=H, farben=('#7e7d9b', '#b4cff8', '#ffffff'), gross=5, von=0):
        r = random.Random(s.sub())
        for _ in range(n): s.zelle(r.randrange(W), von + r.random() ** 1.2 * (bis - von), r.choice(farben))
        for _ in range(gross): s.stern(r.randrange(10, W - 10), r.uniform(von + 9, bis), farben[-1], r.choice((1, 1, 2)), farben[0])
        return s

    def stern(s, x, y, f='#ffffff', r=2, f2=None):
        for i in range(-r, r + 1):
            c = f if abs(i) < r or not f2 else f2
            s.zelle(x + i, y, c); s.zelle(x, y + i, c)
        return s

    def wolken(s, y, dicke=16, farben=('#3e3e51', '#59606e', '#808898'), seed=None, dichte=1.0, x0=0, x1=W, r=(5, 12), flach=.75, basis=None):
        """Quellwolkenbank: Kreise mit Oberlicht, in Rampenstufen gerastert. basis = flache Unterkante."""
        rr = random.Random(seed or s.sub()); best = np.full((H, W), -1.); lx, ly = s.licht_ein(); ly = min(ly, -.3)
        for _ in range(int((x1 - x0) / 7 * dichte * max(1, dicke / 12))):
            q = rr.uniform(*r); cx = rr.uniform(x0, x1); cy = y + rr.uniform(-dicke / 2, dicke / 2); q *= 1 - abs(cy - y) / dicke * .5
            dx, dy = (XC - cx) / q, (YC - cy) / (q * flach); d = dx * dx + dy * dy
            sh = .52 + .42 * (dx * lx + dy * ly) + .1 * np.sqrt(np.clip(1 - d, 0, 1))
            best = np.where(d < 1, np.maximum(best * .55 + sh * .45, sh * .0 + np.where(best < 0, sh, best * .5 + sh * .5)), best)
        m = best >= 0
        if basis is not None: m &= YC < basis + 1.5 * np.sin(XC / 5)
        return s.ramp(farben, best, m)

    def schleier(s, y, h, farbe, st=.6, seed=None, sx=40, sy=6):
        """Nebel-/Wolkenschleier (waagerechtes Rauschen, zur Mitte des Bandes dichter)."""
        n = rausch(seed or s.sub(), sx, sy, 3); e = np.clip(1 - np.abs(YC - y) / h, 0, 1)
        return s.leg(farbe, st * np.clip(e * 1.5 * (n * 1.7 - .35), 0, 1), 4)

    # ---- Gelände
    def berge(s, y, hoehe, farben, seed=None, welle=40, zacken=4, schnee=None, sg=.35):
        """Bergkette: farben = (Schatten, Mittel, Licht); Flanken nach Lichtseite, schnee = Farbe der Kappen."""
        sd = seed or s.sub(); k = linie(sd, welle, 5); k = 1 - np.abs(k * 2 - 1); k = k ** 1.2
        g = y - k * hoehe + (linie(sd + 1, 6, 2) - .5) * zacken; g = np.rint(g)
        gl = np.convolve(np.pad(g, 3, 'edge'), np.ones(7) / 7, 'valid'); st = np.gradient(gl)
        lx = s.licht_ein()[0]; seite = np.where(st * (1 if lx <= 0 else -1) < 0, .78, .3)
        n = rausch(sd + 2, 9, 14, 3); d = YC - g[None]
        t = seite[None] + (n - .5) * .7 - np.clip(d / max(hoehe, 1), 0, 1) * .15
        s.ramp(farben, t, d >= 0)
        if schnee:
            tief = hoehe * sg * (.6 + .9 * linie(sd + 5, 5, 2))
            oben = g < y - hoehe * .4
            s.ramp(schnee if isinstance(schnee, (list, tuple)) else (schnee, schnee), t, (d >= 0) & (d < tief[None]) & oben[None])
        return g

    def huegel(s, y, amp, farben, seed=None, welle=45, kante=None, koernung=.35, tiefe=40, kipp=0):
        """Sanfter Hügel/Boden bis zum unteren Rand; farben dunkel→hell (oben hell)."""
        sd = seed or s.sub(); g = y + (linie(sd, welle, 3) - .5) * 2 * amp + kipp * (np.arange(W) / W - .5); g = np.rint(g)
        d = YC - g[None]; n = rausch(sd + 3, 10, 4, 3)
        t = 1 - np.clip(d / tiefe, 0, 1) * .85 + (n - .5) * koernung
        s.ramp(farben, t, d >= 0)
        if kante:
            m = (d >= 0) & (d < 1); s.c[m.repeat(2, 0).repeat(2, 1)] = rgb(kante)
        return g

    def wald(s, y, h, farbe, seed=None, art='tanne', dichte=1.0, kante=None):
        """Baumreihe als Schattenriss (Hintergrund). art: tanne, laub, kahl."""
        r = random.Random(seed or s.sub()); m = np.zeros((H, W), bool); x = -3.
        while x < W + 3:
            hh = h * r.uniform(.6, 1.1); b = hh * (.28 if art == 'tanne' else .42)
            if art == 'tanne':
                l = np.clip((YC - (y - hh)) / hh, 0, 1); z = (l * hh / 3.2) % 1; m |= (YC > y - hh) & (YC < y) & (np.abs(XC - x) < b * l * (.55 + .5 * z) + .3)
            elif art == 'laub':
                for _ in range(5):
                    m |= np.hypot(XC - x - r.uniform(-b, b) * .7, (YC - y + hh * r.uniform(.5, .85))) < b * r.uniform(.5, .8)
                m |= (np.abs(XC - x) < 1) & (YC > y - hh * .6) & (YC < y)
            else:
                def ast(px, py, w, l, q):
                    for i in range(int(l)):
                        px += math.cos(w); py += math.sin(w); w += r.uniform(-.18, .18)
                        for e in range(max(1, int(round(q)))):
                            if 0 <= int(px) + e < W and 0 <= int(py) < H: m[int(py), int(px) + e] = True
                        q *= .985
                        if l > 4 and r.random() < .16: ast(px, py, w + r.choice((-1, 1)) * r.uniform(.5, 1), l * .55, q * .6)
                ast(x, y, -math.pi / 2, hh * .9, max(1, hh / 13))
            x += b * r.uniform(1., 1.9) / dichte
        m |= (YC >= y) & (YC < y + 1); s.c[m.repeat(2, 0).repeat(2, 1)] = rgb(farbe)
        if kante:
            o = m & ~np.roll(m, 1, 0); s.leg(kante, np.where(o, .8, 0))
        return s

    def gras(s, y, farben, seed=None, n=90, bis=H, h=(2, 5)):
        """Grasbüschel auf einer Fläche (vorn größer)."""
        r = random.Random(seed or s.sub())
        for yy in sorted(y + r.random() * (bis - y) for _ in range(n)):
            x = r.randrange(W); q = (yy - y) / max(1, bis - y); hh = h[0] + (h[1] - h[0]) * q; f = r.choice(farben)
            for dx, k in ((-1, .6), (0, 1), (1, .7)):
                for j in range(int(round(hh * k))): s.zelle(x + dx + (dx if j > hh * .5 else 0), yy - j, f)
        return s

    def fliesen(s, y, farben, fx=62.5, tiefe=1.0, b=9, schach=False, fuge=None, glanz=0):
        """Boden in Fluchtperspektive ab Horizont y."""
        d = np.maximum(YC - y, .01); z = 60 / d * tiefe; u = (XC - fx) / d * 6 * 9 / b; v = np.log(z + 1e-6) * 0 + z * 9 / b
        iu, iv = np.floor(u), np.floor(v); n = np.sin(iu * 12.9 + iv * 78.2) * 43758.5; n = n - np.floor(n)
        q = np.clip((YC - y) / (H - y), 0, 1)
        t = (((iu + iv) % 2) * .6 + .2 if schach else n * .45 + .25) + q * .25 + (rausch(s.sub(), 5, 3, 2) - .5) * .25
        s.ramp(farben, t, YC >= y)
        if fuge:
            fu = np.abs(u - np.rint(u)) * d / 6 * b / 9 < .5; fv = np.floor(z * 9 / b) != np.floor(60 / np.maximum(YC - 1 - y, .01) * tiefe * 9 / b)
            s.leg(fuge, np.where((YC >= y + 1) & (fu | (fv & (YC < H))), .85, 0))
        return s

    def rippel(s, y, farben, seed=None, dichte=1.0, st=.8):
        """Wellenlinien (Sand, Salz, Schnee), nach vorn weiter auseinander: farben = (dunkel, hell)."""
        d = np.maximum(YC - y, 0); n = rausch(seed or s.sub(), 26, 10, 2)
        ph = (d ** .72 * 2.3 * dichte + n * 6 + np.sin(XC / 11) * .8) % 3
        s.leg(farben[0], np.where((d > 0) & (ph < .55), st, 0)); s.leg(farben[1], np.where((d > 0) & (ph > .55) & (ph < 1.0), st, 0))
        return s

    def wand(s, art, farben, y0=0, y1=H, seed=None, x0=0, x1=W, fuge=None, gr=None):
        """Mauer/Holz/Fels: farben dunkel→hell."""
        sd = seed or s.sub(); m = (YC >= y0) & (YC < y1) & (XC >= x0) & (XC < x1); f = fuge or farben[0]
        if art in ('ziegel', 'quader'):
            bw, bh = gr or ((12, 6) if art == 'ziegel' else (20, 11)); r = np.floor((YY - y0) / bh); vx = (XX + (r % 2) * bw / 2)
            i = np.floor(vx / bw); n = np.sin(i * 12.9 + r * 78.2 + sd) * 43758.5; n -= np.floor(n); u, v = vx % bw, (YY - y0) % bh
            t = .3 + n * .4 + (rausch(sd, 4, 3, 2) - .5) * .45; t = np.where(v == 0, t + .28, np.where(v == bh - 2, t - .2, t)); t = np.where(u == 0, t + .14, t)
            s.ramp(farben, t, m); k = m & ((v == bh - 1) | (u == bw - 1)); s.c[k.repeat(2, 0).repeat(2, 1)] = rgb(f)
        elif art == 'holz':
            bw = gr or 11; i = np.floor(XX / bw); n = np.sin(i * 12.9 + sd) * 43758.5; n -= np.floor(n); u = XX % bw
            g = rausch(sd, 2.2, 34, 2); t = .28 + n * .3 + (g - .5) * .9; t = np.where(u == 0, t + .2, t); s.ramp(farben, t, m)
            k = m & (u == bw - 1); s.c[k.repeat(2, 0).repeat(2, 1)] = rgb(f)
        elif art == 'dielen':
            bh = gr or 8; r = np.floor((YY - y0) / bh); n = np.sin(r * 12.9 + sd) * 43758.5; n -= np.floor(n); v = (YY - y0) % bh
            g = rausch(sd, 34, 2.2, 2); t = .28 + n * .3 + (g - .5) * .9; t = np.where(v == 0, t + .22, t); s.ramp(farben, t, m)
            st = np.floor((XX + n * 90) % 47) == 0; k = m & ((v == bh - 1) | st); s.c[k.repeat(2, 0).repeat(2, 1)] = rgb(f)
        else:   # fels
            a = rausch(sd, 18, 14, 4); b = np.roll(np.roll(a, 1, 0), 1, 1); s.ramp(farben, .45 + (a - b) * 7 + (a - .5) * .9, m)
        return s

    def wasser(s, y, farben, spiegel=.45, seed=None, glitz=None, n=40, wobbel=1.6, tiefe=None):
        """Wasserfläche ab y: Spiegelbild der Szene darüber, dazu gerasterte Tiefe und Glitzerstriche."""
        yi = int(y); sd = seed or s.sub(); h2 = 2 * H - 2 * yi; quell = s.c[max(0, 2 * yi - h2):2 * yi][::-1].copy()
        if quell.shape[0] < h2: quell = np.concatenate([quell, np.repeat(quell[-1:], h2 - quell.shape[0], 0)])
        ph = rausch(sd, 200, 2, 2)
        for i in range(h2):
            c = i // 2; dx = int(round((math.sin(c * .9) * .5 + (ph[min(H - 1, yi + c), 3] - .5) * 2) * wobbel * (.4 + c / 60))) * 2
            quell[i] = np.roll(quell[i], dx, 0)
        s.ramp(farben, np.clip((YC - y) / (tiefe or (H - y)), 0, 1), YC >= yi)
        z = s.c[2 * yi:]; q = np.clip(spiegel * (1 - np.arange(h2) / h2 * .35), 0, 1)[:, None, None]; z[:] = z * (1 - q) + quell * q
        r = random.Random(sd)
        for _ in range(n):
            yy = y + 1 + r.random() ** .8 * (H - y); l = 1 + int((yy - y) / 12 + r.random() * 4); x = r.randrange(-3, W)
            for i in range(l): s.zelle(x + i, yy, glitz or farben[0], .75)
        return s

    def spiegelpfad(s, cx, y, farbe, breite=9, st=.9, seed=None, bis=H):
        """Lichtstraße auf dem Wasser unter Mond/Sonne."""
        r = random.Random(seed or s.sub())
        for yy in range(int(y) + 1, int(bis)):
            q = (yy - y) / (H - y)
            if r.random() < .75 - q * .3:
                b = breite * (.35 + q) * r.uniform(.3, 1); x = cx + r.uniform(-2, 2) * (1 + 2 * q)
                for i in range(int(-b / 2), int(b / 2) + 1): s.zelle(x + i, yy, farbe, st)
        return s

    def vorhang(s, x0, x1, y1, farben, y0=0, falten=7, raffen=0, bogen=6):
        """Stoffbahn mit Falten; raffen = Einzug zur Seite nach unten (in Zellen, + nach rechts)."""
        q = np.clip((YC - y0) / (y1 - y0), 0, 1); a = x0 + np.maximum(raffen, 0) * q ** 2; b = x1 + min(raffen, 0) * q ** 2
        u = (XC - a) / np.maximum(b - a, 1); m = (u >= 0) & (u < 1) & (YC >= y0) & (YC < y1 + np.sin(u * falten * 3.14159) * 1.5 * (bogen / 6))
        t = .5 + .5 * np.sin(u * falten * 2 * math.pi + q * 1.2) * (.75 + .25 * q); s.ramp(farben, t * .9 + .05, m)
        return s

    def polar(s, farben, y=55, h=45, seed=None, st=.75):
        """Polarlicht: senkrechte Schleier über einer wandernden Linie."""
        sd = seed or s.sub()
        for i, f in enumerate(farben):
            g = y + (linie(sd + i, 40, 3) - .5) * 46 + i * 10; d = g[None] - YC; str_ = .55 + .45 * rausch(sd + 9 + i, 3, 400, 2)
            s.leg(f, np.where(d >= 0, st * np.clip(1 - d / h, 0, 1) ** 1.6 * str_, 0), 5)
        return s

    def karte(s, key, k=2, x=0, y=0, flip=False, ton=None, grau=0, maske=None):
        """XCF-Hintergrund als Fläche legen (k wie bei Figuren), ton = (Farbe, Stärke)."""
        a = spr(key); a = a[:, ::-1] if flip else a; s._setz(a, int(x * 2), int(y * 2), k, ton=ton, grau=grau, maske=maske)
        return s

    # ---- Partikel
    def regen(s, n=70, farbe='#89abdc', dx=-.35, l=(4, 9), st=.6, seed=None):
        r = random.Random(seed or s.sub())
        for _ in range(n):
            x, y, q = r.uniform(-10, W + 10), r.uniform(-5, H), r.randint(*l)
            for i in range(q): s.zelle(x + i * dx, y + i, farbe, st)
        return s

    def schnee(s, n=90, farben=('#b4cff8', '#ffffff'), gross=14, seed=None, y1=H):
        r = random.Random(seed or s.sub())
        for _ in range(n): s.zelle(r.randrange(W), r.random() * y1, r.choice(farben), .9)
        for _ in range(gross):
            x, y = r.randrange(W), r.random() * y1
            for d in ((0, 0), (1, 0), (0, 1), (1, 1)): s.zelle(x + d[0], y + d[1], farben[-1])
        return s

    def funken(s, n=45, x=(0, W), y=(20, H), farben=('#b62600', '#ff7d00', '#ffc61c', '#fffbd2'), schweif=2, seed=None):
        """Aufsteigende Glut: heller Kopf, kurzer dunkler Schweif."""
        r = random.Random(seed or s.sub())
        for _ in range(n):
            px, py = r.uniform(*x), r.uniform(*y); q = min(len(farben) - 1, int(r.random() ** 1.3 * len(farben))); s.zelle(px, py, farben[q])
            for i in range(1, r.randint(0, schweif) + 1): s.zelle(px + r.choice((0, 0, 1)), py + i, farben[max(0, q - i)], .8)
        return s

    def glitzer(s, pkt, farbe='#ffffff', f2='#ffd966'):
        for (x, y, *q) in pkt: s.stern(x, y, farbe, q[0] if q else 2, f2)
        return s

    def glitzer_um(s, cx, cy, r0, r1, n, farbe='#ffffff', f2='#ffd966', seed=None):
        r = random.Random(seed or s.sub())
        for i in range(n):
            a = (i + r.random() * .7) / n * 6.283; q = r.uniform(r0, r1); s.stern(cx + math.cos(a) * q, cy + math.sin(a) * q, farbe, r.choice((1, 1, 2, 3)), f2)
        return s

    def blaetter(s, n=30, farben=('#f174ab', '#f8b4df', '#fae5eb'), seed=None, y=(0, H), x=(0, W)):
        """Blütenblätter/Laub: 2–4 Zellen, Licht- und Schattenton."""
        r = random.Random(seed or s.sub()); form = [((0, 0), (1, 0), (1, 1)), ((0, 0), (0, 1), (1, 1)), ((0, 0), (1, 0), (2, 1)), ((0, 1), (1, 0), (1, 1), (2, 0))]
        for _ in range(n):
            px, py = r.uniform(*x), r.uniform(*y); f = r.randrange(len(farben) - 1)
            for i, (dx, dy) in enumerate(r.choice(form)): s.zelle(px + dx, py + dy, farben[f + (i == 0)])
        return s

    def blasen(s, n=14, farben=('#4e77ca', '#b4dff8', '#ffffff'), seed=None, x=(8, W - 8), y=(10, H - 10), r_=(1, 3)):
        r = random.Random(seed or s.sub())
        for _ in range(n):
            cx, cy, q = r.uniform(*x), r.uniform(*y), r.randint(*r_)
            if q == 1: s.zelle(cx, cy, farben[1]); continue
            d = np.hypot(XC - int(cx) - .5, YC - int(cy) - .5); s.leg(farben[1], np.where((d < q + .3) & (d > q - .8), .9, 0)); s.zelle(cx - q * .4, cy - q * .4, farben[2])
        return s

    def blitz(s, x0, y0, x1, y1, farben=('#ffffff', '#b4cff8', '#4e77ca'), dicke=2, aeste=2, seed=None, zack=6, halo=True):
        r = random.Random(seed or s.sub())
        def zug(ax, ay, bx, by, d, z):
            n = max(3, int(math.hypot(bx - ax, by - ay) / 9)); p = [(ax, ay)]
            for i in range(1, n): p.append((ax + (bx - ax) * i / n + r.uniform(-z, z), ay + (by - ay) * i / n + r.uniform(-z, z) * .4))
            p.append((bx, by)); m = np.zeros((H, W), bool)
            for (a, b), (c, e) in zip(p, p[1:]):
                q = int(max(abs(c - a), abs(e - b)) * 1.5) + 1
                for i in range(q + 1):
                    x, y = a + (c - a) * i / q, b + (e - b) * i / q
                    for w in range(d):
                        if 0 <= int(x) + w < W and 0 <= int(y) < H: m[int(y), int(x) + w] = True
            return p, m
        ms = []; p, m = zug(x0, y0, x1, y1, dicke, zack); ms.append(m)
        for _ in range(aeste):
            a = r.choice(p[1:-1]); w = r.choice((-1, 1)); l = r.uniform(12, 30); ms.append(zug(a[0], a[1], a[0] + w * l * .7, a[1] + l * (1 if y1 > y0 else -1), max(1, dicke - 1), zack * .6)[1])
        g = np.zeros((H, W), bool)
        for m in ms: g |= m
        if halo:
            h = g.astype(float)
            for i in range(4):
                h = np.maximum.reduce([h, np.roll(h, 1, 0) * .72, np.roll(h, -1, 0) * .72, np.roll(h, 1, 1) * .72, np.roll(h, -1, 1) * .72])
            s.leg(farben[2], np.where(g, 0, h * .85), 4)
        s.leg(farben[1], g * 1.); kern = ms[0] & np.roll(ms[0], 1, 1) if dicke > 1 else ms[0]; s.leg(farben[0], kern * 1.)
        return s

    def flammen(s, cx, y, b, h, farben=('#7a1900', '#cc2b00', '#ff7d00', '#ffc61c', '#fffbd2'), seed=None, st=1.0):
        """Flammenzunge/-wand aus gerastertem Rauschen (Hintergrundfeuer)."""
        sd = seed or s.sub(); n = rausch(sd, 9, 16, 3); q = (y - YC) / h; u = np.abs(XC - cx) / (b / 2)
        t = (1 - q) * 1.15 - u ** 2.2 * .75 + (n - .5) * 1.5 * (.35 + q); t = np.where((YC < y) & (q < 1.2), t, 0)
        return s.ramp(farben, (t - .25) * 1.25 * st, t > .25)

    def ring(s, cx, cy, r, farbe, d=1.2, ry=None, st=1.0):
        q = np.hypot(XC - cx, (YC - cy) * (r / (ry or r))); return s.leg(farbe, np.where(np.abs(q - r) < d / 2 * (1 if not ry else 1.4), st, 0))

    def linie(s, x0, y0, x1, y1, farbe, a=1.0, d=1, muster=None):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            if muster and not muster[i % len(muster)]: continue
            for w in range(d): s.zelle(x0 + (x1 - x0) * i / n + (w if abs(x1 - x0) < abs(y1 - y0) else 0), y0 + (y1 - y0) * i / n + (0 if abs(x1 - x0) < abs(y1 - y0) else w), farbe, a)
        return s

    def schatten(s, cx, cy, rx, ry=None, st=.6, farbe='#08060c'):
        ry = ry or max(1.5, rx * .22); d = np.hypot((XC - cx) / rx, (YC - cy) / ry); return s.leg(farbe, np.where(d < 1, st * np.clip(1.6 - d * 1.1, 0, 1), 0))

    # ---- Figuren
    def _setz(s, a, x, y, k, ton=None, grau=0, maske=None, al=1.0, ziel=None):
        c = a[..., :3].astype(float); m = a[..., 3].astype(float) / 255 * al
        if grau: c = c * (1 - grau) + (c @ [.3, .59, .11])[..., None] * grau
        if ton: c = c * (1 - ton[1]) + rgb(ton[0]) * ton[1]
        c = c.repeat(k, 0).repeat(k, 1); m = m.repeat(k, 0).repeat(k, 1); h, w = m.shape; z = s.c if ziel is None else ziel
        x0, y0, x1, y1 = max(0, x), max(0, y), min(2 * W, x + w), min(2 * H, y + h)
        if x1 <= x0 or y1 <= y0: return
        c = c[y0 - y:y1 - y, x0 - x:x1 - x]; m = m[y0 - y:y1 - y, x0 - x:x1 - x, None]
        if maske is not None: m = m * maske.repeat(2, 0).repeat(2, 1)[y0:y1, x0:x1, None]
        z[y0:y1, x0:x1] = z[y0:y1, x0:x1] * (1 - m) + c * m

    def fig(s, key, cx, fuss, k=4, flip=False, kopf=False, schatten=.55, rim='szene', rst=.5, ton='szene', licht=None, dunkel=.22, glut=None, gr=5,
            kontur=None, al=1.0, grau=0, maske=None, ueber=False, silh=None, hell=0, sb=None, mitte=None, anker='fuss', dreh=0):
        """Original-Sprite setzen: cx = Mitte, fuss = Unterkante (Zellen), k = Größe (1 k = 3 px).
        rim/rst Lichtkante, dunkel = Schattenseite, ton = (Farbe, Stärke) Umgebungslicht, glut = Farbe eines gerasterten Scheins dahinter,
        silh = Farbe → nur Schattenriss, ueber = liegt über dem Rahmen, mitte = Sprite-Spalte, die auf cx liegt, dreh = Vierteldrehungen."""
        a = (spr(key) if isinstance(key, str) else key).copy()
        if flip: a = a[:, ::-1].copy()
        if kopf: a = a[::-1].copy()
        if dreh: a = np.rot90(a, dreh).copy()
        h, w = a.shape[:2]; mi = w / 2 if mitte is None else (w - mitte if flip else mitte)
        x = int(round(cx * 2 - mi * k)); y = int(round(fuss * 2 - h * k)) if anker == 'fuss' else int(round(fuss * 2 - h * k / 2))
        voll = a[..., 3] > 127; c = a[..., :3].astype(float)
        ton = s.ton if ton == 'szene' else ton; rim = s.rim if rim == 'szene' else rim
        if hell: c = c + (255 - c) * hell if hell > 0 else c * (1 + hell)
        if silh is not None: c[:] = rgb(silh)
        else:
            if grau: c = c * (1 - grau) + (c @ [.3, .59, .11])[..., None] * grau
            if ton: c = c * (1 - ton[1]) + rgb(ton[0]) * ton[1]
        lx, ly = licht or s.licht; lx, ly = int(np.sign(lx)), int(np.sign(ly))
        v = np.pad(voll, 1); frei = lambda dx, dy: ~v[1 + dy:h + 1 + dy, 1 + dx:w + 1 + dx]
        hellk = np.zeros((h, w), bool); dun = np.zeros((h, w), bool)
        if lx: hellk |= frei(lx, 0); dun |= frei(-lx, 0)
        if ly: hellk |= frei(0, ly); dun |= frei(0, -ly)
        if dunkel and silh is None: c = np.where((dun & ~hellk & voll)[..., None], c * (1 - dunkel), c)
        if rim: c = np.where((hellk & voll)[..., None], c * (1 - rst) + rgb(rim) * rst, c)
        a = np.concatenate([np.clip(c, 0, 255), a[..., 3:].astype(float)], -1)
        fx, fy = x / 2 + w * k / 4, y / 2 + h * k / 4
        if glut:
            m = np.zeros((2 * H, 2 * W)); u = voll.repeat(k, 0).repeat(k, 1); x0, y0, x1, y1 = max(0, x), max(0, y), min(2 * W, x + w * k), min(2 * H, y + h * k)
            if x1 > x0 and y1 > y0: m[y0:y1, x0:x1] = u[y0 - y:y1 - y, x0 - x:x1 - x]
            m = m[::2, ::2]; d = m.copy()
            for i in range(gr):
                q = 1 - 1 / gr * .9; d = np.maximum.reduce([d, np.roll(d, 1, 0) * q, np.roll(d, -1, 0) * q, np.roll(d, 1, 1) * q, np.roll(d, -1, 1) * q])
            s.leg(glut, np.clip(d, 0, 1) * .9, 4)
        if schatten:
            ys, xs = np.where(voll[int(h * .82):]); br = (xs.max() - xs.min() + 1) * k / 4 if len(xs) else w * k / 5
            sm = (xs.max() + xs.min() + 1) / 2 if len(xs) else w / 2
            s.schatten(x / 2 + sm * k / 2 - lx * 1.5, y / 2 + h * k / 2 - .3, (sb or br * 1.15), None, schatten)
        if kontur:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                b = a.copy(); b[..., :3] = rgb(kontur); s._setz(b, x + dx * k, y + dy * k, k, al=al)
        if ueber: s.ueber.append((a, x, y, k, al))
        s._setz(a, x, y, k, al=al, maske=maske)
        return s

    def spiegeln(s, key, cx, y, k=4, farbe='#14285a', st=.5, flip=False, seed=3, quet=1.0, wob=1.2, mitte=None):
        """Spiegelbild einer Figur im Wasser/auf Eis ab Linie y."""
        a = (spr(key) if isinstance(key, str) else key); a = a[:, ::-1] if flip else a; h, w = a.shape[:2]; mi = w / 2 if mitte is None else mitte
        b = a[::-1].copy().astype(float); b[..., :3] = b[..., :3] * (1 - st) + rgb(farbe) * st
        for i in range(h):
            dx = int(round(math.sin(i * 1.1 + seed) * wob * (.3 + i / h))); b[i] = np.roll(np.pad(b[i], ((3, 3), (0, 0))), dx, 0)[3:-3]
        s._setz(b, int(round(cx * 2 - mi * k)), int(round(y * 2)), k, al=.85); return s

    def text(s, t, cx, y, farbe='#fad54a', kontur='#1a1a2e', gr=1, schatten=None):
        """Schriftzug in Pixel Intv, eine Schriftzelle = gr Zellen."""
        m = schrift(t); h, w = m.shape; x0 = int(round(cx - w * gr / 2))
        def mal(dx, dy, f):
            for j, i in zip(*np.where(m)):
                for a in range(gr):
                    for b in range(gr): s.zelle(x0 + i * gr + b + dx, y + j * gr + a + dy, f)
        if kontur:
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1): mal(dx, dy, kontur)
            mal(0, 2, kontur); mal(1, 2, kontur); mal(-1, 2, kontur)
        if schatten: mal(0, 1, schatten)
        mal(0, 0, farbe); return s

    def vignette(s, st=.5, farbe='#08060c', r=.62):
        d = np.hypot((XC - W / 2) / W, (YC - H / 2) / H * .9) / .5
        return s.leg(farbe, st * np.clip((d - r) / (1.42 - r), 0, 1) ** 1.3, 5)

    def fertig(s, pfad, rahmen):
        bild = einrasten(s.c); f, a = rahmen_malen(*rahmen); f = f.repeat(2, 0).repeat(2, 1); a = a.repeat(2, 0).repeat(2, 1)
        sch = einrasten(bild * .45); bild = np.where((a == 2)[..., None], sch, bild); bild = np.where((a == 1)[..., None], f, bild)
        if s.ueber:
            z = bild.astype(float)
            for (q, x, y, k, al) in s.ueber: s._setz(q, x, y, k, al=al, ziel=z)
            bild = einrasten(z)
        im = Image.fromarray(bild.astype(np.uint8)).resize((750, 1050), Image.NEAREST)
        im.save(pfad, optimize=True); return im


# ------------------------------------------------------------------ Schrift
def schrift(t):
    if ('T', t) in _C: return _C['T', t]
    f = ImageFont.truetype(os.path.join(REPO, 'data', 'Pixel Intv.otf'), 80); b = f.getbbox(t)
    im = Image.new('L', (b[2] + 20, b[3] + 20)); ImageDraw.Draw(im).text((0, 0), t, 255, font=f); a = np.array(im) > 127
    ys, xs = np.where(a); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    # Schriftpixel aus den Kantenabständen bestimmen
    k = np.where(np.any(a[:, 1:] != a[:, :-1], 0))[0] + 1; q = np.diff(np.concatenate([[0], k])); q = q[q > 2]; p = float(np.median(q[q <= q.min() * 1.4]))
    h, w = max(1, round(a.shape[0] / p)), max(1, round(a.shape[1] / p))
    m = a[np.clip(((np.arange(h) + .5) * a.shape[0] / h).astype(int), 0, a.shape[0] - 1)][:, np.clip(((np.arange(w) + .5) * a.shape[1] / w).astype(int), 0, a.shape[1] - 1)]
    _C['T', t] = m; return m


# ------------------------------------------------------------------ Rahmen: eine Bauform, viele Materialien
#            Umriss     dunkel     mittel     hell       Glanz
STOFF = dict(
    gold=('#27180c', '#8b5b04', '#c68206', '#f9ac20', '#ffe469'), silber=('#1a1a2e', '#59606e', '#808898', '#b9b9b9', '#ffffff'),
    eisen=('#08060c', '#282834', '#3e3e51', '#59606e', '#929292'), bronze=('#1f0f04', '#5a3c14', '#8e503a', '#c7855b', '#f4ae64'),
    holz=('#1f0f04', '#3a2412', '#5a3c14', '#8b5b04', '#b29466'), rot=('#2a0404', '#5b0102', '#8f0000', '#c0141c', '#e73b41'),
    eis=('#14285a', '#4e77ca', '#89abdc', '#b4cff8', '#ffffff'), meer=('#00213f', '#1788bd', '#07aec5', '#7bbeea', '#b6eff7'),
    lila=('#170b28', '#401a66', '#58238c', '#7e41ba', '#b278ed'), knochen=('#27180c', '#886c44', '#c5b7a0', '#ebdcc1', '#fff8e8'),
    moos=('#0a1a04', '#18300a', '#3a5a25', '#5b9438', '#80bf59'), jade=('#0f2412', '#1a4128', '#29663f', '#3b9159', '#92d3a9'),
    nacht=('#08060c', '#1a1a2e', '#223962', '#405f8c', '#89abdc'), stein=('#141414', '#323232', '#535353', '#7f7f7f', '#b9b9b9'),
    rosa=('#4b1021', '#ae264c', '#ea2f80', '#f174ab', '#f8b4df'), glut=('#1f0f04', '#5b0102', '#b62600', '#ee6428', '#ffc61c'),
    perle=('#3e3e51', '#9aa3b6', '#d2d2db', '#e5f5fa', '#ffffff'))
STEIN = dict(rubin=('#780014', '#e92f38', '#ff8566'), saphir=('#14285a', '#3866f0', '#91e6e6'), smaragd=('#1a4128', '#20ac37', '#b3f9b8'),
             topas=('#8b5b04', '#ffc61c', '#fffbd2'), amethyst=('#47117e', '#a040ff', '#d6b3f9'), diamant=('#4e77ca', '#b6eff7', '#ffffff'),
             onyx=('#08060c', '#3e3e51', '#929292'), lava=('#8f0000', '#ff7d00', '#ffe469'), rose=('#ae264c', '#fc69c6', '#fae5eb'), perle=('#808898', '#e5edfa', '#ffffff'))
# Eckzeichen 7×7: # = Stein mittel, o = hell, . = dunkel
ZEICHEN = dict(
    raute=('   o   ', '  oo#  ', ' oo### ', 'oo####.', ' ####. ', '  ##.  ', '   .   '),
    stern=('   o   ', '   o   ', '  o##  ', 'oo###..', '  ##.  ', '   .   ', '   .   '),
    kristall=('o  o  .', ' o o . ', '  o#.  ', 'oo###..', '  #..  ', ' # . . ', '#  .  .'),
    flamme=('   o   ', '  o#   ', '  ##o  ', ' #oo#. ', ' #oo#. ', ' .##.  ', '  ..   '),
    blatt=('    oo#', '  oo##.', ' oo#o#.', ' o#o##.', ' #o##. ', ' ###.  ', '.      '),
    tropfen=('   o   ', '   o   ', '  o#.  ', ' o###. ', ' o###. ', ' ####. ', '  ...  '),
    mond=('  oo#  ', ' oo    ', 'oo     ', 'o#     ', '##    .', ' ##  . ', '  ...  '),
    herz=(' oo #. ', 'oo####.', 'o#####.', '######.', ' ####. ', '  ##.  ', '   .   '),
    kreuz=('  oo.  ', '  o#.  ', 'oo##...', 'o#####.', '..##...', '  ##.  ', '  ...  '),
    auge=('       ', '  oo#  ', ' o...# ', 'o#.o.#.', ' #...# ', '  ##.  ', '       '),
    zahn=('o#. o#.', 'o#. o#.', 'o#. ##.', ' #. #. ', ' #. #. ', ' #  #  ', '       '),
    blume=('  oo   ', ' o##o# ', 'o#..##.', ' #.. # ', '##..##.', ' ####. ', '  #.   '),
    rad=(' o o # ', 'ooo####', ' o. .# ', 'oo   #.', ' #. .. ', '#####..', ' # . . '))


def rahmen_malen(stoff='gold', band='glatt', stein='rubin', zeichen='raute', linie_='gold'):
    O, D, M, L, G = [rgb(c) for c in STOFF[stoff]]; g = [rgb(c) for c in STEIN[stein]]; Gd = [rgb(c) for c in STOFF[linie_]]
    f = np.zeros((H, W, 3)); a = np.zeros((H, W), int); yy, xx = np.mgrid[0:H, 0:W]
    d = np.minimum.reduce([xx, yy, W - 1 - xx, H - 1 - yy]); seite = np.argmin(np.stack([yy, xx, H - 1 - yy, W - 1 - xx]), 0)
    waag = (seite == 0) | (seite == 2); hell = seite < 2
    lang = np.where(waag, np.abs(xx - W // 2), np.abs(yy - H // 2)); innen = d - 2      # Bandzeile 0…3, Muster spiegelt sich an der Mitte
    def put(m, c): f[m] = c; a[m] = 1
    put(d == 0, O); put((d == 1) & hell, L); put((d == 1) & ~hell, D); b = (innen >= 0) & (innen < 4); put(b, M)
    q = lambda p: lang % p
    if band == 'niete': put(b & (q(12) == 6) & (innen == 1), G); put(b & (q(12) == 7) & (innen == 1), L); put(b & (q(12) == 6) & (innen == 2), L); put(b & (q(12) == 7) & (innen == 2), O)
    elif band == 'seil': st = (lang + innen) % 6; put(b & (st < 2), L); put(b & (st == 2), G); put(b & (st == 5), O); put(b & (st == 4), D)
    elif band == 'maeander':
        K = ['11111110', '10000010', '10111010', '10001010']
        for r in range(4):
            for c in range(8): put(b & (innen == r) & (q(8) == c), G if K[r][c] == '1' else D)
    elif band == 'welle': w = np.rint(1.5 + 1.5 * np.sin(lang * 2 * np.pi / 12)); put(b & (innen > w), D); put(b & (innen == w), G); put(b & (innen < w), L)
    elif band == 'ziegel': put(b & (innen == 1), D); put(b & (innen == 0), L); put(b & (innen < 2) & (q(10) == 0), O); put(b & (innen >= 2) & (q(10) == 5), O); put(b & (innen == 2), L); put(b & (innen == 2) & (q(10) == 5), O)
    elif band == 'ranke': w = np.rint(1.5 + 1.5 * np.sin(lang * 2 * np.pi / 16)); put(b, D); put(b & (innen == w), L); put(b & (q(8) == 2) & (innen == 3 - w), G); put(b & (q(8) == 3) & (innen == 3 - w), L)
    elif band == 'schuppe': st = (lang + (innen // 2) * 3) % 6; put(b & (innen % 2 == 0), L); put(b & (st == 0), O); put(b & (innen % 2 == 1) & ((st == 1) | (st == 5)), O)
    elif band == 'knochen': u = q(20); put(b & (u >= 1) & (u <= 18) & (innen > 0) & (innen < 3), G); put(b & (innen == 2) & (u > 1) & (u < 18), L); put(b & ((u <= 2) | (u >= 17)), G); put(b & ((u == 0) | (u == 19)), O); put(b & (u > 2) & (u < 17) & ((innen == 0) | (innen == 3)), D)
    elif band == 'bambus': put(b & (innen == 0), L); put(b & (innen == 1), G); put(b & (innen == 3), D); put(b & (q(18) == 9), O); put(b & (q(18) == 10), G)
    elif band == 'perlen': put(b, D); u = q(6); put(b & (innen > 0) & (u < 3) & (innen < 4), L); put(b & (innen == 1) & (u == 0), G); put(b & (innen == 3) & (u < 3), M)
    elif band == 'stern': put(b, D); put(b & (q(14) == 7) & (innen < 3), G); put(b & (innen == 1) & (np.abs(q(14) - 7) < 2), G); put(b & (q(14) == 0) & (innen == 2), L)
    elif band == 'flamme': u = q(8); w = np.array([0, 1, 2, 3, 3, 2, 1, 0])[u]; put(b, D); put(b & (innen >= 3 - w), M); put(b & (innen >= 4 - w), L); put(b & (innen >= 5 - w), G)
    elif band == 'maser': n = rausch(5, 14, 1.4, 2); n2 = rausch(5, 1.4, 14, 2); n = np.where(waag, n, n2); put(b & (n > .56), L); put(b & (n < .42), D)
    elif band == 'zahnrad': put(b & (innen >= 2) & (q(8) < 4), D); put(b & (innen == 1), L); put(b & (innen >= 2) & (q(8) == 0), O); put(b & (innen >= 2) & (q(8) == 4), O)
    else: put(b & (innen == 1), L); put(b & (innen == 3), D)
    put((d == 6) & hell, D); put((d == 6) & ~hell, L); put(d == 7, O); put((d == 8), Gd[3]); m = (d == 8) & ~hell; f[m] = Gd[2]
    a[d == 9] = 2
    # Mittenschilde
    for (cx, cy, wg) in ((W // 2, 4, 1), (W // 2, H - 5, 1), (4, H // 2, 0), (W - 5, H // 2, 0)):
        for i in range(-9, 10):
            for j in range(-5, 6):
                x, y = (cx + i, cy + j) if wg else (cx + j, cy + i)
                if not (0 <= x < W and 0 <= y < H): continue
                e = max(abs(i) + max(0, abs(j) - 1) * 1.0 - 9, abs(j) - 4)
                if e > 0: continue
                f[y, x] = O if e > -1 else (G if (i + j if wg else i + j) < -5 else L if j < -1 or i < -5 else D if j > 1 or i > 5 else M); a[y, x] = 1
        for i in range(-2, 3):
            for j in range(-2, 3):
                e = abs(i) + abs(j)
                if e <= 2: f[cy + j, cx + i] = O if e == 2 else g[2 if (i + j) < 0 else 0 if (i + j) > 0 else 1]
    # Eckplatten mit Zeichen
    Z = ZEICHEN[zeichen]
    for ix, iy in ((0, 0), (1, 0), (0, 1), (1, 1)):
        for j in range(16):
            for i in range(16):
                e = max(i + j - 24, i - 14, j - 14)      # innere Ecke abgeschrägt
                if e > 0: continue
                x = W - 1 - i if ix else i; y = H - 1 - j if iy else j
                rand = min(i, j, 14 - i, 14 - j, int((24 - i - j) / 1.4)); lx = (x < W // 2) != bool(0)
                oben = (j == 1 if not iy else j >= 13 or i + j >= 22); links = (i == 1 if not ix else i >= 13 or i + j >= 22)
                c = O if rand <= 0 else ((L if (oben or links) else D) if rand == 1 else (O if rand == 2 else D))
                f[y, x] = c; a[y, x] = 1
        ox = W - 11 if ix else 4; oy = H - 11 if iy else 4
        for j in range(7):
            for i in range(7):
                z = Z[j][i]
                if z != ' ': f[oy + j, ox + i] = g[{'.': 0, '#': 1, 'o': 2}[z]]
        if zeichen in ('raute', 'herz', 'tropfen'): f[oy + 2, ox + 2] = rgb('#ffffff')
    # Schlagschatten der Platten
    m = a == 1; sch = np.zeros_like(m); sch[1:, 1:] |= m[:-1, :-1]; sch[1:] |= m[:-1]; sch[:, 1:] |= m[:, :-1]; sch[:-1] |= m[1:]; sch[:, :-1] |= m[:, 1:]
    a[sch & ~m] = 2
    return einrasten(f), a
