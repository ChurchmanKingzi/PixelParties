# -*- coding: utf-8 -*-
from lib import *
from register import sleeve

HOLZ = ['#1f0f04', '#3a2412', '#5a3c14', '#72541d']


@sleeve('djinns-lamp', 'gold', 'ranke', 'saphir', 'stern')
def _():
    # Der Rauch aus der Lampe wird zum Donner-Dschinn
    s = Szene(6, licht=(0, 1), rim='#ffd966', ton=('#1a0a3a', .06))
    s.himmel(['#08060c', '#1a0a3a', '#2e0a51', '#5a023a', '#a60f39', '#ee6428'], 150); s.sterne(80, 90); s.sichel(94, 30, 9, ['#d6b3f9', '#fff8e8', '#ffffff'], '#7e41ba')
    s.huegel(138, 6, ['#3a2412', '#72541d', '#c68206', '#f9ac20'], kante='#ffd966'); r = s.r
    s.glanz(62, 70, 58, '#2f539d', .75)
    for i in range(260):
        q = i / 260; x = 86 - 26 * q ** .6 - math.sin(q * 7) * 15 * (1 - q); y = 146 - q * 62; b = 2.5 + q * 13 + r.uniform(-1, 1); s.leg(('#1a0a3a', '#223962', '#405f8c')[i % 3], np.where(np.hypot(XC - x - r.uniform(-3, 3), YC - y) < b, .5 + q * .3, 0))
    for a in ((26, 30), (100, 44), (20, 92), (106, 96)): s.blitz(62, 62, a[0], a[1], ('#ffffff', '#7fdfff', '#0351c9'), 1, 1, zack=7)
    s.fig('p:4/b06_solrym', 62, 96, 7, schatten=0, glut='#66d9ff', gr=4, rim='#7fdfff', licht=(0, -1))
    a = spr('p:4/b06_lamp_layer'); l = teile(a[..., 3] > 0); g = max(range(1, l.max() + 1), key=lambda i: np.where(l == i)[0].mean()); m = a.copy(); m[l != g] = 0; ys, xs = np.where(m[..., 3] > 0); m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    s.glanz(58, 156, 40, '#ffc61c', .6, ry=16); s.fig(m, 62, 165, 5, glut='#ffc61c', gr=3, licht=(0, -1), rim='#fffbd2'); s.funken(24, y=(90, 160)); s.vignette(.5); return s


@sleeve('dwarf-king', 'gold', 'ziegel', 'topas', 'raute')
def _():
    s = Szene(16, licht=(0, -1), rim='#fffbd2', ton=('#8b5b04', .05))
    s.wand('fels', ['#08060c', '#1f0f04', '#3a2412', '#5a3c14', '#72541d']); r = s.r
    for i in range(60): x, y = r.randrange(W), r.randrange(8, 130); s.zelle(x, y, '#f9ac20'); s.zelle(x + 1, y, '#ffe469'); s.zelle(x, y + 1, '#8b5b04')
    b = np.hypot((XC - 62) / 50, (YC - 84) / 66); s.ramp(['#08060c', '#1f0f04', '#3a2412', '#8b5b04'], 1 - b, (b < 1) | ((np.abs(XC - 62) < 50) & (YC > 84))); s.glanz(62, 86, 56, '#f9ac20', .7); s.strahlen(62, 80, 16, '#ffe469', .35, 80, .4, r0=20)
    for x in (9, 109): s.leg('#1f0f04', ((XC > x) & (XC < x + 8)) * 1.); s.leg('#72541d', np.where((XC > x + 1) & (XC < x + 7), .75, 0)); s.linie(x + 2, 0, x + 2, 175, '#ca874e')
    m = (YC > 14) & (YC < 24); s.ramp(HOLZ, 1 - (YC - 14) / 12, m); s.linie(0, 14, 125, 14, '#ca874e'); s.linie(0, 24, 125, 24, '#1f0f04')
    s.wand('quader', ['#1f0f04', '#3a2412', '#5a3c14', '#72541d'], 148, 175, gr=(16, 7)); s.glanz(62, 154, 60, '#f9ac20', .5, ry=14)
    s.fig('p:3/c16_group', 62, 162, 6); s.glitzer([(24, 44, 3), (100, 52, 2), (92, 130, 2), (30, 136, 2)]); s.vignette(.5); return s


