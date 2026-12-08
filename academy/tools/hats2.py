#!/usr/bin/env python3
"""Dritte Runde Kopfbedeckungen und Gesichts-Accessoires für Rowan, frei gezeichnet (Spielgestalter 7.12.2026: „selbstständig
neue Gegenstände pixeln, passend aus allen Richtungen“).

Wird von academy/tools/clothes.py geladen: define(ITEMS, hat, RAMP, P). Zeichenweise wie in hats.py: Zeichenraster je Ansicht
(0 S, 1 SE, 2 E, 3 NE, 4 N; fehlende 5/6/7 sind gespiegelte 3/2/1), Buchstabe → Fläche {ramp, base, amp, kind, tex} oder {fix}.
Jedes Stück ist als Körper gedacht: was vorn sitzt (Schirm, Schleife, Knoten), wandert mit der Blickrichtung mit; von der Seite
(Ansicht 2, Blick nach rechts) liegt vorn rechts im Bild und hinten links. Rowans Schädel beginnt bei y = 2, die Locken bei y = 0,
die Brauen liegen bei y = 7, die Augen bei y = 8–9; das Haar reicht vorn bis x = 2…15. Licht von oben rechts.
"""

def sym(*halves):
    """Raster aus linken Hälften (9 Zeichen), rechts gespiegelt"""
    return [h + h[::-1] for h in halves]

