#!/usr/bin/env python3
"""Laufanimation für alle Figuren mit 8-Richtungs-Charset (Spielgestalter 7.12.2026: „eine Laufanimation für alle Charaktere,
die bisher bereits acht Richtungen haben“). Rowan hat sein eigenes, auf seine Farben abgestimmtes Werkzeug (rowan_walk.py);
dieses hier arbeitet allgemein, ohne Farbtabellen, nur mit der Form der Figur.

Aufruf (aus dem Repo-Wurzelverzeichnis):  python3 academy/tools/walk.py [name …] [--sheet <png>]
Liest  public/academy/assets/charsets/<name>.json + .png  (8 Ansichten S SE E NE N NW W SW, nur Stand; die Originale)
Schreibt public/academy/assets/charsets/<name>_walk.png  (Raster 8 × 3: Spalte = Richtung, Zeile = Phase 0 Stand,
         1 linker Fuß vor, 2 rechter Fuß vor) und charsets/walk.json (Liste der Figuren mit Laufbildern, Breite, Höhe).
Laufzyklus in der Engine wie bei Rowan: 1, 0, 2, 0 (academy/src/engine.js, walkFrame). Nie von Hand ändern, neu erzeugen.

Ein Schritt-Bild (Kontaktpose) entsteht so:
  * Beine finden: in der Vorderansicht (S) von den Füßen aufwärts die Lücke bzw. dunkle Naht zwischen den Beinen; wo sie
    in heller Kleidung endet, liegt die Hüfte. Bei Kleidern und Mänteln bleiben so nur die Füße unter dem Saum übrig.
    Beinpixel sind die Pixel unterhalb der Hüfte, die über der Breite der Füße liegen; Hände, Taschen, Schirme daneben
    gehören zum Oberkörper.
  * Oberkörper (alles andere) 1 px tiefer: die Hüfte sinkt beim Aufsetzen, bei jeder Figur (Spielgestalter: auch Figuren in
    langen Gewändern wippen). Schaut nur der Fuß unter dem Saum hervor, liegt der zur Kamera nähere Fuß vor dem Saum.
  * von vorn/hinten/schräg: das hintere Bein hebt den Fuß 1 px; schräg setzt das vordere Bein zusätzlich 1 px in
    Blickrichtung auf und das hintere 1 px dagegen. Welches Bein vorn ist, folgt der Blickrichtung (linke Seite der
    Figur bei Blick (fx, fy) liegt in Richtung (fy, −fx), y nach unten).
  * von der Seite (E/W): das nahe (vordere, gut sichtbare) Bein samt Schuh schert unten gestuft 1 px (ab 5 Zeilen Beinlänge
    2 px) vor bzw. zurück, das ferne – eine abgedunkelte Kopie, die an seiner eigenen Stelle dahinter ansetzt – gegengleich.
  * Getragenes zwischen den Beinen (PROP, z. B. Georgies Drache) bleibt samt Umriss beim Oberkörper.
Alles bleibt pixelgenau aus den Originalfarben (keine neuen Farben, Palette unberührt).
"""
import colorsys, json, os, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CS = os.path.join(ROOT, 'public', 'academy', 'assets', 'charsets')
N, PH = 8, 3
TOP = 1                                                     # leere Zeile über jeder Figur im Laufblatt
PADX = 5                                                    # Arbeitsrand links und rechts (danach zugeschnitten)
FACE = [(0, 1), (1, 1), (1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1)]
SKIP = {'rowan', 'rowan_jacket', 'rowan_walk'}            # Rowan: rowan_walk.py

# Beinlänge je Figur, von Hand an der Vorderansicht abgelesen: oberste Zeile, die noch zum Bein gehört, gezählt von der
# Fußzeile (0) aufwärts. Bei Kleidern, Röcken, Roben und langen Mänteln nur das, was unter dem Saum hervorschaut
# (≤ 2: Füße unter dem Saum, der Oberkörper sinkt dann nicht). Fehlt eine Figur, sucht find_legs die Hüfte selbst.
LEGS = {
    'abel': 7, 'anni': 4, 'ashdown': 7, 'ashton': 6, 'baylee': 5, 'bex': 2, 'branden': 1, 'camille': 3,
    'cas': 9, 'cati': 3, 'dmitri': 6, 'eberhart': 7, 'ed': 7, 'eloise': 2, 'fiona': 3, 'freddie': 4,
    'freya': 6, 'georgie': 2, 'gideon': 8, 'hana': 3, 'hedda': 2, 'imara': 2, 'inya': 2, 'isolde': 3,
    'jessica': 3, 'junho': 8, 'leona': 2, 'lilia': 2, 'livvie': 3, 'magnus': 8, 'marit': 3, 'mikoto': 6,
    'nathan': 1, 'noor': 2, 'ophelia': 6, 'pippa': 4, 'rafa': 5, 'rana': 1, 'rox': 9, 'sammy': 2,
    'saoirse': 2, 'sunny': 4, 'teobalt': 1, 'thandi': 1, 'tobias': 6, 'tomi': 7, 'trixie': 5, 'vicar': 3,
    'victoria': 1, 'viktor': 3, 'willas': 5, 'zeynep': 8,
}