@sleeve('earthrise', 'silber', 'perlen', 'saphir', 'mond')
def _():
    s = Szene(22, licht=(-1, -1), rim='#ffffff')
    s.himmel(['#08060c', '#12101f', '#1a0a3a', '#14285a'], 175); s.sterne(150, 140); s.glanz(66, 62, 66, '#2f539d', .8)
    s.fig(satt('p:4/e22_cube_earth', 1.9), 66, 108, 5, schatten=0, rim=None, dunkel=0, glut='#66b6ff', gr=5)
    n = rausch(9, 20, 9, 4); g = 126 + 7 * np.cos((np.arange(W) - 40) / 30) + (linie(3, 8) - .5) * 4; m = YC > g[None]; s.ramp(['#282834', '#59606e', '#929292', '#d2d2db', '#ffffff'], .82 - (YC - g) / 75 + (n - .5) * .8, m)
    r = s.r
    for x, y, q in ((96, 142, 9), (24, 158, 7), (80, 164, 11), (108, 160, 5), (14, 140, 4)): d = np.hypot((XC - x) / q, (YC - y) / (q * .4)); s.leg('#59606e', np.where(d < 1, .9, 0)); s.leg('#ffffff', np.where((d < 1.25) & (d >= 1) & (YC > y), .9, 0)); s.leg('#282834', np.where((d < .85) & (YC < y), .8, 0))
    s.fig('h:nomu', 40, 158, 6); s.vignette(.3); return s


@sleeve('ember-hooves', 'nacht', 'flamme', 'lava', 'flamme')
def _():
    # Jeder Hufabdruck hat den Schnee geschmolzen
    s = Szene(33, licht=(0, -1), rim='#ff8b1a')
    s.himmel(['#08060c', '#12101f', '#14285a', '#223962', '#405f8c'], 118); s.sterne(60, 70); s.glanz(56, 86, 62, '#ff7d00', .55)
    s.wald(112, 44, '#12101f', kante='#405f8c'); s.fig('p:4/g33_tree', 20, 118, 4, schatten=0, ton=('#14285a', .4)); s.fig('p:4/g33_tree', 105, 120, 4, schatten=0, ton=('#14285a', .4))
    s.huegel(114, 3, ['#223962', '#405f8c', '#89abdc', '#b4cff8', '#e5f5fa'], kante='#ffffff', tiefe=70); s.glanz(60, 132, 58, '#ff8b1a', .6, ry=20)
    for x, y, q in ((104, 170, 5), (84, 162, 4.4), (96, 153, 3.8), (72, 151, 3.4), (30, 156, 4)): d = np.hypot((XC - x) / q, (YC - y) / (q * .5)); s.leg('#5b0102', (d < 1.3) * 1.); s.leg('#cc2b00', (d < .95) * 1.); s.leg('#ffc61c', (d < .5) * 1.)
    s.fig('p:4/g33_mare', 60, 146, 5, glut='#cc2b00', gr=5); s.funken(50, y=(20, 140)); s.schnee(50); s.vignette(.45); return s


@sleeve('end-of-the-rainbow', 'moos', 'ranke', 'smaragd', 'blatt')
def _():
    s = Szene(3, licht=(0, -1), rim='#fffbd2')
    s.himmel(['#0351c9', '#1ca9fd', '#7fdfff', '#b6eff7', '#fff8e8'], 130); s.wolken(40, 9, ['#89abdc', '#b4cff8', '#e5f5fa', '#ffffff'], x1=44); s.wolken(26, 7, ['#89abdc', '#b4cff8', '#e5f5fa', '#ffffff'], x0=90)
    d = np.hypot(XC - 34, YC - 118)
    for i, f in enumerate(('#ef2929', '#ff9a1a', '#ffe61a', '#20ac37', '#0a65ed', '#7a21e6')): s.leg(f, np.where((d < 90 - i * 5) & (d >= 85 - i * 5) & (YC < 132), 1, 0)); s.leg('#ffffff', np.where((d < 90 - i * 5) & (d >= 89 - i * 5) & (YC < 132), .5, 0))
    s.huegel(114, 7, ['#29663f', '#3b9159', '#5b9438', '#b3f9b8'], kante='#b3f9b8'); s.huegel(132, 4, ['#0f2412', '#18300a', '#2f4e1d', '#5b9438', '#89f12d'], kante='#89f12d'); s.gras(134, ['#5b9438', '#89f12d'], n=110)
    s.glanz(94, 140, 42, '#ffe469', .8); s.fig('p:4/a03_pot', 91, 160, 5, glut='#ffe469', gr=3)
    a = spr('p:4/a03_willy_layer')[13:, 28:46]; l = teile(a[..., 3] > 0); g = max(range(1, l.max() + 1), key=lambda i: (l == i).sum()); a = a.copy(); a[l != g] = 0
    s.fig(a, 38, 164, 6); s.glitzer([(80, 102, 3), (100, 96, 2), (106, 118, 2), (72, 122, 1)]); r = s.r
    for i in range(16): x, y = r.randrange(10, 116), r.randrange(146, 166); s.zelle(x, y, r.choice(('#ffffff', '#ffe469', '#fc69c6')))
    s.vignette(.25, '#0f2412'); return s


