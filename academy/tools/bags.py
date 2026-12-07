#!/usr/bin/env python3
"""Taschen für Rowan (Spielgestalter 7.12.2026): Slot bag, je Tasche acht Ansichten, gezeichnet aus Zeichenrastern.

Wird von academy/tools/clothes.py geladen (Layer bag_<id>); die Grundfigur ohne Tasche macht academy/tools/rowan_nobag.py.
bag_default ist Rowans braune Ledertasche, Pixel für Pixel aus dem Original; nur was dort hinter seiner Hand lag, ist ergänzt
(die Hand schwingt beim Gehen, darunter muss Tasche sein). Die übrigen Taschen benutzen dieselben Ankerpunkte je Ansicht.

Raster: je Ansicht (Spalte x0, Zeile y0, Zeilen) mit Zeichen o Umriss, d dunkel, m Mitte, l hell, x/y Zierfarben, s Riemen,
. leer. Die Farben je Tasche in STYLES (Palettenfarben; bag_default: Rowans eigene). Licht von rechts oben wie überall
(Spielgestalter 7.12.2026): die Raster sind hell links gezeichnet, _grid spiegelt die Töne jeder Zeile (relight); nur
bag_default behält das Original.
Jedes Pixel hat eine Art (mode), nach der clothes.py es je Lauf-Frame einpasst:
  over   über der Figur; Rowans Hände liegen davor
  sat    Umhängetasche: wie over, aber wo die Hand im Original hinter der Tasche lag (HAND_BEHIND), liegt die Tasche vorn
  satleg wie sat, dazu hinter der Hose (von schräg hinten hängt die Tasche hinter dem Bein)
  leg    wie over, dazu hinter der Hose
  behind nur wo die Figur nicht ist (Rucksack hinter dem Rücken)
  body   nur auf der Figur (Gürtel), Hände davor
  cover  über allem, auch über den Händen (Umhang von hinten: die Arme liegen darunter)
Ansichten: 0 S, 1 SE, 2 E, 3 NE, 4 N, 5 NW, 6 W, 7 SW.
"""
import os, math
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CS = os.path.join(ROOT, 'public', 'academy', 'assets', 'charsets')
FW, FH, N = 18, 31, 8
hx = lambda c: '#%02x%02x%02x' % c[:3]
STRAP = {'#553220': 'o', '#80502c': 'm', '#ad7a44': 'l', '#f2c23e': 'x'}
SKIN = {'#a85c50', '#dc9c78', '#f2c49c', '#ffe2c4'}
_orig = Image.open(os.path.join(CS, 'rowan.png')).convert('RGBA')
_nob = Image.open(os.path.join(CS, 'rowan_nobag.png')).convert('RGBA')
def _px(im, d, x, y):
    c = im.getpixel((d * FW + x, y)); return hx(c) if c[3] else None

# ── Rowans Tasche: Riemenpfad (Originalpixel über der Tasche) und die Tasche selbst, vollständig ──
# Tasche je Ansicht: (x0, Zeilen ab y=19); von vorn (0, 1, 2, 7) mit Schnalle x, von hinten (3, 4, 5) ohne
_FRONT = ['.ooooo', 'ommmmo', 'olxlmo', 'olxlmo', 'olllmo', 'ommmmo', '.oooo.']
_BACK = ['ooooo.', 'ommmmo', 'omlllo', 'omlllo', 'omlllo', 'ommmmo', '.oooo.']
SATCHEL = {0: (0, _FRONT), 1: (2, _FRONT), 2: (5, _FRONT), 3: (10, _BACK), 4: (12, _BACK),
           5: (13, ['oo.', 'mmo', 'llo', 'llo', 'llo', 'mmo', 'oo.']), 7: (2, ['.oo', 'omm', 'olx', 'olx', 'oll', 'omm', '.oo'])}
BOX_Y = 19
LEG_VIEWS = (5, 7)                     # dort hängt die Tasche hinter dem Bein
def _satchel_cells(d):
    if d not in SATCHEL: return set()
    x0, rows = SATCHEL[d]
    return {(x0 + i, BOX_Y + j) for j, r in enumerate(rows) for i, ch in enumerate(r) if ch != '.'}
# Riemen: alle Taschenpixel des Originals außerhalb der Tasche, von oben nach unten
STRAP_PATH = {d: sorted(((x, y) for y in range(FH) for x in range(FW) if _px(_orig, d, x, y) in STRAP and (x, y) not in _satchel_cells(d)),
                        key=lambda p: (p[1], p[0])) for d in range(N)}
