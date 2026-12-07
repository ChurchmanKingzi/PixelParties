#!/usr/bin/env python3
"""Laufanimation für Rowans Charset: leitet aus den acht Standbildern je zwei Schritt-Frames ab.

Aufruf (aus dem Repo-Wurzelverzeichnis):  python3 academy/tools/rowan_walk.py [--preview <gif>] [--sheet <png>]

Liest  public/academy/assets/charsets/rowan.png, rowan_jacket.png   (8 Ansichten à 18×31, nur Stand; die Originale)
       und rowan_bald.png, rowan_jacket_bald.png (Glatze als Grundfigur für Frisuren; academy/tools/rowan_bald.py),
       rowan_nobag.png, rowan_jacket_nobag.png, rowan_bald_nobag.png (ohne Tasche; academy/tools/rowan_nobag.py)
Schreibt public/academy/assets/charsets/<name>_walk.png, also rowan_walk.png, rowan_jacket_walk.png, rowan_bald_walk.png,
         rowan_jacket_bald_walk.png  (Raster 8 × 3: Spalte = Richtung
         S SE E NE N NW W SW, Zeile = Phase 0 Stand, 1 linker Fuß vor, 2 rechter Fuß vor) und rowan_walk.json.
Laufzyklus in der Engine: 1, 0, 2, 0 (academy/src/engine.js, drawFigure). Die Kleidung (academy/tools/clothes.py) liest die
_walk-Fassungen; ihre Masken entstehen je Frame, darum folgt sie den Schritten von selbst.

Ein Schritt-Frame (Kontaktpose) entsteht so — beide Varianten mit denselben Regeln, Kopf, Beine und Tasche sind pixelgleich:
  * Oberkörper (alles außer Hose und Schuhen, auch Tasche und Riemen) 1 px tiefer: die Hüfte sinkt beim Aufsetzen.
  * Beine: die Hose teilt sich an der Naht (Spalte mit Umriss zwischen den Beinen bzw. Lücke über den Schuhen) in zwei Beine.
      - von vorn/hinten/schräg: das hintere Bein hebt die Ferse (1 px höher, schräg zusätzlich 1 px gegen die Blickrichtung),
        das vordere setzt schräg 1 px in Blickrichtung auf;
      - von der Seite: Schrittstellung, das vordere Bein schert in Blickrichtung aus, das hintere zurück; jedes bekommt
        einen eigenen Schuh (Kappe vorn), das nahe Bein liegt über dem fernen.
  * Arme schwingen gegengleich zu den Beinen: von der Seite die Hand ±1 px waagerecht, sonst bleibt die Hand des nach
    hinten schwingenden Arms auf Standhöhe (wird also relativ zum Körper 1 px gehoben).
Rowans rechte Seite liegt bei Blickrichtung (fx, fy) in Richtung (−fy, fx): von vorn links im Bild, von hinten rechts,
von rechts gesehen (E) zur Kamera hin.
"""
import json, os, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CS = os.path.join(ROOT, 'public', 'academy', 'assets', 'charsets')
FW, FH, N, PH = 18, 31, 8, 3
FACE = [(0, 1), (1, 1), (1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1)]
hx = lambda c: '#%02x%02x%02x' % c[:3]
PANTS = {'#25243e', '#3a3d5c', '#121226'}
SHOES = {'#0e0000', '#42312a', '#331f1e', '#261716'}
LEG = PANTS | SHOES
OUTL = '#121226'                       # Umriss der Hose
SKIN = {'#a85c50', '#dc9c78', '#f2c49c', '#ffe2c4'}
SHOE_OUT, SHOE_TOP, SHOE_MID, SHOE_DK = '#0e0000', '#42312a', '#331f1e', '#261716'
HIP = 22                               # ab hier bewegen sich die Beine, darüber bleibt die Hüfte