# Von der Seite (E/W) eigene Beinlänge: sichtbare Beinzeilen unter Rock, Mantel oder Hemd bis zur Fußzeile (Spielgestalter
# 7.12.2026: bei Bex, Camille, Eloise … „bewegen sich die Beine gar nicht, sondern nur ihre Füße“ – die Hüfte lag zu tief).
SIDE_LEGS = {
    'anni': 3, 'ashton': 6, 'baylee': 3, 'bex': 3, 'camille': 4, 'cati': 3, 'eberhart': 5, 'eloise': 4, 'fiona': 3,
    'hana': 3, 'hedda': 2, 'imara': 2, 'inya': 4, 'isolde': 5, 'jessica': 4, 'junho': 7, 'leona': 2, 'lilia': 3,
    'livvie': 2, 'marit': 3, 'mikoto': 7, 'noor': 2, 'pippa': 1, 'rafa': 7, 'rana': 2, 'sammy': 4, 'saoirse': 2,
    'sunny': 2, 'thandi': 2, 'vicar': 3, 'victoria': 2,
}
# Beine, die unter einem Rock, Kleid, Mantel oder einer Robe hervorkommen: die Hüfte liegt verdeckt darüber, also schwingt
# schon die oberste sichtbare Beinzeile mit (sonst bewegten sich nur die Füße)
SKIRT = {
    'anni', 'baylee', 'bex', 'branden', 'camille', 'cati', 'eloise', 'fiona', 'georgie', 'hana', 'hedda', 'imara', 'inya',
    'isolde', 'jessica', 'leona', 'lilia', 'livvie', 'marit', 'nathan', 'noor', 'pippa', 'rana', 'saoirse', 'sunny',
    'teobalt', 'thandi', 'vicar', 'victoria',
}

lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]

# Getragenes, das bis zwischen die Beine reicht, aber nicht mitläuft (Spielgestalter: „Georgies Drache sollte keine
# Laufanimation haben, sie trägt ihn nur“): Farbtest je Figur; solche Pixel und ihr dunkler Umriss bleiben beim Körper.
PROP = {
    'georgie': lambda c: (c[1] > c[0] + 40 and c[1] > c[2] + 30) or sum(c[:3]) > 600,   # grünes Plüschtier mit weißem Bauch
    'inya': (lambda c: c[:3] in ((0xfb, 0xf4, 0xe6), (0xe8, 0x7a, 0xa0)), 0),          # Blüten zu ihren Füßen (ohne Umriss)
    # Enden der Decke hängen VOR den Beinen (Spielgestalter: „sollten nicht teilweise verdeckt werden“), samt braunem Rand
    'dmitri': (lambda c: c[:3] in ((0xa0, 0x8a, 0x68), (0xcd, 0xbb, 0x96), (0xe6, 0xe6, 0xe6)), 65),
}
# Was am Fuß hängt und von der Seite hinter der Trennspalte liegt, aber mit ihm schwingt (Eds Sporen an der Ferse, an beiden Füßen)
NEARFOOT = {
    'ed': lambda c: c[:3] in ((0xb3, 0xb3, 0xb3), (0x9f, 0x9f, 0x9f)),
}

def frames(im, fw):
    out = []
    for f in range(N):
        px = {}
        for y in range(im.height):
            for x in range(fw):
                c = im.getpixel((f * fw + x, y))
                if c[3]: px[(x, y)] = c
        out.append(px)
    return out

def runs(xs):
    xs = sorted(xs); r = []; cur = [xs[0]]
    for x in xs[1:]:
        if x == cur[-1] + 1: cur.append(x)
        else: r.append(cur); cur = [x]
    r.append(cur); return r

def dark(px, x, y):
    c = px.get((x, y))
    if c is None: return True
    # Naht: deutlich dunkler als beide Nachbarn oder sehr dunkel
    l = lum(c); nb = [lum(px[q]) for q in ((x - 1, y), (x + 1, y)) if q in px]
    return l < 45 or (nb and l < min(nb) - 25)

def body_feet(px, ax):
    """Fußzeile und Füße nahe der Körperachse ax (Requisiten wie Schirme, Krücken, Taschen daneben zählen nicht)"""
    near = [(x, y) for x, y in px if abs(x - ax) <= 7]
    ybot = max(y for x, y in near)
    return ybot, [x for x, y in near if y >= ybot - 1]