# Hand hinter der Tasche: im Original Tasche, ohne Tasche Haut (dort liegt die Tasche vor der Hand)
HAND_BEHIND = {d: {(x, y) for y in range(FH) for x in range(FW) if _px(_orig, d, x, y) in STRAP and _px(_nob, d, x, y) in SKIN} for d in range(N)}

def relight(r):
    """Töne einer Rasterzeile spiegeln (hell links → hell rechts); Umriss, Zierfarben und Lücken bleiben, wo sie sind"""
    sh = [ch for ch in r if ch in 'dml']; it = iter(sh[::-1])
    return ''.join(next(it) if ch in 'dml' else ch for ch in r)

def _grid(x0, y0, rows, mode, out, orig=False):
    if not orig: rows = [relight(r) for r in rows]
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch != '.': out[(x0 + i, y0 + j)] = (ch, mode)

def satchel(d, rows_of=None, drop=0, orig=False):
    """Umhängetasche an Rowans Riemenpfad; rows_of(d, rows) darf das Raster der Tasche ändern, drop senkt sie ab"""
    out = {}
    path = STRAP_PATH[d]
    for (x, y) in path: out[(x, y)] = ('s' if _px(_orig, d, x, y) == '#553220' else 't', 'over')
    if d not in SATCHEL: return out
    x0, rows = SATCHEL[d]
    if rows_of: rows = rows_of(d, rows)
    if drop and path:                                        # Riemen bis zur abgesenkten Tasche verlängern
        lx, ly = path[-1]
        for k in range(1, drop + 1): out[(lx, ly + k)] = ('s' if k % 2 else 't', 'over')
    _grid(x0, BOX_Y + drop, rows, 'satleg' if d in LEG_VIEWS else 'sat', out, orig)
    return out

def default(d):
    """Rowans Tasche: genau das Original (geprüft), ergänzt hinter der Hand"""
    out = satchel(d, orig=True)
    for (x, y), (ch, m) in out.items():
        o = _px(_orig, d, x, y)
        if o in STRAP:
            want = STRAP[o] if (x, y) not in STRAP_PATH[d] else ('s' if o == '#553220' else 't')
            assert ch == want, ('bag_default', d, x, y, ch, o)
        else:
            assert (x, y) in HAND_BEHIND[d] or _px(_nob, d, x, y) in SKIN, ('bag_default: Ergänzung nicht hinter der Hand', d, x, y)
    for p in {(x, y) for y in range(FH) for x in range(FW) if _px(_orig, d, x, y) in STRAP}:
        assert p in out, ('bag_default: Originalpixel fehlt', d, p)
    return out

# ── Varianten der Umhängetasche ──
def courier(d):
    """Kuriertasche: Reflexstreifen quer über die Klappe"""
    def rows_of(d, rows):
        rows = list(rows); rows[4] = ''.join('y' if ch in 'lm' else ch for ch in rows[4])
        return rows
    return satchel(d, rows_of)

def tote(d):
    """Stoffbeutel: länger, ohne Klappe, mit aufgedrucktem Zeichen (von vorn)"""
    if d not in SATCHEL: return satchel(d)
    x0, rows = SATCHEL[d]; w = len(rows[0])
    front = d in (0, 1, 2, 7)
    def rows_of(d, _):
        if w == 3:
            if d == 7: return ['ooo', 'oll', 'olx', 'olx', 'oll', 'oll', 'ooo']
            return ['ooo', 'llo', 'llo', 'llo', 'llo', 'mlo', 'ooo']
        out = ['o' * w]
        for j in range(5): out.append('olxxmo' if front and j in (1, 2) else 'ollmmo')
        out.append('o' * w)
        return out
    return satchel(d, rows_of, drop=1)

