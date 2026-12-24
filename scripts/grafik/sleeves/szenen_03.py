# -*- coding: utf-8 -*-
from lib import *
from register import sleeve


@sleeve('caldera-dance', 'glut', 'flamme', 'lava', 'flamme')
def _():
    s = Szene(9, licht=(0, 1), rim='#ffe469', ton=('#7a1900', .06))
    s.himmel(['#08060c', '#270d0c', '#520a0c', '#7a1900', '#cc2b00'], 130); s.funken(50, y=(8, 120)); s.glanz(62, 120, 80, '#ff7d00', .7)
    for sg in (-1, 1): s.ramp(['#08060c', '#1f0f04', '#270d0c', '#520a0c', '#b62600'], .3 + (rausch(9 + sg, 9, 12) - .5) * 1.1 + np.clip((YC - 60) / 160, 0, .4), (XC - 62.5) * sg > 30 + 20 * np.sin(YC / 26 + sg) * (1 - YC / 200) + (linie(5, 9)[0] * 3) + (150 - YC) * .06)
    n = rausch(6, 16, 5, 3); s.ramp(['#8f0000', '#cc2b00', '#ff7d00', '#ffc61c', '#fff196'], .15 + n * .95 + np.sin(YC * .9 + n * 9) * .12, YC > 128 + 1.5 * np.sin(XC / 6))
    s.flammen(20, 146, 22, 104); s.flammen(105, 146, 22, 104)
    d = np.hypot((XC - 62) / 38, (YC - 152) / 11); s.ramp(['#08060c', '#141414', '#270d0c', '#5b0102'], .75 - (YC - 142) / 26 + (rausch(3, 5, 4) - .5) * .5, (d < 1) | ((np.abs(XC - 62) < 38 - (YC - 152) * .35) & (YC > 152) & (YC < 170))); s.ring(62, 152, 38, '#ff7d00', 1, 11, .8)
    s.fig('h:luna-pele!', 62, 153, 7, glut='#ff7d00', rim=None, gr=6); s.funken(40, y=(60, 165)); s.vignette(.45, '#1f0f04'); return s


@sleeve('cinder-brood', 'gold', 'schuppe', 'lava', 'flamme')
def _():
    # Rubin und seine drei Drachen: Mutterstolz am Kraterrand
    s = Szene(48, licht=(0, 1), rim='#ffc61c', ton=('#5b0102', .08))
    s.himmel(['#170b28', '#4b1021', '#8f0000', '#cc2b00', '#ff7d00', '#ffc61c'], 128); s.wolken(28, 18, ['#270d0c', '#4b1021', '#710122', '#a60f39'], dichte=1.3); s.glanz(62, 112, 66, '#ffe469', .7)
    s.berge(136, 62, ['#270d0c', '#520a0c', '#7a1900'], welle=22, seed=12, zacken=8)
    s.fig('c:black-thorn!', 62, 74, 4, schatten=0, ton=('#710122', .15)); s.fig('c:red-dragoneer!', 27, 108, 3, schatten=0); s.fig('c:green-dragoneer!', 98, 108, 3, schatten=0, flip=True)
    n = rausch(6, 16, 5, 3); s.ramp(['#8f0000', '#cc2b00', '#ff7d00', '#ffc61c', '#fff196'], .2 + n * .9, YC > 138); s.ramp(['#08060c', '#270d0c', '#520a0c', '#7a1900'], .7 - (YC - 148) / 30 + (rausch(3, 6, 4) - .5) * .7, YC > 150 - 6 * np.cos((XC - 62) / 26) + (linie(4, 7) - .5)[None] * 4)
    s.fig('h:rubin-the-drag!', 62, 162, 4); s.funken(46); s.vignette(.4, '#270d0c'); return s


