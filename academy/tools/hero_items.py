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

    def from_sprite(slug, box, at, skip=None, only=None, front_only=None, keep_back=(), band=None, squeeze=0.45, side='squeeze',
                    noclip_above=None, onhair=False, outline=None, hood=False):
        """Kopfbedeckung aus dem ersten Bild eines Hero-Sprites: box = (x0, y0, x1, y1) im Sprite (einschließlich), at = (x, y) bei Rowan
        für die Ecke x0/y0. skip(x, y, hex) / only: welche Pixel dazugehören. front_only: Farben, die von hinten und von der Seite
        die Grundfarbe bekommen (Schnalle, Totenkopf, Sonnenscheibe); keep_back: Sprite-Pixel, die dabei bleiben.
        band: Zeile (Rowan-y), ab der das Band beginnt (darüber wird für die Seitenansicht gestaucht). side: 'squeeze', 'back'
        (Seite = Rückansicht, für Zylinder) oder None (wie vorn). noclip_above: Zeilen darüber (Rowan-y) blenden kein Haar aus.
        hood: Kapuze (von hinten und der Seite geschlossen)."""
        im = sprite_frame(slug); x0, y0, x1, y1 = box; ax, ay = at
        front = {}
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                r, g, b, a = im.getpixel((x, y))
                if a < 128: continue
                h = '#%02x%02x%02x' % (r, g, b)
                if only is not None and h not in only: continue
                if skip and skip(x, y, h): continue
                front[(ax + x - x0, ay + y - y0)] = (h, (x, y))
        assert all(0 <= x < 18 for x, y in front), (slug, 'breiter als Rowans Bild')
        def plain(px, keep=()):
            return {p: (front_only.get(h, h) if front_only and src not in keep else h) for p, (h, src) in px.items()}
        F = {p: h for p, (h, src) in front.items()}
        B = {(17 - x, y): h for (x, y), h in plain(front, keep_back).items()}
        if hood:                                                           # von hinten geschlossen: Lücken je Zeile füllen
            fill = max(set(B.values()), key=list(B.values()).count)
            for y in {y for x, y in B}:
                xs = [x for x, yy in B if yy == y]
                for x in range(min(xs), max(xs) + 1): B.setdefault((x, y), fill)
        if side == 'back' or hood: S = dict(B)
        elif side is None: S = dict(F)
        else:
            top = band if band is not None else 99
            S = {}
            for y in {y for x, y in B if y >= top}:                        # Band: nur das zusammenhängende Stück über dem Kopf
                xs = sorted(x for x, yy in B if yy == y)
                runs, cur = [], [xs[0]]
                for x in xs[1:]:
                    if x == cur[-1] + 1: cur.append(x)
                    else: runs.append(cur); cur = [x]
                runs.append(cur)
                for x in max(runs, key=len): S[(x, y)] = B[(x, y)]
            up = {p: h for p, h in plain(front).items() if p[1] < top}
            xs = [x for x, y in up] or [8]; cx = (min(xs) + max(xs)) / 2
            for y in {y for x, y in up}:
                row = {x: h for (x, yy), h in up.items() if yy == y}
                for x in range(18):
                    if side == 'center':                                   # Fächer von der Kante: der mittlere Streifen
                        sx = int(round(cx - 0.5 + (x - 7.5))) if abs(x - 7.5) <= squeeze else None
                    else:                                                  # Hörner, Federn: jede Spalte zur Mitte gerückt
                        sx = int(round(cx + (x - 7.5) / squeeze))
                    if sx in row: S[(x, y)] = row[sx]
            if front_only:                                                 # Schmuck der Vorderseite: vorn am Rand des Bands
                deco = [(x, y, h) for (x, y), h in F.items() if h in front_only and y >= top]
                if deco:
                    edge = max(x for x, y in S if y >= top)
                    dx = min(x for x, y, h in deco)
                    for x, y, h in deco:
                        q = (edge - 1 + (x - dx) % 2, y)
                        if q in S: S[q] = h
        if hood:                                                           # Seite: vorn offen fürs Gesicht
            S = {(x, y): h for (x, y), h in S.items() if not (x >= 11 and y >= 3)}
        views = {0: F, 1: F, 7: F, 3: B, 4: B, 5: B, 2: S, 6: {(17 - x, y): h for (x, y), h in S.items()}}
        # Zeichen je Farbe; Raster ab der obersten Zeile aller Ansichten
        pool = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&*+-/:;<=>?@^_~'
        cols = sorted({h for v in views.values() for h in v.values()})
        assert len(cols) <= len(pool), slug
        ch = {h: pool[i] for i, h in enumerate(cols)}
        ytop = min(y for v in views.values() for x, y in v); ybot = max(y for v in views.values() for x, y in v)
        art = {f: [''.join(ch[v[(x, y)]] if (x, y) in v else '.' for x in range(18)) for y in range(ytop, ybot + 1)] for f, v in views.items()}
        reg = {ch[h]: {'fix': P(h)} for h in cols}
        it = hat(art, reg, outline, ytop, onhair=onhair)
        if noclip_above is not None:                                       # Federn, Hörner: nur das Band blendet Haar aus
            it['noclip_rows'] = noclip_above
        it['sprite'] = slug
        return it


    # ══ Ausgeschnitten aus den Hero-Sprites (Spielgestalter 7.12.2026: „nicht nachzeichnen, von der Figur trennen und kopieren“) ══
    # Die Vorderansicht (0, schräg vorn 1/7) ist Pixel für Pixel das erste Bild des Hero-Sprites; nur Funken, Waffe und Gesicht fallen
    # weg. Von hinten (3/4/5) gespiegelt, Schmuck der Vorderseite in der Grundfarbe; von der Seite (2, gespiegelt 6) der Aufbau über
    # dem Band schmal von der Kante gesehen (Spalten zur Mitte gerückt, keine Mischfarben), das Band ganz, Vorderschmuck vorn am Rand.
    ITEMS['semi_tiara'] = from_sprite('treasure-huntress-semi', (13, 3, 18, 6), (9, 1), only=GOLDS,
                                      onhair=True, outline=P('#420000'), side=None)
    ITEMS['teocuilatl_crown'] = from_sprite('teocuilatl-the-embodiment-of-gods', (6, 3, 23, 15), (0, -6),
                                            skip=lambda x, y, h: (x <= 8 and y >= 14) or h in ('#fafafa', '#ff883c', '#ffb179'),
                                            front_only={'#ffe739': '#941b00', '#fff0d6': '#941b00', '#ffae00': '#941b00'},
                                            band=4, side='center', squeeze=2.5, noclip_above=1)
    ITEMS['blackstache_hat'] = from_sprite('blackstache-scourge-of-the-pixel-seas', (32, 5, 46, 14), (2, -4),
                                           skip=lambda x, y, h: h in ('#ffff00', '#ffffff'),
                                           front_only={'#f6ffff': '#272727', '#580000': '#272727', '#aa0000': '#272727'},
                                           keep_back={(36, 7), (37, 7), (38, 7), (35, 8), (36, 8), (39, 8), (40, 8)}, band=5, squeeze=0.45)
    ITEMS['willy_topper'] = from_sprite('willy-the-valiant-leprechaun', (4, 4, 19, 14), (1, -5),
                                        front_only={'#ffb418': '#5a2000', '#ffcd31': '#5a2000'}, side='back')
    ITEMS['george_goggle_hat'] = from_sprite('hatmaker-george', (7, 4, 21, 15), (2, -5), skip=lambda x, y, h: h in ('#485067', '#aeb2dc'),
                                             front_only={'#cdb8a8': '#385b32', '#81826d': '#385b32', '#434038': '#385b32'}, side='back')
    ITEMS['santa_hat'] = from_sprite('santa-klaus', (14, 4, 27, 11), (2, -2), skip=lambda x, y, h: h in ('#362424', '#ff0000', '#2a0000'),
                                     side='back')
    ITEMS['cooldin_wing_cap'] = from_sprite('cooldin-king-of-coolness', (7, 4, 24, 17), (0, -6),
                                            front_only={'#fff6ac': '#5b0000', '#ffde5a': '#5b0000'}, band=4, squeeze=0.35, noclip_above=4)
    ITEMS['kasperov_plume_hat'] = from_sprite('kasperov-the-king-of-kings-w', (2, 0, 19, 12), (0, -1),
                                              skip=lambda x, y, h: h in ('#82000b', '#520e17', '#806e58', '#d0bca4', '#000000', '#b3b3b3', '#cccccc',
                                                                         '#e6e6e6', '#ffffff', '#30261a') and 6 <= x <= 14,
                                              band=5, squeeze=0.45, noclip_above=4)
    ITEMS['beato_hood'] = from_sprite('beato-the-butterfly-witch', (3, 3, 19, 11), (0, -1), only=BEATO_HOOD, hood=True)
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