# ── Rucksack: zwei Riemen vorn, der Sack auf dem Rücken ──
_PACK_BACK = ['.oooooo.', 'olllmmmo', 'ollmmmdo', 'oxooooxo', 'olmmmmdo', 'oloooodo', 'olollodo', 'oloooodo', '.oooooo.']
_PACK_34 = ['.ooooo.', 'ollmmmo', 'olmmmdo', 'oxoooxo', 'olmmmdo', 'olooodo', 'ololodo', 'olooodo', '.ooooo.']
_PACK_SIDE = ['.oooo', 'ollmo', 'olmmo', 'oxmmo', 'olmmo', 'olmdo', 'olmdo', 'olmdo', '.oooo']
_PACK_SIDE_W = ['oooo.', 'ollmo', 'olmmo', 'olmxo', 'olmmo', 'olmdo', 'olmdo', 'olmdo', 'oooo.']
# Riemen vorn: Pixel von der Schulter abwärts (Zierfarbe x = Schnalle)
_PACK_STRAPS = {
    0: [(5, 12), (5, 13), (5, 14), (5, 15), (5, 16), (5, 17), (12, 12), (12, 13), (12, 14), (12, 15), (12, 16), (12, 17)],
    1: [(6, 12), (7, 13), (7, 14), (7, 15), (7, 16), (7, 17), (12, 12), (12, 13), (12, 14), (12, 15), (12, 16), (12, 17)],
    2: [(7, 13), (8, 13), (9, 13), (10, 14), (10, 15), (10, 16), (10, 17)],
    6: [(10, 13), (9, 13), (8, 13), (7, 14), (7, 15), (7, 16), (7, 17)],
    7: [(5, 12), (5, 13), (5, 14), (5, 15), (5, 16), (5, 17), (11, 12), (11, 13), (11, 14), (11, 15), (11, 16), (11, 17)],
}
_PACK_BUCKLE = {0: {(5, 15), (12, 15)}, 1: {(7, 15), (12, 15)}, 7: {(5, 15), (11, 15)}, 2: {(10, 15)}, 6: {(7, 15)}}
def backpack(d):
    out = {}
    if d == 4: _grid(5, 13, _PACK_BACK, 'over', out)
    elif d == 3: _grid(4, 13, _PACK_34, 'over', out)
    elif d == 5: _grid(7, 13, _PACK_34, 'over', out)
    elif d == 2: _grid(2, 13, _PACK_SIDE, 'behind', out)
    elif d == 6: _grid(11, 13, _PACK_SIDE_W, 'behind', out)
    elif d == 1: _grid(1, 13, _PACK_SIDE, 'behind', out)        # von schräg vorn lugt der Sack hinter der Schulter hervor
    elif d == 7: _grid(12, 13, _PACK_SIDE_W, 'behind', out)
    for p in _PACK_STRAPS.get(d, []):
        out[p] = ('x' if p in _PACK_BUCKLE.get(d, ()) else 's', 'over')
    return out

# ── Gürteltasche für ein Kartendeck: klein, an der rechten Hüfte, ohne Riemen ──
_POUCH = ['oooo', 'omxo', 'ollo', 'oooo']
_POUCH_AT = {0: (3, 20), 1: (5, 20), 2: (8, 20), 3: (11, 20), 4: (12, 20), 5: (12, 20), 7: (4, 20)}
def pouch(d):
    out = {}
    if d in _POUCH_AT:
        x0, y0 = _POUCH_AT[d]
        rows = _POUCH if d not in (3, 4, 5) else ['oooo', 'ommo', 'ollo', 'oooo']   # von hinten ohne Druckknopf
        if d in (5, 7): rows = [r[:3] if d == 5 else r[1:] for r in rows]           # schräg hinten: nur der Rand zu sehen
        _grid(x0 + (1 if d == 7 else 0), y0, rows, 'leg' if d in (5, 7) else 'over', out)
    return out

# ── Bauchtasche: Gürtel um die Hüfte, die Tasche vorn ──
_FANNY = ['.oooooo.', 'olllmmmo', 'oxxxxxxo', 'olmmmmdo', '.oooooo.']
_FANNY_AT = {0: (5, 19, _FANNY), 1: (7, 19, ['.ooooo.', 'ollmmmo', 'oxxxxxo', 'olmmmdo', '.ooooo.']),
             7: (5, 19, ['.ooooo.', 'ollmmmo', 'oxxxxxo', 'olmmmdo', '.ooooo.']),
             2: (10, 19, ['.oo.', 'olmo', 'oxxo', 'omdo', '.oo.']), 6: (4, 19, ['.oo.', 'olmo', 'oxxo', 'omdo', '.oo.'])}
def fanny(d):
    out = {}
    for x in range(FW): out[(x, 21)] = ('s' if x % 3 else 't', 'body')    # Gurtband, mit Webmuster
    if d in _FANNY_AT:
        x0, y0, rows = _FANNY_AT[d]; _grid(x0, y0, rows, 'over', out)
    return out

# ══ Rucksäcke mit Gesicht (Spielgestalter 7.12.2026: „ein Rucksack in Form eines Marienkäfers usw.“) ══
# make_pack(rücken 9 breit, schräg 7 breit, seitlich 5 breit, extra): Sack hinter dem Rücken wie backpack, Riemen vorn;
# extra: Ansicht → [(x0, y0, Raster, mode)] (Ohren, Flügel, Gitarrenhals … die hinter der Figur hervorschauen)
def _mir(rows): return [r[::-1] for r in rows]
def make_pack(back, b34, side, extra=None, y0=13, straps=True):
    def fn(d):
        out = {}
        if d == 4: _grid(4, y0, back, 'over', out)
        elif d == 3: _grid(4, y0, b34, 'over', out)
        elif d == 5: _grid(7, y0, b34, 'over', out)
        elif d == 2: _grid(2, y0, side, 'behind', out)
        elif d == 6: _grid(11, y0, _mir(side), 'behind', out)
        elif d == 1: _grid(1, y0, side, 'behind', out)
        elif d == 7: _grid(12, y0, _mir(side), 'behind', out)
        for x0, yy, rows, mode in (extra or {}).get(d, []): _grid(x0, yy, rows, mode, out)
        if straps:
            for p in _PACK_STRAPS.get(d, []):
                out[p] = ('x' if p in _PACK_BUCKLE.get(d, ()) else 's', 'over')
        return out
    return fn