@sleeve('class-photo', 'holz', 'maser', 'topas', 'stern')
def _():
    # Alle lächeln in die Kamera. Niemand sieht, wer hinten steht.
    s = Szene(38, licht=(0, -1), rim='#fff196', ton=('#5a3c14', .06))
    s.wand('ziegel', ['#1f0f04', '#393123', '#5a3c14', '#72541d'], 0, 130, gr=(14, 7)); s.glanz(62, 80, 74, '#d1a148', .5)
    m = (np.abs(XC - 62) < 22) & (YC > 40) | (np.hypot(XC - 62, YC - 40) < 22); s.leg('#27180c', ((np.abs(XC - 62) < 25) & (YC > 40) | (np.hypot(XC - 62, YC - 40) < 25)) * 1.); s.leg('#08060c', m * 1.); s.glanz(62, 66, 30, '#1a4128', .8)
    s.fig('p:3/f38_hel', 62, 92, 5, schatten=0, ton=('#08060c', .35), rim='#3b9159', rst=.3)
    for i, (k, x) in enumerate((('p:3/f38_boy', 24), ('p:3/f38_blonde', 49), ('p:3/f38_wendy', 75), ('p:3/f38_brown', 101))): s.fig(k, x, 134, 4, schatten=0)
    s.schleier(140, 10, '#1f0f04', .6); t = spr('p:3/f38_tobi'); s.fig(t[17:], 38, 170, 5, schatten=0); s.fig('p:3/f38_celia', 64, 170, 5, schatten=0); s.fig('p:3/f38_albrecht', 90, 170, 5, schatten=0)
    s.strahlen(62, 200, 9, '#fff8e8', .12, 220, .4); s.vignette(.6, '#1f0f04'); return s


@sleeve('close-encounter', 'jade', 'zahnrad', 'smaragd', 'auge')
def _():
    s = Szene(30, licht=(0, -1), rim='#b3f9b8', ton=('#1a4128', .1))
    s.himmel(['#08060c', '#12101f', '#14285a', '#2d4362', '#405f8c'], 145); s.sterne(100, 120)
    s.berge(140, 26, ['#0f2412', '#1a4128', '#29663f'], welle=34); s.wald(143, 24, '#0a1a04'); s.huegel(142, 3, ['#0a1a04', '#0f2412', '#18300a', '#2f4e1d'], kante='#3b9159')
    s.kegel(62, 46, 62, 164, 12, 40, '#3ddc57', .8, p=.35); s.kegel(62, 46, 62, 164, 7, 26, '#b3f9b8', .6, p=.35)
    s.leg('#75f091', np.where(np.hypot((XC - 62) / 42, (YC - 156) / 9) < 1, .6, 0)); s.gras(144, ['#29663f', '#3b9159'], n=60)
    s.glanz(62, 34, 56, '#20ac37', .6); s.fig('p:3/e30_mothership', 62, 56, 3, schatten=0, kontur='#0f2412', licht=(0, 1))
    s.fig('p:3/e30_gnome', 62, 128, 5, schatten=0, glut='#b3f9b8', gr=3); s.schatten(62, 157, 14, 3, .7)
    r = s.r
    for i in range(26): x, y = 62 + r.uniform(-30, 30), r.uniform(62, 158); s.zelle(x, y, '#e5fae7'); s.zelle(x, y + 1, '#66ff71')
    s.wolken(66, 4, ['#1a1a2e', '#223962', '#405f8c'], x1=26, r=(3, 7)); s.wolken(78, 4, ['#1a1a2e', '#223962', '#405f8c'], x0=100, r=(3, 7)); s.vignette(.5); return s


@sleeve('coolness-race', 'silber', 'zahnrad', 'saphir', 'stern')
def _():
    # Kopf an Kopf: der eine mit Feuer, die andere mit Regenbogen
    s = Szene(1, licht=(1, -1), rim='#ffe469')
    s.himmel(['#14285a', '#0351c9', '#1ca9fd', '#7fdfff', '#fff8e8', '#ffd966'], 150); s.scheibe(96, 118, 20, ['#ffc61c', '#ffe469', '#fffbd2'], '#fff8e8')
    s.wolken(150, 26, ['#66b6ff', '#b4cff8', '#e5f5fa', '#ffffff'], dichte=1.9, r=(7, 14)); r = s.r
    for i in range(34): x, y, l = r.randrange(-10, W), r.randrange(12, 140), r.randint(8, 26); s.linie(x, y, x + l, y, '#ffffff' if i % 3 else '#b6eff7', .6)
    s.fig('p:5/h01_wow', 58, 54, 3, schatten=0, flip=True, kontur='#14285a')
    s.leg('#ff9b3a', 0); s.fig('q:rivalin', 40, 90, 4, schatten=0, kontur='#14285a')
    for d in range(0, 50, 2): s.leg('#fff196', np.where((np.abs(YC - 119) < 5 - d * .06) & (np.abs(XC - 34 + d) < 1), .8 - d / 60, 0))
    s.fig('q:monia-jetpack', 64, 138, 7, schatten=0, kontur='#14285a')
    s.wolken(170, 12, ['#89abdc', '#b4cff8', '#e5f5fa', '#ffffff'], dichte=1.4, r=(7, 13)); s.vignette(.3, '#14285a'); return s