@sleeve('exploding-skull', 'eisen', 'niete', 'topas', 'flamme')
def _():
    s = Szene(57, licht=(0, 0.01), rim='#ffe469')
    d = np.hypot(XC - 62, YC - 92); a = np.arctan2(YC - 92, XC - 62); z = np.sin(a * 11) * .5 + np.sin(a * 5 + 1) * .5 + (rausch(5, 8, 8) - .5) * 1.4
    s.ramp(['#fff8e8', '#ffe469', '#ffc61c', '#ff7d00', '#cc2b00', '#7a1900', '#270d0c', '#08060c'], d / 112 + z * .1)
    for i in range(26): t = s.r.uniform(0, 6.28); q = s.r.uniform(46, 80); s.linie(62 + math.cos(t) * q, 92 + math.sin(t) * q, 62 + math.cos(t) * (q + s.r.uniform(6, 16)), 92 + math.sin(t) * (q + 12), '#fff196')
    r = s.r
    for i in range(34): t = r.uniform(0, 6.28); q = r.uniform(50, 88); x, y = 62 + math.cos(t) * q * .8, 92 + math.sin(t) * q; b = r.choice((1, 1.8, 2.6)); s.leg('#141414', (np.abs(XC - x) + np.abs(YC - y) < b) * 1.); s.zelle(x, y - b + 1, '#59606e')
    s.fig('p:3/f57_ges', 62, 132, 3, schatten=0, kontur='#270d0c'); s.funken(70); s.vignette(.5, '#1f0f04'); return s


@sleeve('feathered-serpent', 'jade', 'maeander', 'topas', 'auge')
def _():
    s = Szene(31, licht=(0, -1), rim='#fff196')
    s.himmel(['#2e0a51', '#780014', '#cc2b00', '#ff8b1a', '#ffd966', '#fff8e8'], 130); s.scheibe(62, 58, 44, ['#ff9a1a', '#ffc61c', '#ffe469', '#fffbd2'], '#ffd966'); s.strahlen(62, 58, 22, '#ffe469', .4, 110, .4, r0=44)
    s.fig('p:4/g31_temple', 62, 160, 2, schatten=0, ton=('#780014', .28)); s.wald(150, 14, '#0f2412', art='laub'); s.huegel(152, 3, ['#0a1a04', '#0f2412', '#1a4128', '#29663f'], kante='#3b9159')
    s.fig('p:4/g31_jungle', 36, 176, 2, schatten=0, ton=('#0f2412', .3)); s.fig('p:4/g31_jungle', 100, 180, 2, schatten=0, ton=('#0f2412', .3))
    s.fig('p:4/g31_serpent!', 62, 96, 2, schatten=0, kontur='#0f2412'); s.vignette(.35, '#1f0f04'); return s


@sleeve('field-study', 'knochen', 'knochen', 'smaragd', 'auge')
def _():
    # Der Forscher notiert – und merkt noch nicht, was er da erforscht
    s = Szene(5, licht=(1, -1), rim='#ffd966')
    s.himmel(['#58238c', '#a60f39', '#e94e53', '#ff9b3a', '#ffe469'], 112); s.scheibe(96, 74, 16, ['#ff9a1a', '#ffe469', '#fffbd2'], '#ffe469'); s.berge(112, 26, ['#5a023a', '#710122', '#a60f39'], welle=24)
    s.wald(118, 26, '#1a1a2e', art='laub'); s.wald(126, 16, '#0f2412', art='laub'); s.huegel(122, 3, ['#0f2412', '#18300a', '#2f4e1d', '#5b9438'], kante='#89f12d'); s.schleier(118, 12, '#ff9b3a', .45)
    s.fig('p:2/r2_07_kingtrex', 49, 128, 3, ton=('#5a023a', .22), schatten=.5)
    s.gras(140, ['#2f4e1d', '#5b9438'], n=90); s.fig('h:kit-the', 40, 168, 6, kontur='#0f2412'); s.vignette(.4, '#0a1a04'); return s