# Marienkäfer: roter Panzer mit schwarzen Punkten und Mittelnaht, schwarzer Kopf
ladybug = make_pack(['..ooooo..', '.oyyyyyo.', 'ollmzmmdo', 'olxmzmxdo', 'ollmzmmdo', 'oxlmzmmxo', 'ollxzxmdo', '.olmzmdo.', '..ooooo..'],
                    ['.ooooo.', 'oyyyyyo', 'olmzmdo', 'oxmzmxo', 'olmzmdo', 'olxzmdo', 'olmzxdo', '.olzdo.', '..ooo..'],
                    ['.ooo.', 'oyyyo', 'ollmo', 'olxmo', 'ollmo', 'olmxo', 'ollmo', '.olo.', '..o..'])
# Teddybär: Gesicht auf dem Rücken, die Ohren schauen vorn über die Schultern
_EAR_L, _EAR_R = ['.oo', 'oyo', 'ooo'], ['oo.', 'oyo', 'ooo']
teddy = make_pack(['oo.....oo', 'oyooooooyo'[:9], 'ommmmmmmo', 'olxmmmxdo', 'olmyyymdo', 'ollyxymdo', 'ollmyymdo', '.olmmmdo.', '..ooooo..'],
                  ['oo...oo', 'oyoooyo', 'olxmxdo', 'olyyydo', 'olyxydo', 'ollmmdo', 'ollmmdo', '.olmdo.', '..ooo..'],
                  ['.oo..', 'oyoo.', 'ollmo', 'ollmo', 'ollmo', 'ollmo', 'ollmo', '.olo.', '..o..'],
                  extra={0: [(1, 10, _EAR_L, 'behind'), (14, 10, _EAR_R, 'behind')], 1: [(2, 10, _EAR_L, 'behind'), (15, 10, _EAR_R, 'behind')],
                         7: [(0, 10, _EAR_L, 'behind'), (13, 10, _EAR_R, 'behind')]}, y0=12)
# Drachenflügel: kleiner Lederranzen, zwei Fledermausflügel, die von vorn hinter den Schultern hervorschauen
_WING = ['x.....', 'xx....', 'xwx...', 'xwwxx.', 'xvwwwx', '.xvvwx', '..x.vx', '.....x']
_WINGS = [(0, 9, _WING, 'behind'), (12, 9, _mir(_WING), 'behind')]
# von der Seite zeigt der nahe Flügel zur Kamera: schmal und aufrecht vor dem Rücken, der ferne ist verdeckt
_WING_SIDE = ['.x..', 'xwx.', 'xwwx', 'xwwx', 'xvwx', 'xvwx', '.xvx', '..xx']
dragon_wings = make_pack(['.........', '.........', '..ooooo..', '.olmmmdo.', '.olyyydo.', '.olmmmdo.', '.olmmmdo.', '..ooooo..', '.........'],
                         ['.......', '.......', '.ooooo.', 'olmmmdo', 'olyyydo', 'olmmmdo', '.ooooo.', '.......', '.......'],
                         ['.....', '.....', '.ooo.', 'olmdo', 'olmdo', 'olmdo', '.ooo.', '.....', '.....'],
                         extra={0: _WINGS, 1: _WINGS, 7: _WINGS, 2: [(3, 8, _WING_SIDE, 'over')], 6: [(11, 8, _mir(_WING_SIDE), 'over')],
                                3: [(0, 9, _WING, 'over'), (12, 9, _mir(_WING), 'over')], 4: [(0, 9, _WING, 'over'), (12, 9, _mir(_WING), 'over')],
                                5: [(0, 9, _WING, 'over'), (12, 9, _mir(_WING), 'over')]})