@sleeve('count-of-the-deep', 'rot', 'stern', 'rubin', 'kreuz')
def _():
    s = Szene(13, licht=(0, -1), rim='#ff6666', ton=('#2a0404', .1))
    s.himmel(['#08060c', '#2a0404', '#520a0c', '#780014', '#a60f39'], 130); s.scheibe(62, 52, 34, ['#780000', '#be0e0e', '#ff6666', '#f9b3b3'], '#c80000', 9)
    s.fig('p:3/b08_ds375', 62, 118, 3, silh='#1a0a3a', schatten=0, rim='#710122')
    s.berge(136, 30, ['#08060c', '#170b28', '#2a0404'], welle=18, zacken=6)
    s.fig('c:deepsea-bats', 58, 82, 5, schatten=0, ton=('#2a0404', .3), rst=.3)
    s.schleier(130, 16, '#780014', .8); s.huegel(142, 2, ['#08060c', '#170b28', '#2a0404', '#520a0c'], kante='#8f0000')
    s.glanz(62, 132, 40, '#be0e0e', .5); s.fig('h:teppes-the-deep', 62, 164, 6, ton=None, hell=.1, kontur='#08060c')
    s.blasen(16, ('#780014', '#ff6666', '#f9b3b3')); s.vignette(.6); return s


@sleeve('cracked-keeper', 'lila', 'glatt', 'rubin', 'kristall')
def _():
    s = Szene(4, licht=(0, -1), rim='#fb1ea9', ton=('#170b28', .08))
    s.wand('fels', ['#08060c', '#170b28', '#1a1a2e', '#291f3d', '#3e3e51']); s.glanz(62, 84, 78, '#5a023a', .8); s.glanz(62, 76, 40, '#c80480', .75)
    for a, b in ((8, 8), (30, -4), (62, -4), (96, -4), (120, 10), (2, 70), (124, 74)): s.blitz(62, 78, a, b, ('#fae5eb', '#fb1ea9', '#c80480'), 2, 2, zack=7)
    s.huegel(142, 4, ['#08060c', '#12101f', '#1a1a2e', '#3e3e51'], kante='#7e7d9b')
    for a in (-1, 1): s.blitz(62, 154, 62 + a * 58, 168, ('#fae5eb', '#fb1ea9', '#c80480'), 1, 1, zack=3)
    s.fig('h:chaos-diamond!', 62, 158, 5, glut='#c80480', gr=4); s.vignette(.6); return s


