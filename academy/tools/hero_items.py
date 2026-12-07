#!/usr/bin/env python3
"""Kleidung mit Spielbezug: Stücke nach den Heroes von Pixel Parties (Spielgestalter 7.12.2026: „Semis Krönchen, Teocuilatls große
Krone, ein Shirt mit Hero-Gesicht …“).

Wird von academy/tools/clothes.py geladen: define(ITEMS, hat, under, tone, shade_u, RAMP, P).
Kopfbedeckungen (Spielgestalter 7.12.2026: „nicht nachzeichnen, von der Figur trennen und kopieren“): from_sprite schneidet sie
Pixel für Pixel aus dem ersten Bild des Hero-Sprites (data/hero-animations/<hero>.json/.png), ohne Funken, Waffen und Gesicht; die
Palette rastet die Farben ein. Die übrigen Ansichten (hinten, Seite) leitet es daraus ab. Passt ein Stück nicht in Rowans Bild
(18 px breit, HEAD Zeilen über dem Kopf), schlägt die Erzeugung fehl, statt es zu verkleinern.
Maske, Fan-Shirts und Rucksäcke (bags.py) sind nach den Sprites gezeichnet.
Fan-Shirts: Rowan trägt die Jacke immer; der Aufdruck sitzt im V-Ausschnitt (Ansicht 0 Zeilen 13–18, sechs bis zwei Pixel breit).
"""

import json, os
from PIL import Image

HA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'hero-animations')

