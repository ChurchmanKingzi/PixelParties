#!/usr/bin/env python3
"""Kleidung für Rowans Charset: erzeugt die Overlay-Sheets aller Kleidungsstücke in acht Richtungen.

Aufruf (aus dem Repo-Wurzelverzeichnis):  python3 academy/tools/clothes.py [--preview <png>] [--only <präfix,…>]
(--only erzeugt nur die Layer mit diesen Präfixen neu, z. B. --only bag_; die übrigen bleiben, wie sie sind)

Liest  public/academy/assets/charsets/rowan.png        (Spielerfigur, graues T-Shirt, 8 Ansichten à 18×31)
       public/academy/assets/charsets/rowan_jacket.png (dieselbe Figur in der roten Academy-Jacke)
Schreibt public/academy/assets/clothes/<id>.png    (ein Layer je Stück: 8 Ansichten nebeneinander, sonst durchsichtig;
                                                    dazu body, tee_solo, academy_jacket, hair_default)
         public/academy/assets/clothes/index.json  (Maße, Liste aller Layer im Ordner; die Laufzeit lädt nur, was gebraucht wird)
Von Hand gezeichnete Stücke: <id>.png in derselben Größe (8 × 18 breit, 3 × 38 hoch: Stand, linker, rechter Fuß vor; in den
Schritt-Zeilen 1 px tiefer) in den Ordner legen, Eintrag in CAT (clothes.js),
dann  python3 academy/tools/clothes.py --index  (nimmt sie in index.json auf, ohne etwas neu zu erzeugen).

Frisuren (Spielgestalter 7.12.2026): body ist Rowan mit Glatze (rowan_bald_walk.png, academy/tools/rowan_bald.py), die Frisur ein
eigener Layer im Slot hair, über Jacke und Oberteil (lange Haare fallen über den Rücken), unter Schal, Brille und Hut.
hair_default sind genau seine Original-Locken (sie teilen kein Pixel mit Jacke, Oberteil oder Schal: body + hair_default ergibt
pixelgenau den alten Rowan). Die weiteren Frisuren hair_<id> zeichnet academy/tools/hair.py.

Taschen (Spielgestalter 7.12.2026): Die Grundfiguren sind ohne Rowans Umhängetasche (academy/tools/rowan_nobag.py); sie ist der
Layer bag_default im Slot bag (über Jacke und Oberteil, unter Frisur, Hals, Augen und Kopf), die weiteren Taschen bag_<id> zeichnet
academy/tools/bags.py. body + tee_solo/academy_jacket + bag_default + hair_default ergibt im Stand pixelgenau das Original (geprüft).

Hosen und Schuhe (Spielgestalter 7.12.2026): Slots legs und feet, academy/tools/legs.py. Sie färben Rowans eigene Hose und Schuhe
(Teil von body) je Frame um und liegen direkt über body, unter T-Shirt bzw. Jacke; ohne Stück trägt er seine eigenen.

Weitere Stücke (Spielgestalter 7.12.2026, „einen Haufen davon“): Hüte in academy/tools/hats.py, Halsstücke und Gesichts-Accessoires
in academy/tools/accessories.py (Zeichenraster wie die Hüte; Umhänge wie Stola und Boa zeichnet render_drape), Taschen in bags.py.
Hüte mit Teilen neben dem Kopf (Flügel, Hörner) blenden Haar nur unter der eigentlichen Mütze aus, Stücke auf dem Haar (Blumenkranz,
Kopfhörer, Heiligenschein) gar nicht: index.json › clip (clip_lows), die Laufzeit liest es (clothes.js, hatLow).

Ansichten (Reihenfolge wie im Charset): 0 S, 1 SE, 2 E, 3 NE, 4 N, 5 NW, 6 W, 7 SW. Jede Ansicht ist eigens erzeugt.

Schuluniform: Ab der Ausgabe trägt Rowan IMMER die rote Competitive-Play-Jacke (Zeile academy_jacket, ohne Hemd/Krawatte).
Oberteile (Slot top) sind dann, was er DARUNTER trägt: sie füllen genau die Hemd- und Krawattenpixel der Jacke (vorn der
Ausschnitt, seitlich ein Streifen, hinten der Kragenrand im Nacken; Standard: uniform_shirt = weißes Hemd mit Krawatte).
Vor der Ausgabe gibt es nur das graue T-Shirt (tee_solo, Rowans Originalpixel).

Malweise (wie die Karte, academy/tools/mapgen/pal.py): Farbrampen dunkel → hell mit Farbverschiebung (Schatten zum Blau,
Licht zum Gelb), Licht von oben rechts (Spielgestalter 7.12.2026, wie in seinen eigenen Pixeleien), 2×2-Schachbrett-Dither zwischen zwei Tönen, 1 px Umriss. Hüte sind aus Teilflächen
gezeichnet (Krone, Band, Krempe …), die der Schattierer als Kuppel, Zylinder oder Scheibe beleuchtet; dazu Stoffstrukturen
(Rippen, Strohgeflecht, Steppnaht, Strick, Fransen). Alle Farben rasten auf die Spiel-Palette (data/palette.json) ein.
Über dem Kopf ist HEAD px Platz (Hüte; 7 Zeilen, damit auch hohe Stücke Platz haben); die Laufzeit
(academy/src/clothes.js) liest ihn aus index.json, legt die Layer übereinander und schneidet ihn ab, wenn nichts hineinragt.
"""
import json, os, sys, math
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CS = os.path.join(ROOT, 'public', 'academy', 'assets', 'charsets')
FW, FH, HEAD, N = 18, 31, 7, 8
PH = 3                      # Laufphasen (Zeilen): 0 Stand, 1 linker Fuß vor, 2 rechter Fuß vor
BOB = (0, 1, 1)             # in Schritt-Frames sitzt der Oberkörper 1 px tiefer (academy/tools/rowan_walk.py)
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
def RAMP(*hexes):
    """Farbrampe dunkel → hell, eingerastet; gleiche Nachbarn nach dem Einrasten fallen weg."""
    out = []
    for h in hexes:
        c = P(h)
        if not out or out[-1] != c: out.append(c)
    return out
def tone(ramp, t, x, y):
    """Ton einer Rampe an der Stelle t (0 … len-1), zwischen zwei Tönen im 2×2-Schachbrett gedithert."""
    t = max(0.0, min(len(ramp) - 1.0, t)); i = int(t); fr = t - i
    if i >= len(ramp) - 1: return ramp[-1]
    if fr < 0.3: return ramp[i]
    if fr > 0.7: return ramp[i + 1]
    return ramp[i + 1] if (x + y) % 2 == 0 else ramp[i]