@sleeve('crimson-campaign', 'rot', 'maeander', 'saphir', 'stern')
def _():
    # König Zi über dem roten Meer seiner eroberten Welt, Skulltop Castle am Horizont
    s = Szene(6, licht=(0, -1), rim='#ffd966', ton=('#5b0102', .05))
    s.himmel(['#2a0404', '#5b0102', '#a60f39', '#e94e53', '#ff8b1a', '#ffd966'], 122); s.scheibe(62, 66, 35, ['#ff8b1a', '#ffc61c', '#fff196', '#ffffff'], '#ffd966')
    s.wolken(34, 9, ['#5b0102', '#a60f39', '#e94e53', '#ff8566'], x1=50, r=(4, 9)); s.wolken(48, 7, ['#5b0102', '#a60f39', '#e94e53', '#ff8566'], x0=90, r=(4, 8))
    s.berge(124, 18, ['#5b0102', '#8f0000', '#b21a29'], welle=20); s.fig('p:6/o06_skullto', 25, 126, 2, schatten=0, ton=('#a60f39', .4)); s.huegel(124, 2, ['#2a0404', '#5b0102', '#8f0000', '#b21a29'], kante='#e94e53')
    r = s.r
    for reihe in range(4):
        y = 132 + reihe * 10; q = 1 + reihe * .5
        for i in range(24 - reihe * 4): x = (i + (reihe % 2) / 2) * W / (23 - reihe * 4); s.linie(x, y, x, y - 7 * q, '#2a0404', 1, max(1, int(q))); s.leg('#d2d2db', ((np.abs(XC - x - .5) * 1.6 + np.abs(YC - y + 7 * q)) < 1.4 * q) * 1.); s.leg('#2a0404', (np.hypot(XC - x - 1 - q, YC - y + 1) < 1.6 * q) * 1.)
    s.schleier(140, 22, '#5b0102', .5); s.schatten(62, 164, 26, 4, .6)
    s.fig('h:timeless-king!', 62, 140, 8, schatten=0, glut='#ffc61c', gr=5); s.vignette(.35, '#2a0404'); return s


@sleeve('crystal-eve', 'eis', 'schuppe', 'rose', 'kristall')
def _():
    s = Szene(12, licht=(0, -1), rim='#fff8e8', ton=('#223962', .06))
    s.himmel(['#12101f', '#14285a', '#223962', '#405f8c', '#89abdc'], 120); s.sterne(70, 80); s.polar(['#20ac37', '#08d3ef', '#fb1ea9'], 52, 40)
    s.wald(118, 34, '#14285a', kante='#89abdc'); s.wald(130, 24, '#223962', kante='#b4cff8'); s.huegel(130, 3, ['#4e77ca', '#89abdc', '#b4cff8', '#e5edfa', '#ffffff'], kante='#ffffff', tiefe=60); s.rippel(134, ('#89abdc', '#ffffff'), st=.5)
    s.glanz(62, 60, 46, '#91e6e6', .8); s.fig('p:6/o12_well!', 62, 84, 4, schatten=0, glut='#b6eff7', gr=4)
    s.glitzer_um(62, 60, 30, 46, 9, f2='#fc69c6'); s.kegel(62, 80, 62, 160, 24, 34, '#ffffff', .4)
    s.fig('h:mary-crestmas!', 62, 162, 6); s.schnee(80); s.vignette(.35, '#14285a'); return s


@sleeve('cybug-case', 'bronze', 'zahnrad', 'smaragd', 'rad')
def _():
    # Schaukasten: eine große Kostbarkeit, vier kleine, alle ordentlich genadelt
    s = Szene(43, licht=(-1, -1), rim='#ffffff')
    n = rausch(4, 2, 2, 2); s.ramp(['#0f2412', '#1a4128', '#29663f', '#3b9159'], .75 - np.hypot(XC - 40, YC - 50) / 190 + (n - .5) * .25)
    s.leg('#0a1a04', np.where((XC < 12) | (YC < 12) | (XC > 113) | (YC > 163), .5, 0))
    for k, x, y, g in (('c:cybug-bee', 62, 72, 3), ('c:cybug-scarab', 36, 118, 2), ('c:cybug-ladybug', 90, 116, 3), ('c:cybug-rhino', 36, 154, 2), ('c:cybug-locust', 90, 154, 2)):
        a = spr(k + '!'); s.fig(a, x + 2, y + 2, g, silh='#0a1a04', schatten=0, rim=None, al=.55); s.fig(k + '!', x, y, g, schatten=0)
        t = y + 5; b = 15 if g == 2 else 17; m = (np.abs(XC - x) < b) & (np.abs(YC - t) < 2.5); s.leg('#8b5b04', m * 1.); s.leg('#ffe469', np.where(m & (np.abs(YC - t) < 1.5) & (np.abs(XC - x) < b - 1), 1, 0)); s.linie(x - b + 4, t - .5, x + b - 5, t - .5, '#8b5b04', 1, 1, (1, 1, 1, 0, 1, 1, 0))
        q = y - spr(k + '!').shape[0] * g / 4; s.zelle(x, q, '#ffffff'); s.zelle(x + 1, q, '#ef2929'); s.zelle(x, q + 1, '#ef2929'); s.zelle(x + 1, q + 1, '#8f0000')
    for o, b in ((0, 9), (14, 3)): s.leg('#e5fae7', np.where((XC + YC * .7 > 74 + o) & (XC + YC * .7 < 74 + o + b), .28, 0))
    s.vignette(.5); return s


