#!/usr/bin/env python3
"""Weitere Halsstücke und Gesichts-Accessoires für Rowan (Spielgestalter 7.12.2026: „einen Haufen davon“).

Wird von academy/tools/clothes.py geladen: define(ITEMS, hat, drape, neckwear, glasses, RAMP, P).
Umhänge (drape) und Schals (neckwear) zeichnet clothes.py aus Parametern; Fliege, Anhänger, Brillen, Monokel, Augenklappe und
Bart sind Zeichenraster wie die Hüte (hat(..., slot=...)), je Ansicht (0 S, 1 SE, 2 E, 3 NE, 4 N; fehlende 5/6/7 gespiegelt).
Rowans Augen: Ansicht 0 Zeile 8–9, Spalten 6–7 und 10–11 (sein rechtes Auge ist links im Bild); Ansicht 1 Spalten 7–8 und 11–12;
Ansicht 2 Spalten 11–12 (von Osten sieht man sein rechtes Auge). Licht von oben rechts.
"""

def define(ITEMS, hat, drape, neckwear, glasses, RAMP, P):
    E = '.' * 18
    def at(*cells):
        """Zeile aus (Spalte, Zeichenkette)-Paaren"""
        r = list(E)
        for x, s in cells:
            for i, ch in enumerate(s): r[x + i] = ch
        return ''.join(r)
    GOLD = RAMP('#7a5a1c', '#b0842a', '#dcb040', '#f6dc78')

    # ══ Hals ══
    # Stola aus Samt, violett, Goldborte und Fransen an den Enden
    ITEMS['velvet_stole'] = drape('stole', RAMP('#1c0a2a', '#36124a', '#521c6a', '#74308c', '#9a54b0'), GOLD, P('#0c0414'), 7)
    # Hermelinstola: weiß mit schwarzen Schwanzspitzen
    ITEMS['ermine_stole'] = drape('ermine', RAMP('#8c93a6', '#b9bfcc', '#dfe3ea', '#f8f8f4', '#ffffff'), RAMP('#0a0a12'), P('#3a3e4c'), 6)
    # Federboa, pink
    ITEMS['feather_boa'] = drape('boa', RAMP('#6a1448', '#a8287a', '#dc50a4', '#f088c4', '#fcc8e4'), RAMP('#fcd8ec'), P('#3c0c2c'), 8)
    # Halskrause, weiß gefältelt
    ITEMS['ruff_collar'] = drape('ruff', RAMP('#5a6070', '#8c93a6', '#b9bfcc', '#dfe3ea', '#f8f8f4', '#ffffff'), RAMP('#ffffff'), P('#3a3e4c'))
    # Blumenkette
    ITEMS['flower_lei'] = drape('lei', None, RAMP('#f0c83c'), None)
    # Ringelschal der Academy: rot und gold
    ITEMS['house_scarf'] = neckwear('wool', RAMP('#3a0a10', '#6a1420', '#9a2028', '#c43a34', '#e86a50'), RAMP('#6a4a14', '#b08a2a', '#f0d890'), P('#1a0408'),
                                    stripe=RAMP('#6a4a14', '#9a7020', '#c4a030', '#e8c84a', '#f6e488'))
    # Halstuch, blau mit weißen Tupfen
    ITEMS['blue_bandana'] = neckwear('kerchief', RAMP('#0e1a3c', '#1c3070', '#2c4ca0', '#4a74c8', '#7aa0e0'), P('#f4f0e4'), P('#060c1c'))
    # Fliege, rot
    BOW = {'B': {'ramp': RAMP('#4a0810', '#8a1420', '#c42a30', '#e85a4a'), 'base': 2.0, 'amp': 1.2, 'kind': 'flat'},
           'K': {'ramp': RAMP('#2a0408', '#4a0810', '#8a1420'), 'base': 1.2, 'amp': 1.0, 'kind': 'flat'}}
    ITEMS['bow_tie'] = hat({0: [at((6, 'BB'), (10, 'BB')), at((6, 'BBKKBB')), at((6, 'BB'), (10, 'BB'))],
                            1: [at((7, 'BB'), (11, 'BB')), at((7, 'BBKKBB')), at((7, 'BB'), (11, 'BB'))],
                            2: [at((11, 'B')), at((11, 'BK')), at((11, 'B'))],
                            3: [], 4: []}, BOW, P('#1a0204'), 12, slot='neck')
    # Glückskarte an einem Lederband (eine kleine Spielkarte mit rotem Herz)
    PEN = {'C': {'fix': P('#6a4426')}, 'O': {'fix': P('#2a1a10')},
           'W': {'ramp': RAMP('#c4bca8', '#ece6d4', '#fcf8ec'), 'base': 1.6, 'amp': 1.0, 'kind': 'flat'}, 'R': {'fix': P('#c42a30')}}
    ITEMS['lucky_card_pendant'] = hat({
        0: [at((6, 'C'), (11, 'C')), at((7, 'C'), (10, 'C')), at((7, 'OCCO')), at((7, 'OWWO')), at((7, 'ORWO')), at((7, 'OWWO')), at((7, 'OOOO'))],
        1: [at((7, 'C'), (12, 'C')), at((8, 'C'), (11, 'C')), at((8, 'OCCO')), at((8, 'OWWO')), at((8, 'ORWO')), at((8, 'OWWO')), at((8, 'OOOO'))],
        2: [at((9, 'C')), at((10, 'C')), at((10, 'OCO')), at((10, 'OWO')), at((10, 'ORO')), at((10, 'OWO')), at((10, 'OOO'))],
        3: [], 4: []}, PEN, None, 12, slot='neck')

    # ══ Gesicht ══
    # Pilotenbrille: Goldrand, verspiegelt
    ITEMS['aviators'] = glasses(RAMP('#0a3a4a', '#1a6a7a', '#3aa0a8'), P('#e8f8f4'), P('#b0842a'))
    # runde Nickelbrille (Gläser klar: die Augen bleiben sichtbar)
    RG = {'R': {'fix': P('#b0842a')}, 'A': {'fix': P('#7a5a1c')}}
    ITEMS['round_glasses'] = hat({
        0: [at((6, 'RR'), (10, 'RR')), at((3, 'AA'), (5, 'R'), (8, 'RR'), (12, 'R'), (13, 'AA')), at((5, 'R'), (8, 'RR'), (12, 'R')), at((6, 'RR'), (10, 'RR'))],
        1: [at((7, 'RR'), (11, 'RR')), at((4, 'AA'), (6, 'R'), (9, 'RR'), (13, 'R')), at((6, 'R'), (9, 'RR'), (13, 'R')), at((7, 'RR'), (11, 'RR'))],
        2: [at((11, 'RR')), at((6, 'AAAA'), (10, 'R'), (13, 'R')), at((10, 'R'), (13, 'R')), at((11, 'RR'))],
        3: [], 4: []}, RG, None, 7, slot='face')
    # Monokel am linken Auge (rechts im Bild), mit Kettchen
    MO = {'R': {'fix': P('#dcb040')}, 'W': {'fix': P('#ffffff')}, 'K': {'fix': P('#b0842a')}}
    ITEMS['monocle'] = hat({
        0: [at((10, 'RR')), at((9, 'R'), (11, 'W'), (12, 'R')), at((9, 'R'), (12, 'R')), at((10, 'RR')), at((12, 'K')), at((13, 'K')), at((13, 'K')), at((14, 'K'))],
        1: [at((11, 'RR')), at((10, 'R'), (12, 'W'), (13, 'R')), at((10, 'R'), (13, 'R')), at((11, 'RR')), at((13, 'K')), at((14, 'K')), at((14, 'K'))],
        2: [], 3: [], 4: [],
        6: [at((5, 'RR')), at((4, 'R'), (6, 'W'), (7, 'R')), at((4, 'R'), (7, 'R')), at((5, 'RR')), at((5, 'K')), at((6, 'K')), at((6, 'K'))],
        7: [at((9, 'RR')), at((8, 'R'), (10, 'W'), (11, 'R')), at((8, 'R'), (11, 'R')), at((9, 'RR')), at((11, 'K')), at((12, 'K')), at((12, 'K'))]},
        MO, None, 7, slot='face')
    # Augenklappe über dem rechten Auge (links im Bild), Band schräg über den Kopf
    EP = {'P': {'ramp': RAMP('#0a0a12', '#1c1c2c', '#30304a'), 'base': 1.2, 'amp': 1.0, 'kind': 'dome'}, 'S': {'fix': P('#14141e')}}
    ITEMS['eye_patch'] = hat({
        0: [at((13, 'SS')), at((11, 'SS')), at((9, 'SS')), at((2, 'SSS'), (5, 'PPPP')), at((5, 'PPPP')), at((6, 'PP'))],
        1: [at((14, 'SS')), at((12, 'SS')), at((10, 'SS')), at((3, 'SSS'), (6, 'PPPP')), at((6, 'PPPP')), at((7, 'PP'))],
        2: [at((5, 'SS')), at((7, 'SS')), at((9, 'S')), at((10, 'PPPP')), at((10, 'PPPP')), at((11, 'PP'))],
        3: [at((3, 'SS')), at((5, 'SSS')), at((8, 'SSS')), at((11, 'SSS')), E, E],
        4: [at((3, 'SS')), at((5, 'SSS')), at((8, 'SSS')), at((11, 'SSS')), E, E],
        5: [at((3, 'SS')), at((5, 'SSS')), at((8, 'SSS')), at((11, 'SSS')), E, E],
        6: [at((4, 'SS')), at((6, 'SSSS')), at((10, 'SSSS')), at((14, 'S')), E, E],
        7: [at((11, 'SS')), at((9, 'SS')), at((7, 'S')), at((1, 'SS'), (3, 'PPPP')), at((3, 'PPPP')), at((4, 'PP'))]},
        EP, None, 5, slot='face')
    # Herzbrille
    HS = {'H': {'ramp': RAMP('#5a0a20', '#a01838', '#d83a5a', '#f07a8a'), 'base': 1.8, 'amp': 1.2, 'kind': 'dome'},
          'W': {'fix': P('#fcd8ec')}, 'A': {'fix': P('#5a0a20')}}
    ITEMS['heart_shades'] = hat({
        0: [at((5, 'H'), (7, 'W'), (10, 'H'), (12, 'W')), at((3, 'AA'), (5, 'HHHAAHHH'), (13, 'AA')), at((6, 'H'), (11, 'H'))],
        1: [at((6, 'H'), (8, 'W'), (11, 'H'), (13, 'W')), at((4, 'AA'), (6, 'HHHAAHHH'), (14, 'A')), at((7, 'H'), (12, 'H'))],
        2: [at((11, 'H'), (13, 'W')), at((7, 'AAAA'), (11, 'HHH')), at((12, 'H'))],
        3: [], 4: []}, HS, None, 7, slot='face')
    # falscher Schnurrbart (Zwirbelbart)
    MU = {'M': {'ramp': RAMP('#1e120c', '#3a2618', '#5c3e24'), 'base': 1.2, 'amp': 1.2, 'kind': 'flat'}}
    ITEMS['fake_mustache'] = hat({
        0: [at((5, 'M'), (12, 'M')), at((6, 'MMMMMM'))],
        1: [at((6, 'M'), (13, 'M')), at((7, 'MMMMMM'))],
        2: [at((14, 'M')), at((11, 'MMM'))],
        3: [], 4: []}, MU, None, 9, slot='face')