@sleeve('fire-and-storm', 'gold', 'glatt', 'diamant', 'kristall')
def _():
    s = Szene(11, licht=(0, -1), rim='#ffffff'); l = XC < 62.5 + np.sin(YC / 7) * 3
    n = rausch(4, 10, 22); s.ramp(['#270d0c', '#7a1900', '#cc2b00', '#ff7d00', '#ffc61c'], YC / 200 + (n - .5) * .9 + .1, l); s.ramp(['#08060c', '#14285a', '#02398c', '#1788bd', '#7fdfff'], .62 - YC / 300 + (rausch(7, 26, 10) - .5) * .9, ~l)
    s.flammen(20, 176, 26, 120); s.flammen(44, 176, 20, 90)
    for x in (84, 108): s.blitz(x, 0, x + 6, 140, ('#ffffff', '#7fdfff', '#0a65ed'), 2, 3)
    r = s.r
    for i in range(70): x, y = r.randrange(66, W), r.randrange(H); s.linie(x, y, x - 2, y + 6, '#b6eff7', .7)
    s.leg('#ffffff', np.where(np.abs(XC - 62.5 - np.sin(YC / 7) * 3) < 1.2, 1, 0)); s.glanz(62, 86, 48, '#fff8e8', .85)
    s.leg('#12101f', (np.hypot((XC - 62) / 40, (YC - 158) / 9) < 1) * 1.); s.ramp(['#12101f', '#282834', '#59606e', '#929292'], .9 - (YC - 146) / 24 + (rausch(6, 7, 5) - .5) * .7, (np.hypot((XC - 62) / 38, (YC - 156) / 8) < 1) | ((np.abs(XC - 62) < 36 - (YC - 156)) & (YC > 156)))
    s.fig('h:tempeluna!', 62, 152, 7, rim=None); s.vignette(.45); return s


@sleeve('first-snowfall', 'eis', 'perlen', 'diamant', 'kristall')
def _():
    s = Szene(9, licht=(1, -1), rim='#ffffff')
    s.himmel(['#12101f', '#14285a', '#223962', '#4e77ca', '#89abdc'], 104); s.sterne(60, 70); s.scheibe(92, 38, 13, ['#b4cff8', '#e5edfa', '#ffffff'], '#89abdc', 4)
    s.wald(98, 30, '#14285a', kante='#4e77ca'); s.huegel(98, 2, ['#4e77ca', '#89abdc', '#e5edfa'], kante='#ffffff')
    m = np.hypot((XC - 66) / 58, (YC - 114) / 12) < 1; s.ramp(['#7fdfff', '#66b6ff', '#4e77ca'], (YC - 102) / 24, m); s.leg('#e5f5fa', np.where(m & ((XC + YC * 3) % 37 < 3), .7, 0))
    s.fig('p:4/b09_tree2', 22, 104, 4, schatten=0); s.fig('p:4/b09_tree1', 108, 102, 3, schatten=0); s.fig('p:4/b09_skater', 96, 118, 4, schatten=.4)
    s.huegel(130, 5, ['#4e77ca', '#89abdc', '#b4cff8', '#e5edfa', '#ffffff'], kante='#ffffff', tiefe=60); s.fig('p:4/b09_snowman', 46, 162, 7); s.schnee(130); s.vignette(.3, '#14285a'); return s


@sleeve('fluffy-bulwark', 'rosa', 'seil', 'rubin', 'herz')
def _():
    # Weicher geht eine Festung nicht
    s = Szene(46, licht=(0, -1), rim='#ffffff')
    a = np.arctan2(YC + 14, XC - 62.5); st = (np.floor(a / (2 * math.pi) * 40) % 2) == 0; n = np.clip(YC / 130, 0, 1)
    s.ramp(['#5a023a', '#a60f39', '#ee6474', '#ff8566'], .95 - n * .7, st); s.ramp(['#a86a84', '#f8b4df', '#fae5eb', '#ffffff'], 1 - n * .7, ~st); s.glanz(62, 70, 62, '#fff8e8', .6)
    s.huegel(134, 2, ['#5a3c14', '#8b5b04', '#d1a148', '#e0c085'], kante='#ffe469'); s.fig('p:6/o46_bubbles', 62, 160, 2, rim=None)
    s.fig('p:6/o46_clown', 24, 170, 2); s.fig('p:6/o46_director', 101, 169, 3, flip=True); r = s.r
    for i in range(46): x, y = r.randrange(8, 118), r.randrange(8, 140); f = r.choice(('#fc69c6', '#ffe469', '#66d9ff', '#89f12d', '#ffffff')); s.zelle(x, y, f); s.zelle(x + i % 2, y + 1, f)
    s.vignette(.3, '#5a023a'); return s