@sleeve('cycling-demons', 'glut', 'seil', 'rubin', 'stern')
def _():
    # Fünf Dämonen, ein Kreis: jede Spitze des Pentagramms brennt in ihrer Farbe
    s = Szene(9, licht=(0, 1), rim='#ff8b1a', ton=('#2a0404', .06))
    s.wand('quader', ['#08060c', '#1f0f04', '#270d0c', '#3a2412', '#4b1021'], gr=(18, 14)); s.glanz(62, 87, 74, '#8f0000', .75)
    P = [(62 + 43 * math.sin(i * 1.2566), 88 - 46 * math.cos(i * 1.2566)) for i in range(5)]
    for w, f in ((5, '#780000'), (2.6, '#ff491a'), (1.2, '#ffd966')): s.ring(62, 88, 43, f, w, 46); s.ring(62, 88, 38, f, w * .5, 41)
    for i in range(5):
        a, b = P[i], P[(i + 2) % 5]; s.linie(a[0] - 1, a[1], b[0] - 1, b[1], '#780000', 1, 3); s.linie(a[0], a[1], b[0], b[1], '#ff491a', 1, 1)
    s.glanz(62, 88, 22, '#ffc61c', .8)
    for k, (x, y), f in zip(('c:infernous', 'c:hydrogen', 'c:herbithorn', 'c:bouldor', 'c:horned-demon'), P, ('#ff7d00', '#08d3ef', '#66ff71', '#c7855b', '#a040ff')):
        s.glanz(x, y, 21, f, .9, 1.1); s.ring(x, y + 11, 12, f, 1.2, 4)
        q = spr(k + '!'); s.fig(k + '!', x, y + 13, 3 if q.shape[1] < 34 else 2, schatten=.6, rim=f)
    s.fig('p:2/r2_09_candle' , 62, 96, 3, schatten=0); s.funken(40); s.vignette(.6); return s


@sleeve('deepsea-awakening', 'meer', 'welle', 'rubin', 'auge')
def _():
    # Etwas Großes öffnet die Augen über dem versunkenen Schloss
    s = Szene(3, licht=(0, -1), rim='#3adfcb', ton=('#00213f', .1))
    s.himmel(['#1788bd', '#02398c', '#14285a', '#00213f', '#08060c'], 175); s.strahlen(62, -30, 26, '#66d9ff', .35, 150, .4)
    s.glanz(62, 60, 60, '#07aec5', .5); s.fig('h:siphem!', 62, 108, 6, schatten=0, ton=('#14285a', .62), rim='#1ca9fd', rst=.6, glut='#1788bd', gr=6)
    for sg in (-1, 1): s.glanz(62 + sg * 7, 43, 7, '#ff1a1a', 1, .7); s.leg('#fff196', (np.hypot(XC - 62 - sg * 7, YC - 43 + (XC - 62) * sg * .3 - 2) < 2) * 1.)
    s.berge(156, 22, ['#08060c', '#00213f', '#14285a'], welle=22); s.glanz(62, 140, 44, '#07aec5', .5, ry=26); s.fig('p:3/b08_ds375', 62, 162, 2, schatten=0, kontur='#00213f'); s.huegel(158, 2, ['#08060c', '#00213f', '#14285a'], kante='#1788bd')
    s.blasen(26); s.vignette(.5, '#00213f'); return s


