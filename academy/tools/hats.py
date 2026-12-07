#!/usr/bin/env python3
"""Weitere Kopfbedeckungen für Rowan (Spielgestalter 7.12.2026: „einen Haufen davon, gern auch coole Dinge“).

Wird von academy/tools/clothes.py geladen: define(ITEMS, hat, RAMP, P) trägt die Stücke ein (Zeichenweise wie dort bei
BEANIE/CAP beschrieben: Zeichenraster aus Teilflächen, Buchstabe → Fläche {ramp, base, amp, kind, tex} oder {fix}; y0 ist die Zeile
der ersten Rasterzeile; Rowans Schädel beginnt bei y = 2, die Locken bei y = 0, die Brauen liegen bei y = 7).
Ein Raster für alle Ansichten oder dict Ansicht → Raster (fehlende 5/6/7 sind gespiegelte 3/2/1). Licht von oben rechts.
noclip: Flächen, die das Haar darunter nicht ausblenden (Flügel, Hörner, Propeller); onhair: liegt ganz auf dem Haar.
"""

def sym(*halves):
    """Raster aus linken Hälften (9 Zeichen), rechts gespiegelt"""
    return [h + h[::-1] for h in halves]

def define(ITEMS, hat, RAMP, P):
    # ── Drachenmütze: grüne Strickmütze mit Stachelkamm und zwei kleinen Fledermausflügeln ──
    G = RAMP('#0c2a1c', '#164a2a', '#26703a', '#3c9a48', '#6cc45c')
    ITEMS['dragon_beanie'] = hat(sym('YY.......',
                                     'XXYY.....',
                                     'XXXXY...S',
                                     'X.XXXY.SS',
                                     '...X.YCCC',
                                     '...CCCCCC',
                                     '...CCCCCC',
                                     '...FFFFFF',
                                     '...FFFFFF'),
        {'C': {'ramp': G, 'base': 2.4, 'amp': 1.3, 'kind': 'dome', 'tex': 'knit'},
         'F': {'ramp': G, 'base': 1.9, 'amp': 1.1, 'kind': 'band', 'tex': 'rib'},
         'S': {'ramp': RAMP('#8a3a10', '#d07020', '#f0a83c', '#f8dc78'), 'base': 2.2, 'amp': 1.2, 'kind': 'dome'},
         'X': {'ramp': RAMP('#3a1440', '#6a2a6a', '#9a4a8a', '#c07ab0'), 'base': 2.0, 'amp': 1.3, 'kind': 'flat'},
         'Y': {'ramp': RAMP('#140a1c', '#2c1a3a', '#4a2c58'), 'base': 1.2, 'amp': 1.0, 'kind': 'flat'}},
        P('#0a1410'), -4, noclip='XY')
    # ── Katzenmütze: schwarze Strickmütze mit Ohren (innen rosa) ──
    K = RAMP('#0c0c16', '#1c1c2c', '#30304a', '#4a4a6a', '#6c6c8c')
    ITEMS['cat_beanie'] = hat(sym('....K....',
                                  '...KIK...',
                                  '...KIKCCC',
                                  '...CCCCCC',
                                  '...CCCCCC',
                                  '...CCCCCC',
                                  '...FFFFFF',
                                  '...FFFFFF'),
        {'C': {'ramp': K, 'base': 2.3, 'amp': 1.3, 'kind': 'dome', 'tex': 'knit'},
         'K': {'ramp': K, 'base': 2.0, 'amp': 1.0, 'kind': 'flat'},
         'I': {'fix': P('#e87a9a')},
         'F': {'ramp': K, 'base': 1.8, 'amp': 1.1, 'kind': 'band', 'tex': 'rib'}},
        P('#05050a'), -2)
    # ── Zylinder: schwarz, mit rotem Band ──
    ITEMS['top_hat'] = hat(['....CCCCCCCCCC....',
                            '....CCCCCCCCCC....',
                            '....CCCCCCCCCC....',
                            '....CCCCCCCCCC....',
                            '....CCCCCCCCCC....',
                            '....BBBBBBBBBB....',
                            '..WWWWWWWWWWWWWW..',
                            '...WWWWWWWWWWWW...'],
        {'C': {'ramp': RAMP('#08080e', '#14141e', '#24243a', '#3c3c5c', '#6a6a8c'), 'base': 1.6, 'amp': 1.6, 'kind': 'band'},
         'B': {'ramp': RAMP('#4a0810', '#8a1420', '#c42a30', '#e85a4a'), 'base': 1.8, 'amp': 1.2, 'kind': 'band'},
         'W': {'ramp': RAMP('#08080e', '#14141e', '#24243a', '#3c3c5c'), 'base': 1.6, 'amp': 1.2, 'kind': 'brim'}},
        P('#030306'), -3)
    # ── Zaubererhut: nachtblau mit goldenen Sternen, die Spitze knickt nach rechts ──
    ITEMS['wizard_hat'] = hat(['............C.....',
                               '...........CC.....',
                               '.........CCCC.....',
                               '........CCGCC.....',
                               '.......CCCCCC.....',
                               '......CCCCCCCC....',
                               '.....CCGCCCCCC....',
                               '....BBBBBBBBBB....',
                               '..WWWWWWWWWWWWWW..',
                               '...WWWWWWWWWWWW...'],
        {'C': {'ramp': RAMP('#0c0a2a', '#1c1a5a', '#2e2c8a', '#4a4ab4', '#7a7ad8'), 'base': 2.0, 'amp': 1.4, 'kind': 'band'},
         'G': {'fix': P('#f6dc78')},
         'B': {'ramp': RAMP('#7a5a1c', '#b0842a', '#dcb040', '#f6dc78'), 'base': 2.0, 'amp': 1.3, 'kind': 'band'},
         'W': {'ramp': RAMP('#0c0a2a', '#1c1a5a', '#2e2c8a', '#4a4ab4'), 'base': 2.0, 'amp': 1.2, 'kind': 'brim'}},
        P('#06041a'), -4)
    # ── Doktorhut der Academy: schwarzes Brett, goldene Quaste rechts ──
    ITEMS['mortarboard'] = hat(['...DDDDDDDDDDDD...',
                                '.DDDDDDDDQDDDDDD..',
                                '.EEEEEEEEEEEEEEEQ.',
                                '...CCCCCCCCCCCC.Q.',
                                '...CCCCCCCCCCCC.Q.',
                                '...CCCCCCCCCCCCQQ.'],
        {'D': {'ramp': RAMP('#0a0a12', '#16161f', '#26263a', '#3a3a55'), 'base': 1.8, 'amp': 1.2, 'kind': 'flat'},
         'E': {'fix': P('#05050a')},
         'C': {'ramp': RAMP('#0a0a12', '#16161f', '#26263a', '#3a3a55'), 'base': 1.4, 'amp': 1.2, 'kind': 'band'},
         'Q': {'ramp': RAMP('#7a5a1c', '#b0842a', '#dcb040', '#f6dc78'), 'base': 2.2, 'amp': 1.0, 'kind': 'flat'}},
        P('#030306'), -2, noclip='Q')
    # ── Baskenmütze: weinrot, schief nach rechts, mit Stielchen ──
    ITEMS['beret'] = hat(['.........S........',
                          '....CCCCCCCCC.....',
                          '..CCCCCCCCCCCCC...',
                          '..CCCCCCCCCCCCCC..',
                          '...CCCCCCCCCCCCCC.',
                          '...BBBBBBBBBBBB...'],
        {'S': {'fix': P('#3a0a18')},
         'C': {'ramp': RAMP('#3a0a18', '#5a1228', '#82203a', '#a83a50', '#cc6a74'), 'base': 2.2, 'amp': 1.4, 'kind': 'dome'},
         'B': {'ramp': RAMP('#2a0610', '#3a0a18', '#5a1228'), 'base': 1.0, 'amp': 1.0, 'kind': 'band'}},
        P('#1a040a'), -1)
    # ── Schiebermütze: graues Fischgrät, Schirm nach vorn ──
    TW = RAMP('#2a2a30', '#4a4a50', '#6a6a6e', '#8c8a86', '#b0aca4')
    ITEMS['flat_cap'] = hat({
        0: ['....CCCCCCCCCC....',
            '...CCCCCCCCCCCC...',
            '...CCCCCCCCCCCC...',
            '...VVVVVVVVVVVV...'],
        1: ['....CCCCCCCCCC....',
            '...CCCCCCCCCCCC...',
            '...CCCCCCCCCCCC...',
            '.....VVVVVVVVVVV..'],
        2: ['....CCCCCCCCCC....',
            '...CCCCCCCCCCCCC..',
            '...CCCCCCCCCCCCCVV',
            '............VVVV..'],
        3: ['....CCCCCCCCCC....',
            '...CCCCCCCCCCCC...',
            '...CCCCCCCCCCCCCV.',
            '...CCCCCCCCCCCC...'],
        4: ['....CCCCCCCCCC....',
            '...CCCCCCCCCCCC...',
            '...CCCCCCCCCCCC...',
            '...CCCCCCCCCCCC...']},
        {'C': {'ramp': TW, 'base': 2.4, 'amp': 1.2, 'kind': 'dome', 'tex': 'weave'},
         'V': {'ramp': TW, 'base': 1.6, 'amp': 1.0, 'kind': 'brim'}},
        P('#141418'), 1)
    # ── Dreispitz: schwarz mit Goldkante ──
    ITEMS['tricorne'] = hat(['.T..............T.',
                             '.WT..CCCCCCCC..TW.',
                             '.WWTCCCCCCCCCCTWW.',
                             '..WWTTTTTTTTTTWW..',
                             '....WWWWWWWWWW....',
                             '......WWWWWW......'],
        {'T': {'ramp': RAMP('#7a5a1c', '#b0842a', '#dcb040', '#f6dc78'), 'base': 2.0, 'amp': 1.3, 'kind': 'band'},
         'C': {'ramp': RAMP('#08080e', '#14141e', '#24243a', '#3c3c5c'), 'base': 1.8, 'amp': 1.3, 'kind': 'dome'},
         'W': {'ramp': RAMP('#08080e', '#14141e', '#24243a', '#3c3c5c'), 'base': 1.7, 'amp': 1.2, 'kind': 'brim'}},
        P('#030306'), -1)
    # ── Fliegenpilz: roter Hut mit weißen Tupfen ──
    ITEMS['toadstool_hat'] = hat(['......CCCCCC......',
                                  '....CCDDCCCCCC....',
                                  '...CCDDCCCCDDCC...',
                                  '..CCCCCCCCCDDCCC..',
                                  '..CDDCCCDDCCCCCC..',
                                  '...LLLLLLLLLLLL...'],
        {'C': {'ramp': RAMP('#4a0810', '#8a1420', '#c42a30', '#e85a4a', '#f8907a'), 'base': 2.4, 'amp': 1.4, 'kind': 'dome'},
         'D': {'ramp': RAMP('#b9bfcc', '#dfe3ea', '#f8f8f4'), 'base': 1.4, 'amp': 1.0, 'kind': 'flat'},
         'L': {'ramp': RAMP('#8a7454', '#c4ac84', '#e8d8b4'), 'base': 1.4, 'amp': 1.0, 'kind': 'band', 'tex': 'rib'}},
        P('#2a0408'), -2)
    # ── Froschhut: grüner Fischerhut mit zwei Glupschaugen ──
    FG = RAMP('#143a14', '#225a1c', '#3a8a2a', '#5cb43a', '#94d860')
    _BUCKET = ['......CCCCCC......',
               '.....CCCCCCCC.....',
               '....CCCCCCCCCC....',
               '....CCCCCCCCCC....',
               '....BBBBBBBBBB....',
               '..WWWWWWWWWWWWWW..',
               '...WWWWWWWWWWWW...']
    ITEMS['frog_hat'] = hat({
        0: ['....KKK....KKK....', '....EPE....EPE....', '....EEE....EEE....'] + _BUCKET,
        1: ['.....KKK....KKK...', '.....EEP....EEP...', '.....EEE....EEE...'] + _BUCKET,
        2: ['......KKK..KKK....', '......EEP..EEP....', '......EEE..EEE....'] + _BUCKET,
        3: ['.....KKK....KKK...', '.....KKK....KKK...', '.....KKK....KKK...'] + _BUCKET,
        4: ['....KKK....KKK....', '....KKK....KKK....', '....KKK....KKK....'] + _BUCKET},
        {'K': {'ramp': FG, 'base': 2.6, 'amp': 1.2, 'kind': 'dome'},
         'E': {'ramp': RAMP('#b9bfcc', '#dfe3ea', '#f8f8f4'), 'base': 1.6, 'amp': 1.0, 'kind': 'dome'},
         'P': {'fix': P('#0a0a12')},
         'C': {'ramp': FG, 'base': 2.6, 'amp': 1.2, 'kind': 'dome', 'tex': 'stitch'},
         'B': {'ramp': FG, 'base': 1.5, 'amp': 1.0, 'kind': 'band'},
         'W': {'ramp': FG, 'base': 2.6, 'amp': 1.1, 'kind': 'brim', 'tex': 'stitch'}},
        P('#0a1a0a'), -4, noclip='KEP')
    # ── Propellermütze: vier bunte Bahnen, oben ein Propeller ──
    ITEMS['propeller_cap'] = hat(['....RRRRHHYYYY....',
                                  '........SS........',
                                  '......bbbccc......',
                                  '....aabbbcccdd....',
                                  '...aaabbbcccddd...',
                                  '...aaabbbcccddd...',
                                  '...aaabbbcccddd...',
                                  '...VVVVVVVVVVVV...'],
        {'R': {'ramp': RAMP('#8a1420', '#c42a30', '#e85a4a'), 'base': 1.4, 'amp': 1.0, 'kind': 'flat'},
         'Y': {'ramp': RAMP('#b0842a', '#f0c83c', '#fae68c'), 'base': 1.4, 'amp': 1.0, 'kind': 'flat'},
         'H': {'fix': P('#b9bfcc')}, 'S': {'fix': P('#6a6a7a')},
         'a': {'ramp': RAMP('#4a0810', '#8a1420', '#c42a30', '#e85a4a'), 'base': 1.6, 'amp': 1.0, 'kind': 'dome'},
         'b': {'ramp': RAMP('#7a5a10', '#c49a20', '#f0c83c', '#fae68c'), 'base': 1.8, 'amp': 1.0, 'kind': 'dome'},
         'c': {'ramp': RAMP('#143a14', '#2a7a2a', '#4ab43a', '#8ad860'), 'base': 1.8, 'amp': 1.0, 'kind': 'dome'},
         'd': {'ramp': RAMP('#1e2f6a', '#3a5a98', '#6a8cc4', '#9ab8e0'), 'base': 2.0, 'amp': 1.0, 'kind': 'dome'},
         'V': {'ramp': RAMP('#1e2f6a', '#3a5a98', '#6a8cc4'), 'base': 1.2, 'amp': 1.0, 'kind': 'band'}},
        P('#0c0a14'), -4, noclip='RYHS')
    # ── Wikingerhelm: Stahl, Nietenband, zwei Hörner ──
    ST = RAMP('#2a2c3a', '#4a4e62', '#70768e', '#a0a8bc', '#d4dae6')
    ITEMS['viking_helmet'] = hat(['H................H',
                                  'H.....CCCCCC.....H',
                                  'HH..CCCCCCCCCC..HH',
                                  '.HHCCCCCCCCCCCCHH.',
                                  '...CCCCCCCCCCCC...',
                                  '...BRBBRBBRBBRB...',
                                  '...BBBBBBBBBBBB...'],
        {'H': {'ramp': RAMP('#8a7454', '#c4ac84', '#e8d8b4', '#f8f0dc'), 'base': 2.0, 'amp': 1.2, 'kind': 'flat'},
         'C': {'ramp': ST, 'base': 2.4, 'amp': 1.5, 'kind': 'dome'},
         'B': {'ramp': RAMP('#5a3c14', '#8a6020', '#b88a34'), 'base': 1.4, 'amp': 1.0, 'kind': 'band'},
         'R': {'fix': P('#f0d890')}},
        P('#10121c'), -2, noclip='H')
    # ── Krone: Gold mit Rubinen und Saphiren ──
    ITEMS['crown'] = hat(['...G....GG....G...',
                          '...GG..GGGG..GG...',
                          '...GGGGGGGGGGGG...',
                          '...GGJGGKKGGJGG...',
                          '...GGGGGGGGGGGG...'],
        {'G': {'ramp': RAMP('#5a3c08', '#9a6c14', '#d0a024', '#f0c83c', '#fae68c'), 'base': 2.4, 'amp': 1.4, 'kind': 'band'},
         'J': {'fix': P('#d02a3a')}, 'K': {'fix': P('#3a6ad0')}},
        P('#2a1804'), -1)
    # ── Blumenkranz: liegt auf dem Haar ──
    ITEMS['flower_crown'] = hat(['..LPPLYYLLBBLPPL..',
                                 '...LPPLYYLBBLPL...'],
        {'L': {'ramp': RAMP('#143a14', '#2a6a24', '#4a9a3a', '#7ac45a'), 'base': 1.8, 'amp': 1.2, 'kind': 'flat'},
         'P': {'ramp': RAMP('#a83a6a', '#e87a9a', '#fcc4d4'), 'base': 1.2, 'amp': 1.0, 'kind': 'flat'},
         'Y': {'ramp': RAMP('#d0a020', '#f6dc78', '#fcf4c4'), 'base': 1.2, 'amp': 1.0, 'kind': 'flat'},
         'B': {'ramp': RAMP('#3a6ad0', '#7aa8f0', '#c4dcfc'), 'base': 1.2, 'amp': 1.0, 'kind': 'flat'}},
        P('#0e240e'), 1, onhair=True)
    # ── Hasenohren auf einem Haarreif ──
    ITEMS['bunny_ears'] = hat(sym('....EE...',
                                  '....EI...',
                                  '....EI...',
                                  '....EI...',
                                  '....EE...',
                                  '...BBBBBB'),
        {'E': {'ramp': RAMP('#b9bfcc', '#dfe3ea', '#f8f8f4'), 'base': 1.4, 'amp': 1.0, 'kind': 'band'},
         'I': {'fix': P('#f0a0b8')},
         'B': {'ramp': RAMP('#a83a6a', '#e05a8a', '#f890b0'), 'base': 1.2, 'amp': 1.0, 'kind': 'band'}},
        P('#3a2a3a'), -4, onhair=True)
    # ── Heiligenschein: schwebt, ohne Umriss ──
    ITEMS['halo'] = hat(['.....GGGGGGGG.....',
                         '...GG........GG...',
                         '.....GGGGGGGG.....'],
        {'G': {'ramp': RAMP('#b0842a', '#f0c83c', '#fae68c', '#fcf8dc'), 'base': 2.0, 'amp': 1.6, 'kind': 'flat'}},
        None, -4, onhair=True)
    # ── Kopfhörer: Bügel über den Kopf, Muscheln über den Ohren ──
    HB = {'B': {'ramp': RAMP('#14141e', '#24243a', '#3c3c5c'), 'base': 1.2, 'amp': 1.0, 'kind': 'band'},
          'K': {'ramp': RAMP('#5a1228', '#a82848', '#e05a6a', '#f89a8a'), 'base': 1.8, 'amp': 1.3, 'kind': 'dome'}}
    ITEMS['headphones'] = hat({
        0: sym('.....BBBB', '....B....', '...B.....', '..B......', '..B......', '.KK......', 'KKK......', 'KKK......', '.KK......'),
        1: ['.....BBBBBBBB.....', '....B........B....', '...B..........B...', '..B............B..', '..B............B..',
            '.KK............KK.', 'KKK............KK.', 'KKK............KK.', '.KK...............'],
        2: ['......BBBB........', '.....B....B.......', '.....B............', '.....B............', '.....B............',
            '....KKK...........', '...KKKKK..........', '...KKKKK..........', '....KKK...........'],
        3: ['.....BBBBBBBB.....', '....B........B....', '...B..........B...', '..B............B..', '..B............B..',
            '.KK............KK.', '.KK............KKK', '.KK............KKK', '...............KK.'],
        4: sym('.....BBBB', '....B....', '...B.....', '..B......', '..B......', '.KK......', 'KKK......', 'KKK......', '.KK......')},
        HB, P('#0a0a12'), -1, onhair=True)
    # ── Fes: rot, mit schwarzer Quaste ──
    ITEMS['fez'] = hat(['......TTTTTTQ.....',
                        '.....CCCCCCCQ.....',
                        '.....CCCCCCCCQ....',
                        '....CCCCCCCCCQQ...',
                        '....CCCCCCCCCQQ...',
                        '....CCCCCCCCCC....'],
        {'T': {'ramp': RAMP('#8a1420', '#c42a30', '#e85a4a'), 'base': 1.6, 'amp': 1.0, 'kind': 'flat'},
         'C': {'ramp': RAMP('#4a0810', '#8a1420', '#c42a30', '#e85a4a'), 'base': 2.0, 'amp': 1.3, 'kind': 'band'},
         'Q': {'ramp': RAMP('#0a0a12', '#1c1c2c', '#30304a'), 'base': 1.0, 'amp': 1.0, 'kind': 'flat'}},
        P('#2a0408'), -2, noclip='Q')
    # ── Kochmütze: weiß und bauschig ──
    WH = RAMP('#8c93a6', '#b9bfcc', '#dfe3ea', '#f8f8f4', '#ffffff')
    ITEMS['chef_hat'] = hat(['....PP.PPPP.PP....',
                             '...PPPPPPPPPPPP...',
                             '...PPPPPPPPPPPP...',
                             '....PPPPPPPPPP....',
                             '....BBBBBBBBBB....',
                             '....BBBBBBBBBB....',
                             '...BBBBBBBBBBBB...'],
        {'P': {'ramp': WH, 'base': 3.0, 'amp': 1.2, 'kind': 'dome'},
         'B': {'ramp': WH, 'base': 2.6, 'amp': 1.0, 'kind': 'band', 'tex': 'rib'}},
        P('#5a6070'), -4)