@sleeve('fox-pond', 'perle', 'welle', 'rubin', 'blume')
def _():
    # Neun Schwänze, zwei Gesichter: der Teich zeigt den Fuchs in kaltem Feuer
    s = Szene(6, licht=(0, -1), rim='#fae5eb')
    s.himmel(['#170b28', '#2e0a51', '#58238c', '#b278ed', '#f8b4df'], 112); s.sterne(50, 50); s.scheibe(62, 50, 28, ['#f8b4df', '#fae5eb', '#ffffff'], '#d6b3f9', 5)
    for x, y, q in ((6, 58, 24), (24, 46, 14), (118, 56, 24), (102, 44, 13)): s.wolken(y, 18, ['#5a023a', '#c80480', '#f174ab', '#f8b4df'], x0=x - q, x1=x + q, r=(5, 9), dichte=3)
    s.berge(104, 16, ['#2e0a51', '#401a66', '#58238c'], welle=26); s.huegel(102, 2, ['#170b28', '#1a4128', '#29663f'], kante='#75f091')
    s.fig('p:3/a06_kitsune', 62, 110, 5, schatten=0, glut='#ff7d00', gr=4); s.wasser(110, ['#58238c', '#2e0a51', '#170b28'], .1, glitz='#f8b4df')
    s.spiegeln('p:3/a06_kitsune', 62, 110, 5, '#08d3ef', .55); s.blaetter(50, ('#c80480', '#f174ab', '#f8b4df', '#fae5eb')); s.vignette(.4); return s


@sleeve('frost-nest', 'eis', 'schuppe', 'saphir', 'tropfen')
def _():
    s = Szene(44, licht=(0, -1), rim='#fff8e8')
    s.himmel(['#14285a', '#4e77ca', '#f8b4df', '#ffd966', '#fff8e8'], 124); s.scheibe(62, 86, 50, ['#ffd966', '#fff196', '#fffbd2', '#ffffff'], '#fff8e8'); s.strahlen(62, 86, 20, '#ffffff', .5, 120, .4, r0=50)
    s.wolken(122, 14, ['#89abdc', '#f8b4df', '#fae5eb', '#ffffff'], dichte=1.6); s.berge(140, 30, ['#4e77ca', '#89abdc', '#b4cff8'], welle=20, zacken=8)
    s.huegel(144, 4, ['#4e77ca', '#89abdc', '#b4cff8', '#e5edfa', '#ffffff'], kante='#ffffff', tiefe=40)
    s.fig('p:4/i44_rock', 24, 156, 5, ton=('#4e77ca', .3)); s.fig('p:4/i44_rock', 102, 157, 5, flip=True, ton=('#4e77ca', .3)); s.fig('p:4/i44_egg', 62, 154, 5, glut='#66d9ff', gr=4)
    m = YC > 148 + 5 * np.cos((XC - 62) / 9) + (linie(4, 6) - .5)[None] * 3; s.ramp(['#4e77ca', '#89abdc', '#b4cff8', '#e5edfa', '#ffffff'], 1 - (YC - 146) / 30, m)
    s.glitzer([(48, 88, 3), (78, 110, 2), (34, 130, 2), (92, 128, 2)]); s.schnee(50); s.vignette(.3, '#14285a'); return s


@sleeve('frozen-throne', 'eis', 'stern', 'saphir', 'kristall')
def _():
    s = Szene(47, licht=(0, -1), rim='#ffffff')
    s.himmel(['#08060c', '#12101f', '#14285a', '#02398c', '#1788bd'], 130); s.sterne(90, 100); s.polar(['#20ac37', '#66ff71', '#08d3ef'], 66, 56)
    s.berge(126, 34, ['#14285a', '#2f539d', '#4e77ca'], welle=18, zacken=10, schnee='#e5f5fa'); s.glanz(62, 100, 58, '#66d9ff', .6)
    for i, (yy, b) in enumerate(((140, 30), (149, 40), (158, 50))): m = (np.abs(XC - 62) < b) & (YC > yy) & (YC < yy + 10); s.ramp(['#02398c', '#1788bd', '#66b6ff', '#b6eff7'], 1 - (YC - yy) / 9, m); s.leg('#ffffff', ((np.abs(XC - 62) < b) & (np.abs(YC - yy - .5) < .6)) * 1.)
    m = YC > 167; s.ramp(['#4e77ca', '#89abdc', '#e5edfa'], 1 - (YC - 167) / 9, m)
    s.fig('p:3/h47_iceking', 62, 142, 5, glut='#1ca9fd', gr=4, schatten=0); s.schnee(80); s.vignette(.45); return s