@sleeve('detective-board', 'holz', 'maser', 'rubin', 'auge')
def _():
    # Alle Fäden führen zu einem Verdächtigen
    s = Szene(8, licht=(-1, -1), rim='#fff8e8')
    n = rausch(4, 2, 2, 2); s.ramp(['#5a3c14', '#886c44', '#b29466', '#ca874e'], .55 + (n - .5) * 1.1); s.glanz(62, 60, 80, '#e0c085', .4)
    def foto(x, y, b, h, k, g, bg, fuss=1.0):
        s.leg('#27180c', np.where((XC > x - b / 2 + 2) & (XC < x + b / 2 + 2) & (YC > y + 2) & (YC < y + h + 2), .55, 0)); s.leg('#fff8e8', ((np.abs(XC - x) < b / 2) & (YC > y) & (YC < y + h)) * 1.)
        m = (np.abs(XC - x) < b / 2 - 2) & (YC > y + 2) & (YC < y + h - 6); s.ramp(bg, (YC - y) / h, m); s.fig(k, x, y + h - 6 + fuss, g, schatten=0, maske=m)
        s.leg('#e2d8cb', np.where((np.abs(XC - x) < b / 2 - 5) & (np.abs(YC - y - h + 3) < .6), 1, 0))
    foto(33, 18, 36, 40, 'h:kaito-sid', 4, ['#2f4e1d', '#5b9438'], 14); foto(91, 24, 36, 40, 'c:criminal-monkee', 4, ['#14285a', '#405f8c'], 10); foto(29, 74, 34, 38, 'c:black-marketeer', 3, ['#3a2412', '#6e4421'], 6); foto(97, 78, 34, 38, 'c:dirty-smuggler', 3, ['#4b1021', '#a60f39'], 4)
    foto(62, 60, 48, 58, 'h:rakah-the-loan!', 6, ['#520a0c', '#c0141c'], 22)
    N = [(33, 18), (91, 24), (29, 74), (97, 78)]
    for x, y in N: s.linie(x, y + 1, 62, 62, '#5b0102', 1, 1); s.linie(x, y, 62, 61, '#ef2929', 1, 1)
    for x, y in N + [(62, 61)]: s.leg('#8f0000', (np.hypot(XC - x - .5, YC - y - .5) < 2.3) * 1.); s.leg('#ff1a1a', (np.hypot(XC - x, YC - y) < 1.5) * 1.); s.zelle(x - 1, y - 1, '#ffffff')
    s.fig('h:great-detective', 84, 172, 6, schatten=0, kontur='#27180c'); s.vignette(.55, '#1f0f04'); return s


@sleeve('divine-balance', 'gold', 'stern', 'saphir', 'mond')
def _():
    # Sonne gegen Mond, beide wiegen gleich viel
    s = Szene(10, licht=(0, -1), rim='#fffbd2')
    l = XC < 62.5; s.ramp(['#ff7d00', '#ffc61c', '#ffe469', '#fff8e8'], 1 - np.hypot(XC - 62, YC - 66) / 115, l); s.ramp(['#08060c', '#1a0a3a', '#14285a', '#2f539d'], 1 - np.hypot(XC - 62, YC - 66) / 115, ~l)
    a = np.arctan2(YC - 66, XC - 62); st = ((a / (2 * math.pi) * 24) % 1) < .5; s.leg('#fff196', np.where(st & l, .6, 0)); s.leg('#4e77ca', np.where(st & ~l, .35, 0)); r = s.r
    for i in range(70): s.zelle(r.randrange(63, W), r.randrange(H), r.choice(('#89abdc', '#ffffff')))
    for x, y in ((104, 30), (84, 148), (110, 138)): s.stern(x, y, '#ffffff', 2, '#89abdc')
    s.leg('#fff8e8', np.where(np.abs(XC - 62.5) < 1, 1, 0)); s.glanz(62, 66, 26, '#ffffff', .8)
    s.fig('p:2/eg_scale', 62, 142, 3, schatten=.5, kontur='#5a3c14')
    y0 = 142 - 39 * 1.5; s.scheibe(27.5, y0 + 34, 10, ['#ee6428', '#ff9a1a', '#ffd61a', '#fffbd2'], None)
    s.scheibe(97.5, y0 + 34, 10, ['#59606e', '#929292', '#d2d2db', '#ffffff'], '#89abdc', 5, .4)
    for (yy, cols) in ((146, ['#5a3c14', '#8b5b04', '#c68206', '#f9ac20']), (154, ['#3a2412', '#5a3c14', '#8b5b04', '#c68206'])): m = (np.abs(XC - 62) < 28 + (yy - 146) * 1.4) & (YC > yy - 4) & (YC < yy + 4 + (16 if yy > 150 else 0)); s.ramp(cols, 1 - (YC - yy + 4) / 10, m); s.leg('#ffe469', np.where(m & (YC < yy - 3), 1, 0))
    s.vignette(.3); return s