def define(ITEMS, hat, under, tone, shade_u, RAMP, P):
    E = '.' * 18
    GOLDS = {'#fff6ac', '#ffde5a', '#ffb418', '#e68310'}
    BEATO_HOOD = {'#000200', '#1a0607', '#28181a', '#3d2c2e', '#1a080a', '#782a31', '#ab3c46', '#b05961', '#44181c'}

    def sprite_frame(slug):
        with open(os.path.join(HA, slug + '.json'), encoding='utf-8') as fh: j = json.load(fh)
        im = Image.open(os.path.join(HA, j['sheet'])).convert('RGBA')
        return im.crop((0, 0, j['frameWidth'], j['frameHeight']))

    def from_sprite(slug, box, at, skip=None, only=None, front_only=None, keep_back=(), band=None, side=None, extra=(),
                    clip_rows=None, onhair=False, outline=None, hood=False):
        """Kopfbedeckung aus dem ersten Bild eines Hero-Sprites: box = (x0, y0, x1, y1) im Sprite (einschließlich), at = (x, y) bei Rowan
        für die Ecke x0/y0. skip(x, y, hex) / only: welche Pixel dazugehören. extra: [((x0, y0, x1, y1), dx), …] weitere Teile des
        Sprites, um dx Spalten zur Mitte gerückt (Lunten, die sonst über den Bildrand ragten), unter den Hut gelegt.
        front_only: Farben, die von hinten die Grundfarbe bekommen (Schnalle, Totenkopf, Sonnenscheibe); keep_back: Sprite-Pixel,
        die dabei bleiben. Von hinten ist die Vorderseite gespiegelt; hood: Kapuze, von hinten geschlossen.
        side: von Hand gezeichnete Seitenansicht (Blick nach Osten, 6 gespiegelt) als (Zeilen, y der ersten Zeile, {Zeichen: Farbe});
        mit band = y werden ab dieser Zeile Band bzw. Kappe aus der Rückansicht (das zusammenhängende Stück über dem Kopf) untergelegt.
        'back': Seite = Rückansicht (Zylinder, Mützen). clip_rows = (von, bis): nur diese Zeilen (Rowan-y) blenden Haar aus."""
        im = sprite_frame(slug); x0, y0, x1, y1 = box; ax, ay = at
        def grab(bx, dx=0):
            out = {}
            for y in range(bx[1], bx[3] + 1):
                for x in range(bx[0], bx[2] + 1):
                    r, g, b_, a = im.getpixel((x, y))
                    if a < 128: continue
                    h = '#%02x%02x%02x' % (r, g, b_)
                    if only is not None and h not in only: continue
                    if skip and skip(x, y, h): continue
                    q = (ax + x - x0 + dx, ay + y - y0)
                    if 0 <= q[0] < 18: out[q] = (h, (x, y))
            return out
        front = grab(box)
        assert len(front) == sum(1 for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)
                                 if im.getpixel((x, y))[3] >= 128 and (only is None or '#%02x%02x%02x' % im.getpixel((x, y))[:3] in only)
                                 and not (skip and skip(x, y, '#%02x%02x%02x' % im.getpixel((x, y))[:3]))), (slug, 'breiter als Rowans Bild')
        for bx, dx in extra:
            for q, v in grab(bx, dx).items(): front.setdefault(q, v)
        def plain(px, keep=()):
            return {p: (front_only.get(h, h) if front_only and src not in keep else h) for p, (h, src) in px.items()}
        F = {p: h for p, (h, src) in front.items()}
        B = {(17 - x, y): h for (x, y), h in plain(front, keep_back).items()}
        if hood:                                                           # von hinten geschlossen: Lücken je Zeile füllen
            fill = max(set(B.values()), key=list(B.values()).count)
            for y in {y for x, y in B}:
                xs = [x for x, yy in B if yy == y]
                for x in range(min(xs), max(xs) + 1): B.setdefault((x, y), fill)
        if side == 'back': S = dict(B)
        elif side is None: S = dict(F)
        else:
            rows, sy, cols = side
            S = {}
            if band is not None:                                           # Band/Kappe: nur das zusammenhängende Stück über dem Kopf
                for y in {y for x, y in B if y >= band}:
                    xs = sorted(x for x, yy in B if yy == y)
                    runs, cur = [], [xs[0]]
                    for x in xs[1:]:
                        if x == cur[-1] + 1: cur.append(x)
                        else: runs.append(cur); cur = [x]
                    runs.append(cur)
                    for x in max(runs, key=len): S[(x, y)] = B[(x, y)]
            for i, r in enumerate(rows):
                assert len(r) == 18, (slug, r)
                for x, ch in enumerate(r):
                    if ch != '.': S[(x, sy + i)] = cols[ch]
        views = {0: F, 1: F, 7: F, 3: B, 4: B, 5: B, 2: S, 6: {(17 - x, y): h for (x, y), h in S.items()}}
        # Zeichen je Farbe; Raster ab der obersten Zeile aller Ansichten
        pool = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&*+-/:;<=>?@^_~'
        allc = sorted({h for v in views.values() for h in v.values()})
        assert len(allc) <= len(pool), slug
        ch = {h: pool[i] for i, h in enumerate(allc)}
        ytop = min(y for v in views.values() for x, y in v); ybot = max(y for v in views.values() for x, y in v)
        art = {f: [''.join(ch[v[(x, y)]] if (x, y) in v else '.' for x in range(18)) for y in range(ytop, ybot + 1)] for f, v in views.items()}
        reg = {ch[h]: {'fix': P(h)} for h in allc}
        it = hat(art, reg, outline, ytop, onhair=onhair)
        if clip_rows is not None: it['clip_rows'] = clip_rows              # Federn, Hörner, Zipfel: nur diese Zeilen blenden Haar aus
        it['sprite'] = slug
        return it

    def teo_side():
        """Federkrone von der Seite: einzelne Federn, die vom Band nach hinten oben fächern (vorn steil, hinten flach), je Feder
        dunkle Kante links, helle rechts (Licht von rechts oben), grüne Spitze; vorn am Band die Sonnenscheibe"""
        g = {}
        def line(p, q):
            (x0, y0), (x1, y1) = p, q; n = max(abs(x1 - x0), abs(y1 - y0))
            return [(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)) for i in range(n + 1)]
        for base, tip in (((4, 3), (0, -2)), ((6, 3), (2, -5)), ((8, 3), (6, -6)), ((10, 3), (10, -6)), ((12, 3), (13, -4))):   # hinten → vorn
            pts = line(base, tip)
            for i, (x, y) in enumerate(pts):
                near_tip = i >= len(pts) - 2
                g[(x, y)] = ('G' if i == len(pts) - 1 else 'g') if near_tip else 'R'
                if x + 1 < 18: g[(x + 1, y)] = 'G' if near_tip else 'F'
        for x in range(3, 15): g[(x, 3)] = 'D'                                  # Fuß der Federn auf dem Band
        for x, y, c in ((13, 3, 'K'), (13, 4, 'H'), (14, 4, 'K'), (13, 5, 'I'), (14, 5, 'H'), (13, 6, 'K')): g[(x, y)] = c
        rows = [''.join(g.get((x, y), '.') for x in range(18)) for y in range(-6, 7)]
        return rows, -6, {'G': '#1ca067', 'g': '#3b5a4a', 'R': '#941b00', 'F': '#b93520', 'D': '#5a1008', 'H': '#ffe739', 'I': '#fff0d6', 'K': '#ffae00'}

    # ══ Ausgeschnitten aus den Hero-Sprites (Spielgestalter 7.12.2026: „nicht nachzeichnen, von der Figur trennen und kopieren“) ══
    # Die Vorderansicht (0, schräg vorn 1/7) ist Pixel für Pixel das erste Bild des Hero-Sprites; nur Waffe und Gesicht fallen weg.
    # Von hinten (3/4/5) gespiegelt, Schmuck der Vorderseite in der Grundfarbe. Die Seite (2, gespiegelt 6) ist in den Farben des
    # Sprites von Hand gezeichnet (Spielgestalter: die abgeleiteten Seitenansichten sahen schlecht aus).
    ITEMS['semi_tiara'] = from_sprite('treasure-huntress-semi', (13, 3, 18, 6), (9, 1), only=GOLDS,
                                      onhair=True, outline=P('#420000'), side=None)
    ITEMS['teocuilatl_crown'] = from_sprite('teocuilatl-the-embodiment-of-gods', (6, 3, 23, 15), (0, -6),
                                            skip=lambda x, y, h: (x <= 8 and y >= 14) or h in ('#fafafa', '#ff883c', '#ffb179'),
                                            front_only={'#ffe739': '#941b00', '#fff0d6': '#941b00', '#ffae00': '#941b00'},
                                            band=4, side=teo_side(), clip_rows=(1, 99))
    # Blackstache: mit den brennenden Lunten (oben an den Spitzen; die seitlichen um drei Spalten zur Mitte gerückt). Von der Seite
    # steht der quer getragene Zweispitz als schmale Kante über der Kappe, die vordere Lunte zeigt zur Kamera.
    ITEMS['blackstache_hat'] = from_sprite('blackstache-scourge-of-the-pixel-seas', (31, 5, 47, 14), (1, -4),
                                           extra=[((26, 8, 30, 11), 3), ((48, 8, 52, 11), -3)],
                                           front_only={'#f6ffff': '#272727', '#580000': '#272727', '#aa0000': '#272727'},
                                           keep_back={(36, 7), (37, 7), (38, 7), (35, 8), (36, 8), (39, 8), (40, 8)}, band=99,
                                           side=(['.......YWY........',
                                                  '........Y.BB......',
                                                  '.........B..B.....',
                                                  '.......BDDDDB.....',
                                                  '.......BEGGEB.....',
                                                  '......BEGGGGEB....',
                                                  '.....BFGGGYGGFB...',
                                                  '....BFGGGYWYGGFB..',
                                                  '...BFGGGGGYGGGGFB.',
                                                  '...BFFGGGGGGGGFFB.',
                                                  '...BBBBBBBBBBBBBB.'], -5,
                                                 {'B': '#000000', 'D': '#f6ffff', 'E': '#4f4f4f', 'F': '#202020', 'G': '#272727',
                                                  'Y': '#ffff00', 'W': '#ffffff'}))
    ITEMS['willy_topper'] = from_sprite('willy-the-valiant-leprechaun', (4, 4, 19, 14), (1, -5),
                                        front_only={'#ffb418': '#5a2000', '#ffcd31': '#5a2000'}, side='back')
    ITEMS['santa_hat'] = from_sprite('santa-klaus', (14, 4, 27, 11), (2, -2), skip=lambda x, y, h: h in ('#362424', '#ff0000', '#2a0000'),
                                     side='back')
    # Cooldin: von der Seite zeigt sich der nahe Flügel ganz (er steht flach zur Seite), nach hinten oben geschwungen; vorn die Krone
    ITEMS['cooldin_wing_cap'] = from_sprite('cooldin-king-of-coolness', (7, 4, 24, 17), (0, -6),
                                            front_only={'#fff6ac': '#5b0000', '#ffde5a': '#5b0000'}, band=4, clip_rows=(2, 99),
                                            side=(['..A...............',
                                                   '..AA..............',
                                                   '..ABA.............',
                                                   '..ADBA............',
                                                   '...ADBA...........',
                                                   '...ACDBA..........',
                                                   '....ACDBA.....F...',
                                                   '....ACDDBA...FEF..',
                                                   '...GACDDAHHHFFEFG.',
                                                   '..GHHAAAHHHHHHHHG.'], -6,
                                                  {'A': '#3b3b3b', 'B': '#858585', 'C': '#4a4a4a', 'D': '#696969', 'G': '#5b0000',
                                                   'H': '#961919', 'E': '#fff6ac', 'F': '#ffde5a'}))
    # Kasperov: eine Narrenkappe (rote Spitze mit Federn, links gelber, rechts blauer Zipfel mit Glöckchen), zwei Zeilen höher als im
    # Sprite (Spielgestalter: saß zu tief). Von der Seite (Osten: seine rechte Seite zur Kamera) hängt der gelbe Zipfel hinten am Kopf,
    # der blaue lugt dahinter hervor. Nur Spitze und Band blenden Haar aus, die Zipfel hängen darüber.
    ITEMS['kasperov_plume_hat'] = from_sprite('kasperov-the-king-of-kings-w', (2, 0, 19, 12), (0, -3),
                                              skip=lambda x, y, h: h in ('#82000b', '#520e17', '#806e58', '#d0bca4', '#000000', '#b3b3b3', '#cccccc',
                                                                         '#e6e6e6', '#ffffff', '#30261a') and 6 <= x <= 14,
                                              band=99, clip_rows=(-99, 3),
                                              side=(['........AA........',
                                                     '.......ABBA.......',
                                                     '...CC..ABDA..HI...',
                                                     '..CFGFCADDDAHIK...',
                                                     '...CGGMDDDDDMKH...',
                                                     '...AMMDDDDDDDMA...',
                                                     '...JLLLLLLLLLLJ...',
                                                     '..NLOPL...........',
                                                     '..RLOPL...........',
                                                     '..N.LPL...........',
                                                     '....LPL...........',
                                                     '....EbE...........',
                                                     '....JEJ...........'], -3,
                                                    {'A': '#8d1727', 'B': '#e6531f', 'C': '#bc2627', 'D': '#dd0d1d', 'F': '#f09308', 'G': '#e65320',
                                                     'H': '#4fae5d', 'I': '#269046', 'K': '#21612d', 'M': '#bb1624', 'E': '#f2e525', 'L': '#e09808',
                                                     'O': '#fcda17', 'P': '#f8bd3d', 'J': '#d58f15', 'b': '#ffffff', 'N': '#2e2f7f', 'R': '#1371b1'}))
    # Beato: Kapuze mit zwei Zipfeln; von der Seite rund über den Hinterkopf, vorn offen fürs Gesicht
    ITEMS['beato_hood'] = from_sprite('beato-the-butterfly-witch', (3, 3, 19, 11), (0, -1), only=BEATO_HOOD, hood=True,
                                      side=(['......BB..BB......',
                                             '.....BGB.BHB......',
                                             '....BFGGBGHHB.....',
                                             '...BFFFGGGGHHB....',
                                             '..BIFFFFGGGGHB....',
                                             '..BIFFFFFFGGGB....',
                                             '..BIIFFFFFFGB.....',
                                             '..BIIFFFFFFB......',
                                             '..BIIIFFFFB.......',
                                             '...BBBBBBB........'], -1,
                                            {'B': '#1a0607', 'F': '#782a31', 'G': '#ab3c46', 'H': '#b05961', 'I': '#44181c'}))

    # ══ Hatmaker Georges Hut: hoher grüner Zylinder, oben ausgestellt, mit Preiskärtchen im Band (nach dem Skin „Hatmaker George“;
    #    Spielgestalter 7.12.2026: der Ausschnitt sah nicht gut aus, darum gezeichnet). Das Kärtchen steckt an seiner rechten Seite. ══
    def mad(tag):
        rows = ['...CCCCCCCCCCCC...', '...CCCCCCCCCCCC...', '....CCCCCCCCCC....', '....CCCCCCCCCC....', '....CCCCCCCCCC....',
                '....CCCCCCCCCC....', '....CCCCCCCCCC....', '....BBBBBBBBBB....', '....BBBBBBBBBB....',
                '..WWWWWWWWWWWWWW..', '...WWWWWWWWWWWWW..']
        rows = [list(r) for r in rows]
        if tag is not None:
            for dx, dy, c in ((0, 5, 'T'), (1, 5, 'T'), (0, 6, 'T'), (1, 6, 'X'), (0, 7, 'T'), (1, 7, 'T')): rows[dy][tag + dx] = c
        return [''.join(r) for r in rows]
    MG = RAMP('#0d2b0a', '#1a4128', '#385b32', '#46713e', '#5b9438')
    ITEMS['george_goggle_hat'] = hat({0: mad(4), 1: mad(5), 2: mad(8), 3: mad(10), 4: mad(12), 5: mad(None), 6: mad(None), 7: mad(4)},
        {'C': {'ramp': MG, 'base': 2.4, 'amp': 1.2, 'kind': 'band'},
         'B': {'ramp': RAMP('#18300a', '#2f4e1d', '#3a5a25'), 'base': 1.2, 'amp': 1.0, 'kind': 'band'},
         'T': {'fix': P('#cdb8a8')}, 'X': {'fix': P('#434038')},
         'W': {'ramp': MG, 'base': 2.0, 'amp': 1.2, 'kind': 'brim'}},
        P('#061404'), -6)

    # ══ Devlins Maske (Devlin, the Masked Butcher): dunkle Augenmaske mit roter Naht; die Augen schauen durch ══
    DM = {'M': {'ramp': RAMP('#000000', '#282725', '#333230', '#4a4844'), 'base': 1.6, 'amp': 1.0, 'kind': 'dome'},
          'R': {'fix': P('#be0000')}}
    def at(*cells):
        r = list(E)
        for x, s in cells:
            for i, ch in enumerate(s): r[x + i] = ch
        return ''.join(r)
    ITEMS['devlin_mask'] = hat({
        0: [at((4, 'MMMMRMMMMM')), at((4, 'MM'), (8, 'MM'), (12, 'MM')), at((4, 'MM'), (8, 'MM'), (12, 'MM')), at((5, 'MMMRMMMM'))],
        1: [at((5, 'MMMMRMMMMM')), at((5, 'MM'), (9, 'MM'), (13, 'M')), at((5, 'MM'), (9, 'MM'), (13, 'M')), at((6, 'MMMRMMMM'))],
        2: [at((9, 'MMMMRM')), at((9, 'MM'), (13, 'M')), at((9, 'MM'), (13, 'M')), at((10, 'MMRMM'))],
        3: [at((3, 'R'), (14, 'R'))], 4: [at((3, 'R'), (14, 'R'))]},
        DM, None, 7, slot='face')

    # ══ Fan-Shirts: schwarzes T-Shirt mit Hero-Gesicht im V-Ausschnitt ══
    # Aufdruck für Ansicht 0 (Spalte → Zeile 14–17), in den Schrägansichten verschoben; von hinten/seitlich nur das Shirt.
    TEE_K = RAMP('#0a0a12', '#16161f', '#26263a', '#3a3a55')
    def fan(face, cols):
        pal = {k: P(v) for k, v in cols.items()}
        def fn(x, y, f, r, c):
            s = shade_u(x, y, c)
            if y == c['top']: return tone(TEE_K, 2.4 + s + (0.6 if x % 2 else 0), x, y)          # Rippbündchen
            sh = {0: 0, 1: 2, 7: 0}.get(f)
            if sh is not None and 14 <= y <= 17:
                row = face[y - 14]
                i = x - sh - 6
                if 0 <= i < len(row) and row[i] != '.': return pal[row[i]]
            return tone(TEE_K, 1.6 + s, x, y)
        return under(fn)
    # Spalten 6–11 (Zeile 14), 7–10 (15, 16), 8–9 (17): Haar/Hut, Augen, Gesicht, Kinn
    ITEMS['fan_tee_semi'] = fan(['RRGGRR', '.RCCR.', '.RSSR.', '..SS..'],
                                {'R': '#ff0000', 'G': '#ffde5a', 'C': '#00fbfc', 'S': '#f7bc97'})
    ITEMS['fan_tee_teocuilatl'] = fan(['GRMMRG', '.RHHR.', '.HKKH.', '..KK..'],
                                      {'G': '#07ca6a', 'R': '#b93520', 'M': '#ffe739', 'H': '#ffe739', 'K': '#ffae00'})
    ITEMS['fan_tee_willy'] = fan(['GGYYGG', '.OSSO.', '.OSSO.', '..OO..'],
                                 {'G': '#299c00', 'Y': '#ffb418', 'O': '#e65a10', 'S': '#ffcd31'})
    ITEMS['fan_tee_blackstache'] = fan(['KKWWKK', '.KBBK.', '.DDDD.', '..DD..'],
                                       {'K': '#4f4f4f', 'W': '#f6ffff', 'B': '#80c5e6', 'D': '#272727'})