def define(ITEMS, hat, RAMP, P):
    E = '.' * 18
    def at(*cells):
        """Zeile aus (Spalte, Zeichenkette)-Paaren"""
        r = list(E)
        for x, s in cells:
            for i, ch in enumerate(s): r[x + i] = ch
        return ''.join(r)
    GOLD = RAMP('#7a5a1c', '#b0842a', '#dcb040', '#f6dc78')
    WHITE = RAMP('#8c93a6', '#b9bfcc', '#dfe3ea', '#f8f8f4', '#ffffff')

    # ── Baseballkappe: rot mit marineblauem Schirm, weißes Abzeichen vorn, der Schirm zeigt in Blickrichtung; hinten Verschlussband mit Schnalle ──
    RC = RAMP('#3c0c18', '#6a1824', '#a02a30', '#cc4038', '#ec6a50')
    ITEMS['baseball_cap'] = hat({
        0: ['........KK........', '.....CCCCCCCC.....', '....CCCCCCCCCC....', '...CCCCCDDCCCCC...', '...CCCCCCCCCCCC...',
            '..VVVVVVVVVVVVVV..', '...VVVVVVVVVVVV...'],
        1: ['.........KK.......', '.....CCCCCCCC.....', '....CCCCCCCCCC....', '...CCCCCCCDDCCC...', '...CCCCCCCCCCCC...',
            '...CCVVVVVVVVVVVV.', '......VVVVVVVVVV..'],
        2: ['........KK........', '.....CCCCCCCC.....', '....CCCCCCCCCC....', '...CCCCCCCCCCDC...', '...CCCCCCCCCCCC...',
            '...CCCCCCCCCCVVVVV', E],
        3: ['.......KK.........', '.....CCCCCCCC.....', '....CCCCCCCCCC....', '...CCCCCCCCCCCC...', '...CCCCSSCCCCCC...',
            '...CCCSSXSCCCCVV..', E],
        4: ['........KK........', '.....CCCCCCCC.....', '....CCCCCCCCCC....', '...CCCCCCCCCCCC...', '...CCCCCSSCCCCC...',
            '...CCCCSXSSCCCC...', E]},
        {'C': {'ramp': RC, 'base': 2.4, 'amp': 1.3, 'kind': 'dome'},
         'K': {'ramp': RAMP('#0e1430', '#1c2650', '#2c3c78', '#40569a'), 'base': 2.0, 'amp': 1.0, 'kind': 'flat'},
         'D': {'fix': P('#f8f8f4')},
         'V': {'ramp': RAMP('#0e1430', '#1c2650', '#2c3c78', '#40569a'), 'base': 2.0, 'amp': 1.1, 'kind': 'brim'},
         'S': {'ramp': RAMP('#24080c', '#3c0c18', '#6a1824'), 'base': 1.4, 'amp': 1.0, 'kind': 'flat'},
         'X': {'fix': P('#dfe3ea')}},
        P('#24080c'), -1)

    # ── Cowboyhut: Wildleder, eingedrückter Kopf, die Krempe an den Seiten hochgebogen ──
    CW = RAMP('#3a2010', '#6a4024', '#9a6a3c', '#c49458', '#e8c084')
    ITEMS['cowboy_hat'] = hat({
        0: ['......CC..CC......', '.....CCCCCCCC.....', '.....CCCCCCCC.....', 'W....CCCCCCCC....W', 'WW...BBBBGBBB...WW',
            '.WWWWWWWWWWWWWWWW.', '...WWWWWWWWWWWW...'],
        1: ['.......CC..CC.....', '......CCCCCCCC....', '......CCCCCCCC....', 'W.....CCCCCCCC...W', 'WW....BBBBBGBB..WW',
            '.WWWWWWWWWWWWWWWW.', '.....WWWWWWWWWWWW.'],
        2: ['.......CCCCC......', '......CCCCCCC.....', '.....CCCCCCCC.....', '.....CCCCCCCCC....', '.W...BBBBBBBBB....',
            '..WWWWWWWWWWWWWWW.', '.............WWWW.'],
        3: ['.....CC..CC.......', '....CCCCCCCC......', '....CCCCCCCC......', 'W...CCCCCCCC.....W', 'WW..BBBBBBBB....WW',
            '.WWWWWWWWWWWWWWWW.', '.WWWWWWWWWWWW.....'],
        4: ['......CC..CC......', '.....CCCCCCCC.....', '.....CCCCCCCC.....', 'W....CCCCCCCC....W', 'WW...BBBBBBBB...WW',
            '.WWWWWWWWWWWWWWWW.', '...WWWWWWWWWWWW...']},
        {'C': {'ramp': CW, 'base': 2.5, 'amp': 1.3, 'kind': 'band'},
         'B': {'ramp': RAMP('#1c0e06', '#2a1608', '#4a2a14'), 'base': 1.2, 'amp': 1.0, 'kind': 'band'},
         'G': {'fix': P('#dfe3ea')},
         'W': {'ramp': CW, 'base': 2.3, 'amp': 1.2, 'kind': 'brim'}},
        P('#1c0e06'), -3)

    # ── Trappermütze: brauner Stoff, Fell vorn hochgeklappt, Fellklappen hängen über die Ohren ──
    TR = RAMP('#1c1410', '#3a2a20', '#5a4434', '#7a624c')
    FUR = RAMP('#8a7454', '#b8a07c', '#dcc8a4', '#f2e6cc')
    ITEMS['trapper_hat'] = hat({
        # von vorn hängen beide Klappen neben dem Gesicht; schräg die nahe breit, die ferne schmal; von der Seite eine Klappe
        # über dem Ohr, vorn der hochgeklappte Fellrand; von hinten nur Fellrand und Klappen
        0: ['.....CCCCCCCC.....', '....CCCCCCCCCC....', '...CCCCCCCCCCCC...', '..FFFFFFFFFFFFFF..', '..FFFFFFFFFFFFFF..',
            '.FFFFFFFFFFFFFFFF.', '.FFF..........FFF.', '.FFF..........FFF.', '.FFF..........FFF.', '.FFF..........FFF.',
            '.FFF..........FFF.', '..F............F..'],
        1: ['.....CCCCCCCC.....', '....CCCCCCCCCC....', '...CCCCCCCCCCCC...', '...CCFFFFFFFFFFFF.', '..CCFFFFFFFFFFFFF.',
            '.FFFFFFFFFFFFFFFF.', '.FFFF..........FF.', '.FFFF..........FF.', '.FFFF..........FF.', '.FFFF..........FF.',
            '.FFFF..........FF.', '..FF............F.'],
        2: ['.....CCCCCCCC.....', '....CCCCCCCCCC....', '...CCCCCCCCCCCC...', '..CCCCCCCCCCFFFF..', '..CCCCCCCCCCFFFF..',
            '..FFFFFFFFFFFFFF..', '..FFFFFFF.........', '..FFFFFFF.........', '..FFFFFFF.........', '...FFFFFF.........',
            '....FFFFF.........', '......FF..........'],
        3: ['.....CCCCCCCC.....', '....CCCCCCCCCC....', '...CCCCCCCCCCCC...', '..CCCCCCCCCCCCCC..', '..CCCCCCCCCCCCCC..',
            '.FFFFFFFFFFFFFFFF.', '.FFFFFFFFFFF.FFFF.', '.FFFFFFFFFFF.FFFF.', '.FFFFFFFFFFF.FFFF.', '..FFFFFFFFF..FFFF.',
            '...FFFFFFF....FF..'],
        4: ['.....CCCCCCCC.....', '....CCCCCCCCCC....', '...CCCCCCCCCCCC...', '..CCCCCCCCCCCCCC..', '..CCCCCCCCCCCCCC..',
            '.FFFFFFFFFFFFFFFF.', '.FFFFFFFFFFFFFFFF.', '.FFFFFFFFFFFFFFFF.', '.FFFFFFFFFFFFFFFF.', '..FFFFFFFFFFFFFF..',
            '....FFFFFFFFFF....']},
        {'C': {'ramp': TR, 'base': 2.2, 'amp': 1.3, 'kind': 'dome', 'tex': 'stitch'},
         'F': {'ramp': FUR, 'base': 2.0, 'amp': 1.0, 'kind': 'flat', 'tex': 'knit'}},
        P('#140c08'), -1)

    # ── große Haarschleife: rot mit weißen Tupfen, mittig oben auf dem Kopf ──
    BW = RAMP('#4a0810', '#8a1420', '#c42a30', '#e85a4a', '#f8907a')
    ITEMS['hair_bow'] = hat({
        # die Schleife steht quer: von vorn und hinten ganz breit, schräg verkürzt, von der Seite nur die Kante
        0: ['....LL......LL....', '....LDLL..LLDL....', '....LLLLKKLLLL....', '....LLDL..LLDL....', '....LL......LL....'],
        1: ['.....LL....LL.....', '.....LDL..LLL.....', '.....LLLKKLDL.....', '.....LLDL.LLL.....', '.....LL....LL.....'],
        2: ['.......LL.........', '.......LLL........', '......LLKL........', '.......LDL........', '.......LL.........'],
        3: ['.....LL....LL.....', '.....LLL..LDL.....', '.....LDLKKLLL.....', '.....LLL.LDLL.....', '.....LL....LL.....'],
        4: ['....LL......LL....', '....LDLL..LLDL....', '....LLLLKKLLLL....', '....LLDL..LLDL....', '....LL......LL....']},
        {'L': {'ramp': BW, 'base': 2.4, 'amp': 1.3, 'kind': 'dome'},
         'D': {'fix': P('#f8f8f4')},
         'K': {'ramp': BW, 'base': 1.4, 'amp': 1.0, 'kind': 'flat'}},
        P('#2a0408'), -4, onhair=True)

    # ── Wackelfühler: Haarreif mit zwei Spiralfedern und glitzernden Kugeln ──
    AB = {'B': {'ramp': RAMP('#a83a6a', '#e05a8a', '#f890b0', '#fcc4d4'), 'base': 1.8, 'amp': 1.4, 'kind': 'dome'},
          'S': {'ramp': RAMP('#5a6070', '#8c93a6', '#dfe3ea'), 'base': 1.4, 'amp': 1.0, 'kind': 'flat'},
          'H': {'ramp': RAMP('#14141e', '#24243a', '#3c3c5c'), 'base': 1.2, 'amp': 1.0, 'kind': 'band'}}
    ITEMS['antenna_boppers'] = hat({
        # die Fühler stehen links und rechts auf dem Reif: von vorn und hinten gespreizt, schräg enger, von der Seite genau
        # hintereinander (man sieht einen); der Reif läuft von der Seite über den Kopf
        0: sym('..B......', '.BBB.....', '..BS.....', '...S.....', '....S....', '...S.....', '....S....', '...HHHHHH'),
        1: [at((4, 'B'), (12, 'B')), at((3, 'BBB'), (11, 'BBB')), at((4, 'BS'), (11, 'SB')), at((5, 'S'), (11, 'S')),
            at((6, 'S'), (10, 'S')), at((5, 'S'), (11, 'S')), at((6, 'S'), (10, 'S')), at((4, 'HHHHHHHHHH'))],
        2: [at((9, 'B')), at((8, 'BBB')), at((9, 'B')), at((9, 'S')),
            at((8, 'S')), at((9, 'S')), at((8, 'S')), at((8, 'HHH')),
            at((8, 'H')), at((8, 'H')), at((8, 'H')), at((8, 'H'))],
        3: [at((5, 'B'), (13, 'B')), at((4, 'BBB'), (12, 'BBB')), at((5, 'BS'), (12, 'SB')), at((6, 'S'), (12, 'S')),
            at((7, 'S'), (11, 'S')), at((6, 'S'), (12, 'S')), at((7, 'S'), (11, 'S')), at((4, 'HHHHHHHHHH'))],
        4: sym('..B......', '.BBB.....', '..BS.....', '...S.....', '....S....', '...S.....', '....S....', '...HHHHHH')},
        AB, None, -6, onhair=True)

    # ── Kopftuch: marineblau mit weißen Tupfen, hinten geknotet, zwei Zipfel hängen in den Nacken ──
    KT = RAMP('#0e1430', '#1c2650', '#2c3c78', '#40569a', '#6a84c4')
    ITEMS['head_bandana'] = hat({
        # vorn glatt bis zur Stirn; von hinten Knoten und Zipfel mittig; von der Seite der Knoten am Hinterkopf (links)
        0: ['......CCCCCC......', '....CCCDCCCCCC....', '...CCCCCCCCCCCC...', '...CDCCCCCCCCCC...', '...CCCCCCCCCCCC...',
            '...EEEEEEEEEEEE...'],
        1: ['......CCCCCC......', '....CCCCDCCCCC....', '...CCCCCCCCCDCC...', '...CCCCCCCCCCCC...', '...CCCCCCCCDCCC...',
            '...CCEEEEEEEEEE...', '..TT..............', '..T...............', '..T...............'],
        2: ['......CCCCCC......', '....CCCCCCCCCC....', '...CCCCCCCCCDCC...', '...CCCCCCCCCCCC...', '..KCCCCCDCCCCCC...',
            '.KKKCCCCCEEEEEE...', '.KKKCEEEE.........', '..TT..............', '..T.T.............', '.T...T............'],
        3: ['......CCCCCC......', '....CCCCCCCCCC....', '...CCCCCCCCDCC....', '...CCCCCCCCCCCC...', '...CCCCCCDCCCCC...',
            '...CCCKKCCCCCCC...', '...CCKKKKCCCC.....', '....TT..TT........', '...TT....T........', '...T......T.......'],
        4: ['......CCCCCC......', '....CCCCCCCCCC....', '...CCCCCCCCDCCC...', '...CCCCCCCCCCCC...', '...CCCCCCDCCCCC...',
            '...CCCCCKKCCCCC...', '...CCCCKKKKCCCC...', '.......TT.TT......', '......TT...TT.....', '......T.....T.....']},
        {'C': {'ramp': KT, 'base': 2.4, 'amp': 1.3, 'kind': 'dome'},
         'D': {'fix': P('#f8f8f4')},
         'E': {'ramp': KT, 'base': 1.7, 'amp': 1.0, 'kind': 'band'},
         'K': {'ramp': KT, 'base': 1.3, 'amp': 1.0, 'kind': 'dome'},
         'T': {'ramp': KT, 'base': 1.8, 'amp': 1.0, 'kind': 'flat'}},
        P('#060a1c'), 0, noclip='KT')

    # ── Bauhelm: gelb, mit Mittelgrat, vorn ein kurzer Schirm ──
    HH = RAMP('#6a4a08', '#a87a10', '#e0b020', '#f8d040', '#fcec8c')
    ITEMS['hard_hat'] = hat({
        0: ['......CCRRCC......', '.....CCCRRCCC.....', '....CCCCRRCCCC....', '...CCCCCRRCCCCC...', '...CCCCCCCCCCCC...',
            '..WWWWWWWWWWWWWW..', '...WWWWWWWWWWWW...'],
        1: ['.......CCRRC......', '.....CCCCRRCCC....', '....CCCCCRRCCC....', '...CCCCCCRRCCCC...', '...CCCCCCCCCCCC...',
            '..WWWWWWWWWWWWWWW.', '.....WWWWWWWWWWW..'],
        2: ['......RRRRRR......', '....RRCCCCCCRR....', '...RCCCCCCCCCCR...', '...CCCCCCCCCCCC...', '...CCCCCCCCCCCC...',
            '..WWWWWWWWWWWWWWWW', '.............WWW..'],
        3: ['......CRRCC.......', '....CCCRRCCCC.....', '....CCCRRCCCCC....', '...CCCCRRCCCCCC...', '...CCCCCCCCCCCC...',
            '.WWWWWWWWWWWWWWW..', E],
        4: ['......CCRRCC......', '.....CCCRRCCC.....', '....CCCCRRCCCC....', '...CCCCCRRCCCCC...', '...CCCCCCCCCCCC...',
            '..WWWWWWWWWWWWWW..', E]},
        {'C': {'ramp': HH, 'base': 2.6, 'amp': 1.4, 'kind': 'dome'},
         'R': {'ramp': HH, 'base': 3.2, 'amp': 0.8, 'kind': 'band'},
         'W': {'ramp': HH, 'base': 2.2, 'amp': 1.1, 'kind': 'brim'}},
        P('#2a1c04'), -2)

    # ── Narrenkappe: zwei Zipfel (rot und grün) mit goldenen Glöckchen ──
    JR = RAMP('#4a0810', '#8a1420', '#c42a30', '#e85a4a')
    JG = RAMP('#0c2a1c', '#164a2a', '#26703a', '#3c9a48', '#6cc45c')
    # breit wie der Kopf: Band und Kappe über die ganze Stirn, die Mitte voll bis zur Kerbe zwischen den Zipfeln, die Zipfel
    # drei Pixel dick, die Glöckchen außen neben dem Kopf
    J0 = [h + h[::-1].replace('R', 'G') for h in
          ['..RRRR...', '.RRRRRRR.', 'RRR..RRRR', 'RR...RRRR', 'YY..RRRRR', 'YY.RRRRRR', '..RRRRRRR', '..RRRRRRR', '..BBBBBBB']]
    J1 = ['..RRRR....GGG.....', '.RRRRRRR.GGGGG....', 'RRR..RRRRGGGGGG...', 'RR...RRRRGGG.GG...', 'YY..RRRRRGGG..YY..',
          'YY.RRRRRRGGGG.YY..', '..RRRRRRRGGGGGGG..', '..RRRRRRRGGGGGGG..', '..BBBBBBBBBBBBBB..']
    # von der Seite: der nahe Zipfel als volle Rundung über die ganze Kappe, seine Spitze rollt sich zur Kamera ein (dunkle
    # Falz D) und das Glöckchen hängt vorn über dem Ohr; oben lugt die Spitze des fernen hervor
    J2 = ['.......GGGG.......', '.....RRRRRRGG.....', '....RRRRRRRRRG....', '...RRRRDDRRRRRG...', '..RRRRDRRDRRRRR...',
          '..RRRRDRRRDRRRRR..', '..RRRRRYYRRRRRRR..', '..RRRRRYYRRRRRRR..', '..BBBBBBBBBBBBBB..']
    ITEMS['jester_hat'] = hat({
        # die Zipfel fallen nach links und rechts über die Ohren: von vorn sein rechter (rot) links im Bild, von hinten rechts;
        # schräg ist der nahe Zipfel breit, der ferne kürzer; von der Seite sieht man nur den nahen Zipfel von vorn verkürzt,
        # sein Glöckchen hängt über dem Ohr, dahinter lugt die Spitze des fernen hervor. Gespiegelte Ansichten (Westen und
        # schräg) tauschen die Farben, damit sein rechter Zipfel rot bleibt.
        0: J0, 1: J1, 2: J2, 3: [r[::-1] for r in J1], 4: [r[::-1] for r in J0],
        **{v: [r[::-1].translate(str.maketrans('RGDE', 'GRED')) for r in rows] for v, rows in ((5, [r[::-1] for r in J1]), (6, J2), (7, J1))}},
        {'R': {'ramp': JR, 'base': 1.8, 'amp': 1.2, 'kind': 'dome'},
         'G': {'ramp': JG, 'base': 2.4, 'amp': 1.2, 'kind': 'dome'},
         'D': {'fix': P('#4a0810')}, 'E': {'fix': P('#0c2a1c')},
         'Y': {'ramp': GOLD, 'base': 2.0, 'amp': 1.4, 'kind': 'dome'},
         'B': {'ramp': GOLD, 'base': 1.8, 'amp': 1.2, 'kind': 'band', 'tex': 'rib'}},
        None, -5, noclip='Y')

    # ── Schlafmütze: blau-weiß geringelt, der Zipfel fällt nach hinten, am Ende eine Bommel ──
    NB = RAMP('#0e1430', '#1c2650', '#2c3c78', '#40569a', '#6a84c4')
    NW = RAMP('#8c93a6', '#b9bfcc', '#dfe3ea', '#f8f8f4')
    ITEMS['nightcap'] = hat({
        # so hoch wie eine Strickmütze; von vorn sieht man nur die Rundung, der Zipfel liegt hinter dem Kopf; von hinten
        # hängt er mittig in den Nacken; von der Seite fällt er über den Hinterkopf (links im Bild), schräg seitlich versetzt
        0: ['.......CCCC.......', '.....WWWWWWWW.....', '....CCCCCCCCCC....', '...WWWWWWWWWWWW...', '...CCCCCCCCCCCC...',
            '...FFFFFFFFFFFF...', '...FFFFFFFFFFFF...'],
        1: ['......CCCC........', '....WWWWWWWWW.....', '....CCCCCCCCCC....', '...WWWWWWWWWWWW...', '...CCCCCCCCCCCC...',
            '...FFFFFFFFFFFF...', '...FFFFFFFFFFFF...'],
        2: ['....CCCCC.........', '..WWWWWWWWW.......', '.CC.CCCCCCCCCC....', '.WW.WWWWWWWWWWW...', '.CC.CCCCCCCCCCC...',
            '.WW.FFFFFFFFFFF...', 'PPPPFFFFFFFFFFF...', 'PPPP..............', '.PP...............'],
        3: ['.....CCCC.........', '...WWWWWWWWW......', '...CCCWWCCCCCC....', '...WWWCCWWWWWWW...', '...CCCWWCCCCCCC...',
            '...FFFCCFFFFFFF...', '...FFFWWFFFFFFF...', '....PPPP..........', '....PPPP..........', '.....PP...........'],
        4: ['.......CCCC.......', '.....WWWWWWWW.....', '....CCCCWWCCCC....', '...WWWWWCCWWWWW...', '...CCCCCWWCCCCC...',
            '...FFFFFCCFFFFF...', '...FFFFFWWFFFFF...', '.......PPPP.......', '.......PPPP.......', '........PP........']},
        {'C': {'ramp': NB, 'base': 2.4, 'amp': 1.3, 'kind': 'dome'},
         'W': {'ramp': NW, 'base': 2.2, 'amp': 1.2, 'kind': 'dome'},
         'F': {'ramp': NW, 'base': 1.8, 'amp': 1.1, 'kind': 'band', 'tex': 'rib'},
         'P': {'ramp': NW, 'base': 2.2, 'amp': 1.3, 'kind': 'dome', 'tex': 'knit'}},
        P('#0a0e20'), -1, noclip='P')

    # ══ Gesicht ══
    # Clownsnase: rote Kugel mit Glanzpunkt; von der Seite ragt sie über das Profil, von schräg hinten lugt die Spitze hervor
    CN = {'N': {'ramp': RAMP('#4a0810', '#8a1420', '#d02a3a', '#f05a5a'), 'base': 2.2, 'amp': 1.3, 'kind': 'dome'},
          'G': {'fix': P('#fcd8ec')}}
    ITEMS['clown_nose'] = hat({
        0: [at((8, 'NG')), at((8, 'NN'))],
        1: [at((10, 'NG')), at((10, 'NN'))],
        2: [at((14, 'NG')), at((14, 'NN'))],
        3: [E, at((14, 'N'))], 4: []}, CN, P('#2a0408'), 9, slot='face')
    # 3D-Brille aus Pappe: weißer Rahmen, rechtes Glas cyan, linkes rot — darum je Ansicht eigens gezeichnet (nicht gespiegelt)
    TD = {'F': {'fix': P('#f8f8f4')}, 'A': {'fix': P('#dfe3ea')}, 'C': {'fix': P('#3ac8e0')}, 'R': {'fix': P('#e02a3a')},
          'c': {'fix': P('#9af0f8')}, 'r': {'fix': P('#f8907a')}}
    def swap(rows):
        """gespiegelt, rote und cyanfarbene Gläser getauscht (sein rechtes Auge bleibt cyan)"""
        t = str.maketrans('CRcr', 'RCrc')
        return [r[::-1].translate(t) for r in rows]
    D1 = [at((6, 'FFFFFFFF')), at((4, 'AA'), (6, 'FCcFFRrF')), at((6, 'FCCFFRRF')), at((6, 'FFFFFFFF'))]
    D2 = [at((10, 'FFFF')), at((5, 'AAAAA'), (10, 'FCcF')), at((10, 'FCCF')), at((10, 'FFFF'))]
    ITEMS['glasses_3d'] = hat({
        0: [at((5, 'FFFFFFFF')), at((3, 'AA'), (5, 'FCcFFRrF'), (13, 'AA')), at((5, 'FCCFFRRF')), at((5, 'FFFFFFFF'))],
        1: D1, 2: D2, 3: [], 4: [], 5: [], 6: swap(D2), 7: swap(D1)}, TD, P('#5a6070'), 7, slot='face')
    # Skibrille: breites Band um den Kopf, verspiegeltes orangefarbenes Glas; von hinten sieht man das Band über dem Haar
    SK = {'F': {'ramp': RAMP('#14141e', '#24243a', '#3c3c5c', '#5a5a7a'), 'base': 1.8, 'amp': 1.2, 'kind': 'band'},
          'L': {'ramp': RAMP('#8a3a10', '#d07020', '#f0a83c', '#f8dc78'), 'base': 2.2, 'amp': 1.5, 'kind': 'dome'},
          'W': {'fix': P('#fcf4c4')},
          'S': {'ramp': RAMP('#1e2f6a', '#3a5a98', '#6a8cc4', '#9ab8e0'), 'base': 1.8, 'amp': 1.2, 'kind': 'band', 'tex': 'rib'}}
    ITEMS['ski_goggles'] = hat({
        0: [at((4, 'FFFFFFFFFF')), at((2, 'SSFLLLLLWLLFSS')), at((2, 'SSFLLLFFLLLFSS')), at((4, 'FFFF'), (10, 'FFFF'))],
        1: [at((5, 'FFFFFFFFFF')), at((2, 'SSSFLLLLLWLLF')), at((2, 'SSSFLLLFFLLLF')), at((5, 'FFFF'), (11, 'FFFF'))],
        2: [at((10, 'FFFFF')), at((2, 'SSSSSSSSFLLWF')), at((2, 'SSSSSSSSFLLLF')), at((10, 'FFFFF'))],
        3: [E, at((2, 'SSSSSSSSSSSSSF')), at((2, 'SSSSSSSSSSSSSF')), E],
        4: [E, at((2, 'SSSSSSSSSSSSSS')), at((2, 'SSSSSSSSSSSSSS')), E]}, SK, P('#0a0a12'), 7, slot='face')

    # ══ Vierte Runde: exklusive Stücke als Belohnung von Aufträgen am Brett (Spielgestalter 7.12.2026: „auch andere Arten wie
    # Hüte und Accessoires“) ══
    def shift(rows, n):
        """Zeilen um n Spalten nach rechts (n < 0: links) verschoben"""
        return [(('.' * n) + r)[:18] if n >= 0 else (r[-n:] + '.' * -n) for r in rows]
    # Kartengeber-Schirm: grünes, durchscheinendes Schild an einem schwarzen Stirnband, das Haar quillt oben heraus (Juno)
    VI = {'B': {'ramp': RAMP('#06060c', '#14141e', '#24243a'), 'base': 1.2, 'amp': 1.0, 'kind': 'band'},
          'V': {'ramp': RAMP('#0c2a1c', '#164a2a', '#26703a', '#3a8a2a', '#5cb43a'), 'base': 2.8, 'amp': 1.0, 'kind': 'flat'},
          'U': {'ramp': RAMP('#0c2a1c', '#164a2a', '#26703a'), 'base': 1.4, 'amp': 0.8, 'kind': 'flat'},
          'L': {'fix': P('#a8dc4a')}}
    ITEMS['dealer_visor'] = hat({
        0: ['...BBBBBBBBBBBB...', '..VVVVVVVVLVVVVV..', '..VVVVVVVVVVVVVV..', '...UUUUUUUUUUUU...'],
        1: ['...BBBBBBBBBBBB...', '...BVVVVVVVVVLVVVV', '....VVVVVVVVVVVVV.', '.....UUUUUUUUUUUU.'],
        2: ['...BBBBBBBBBBBB...', '...BBBBBBBBBVVVLVV', '............VVVVVV', '.............UUUU.'],
        3: ['...BBBBBBBBBBBB...', '...BBBBBBBBBBBBVV.', E, E],
        4: ['...BBBBBBBBBBBB...', '...BBBBBBBBBBBB...', E, E]}, VI, None, 3, onhair=True)
    # Lorbeerkranz, grün mit goldenen Beeren, vorn offen, die Blätter stehen an den Seiten hoch (Liga-Sieg)
    LF = RAMP('#0c2a1c', '#164a2a', '#26703a', '#3a8a2a', '#5cb43a', '#a8dc4a')
    LW = {'L': {'ramp': LF, 'base': 3.6, 'amp': 1.2, 'kind': 'dome'}, 'K': {'ramp': LF, 'base': 2.0, 'amp': 1.0, 'kind': 'dome'},
          'Y': {'fix': P('#f0c83c')}}
    W0 = sym('.L.......', '.KL......', '..LKY....', '...KLKLKL')
    ITEMS['laurel_wreath'] = hat({
        0: W0, 1: shift(W0, 1),
        2: ['..L.........L.....', '..KL.......LK.....', '...LKLKLKLKLK.....', '....KLKLKLKL......'],
        3: shift(W0, -1), 4: W0}, LW, P('#3a2804'), 1, onhair=True)
    # Kapitänsmütze: weiße Krone, schwarzes Band, goldene Kordel und Anker-Abzeichen, glänzender schwarzer Schirm (Abel)
    CP = {'W': {'ramp': WHITE, 'base': 3.0, 'amp': 1.2, 'kind': 'dome'},
          'B': {'ramp': RAMP('#06060c', '#14141e', '#24243a'), 'base': 1.2, 'amp': 1.0, 'kind': 'band'},
          'G': {'fix': P('#f0c83c')},
          'C': {'ramp': GOLD, 'base': 2.0, 'amp': 1.2, 'kind': 'band', 'tex': 'rib'},
          'V': {'ramp': RAMP('#06060c', '#14141e', '#3c3c5c', '#8c93a6'), 'base': 1.6, 'amp': 1.4, 'kind': 'brim'}}
    ITEMS['captain_hat'] = hat({
        0: ['....WWWWWWWWWW....', '..WWWWWWWWWWWWWW..', '...WWWWWGGWWWWW...', '...BBBBBGGBBBBB...', '...CCCCCCCCCCCC...', '...VVVVVVVVVVVV...'],
        1: ['.....WWWWWWWWWW...', '...WWWWWWWWWWWWWW.', '...WWWWWWWGGWWWW..', '...BBBBBBBGGBBBB..', '...CCCCCCCCCCCCC..', '.....VVVVVVVVVVVV.'],
        2: ['....WWWWWWWWWW....', '..WWWWWWWWWWWWWW..', '...WWWWWWWWWWWW...', '...BBBBBBBBBBBGB..', '...CCCCCCCCCCCCC..', '..........VVVVVVV.'],
        3: ['...WWWWWWWWWW.....', '..WWWWWWWWWWWWWW..', '...WWWWWWWWWWWW...', '...BBBBBBBBBBBB...', '...BBBBBBBBBBBB...', E],
        4: ['....WWWWWWWWWW....', '..WWWWWWWWWWWWWW..', '...WWWWWWWWWWWW...', '...BBBBBBBBBBBB...', '...BBBBBBBBBBBB...', E]},
        CP, P('#24243a'), -1)
    # Vogelbeobachter-Hut: olivgrüner Fischerhut mit einer Fasanenfeder hinten im Band (Maud)
    BH = {'C': {'ramp': RAMP('#1c2410', '#2e3a1a', '#46552a', '#64783a', '#8a9c54'), 'base': 2.4, 'amp': 1.3, 'kind': 'dome', 'tex': 'stitch'},
          'B': {'ramp': RAMP('#2a1608', '#4a2a14', '#6a4024'), 'base': 1.4, 'amp': 1.0, 'kind': 'band'},
          'W': {'ramp': RAMP('#1c2410', '#2e3a1a', '#46552a', '#64783a', '#8a9c54'), 'base': 2.0, 'amp': 1.2, 'kind': 'brim'},
          'F': {'ramp': RAMP('#5a3418', '#a8501c', '#e07a2c', '#f0a83c'), 'base': 2.0, 'amp': 1.3, 'kind': 'flat'},
          'D': {'fix': P('#14141e')}}
    ITEMS['birdwatcher_hat'] = hat({
        0: ['.........F........', '........FD........', '.....CCCFFCCC.....', '....CCCCCCCCCC....', '...CCCCCCCCCCCC...',
            '...BBBBBBBBBBBB...', '..WWWWWWWWWWWWWW..', '.WWWWWWWWWWWWWWWW.'],
        1: ['........F.........', '.......FD.........', '.....CCFFCCCCC....', '....CCCCCCCCCC....', '...CCCCCCCCCCCC...',
            '...BBBBBBBBBBBB...', '..WWWWWWWWWWWWWWW.', '..WWWWWWWWWWWWWWW.'],
        2: ['..F...............', '..DF..............', '...FFCCCCCCC......', '....CCCCCCCCCC....', '...CCCCCCCCCCCC...',
            '...BBBBBBBBBBBB...', '..WWWWWWWWWWWWWWW.', '.WWWWWWWWWWWWWWWWW'],
        3: ['.......F..........', '.......DF.........', '.....CCFFCCCC.....', '....CCCFCCCCCC....', '...CCCCCCCCCCCC...',
            '...BBBBBBBBBBBB...', '..WWWWWWWWWWWWWW..', '.WWWWWWWWWWWWWWWW.'],
        4: ['........F.........', '........DF........', '.....CCCFFCCC.....', '....CCCCFCCCCC....', '...CCCCCFCCCCCC...',
            '...BBBBBBBBBBBB...', '..WWWWWWWWWWWWWW..', '.WWWWWWWWWWWWWWWW.']},
        BH, P('#0e1208'), -3, noclip='FD')

    # Uhrmacherlupe vor seinem linken Auge (rechts im Bild), schwarzer Zylinder mit Glas (Dex)
    LP = {'K': {'ramp': RAMP('#06060c', '#14141e', '#3c3c5c'), 'base': 1.4, 'amp': 1.0, 'kind': 'dome'},
          'G': {'fix': P('#9af0f8')}, 'g': {'fix': P('#3ac8e0')}}
    ITEMS['jewelers_loupe'] = hat({
        0: [at((10, 'KK')), at((9, 'KGgK')), at((9, 'KggK')), at((10, 'KK'))],
        1: [at((11, 'KK')), at((10, 'KGgK')), at((10, 'KggK')), at((11, 'KK'))],
        2: [], 3: [], 4: [], 5: [],
        6: [at((3, 'KKK')), at((2, 'GKKK')), at((2, 'gKKK')), at((3, 'KKK'))],
        7: [at((9, 'KK')), at((8, 'KGgK')), at((8, 'KggK')), at((9, 'KK'))]}, LP, None, 7, slot='face')
    # eckige Lesebrille mit Schildpatt-Rahmen, dick und gesprenkelt (Tamsin)
    HM = {'R': {'fix': P('#140a04')}, 'T': {'fix': P('#c46a2c')}, 'A': {'fix': P('#2a1608')}}
    ITEMS['tortoise_glasses'] = hat({
        0: [at((5, 'RTRR'), (9, 'RRTR')), at((3, 'AA'), (5, 'R'), (8, 'TR'), (12, 'T'), (13, 'AA')), at((5, 'T'), (8, 'RR'), (12, 'R')), at((5, 'RRTR'), (9, 'RTRR'))],
        1: [at((6, 'RTRR'), (10, 'RRTR')), at((4, 'AA'), (6, 'R'), (9, 'TR'), (13, 'T')), at((6, 'T'), (9, 'RR'), (13, 'R')), at((6, 'RRTR'), (10, 'RTRR'))],
        2: [at((10, 'RTRR')), at((6, 'AAAA'), (10, 'R'), (13, 'T')), at((10, 'T'), (13, 'R')), at((10, 'RRTR'))],
        3: [], 4: []}, HM, None, 7, slot='face')
    # Schiedsrichterpfeife an roter Kordel (Ansel)
    WH = {'C': {'fix': P('#c42a30')}, 'W': {'ramp': WHITE, 'base': 2.0, 'amp': 1.4, 'kind': 'dome'}, 'D': {'fix': P('#24243a')}}
    ITEMS['whistle_lanyard'] = hat({
        0: [at((6, 'C'), (11, 'C')), at((7, 'C'), (10, 'C')), at((8, 'CC')), at((7, 'WWW')), at((7, 'WWD'))],
        1: [at((7, 'C'), (12, 'C')), at((8, 'C'), (11, 'C')), at((9, 'CC')), at((8, 'WWW')), at((8, 'WWD'))],
        2: [at((9, 'C')), at((10, 'C')), at((10, 'C')), at((10, 'WWW')), at((10, 'WDW'))],
        3: [], 4: []}, WH, P('#3c3c5c'), 12, slot='neck')
    # Presseausweis am blauen Band (Ravi)
    PP = {'C': {'fix': P('#2c4ca0')}, 'O': {'fix': P('#3c3c5c')}, 'W': {'ramp': WHITE, 'base': 2.4, 'amp': 1.0, 'kind': 'flat'},
          'K': {'fix': P('#c42a30')}, 'T': {'fix': P('#14141e')}}
    ITEMS['press_pass'] = hat({
        0: [at((6, 'C'), (11, 'C')), at((7, 'C'), (10, 'C')), at((7, 'OCCO')), at((7, 'OKKO')), at((7, 'OWWO')), at((7, 'OTTO')), at((7, 'OOOO'))],
        1: [at((7, 'C'), (12, 'C')), at((8, 'C'), (11, 'C')), at((8, 'OCCO')), at((8, 'OKKO')), at((8, 'OWWO')), at((8, 'OTTO')), at((8, 'OOOO'))],
        2: [at((9, 'C')), at((10, 'C')), at((10, 'OCO')), at((10, 'OKO')), at((10, 'OWO')), at((10, 'OTO')), at((10, 'OOO'))],
        3: [], 4: []}, PP, None, 12, slot='neck')