def find_legs(px, ax, cap):
    """→ (Naht-Spalte xs, Hüftzeile hip, Fußzeile ybot) oder None; ax Körperachse, cap größte Beinlänge"""
    ybot, feet = body_feet(px, ax)
    cx = (min(feet) + max(feet)) / 2 if feet else ax
    seam = None
    for y in range(ybot, ybot - 4, -1):                     # Lücke zwischen den Füßen
        row = [x for x, yy in px if yy == y and abs(x - ax) <= 7]
        if not row: continue
        rs = runs(row)
        best = None
        for a, b in zip(rs, rs[1:]):
            g = (a[-1] + b[0]) / 2
            if abs(g - cx) <= 4 and (best is None or abs(g - cx) < abs(best - cx)): best = g
        if best is not None: seam = int(round(best)); break
    if seam is None:                                         # keine Lücke: dunkle Naht in der Mitte der Fußzeilen
        for dx in (0, -1, 1, -2, 2):
            x = int(round(cx)) + dx
            if all(dark(px, x, y) and (x - 1, y) in px and (x + 1, y) in px for y in (ybot - 1, ybot - 2)): seam = x; break
    if seam is None: return None
    hip = ybot
    while hip > ybot - cap and dark(px, seam, hip - 1): hip -= 1
    if ybot - hip < 1: hip = ybot - 1
    return seam, hip, ybot

def split(px, seam, hip, ybot, ax, prop=None):
    """Beinpixel (über der Breite der Füße, unterhalb der Hüfte) → (links von der Naht, rechts), Rest"""
    keep = set()
    outline = 60                                             # Umriss: Nachbarn dunkler als das
    if isinstance(prop, tuple): prop, outline = prop
    if prop:                                                 # Getragenes samt dunklem Umriss gehört zum Oberkörper
        keep = {p for p, c in px.items() if prop(c)}
    if prop and outline:
        keep |= {(x + dx, y + dy) for x, y in keep for dx in (-1, 0, 1) for dy in (-1, 0, 1)
                 if (x + dx, y + dy) in px and lum(px[(x + dx, y + dy)]) < outline}
    feet = [x for x in body_feet({p: c for p, c in px.items() if p not in keep}, ax)[1]] or [seam]
    x0, x1 = min(feet) - 1, max(feet) + 1
    A, B, rest = {}, {}, {}
    for (x, y), c in px.items():
        if y >= hip and x0 <= x <= x1 and (x, y) not in keep:
            if x < seam: A[(x, y)] = c
            elif x > seam: B[(x, y)] = c
            else: (A if c is not None else B)[(x, y)] = c      # Nahtspalte bleibt beim linken Bein (dunkler Rand)
        else: rest[(x, y)] = c
    return A, B, rest, {p: rest[p] for p in keep}

def paint(dst, src, dx=0, dy=0, fh=99, fw=99):
    for (x, y), c in src.items():
        if 0 <= x + dx < fw and 0 <= y + dy < fh: dst[(x + dx, y + dy)] = c

def shade_map(cols, nb=None):
    """je Farbe die nächstdunklere derselben Farbtreppe aus den eigenen Farben der Figur (fernes Bein von der Seite): Haut
    bleibt Haut, Grau bleibt Grau (Spielgestalter: Annis Beine bekamen rote Konturen, Ashtons graue Hose Lila); keine
    neuen Farben. Umrissfarben bleiben, wie sie sind. nb: Farbpaare, die an der Figur nebeneinander liegen – eine Stufe
    derselben Treppe grenzt an ihre Nachbarstufe (so wird ein brauner Schuh nicht zum roten Schal)."""
    hsv = {c: colorsys.rgb_to_hsv(*(v / 255 for v in c[:3])) for c in cols}
    def gray(c): return hsv[c][1] < 0.15 or hsv[c][2] < 0.12
    def dh(a, b): d = abs(hsv[a][0] - hsv[b][0]); return min(d, 1 - d)
    m = {}
    for c in cols:
        l = lum(c)
        if l < 45: m[c] = c; continue
        lo_ = 0.6 if gray(c) else 0.55                       # eine Stufe tiefer; bei Grau nie bis zur Umrissfarbe (Gideon)
        darker = [k for k in cols if l * lo_ <= lum(k) < l - 6 and (nb is None or (c, k) in nb)]
        same = [k for k in darker if gray(k)] if gray(c) else [k for k in darker if not gray(k) and dh(c, k) < 0.07
                                                                     and abs(hsv[c][1] - hsv[k][1]) < 0.3]   # Haut wird nicht Sandale
        m[c] = max(same, key=lum) if same else c
    return m