def frames(im):
    return [{(x, y): im.getpixel((f * FW + x, y)) for y in range(FH) for x in range(FW) if im.getpixel((f * FW + x, y))[3]} for f in range(N)]

def split_legs(px):
    """Hose/Schuhe in zwei Beine teilen: links (A) und rechts (B) der Naht; Nahtspalte zählt zu A"""
    leg = {p: c for p, c in px.items() if hx(c) in LEG}
    xs = sorted({x for x, y in leg})
    seam = None
    for x in xs[1:-1]:                 # Lücke über den Schuhen
        if (x, 27) not in leg and any((a, 27) in leg for a in range(x)) and any((a, 27) in leg for a in range(x + 1, FW)): seam = x; break
    if seam is None:                   # Seitenansicht: Umrissspalte zwischen den Beinen
        for x in xs[1:-1]:
            inner = lambda q: q in leg and hx(leg[q]) != OUTL
            if all(hx(leg.get((x, y), (0, 0, 0, 0))) == OUTL for y in range(23, 27)) and any(inner((x + 1, y)) for y in range(23, 27)) and any(inner((x - 1, y)) for y in range(23, 27)):
                seam = x; break
    if seam is None:                   # Seitenansicht hinter der Tasche: zwei Umrisse nebeneinander (…v x x v…) unter der Tasche
        inner = lambda q: q in leg and hx(leg[q]) != OUTL
        for y in range(26, 22, -1):
            for x in xs:
                if inner((x - 1, y)) and hx(leg.get((x, y), (0, 0, 0, 0))) == OUTL and hx(leg.get((x + 1, y), (0, 0, 0, 0))) == OUTL and inner((x + 2, y)):
                    seam = x; break
            if seam is not None: break
    assert seam is not None, 'keine Naht gefunden: ' + str(sorted(leg)[:4])
    A = {p: c for p, c in leg.items() if p[0] <= seam}
    B = {p: c for p, c in leg.items() if p[0] > seam}
    return A, B, seam

def shift(d, dx, dy, y0=0):
    """Pixel ab Zeile y0 verschieben, darüber bleiben"""
    return {((x + dx, y + dy) if y >= y0 else (x, y)): c for (x, y), c in d.items()}