# Schildkrötenpanzer: grün, mit hellen Nähten zwischen den Schilden
turtle = make_pack(['..ooooo..', '.olmxmdo.', 'olxmmmxdo', 'oxmmxmmxo', 'olxmmmxdo', 'oxmmxmmxo', 'olxmmmxdo', '.oxmxmxo.', '..ooooo..'],
                   ['.ooooo.', 'olmxmdo', 'oxmmmxo', 'olmxmdo', 'oxmmmxo', 'olmxmdo', 'oxmmmxo', '.oxmxo.', '..ooo..'],
                   ['.ooo.', 'olmdo', 'oxmxo', 'olmdo', 'oxmxo', 'olmdo', 'oxmxo', '.oxo.', '..o..'])
# Gitarrenkoffer: schräg auf dem Rücken, der Hals ragt über die Schulter (vorn links, hinten rechts im Bild)
_GUITAR = ['..........oo.', '.........ommo', '........ommo.', '.......ommo..', '......ommo...', '.....ommo....', '...ooommo....',
           '..ommmmmo....', '.ommmmmmmo...', 'ommmxmmmmo...', 'ommmmmmmmo...', 'ommmmmmmo....', '.ommmmmmo....', '.ommmmmo.....', '..ooooo......']
def guitar_case(d):
    out = {}
    if d in (3, 4, 5): _grid({3: 2, 4: 3, 5: 4}[d], 7, _GUITAR, 'over', out)
    elif d in (0, 1, 7): _grid({0: 1, 1: 2, 7: 0}[d], 6, ['.oo', 'omo', 'omo', 'omo', '.omo', '..omo', '...om'][:5], 'behind', out)
    elif d == 2: _grid(1, 6, ['.oo.', 'ommo', '.omo', '.omo', '.omo', '.omo', 'ommmo', 'ommmo', 'ommmo', 'ommmo', 'ommmo', 'ommmo', 'ommmo', '.ooo.'], 'behind', out)
    elif d == 6: _grid(12, 6, _mir(['.oo.', 'ommo', '.omo', '.omo', '.omo', '.omo', 'ommmo', 'ommmo', 'ommmo', 'ommmo', 'ommmo', 'ommmo', 'ommmo', '.ooo.']), 'behind', out)
    for p in _PACK_STRAPS.get(d, [])[len(_PACK_STRAPS.get(d, [])) // 2:] if d in (0, 1, 7) else _PACK_STRAPS.get(d, []):
        out[p] = ('s', 'over')
    return out
# Deckbox: ein riesiges Kartendeck-Etui mit Kartenrücken-Muster
deck_box = make_pack(['ooooooooo', 'oyyyyyyyo', 'olmmmmmdo', 'olmmxmmdo', 'olmxmxmdo', 'olmmxmmdo', 'olmmmmmdo', 'oyyyyyyyo', 'ooooooooo'],
                     ['ooooooo', 'oyyyyyo', 'olmmmdo', 'olmxmdo', 'olxmxdo', 'olmxmdo', 'olmmmdo', 'oyyyyyo', 'ooooooo'],
                     ['ooooo', 'oyyyo', 'olmdo', 'olmdo', 'olmdo', 'olmdo', 'olmdo', 'oyyyo', 'ooooo'])
# Raketenrucksack: zwei Tanks mit roten Kappen, unten kleine Flammen
_JET = ['.ooo..ooo.', 'orrroorrro', 'olmdoolmdo', 'olmdoolmdo', 'obbbbbbbbo', 'olmdoolmdo', 'olmdoolmdo', 'olmdoolmdo', '.ooo..ooo.', '.oxo..oxo.', '..f....f..']
def jetpack(d):
    out = {}
    if d in (3, 4, 5): _grid({3: 3, 4: 4, 5: 5}[d], 11, _JET, 'over', out)
    side = ['.ooo.', 'orrro', 'olmdo', 'olmdo', 'obbbo', 'olmdo', 'olmdo', 'olmdo', '.ooo.', '.oxo.', '..f..']
    if d in (1, 2): _grid({1: 1, 2: 2}[d], 11, side, 'behind', out)
    if d in (6, 7): _grid({6: 11, 7: 12}[d], 11, _mir(side), 'behind', out)
    for p in _PACK_STRAPS.get(d, []): out[p] = ('x' if p in _PACK_BUCKLE.get(d, ()) else 's', 'over')
    return out
# Katzenfenster-Rucksack: rundes Bullauge, darin schaut eine Katze heraus
kitty = make_pack(['..ooooo..', '.olmmmdo.', 'olgkgkgdo', 'olkkkkkdo', 'olkekekdo', 'olkkpkkdo', 'olgkkkgdo', '.olmmmdo.', '..ooooo..'],
                  ['.ooooo.', 'olmmmdo', 'okgkgko', 'okkkkko', 'okekeko', 'okkpkko', '.ooooo.', '.......', '.......'],
                  ['.ooo.', 'olmdo', 'olmdo', 'olmdo', 'olmdo', 'olmdo', 'olmdo', '.olo.', '..o..'])

# Engelsflügel: weiße Federflügel mit lavendelfarbenem Rand, ohne Tasche und Riemen
_AWING = ['oo.....', 'oloo...', 'ollloo.', 'olmllmo', '.olmlmo', '.olmlmo', '..omlmo', '...omo.', '....o..']
_AWING_SIDE = ['.oo.', 'ollo', 'olmo', 'olmo', 'olmo', 'olmo', '.omo', '..o.']
angel_wings = make_pack(['.' * 9] * 9, ['.' * 7] * 9, ['.' * 5] * 9, straps=False,
                        extra={**{d: [(0, 8, _AWING, 'behind'), (11, 8, _mir(_AWING), 'behind')] for d in (0, 1, 7)},
                               **{d: [(0, 8, _AWING, 'over'), (11, 8, _mir(_AWING), 'over')] for d in (3, 4, 5)},
                               2: [(3, 7, _AWING_SIDE, 'over')], 6: [(11, 7, _mir(_AWING_SIDE), 'over')]})
# ══ dritte Runde (Spielgestalter 7.12.2026: frei gezeichnet, aus allen Richtungen stimmig) ══
# Umhang: von hinten deckt er den Rücken bis unter das Knie, von vorn lugt sein Futter hinter Schultern und Beinen hervor, vorn
# halten ihn zwei Goldschließen am Kragen; von der Seite fällt er hinter dem Rücken und bauscht sich unten nach hinten.
# Gerechnet statt gerastert: Samt in fünf Tönen (a … e), Licht von rechts oben, Falten, die nach unten breiter werden,
# Zwischentöne im 2×2-Schachbrett gedithert; Kragen über den Schultern, Schattenkante darunter, gestickte Goldpunkte und eine
# geflochtene Goldborte am Saum (g/k); von vorn das hellere Futter (p … r).
# von hinten über die Arme: ab den Schultern so breit wie Rowan mit hängenden Armen (die Hände verschwinden darunter)
_CAPE_ROWS_BACK = {12: (4, 13), 13: (3, 14), 14: (2, 15), 15: (1, 16), **{y: (0, 17) for y in range(16, 29)}}
_CAPE_ROWS_SIDE = {12: (5, 6), 13: (5, 6), 14: (4, 6), 15: (4, 6), **{y: (3, 6) for y in range(16, 22)}, 22: (2, 6), 23: (2, 6),
                   24: (2, 6), 25: (2, 6), 26: (1, 6), 27: (1, 6), 28: (1, 6)}
_CAPE_CLASP = {0: [(5, 13), (12, 13)], 1: [(6, 13), (12, 13)], 7: [(5, 13), (11, 13)], 2: [(11, 13)], 6: [(6, 13)]}
def _dither(levels, t, x, y):
    """Ton t (0 … len-1) einer Buchstabenrampe, zwischen zwei Tönen im 2×2-Schachbrett gedithert (wie clothes.tone)"""
    t = max(0.0, min(len(levels) - 1.0, t)); i = int(t); fr = t - i
    if i >= len(levels) - 1: return levels[-1]
    if fr < 0.3: return levels[i]
    if fr > 0.7: return levels[i + 1]
    return levels[i + 1] if (x + y) % 2 == 0 else levels[i]
def _cape_cells(rows, mirror=False):
    cells = {(x, y) for y, (a, b) in rows.items() for x in range(a, b + 1)}
    return {(17 - x, y) for x, y in cells} if mirror else cells
def cape(d):
    out = {}
    side = d in (2, 6)
    cells = _cape_cells(_CAPE_ROWS_SIDE if side else _CAPE_ROWS_BACK, mirror=(d == 6))
    rim = {(x, y) for (x, y) in cells if any((x + dx, y + dy) not in cells for dx, dy in ((1, 0), (-1, 0), (0, 1)))}
    rows = {}
    for x, y in cells: rows.setdefault(y, []).append(x)
    lining = d in (0, 1, 7)                                                     # von vorn sieht man das Futter
    mode = 'cover' if d in (3, 4, 5) else 'behind'
    for (x, y) in cells:
        if (x, y) in rim: out[(x, y)] = ('o', mode); continue
        xs = rows[y]; cx = (min(xs) + max(xs)) / 2; hw = max(1.0, (max(xs) - min(xs)) / 2)
        u = (x - cx) / hw
        if d == 6: u = -u                                                       # von Westen: Licht bleibt rechts, der Stoff hängt links
        amp = max(0.0, min(1.0, (y - 14) / 4))                                  # über den Schultern glatt, darunter Falten
        k = (x - cx) / (1 + (y - 12) / 9)                                       # Falten fächern nach unten auf
        fold = amp * math.cos(k * 1.7 + 0.6)
        t = 2.5 + 0.7 * u - 0.04 * (y - 12) + 1.1 * fold + (0.5 if fold > 0.8 else 0)   # Faltengrate glänzen
        if y <= 13: t += 0.8                                                    # Kragen über den Schultern
        if y == 14: t -= 0.9                                                    # Schattenkante unter dem Kragen
        if lining: out[(x, y)] = (_dither('pqr', t - 0.6, x, y), mode); continue
        out[(x, y)] = (_dither('abcde', t, x, y), mode)
        if not side and y == 27: out[(x, y)] = ('g' if x % 2 else 'k', mode)  # geflochtene Goldborte am Saum
        if not side and y == 25 and (x - 1) % 4 == 2: out[(x, y)] = ('g', mode)   # gestickte Goldpunkte
        if side and y == 27: out[(x, y)] = ('g' if x % 2 else 'k', mode)
    for p in _CAPE_CLASP.get(d, []): out[p] = ('x', 'over')
    return out
# Köcher: Lederköcher schräg auf dem Rücken, oben ragen die Federn der Pfeile über die linke Schulter (von hinten links im
# Bild, von vorn rechts); der Riemen läuft wie bei Rowans Tasche quer über die Brust zur rechten Hüfte
_QUIVER = ['w.f...', 'wwff..', '.wfff.', 'oyyyo.', 'olmdo.', '.olmdo', '.olmdo', '..olmdo', '..olmdo', '...olmdo', '...olmdo',
           '....olmdo', '....olmdo', '.....oooo']
_QUIVER_SIDE = ['w.f.', 'wfff', '.ff.', 'oyyo', 'olmo', 'olmo', 'olmo', 'olmo', 'olmo', 'olmo', 'olmo', 'olmo', '.oo.']
def quiver(d):
    out = {}
    if d in (3, 4, 5): _grid({3: 1, 4: 0, 5: 1}[d], 9, _QUIVER, 'over', out)
    elif d in (0, 1, 7): _grid({0: 14, 1: 14, 7: 13}[d], 9, ['.f.w', 'fffw', 'f.ff', '.oyy', '.olm'], 'behind', out)
    elif d == 2: _grid(2, 8, _QUIVER_SIDE, 'behind', out)
    elif d == 6: _grid(12, 8, _mir(_QUIVER_SIDE), 'behind', out)
    for (x, y) in STRAP_PATH[d]: out[(x, y)] = ('s' if (x + y) % 3 else 't', 'over')
    return out
# ══ Umhängetaschen-Varianten ══
def mushroom(d):
    """Fliegenpilz-Tasche: roter Hut mit weißen Tupfen, cremefarbener Stiel"""
    def rows_of(d, rows):
        w = len(rows[0])
        if w == 6: return ['.oooo.', 'oxmmxo', 'ommlmo', 'oooooo', '.oyyo.', '.oyyo.', '.oooo.']
        if d == 7: return ['.oo', 'oxm', 'oml', 'ooo', '.oy', '.oy', '.oo']
        return ['oo.', 'mxo', 'lmo', 'ooo', 'yo.', 'yo.', 'oo.']
    return satchel(d, rows_of)
def bandolier(d):
    """Trankgurt: Rowans Riemen quer über die Brust, daran drei Phiolen (rot, blau, grün) mit Korken, ohne Tasche"""
    out = {}
    path = STRAP_PATH[d]
    for (x, y) in path: out[(x, y)] = ('s' if (x + y) % 3 else 't', 'over')
    if d in (0, 1, 2, 6, 7) and path:
        spots = [p for p in path if 13 <= p[1] <= 18]
        for k, (x, y) in enumerate(spots[::2][:3]):
            ch = 'xyz'[k]
            _grid(x, y, ['c', ch, ch], 'over', out)
    return out

# Taschen: Zeichnung und Farben (o, d, m, l, x, y, s Riemen, t Riemen hell); None = Rowans Originalfarben
STYLES = {
    'default': (default, {'o': '#553220', 'm': '#80502c', 'l': '#ad7a44', 'x': '#f2c23e', 's': '#553220', 't': '#80502c'}, True),
    'canvas_messenger': (satchel, {'o': '#2b3018', 'm': '#4d5a2c', 'l': '#76843e', 'x': '#c43a2a', 's': '#3b3a22', 't': '#5d5a36'}, False),
    'courier_bag': (courier, {'o': '#4a1e0c', 'm': '#c45a1a', 'l': '#ec8a34', 'x': '#1a1a2e', 'y': '#e6e6ee', 's': '#1a1a2e', 't': '#3a3a4e'}, False),
    'tote_bag': (tote, {'o': '#7a6a4e', 'm': '#cbbd9c', 'l': '#ece2c8', 'x': '#c42a3a', 's': '#7a6a4e', 't': '#b0a07c'}, False),
    'backpack': (backpack, {'o': '#1a1a3a', 'd': '#2a3a7a', 'm': '#3456a8', 'l': '#4f7ad0', 'x': '#e8c33c', 's': '#1a1a2e'}, False),
    'deck_pouch': (pouch, {'o': '#3e2210', 'm': '#a8743e', 'l': '#d0a060', 'x': '#f0e8d0'}, False),
    'ladybug_backpack': (ladybug, {'o': '#2a0408', 'd': '#8a1420', 'm': '#c42a30', 'l': '#e85a4a', 'x': '#0a0a12', 'y': '#1c1c2c', 'z': '#4a0810', 's': '#1a1a2e'}, False),
    'teddy_backpack': (teddy, {'o': '#2a1608', 'd': '#5a3418', 'm': '#8a5a2c', 'l': '#b48048', 'x': '#0a0a12', 'y': '#e2c49a', 's': '#3a2410'}, False),
    'dragon_wings': (dragon_wings, {'o': '#140a1c', 'd': '#2c1a3a', 'm': '#4a2c58', 'l': '#6a4478', 'y': '#d0a020', 'x': '#2c1a3a', 'w': '#c07ab0', 'v': '#8a4a8a', 's': '#140a1c'}, False),
    'turtle_shell': (turtle, {'o': '#0c240e', 'd': '#1c4a1c', 'm': '#2e6e2a', 'l': '#4e9a3a', 'x': '#c4b46a', 's': '#3a2a14'}, False),
    'guitar_case': (guitar_case, {'o': '#2a1608', 'm': '#7a4a24', 'x': '#f0c83c', 's': '#3a2410'}, False),
    'deck_box': (deck_box, {'o': '#0a0a24', 'd': '#141c48', 'm': '#22306e', 'l': '#34489a', 'x': '#dcb040', 'y': '#b0842a', 's': '#141420'}, False),
    'jetpack': (jetpack, {'o': '#1a1c28', 'd': '#5a6070', 'm': '#8c93a6', 'l': '#c4cad6', 'r': '#c42a30', 'b': '#2a2c3a', 'x': '#24243a', 'f': '#f08a34', 's': '#1a1a2e'}, False),
    'kitty_window': (kitty, {'o': '#2a1a3a', 'd': '#5a4a8a', 'm': '#8a78c0', 'l': '#b4a4e0', 'g': '#9ad0e8', 'k': '#f08a34', 'e': '#14301c', 'p': '#f0a0b8', 's': '#2a1a3a', 'x': '#f0c83c'}, False),
    'mushroom_satchel': (mushroom, {'o': '#3a0a10', 'm': '#c42a30', 'l': '#e85a4a', 'x': '#f8f8f4', 'y': '#e8d8b4', 's': '#5a3c24', 't': '#8a6440'}, False),
    'potion_bandolier': (bandolier, {'s': '#5a3418', 't': '#8a5a2c', 'c': '#c4a070', 'x': '#d02a3a', 'y': '#3a7ad0', 'z': '#4ab43a'}, False),
    'cape': (cape, {'o': '#0c0414', 'a': '#1c0a2a', 'b': '#36124a', 'c': '#521c6a', 'd': '#74308c', 'e': '#9a54b0', 'g': '#f6dc78',
              'k': '#b0842a', 'x': '#f0c83c', 'p': '#521c6a', 'q': '#74308c', 'r': '#9a54b0'}, False),
    'quiver': (quiver, {'o': '#2a1608', 'd': '#5a3418', 'm': '#8a5a2c', 'l': '#b48048', 'y': '#c49a20', 'w': '#f8f8f4', 'f': '#d02a3a', 's': '#3a2410', 't': '#6a4426'}, False),
    'angel_wings': (angel_wings, {'o': '#7a7ad8', 'm': '#c4c4f0', 'l': '#f6ffff'}, False),
    'fanny_pack': (fanny, {'o': '#3a0c2a', 'd': '#9a2a5a', 'm': '#c83c6c', 'l': '#f06c9a', 'x': '#2ac0c0', 's': '#a8306a', 't': '#6e1a44'}, False),
}

def render(id_, d, snap):
    """Ansicht d der Tasche id_ → {(x, y): ((r, g, b, a), mode)}; snap(hex) rastet auf die Palette ein"""
    fn, colors, exact = STYLES[id_]
    col = (lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)) if exact else snap
    return {p: (col(colors[ch]), m) for p, (ch, m) in fn(d).items()}
