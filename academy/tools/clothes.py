#!/usr/bin/env python3
"""Kleidung für Rowans Charset: erzeugt die Overlay-Sheets aller Kleidungsstücke in acht Richtungen.

Aufruf (aus dem Repo-Wurzelverzeichnis):  python3 academy/tools/clothes.py [--preview <png>]

Liest  public/academy/assets/charsets/rowan.png        (Spielerfigur, graues T-Shirt, 8 Ansichten à 18×31)
       public/academy/assets/charsets/rowan_jacket.png (dieselbe Figur in der roten Academy-Jacke)
Schreibt public/academy/assets/charsets/rowan_clothes.png  (Atlas: eine Zeile je Kleidungsstück, 8 Ansichten à 18×35)
         public/academy/assets/charsets/rowan_clothes.json (Zeile je id, Platz über dem Kopf)

Ansichten (Reihenfolge wie im Charset): 0 S, 1 SE, 2 E, 3 NE, 4 N, 5 NW, 6 W, 7 SW. Jede Ansicht ist eigens erzeugt:
  • Oberteile: die Torso-Maske jeder Ansicht stammt aus den beiden Charsets (lang: alle Pixel der Jacke inkl. Ärmel; kurz: die
    Pixel des T-Shirts). Jede Farbe der Vorlage hat eine Rolle (Umriss, Licht, Mitte, Schatten, Hemd, Krawatte), die das
    Kleidungsstück neu einfärbt; Muster (Streifen, Strick, Farbflecken, Sicherheitsnadeln) liegen fest auf dem Figurenraster.
    Riemen und Tasche gehören nicht zur Maske und bleiben über jedem Oberteil sichtbar.
  • Halstücher und Schals: um den Hals jeder Ansicht (Zeile 12/13, unter dem Taschenriemen), Enden je Blickrichtung.
  • Brillen: aus den Augenpixeln jeder Ansicht (von hinten unsichtbar).
  • Kopfbedeckungen: gezeichnet auf dem Haar (das in allen Ansichten denselben Umriss hat); Mützen mit Schirm je Richtung,
    W/NW/SW sind die gespiegelten E/NE/SE.
Über dem Kopf ist 4 px Platz (Hüte); die Laufzeit (academy/src/clothes.js) schneidet ihn ab, wenn nichts hineinragt.
Alle neuen Farben rasten auf die Spiel-Palette (data/palette.json) ein.
"""
import json, os, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CS = os.path.join(ROOT, 'public', 'academy', 'assets', 'charsets')
FW, FH, HEAD, N = 18, 31, 4, 8
OH = FH + HEAD