def outline_back(o, fx):
    """Schnittkante eines Beins nachziehen: hat eine Kante einer Zeile einen Umriss (dunkler als das Pixel daneben), bekommt die
    andere dieselbe Umrissfarbe (Spielgestalter: fehlende Konturen an Innenseiten, Fersen und Fußspitzen)"""
    rows = {}
    for (x, y) in o: rows.setdefault(y, []).append(x)
    def edge(p, inner):
        if inner not in o: return True
        return lum(o[p]) < 45 or lum(o[p]) < lum(o[inner]) - 25
    for y, xs in rows.items():
        if len(xs) < 3: continue
        f, b = (max(xs), min(xs)) if fx > 0 else (min(xs), max(xs))
        if (b + fx, y) not in o: continue                    # abgesetztes Teil (Sporn)
        if edge((f, y), (f - fx, y)) and o[(b, y)] != o[(f, y)] and lum(o[(b, y)]) > lum(o[(f, y)]) + 12: o[(b, y)] = o[(f, y)]
        elif edge((b, y), (b + fx, y)) and (f - fx, y) in o and o[(f, y)] != o[(b, y)] and lum(o[(f, y)]) > lum(o[(b, y)]) + 12:
            o[(f, y)] = o[(b, y)]                            # auch vorn: das ferne Bein ist hinten geschnitten (Baylees Sandale)
    return o