@sleeve('fun-fun-circus', 'rot', 'seil', 'topas', 'stern')
def _():
    # Der Direktor grinst. Das sollte er nicht.
    s = Szene(28, licht=(0, -1), rim='#fff196')
    a = np.arctan2(YC + 20, XC - 62.5); st = (np.floor(a / (2 * math.pi) * 44) % 2) == 0; n = np.clip(YC / 120, 0, 1)
    s.ramp(['#1f0f04', '#5b0102', '#a60f39', '#ef2929'], .95 - n, st); s.ramp(['#1f0f04', '#5a3c14', '#d1a148', '#fff8e8'], .95 - n, ~st)
    s.kegel(12, -6, 62, 150, 5, 34, '#fff196', .55); s.kegel(113, -6, 62, 150, 5, 34, '#fff196', .55)
    s.huegel(128, 1, ['#3a2412', '#72541d', '#ca874e', '#e0c085'], kante='#1f0f04'); s.leg('#fff8e8', np.where(np.hypot((XC - 62) / 46, (YC - 152) / 14) < 1, .5, 0))
    for y, h in ((126, 8),): m = (YC >= y) & (YC < y + h); q = (np.floor((XC + 4) / 9) % 2) == 0; s.leg('#ef2929', (m & q) * 1.); s.leg('#fff8e8', (m & ~q) * 1.); s.leg('#5b0102', np.where(m & (YC > y + h - 2), .6, 0)); s.linie(0, y, 125, y, '#ffe469')
    s.fig('p:3/e28_clown', 25, 144, 3); s.fig('c:fun-fun', 101, 144, 3); s.fig('p:3/e28_director', 62, 162, 7); r = s.r
    for i in range(50): x, y = r.randrange(8, 118), r.randrange(8, 120); f = r.choice(('#fc69c6', '#ffe469', '#66d9ff', '#89f12d')); s.zelle(x, y, f); s.zelle(x + 1, y + i % 2, f)
    s.vignette(.6); return s


@sleeve('garden-of-gold', 'gold', 'ranke', 'topas', 'blatt')
def _():
    s = Szene(32, licht=(0, -1), rim='#ffe469')
    s.himmel(['#08060c', '#12101f', '#1a0a3a', '#223962', '#405f8c'], 120); s.sterne(100, 110); s.glanz(62, 62, 60, '#c68206', .8); s.glanz(62, 56, 40, '#ffe469', .8)
    s.wald(114, 22, '#0f2412', art='laub'); s.huegel(106, 5, ['#0f2412', '#18300a', '#2f4e1d', '#5b9438', '#d1a148'], kante='#ffe469', tiefe=40)
    s.fig('x:SteamDwarfs8', 62, 110, 3, schatten=.6, glut='#ffc61c', gr=4); s.huegel(136, 3, ['#0a1a04', '#0f2412', '#18300a', '#2f4e1d'], kante='#5b9438'); s.gras(138, ['#2f4e1d', '#5b9438'], n=100)
    s.fig('p:4/g32_heragas', 34, 168, 5, kontur='#0a1a04'); s.glitzer([(30, 40, 3), (94, 46, 2), (44, 22, 2), (86, 84, 2), (28, 78, 1), (74, 30, 1)]); s.vignette(.5); return s