@sleeve('dolls-in-the-dark', 'lila', 'ranke', 'rubin', 'herz')
def _():
    s = Szene(6, licht=(0, -1), rim='#d6b3f9', ton=('#170b28', .08))
    s.wand('holz', ['#08060c', '#170b28', '#291f3d', '#401a66'], 0, 132, gr=9); s.kegel(62, -10, 62, 170, 16, 46, '#b278ed', .75, p=.3); s.wand('dielen', ['#08060c', '#170b28', '#2e0a51', '#47117e'], 132, 175, gr=10)
    s.leg('#b278ed', np.where(np.hypot((XC - 62) / 48, (YC - 154) / 12) < 1, .6, 0)); r = s.r
    for x, y in ((16, 60), (34, 40), (18, 104), (108, 58), (92, 38), (107, 102), (30, 82), (95, 80)):
        s.zelle(x, y, '#ff1a1a'); s.zelle(x + 4, y, '#ff1a1a'); s.zelle(x, y - 1, '#780000'); s.zelle(x + 4, y - 1, '#780000')
    s.fig('h:alice-the-puppeteer!', 62, 146, 5, schatten=0); s.schatten(62, 156, 24, 4, .7)
    for x in (24, 44, 80, 100): s.linie(x, 0, 62 + (x - 62) * .75, 98, '#d6b3f9', .35)
    s.vorhang(-4, 20, 178, ['#08060c', '#2e0a51', '#5a023a', '#780014', '#a60f39'], falten=4); s.vorhang(105, 129, 178, ['#08060c', '#2e0a51', '#5a023a', '#780014', '#a60f39'], falten=4); s.vignette(.5); return s


@sleeve('dragons-hoard', 'gold', 'schuppe', 'smaragd', 'raute')
def _():
    s = Szene(44, licht=(0, -1), rim='#fffbd2', ton=('#8b5b04', .05))
    s.wand('fels', ['#1f0f04', '#3a2412', '#5a3c14', '#72541d'], 0, 175); s.glanz(62, 84, 74, '#ff8b1a', .7); s.glanz(62, 80, 44, '#ffe469', .7); s.strahlen(62, 82, 18, '#ffd966', .35, 100, .4, r0=30)
    r = s.r; g = 126 - 12 * np.cos((np.arange(W) - 62) / 34) + (linie(6, 9) - .5) * 5; m = YC > g[None]; s.ramp(['#5a3c14', '#8b5b04', '#c68206', '#f9ac20'], 1 - (YC - g) / 70 + (rausch(5, 4, 3) - .5) * .7, m)
    for i in range(420):
        x = r.randrange(W); y = r.uniform(g[x], 174); f = r.choice((('#c68206', '#ffd61a', '#fffbd2'), ('#8b5b04', '#f9ac20', '#ffe469'))); 
        for d in range(3): s.zelle(x + d, y, f[1]); s.zelle(x + d, y + 1, f[0])
        s.zelle(x, y, f[2])
    s.fig('p:3/g44_egg', 62, 132, 5, schatten=0, glut='#ffc61c', gr=5); 
    for i in range(130): x = r.randint(34, 90); y = 122 + abs(x - 62) * .12 + r.uniform(0, 14); s.zelle(x, y, '#fffbd2'); s.zelle(x + 1, y, '#ffd61a'); s.zelle(x + 2, y, '#ffd61a'); s.zelle(x + 1, y + 1, '#c68206')
    s.fig('p:3/g44_chest', 27, 158, 4, licht=(1, -1)); s.fig('p:3/g44_mimic', 100, 162, 4, licht=(-1, -1)); s.glitzer([(20, 122, 2), (104, 118, 3), (62, 154, 2), (76, 142, 1), (44, 140, 1), (88, 164, 2)]); s.vignette(.5, '#1f0f04'); return s