def step(px, d, left_first, legs, fw, fh, ax, shade=None, prop=None, nearfoot=None, skirt=False):
    if not legs: return dict(px)
    seam, hip, ybot = legs
    fx, fy = FACE[d]
    A, B, rest, held = split(px, seam, hip, ybot, ax, prop)
    short = ybot - hip <= 2                                 # nur Füße unter einem Saum (Kleid, Robe, langer Mantel)
    sink = 1                                                # die Hüfte sinkt beim Aufsetzen, bei jeder Figur
    out = {}
    if fx and not fy:                                       # Seite: nahes Bein vor, fernes gegengleich zurück
        # Im Stand von der Seite ist das nahe Bein vorn gut zu sehen (rechts beim Blick nach rechts), das ferne nur als Streifen
        # dahinter (Spielgestalter zu Abel: „das besser sichtbare vordere Bein sollte sich vor- und zurückbewegen und das
        # schlechter sichtbare hintere sich invers dazu verhalten“). Das nahe Bein samt Schuh wird an der dunklen Umrissspalte
        # zwischen den Beinen herausgelöst und unten gestuft vor- bzw. zurückgeschert; das ferne ist eine abgedunkelte Kopie
        # des nahen, setzt an seiner eigenen Stelle an (off px dahinter) und schert gegengleich. Ohne erkennbare Trennung
        # (ein Beinblock, Robe) ist der ganze Block das nahe Bein, das ferne beginnt deckungsgleich.
        legs_all = {**A, **B}
        far_own = None
        L = max(1, ybot - hip); amp = 2 if L >= 3 or skirt else 1
        up = list(range(hip, hip + max(1, (L + 1) // 2)))       # Oberschenkel (über dem Schuh)
        nshoe = max(1, min(3, round(L * 0.4)))                   # Schuh: die untersten Zeilen bewegen sich als Ganzes
        ytop_shoe = ybot - nshoe + 1
        def front(y):
            r = [x * fx for (x, yy) in legs_all if yy == y]
            return max(r) if r else None
        while ytop_shoe - 1 > hip and ybot - ytop_shoe < 3 and front(ytop_shoe - 1) is not None and front(ytop_shoe - 2) is not None \
                and front(ytop_shoe - 1) > front(ytop_shoe - 2):
            ytop_shoe -= 1                                       # die Schuhspitze ragt höher hinauf: sie gehört zum Schuh (Willas)
        xs = [x for x, y in legs_all if y in up] or [x for x, y in legs_all]
        x0, x1 = min(xs), max(xs)
        need = len(up) - (1 if len(up) >= 3 else 0)              # eine Zeile darf abweichen (Schritt der Hose)
        cand = [x for x in range(x0 + 1, x1) if sum((x, y) in legs_all and dark(px, x, y) for y in up) >= need]
        seam2 = min(cand, key=lambda x: abs(x - (x0 + x1) / 2)) if cand else None
        if seam2 is not None:
            near = {p: c for p, c in legs_all.items() if (p[0] - seam2) * fx >= 0}
            off = (x0 if fx > 0 else x1) - seam2                     # fernes Bein: so weit hinter dem nahen
            # Ist das Bein hinter der Trennspalte deutlich breiter und heller, ist es das nahe (Gideon); das ferne liegt dann davor
            behind = {p: c for p, c in legs_all.items() if (p[0] - seam2) * fx <= 0}
            def bright(L_): v = [lum(c) for (x, y), c in L_.items() if y in up and lum(c) >= 45]; return sum(v) / len(v) if v else 0
            wid = lambda L_: len({x for x, y in L_ if y in up})
            if bright(behind) > bright(near) + 10 and wid(behind) >= wid(near) + 1:
                near = behind; off = (x1 if fx > 0 else x0) - seam2
            nw = len({x for x, y in near if y in up})
            if not (1 <= abs(off) <= 3 and nw >= 3 and (L >= 3 or skirt)): seam2 = None   # keine glaubhafte Trennung (Saum, Requisit)
            else:
                # Ist das ferne Bein im Stand ganz zu sehen (mindestens 2 helle Spalten), läuft es selbst – als Kopie des nahen
                # wären dünne Beine verknotet (Spielgestalter zu Fiona); nur ein Streifen (Abel) wird zur Kopie des nahen
                far_o = {p: c for p, c in legs_all.items() if (p[0] - seam2) * fx * (1 if near is not behind else -1) <= 0}
                fcols = {x for (x, y), c in far_o.items() if y in up and lum(c) >= 60 and not dark(px, x, y)}
                if len(fcols) >= 2: far_own = {(x - off, y): c for (x, y), c in far_o.items()}
        lw = [len({x for x, yy in legs_all if yy == y}) for y in range(hip, ytop_shoe)]
        if seam2 is None and L >= 3 and x1 - x0 + 1 >= 5 and lw and min(lw) >= 5:
            # ein breiter Block ohne innere Trennung (beide Beine decken sich): wie bei Abel gelten die hinteren 2 Spalten als
            # Streifen des fernen Beins; die neue Hinterkante des nahen bekommt zeilenweise die Umrissfarbe der Blockkante
            back = x0 if fx > 0 else x1
            seam2 = back + 2 * fx; off = back - seam2
            near = {p: c for p, c in legs_all.items() if (p[0] - seam2) * fx >= 0}
            for (x, y) in list(near):
                if x == seam2 and y < ytop_shoe and (back, y) in legs_all: near[(x, y)] = legs_all[(back, y)]
        elif seam2 is None:
            near, off = legs_all, 0
        spur = {}
        if nearfoot:                                             # Anhängsel an der Ferse (Sporn): später an jeden Schuh
            spur = {p: c for p, c in legs_all.items() if nearfoot(c)}
            near = {p: c for p, c in near.items() if not nearfoot(c)}
            sx_ = [x for (x, y) in legs_all if y >= ytop_shoe and (x, y) not in spur]
            spur_back = min(sx_) if fx > 0 else max(sx_)
        if os.environ.get('WALK_DEBUG') and left_first: print('  Seite', d, 'Beine', hip, '-', ybot, 'Trennspalte', seam2, 'fern um', off)
        near_fwd = left_first == (fx < 0)                        # linke Seite der Figur: beim Blick nach Osten fern
        sn = 1 if near_fwd else -1
        hidden = L if skirt else 0                                # verdeckte Beinzeilen unter dem Saum
        if skirt and L >= 2 and min(y for x, y in rest) > 0:      # oben ist Platz im Bild (sonst ragte Thandi hinaus)
            # Unter einem Rock würde der sinkende Saum die ohnehin kurzen Beine zudecken (ein Hautstreifen bliebe): der Körper
            # wippt hier nach oben, die Beine reichen eine Zeile weiter unter den Saum
            sink = -1
            near = {**{(x, y - 1): c for (x, y), c in near.items() if y == hip}, **near}
            if far_own: far_own = {**{(x, y - 1): c for (x, y), c in far_own.items() if y == hip}, **far_own}
        def sheared(Lg, top, bottom, dark_):
            """oben (Hüfte) um top versetzt, der Fuß um bottom, dazwischen gleichmäßig gestuft: von Zeile zu Zeile höchstens
            1 px (sonst reißt die Kontur), der Schuh als Ganzes; unter einem Saum liegt die Hüfte verdeckt darüber"""
            k = max(1, ytop_shoe - hip + hidden)
            o = {}
            for (x, y), c in Lg.items():
                i = min(k, max(0, y - hip + hidden))
                o[(x + top + round((bottom - top) * i / k), y)] = shade.get(c, c) if dark_ and shade else c
            o = outline_back(o, fx)
            if spur:
                sx_ = [x for (x, y) in o if y >= ytop_shoe]
                d_ = (min(sx_) if fx > 0 else max(sx_)) - spur_back
                for (x, y), c in spur.items(): o.setdefault((x + d_, y), shade.get(c, c) if dark_ and shade else c)
            return o
        # Fußziele: nah amp vor bzw. amp + 1 hinter seinen Stand; fern gegengleich: nach vorn bis amp vor den Stand des nahen Beins, nach hinten
        # amp hinter seinen eigenen Stand (off) – so ist es in beiden Schrittbildern zu sehen
        far_bottom = fx * amp if sn < 0 else (off - fx * amp if off * fx <= 0 else -fx * amp)
        far_top = 0 if (sn > 0 and off * fx > 0) else off                 # liegt das ferne vorn, kreuzte es beim Zurückgehen das nahe
        if (far_own or skirt) and far_bottom * off < 0: far_top = 0       # dünne Beine: nicht zum X kreuzen (Spielgestalter zu Fiona)
        farS = sheared(far_own or near, far_top, far_bottom, True)
        near_bottom = fx * amp if sn > 0 else -fx * (amp + 1)     # zurück 1 px weiter (Spielgestalter zu Abel)
        nearS = sheared(near, 0, near_bottom, False)
        if skirt:
            # kurze Beine unter dem Rock: wo das ferne Bein ohne Kontrast an das nahe stößt, bleibt eine Spalte frei – sonst
            # verschmelzen beide zu einer breiten Hautfläche (Spielgestalter zu Anni, Hana, Isolde)
            for (x, y), c in list(farS.items()):
                if (x, y) in nearS: continue
                for ex in (-1, 1):
                    q = nearS.get((x + ex, y))
                    if q is not None and abs(lum(q) - lum(c)) < 40 and lum(c) >= 45: farS.pop((x, y)); break
        paint(out, farS, 0, 0, fh, fw)                                      # fern, dunkler
        paint(out, nearS, 0, 0, fh, fw)                                     # nah
        paint(out, rest, 0, sink, fh, fw)
        if sink < 0:
            # unter dem angehobenen Saum: zwischen den Beinen sieht man in den Schatten unter dem Rock, nicht ins Freie
            # (Spielgestalter zu Anni: „eine Lücke“) – dort die dunkelste Farbe des Saums
            y = hip - 1
            hem = [rest[(x, hip - 1)] for x in range(fw) if (x, hip - 1) in rest]
            xs_ = [x for x in range(fw) if (x, y) in nearS or (x, y) in farS]
            if hem and xs_:
                dk = min(hem, key=lum)
                for x in range(min(xs_), max(xs_) + 1):
                    if (x, y) not in out and (x, y - 1) in out: out[(x, y)] = dk
        return {p: c for p, c in out.items() if 0 <= p[0] < fw and 0 <= p[1] < fh}
    # vorn/hinten/schräg: welches Bild-Bein ist das linke der Figur?
    lx = fy                                                  # linke Seite in Bildrichtung x: (fy, −fx) → x-Anteil fy
    left_is_B = lx > 0                                       # rechts im Bild
    fwd, back = (B, A) if left_is_B == left_first else (A, B)
    if not left_first and lx == 0: fwd, back = B, A
    sx = fx                                                  # schräg: vorderes Bein in Blickrichtung
    if short:                                                # Füße unter dem Saum: der zur Kamera nähere Fuß liegt vor dem
        near_fwd = fy > 0                                    # gesunkenen Saum, der fernere dahinter (sonst verschwänden beide)
        far, far_d, near, near_d = (back, (-sx if fx else 0, -1), fwd, (sx if fx else 0, 0)) if near_fwd else (fwd, (sx if fx else 0, 0), back, (-sx if fx else 0, -1))
        paint(out, far, far_d[0], far_d[1], fh, fw)
        paint(out, rest, 0, sink, fh, fw)
        paint(out, near, near_d[0], near_d[1], fh, fw)
        paint(out, held, 0, sink, fh, fw)                    # Getragenes liegt vor den Füßen
        return out
    paint(out, back, -sx if fx else 0, -1, fh, fw)
    paint(out, fwd, sx if fx else 0, 0, fh, fw)
    paint(out, rest, 0, sink, fh, fw)
    return out

# Figuren, deren Original schon eine Gehpose ist (Spielgestalter: „Tomi ist standardmäßig in einer Schrittbewegung – bei ihm
# wäre die Default-Pose nicht das mittlere Frame“): Das Original ist dann selbst ein Schrittbild (rechtes Bein vorn), die
# Beine sind getrennt zu sehen. Ihr Blatt hat 4 Zeilen: 0 Original (Stand), 1 linker Fuß vor (Beine tauschen die Stellung),
# 2 rechter Fuß vor (Original-Beine), 3 Mittelbild (Beine unter dem Körper, beide Füße am Boden); Laufzyklus 1, 3, 2, 3
# (engine.js, walkFrame). hip: oberste Beinzeile; legs: Farben von Hose und Schuhen.
STRIDE = {
    'tomi': {'hip': 20, 'legs': {'#161c34', '#2a3864', '#3c5290', '#2a2a34', '#b4b4cc', '#9e9eb3', '#f4f0e8'}},
}

def bend(leg, dx, dy):
    """ein Bein zeilenweise scheren/strecken: oben fest, unten um (dx, dy) versetzt; beim Strecken wird die Zeile darüber
    wiederholt, damit keine Lücke entsteht (das Bein bleibt ganz)"""
    if not leg: return {}
    top, bot = min(y for x, y in leg), max(y for x, y in leg)
    span = max(1, bot - top); rows = {}
    for (x, y), c in leg.items(): rows.setdefault(y, {})[x] = c
    out = {}; prev = None
    for y in range(top, bot + 1):
        t = (y - top) / span; ox, ny = round(dx * t), y + round(dy * t)
        if prev is not None:
            for gy in range(prev[0] + 1, ny):                 # Lücke beim Strecken: vorige Zeile wiederholen
                for x, c in prev[1].items(): out[(x + prev[2], gy)] = c
        r = rows.get(y, {})
        for x, c in r.items(): out[(x + ox, ny)] = c
        prev = (ny, r, ox)
    return out

def stride_frames(px, d, spec, fw, fh):
    """→ (links vor, rechts vor, Mittelbild) für eine Figur mit Gehpose im Original"""
    hexc = lambda c: '#%02x%02x%02x' % c[:3]
    legpx = {p: c for p, c in px.items() if p[1] >= spec['hip'] + TOP and hexc(c) in spec['legs']}
    rest = {p: c for p, c in px.items() if p not in legpx}
    ybot = max(y for x, y in legpx)
    xs = sorted({x for x, y in legpx if y >= ybot - 3})          # Lücke zwischen den Unterschenkeln
    gap = next(((a + b) / 2 for a, b in zip(xs, xs[1:]) if b > a + 1), None)
    if gap is None: gap = (xs[0] + xs[-1]) / 2
    A = {p: c for p, c in legpx.items() if p[0] < gap}; B = {p: c for p, c in legpx.items() if p[0] >= gap}
    foot = lambda L: ((min(x for x, y in L if y >= max(yy for _, yy in L) - 1) + max(x for x, y in L if y >= max(yy for _, yy in L) - 1)) / 2, max(y for x, y in L))
    (ax_, ay), (bx_, by) = foot(A), foot(B)
    fx, fy = FACE[d]
    # nahes Bein: rechtes Bein ist im Original vorn; rechte Seite der Figur liegt in Richtung (−fy, fx), y nach unten
    rx, ry = -fy, fx
    if fy == 0: near_B = (bx_ - ax_) * fx > 0 if ry > 0 else (bx_ - ax_) * fx < 0     # Seite: rechtes (vorderes) Bein nah bei Blick nach Osten
    else: near_B = by >= ay
    order = lambda a, b: (a, b) if near_B else (b, a)               # erst fern, dann nah
    def compose(LA, LB, sink):
        out = {}
        for L in order(LA, LB): paint(out, L, 0, 0, fh, fw)
        paint(out, rest, 0, sink, fh, fw)
        return {p: c for p, c in out.items() if 0 <= p[0] < fw and 0 <= p[1] < fh}
    if fy == 0:
        # von der Seite: Tomis Oberschenkel setzen weit auseinander an, getauschte Beine kreuzten sich zum X. Die Stellung bleibt,
        # getauscht wird, welches Bein nah ist: das bisher nahe verliert seine hellen Töne und liegt hinten, das ferne bekommt
        # innen hellere Töne der Figur und liegt vorn (wie Rowans zwei Schrittbilder, die sich nur so unterscheiden)
        cols = set(px.values())
        dk = {c: min([k for k in cols if lum(k) < lum(c) - 6 and lum(k) > 40] or [c], key=lambda k: sum((a - b) ** 2 for a, b in zip(k[:3], (v * 0.72 for v in c[:3])))) if lum(c) > 70 else c for c in cols}
        lt = {c: min([k for k in cols if lum(k) > lum(c) + 6] or [c], key=lambda k: sum((a - b) ** 2 for a, b in zip(k[:3], (v * 1.4 for v in c[:3])))) if lum(c) > 40 else c for c in cols}
        def recol(L, m, inner_only):
            return {(x, y): (m[c] if not inner_only or all((x + ex, y) in L for ex in (-1, 1)) else c) for (x, y), c in L.items()}
        nearL, farL = (B, A) if near_B else (A, B)
        out = {}
        paint(out, recol(nearL, dk, False), 0, 0, fh, fw)
        paint(out, recol(farL, lt, True), 0, 0, fh, fw)
        paint(out, rest, 0, 1, fh, fw)
        swapped = {p: c for p, c in out.items() if 0 <= p[0] < fw and 0 <= p[1] < fh}
    else:
        swapped = compose(bend(A, 0, by - ay), bend(B, 0, ay - by), 1)
    right = compose(A, B, 1)
    mx = (ax_ + bx_) / 2
    yb = max(ay, by)
    mid = compose(bend(A, round((mx - ax_) * 0.75) if fy == 0 else 0, yb - ay), bend(B, round((mx - bx_) * 0.75) if fy == 0 else 0, yb - by), 0)
    return swapped, right, mid

def build(name):
    j = json.load(open(os.path.join(CS, name + '.json'), encoding='utf-8'))
    fw = j['frameWidth']; im = Image.open(os.path.join(CS, j['sheet'])).convert('RGBA'); fh = im.height
    # Laufblatt 1 px höher als das Original (leere Zeile oben): unter Röcken wippt der Körper nach oben, ohne oben aus dem Bild
    # zu ragen (Spielgestalter zu Thandi). Die Engine zeichnet Figuren unten verankert (drawFigure: wy − h + 1).
    # Seitlich zunächst PADX Spalten Rand je Seite: Schritte reichen über das Original hinaus (Spielgestalter zu Baylee: außen
    # fehlte die Kontur des Fußes); am Ende wird auf den nötigen, beidseits gleichen Rand zugeschnitten (die Engine zentriert)
    fw0 = fw
    fr = [{(x + PADX, y + TOP): c for (x, y), c in f.items()} for f in frames(im, fw)]; fh += TOP; fw += 2 * PADX
    ax = int(j.get('axisX', fw0 / 2)) + PADX
    ys = [y for x, y in fr[0]]
    cap = max(2, round((max(ys) - min(ys) + 1) * 0.28))       # Beine höchstens gut ein Viertel der Figur
    legs0 = find_legs(fr[0], ax, cap)
    spec = STRIDE.get(name)
    out = Image.new('RGBA', (fw * N, fh * (4 if spec else PH)), (0, 0, 0, 0))
    info = {}
    leg_h = LEGS.get(name) or ((legs0[2] - legs0[1]) if legs0 else cap)   # Beinlänge (Vorderansicht), gilt für alle Ansichten
    # Farbtreppe des fernen Beins nur aus den Farben unten an der Figur (Beine, Schuhe, Saum): sonst würde Haut zu Orange
    lo = max(3, SIDE_LEGS.get(name, leg_h), leg_h) + 2
    low = [{p: c for p, c in f.items() if p[1] >= max(yy for _, yy in f) - lo} for f in fr if f]
    nb = {(c, L_[(x + dx, y + dy)]) for L_ in low for (x, y), c in L_.items() for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (x + dx, y + dy) in L_}
    shade = shade_map({c for L_ in low for c in L_.values()}, nb)
    prop = PROP.get(name)
    for d in range(N):
        px = fr[d]
        fx, fy = FACE[d]
        legs = find_legs(px, ax, cap) if fy else None
        if legs: legs = (legs[0], legs[2] - leg_h, legs[2])    # Hüfte überall auf derselben Höhe
        elif px:                                             # Seite, oder keine Naht gefunden: Naht in der Mitte der Füße
            ybot, xs = body_feet(px, ax)
            lh = SIDE_LEGS.get(name, leg_h) if not fy else leg_h
            legs = (int(round((min(xs) + max(xs)) / 2)), ybot - lh, ybot)
        info[d] = legs
        if spec:
            for ph, fr_ in zip((1, 2, 3), stride_frames(px, d, spec, fw, fh)):
                for (x, y), c in fr_.items(): out.putpixel((d * fw + x, ph * fh + y), c)
            for (x, y), c in px.items(): out.putpixel((d * fw + x, y), c)
            continue
        for ph, lf in ((1, True), (2, False)):
            for (x, y), c in step(px, d, lf, legs, fw, fh, ax, shade, prop, NEARFOOT.get(name), name in SKIRT).items(): out.putpixel((d * fw + x, ph * fh + y), c)
        for (x, y), c in px.items(): out.putpixel((d * fw + x, y), c)
    rows_ = 4 if spec else PH
    used = [x for k in range(N) for r in range(rows_) for x in range(fw) for y in range(fh)
            if out.getpixel((k * fw + x, r * fh + y))[3]]
    pad = max(0, PADX - min(used), max(used) - (PADX + fw0 - 1))
    if pad > PADX: raise SystemExit(name + ': Schritt ragt über PADX hinaus')
    w2 = fw0 + 2 * pad
    cut = Image.new('RGBA', (w2 * N, fh * rows_), (0, 0, 0, 0))
    for k in range(N):
        cut.paste(out.crop((k * fw + PADX - pad, 0, k * fw + PADX - pad + w2, fh * rows_)), (k * w2, 0))
    out, fw = cut, w2
    out.save(os.path.join(CS, name + '_walk.png'))
    return {'w': fw, 'h': fh, 'rows': 4 if spec else PH, 'leg': leg_h, 'legs': {str(d): (list(v) if v else None) for d, v in info.items()}}

def main():
    names = [a for a in sys.argv[1:] if not a.startswith('--')]
    allnames = sorted(f[:-5] for f in os.listdir(CS) if f.endswith('.json') and f[:-5] not in SKIP and not f.endswith('_walk.json') and f != 'walk.json')
    todo = names or allnames
    idx_path = os.path.join(CS, 'walk.json')
    idx = json.load(open(idx_path, encoding='utf-8')) if os.path.exists(idx_path) else {}
    for n in todo:
        r = build(n); idx[n] = {'w': r['w'], 'h': r['h']}
        if r['rows'] != PH: idx[n]['rows'] = r['rows']
        bad = [d for d, v in r['legs'].items() if v is None]
        print(n, 'Beinlänge', r['leg'], 'ohne Naht:', ','.join(d for d in r['legs'] if FACE[int(d)][1] and r['legs'][d] is None))
    idx = {k: idx[k] for k in sorted(idx) if k in allnames}
    with open(idx_path, 'w', encoding='utf-8') as f:
        json.dump(idx, f, ensure_ascii=False, indent=1)
    print(len(todo), 'Laufbilder erzeugt;', len(idx), 'im Index')

if __name__ == '__main__':
    main()