@sleeve('gigantisaur-comic', 'holz', 'maser', 'lava', 'zahn')
def _():
    s = Szene(7, licht=(-1, -1), rim='#ffffff'); s.leg('#fff8e8', np.ones((H, W)))
    def feld(x0, y0, x1, y1, art, k, cx, fy, g, flip=False):
        m = (XC > x0) & (XC < x1) & (YC > y0) & (YC < y1); t = np.clip((YC - y0) / (y1 - y0), 0, 1)
        if art == 'tag': s.ramp(['#1ca9fd', '#7fdfff', '#e5f5fa'], t, m); s.ramp(['#1a4128', '#29663f', '#5b9438', '#89f12d'], 1 - (t - .7) * 3, m & (t > .72 + (linie(5, 9) - .5)[None] * .2))
        elif art == 'lava': s.ramp(['#520a0c', '#cc2b00', '#ff9a1a', '#ffe469'], t, m); s.ramp(['#1f0f04', '#3a2412', '#5a3c14'], 1 - (t - .75) * 3, m & (t > .78 + (linie(7, 9) - .5)[None] * .2))
        elif art == 'wald': s.ramp(['#0f2412', '#1a4128', '#29663f', '#b3f9b8'], .2 + t * .5 + (rausch(6, 5, 18) - .5) * .8, m); s.ramp(['#0a1a04', '#18300a', '#2f4e1d'], 1 - (t - .75) * 3, m & (t > .8))
        else:
            a = np.arctan2(YC - (y0 + y1) / 2, XC - (x0 + x1) / 2); z = (np.floor(a / (2 * math.pi) * 32) % 2) == 0; s.leg('#ffe469', (m & z) * 1.); s.leg('#ff9a1a', (m & ~z) * 1.); s.leg('#fffbd2', np.where(m, .9 - np.hypot(XC - (x0 + x1) / 2, YC - (y0 + y1) / 2) / 40, 0))
        s.fig(k, cx, fy, g, flip, maske=m, schatten=0)
        for a, b, c, d in ((x0, y0, x1, y0), (x0, y1, x1, y1), (x0, y0, x0, y1), (x1, y0, x1, y1)): s.linie(a, b, c, d, '#1f0f04', 1, 2)
    feld(9, 9, 64, 51, 'wald', 'p:2/r2_07_raptoren', 38, 58, 2); feld(68, 9, 114, 51, 'tag', 'p:2/r2_07_tricera', 90, 48, 2, True)
    feld(9, 55, 114, 123, 'strahl', 'p:2/r2_07_kingtrex', 58, 126, 2); feld(9, 127, 114, 164, 'lava', 'p:2/r2_07_spinor', 62, 163, 2)
    s.text('ROAR!', 80, 104, '#ff1a1a', '#1f0f04', 2); s.text('CRUNCH', 88, 40, '#ffe469', '#1f0f04', 1); return s


@sleeve('glacier-vault', 'eis', 'ziegel', 'saphir', 'herz')
def _():
    s = Szene(2, licht=(0, -1), rim='#ffffff')
    s.wand('fels', ['#08060c', '#14285a', '#02398c', '#1788bd', '#66b6ff']); s.glanz(62, 44, 72, '#66d9ff', .75); s.strahlen(62, 40, 16, '#b6eff7', .5, 90, .35)
    for x, h, b in ((18, 40, 6), (32, 26, 4), (96, 30, 5), (108, 44, 6), (84, 16, 3)): m = np.abs(XC - x) < b * (1 - YC / h); s.ramp(['#4e77ca', '#89abdc', '#e5f5fa', '#ffffff'], .9 - (XC - x + b) / b / 2.4, m)
    s.fig('p:5/h02_heart', 62, 60, 6, schatten=0, glut='#e5f5fa', gr=5); s.glitzer_um(62, 48, 20, 28, 6)
    s.wand('quader', ['#14285a', '#02398c', '#1788bd', '#66b6ff', '#b6eff7'], 142, 175, gr=(18, 8)); s.leg('#e5f5fa', np.where(np.hypot((XC - 62) / 54, (YC - 152) / 9) < 1, .45, 0))
    s.fig('p:5/h02_broghan', 62, 158, 5, ton=('#14285a', .08)); s.schnee(40); s.vignette(.5); return s


@sleeve('glade-of-the-vanguard', 'moos', 'ranke', 'smaragd', 'blatt')
def _():
    s = Szene(17, licht=(0, -1), rim='#fffbd2')
    s.himmel(['#fff8e8', '#b3f9b8', '#75f091', '#3b9159', '#1a4128'], 150); s.wald(126, 90, '#3b9159', art='laub', dichte=.7); s.schleier(110, 40, '#b3f9b8', .5); s.wald(134, 74, '#1a4128', art='laub', dichte=.5)
    s.leg('#fff8e8', np.where(np.abs(XC - 62) < 34, .4, 0) * (1 - YC / 170)); s.strahlen(62, -20, 22, '#fffbd2', .55, 190, .4)
    for x in (5, 119): s.ramp(['#1f0f04', '#3a2412', '#5a3c14', '#72541d'], .55 + (rausch(4 + x, 2, 26) - .5) * 1.2, np.abs(XC - x) < 9 + (YC - 130) ** 2 / 900 * (YC > 120))
    s.wolken(16, 20, ['#0a1a04', '#0f2412', '#1a4128', '#29663f'], dichte=2, r=(6, 11)); s.huegel(134, 4, ['#0f2412', '#18300a', '#2f4e1d', '#5b9438', '#89f12d'], kante='#89f12d'); s.gras(136, ['#5b9438', '#89f12d'], n=130)
    s.glanz(62, 100, 50, '#fffbd2', .4); s.fig('h:maya-the!', 62, 154, 7, glut='#75f091', gr=3); r = s.r
    for i in range(30): x, y = r.randrange(12, 114), r.randrange(30, 150); s.zelle(x, y, '#fffbd2'); s.zelle(x + 1, y, '#89f12d')
    s.vignette(.45, '#0a1a04'); return s