# Lauf-Charsets (rowan_walk.py): Raster 8 Richtungen × 3 Phasen. Frame k = Phase·8 + Richtung; k < 8 sind die Standbilder.
# Alle ohne Umhängetasche (academy/tools/rowan_nobag.py; die Tasche ist der Layer bag_default, Slot bag)
base = Image.open(os.path.join(CS, 'rowan_nobag_walk.png')).convert('RGBA')
jack = Image.open(os.path.join(CS, 'rowan_jacket_nobag_walk.png')).convert('RGBA')
# Glatze (academy/tools/rowan_bald.py): Grundfigur des Layers body; die Locken sind der Layer hair_default
bald = Image.open(os.path.join(CS, 'rowan_bald_nobag_walk.png')).convert('RGBA')
assert base.size == (FW * N, FH * PH) and jack.size == base.size and bald.size == base.size, 'Charset-Größe unerwartet (erst academy/tools/rowan_walk.py)'
px = lambda im, f, x, y: im.getpixel(((f % N) * FW + x, (f // N) * FH + y)) if 0 <= x < FW and 0 <= y < FH else (0, 0, 0, 0)
hx = lambda c: '#%02x%02x%02x' % c[:3]
def cls(im, f, x, y):
    c = px(im, f, x, y)
    return hx(c) if c[3] else None

# Farbklassen des Charsets
SKIN = {'#a85c50', '#dc9c78', '#f2c49c', '#ffe2c4'}
EYES = {'#1f72ff', '#fbf4e6', '#cfcad6', '#113d88'}
PANTS = {'#121226', '#25243e', '#3a3d5c'}
HAIR = {'#1e120c', '#3a2618', '#86603a', '#b08a58', '#5c3e24'}
TEE = {'#6c6c6c', '#e6e6e6', '#b8b8b8', '#999999'}
JACKET = {'#240105', '#7d0715', '#610003', '#4f080c'}
# Hemd/Krawatte unter der Jacke: Rolle je Farbe (c Kragen/Hemd hell, s Hemd im Schatten, t Krawatte, u Krawatte unten)
UNDER = {'#e6e6e6': 'c', '#b8b8b8': 's', '#262840': 't', '#363a58': 'u'}

def h32(*a):
    """feste Pseudozufallszahl je Pixel (Muster sehen in jedem Bau gleich aus)"""
    v = 2166136261
    for n in a:
        v = ((v ^ (n & 0xffffffff)) * 16777619) & 0xffffffff
    return v

# Masken je Ansicht
def masks(f):
    tee, jk, under = {}, {}, {}
    for y in range(FH):
        for x in range(FW):
            b, j = cls(base, f, x, y), cls(jack, f, x, y)
            if b in TEE: tee[(x, y)] = b
            if j in JACKET: jk[(x, y)] = j
            if j in UNDER: under[(x, y)] = UNDER[j]
    return tee, jk, under
MASKS = [masks(k) for k in range(N * PH)]
# Mitte des Ausschnitts je Ansicht (für Licht von rechts / Knopfleiste)
def under_cx(f):
    u = MASKS[f][2]
    return sum(x for x, y in u) / len(u) if u else FW / 2

ITEMS = {}

# ══════════ Oberteile ══════════
# Vor der Jacke: das graue T-Shirt (Originalpixel). Danach: die Jacke ohne Hemd + ein Stück darunter.
ITEMS['tee_solo'] = {'slot': 'base'}
# Frisur: Rowans Locken genau aus dem Original (je Frame, sie wippen mit); weitere Frisuren im Slot hair
ITEMS['hair_default'] = {'slot': 'hair'}
def render_hair_default(f):
    return {(x, y): px(base, f, x, y) for y in range(FH) for x in range(FW) if cls(base, f, x, y) in HAIR}
ITEMS['academy_jacket'] = {'slot': 'base'}
# Gemeinsam ist, was T-Shirt- und Jacken-Fassung gleich haben (Kopf, Hose, Schuhe …): das trägt body. Alles andere gehört zur
# Grundfigur — auch Arme und Hände, denn beim Gehen schwingt im T-Shirt der ganze nackte Unterarm, in der Jacke nur die Hand
# (sonst ragte der Unterarm aus body neben dem Ärmel heraus). Den Ausschnitt unter der Jacke füllt das Oberteil (Slot top).
def shared(f, x, y):
    b = cls(base, f, x, y)
    return b is not None and b == cls(jack, f, x, y) and b not in TEE and (x, y) not in MASKS[f][2]
def render_tee_solo(f):
    return {(x, y): px(base, f, x, y) for y in range(FH) for x in range(FW) if cls(base, f, x, y) and not shared(f, x, y)}
def render_jacket(f):
    return {(x, y): px(jack, f, x, y) for y in range(FH) for x in range(FW)
            if cls(jack, f, x, y) and not shared(f, x, y) and (x, y) not in MASKS[f][2]}

# under(fn): fn(x, y, f, role, ctx) → Farbe. ctx: u (–1 links … 1 rechts im Ausschnitt), top (oberste Zeile des Ausschnitts)
def under(fn, neck=None):
    return {'slot': 'top', 'fn': fn, 'neck': neck}
def ctx_of(f):
    u = MASKS[f][2]
    if not u: return None
    xs = [x for x, y in u]; ys = [y for x, y in u]
    return {'cx': under_cx(f), 'w': max(1, (max(xs) - min(xs)) / 2), 'top': min(ys), 'bot': max(ys), 'back': f in (3, 4, 5)}
def shade_u(x, y, c, k=0.6):
    """Licht von rechts oben: rechts heller, nach unten dunkler"""
    return k * (x - c['cx']) / c['w'] - 0.12 * (y - c['top'])

ITEMS['uniform_shirt'] = under(lambda x, y, f, r, c: px(jack, f, x, y))
TEE_R = RAMP('#4a4c5c', '#7c7e8c', '#a6a8b2', '#cacbd0', '#e8e8e8')
def f_tee(x, y, f, r, c):
    t = 2.6 + shade_u(x, y, c) + (0.9 if y == c['top'] else 0)
    return tone(TEE_R, t, x, y)
ITEMS['tee'] = under(f_tee)
BRE_W = RAMP('#a8acbc', '#d4d6e0', '#f0f0f4', '#fcfcf8'); BRE_N = RAMP('#141c3c', '#22305e', '#32468a')
def f_breton(x, y, f, r, c):
    s = shade_u(x, y, c)
    if y % 2 == 0 and y != c['top']: return tone(BRE_N, 1.4 + s, x, y)
    return tone(BRE_W, 2.2 + s, x, y)
ITEMS['breton_shirt'] = under(f_breton)
GAN = RAMP('#0e1428', '#1a2648', '#26386a', '#34508c', '#4a6aa8')
def f_gansey(x, y, f, r, c):
    t = 2.2 + shade_u(x, y, c)
    if y == c['top']: return tone(GAN, t + 1.2, x, y) if x % 2 else tone(GAN, t + 0.3, x, y)   # Rippenbund am Hals
    t += -0.7 if (x + (y // 2)) % 2 else 0.2                                                     # Strick: versetzte Maschen
    return tone(GAN, t, x, y)
ITEMS['kalloway_gansey'] = under(f_gansey)
CARD = RAMP('#10301c', '#1c4a2a', '#2c6a3c', '#44904e', '#6cb064'); WHT = RAMP('#a8acbc', '#d4d6e0', '#f4f4f0')
def f_cardigan(x, y, f, r, c):
    s = shade_u(x, y, c)
    if r in ('t', 'u'): return tone(WHT, 1.6 + s, x, y)                                         # weißes Shirt im V
    if r == 's' and (y - c['top']) % 3 == 1 and not c['back']: return P('#e0c48c')               # Knöpfe
    return tone(CARD, (3.0 if r == 'c' else 2.1) + s + (-0.6 if (x + y) % 2 and r == 's' else 0), x, y)
ITEMS['green_cardigan'] = under(f_cardigan)
SMK = RAMP('#6a5a40', '#9c8a66', '#c4b28c', '#e0d2b0', '#f2e8d0')
PAINTS = [P('#d23c3c'), P('#3c6ed2'), P('#f0c83c'), P('#3caa5a'), P('#c85ab4')]
def f_smock(x, y, f, r, c):
    if h32(x, y, f, 7) % 100 < 16 and y != c['top']: return PAINTS[h32(x, y, f, 3) % len(PAINTS)]
    return tone(SMK, 2.6 + shade_u(x, y, c) + (0.6 if y == c['top'] else 0) - (0.8 if r in ('t', 'u') else 0), x, y)
ITEMS['ilse_smock'] = under(f_smock)
WC = RAMP('#0c0a14', '#1c1a26', '#2c2a38', '#403e50'); RED = RAMP('#5a1418', '#8c2226', '#c03a34', '#e05a48')
PIN = RAMP('#5a6478', '#9ba3ca', '#e6e8f0')
def f_waistcoat(x, y, f, r, c):
    s = shade_u(x, y, c)
    if r == 'c': return tone(RED, 2.4 + s, x, y)                                                 # rotes Hemd: Kragen
    v = h32(x, y, f, 11) % 100
    if v < 18 and y > c['top']: return PIN[2] if v < 9 else PIN[1]                               # Sicherheitsnadeln
    return tone(WC, 1.8 + s + (0.6 if (x + y) % 3 == 0 else 0), x, y)
ITEMS['tinka_pin_jacket'] = under(f_waistcoat)
DEN = RAMP('#1a2a4c', '#2c4a7c', '#4a70a8', '#6e94c8', '#a0bce0')
def f_denim(x, y, f, r, c):
    s = shade_u(x, y, c)
    if r in ('t', 'u'):                                                                          # Knopfleiste
        return P('#d8d0c0') if (y - c['top']) % 3 == 2 and x % 2 == 0 else tone(DEN, 1.3 + s, x, y)
    return tone(DEN, (3.4 if r == 'c' else 2.4) + s + (0.5 if (x + y) % 2 == 0 and r == 's' else 0), x, y)   # Köper
ITEMS['denim_shirt'] = under(f_denim)
ROLL = RAMP('#7a6a50', '#a8987a', '#cfc2a4', '#e8dec6', '#f8f2e2')
def f_roll(x, y, f, r, c):
    t = 2.6 + shade_u(x, y, c)
    return tone(ROLL, t + (-0.8 if x % 2 else 0.3), x, y)                                         # Rippen senkrecht
def neck_roll(f):
    """Rollkragen: deckt den Hals (Zeile 12, von hinten auch 11) bis an den Kragen der Jacke"""
    out = {}
    for y in ((11, 12) if f in (3, 4, 5) else (12,)):
        xs = [x for x in range(FW) if cls(base, f, x, y) in SKIN]
        if not xs: continue
        cx, w = sum(xs) / len(xs), max(1, (max(xs) - min(xs)) / 2)
        for x in xs: out[(x, y)] = tone(ROLL, 2.8 + 0.7 * (x - cx) / w + (-0.8 if x % 2 else 0.3) + (0.4 if y == 11 else 0), x, y)
    return out
ITEMS['rollneck'] = under(f_roll, neck=neck_roll)

# Einfache Knopfhemden in zwölf klar verschiedenen Farben (Spielgestalter 7.12.2026: „ein Dutzend Hemden … sehr billig als
# Optionen in der Boutique“): Kragen heller, Knopfleiste in der Mitte (wo sonst die Krawatte sitzt) mit Knöpfen jede dritte Zeile
SHIRTS = {
    'red':      (('#5a0a14', '#8a1420', '#c42a30', '#e85a4a', '#f8907a'), '#f8f8f4'),
    'orange':   (('#6a2a10', '#a8501c', '#e07a2c', '#f0a83c', '#f8d078'), '#f8f8f4'),
    'yellow':   (('#6a5a10', '#a88a10', '#e0b820', '#f8dc50', '#fcf09c'), '#5a3c08'),
    'lime':     (('#2a4a10', '#4a7a1c', '#7ab42c', '#a8dc4a', '#d4f08c'), '#1c2410'),
    'green':    (('#0c2a1c', '#164a2a', '#26703a', '#3a9a4a', '#6cc06c'), '#f8f8f4'),
    'teal':     (('#06262a', '#0c4a4a', '#14786e', '#22a890', '#6cd8c0'), '#f8f8f4'),
    'sky':      (('#2c4a7c', '#4a70a8', '#6e94c8', '#a0bce0', '#d0e0f4'), '#f8f8f4'),
    'royal':    (('#0e1430', '#1c2a70', '#2c44a8', '#4a6ad8', '#8aa0f0'), '#f8f8f4'),
    'lavender': (('#3a2a5a', '#5a4a8a', '#8a78bc', '#b8a8e0', '#e0d4f8'), '#f8f8f4'),
    'pink':     (('#6a1448', '#a8287a', '#dc50a4', '#f088c4', '#fcc8e4'), '#f8f8f4'),
    'black':    (('#06060c', '#14141e', '#24243a', '#3c3c5c', '#5a5a7a'), '#b9bfcc'),
    'white':    (('#8c93a6', '#b9bfcc', '#dfe3ea', '#f8f8f4', '#ffffff'), '#5a6070'),
}
def shirt(ramp, button):
    R, B = RAMP(*ramp), P(button)
    def fn(x, y, f, r, c):
        s = shade_u(x, y, c)
        if r == 'c': return tone(R, 3.3 + s, x, y)                                                  # Kragen
        if r in ('t', 'u'):                                                                          # Knopfleiste
            if not c['back'] and (y - c['top']) % 3 == 2 and x % 2 == 0: return B
            return tone(R, 2.0 + s, x, y)
        return tone(R, 2.5 + s, x, y)
    return under(fn)
for _k, (_r, _b) in SHIRTS.items(): ITEMS['shirt_' + _k] = shirt(_r, _b)
# Nur im Campus Store (Spielgestalter 14.12.2026): Academy-Marine mit Gold
ITEMS['campus_shirt'] = shirt(('#0a1030', '#16245c', '#24408c', '#3c64bc', '#7a9ae0'), '#fad54a')

def render_under(it, f):
    c = ctx_of(f); out = {}
    if c:
        for (x, y), r in MASKS[f][2].items(): out[(x, y)] = it['fn'](x, y, f, r, c)
    if it.get('neck'): out.update(it['neck'](f))
    return out

# ══════════ Hals ══════════
def neck_info(f):
    skin = [x for x in range(FW) if cls(base, f, x, 12) in SKIN]
    cx = sum(skin) / len(skin)
    row = [x for x in range(FW) if (cls(base, f, x, 12) in SKIN | TEE) or (cls(jack, f, x, 12) in JACKET | set(UNDER))]
    return row, cx
NECK = [neck_info(f) for f in range(N)]
# Enden je Ansicht: (Versatz zur Halsmitte, Breite-1); von hinten keine
TAIL = {0: (1, 1), 1: (2, 1), 2: (2, 0), 3: None, 4: None, 5: None, 6: (-3, 0), 7: (-2, 1)}
def neckwear(style, ramp, accent, outline, stripe=None):
    """stripe: zweite Rampe für Ringel (Schal der Academy-Häuser): quer über die Enden, längs über das Band"""
    return {'slot': 'neck', 'style': style, 'ramp': ramp, 'acc': accent, 'o': outline, 'stripe': stripe}
ITEMS['wilf_neckerchief'] = neckwear('kerchief', RAMP('#4a0c14', '#7a1820', '#a82828', '#d03c34', '#ec6a50'), P('#f4f0e4'), P('#2a0a10'))
ITEMS['aurele_scarf'] = neckwear('silk', RAMP('#0a2a30', '#14484c', '#1f6f6a', '#2f968a', '#6ccab4'), RAMP('#8a5a14', '#d0a030', '#f6dc78'), P('#08181c'))
ITEMS['campus_scarf'] = neckwear('wool', RAMP('#0a1030', '#16245c', '#24408c', '#3c64bc', '#7a9ae0'), RAMP('#b6761a', '#f29a3e', '#fad54a', '#f7f7ad'), P('#060a1c'))
ITEMS['wool_scarf'] = neckwear('wool', RAMP('#4a1410', '#7a2a1a', '#a84426', '#cc6434', '#e8925a'), RAMP('#b0987a', '#e2d2b4', '#f6eedc'), P('#2a0c08'))

def render_neck(it, f):
    st, Rm, A, O = it['style'], it['ramp'], it['acc'], it['o']
    row, cx = NECK[f]
    out = {}
    def put(x, y, c):
        if 0 <= x < FW: out[(x, y)] = c
    # Band um den Hals (Spielgestalter 7.12.2026: breiter): zwei Lagen, die Wolle drei; je Zeile bis an den Umriss der Figur,
    # höchstens hw px zu jeder Seite der Halsmitte, die unteren Lagen eine Spalte breiter (der Schal liegt auf den Schultern)
    rows = (12, 13, 14) if st == 'wool' else (12, 13)
    hw = 4.5 if st == 'wool' else 4
    k = int(round(cx))
    for i, y in enumerate(rows):
        ext = [x for x in range(FW) if (cls(base, f, x, y) or cls(jack, f, x, y)) and cls(base, f, x, y) not in HAIR]
        if not ext: continue
        l0 = max(min(ext), int(math.floor(cx - hw - (1 if i else 0)))); h0 = min(max(ext), int(math.ceil(cx + hw + (1 if i else 0))))
        w = max(1, (h0 - l0) / 2); mid = (l0 + h0) / 2
        for x in range(l0, h0 + 1):
            u = (x - mid) / w
            t = 2.7 + 0.9 * u - 0.7 * i                                     # rechts hell, untere Lagen im Schatten
            if (x + 2 * y + f) % 4 == 0: t -= 1.1                            # Falte: schräg gedrehter Stoff
            if st == 'silk' and abs(u - 0.4) < 0.25 and i == 0: t += 1.2    # Seidenglanz
            if st == 'wool' and (x + y) % 2 == 0: t -= 0.4                   # Wolle: feine Struktur
            if i == len(rows) - 1 and not (l0 < x < h0): t -= 0.6            # Ecken der untersten Lage: Rundung
            put(x, y, tone(it['stripe'] if it.get('stripe') and (x // 2) % 2 == 0 else Rm, t, x, y))
        if min(ext) < l0: put(l0 - 1, y, O)
        if max(ext) > h0: put(h0 + 1, y, O)
    yb = rows[-1] + 1                                                        # unter dem Band: Umriss bzw. Enden
    for x in range(FW):
        if (x, rows[-1]) in out and out[(x, rows[-1])] != O and (cls(base, f, x, yb) or cls(jack, f, x, yb)) and cls(base, f, x, yb) not in SKIN: put(x, yb, O)
    if f in (3, 4, 5):                                                       # von hinten: Wickel über dem Nacken
        for x in range(l0, h0 + 1):
            if cls(base, f, x, 11) in SKIN: put(x, 11, tone(Rm, 1.8 - 0.6 * (x - mid) / w, x, 11))
    t = TAIL[f]
    if st == 'kerchief':
        if t is not None:
            dx = int(round(cx + t[0] * 0.5))
            y0 = yb                                                          # Zipfel unter dem Band
            for y, ws in ((y0, (dx - 1, dx, dx + 1)), (y0 + 1, (dx, dx + 1)), (y0 + 2, (dx,))):
                for x in ws: put(x, y, tone(Rm, 2.4 + 0.8 * (x - dx) - 0.5 * (y - y0), x, y))
            put(dx - 2, y0, O); put(dx + 2, y0, O); put(dx - 1, y0 + 1, O); put(dx + 2, y0 + 1, O); put(dx - 1, y0 + 2, O); put(dx + 1, y0 + 2, O); put(dx, y0 + 3, O)
            put(dx, y0, A); put(dx + 1, y0 + 1, A)                          # Tupfen
        else:
            y0 = yb                                                          # Knoten im Nacken, Zipfel nach unten
            put(k, y0, Rm[1]); put(k + 1, y0, Rm[2]); put(k, y0 + 1, Rm[1]); put(k - 1, y0, O); put(k + 2, y0, O); put(k + 1, y0 + 1, O); put(k, y0 + 2, O)
    else:
        if t is not None:
            x0 = int(round(cx + t[0])); ln = 4 if st == 'silk' else 5; wd = t[1] + 1
            for i in range(ln):
                y = yb + i
                for k in range(wd):
                    tt = 2.8 - 1.2 * (wd - 1 - k) / max(1, wd - 1) * (1 if wd > 1 else 0) - 0.15 * i - (0.9 if (y + k) % 3 == 0 and st == 'wool' else 0)
                    if st == 'silk' and i == 1 and k == wd - 1: tt += 1.0
                    c = tone(it['stripe'] if it.get('stripe') and (i // 2) % 2 == 1 else Rm, tt, x0 + k, y)
                    if i == ln - 1: c = tone(A, 1.6 - (wd - 1 - k) * 0.8, x0 + k, y)     # Saum in der Zweitfarbe
                    put(x0 + k, y, c)
                if (x0 - 1, y) not in out: put(x0 - 1, y, O)
                if (x0 + wd, y) not in out: put(x0 + wd, y, O)
            fy = yb + ln
            if st == 'wool':                                                 # Fransen
                for k in range(wd): put(x0 + k, fy, A[0] if k % 2 == 0 else O)
                put(x0 + (0 if wd == 1 else 1), fy + 1, A[0]) if wd > 1 else None
            else:
                for k in range(wd): put(x0 + k, fy, O)
    return out

# Umhänge (Spielgestalter 7.12.2026: „eine richtige Stola“): breit über beide Schultern, vorn zwei lange Enden; dazu Federboa,
# Halskrause und Blumenkette. drape(stil, rampe, zweitfarbe, umriss); Enden je Ansicht (Spalte, Breite) für 0/1/2, 7/6 gespiegelt.
DRAPE_TAILS = {0: [(4, 3), (11, 3)], 1: [(6, 2), (12, 2)], 2: [(10, 2)]}
BOA_TAILS = {0: [(5, 1), (12, 1)], 1: [(6, 1), (13, 1)], 2: [(11, 1)]}
def drape(style, ramp, accent, outline, length=7):
    return {'slot': 'neck', 'drape': style, 'ramp': ramp, 'acc': accent, 'o': outline, 'len': length}
def drape_tails(f, tab=DRAPE_TAILS):
    if f in tab: return tab[f]
    if f in (6, 7): return [(FW - x - w, w) for x, w in tab[{6: 2, 7: 1}[f]]]
    return []
def front_x(f, l0, h0, cx):
    return {0: cx, 1: cx + 1, 7: cx - 1, 2: h0 - 1, 6: l0 + 1}.get(f)
def render_drape(it, f):
    st, Rm, A, O = it['drape'], it['ramp'], it['acc'], it['o']
    row, cx = NECK[f]
    out = {}
    def put(x, y, c):
        if 0 <= x < FW and -HEAD <= y < FH: out[(x, y)] = c
    def on_fig(x, y): return (cls(base, f, x, y) or cls(jack, f, x, y)) and cls(base, f, x, y) not in HAIR
    if st == 'lei':                                                           # Blumenkette: Blüten (2×2) auf einem Bogen
        ext = [x for x in range(FW) if on_fig(x, 12)]
        l0, h0 = min(ext), max(ext); fx = front_x(f, l0, h0, cx)
        petals = [RAMP('#a83a6a', '#e87a9a', '#fcc4d4'), RAMP('#c4501a', '#f08a34', '#fcc47a'), RAMP('#b9bfcc', '#f8f8f4', '#ffffff')]
        for i, x in enumerate(range(l0, h0, 2)):
            if fx is None: y = 12
            else:
                w = max(1.0, (h0 - l0) / 2)
                y = 12 + int(round(3 * max(0.0, 1 - ((x + 0.5 - fx) / w) ** 2))) if f in (0, 1, 7) else 12 + int(round(3 * (x - l0) / max(1, h0 - l0) if f == 2 else 3 * (h0 - x) / max(1, h0 - l0)))
            pr = petals[i % 3]
            hi, md, lo = pr[-1], pr[len(pr) // 2], pr[0]
            put(x, y, hi if len(pr) > 2 else md); put(x + 1, y, hi); put(x, y + 1, md); put(x + 1, y + 1, A[0] if (i + f) % 2 else lo)
        return out
    rows = {'ruff': (11, 12, 13), 'boa': (12, 13)}.get(st, (12, 13, 14))
    for i, y in enumerate(rows):
        ext = [x for x in range(FW) if on_fig(x, y)]
        if st == 'ruff':                                                      # Halskrause: rund um den Hals, gefältelt
            ext = [x for x in range(FW) if on_fig(x, y) or abs(x + 0.5 - cx) <= 5]
            ext = [x for x in ext if abs(x + 0.5 - cx) <= 5.5]
        if st == 'boa':                                                       # Boa: um den Hals, nicht über die Schultern
            ext = [x for x in ext if abs(x + 0.5 - cx) <= 4.0 + i]
        if not ext: continue
        l0, h0 = min(ext), max(ext); w = max(1.0, (h0 - l0) / 2); mid = (l0 + h0) / 2
        for x in range(l0, h0 + 1):
            u = (x - mid) / w
            if st == 'ruff':
                t = 3.4 + 0.6 * u - 0.3 * i + (-0.7 if (x + i) % 2 else 0.4)
            elif st == 'boa':
                t = 2.6 + 0.8 * u - 0.4 * i + (0.7 if h32(x, y, f, 1) % 3 == 0 else -0.3 if h32(x, y, f, 2) % 3 == 0 else 0)
            else:
                t = 2.6 + 0.9 * u - 0.5 * i
                if st == 'stole' and i == 0 and abs(u - 0.45) < 0.2: t += 1.0       # Samtglanz
            c = tone(Rm, t, x, y)
            if st == 'ermine' and i == 1 and (x + f) % 4 == 1 and l0 < x < h0: c = A[0]   # Hermelin: schwarze Schwänzchen
            put(x, y, c)
        if f in (3, 4, 5) and st != 'ruff':                                   # von hinten auch über dem Nacken
            for x in range(l0, h0 + 1):
                if cls(base, f, x, rows[0] - 1) in SKIN: put(x, rows[0] - 1, tone(Rm, 1.8 + 0.6 * (x - mid) / w, x, rows[0] - 1))
    if st == 'boa':                                                           # Federn: flauschiger Rand oben und unten
        for (x, y) in list(out):
            for dy in (-1, 1):
                q = (x, y + dy)
                if q not in out and h32(x, y, f, dy) % 3 == 0: put(x, y + dy, tone(Rm, 2.0 + (h32(x, f) % 3) * 0.5, x, y + dy))
    yb = rows[-1] + 1
    tails = [] if st == 'ruff' else drape_tails(f, BOA_TAILS if st == 'boa' else DRAPE_TAILS)
    ln = it['len']
    for x0, wd in tails:
        for i in range(ln):
            y = yb + i
            for k in range(wd):
                tt = 2.7 + 0.9 * (k - (wd - 1) / 2) / max(1, wd - 1) - 0.12 * i
                c = tone(Rm, tt, x0 + k, y)
                if st == 'ermine' and i % 3 == 1 and k == (i // 3) % wd: c = A[0]
                if st == 'stole' and i == ln - 1: c = tone(A, 1.5 + k * 0.5, x0 + k, y)   # Goldborte
                if st == 'boa' and h32(x0 + k, y, f) % 4 == 0: c = tone(Rm, 3.4, x0 + k, y)
                put(x0 + k, y, c)
            if st == 'boa':                                                   # Federn ragen seitlich heraus
                if h32(x0, y, f, 7) % 2: put(x0 - 1, y, tone(Rm, 1.8, x0 - 1, y))
                if h32(x0 + wd, y, f, 8) % 2: put(x0 + wd, y, tone(Rm, 2.6, x0 + wd, y))
        fy = yb + ln
        if st == 'stole':                                                     # Fransen
            for k in range(wd): put(x0 + k, fy, A[1] if (k + f) % 2 == 0 else O)
    # Umriss rund um das Ganze, aber nicht über Haut oben (Hals, Kinn)
    body = dict(out)
    for (x, y) in body:
        for dx, dy in ((1, 0), (-1, 0), (0, 1)):
            q = (x + dx, y + dy)
            if q in out or not (0 <= q[0] < FW): continue
            if st == 'boa' and q[1] < yb + ln: continue                       # Federn: Umriss nur unten an den Enden
            if cls(base, f, q[0], q[1]) in SKIN | EYES and q[1] < 16: continue
            if st != 'ruff' and q[1] < FH and not (cls(base, f, q[0], q[1]) or cls(jack, f, q[0], q[1])) and dy == 0 and q[1] < yb: continue
            put(q[0], q[1], O)
    return out

# ══════════ Brillen ══════════
def glasses(lens, shine, rim):
    return {'slot': 'face', 'lens': lens, 'shine': shine, 'rim': rim}
ITEMS['sunglasses'] = glasses(RAMP('#0c0a14', '#1c2234', '#2c3a58'), P('#c8d4f0'), P('#12101f'))
ITEMS['party_shades'] = glasses(RAMP('#6a1448', '#a8287a', '#dc50a4'), P('#fcd8ec'), P('#3c0c2c'))

def render_face(it, f):
    out = {}
    eyes = [(x, y) for y in (8, 9) for x in range(FW) if cls(base, f, x, y) in EYES]
    if not eyes: return out
    L = it['lens']
    for x, y in eyes: out[(x, y)] = L[1] if y == 8 else L[0]               # Glas: oben heller (Himmel), unten dunkel
    xs = sorted(x for x, y in eyes if y == 8)
    groups = []
    for x in xs:
        if groups and x == groups[-1][-1] + 1: groups[-1].append(x)
        else: groups.append([x])
    for g in groups:
        out[(g[-1], 8)] = it['shine']                                        # Lichtpunkt oben rechts
        if len(g) > 1: out[(g[0], 9)] = L[2]                                # Spiegelung unten links
    if len(groups) >= 2:
        for x in range(groups[0][-1] + 1, groups[1][0]): out[(x, 8)] = it['rim']
    for g, d in ((groups[0], -1), (groups[-1], 1)):
        x = g[0] - 1 if d < 0 else g[-1] + 1
        while 0 <= x < FW and cls(base, f, x, 8) in SKIN:
            out[(x, 8)] = it['rim']; x += d
    return out

# ══════════ Kopfbedeckungen ══════════
# Zeichnung aus Teilflächen: Buchstabe → Fläche {ramp, base, amp, kind, tex}; feste Farben als Fläche mit 'fix'.
# kind: dome (Kuppel), band (Zylinder: rechts hell), brim (Krempe von oben; die unterste Zeile je Spalte ist die Unterseite),
#       flat. tex: rib (senkrechte Rippen), weave (Strohgeflecht), stitch (Steppnähte), knit. Umriss automatisch (1 px).
# art: eine Zeichnung für alle Ansichten oder dict Ansicht 0–4 → Zeichnung (5/6/7 sind gespiegelte 3/2/1).
# y0: Zeile der ersten Rasterzeile (Spielgestalter 7.12.2026: Hüte sitzen auf dem Kopf, nicht auf dem Haar). Rowans Schädel beginnt
# bei y = 2 (Umriss), die Locken bei y = 0, die Brauen liegen bei y = 7; ein Mützenrand gehört etwa auf y = 4–5. Haar über dem Hut
# blendet die Laufzeit aus (je Spalte bis zum untersten Hutpixel; clothes.js, compose).
def hat(art, regions, outline, y0, noclip='', onhair=False, slot='head'):
    """noclip: Flächen, die das Haar darunter NICHT ausblenden (Flügel, Hörner, Propeller …); onhair: das ganze Stück liegt auf
    dem Haar (Blumenkranz, Haarreif, Kopfhörer, Heiligenschein) und blendet nichts aus. outline None: kein Umriss.
    slot: dieselbe Zeichenweise dient auch für Hals (Fliege, Anhänger) und Gesicht (Brillen, Augenklappe, Bart)."""
    return {'slot': slot, 'art': art, 'reg': regions, 'o': outline, 'y0': y0, 'noclip': noclip, 'onhair': onhair}
def shade_region(pix, spec):
    out = {}
    if 'fix' in spec:
        for p in pix: out[p] = spec['fix']
        return out
    ys = [y for x, y in pix]; y0, y1 = min(ys), max(ys)
    rows = {}
    for x, y in pix: rows.setdefault(y, []).append(x)
    cols = {}
    for x, y in pix: cols.setdefault(x, []).append(y)
    R, b, a, kind, tex = spec['ramp'], spec['base'], spec.get('amp', 1.0), spec.get('kind', 'flat'), spec.get('tex')
    for x, y in pix:
        rx = rows[y]; c = (min(rx) + max(rx)) / 2; hw = max(1.0, (max(rx) - min(rx)) / 2)
        u = (x - c) / hw; v = (y - (y0 + y1) / 2) / max(1.0, (y1 - y0) / 2)
        if kind == 'dome': t = b + a * (0.75 * u - 0.6 * v) - 0.6 * max(0.0, u * u + v * v - 0.7)
        elif kind == 'band': t = b + a * (0.9 * u) - 0.5 * max(0.0, abs(u) - 0.7)
        elif kind == 'brim':
            t = b + a * (0.6 * u - 0.25 * v)
            if y == max(cols[x]) and y > y0: t -= 1.3                        # Unterseite der Krempe vorn
        else: t = b + a * (0.5 * u - 0.5 * v)
        if tex == 'rib': t += -0.8 if x % 2 else 0.2
        elif tex == 'weave': t += 0.5 if ((x // 2) + y) % 2 == 0 else -0.45
        elif tex == 'stitch': t += 0.7 if (y - y0) % 2 == 1 and x % 2 == 0 else 0
        elif tex == 'knit': t += -0.6 if (x + y // 2) % 2 else 0.15
        out[(x, y)] = tone(R, t, x, y)
    return out
def render_head(it, f, clip=None):
    """clip: Menge, in die die Pixel kommen, die Haar ausblenden (Laufzeit: index.json › clip)"""
    art = it['art']
    if isinstance(art, dict):
        if f in art: rows = art[f]                                           # eigene Zeichnung dieser Ansicht
        elif f in (5, 6, 7): rows = [r[::-1] for r in art[{5: 3, 6: 2, 7: 1}[f]]]   # sonst gespiegelt
        else: rows = []
    else:
        rows = art
    top = it['y0']
    assert not rows or top >= -HEAD + 1, 'Hut ragt über den Platz über dem Kopf hinaus'
    reg = {}
    for i, r in enumerate(rows):
        assert len(r) == FW, (r, len(r))
        for x, ch in enumerate(r):
            if ch != '.': reg.setdefault(ch, []).append((x, top + i))
    out = {}
    for ch, pix in reg.items():
        out.update(shade_region(pix, it['reg'][ch]))
        if clip is not None and not it.get('onhair') and ch not in it.get('noclip', ''):
            lo, hi = it.get('clip_rows', (-HEAD, FH))                          # clip_rows: nur diese Zeilen blenden Haar aus
            clip.update(p for p in pix if lo <= p[1] <= hi)
    if it['o'] is not None:
        body = dict(out)
        for (x, y) in body:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in out and 0 <= q[0] < FW and q[1] >= -HEAD: out[q] = it['o']
        # Umriss nicht über das Gesicht: unter der Krempe nur über Haar oder Luft
        for (x, y), c in list(out.items()):
            if (x, y) not in body and 0 <= y < FH and cls(base, f, x, y) in SKIN | EYES: del out[(x, y)]
    return out

BEANIE = ['........PP........',
          '.......PPPP.......',
          '.....CCCCCCCC.....',
          '....CCCCCCCCCC....',
          '...CCCCCCCCCCCC...',
          '...FFFFFFFFFFFF...',
          '...FFFFFFFFFFFF...']
RED_KNIT = RAMP('#3c0c18', '#6a1824', '#a02a30', '#cc4038', '#ec6a50')
ITEMS['beanie'] = hat(BEANIE, {'C': {'ramp': RED_KNIT, 'base': 2.4, 'amp': 1.3, 'kind': 'dome', 'tex': 'knit'},
                               'F': {'ramp': RED_KNIT, 'base': 2.0, 'amp': 1.1, 'kind': 'band', 'tex': 'rib'},
                               'P': {'ramp': RAMP('#8c93a6', '#b9bfcc', '#dfe3ea', '#f8f8f4'), 'base': 2.0, 'amp': 1.4, 'kind': 'dome'}}, P('#24080c'), -1)
NAVY_KNIT = RAMP('#060a1c', '#12204c', '#1f3a80', '#3358b0', '#6a8ae0')
ITEMS['campus_beanie'] = hat(BEANIE, {'C': {'ramp': NAVY_KNIT, 'base': 2.4, 'amp': 1.3, 'kind': 'dome', 'tex': 'knit'},
                               'F': {'ramp': RAMP('#b6761a', '#f29a3e', '#fad54a', '#f7f7ad'), 'base': 2.0, 'amp': 1.1, 'kind': 'band', 'tex': 'rib'},
                               'P': {'ramp': RAMP('#b6761a', '#f29a3e', '#fad54a', '#f7f7ad'), 'base': 2.0, 'amp': 1.4, 'kind': 'dome'}}, P('#060a1c'), -1)
STRAW = ['......CCCCCC......',
         '.....CCCCCCCC.....',
         '.....CCCCCCCC.....',
         '.....BBBBBBBB.....',
         '..WWWBBBBBBBBWWW..',
         '.WWWWWWWWWWWWWWWW.',
         'WWWWWWWWWWWWWWWWWW',
         '.WWWWWWWWWWWWWWWW.',
         '...WWWWWWWWWWWW...']
STRAW_R = RAMP('#6a4a1c', '#9a7432', '#c49c48', '#e2c46a', '#f6e4a0')
ITEMS['hattie_hat'] = hat(STRAW, {'C': {'ramp': STRAW_R, 'base': 2.6, 'amp': 1.2, 'kind': 'band', 'tex': 'weave'},
                                  'B': {'ramp': RAMP('#143a24', '#225a34', '#3c7a4a', '#5c9a5a'), 'base': 1.8, 'amp': 1.2, 'kind': 'band'},
                                  'W': {'ramp': STRAW_R, 'base': 2.7, 'amp': 1.2, 'kind': 'brim', 'tex': 'weave'}}, P('#3a2810'), -2)
BUCKET = ['......CCCCCC......',
          '.....CCCCCCCC.....',
          '....CCCCCCCCCC....',
          '....CCCCCCCCCC....',
          '....BBBBBBBBBB....',
          '..WWWWWWWWWWWWWW..',
          '.WWWWWWWWWWWWWWWW.',
          '.WWWWWWWWWWWWWWWW.']
BLUE_R = RAMP('#1e2f6a', '#3a5a98', '#6a8cc4', '#9ab8e0', '#cce0f4')
ITEMS['bucket_hat'] = hat(BUCKET, {'C': {'ramp': BLUE_R, 'base': 2.7, 'amp': 1.2, 'kind': 'dome', 'tex': 'stitch'},
                                   'B': {'ramp': BLUE_R, 'base': 1.6, 'amp': 1.0, 'kind': 'band'},
                                   'W': {'ramp': BLUE_R, 'base': 2.8, 'amp': 1.1, 'kind': 'brim', 'tex': 'stitch'}}, P('#141c3c'), -1)
# Südwester (Krempe x 2–15, mit Umriss 16 px; Spielgestalter 7.12.2026: nicht breiter): vorn kurze Krempe mit hängenden Seitenlappen, hinten der lange Nackenschirm
SOU = {
    0: ['......CCCCCC......',
        '.....CCCCCCCC.....',
        '....CCCCCCCCCC....',
        '....CCCCCCCCCC....',
        '...WWCCCCCCCCWW...',
        '..WWWWWWWWWWWWWW..',
        '..WWWWWWWWWWWWWW..',
        '..W............W..',
        '..................'],
    1: ['......CCCCCC......',
        '.....CCCCCCCC.....',
        '....CCCCCCCCCC....',
        '....CCCCCCCCCC....',
        '..WWWCCCCCCCCWW...',
        '..WWWWWWWWWWWWWW..',
        '..WWWWWWWWWWWWWW..',
        '..WW...........W..',
        '..W...............'],
    2: ['......CCCCCC......',
        '.....CCCCCCCC.....',
        '....CCCCCCCCCC....',
        '....CCCCCCCCCC....',
        '..WWWCCCCCCCCWW...',
        '..WWWWWWWWWWWWWW..',
        '..WWWWWWWWWWWWWW..',
        '..WWW..........W..',
        '..WW..............',
        '..WW..............'],
    3: ['......CCCCCC......',
        '.....CCCCCCCC.....',
        '....CCCCCCCCCC....',
        '....CCCCCCCCCC....',
        '..WWWCCCCCCCCWW...',
        '..WWWWWWWWWWWWWW..',
        '..WWWWWWWWWWWWWW..',
        '..WWWWWWWWWWWWWW..',
        '..WWWWWWWWWWWW....',
        '..WWWWWWWWW.......'],
    4: ['......CCCCCC......',
        '.....CCCCCCCC.....',
        '....CCCCCCCCCC....',
        '....CCCCCCCCCC....',
        '..WWWCCCCCCCCWWW..',
        '..WWWWWWWWWWWWWW..',
        '..WWWWWWWWWWWWWW..',
        '..WWWWWWWWWWWWWW..',
        '..WWWWWWWWWWWWWW..',
        '...WWWWWWWWWWWW...'],
}
YEL = RAMP('#5a3c08', '#9a6c14', '#d09a24', '#f0c83c', '#fae68c')
ITEMS['souwester'] = hat(SOU, {'C': {'ramp': YEL, 'base': 2.7, 'amp': 1.3, 'kind': 'dome', 'tex': 'stitch'},
                               'W': {'ramp': YEL, 'base': 2.6, 'amp': 1.2, 'kind': 'brim'}}, P('#3a2604'), -1)
# Mütze des Harbor-Cup-Stewards: weißer Deckel, marineblaues Band, goldenes Abzeichen, schwarzer Lackschirm — je Richtung
CAP = {
    0: ['....TTTTTTTTTT....',
        '...TTTTTTTTTTTT...',
        '...TTTTTTTTTTTT...',
        '....BBBBGGBBBB....',
        '....BBBBGGBBBB....',
        '.....VVVVVVVV.....'],
    1: ['....TTTTTTTTTT....',
        '...TTTTTTTTTTTT...',
        '...TTTTTTTTTTTT...',
        '....BBBBBBGGBBB...',
        '....BBBBBBGGBBB...',
        '.......VVVVVVVV...'],
    2: ['....TTTTTTTTTT....',
        '...TTTTTTTTTTTT...',
        '...TTTTTTTTTTTT...',
        '....BBBBBBBBBBGB..',
        '....BBBBBBBBBBBVV.',
        '.............VVVV.'],
    3: ['....TTTTTTTTTT....',
        '...TTTTTTTTTTTT...',
        '...TTTTTTTTTTTT...',
        '....BBBBBBBBBBBB..',
        '....BBBBBBBBBBBBV.',
        '................V.'],
    4: ['....TTTTTTTTTT....',
        '...TTTTTTTTTTTT...',
        '...TTTTTTTTTTTT...',
        '....BBBBBBBBBB....',
        '....BBBBBBBBBB....'],
}
ITEMS['harbor_cup_cap'] = hat(CAP, {'T': {'ramp': RAMP('#8c93a6', '#b9bfcc', '#dfe3ea', '#f8f8f4', '#ffffff'), 'base': 3.0, 'amp': 1.0, 'kind': 'brim'},
                                    'B': {'ramp': RAMP('#0e1430', '#1c2650', '#2c3c78', '#40569a'), 'base': 1.8, 'amp': 1.1, 'kind': 'band', 'tex': 'rib'},
                                    'G': {'ramp': RAMP('#7a5a1c', '#b0842a', '#dcb040', '#f6dc78'), 'base': 2.4, 'amp': 1.4, 'kind': 'flat'},
                                    'V': {'ramp': RAMP('#0a0a12', '#1c2030', '#3a4258', '#8a96b4'), 'base': 1.2, 'amp': 1.4, 'kind': 'band'}}, P('#0c0a14'), -1)

# weitere Kopfbedeckungen (Spielgestalter 7.12.2026): academy/tools/hats.py
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hats as HATS
HATS.define(ITEMS, hat, RAMP, P)
# dritte Runde, frei gezeichnet (Spielgestalter 7.12.2026): academy/tools/hats2.py
import hats2 as HATS2
HATS2.define(ITEMS, hat, RAMP, P)
# weitere Halsstücke und Gesichts-Accessoires: academy/tools/accessories.py
import accessories as ACC
ACC.define(ITEMS, hat, drape, neckwear, glasses, RAMP, P)

# ══════════ Frisuren ══════════
# Modelle und Zeichnung in academy/tools/hair.py (3D um Kopf und Körper, alle Ansichten aus einem Modell)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hair as HAIRS
import hair_colors as HAIR_COLORS
assert HAIR_COLORS.SOURCE == HAIRS.BROWN, "hair_colors.SOURCE muss hair.BROWN sein (die Laufzeit färbt diese Töne um)"
for _id, _st in HAIRS.STYLES.items(): ITEMS['hair_' + _id] = {'slot': 'hair', 'style': _st}
def render_hair(it, f):
    return HAIRS.render(it['style'], f)

# ══════════ Taschen ══════════
# Zeichnung in academy/tools/bags.py (bag_default = Rowans Ledertasche aus dem Original); Einpassen je Lauf-Frame in layer()
import bags as BAGS
for _id in BAGS.STYLES: ITEMS['bag_' + _id] = {'slot': 'bag', 'bag': _id}
# Hosen und Schuhe (Spielgestalter 7.12.2026): academy/tools/legs.py färbt Rowans Hose und Schuhe je Frame um
import legs as LEGS
render_pants, render_shoes = LEGS.define(ITEMS, sys.modules[__name__])
RENDER = {'top': render_under, 'neck': lambda it, f: (render_drape if 'drape' in it else render_neck)(it, f), 'face': render_face, 'head': render_head, 'hair': render_hair}
ORDER = [k for k in ITEMS if ITEMS[k]['slot'] != 'base' and k != 'hair_default']

def body():
    im = Image.new('RGBA', (FW * N, OH * PH), (0, 0, 0, 0))
    for ph in range(PH): im.paste(bald.crop((0, ph * FH, FW * N, (ph + 1) * FH)), (0, ph * OH + HEAD))
    for k in range(N * PH):
        for y in range(FH):
            for x in range(FW):
                if not shared(k, x, y) and cls(base, k, x, y) not in HAIR: im.putpixel(((k % N) * FW + x, (k // N) * OH + y + HEAD), (0, 0, 0, 0))
    return im
BASE = ['body', 'tee_solo', 'academy_jacket', 'hair_default']

def bag_layer(im, it):
    """Tasche: im Stand gezeichnet, in Schritt-Frames mit dem Oberkörper 1 px tiefer; je Frame eingepasst (Art je Pixel, bags.py):
    Rowans Hände liegen vor der Tasche (außer wo sie im Original dahinter lag), von schräg hinten auch die Hose, ein Rucksack
    nur hinter der Figur, ein Gürtel nur auf ihr"""
    stand = {}
    for k in range(N * PH):
        d, ph = k % N, k // N
        if d not in stand: stand[d] = BAGS.render(it['bag'], d, lambda h: P(h))
        dy = BOB[ph]
        for (x, y), (c, mode) in stand[d].items():
            yy = y + dy
            if not (0 <= x < FW and 0 <= yy < FH): continue
            here = [cls(b, k, x, yy) for b in (base, jack)]
            if yy >= 16 and mode != 'cover' and any(h in SKIN for h in here) and not (mode.startswith('sat') and (x, y) in BAGS.HAND_BEHIND[d]): continue
            if mode in ('leg', 'satleg') and here[0] in PANTS: continue
            if mode == 'behind' and any(here): continue
            if mode == 'body' and not all(here): continue
            im.putpixel((d * FW + x, ph * OH + yy + HEAD), c)
    return im

def layer(id_):
    """ein Layer: 8 Ansichten nebeneinander × 3 Laufphasen untereinander, FW*N × OH*PH, nur die Pixel dieses Stücks.
    T-Shirt und Jacke kommen je Frame aus den Lauf-Charsets (die Hände schwingen über die Ärmel); alles andere wird im Stand
    gezeichnet und wippt mit (BOB) — die Bereiche dafür sind in den Schritt-Frames genau die abgesenkten Standbereiche,
    so bleiben Muster und Dither beim Gehen ruhig."""
    if id_ == 'body': return body()
    im = Image.new('RGBA', (FW * N, OH * PH), (0, 0, 0, 0))
    it = ITEMS[id_]
    if it['slot'] == 'bag': return bag_layer(im, it)
    if it['slot'] in ('legs', 'feet'):                                  # je Frame aus dem Lauf-Charset (die Beine bewegen sich)
        for k in range(N * PH):
            for (x, y), c in (render_pants if it['slot'] == 'legs' else render_shoes)(it, k).items():
                im.putpixel(((k % N) * FW + x, (k // N) * OH + y + HEAD), c)
        return im
    stand = {}
    for k in range(N * PH):
        d, ph = k % N, k // N
        if id_ in ('tee_solo', 'academy_jacket', 'hair_default'):
            pix, dy = {'tee_solo': render_tee_solo, 'academy_jacket': render_jacket, 'hair_default': render_hair_default}[id_](k), 0
        else:
            if d not in stand: stand[d] = (render_head if 'art' in it else RENDER[it['slot']])(it, d)
            pix, dy = stand[d], BOB[ph]
        for (x, y), c in pix.items():
            if dy and any(cls(im, k, x, y + dy) in SKIN and cls(im, d, x, y) not in SKIN for im in (base, jack)): continue   # schwingende Hand liegt vorn
            yy = y + dy + HEAD
            assert 0 <= x < FW and 0 <= yy < OH, (id_, k, x, y)
            im.putpixel((d * FW + x, ph * OH + yy), c)
    return im

def clip_lows(id_):
    """Haar-Ausblendung eines Huts mit Teilen, die NICHT ausblenden (noclip/onhair): je Laufphase und Spalte das unterste Pixel
    der ausblendenden Flächen (-1: nichts); [] = blendet gar nichts aus. None: wie das Bild selbst (Laufzeit rechnet es aus)."""
    it = ITEMS[id_]
    if it.get('slot') != 'head' or 'art' not in it or not (it.get('noclip') or it.get('onhair') or 'clip_rows' in it): return None
    if it.get('onhair'): return []
    low = [-1] * (FW * N * PH)
    for d in range(N):
        cl = set(); render_head(it, d, cl)
        for ph in range(PH):
            for (x, y) in cl:
                i = ph * FW * N + d * FW + x; low[i] = max(low[i], y + BOB[ph] + HEAD)
    return low

def clip_text(low):
    """kompakt für index.json: je Laufphase eine Zeichenkette, Zeichen chr(48 + Zeile + 1) ('0' = nichts)"""
    return [''.join(chr(49 + v) for v in low[ph * FW * N:(ph + 1) * FW * N]) for ph in range(PH)] if low else []

def write_index(gen=None):
    """index.json aus dem Ordner: jedes <id>.png in der richtigen Größe ist ein Layer (auch von Hand gezeichnete)"""
    old = {}
    try: old = json.load(open(IDX, encoding='utf-8'))
    except (OSError, ValueError): pass
    if gen is None: gen = old.get('gen', [])
    ids = []
    for fn in sorted(os.listdir(OUT)):
        if not fn.endswith('.png'): continue
        id_ = fn[:-4]
        sz = Image.open(os.path.join(OUT, fn)).size
        if sz != (FW * N, OH * PH): sys.exit('%s: %d×%d statt %d×%d (8 Ansichten × 3 Laufphasen à %d×%d)' % (fn, sz[0], sz[1], FW * N, OH * PH, FW, OH))
        ids.append(id_)
    for b in BASE:
        if b not in ids: sys.exit('Grundlayer fehlt: ' + b + '.png')
    meta = {'frameWidth': FW, 'frameHeight': OH, 'headroom': HEAD, 'frames': N, 'rows': PH,
            'phases': ['stand', 'left foot forward', 'right foot forward'],
            'directions': ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'], 'slots': ['hair', 'top', 'legs', 'feet', 'bag', 'neck', 'face', 'head'],
            'base': BASE, 'layers': ids, 'gen': sorted(gen),
            'clip': {i: clip_text(clip_lows(i)) for i in sorted(ITEMS) if clip_lows(i) is not None},
            'hairColors': HAIR_COLORS.table(),
            'note': 'Ein Layer je Datei <id>.png: 8 Ansichten (S SE E NE N NW W SW) à frameWidth×frameHeight nebeneinander, darunter '
                    'die Laufphasen (Zeile 0 Stand, 1 linker Fuß vor, 2 rechter Fuß vor; Oberkörper dort 1 px tiefer), die Figur '
                    'headroom px tiefer als im Charset rowan.png (Platz für Hüte), sonst durchsichtig. body = Rowan ohne Oberteil und mit Glatze, '
                    'hair_default = seine Locken (Frisuren: Slot hair), '
                    'tee_solo = graues T-Shirt (vor der Jackenausgabe), academy_jacket = Uniformjacke ohne Hemd (danach immer). '
                    'Schichtfolge: body, legs, feet, tee_solo bzw. academy_jacket + top, bag, hair, neck, face, head (bag_default = Rowans Ledertasche, '
                    'body ist ohne Tasche). Die Stücke in gen erzeugt '
                    'academy/tools/clothes.py (nicht von Hand ändern); von Hand gezeichnete Layer einfach dazulegen und '
                    '"python3 academy/tools/clothes.py --index" laufen lassen. Name, Slot und Text stehen im Katalog CAT in clothes.js. '
                    'hairColors (academy/tools/hair_colors.py): je Palettenfarbe sechs Palettenfarben; die Laufzeit färbt Frisur und '
                    'Brauen (body) um, Ton i von source wird ramps[Farbe][i]. '
                    'clip: Hüte, die Haar nur teilweise ausblenden (Flügel, Hörner) oder gar nicht (auf dem Haar: []): je Laufphase '
                    'eine Zeichenkette aus 8 × frameWidth Zeichen, je Spalte chr(48 + unterste ausblendende Zeile + 1) (\'0\': nichts); ohne Eintrag blendet '
                    'die Laufzeit je Spalte bis zum untersten Pixel des Huts aus.'}
    with open(IDX, 'w', encoding='utf-8') as fh:
        json.dump(meta, fh, ensure_ascii=False, indent=1); fh.write('\n')
    return ids

def compose(layers_im, ids, uniform=True):
    """Vorschau wie clothes.js: body, Hose, Schuhe, Jacke (oder T-Shirt), Darunter, Tasche, Frisur, Hals, Augen, Kopf."""
    layers = ['body'] + [i for sl in ('legs', 'feet') for i in ids if ITEMS[i]['slot'] == sl][:2] + ['academy_jacket' if uniform else 'tee_solo']
    if uniform: layers.append(next((i for i in ids if ITEMS[i]['slot'] == 'top'), 'uniform_shirt'))
    layers.append(next((i for i in ids if ITEMS[i]['slot'] == 'bag'), 'bag_default'))
    layers.append(next((i for i in ids if ITEMS[i]['slot'] == 'hair'), 'hair_default'))
    for slot in ('neck', 'face', 'head'):
        layers += [i for i in ids if ITEMS[i]['slot'] == slot]
    im = Image.new('RGBA', (FW * N, OH * PH), (0, 0, 0, 0))
    hats = [i for i in ids if ITEMS[i]['slot'] == 'head']
    for id_ in layers:
        L = layers_im[id_]
        if hats and ITEMS.get(id_, {}).get('slot') == 'hair': L = under_hat(L, layers_im[hats[0]], clip_lows(hats[0]))
        im.alpha_composite(L)
    return im

def under_hat(hair_im, hat_im, lows=None):
    """Haar unter dem Hut: je Spalte und Laufphase verschwindet alles Haar bis zum untersten Hutpixel (wie clothes.js);
    lows (clip_lows) statt des Bildes, wo Teile des Huts das Haar nicht verdecken"""
    out = hair_im.copy(); a = hat_im.getchannel('A').load(); o = out.load()
    for ph in range(PH):
        for x in range(FW * N):
            if lows is not None: low = lows[ph * FW * N + x] if lows else -1
            else: low = max((y for y in range(OH) if a[x, ph * OH + y]), default=-1)
            for y in range(low + 1): o[x, ph * OH + y] = (0, 0, 0, 0)
    return out

OUT = os.path.join(ROOT, 'public', 'academy', 'assets', 'clothes')
IDX = os.path.join(OUT, 'index.json')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    if '--index' in sys.argv:
        print('index.json:', len(write_index()), 'Layer'); sys.exit(0)
    gen = BASE + ORDER
    try: before = json.load(open(IDX, encoding='utf-8')).get('gen', [])
    except (OSError, ValueError): before = []
    for id_ in before:                       # früher erzeugt, jetzt nicht mehr (umbenannt/entfernt): Datei weg
        if id_ not in gen and os.path.exists(os.path.join(OUT, id_ + '.png')): os.remove(os.path.join(OUT, id_ + '.png'))
    ims = {}
    only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None   # z. B. --only bag_ (Präfixe)
    for id_ in gen:
        if only and not any(id_.startswith(o) for o in only) and os.path.exists(os.path.join(OUT, id_ + '.png')):
            ims[id_] = Image.open(os.path.join(OUT, id_ + '.png')).convert('RGBA'); continue
        ims[id_] = layer(id_)
        ims[id_].save(os.path.join(OUT, id_ + '.png'), optimize=True)
    ids = write_index(gen)
    print('assets/clothes:', len(gen), 'Layer erzeugt,', len(ids), 'im Index')
    # Probe: Grundfigur + Locken + Tasche ergibt im Stand pixelgenau Rowans Original (mit T-Shirt und mit Jacke)
    for orig, uni in (('rowan.png', False), ('rowan_jacket.png', True)):
        o = Image.open(os.path.join(CS, orig)).convert('RGBA')
        c = Image.new('RGBA', (FW * N, OH * PH), (0, 0, 0, 0))
        for id_ in ['body', 'academy_jacket' if uni else 'tee_solo'] + (['uniform_shirt'] if uni else []) + ['bag_default', 'hair_default']: c.alpha_composite(ims[id_])
        assert c.crop((0, HEAD, FW * N, HEAD + FH)).tobytes() == o.tobytes(), orig + ': Grundlayer + Tasche + Locken ergeben nicht das Original'
    # Probe: ohne Tasche ergeben die Grundlayer in allen Lauf-Frames genau die Lauf-Charsets (kein Unterarm neben dem Ärmel)
    for sheet, uni in ((base, False), (jack, True)):
        c = Image.new('RGBA', (FW * N, OH * PH), (0, 0, 0, 0))
        for id_ in ['body', 'academy_jacket' if uni else 'tee_solo'] + (['uniform_shirt'] if uni else []) + ['hair_default']: c.alpha_composite(ims[id_])
        for ph in range(PH):
            got = c.crop((0, ph * OH + HEAD, FW * N, ph * OH + HEAD + FH)); want = sheet.crop((0, ph * FH, FW * N, (ph + 1) * FH))
            assert got.tobytes() == want.tobytes(), ('jacket' if uni else 'tee') + ': Grundlayer ergeben in Laufphase %d nicht den Lauf-Charset' % ph
    if '--preview' in sys.argv:
        out = sys.argv[sys.argv.index('--preview') + 1]
        sets = [([], False), ([], True)] + [([i], True) for i in ORDER if i != 'uniform_shirt']
        sc, pad = 6, 2
        sheet = Image.new('RGBA', ((FW * N) * sc, (OH + pad) * sc * len(sets)), (60, 70, 90, 255))
        comp = [compose(ims, ids_, uni) for ids_, uni in sets]
        for k, im in enumerate(comp):
            sheet.alpha_composite(im.crop((0, 0, FW * N, OH)).resize((FW * N * sc, OH * sc), Image.NEAREST), (0, k * (OH + pad) * sc))
        sheet.save(out)
        print('Vorschau:', out)
        if '--gif' in sys.argv:                 # Laufzyklus 1 0 2 0 aller Stücke in allen Richtungen
            g = sys.argv[sys.argv.index('--gif') + 1]; sc = 3; frames = []
            for ph in (1, 0, 2, 0):
                fr = Image.new('RGBA', ((FW * N) * sc, (OH + pad) * sc * len(sets)), (60, 70, 90, 255))
                for k, im in enumerate(comp):
                    fr.alpha_composite(im.crop((0, ph * OH, FW * N, (ph + 1) * OH)).resize((FW * N * sc, OH * sc), Image.NEAREST), (0, k * (OH + pad) * sc))
                frames.append(fr.convert('RGB'))
            frames[0].save(g, save_all=True, append_images=frames[1:], duration=143, loop=0)
            print('Lauf-GIF:', g)