# ── Palette ──
def _lab(rgb):
    def f(c):
        c /= 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (f(v) for v in rgb)
    x, y, z = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, r * 0.2126 + g * 0.7152 + b * 0.0722, (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883
    t = lambda v: v ** (1 / 3) if v > 0.008856 else 7.787 * v + 16 / 116
    return (116 * t(y) - 16, 500 * (t(x) - t(y)), 200 * (t(y) - t(z)))
PAL = [h['hex'] for h in json.load(open(os.path.join(ROOT, 'data', 'palette.json'), encoding='utf-8'))['farben']]
PAL_RGB = [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in PAL]
PAL_LAB = [_lab(c) for c in PAL_RGB]
def P(hexc):
    """Farbe → nächste Palettenfarbe (Lab-Abstand), als RGBA."""
    c = tuple(int(hexc[i:i + 2], 16) for i in (1, 3, 5)); l = _lab(c)
    k = min(range(len(PAL)), key=lambda i: sum((a - b) ** 2 for a, b in zip(l, PAL_LAB[i])))
    return PAL_RGB[k] + (255,)
def H(hexc):
    """Farbe des Charsets selbst (unverändert, z. B. die Jacke)."""
    return tuple(int(hexc[i:i + 2], 16) for i in (1, 3, 5)) + (255,)

base = Image.open(os.path.join(CS, 'rowan.png')).convert('RGBA')
jack = Image.open(os.path.join(CS, 'rowan_jacket.png')).convert('RGBA')
assert base.size == (FW * N, FH) and jack.size == base.size, 'Charset-Größe unerwartet'
px = lambda im, f, x, y: im.getpixel((f * FW + x, y)) if 0 <= x < FW and 0 <= y < FH else (0, 0, 0, 0)
hx = lambda c: '#%02x%02x%02x' % c[:3]

# Farbklassen des Charsets
HAIR = {'#1e120c', '#3a2618', '#86603a', '#b08a58', '#5c3e24'}
SKIN = {'#a85c50', '#dc9c78', '#f2c49c', '#ffe2c4'}
EYES = {'#1f72ff', '#fbf4e6', '#cfcad6', '#113d88'}
STRAP = {'#553220', '#80502c', '#ad7a44', '#f2c23e'}
TEE_ROLE = {'#6c6c6c': 'o', '#e6e6e6': 'l', '#b8b8b8': 'm', '#999999': 'd'}
JACK_ROLE = {'#240105': 'o', '#7d0715': 'l', '#610003': 'm', '#4f080c': 'd', '#e6e6e6': 'sl', '#b8b8b8': 'sm', '#262840': 'td', '#363a58': 'tm'}

def frame_masks(f):
    long_, short = {}, {}
    for y in range(FH):
        for x in range(FW):
            r = JACK_ROLE.get(hx(px(jack, f, x, y))) if px(jack, f, x, y)[3] else None
            if r: long_[(x, y)] = r
            r = TEE_ROLE.get(hx(px(base, f, x, y))) if px(base, f, x, y)[3] else None
            if r: short[(x, y)] = r
    return long_, short
MASKS = [frame_masks(f) for f in range(N)]
# Die Grundfigur der Laufzeit ist Rowan OHNE Oberteil (Zeile „body“ im Atlas): ein langes Oberteil deckt nicht jedes
# T-Shirt-Pixel (Ansicht S, ein Saumpixel), darum ist auch das T-Shirt ein Kleidungsstück (Standard im Slot top).

def h32(*a):
    """feste Pseudozufallszahl je Pixel (Muster sehen in jedem Bau gleich aus)"""
    v = 2166136261
    for n in a:
        v = ((v ^ (n & 0xffffffff)) * 16777619) & 0xffffffff
    return v

# ── Oberteile ──
# cols: Rolle → Farbe. Rollen lang: o Umriss, l Licht, m Mitte, d Schatten, sl/sm Hemd hell/mittel, td/tm Krawatte dunkel/mittel
#       Rollen kurz: o Umriss/Saum, l Licht, m Mitte, d Schatten.
# pat(x, y, f, role, col) → Farbe oder None (= col)
def top(kind, cols, pat=None, copy=None):
    return {'slot': 'top', 'kind': kind, 'cols': cols, 'pat': pat, 'copy': copy}

def stripes(a, b):
    def p(x, y, f, r, c):
        if r == 'o': return None
        return a if y % 2 == 1 else None
    return p
def knit(dk):
    def p(x, y, f, r, c):
        if r in ('o',): return None
        if (x + y) % 2 == 0 and r in ('l', 'm', 'sl', 'sm'): return dk.get(r)
        return None
    return p
def flecks(paints):
    def p(x, y, f, r, c):
        if r == 'o': return None
        v = h32(x, y, f, 7) % 100
        if v < 9: return paints[h32(x, y, f, 3) % len(paints)]
        return None
    return p
def pins(pin, pin_d):
    def p(x, y, f, r, c):
        if r not in ('l', 'm') or y < 13 or y > 19: return None
        v = h32(x, y, f, 11) % 100
        if v < 10: return pin
        if v < 13: return pin_d
        return None
    return p

ITEMS = {}
ITEMS['tee'] = top('short', {}, copy=base)
ITEMS['academy_jacket'] = top('long', {}, copy=jack)
ITEMS['tinka_pin_jacket'] = top('long', {'o': P('#141020'), 'l': P('#4a4a5a'), 'm': P('#34343e'), 'd': P('#24242c'),
                                         'sl': P('#c83c3c'), 'sm': P('#9a2a2a'), 'td': P('#6e1c1c'), 'tm': P('#9a2a2a')},
                                pins(P('#e6e6ee'), P('#9aa0b0')))
ITEMS['ilse_smock'] = top('long', {'o': P('#5a4630'), 'l': P('#e8dcc0'), 'm': P('#cbbb98'), 'd': P('#a8946e'),
                                   'sl': P('#e8dcc0'), 'sm': P('#cbbb98'), 'td': P('#a8946e'), 'tm': P('#cbbb98')},
                          flecks([P('#d23c3c'), P('#3c6ed2'), P('#f0c83c'), P('#3caa5a')]))
_nav = {'o': P('#101830'), 'l': P('#3a5288'), 'm': P('#2c3e6c'), 'd': P('#1e2a4c'), 'sl': P('#3a5288'), 'sm': P('#2c3e6c'), 'td': P('#1e2a4c'), 'tm': P('#2c3e6c')}
ITEMS['kalloway_gansey'] = top('long', _nav, knit({'l': _nav['m'], 'm': _nav['d'], 'sl': _nav['m'], 'sm': _nav['d']}))
ITEMS['denim_jacket'] = top('long', {'o': P('#1a2440'), 'l': P('#6e94cc'), 'm': P('#4e74ae'), 'd': P('#36568a'),
                                     'sl': H('#e6e6e6'), 'sm': H('#b8b8b8'), 'td': H('#e6e6e6'), 'tm': H('#b8b8b8')})
ITEMS['oilskin_coat'] = top('long', {'o': P('#4a3a08'), 'l': P('#fad84a'), 'm': P('#e6b82c'), 'd': P('#b88c1c'),
                                     'sl': P('#fad84a'), 'sm': P('#e6b82c'), 'td': P('#4a3a08'), 'tm': P('#b88c1c')})
ITEMS['breton_shirt'] = top('short', {'o': P('#28324e'), 'l': P('#f4f4f4'), 'm': P('#dcdce4'), 'd': P('#b4b8c8')},
                            stripes(P('#2c3e78'), None))
ITEMS['green_cardigan'] = top('long', {'o': P('#14301c'), 'l': P('#5aa064'), 'm': P('#3e8048'), 'd': P('#2c6034'),
                                     'sl': P('#3e8048'), 'sm': P('#2c6034'), 'td': P('#e6e6e6'), 'tm': P('#b8b8b8')})

def render_top(it, f):
    lo, sh = MASKS[f]
    out = {}
    m = lo if it['kind'] == 'long' else sh
    for (x, y), r in m.items():
        if it['copy']:
            out[(x, y)] = px(it['copy'], f, x, y); continue
        c = it['cols'][r]
        if it['pat']:
            q = it['pat'](x, y, f, r, c)
            if q: c = q
        out[(x, y)] = c
    return out

# ── Hals ──
# Hals jeder Ansicht: Zeile 12 (Kragen) — Haut und Oberteil, ohne Haar und Riemen; Mitte = Mittel der Hautpixel
def neck_info(f):
    row = []
    for x in range(FW):
        cb, cj = hx(px(base, f, x, 12)), hx(px(jack, f, x, 12))
        ok = lambda c, a: a and (c in SKIN or c in TEE_ROLE or c in JACK_ROLE)
        if ok(cb, px(base, f, x, 12)[3]) or ok(cj, px(jack, f, x, 12)[3]): row.append(x)
    skin = [x for x in range(FW) if hx(px(base, f, x, 12)) in SKIN and px(base, f, x, 12)[3]]
    cx = sum(skin) / len(skin)
    return row, cx
NECK = [neck_info(f) for f in range(N)]
STRAP_AT = lambda f, x, y: hx(px(base, f, x, y)) in STRAP and px(base, f, x, y)[3]
# Enden des Schals/Halstuchs je Ansicht (x relativ zur Halsmitte): vorn sichtbar, von hinten nicht
TAIL = {0: (1, 1), 1: (2, 1), 2: (2, 0), 3: None, 4: None, 5: None, 6: (-3, 0), 7: (-2, 1)}

def neckwear(style, cols):
    return {'slot': 'neck', 'style': style, 'cols': cols}
ITEMS['wilf_neckerchief'] = neckwear('kerchief', {'o': P('#3c0c10'), 'l': P('#e04040'), 'm': P('#b42828'), 'd': P('#821c1c'), 'p': P('#f4f4f4')})
ITEMS['aurele_scarf'] = neckwear('silk', {'o': P('#0c2a2a'), 'l': P('#5cc8b4'), 'm': P('#2c9a8a'), 'd': P('#1c6a60'), 'p': P('#f0c83c')})
ITEMS['wool_scarf'] = neckwear('wool', {'o': P('#3a1010'), 'l': P('#d8603c'), 'm': P('#b84428'), 'd': P('#86301c'), 'p': P('#f0e0c0')})

def render_neck(it, f):
    style, C = it['style'], it['cols']
    row, cx = NECK[f]
    out = {}
    put = lambda x, y, c: out.__setitem__((x, y), c) if 0 <= x < FW and not STRAP_AT(f, x, y) else None
    # Wickel um den Hals: Zeile 12 über die ganze Halsbreite (± ein Pixel), Wolle zweilagig bis Zeile 13
    lo, hi = min(row), max(row)
    l0, h0 = max(lo, int(round(cx)) - 3), min(hi, int(round(cx)) + 3)
    for x in range(l0, h0 + 1):
        put(x, 12, C['m'] if (x + f) % 3 else C['l'])
    put(l0 - 1, 12, C['o']); put(h0 + 1, 12, C['o'])
    if style == 'wool':
        for x in range(l0, h0 + 1): put(x, 13, C['d'] if x in (l0, h0) else (C['p'] if x % 3 == 1 else C['m']))
        put(l0 - 1, 13, C['o']); put(h0 + 1, 13, C['o'])
        for x in range(l0, h0 + 1): put(x, 11, C['o']) if hx(px(base, f, x, 11)) in SKIN and f in (3, 4, 5) else None
    t = TAIL[f]
    if style == 'kerchief':
        # Dreieck vorn (die Spitze zeigt nach unten in Blickrichtung), von hinten der Knoten
        if t is not None:
            dx = int(round(cx + t[0] * 0.5))
            for y, w in ((13, 2), (14, 1)):
                for x in range(dx - w + 1, dx + w + 1): put(x, y, C['m'] if y == 13 else C['d'])
            put(dx, 13, C['p'])
        else:
            k = int(round(cx))
            put(k, 13, C['d']); put(k + 1, 13, C['m'])
    else:
        # Enden: ein Streifen vorn herunter (Seide kürzer, Wolle bis zum Gürtel), Saum in der Zweitfarbe
        if t is not None:
            x0 = int(round(cx + t[0]))
            ln = 4 if style == 'silk' else 6
            for i in range(ln):
                y = 13 + i
                for w in range(t[1] + 1):
                    put(x0 + w, y, C['p'] if i == ln - 1 else (C['l'] if w == 0 else C['d']))
                put(x0 - 1, y, C['o']) if (x0 - 1, y) not in out else None
                put(x0 + t[1] + 1, y, C['o']) if (x0 + t[1] + 1, y) not in out else None
            for w in range(t[1] + 1): put(x0 + w, 13 + ln, C['o'])
    return out

# ── Brillen: aus den Augenpixeln jeder Ansicht ──
def glasses(lens, shine, rim):
    return {'slot': 'face', 'lens': lens, 'shine': shine, 'rim': rim}
ITEMS['sunglasses'] = glasses(P('#141020'), P('#8c96b4'), P('#141020'))
ITEMS['party_shades'] = glasses(P('#c83c8c'), P('#f4b4dc'), P('#5a1440'))

def render_face(it, f):
    out = {}
    eyes = [(x, y) for y in (8, 9) for x in range(FW) if px(base, f, x, y)[3] and hx(px(base, f, x, y)) in EYES]
    if not eyes: return out
    for p in eyes: out[p] = it['lens']
    # Gläser: zusammenhängende Gruppen in Zeile 8; je Glas ein heller Lichtpunkt oben außen
    xs = sorted(x for x, y in eyes if y == 8)
    groups = []
    for x in xs:
        if groups and x == groups[-1][-1] + 1: groups[-1].append(x)
        else: groups.append([x])
    for g in groups: out[(g[0], 8)] = it['shine']
    # Steg zwischen zwei Gläsern, Bügel vom äußeren Glas bis zum Haar
    if len(groups) >= 2:
        for x in range(groups[0][-1] + 1, groups[1][0]): out[(x, 8)] = it['rim']
    for g, d in ((groups[0], -1), (groups[-1], 1)):
        x = g[0] - 1 if d < 0 else g[-1] + 1
        while 0 <= x < FW and hx(px(base, f, x, 8)) in SKIN and px(base, f, x, 8)[3]:
            out[(x, 8)] = it['rim']; x += d
    return out

# ── Kopfbedeckungen ──
# Zeichnungen: Zeilen ab Figurzeile r0 (negativ = über dem Haar), Buchstaben → Farbe; '.' leer.
# art: eine Zeichnung für alle Ansichten (rund) oder dict Ansicht → Zeichnung (0–4; 5/6/7 sind Spiegel von 3/2/1)
def hat(r0, art, cols):
    return {'slot': 'head', 'r0': r0, 'art': art, 'cols': cols}
BEANIE = [
    '.......oooo.......',
    '......opPPpo......',
    '.....oooppooo.....',
    '....oLLLLMMMMo....',
    '...oLLMMLMMMMMo...',
    '..oLMMLMMMMMMMDo..',
    '..oLMMMMMMMMMDDo..',
    '..oCcCcCcCcCcCco..',
    '..oCcCcCcCcCcCco..',
    '...oooooooooooo...']
ITEMS['beanie'] = hat(-4, BEANIE, {'o': P('#2a0c10'), 'L': P('#e05a4a'), 'M': P('#c03c34'), 'D': P('#8a2424'), 'C': P('#c03c34'), 'c': P('#8a2424'),
                                   'P': P('#f4f4f4'), 'p': P('#c8c8d4')})
STRAW = [
    '......oooooo......',
    '.....oSSsSSSo.....',
    '.....oSsSSSSo.....',
    '..ooooSSSSSSoooo..',
    '.oBBBoRRRRRRoBBBo.',
    'oBbBBBRRRRRRBBbBBo',
    'oBBbBBBbBBbBBBbBBo',
    '.oBBBBBBBBBBBBBBo.',
    '..oooooooooooooo..']
ITEMS['hattie_hat'] = hat(-4, STRAW, {'o': P('#5a3c14'), 'S': P('#ecc870'), 's': P('#fae6a0'), 'B': P('#dcb45a'), 'b': P('#b48c3c'),
                                      'R': P('#3c7a4a')})
BUCKET = [
    '......oooooo......',
    '.....oUUuUUUo.....',
    '....oUuUUUUUUo....',
    '....oUUUUUUUVo....',
    '...ooWWWWWWWWoo...',
    '..oUUUUUUUUUUUVo..',
    '.oUUuUUUUUUUUUVVo.',
    '.oVUUUUUUUUUUUUVo.',
    '..oooooooooooooo..']
ITEMS['bucket_hat'] = hat(-4, BUCKET, {'o': P('#20283c'), 'U': P('#8cb0d8'), 'u': P('#c0d8f0'), 'V': P('#5a80b0'), 'W': P('#3c5a8a')})
SOUWESTER = [
    '......oooooo......',
    '.....oYYyYYYo.....',
    '....oYyYYYYYYo....',
    '....oYYYYYYYZo....',
    '...ooYYYYYYYZoo...',
    '..oYYYYYYYYYYYZo..',
    '.oYYyYYYYYYYYYZZo.',
    'oZYYYYYYYYYYYYYYZo',
    'oZZYYYYYYYYYYYYZZo',
    '.ooZZoooooooooZZo.',
    '...oo.......oo....']
ITEMS['souwester'] = hat(-4, SOUWESTER, {'o': P('#4a3a08'), 'Y': P('#f0c83c'), 'y': P('#fae68c'), 'Z': P('#c0961c')})
# Mütze des Harbor-Cup-Stewards: weißer Deckel, marineblaues Band, goldenes Abzeichen, schwarzer Schirm — je Richtung
CAP = {
    0: ['...oooooooooooo...',
        '..oWWWwWWWWWWWWo..',
        '..oWWWWWWWWWWWVo..',
        '...oBBBBGGBBBBo...',
        '...oBBBBBBBBBBo...',
        '....oKkKKKKKKo....',
        '.....oooooooo.....'],
    1: ['...oooooooooooo...',
        '..oWWWwWWWWWWWWo..',
        '..oWWWWWWWWWWWVo..',
        '...oBBBBBBGGBBo...',
        '...oBBBBBBBBBBo...',
        '......oKkKKKKKKo..',
        '.......oooooooo...'],
    2: ['...oooooooooooo...',
        '..oWWWwWWWWWWWWo..',
        '..oWWWWWWWWWWWVo..',
        '...oBBBBBBBBBGBo..',
        '...oBBBBBBBBBBBKo.',
        '............oKkKo.',
        '.............oooo.'],
    3: ['...oooooooooooo...',
        '..oWWWwWWWWWWWWo..',
        '..oWWWWWWWWWWWVo..',
        '...oBBBBBBBBBBBo..',
        '...oBBBBBBBBBBBo..',
        '..............oo..',
        '..................'],
    4: ['...oooooooooooo...',
        '..oWWWwWWWWWWWWo..',
        '..oWWWWWWWWWWWVo..',
        '...oBBBBBBBBBBo...',
        '...oBBBBBBBBBBo...',
        '....oooooooooo....',
        '..................'],
}
ITEMS['harbor_cup_cap'] = hat(-2, CAP, {'o': P('#141020'), 'W': P('#f4f4f4'), 'w': P('#ffffff'), 'V': P('#c8c8d4'), 'B': P('#24305a'),
                                        'G': P('#f0c83c'), 'K': P('#141020'), 'k': P('#5a6478')})

def render_head(it, f):
    art = it['art']
    if isinstance(art, dict):
        mir = f in (5, 6, 7)
        rows = art[{5: 3, 6: 2, 7: 1}[f]] if mir else art[f]
        if mir: rows = [r[::-1] for r in rows]
    else:
        rows = art
    out = {}
    for i, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch == '.': continue
            out[(x, it['r0'] + i)] = it['cols'][ch]
    return out

RENDER = {'top': render_top, 'neck': render_neck, 'face': render_face, 'head': render_head}
ORDER = list(ITEMS)

def body():
    im = Image.new('RGBA', (FW * N, OH), (0, 0, 0, 0))
    im.paste(base, (0, HEAD))
    for f in range(N):
        for (x, y) in MASKS[f][1]: im.putpixel((f * FW + x, y + HEAD), (0, 0, 0, 0))
    return im
ROWS = ['body'] + ORDER

def build():
    atlas = Image.new('RGBA', (FW * N, OH * len(ROWS)), (0, 0, 0, 0))
    atlas.paste(body(), (0, 0))
    for i, id_ in enumerate(ORDER, 1):
        it = ITEMS[id_]
        for f in range(N):
            for (x, y), c in RENDER[it['slot']](it, f).items():
                yy = y + HEAD
                assert 0 <= x < FW and 0 <= yy < OH, (id_, f, x, y)
                atlas.putpixel((f * FW + x, i * OH + yy), c)
    return atlas

def compose(atlas, ids):
    """Vorschau: Grundfigur + Kleidungsstücke in Schichtfolge (wie clothes.js); ohne Oberteil das T-Shirt."""
    if not any(ITEMS[i]['slot'] == 'top' for i in ids): ids = ['tee'] + list(ids)
    im = atlas.crop((0, 0, FW * N, OH))
    for slot in ('top', 'neck', 'face', 'head'):
        for id_ in ids:
            if ITEMS[id_]['slot'] != slot: continue
            row = atlas.crop((0, ROWS.index(id_) * OH, FW * N, (ROWS.index(id_) + 1) * OH))
            im.alpha_composite(row)
    return im

if __name__ == '__main__':
    atlas = build()
    atlas.save(os.path.join(CS, 'rowan_clothes.png'), optimize=True)
    meta = {'name': 'rowan_clothes', 'sheet': 'rowan_clothes.png', 'body': 0, 'frameWidth': FW, 'frameHeight': OH,
            'headroom': HEAD, 'frames': N, 'directions': ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'],
            'slots': ['top', 'neck', 'face', 'head'],
            'items': {id_: {'row': i, 'slot': ITEMS[id_]['slot']} for i, id_ in enumerate(ORDER, 1)},
            'note': 'Erzeugt von academy/tools/clothes.py — nicht von Hand ändern. Zeile 0 = Rowan ohne Oberteil, Zeile i = Kleidungsstück, 8 Ansichten wie im Charset; '
                    'Figur im Overlay um headroom px nach unten versetzt (Platz für Hüte). Schichtfolge: body, top (Standard tee), neck, face, head.'}
    with open(os.path.join(CS, 'rowan_clothes.json'), 'w', encoding='utf-8') as fh:
        json.dump(meta, fh, ensure_ascii=False, indent=1); fh.write('\n')
    print('rowan_clothes.png:', len(ORDER), 'Kleidungsstücke ×', N, 'Ansichten')
    if '--preview' in sys.argv:
        out = sys.argv[sys.argv.index('--preview') + 1]
        sets = [['academy_jacket']] + [[i] for i in ORDER if i not in ('tee', 'academy_jacket')] + [['kalloway_gansey', 'wool_scarf', 'beanie'], ['oilskin_coat', 'souwester'],
                                               ['breton_shirt', 'sunglasses', 'bucket_hat'], ['denim_jacket', 'aurele_scarf', 'harbor_cup_cap']]
        sc, pad = 6, 2
        sheet = Image.new('RGBA', ((FW * N) * sc, (OH + pad) * sc * len(sets)), (60, 70, 90, 255))
        for k, ids in enumerate(sets):
            im = compose(atlas, ids).resize((FW * N * sc, OH * sc), Image.NEAREST)
            sheet.alpha_composite(im, (0, k * (OH + pad) * sc))
        sheet.save(out)
        print('Vorschau:', out)