def col(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
PV, PW = '#25243e', '#3a3d5c'           # Hose dunkel / hell

def side_leg(hc, off, sx, far):
    """Seitenansicht, Kontaktpose: ein Bein als schräger Streifen von der Hüftmitte hc (Zeile HIP+1) bis zum Knöchel bei
    hc+off (Zeile 27), 4 px breit mit Umriss; nahes Bein mit heller Vorderkante, fernes dunkel. Dazu ein 5-px-Schuh."""
    out = {}
    inner = [PV, PV] if far else ([PW, PV] if sx > 0 else [PV, PW])     # Licht vorn
    for y in range(HIP + 1, 28):
        x0 = round(hc - 2 + off * (y - HIP - 1) / (27 - HIP - 1))
        if y == 27: cols = [OUTL] * 4
        else: cols = [OUTL] + inner + [OUTL]
        for j, h in enumerate(cols): out[(x0 + j, y)] = col(h)
    row = sorted(x for x, yy in out if yy == 27)
    heel = row[0] if sx > 0 else row[-1]
    shoe = ['yyyy.', 'yABBy', 'yyyyy'] if far else ['yyyy.', 'yzzAy', 'yyyyy']
    for i, r in enumerate(shoe):
        for j, ch in enumerate(r):
            if ch != '.': out[(heel + j * sx, 28 + i)] = col({'y': SHOE_OUT, 'z': SHOE_TOP, 'A': SHOE_MID, 'B': SHOE_DK}[ch])
    return out

def step(px, d, phase):
    """Schritt-Frame (phase 1: linker Fuß vor, 2: rechter Fuß vor) aus dem Standbild px der Ansicht d"""
    fx, fy = FACE[d]
    rx, ry = -fy, fx                                   # Rowans rechte Seite
    upper = {p: c for p, c in px.items() if hx(c) not in LEG}
    A, B, seam = split_legs(px)
    side = fy == 0
    if side:
        near_is_B = True                               # helleres Bein rechts der Naht liegt vorn (beide Seitenansichten)
        right_is_near = ry > 0
        right = B if right_is_near else A
    else:
        right = A if rx < 0 else B
    left = B if right is A else A
    fwd_leg, back_leg = (left, right) if phase == 1 else (right, left)
    # ── Beine ──
    if side:
        # umgekehrtes V: beide Beine ab der Hüftmitte (Mitte der Schuhe im Stand), Füße 3 px vor bzw. hinter ihr;
        # das ferne Bein zuerst, das nahe darüber
        shoes = [x for (x, y), c in px.items() if hx(c) in SHOES and y == 29]
        hc = (min(shoes) + max(shoes) + 1) / 2
        legs = {}
        for leg in (A, B):                             # A fern, B nah (helleres Bein im Stand)
            legs.update(side_leg(hc, (3 if leg is fwd_leg else -3) * fx, fx, leg is A))
    else:
        f2 = shift(fwd_leg, fx, 0, 26) if fx else dict(fwd_leg)
        b2 = shift(back_leg, 0, -1, HIP + 1)
        if fx: b2 = shift(b2, -fx, 0, 25)
        else:                                          # gerade von vorn/hinten: Beine rücken unter den Körper zusammen
            inward = lambda l: 1 if l is A else -1
            f2 = shift(f2, inward(fwd_leg), 0, 25)
            b2 = shift(b2, inward(back_leg), 0, 24)
            # die gehobene Ferse wirkt verkürzt: der Schuh verliert eine Spalte innen (Umriss rückt nach), damit zwischen
            # den Füßen eine Lücke bleibt
            sx = [x for (x, y), c in b2.items() if hx(c) in SHOES]
            k = -1 if back_leg is A else 1             # nach außen
            inner_x = max(sx) if back_leg is A else min(sx)
            sh = {p: c for p, c in b2.items() if hx(c) in SHOES}
            b2 = {p: c for p, c in b2.items() if p not in sh}
            for (x, y), c in sh.items():
                if x == inner_x + k: continue
                b2[(x + k, y) if x == inner_x else (x, y)] = c
        b2 = {p: c for p, c in b2.items() if p[1] >= HIP or p in back_leg}
        legs = {}
        # das nähere Bein zuletzt: von vorn/schräg vorn das vordere, von hinten das hintere
        order = (b2, f2) if fy >= 0 else (f2, b2)
        for l in order: legs.update(l)
    # Hüfte schließen: Zeilen über HIP+1 wie im Stand
    for (x, y), c in A.items() | B.items():
        if y <= HIP: legs[(x, y)] = c
    # ── Oberkörper 1 px tiefer, Hände schwingen ──
    up = shift(upper, 0, 1)
    hands = {p for p in up if hx(up[p]) in SKIN and p[1] >= 16}
    if side:
        swing = (1 if (phase == 1) == (ry > 0) else -1) * fx   # das nahe Arm: rechter Arm schwingt mit dem linken Fuß vor
        moved = {(x + swing, y): up[(x, y)] for (x, y) in hands}
        for p in hands:
            q = (p[0] - swing, p[1])
            up[p] = up[q] if q in up and q not in hands else None
        up = {p: c for p, c in up.items() if c is not None}
        up.update(moved)
    else:
        body_ = [x for (x, y), c in px.items() if hx(c) not in LEG and y >= 12]   # ohne Kopf: Frisur/Glatze ändern nichts
        cx = sum(body_) / max(1, len(body_))
        back_side = -rx if phase == 1 else rx         # der Arm auf der Seite des vorderen Beins schwingt nach hinten
        lift = {p for p in hands if (p[0] < cx) == (back_side < 0)}
        moved = {(x, y - 1): up[(x, y)] for (x, y) in lift}
        for p in lift:
            if (p[0], p[1] + 1) not in lift: up.pop(p)
        up.update(moved)
    out = dict(legs); out.update(up)
    return {p: c for p, c in out.items() if 0 <= p[0] < FW and 0 <= p[1] < FH}

def build(src):
    im = Image.open(os.path.join(CS, src)).convert('RGBA')
    assert im.size == (FW * N, FH), src
    fr = frames(im)
    out = Image.new('RGBA', (FW * N, FH * PH), (0, 0, 0, 0))
    for d in range(N):
        for ph in range(PH):
            px = fr[d] if ph == 0 else step(fr[d], d, ph)
            for (x, y), c in px.items(): out.putpixel((d * FW + x, ph * FH + y), c)
    return out

if __name__ == '__main__':
    res = {}
    # _bald: academy/tools/rowan_bald.py; _nobag (ohne Umhängetasche, Grundfiguren der Kleidung): academy/tools/rowan_nobag.py
    for src in ('rowan.png', 'rowan_jacket.png', 'rowan_bald.png', 'rowan_jacket_bald.png', 'rowan_nobag.png', 'rowan_jacket_nobag.png', 'rowan_bald_nobag.png'):
        im = build(src); dst = src.replace('.png', '_walk.png'); im.save(os.path.join(CS, dst), optimize=True); res[src] = im
    meta = {'name': 'rowan_walk', 'sheets': ['rowan_walk.png', 'rowan_jacket_walk.png', 'rowan_bald_walk.png', 'rowan_jacket_bald_walk.png',
                                           'rowan_nobag_walk.png', 'rowan_jacket_nobag_walk.png', 'rowan_bald_nobag_walk.png'], 'frameWidth': FW, 'frameHeight': FH,
            'columns': N, 'rows': PH, 'directions': ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'],
            'phases': ['stand', 'left foot forward', 'right foot forward'], 'cycle': [1, 0, 2, 0],
            'note': 'Erzeugt von academy/tools/rowan_walk.py aus rowan.png / rowan_jacket.png (nicht von Hand ändern). '
                    'Spalte = Richtung, Zeile = Phase; in Schritt-Frames sitzt der Oberkörper 1 px tiefer.'}
    with open(os.path.join(CS, 'rowan_walk.json'), 'w', encoding='utf-8') as fh:
        json.dump(meta, fh, ensure_ascii=False, indent=1); fh.write('\n')
    print('rowan_walk.png, rowan_jacket_walk.png: 8 Richtungen × 3 Phasen')
    if '--sheet' in sys.argv:
        p = sys.argv[sys.argv.index('--sheet') + 1]; sc = 8
        a = res['rowan.png']; b = res['rowan_jacket.png']
        sh = Image.new('RGBA', (a.width * sc, (a.height * 2 + 4) * sc), (60, 70, 90, 255))
        sh.alpha_composite(a.resize((a.width * sc, a.height * sc), Image.NEAREST), (0, 0))
        sh.alpha_composite(b.resize((b.width * sc, b.height * sc), Image.NEAREST), (0, (a.height + 4) * sc))
        sh.save(p); print('Blatt:', p)
    if '--preview' in sys.argv:
        p = sys.argv[sys.argv.index('--preview') + 1]; sc = 6
        a = res['rowan.png']; frames_ = []
        for ph in (1, 0, 2, 0):
            fr_ = Image.new('RGBA', (FW * N * sc, FH * sc), (60, 70, 90, 255))
            fr_.alpha_composite(a.crop((0, ph * FH, FW * N, (ph + 1) * FH)).resize((FW * N * sc, FH * sc), Image.NEAREST))
            frames_.append(fr_.convert('RGB'))
        frames_[0].save(p, save_all=True, append_images=frames_[1:], duration=143, loop=0)
        print('Vorschau:', p)