@sleeve('guardian-zodiac', 'gold', 'maeander', 'rubin', 'rad')
def _():
    s = Szene(1, licht=(0, -1), rim='#ffe469')
    d = np.hypot(XC - 62, YC - 87); s.ramp(['#a60f39', '#780014', '#520a0c', '#2a0404'], d / 110); s.strahlen(62, 87, 24, '#ee6428', .35, 120, .5, r0=30)
    e = np.hypot((XC - 62) / 41, (YC - 87) / 60)
    for a, b, f in ((.97, 1.05, '#c68206'), (1.0, 1.02, '#ffe469')): s.leg(f, ((e > a) & (e < b)) * 1.)
    r1 = 21; m = d < r1; dk = ((XC < 62) & (np.hypot(XC - 62, YC - 87 + r1 / 2) > r1 / 2)) | (np.hypot(XC - 62, YC - 87 - r1 / 2) < r1 / 2); s.glanz(62, 87, 40, '#ffc61c', .9)
    s.leg('#c68206', (d < r1 + 3) * 1.); s.leg('#ffe469', (d < r1 + 1.8) * 1.); s.leg('#12101f', (m & dk) * 1.); s.leg('#fff8e8', (m & ~dk) * 1.); s.leg('#fff8e8', (np.hypot(XC - 62, YC - 87 - r1 / 2) < 3) * 1.); s.leg('#12101f', (np.hypot(XC - 62, YC - 87 + r1 / 2) < 3) * 1.)
    N = ['shu', 'niu', 'hu', 'tu', 'long', 'she', 'ma', 'yang', 'hou', 'ji', 'gou', 'zhu']
    P = [(78, 38), (103, 66), (103, 93), (103, 121), (103, 151), (78, 165), (45, 165), (21, 149), (21, 120), (21, 92), (21, 64), (42, 36)]
    for n, (x, y) in sorted(zip(N, P), key=lambda q: q[1][1]): s.schatten(x, y, 9, 2.4, .6); s.fig('p:2/r2_01_' + n, x, y, 2, schatten=0, kontur='#2a0404')
    s.vignette(.4); return s


@sleeve('hall-of-arms', 'eisen', 'glatt', 'saphir', 'stern')
def _():
    s = Szene(21, licht=(0, -1), rim='#fff196')
    s.wand('quader', ['#12101f', '#282834', '#3e3e51', '#59606e', '#7e7d9b']); s.glanz(62, 74, 66, '#ffd966', .5)
    m = (np.abs(XC - 62) < 25) & (YC > 46) & (YC < 130) | (np.hypot(XC - 62, YC - 46) < 25); s.leg('#12101f', ((np.abs(XC - 62) < 28) & (YC > 46) & (YC < 130) | (np.hypot(XC - 62, YC - 46) < 28)) * 1.); s.ramp(['#fff8e8', '#ffd966', '#ff9b3a', '#cc2b00'], (YC - 20) / 110, m)
    for x in (62,): s.leg('#12101f', ((np.abs(XC - x) < 1) & m) * 1.)
    for y in (46, 76, 106): s.leg('#12101f', ((np.abs(YC - y) < 1) & m) * 1.)
    for x, q in ((16, ('p:3/d26_halbA', 'p:3/d26_swordA')), (108, ('p:3/d26_halb2', 'p:3/d26_sword2'))):
        for i, k in enumerate(q): s.fig(k, x + (i - .5) * 15, 74, 3, schatten=0, dreh=1, kontur='#12101f')
    s.fliesen(130, ['#12101f', '#282834', '#3e3e51', '#59606e'], schach=True) ; s.strahlen(62, 40, 14, '#ffe469', .35, 140, .4); s.leg('#ffd966', np.where(np.hypot((XC - 62) / 40, (YC - 152) / 12) < 1, .4, 0))
    s.fig('p:6/o21_toras', 62, 158, 5, schatten=.6); s.vignette(.5); return s
