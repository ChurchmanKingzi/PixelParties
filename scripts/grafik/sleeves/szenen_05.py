# -*- coding: utf-8 -*-
from lib import *
from register import sleeve

SAKURA = ['#5a023a', '#c80480', '#f174ab', '#f8b4df']


@sleeve('harvest-dusk', 'holz', 'maser', 'topas', 'blatt')
def _():
    s = Szene(20, licht=(-1, -1), rim='#ffe469', ton=('#8b5b04', .05))
    s.himmel(['#58238c', '#a60f39', '#ee6428', '#ff9b3a', '#ffd966'], 112); s.scheibe(34, 80, 26, ['#ff9a1a', '#ffc61c', '#ffe469', '#fffbd2'], '#ffd966'); s.wolken(34, 8, ['#710122', '#e94e53', '#ff8566', '#ffd966'], x0=60)
    s.wald(108, 20, '#520a0c', art='laub'); n = rausch(4, 3, 1.6, 2); t = 1 - (YC - 106) / 80; s.ramp(['#3a2412', '#72541d', '#c68206', '#f9ac20', '#ffe469'], t * .8 + (n - .5) * .7, YC > 106 + (linie(3, 20) - .5)[None] * 4)
    for i in range(-9, 10): s.linie(62 + i * 5, 108, 62 + i * 22, 175, '#5a3c14', .6)
    s.fig('p:4/d20_animals!', 104, 116, 3, flip=True, schatten=.4); s.fig('p:4/d20_harpy', 58, 164, 6); r = s.r
    for i, (x, y) in enumerate(((84, 60), (95, 50), (104, 62), (90, 36), (108, 40))): s.linie(x + 2, y - 7, x + 2, y, '#3a2412', 1, 1); s.leg('#3a2412', (np.hypot((XC - x) / 1.6, YC - y) < 1.6) * 1.); s.linie(x + 2, y - 7, x + 5, y - 5, '#3a2412')
    s.vignette(.4, '#1f0f04'); return s


@sleeve('heart-bow', 'rosa', 'glatt', 'rose', 'herz')
def _():
    s = Szene(56, licht=(0, -1), rim='#fae5eb')
    s.himmel(['#170b28', '#2e0a51', '#5a023a', '#c80480', '#f174ab'], 150); s.sterne(50, 60); s.strahlen(62, 74, 20, '#fc69c6', .5, 110, .4); s.glanz(62, 74, 56, '#c80480', .6)
    for x in (18, 107): s.fig('p:4/i45_pillar', x, 152, 6, ton=('#5a023a', .35), schatten=0, licht=(1 if x < 62 else -1, 0))
    s.fliesen(142, ['#170b28', '#401a66', '#7e41ba', '#b278ed'], schach=True); s.leg('#f8b4df', np.where(np.hypot((XC - 62) / 44, (YC - 156) / 9) < 1, .5, 0))
    for y, b, h in ((124, 20, 5), (129, 15, 20), (149, 22, 7)): m = (np.abs(XC - 62) < b) & (YC > y) & (YC < y + h); s.ramp(['#401a66', '#7e41ba', '#d6b3f9', '#fae5eb'], .75 - np.abs(XC - 52) / 46 - (YC - y) / h * .3, m); s.linie(62 - b, y, 61 + b, y, '#ffffff')
    s.fig('x:Moe475', 62, 112, 7, schatten=0, glut='#fae5eb', gr=3, kontur='#5a023a'); r = s.r
    for x, y, q in ((26, 40, 2), (98, 46, 2), (40, 24, 1), (86, 22, 1), (20, 84, 1), (106, 88, 1), (62, 16, 2)):
        for i, z in enumerate(('01010', '11111', '11111', '01110', '00100')):
            for j, c in enumerate(z):
                if c == '1':
                    for a in range(q):
                        for b in range(q): s.zelle(x + j * q + a, y + i * q + b, '#fae5eb' if (i, j) == (1, 1) else '#fb1ea9')
    s.vignette(.45); return s


@sleeve('heart-of-the-hive', 'gold', 'schuppe', 'topas', 'blume')
def _():
    s = Szene(34, licht=(0, -1), rim='#ffe469'); b, h = 24, 21
    d = np.full((H, W), 99.); e = np.zeros((H, W)); q = np.zeros((H, W))
    for j in range(-1, 11):
        for i in range(-1, 8):
            x = 62.5 + (i - 3) * b + (12 if j % 2 else 0); y = 87 + (j - 4) * h * .86; u, v = np.abs(XC - x), np.abs(YC - y); z = np.maximum(u / (b / 2), (u * .5 + v * .866) / (b / 2)); m = z < d; d = np.where(m, z, d); e = np.where(m, np.hypot(x - 62, y - 87), e); q = np.where(m, (YC - y) / h, q)
    hell = np.clip(1.25 - e / 72, 0, 1); s.ramp(['#1f0f04', '#5a3c14', '#8b5b04', '#c68206', '#f9ac20', '#ffe469'], hell * .8 + .12 - q * .25 - (d > .72) * .16)
    s.leg('#3a2412', (d > .86) * 1.); s.leg('#d1a148', np.where((d > .86) & (d < .93), hell, 0)); s.glanz(62, 87, 44, '#ffe469', .4)
    for x, y, f, a in ((26, 46, 0, 0), (98, 46, 1, 0), (26, 150, 0, 2), (98, 150, 1, 2)): z = spr('q:arbeiterin'); z = z[::-1] if not a else z; s.fig(z, x, y, 4, flip=bool(f), schatten=0, kontur='#1f0f04')
    s.schatten(64, 90, 24, 26, .5, '#3a2412'); s.fig('q:bienenkoenigin', 62, 130, 6, schatten=0, kontur='#1f0f04', glut='#fffbd2', gr=3); s.vignette(.4, '#1f0f04'); return s


@sleeve('heavenly-throne', 'gold', 'maeander', 'rubin', 'rad')
def _():
    s = Szene(2, licht=(0, -1), rim='#ffe469')
    s.wand('ziegel', ['#520a0c', '#780014', '#a60f39', '#b21a29'], 0, 140, gr=(16, 9)); s.glanz(62, 62, 66, '#ffc61c', .65); s.strahlen(62, 52, 22, '#ffe469', .5, 90, .4)
    s.fig('p:3/a02_shield', 62, 76, 5, schatten=0, glut='#ffc61c', gr=3); s.wand('dielen', ['#3a2412', '#5b0102', '#8f0000', '#c0141c'], 138, 175, gr=7)
    for i, (yy, b) in enumerate(((148, 46), (156, 54), (164, 62))): m = (np.abs(XC - 62) < b) & (YC > yy) & (YC < yy + 9); s.ramp(['#8b5b04', '#c68206', '#f9ac20'], 1 - (YC - yy) / 8, m); s.linie(62 - b, yy, 62 + b, yy, '#ffe469')
    m = (np.abs(XC - 62) < 15) & (YC > 148); s.ramp(['#5b0102', '#a60f39', '#ef2929'], 1 - (YC - 148) % 8 / 8, m)
    s.fig('p:3/a02_throne', 62, 150, 5); s.fig('p:3/a02_zhigao', 62, 146, 5, schatten=0)
    F = ['#2a0404', '#5b0102', '#a60f39', '#c0141c', '#ef2929']; s.vorhang(-6, 24, 178, F, falten=4); s.vorhang(101, 131, 178, F, falten=4)
    for y in (96,): 
        for x0, x1 in ((0, 24), (101, 125)): s.linie(x0, y, x1, y, '#ffc61c', 1, 2); s.linie(x0, y + 2, x1, y + 2, '#8b5b04')
    s.vignette(.4); return s


@sleeve('hellfire-salvo', 'glut', 'zahnrad', 'lava', 'flamme')
def _():
    s = Szene(23, licht=(0, 1), rim='#ffc61c', ton=('#5b0102', .06))
    s.himmel(['#08060c', '#2a0404', '#7a1900', '#cc2b00', '#ff8b1a'], 140); s.glanz(62, 134, 70, '#ffc61c', .7)
    fb = spr('p:6/o23_fireball'); r = s.r
    for x, y, k in ((28, 26, 3), (62, 16, 2), (98, 30, 3), (14, 62, 2), (110, 66, 3), (46, 46, 2), (84, 52, 2)):
        for q in range(26): s.leg('#ffc61c' if q < 8 else '#ff7d00', np.where(np.hypot(XC - x + q * .1, YC - y - 4 + q * 1.4 + 6) < 2.6 * k / 3 * (1 - q / 30), .7 - q / 40, 0))
        s.fig(np.rot90(fb, -1), x, y + 14, k, schatten=0, rim=None)
    s.berge(150, 40, ['#08060c', '#1f0f04', '#270d0c', '#520a0c'], welle=20, zacken=12); s.flammen(24, 156, 14, 34); s.flammen(100, 156, 14, 38)
    n = rausch(6, 16, 5, 3); s.ramp(['#8f0000', '#cc2b00', '#ff7d00', '#ffc61c'], .1 + n * .9, YC > 150); s.ramp(['#08060c', '#270d0c', '#520a0c'], .8 - (YC - 154) / 20 + (rausch(3, 6, 4) - .5) * .7, np.hypot((XC - 62) / 40, (YC - 166) / 11) < 1)
    s.fig('h:baaliel!', 62, 162, 7, glut='#ff7d00', gr=4); s.funken(60); s.vignette(.45, '#1f0f04'); return s


@sleeve('hellgate-spring', 'nacht', 'welle', 'saphir', 'tropfen')
def _():
    # Ruhiges Wasser vor dem offenen Höllentor
    s = Szene(19, licht=(0, -1), rim='#b6eff7')
    s.wand('fels', ['#08060c', '#170b28', '#270d0c', '#4b1021', '#520a0c'], 0, 175); s.glanz(62, 60, 72, '#cc2b00', .8)
    m = ((np.hypot(XC - 62, YC - 62) < 40) & (YC < 62)) | ((np.abs(XC - 62) < 40) & (YC >= 62) & (YC < 130)); n = rausch(6, 10, 18); s.ramp(['#270d0c', '#7a1900', '#cc2b00', '#ff7d00', '#ffc61c'], YC / 170 + (n - .5) * .8, m)
    for w, f in ((44, '#08060c'),): s.leg('#1f0f04', (((np.abs(np.hypot(XC - 62, YC - 62) - 42) < 3.5) & (YC < 62)) | ((np.abs(np.abs(XC - 62) - 42) < 3.5) & (YC >= 62) & (YC < 130))) * 1.)
    s.leg('#ff7d00', np.where(((np.abs(np.hypot(XC - 62, YC - 62) - 39.5) < 1) & (YC < 62)) | ((np.abs(np.abs(XC - 62) - 39.5) < 1) & (YC >= 62) & (YC < 130)), 1, 0))
    s.fig('c:demons-gate', 62, 76, 2, schatten=0, kontur='#1f0f04'); s.huegel(126, 2, ['#08060c', '#170b28', '#1a1a2e', '#282834'], kante='#59606e')
    s.fig('h:silent-wat', 62, 148, 6, schatten=0, glut='#1ca9fd', gr=4); s.wasser(147, ['#1788bd', '#02398c', '#14285a'], .35, glitz='#b6eff7'); s.spiegeln('h:silent-wat!', 62, 147, 6, '#7fdfff', .4)
    for q in (16, 26, 38): s.ring(62, 149, q, '#7fdfff', .8, q * .14, .8)
    s.vignette(.5); return s


@sleeve('hellhounds-trail', 'eisen', 'flamme', 'lava', 'zahn')
def _():
    s = Szene(27, licht=(0, -1), rim='#ff8b1a')
    s.himmel(['#08060c', '#1a0a3a', '#4b1021', '#8f0000', '#cc2b00'], 118); s.scheibe(62, 50, 27, ['#a60f39', '#e94e53', '#ff8566', '#ffd966'], '#b21a29', 6); s.wald(112, 40, '#12101f', art='kahl', dichte=.9)
    s.huegel(114, 3, ['#12101f', '#270d0c', '#3a2412', '#5a3c14'], kante='#cc2b00')
    for x, y, q in ((62, 170, 3.4), (50, 172, 3), (76, 172, 3), (36, 170, 2.6), (90, 170, 2.6)): s.leg('#ff491a', (np.hypot((XC - x) / q, (YC - y) / q * 1.8) < 1) * 1.)
    for k, x, y in (('bonedog', 23, 126), ('hountr', 102, 126), ('labra', 19, 144), ('rott', 107, 144)): s.fig('p:6/o27_' + k, x, y, 3)
    for k, x, y in (('shep', 22, 166), ('terr', 102, 166)): s.fig('p:6/o27_' + k, x, y, 4)
    s.fig('h:orthos', 62, 160, 7, glut='#cc2b00', gr=4); s.funken(50, y=(30, 150)); s.vignette(.45); return s


@sleeve('initiation-rite', 'nacht', 'flamme', 'rubin', 'auge')
def _():
    s = Szene(25, licht=(0, -1), rim='#ff8b1a', ton=('#170b28', .08))
    s.wand('quader', ['#08060c', '#170b28', '#1a1a2e', '#291f3d', '#401a66'], 0, 130, gr=(20, 12)); s.glanz(62, 78, 66, '#8f0000', .7)
    m = (np.abs(XC - 62) < 20) & (YC < 96); s.ramp(['#520a0c', '#780014', '#a60f39', '#c0141c'], .7 - np.abs((XC - 62) % 8 - 4) / 10 - (YC > 88) * .1, m & (YC < 92 - np.abs((XC - 62) % 10 - 5))); 
    e = np.hypot((XC - 62) / 14, (YC - 40) / 8); s.leg('#ffe469', ((e < 1) & (e > .72)) * 1.); s.leg('#ffe469', (np.hypot(XC - 62, YC - 40) < 4) * 1.); s.leg('#520a0c', (np.hypot((XC - 62) / 1.4, (YC - 40) / 3.6) < 1) * 1.)
    s.fliesen(128, ['#08060c', '#170b28', '#291f3d', '#401a66']); 
    for w, f in ((4, '#780000'), (1.8, '#ff491a')): s.ring(62, 150, 46, f, w, 13)
    s.fig('h:klaus', 62, 146, 6, glut='#cc2b00', gr=4)
    K = spr('p:6/o25_cultists'); 
    for x in (18, 106): s.fig('c:clausss', x, 158, 4, flip=x > 62, kontur='#08060c')
    for i, (x, y) in enumerate(((36, 174), (62, 176), (88, 174))): z = K[i * 18:i * 18 + 17]; s.fig(z, x, y, 5, schatten=0, ton=('#08060c', .35), kontur='#08060c')
    s.funken(30); s.vignette(.55); return s


@sleeve('into-the-deep', 'meer', 'seil', 'topas', 'tropfen')
def _():
    s = Szene(8, licht=(0, 1), rim='#ffe469')
    s.himmel(['#7fdfff', '#1ca9fd', '#1788bd', '#02398c', '#14285a', '#00213f'], 175); s.strahlen(40, -30, 26, '#e5f5fa', .5, 170, .4)
    s.berge(150, 26, ['#00213f', '#02398c', '#223962'], welle=26); s.glanz(66, 150, 58, '#ffc61c', .7, ry=30)
    n = rausch(5, 9, 3); g = 146 + 5 * np.sin((np.arange(W) + 10) / 17); s.ramp(['#223962', '#7c6f56', '#b29466', '#e0c085'], .8 - (YC - g) / 40 - np.abs(XC - 66) / 150 + (n - .5) * .5, YC > g[None])
    s.fig('p:3/b08_ds196', 66, 162, 3, glut='#ffe469', gr=5); s.fig('p:3/b07_ds207', 52, 104, 6, schatten=0); r = s.r
    for i in range(22): x, y, q = 88 + math.sin(i) * 4, 66 - i * 2.6, 1 + (i % 3) * .7; s.ring(x, y, q + .6, '#e5f5fa', .8)
    fi = spr('p:4/f27_l85!')
    for x, y, f in ((100, 66, 0), (108, 78, 0), (96, 86, 0), (18, 120, 1)): s.fig(fi, x, y, 3, flip=bool(f), schatten=0)
    s.blasen(12); s.glitzer([(48, 142, 2), (84, 136, 3), (68, 130, 1)]); s.vignette(.4, '#00213f'); return s


@sleeve('king-of-kings', 'perle', 'glatt', 'onyx', 'stern')
def _():
    # Weiß gegen Schwarz, dieselbe Partie von beiden Seiten
    s = Szene(68, licht=(0, -1), rim=None)
    def halb(o):
        z = Szene(1, licht=(0, -1), rim='#ffffff' if o else '#89abdc'); z.himmel(['#7fdfff', '#b6eff7', '#fff8e8'] if o else ['#08060c', '#1a0a3a', '#401a66'], 58)
        z.scheibe(62, 32, 25, ['#ffe469', '#fffbd2', '#ffffff'] if o else ['#780014', '#a60f39', '#e94e53'], '#ffffff' if o else '#780014'); y = np.maximum(YC - 54, .01); u = np.floor((XC - 62.5) / (y * .32 + 5) + 100); v = np.floor(38 / (y + 7) * 5); k = (u + v) % 2 == 0
        z.leg('#ffffff' if o else '#3e3e51', ((YC > 54) & k) * 1.); z.leg('#59606e' if o else '#08060c', ((YC > 54) & ~k) * 1.); t = 'w' if o else 'b'
        for x in (24, 101): z.fig('c:rook-of-kings-' + t, x, 62, 2)
        z.fig('c:queen-of-kings-' + t, 28, 80, 3); z.fig('c:bishop-of-kings-' + t, 98, 80, 3, flip=False); z.fig('h:kasperov-the-king-of-kings-' + t, 62, 83, 4); return z.c
    a, b = halb(1), halb(0); s.c[:H] = a[:H]; s.c[H:] = b[:H][::-1, ::-1]
    m = np.abs(YC - 87.5) < 7; s.leg('#8f0000', m * 1.); s.linie(0, 80, 125, 80, '#ffc61c'); s.linie(0, 94, 125, 94, '#ffc61c'); s.text('KING OF KINGS', 62, 84, '#fffbd2', '#270d0c', 1); s.vignette(.3); return s


@sleeve('kitten-escort', 'rosa', 'perlen', 'rose', 'herz')
def _():
    s = Szene(5, licht=(0, -1), rim='#ffffff')
    s.himmel(['#d6b3f9', '#f8b4df', '#fae5eb', '#ffffff'], 175); s.strahlen(62, 84, 24, '#ffffff', .6, 120, .5)
    def herz(cx, cy, r): x, y = (XC - cx) / r, -(YC - cy) / r; return (x * x + y * y - 1) ** 3 - x * x * y ** 3 < 0
    s.leg('#c80480', herz(62, 80, 46) * 1.); s.ramp(['#c80480', '#fb1ea9', '#fc69c6', '#f8b4df'], .95 - (YC - 36) / 100, herz(62, 80, 43)); s.leg('#ffffff', np.where(np.hypot((XC - 38) / 7, (YC - 58) / 5) < 1, .7, 0))
    s.wolken(168, 24, ['#d6b3f9', '#f8b4df', '#fae5eb', '#ffffff'], dichte=1.8, r=(8, 14))
    s.fig('c:cute-cat', 28, 40, 3, schatten=0, kontur='#5a023a'); s.fig('c:cute-cat', 98, 40, 3, flip=True, schatten=0, kontur='#5a023a')
    s.fig('p:5/h05_mini', 62, 124, 6, schatten=0, kontur='#5a023a'); s.fig('c:cute-cat', 32, 154, 4, schatten=.4, kontur='#5a023a'); s.fig('c:mean-cute', 94, 154, 4, flip=True, schatten=.4, kontur='#5a023a')
    s.glitzer([(16, 74, 2), (108, 70, 3), (62, 24, 2), (112, 118, 2), (14, 122, 2)]); s.vignette(.2, '#c80480'); return s


@sleeve('knock-at-the-window', 'holz', 'glatt', 'smaragd', 'auge')
def _():
    # Es klopft. Im dritten Stock.
    s = Szene(29, licht=(0, -1), rim='#b3f9b8')
    s.himmel(['#08060c', '#12101f', '#14285a', '#2f539d'], 175); s.sterne(60, 120); s.scheibe(62, 58, 42, ['#75f091', '#b3f9b8', '#e5fae7', '#ffffff'], '#3b9159', 7); s.fig('h:waflav', 62, 128, 6, schatten=0, kontur='#0a1a04', ton=('#12101f', .12))
    for y in (8, 12): s.linie(9, y, 116, y, '#08060c')
    r = s.r
    for i in range(60): x, y = r.randrange(12, 112), r.randrange(10, 130); s.linie(x, y, x - 1, y + 4, '#89abdc', .6)
    f = (XC < 15) | (XC > 110) | (YC < 13) | (np.abs(XC - 36.5) < 2) | (np.abs(XC - 88.5) < 2) | (YC > 132); n = rausch(8, 2, 20); s.ramp(['#1f0f04', '#3a2412', '#5a3c14', '#72541d'], .5 + (n - .5) * 1.1, f)
    for x in (15, 109, 34, 86): s.linie(x, 13, x, 132, '#1f0f04' if x in (15, 65) else '#ca874e')
    s.leg('#1f0f04', ((np.abs(YC - 78) < 2.5) & (XC > 15) & (XC < 110)) * 1.); s.leg('#72541d', ((np.abs(YC - 77.5) < 1.2) & (XC > 15) & (XC < 110)) * 1.)
    m = (YC > 130) & (YC < 138); s.ramp(['#3a2412', '#72541d', '#ca874e'], 1 - (YC - 130) / 8, m); s.wand('ziegel', ['#1a1a2e', '#282834', '#3e3e51'], 139, 175, gr=(16, 8))
    F = ['#0f2412', '#1a4128', '#29663f', '#3b9159']; s.vorhang(-8, 18, 178, F, falten=3); s.vorhang(107, 133, 178, F, falten=3); s.fig('p:2/r2_09_candle', 84, 137, 5, glut='#ffc61c', gr=5, schatten=0); s.vignette(.5); return s


@sleeve('ladder-to-the-sky', 'perle', 'seil', 'saphir', 'stern')
def _():
    s = Szene(32, licht=(0, -1), rim='#ffffff')
    s.himmel(['#ffffff', '#fffbd2', '#b6eff7', '#7fdfff', '#1ca9fd', '#0351c9'], 175); s.scheibe(62, 10, 26, ['#fffbd2', '#ffffff'], '#ffffff'); s.strahlen(62, 8, 26, '#ffffff', .6, 150, .45, r0=26)
    s.wolken(84, 14, ['#66b6ff', '#b4cff8', '#e5f5fa', '#ffffff'], x1=40, r=(6, 12)); s.wolken(112, 14, ['#66b6ff', '#b4cff8', '#e5f5fa', '#ffffff'], x0=88, r=(6, 11)); s.wolken(60, 8, ['#b4cff8', '#e5f5fa', '#ffffff'], x0=96)
    s.fig('x:Moe457', 62, 180, 3, hell=.15, schatten=0, kontur='#1f0f04')
    s.fig('p:3/e32_bat!', 26, 60, 4, schatten=0); s.fig('p:3/e32_bat!', 100, 44, 3, flip=True, schatten=0); s.wolken(172, 16, ['#66b6ff', '#b4cff8', '#e5f5fa', '#ffffff'], dichte=1.7, r=(7, 13)); s.vignette(.25, '#0351c9'); return s


@sleeve('last-round', 'holz', 'maser', 'topas', 'tropfen')
def _():
    s = Szene(45, licht=(0, -1), rim='#ffd966', ton=('#5a3c14', .06))
    s.wand('holz', ['#1f0f04', '#3a2412', '#5a3c14', '#72541d'], 0, 110, gr=10); s.glanz(62, 36, 74, '#f9ac20', .6)
    for y in (40, 62): 
        s.leg('#1f0f04', ((YC > y) & (YC < y + 4)) * 1.); s.leg('#8b5b04', ((YC > y) & (YC < y + 2)) * 1.)
        for i, x in enumerate(range(16, 114, 8)): s.fig('p:3/g45_bottle', x + (i % 2), y, 2, schatten=0, ton=(('#cc2b00', '#7e41ba', '#0a65ed', '#20ac37')[i % 4], .45))
    s.fig('p:3/g45_host', 38, 104, 4, schatten=0); s.fig('p:3/g45_maid', 84, 104, 4, schatten=0)
    m = (YC > 98) & (YC < 106); s.ramp(['#5a3c14', '#8b5b04', '#ca874e'], 1 - (YC - 98) / 8, m); s.linie(0, 98, 125, 98, '#e0c085'); s.wand('holz', ['#1f0f04', '#27180c', '#3a2412', '#5a3c14'], 107, 136, gr=14); s.wand('dielen', ['#1f0f04', '#3a2412', '#5a3c14'], 136, 175, gr=9)
    s.fig('p:3/g45_kohta', 101, 150, 4); s.fig('p:3/g45_oldman', 24, 150, 4, flip=True); s.fig('p:3/g45_chuck', 60, 166, 7)
    for x in (30, 94): s.glanz(x, 18, 20, '#ffe469', .9); s.leg('#fffbd2', (np.hypot(XC - x, YC - 18) < 3) * 1.); s.linie(x, 0, x, 14, '#1f0f04')
    s.vignette(.5, '#1f0f04'); return s


@sleeve('lava-diver', 'bronze', 'niete', 'lava', 'zahn')
def _():
    s = Szene(14, licht=(0, -1), rim='#ffe469')
    n = rausch(6, 26, 7, 4); s.ramp(['#8f0000', '#cc2b00', '#ff7d00', '#ff9a1a', '#ffc61c', '#fff196'], .9 - (YC - 44) / 150 + (n - .5) * .9); s.wand('fels', ['#1f0f04', '#270d0c', '#3a2412', '#5a3c14'], 0, 46); s.glanz(62, 48, 60, '#ff7d00', .6, ry=26)
    s.leg('#fffbd2', np.where(np.abs(YC - 46 - np.sin(XC / 7) * 1.2) < 1.2, 1, 0)); s.fig('p:3/c14_brewer', 34, 46, 3, schatten=0)
    for x in (40,): 
        for y in range(38, 92): s.zelle(46 + math.sin(y / 9) * 6 + (y - 38) * .3, y, '#141414'); s.zelle(47 + math.sin(y / 9) * 6 + (y - 38) * .3, y, '#59606e')
    m = np.zeros((H, W), bool)
    for sg in (-1, 1): m |= (XC - 62.5) * sg > 47 + 6 * np.sin(YC / 8 + sg) + (linie(9, 7)[0] * 4) - (YC - 90) / 14
    s.ramp(['#1f0f04', '#270d0c', '#520a0c', '#7a1900'], .4 + (rausch(9, 9, 9) - .5) * 1.2, m & (YC > 46)); r = s.r
    s.fig('p:3/c14_diver', 62, 156, 7, schatten=0, kontur='#270d0c')
    for i in range(18): x, y = r.uniform(24, 100), r.uniform(54, 164); s.ring(x, y, r.choice((1.6, 2.4, 3.4)), '#fffbd2', .9)
    s.vignette(.4, '#270d0c'); return s


@sleeve('life-serum', 'rosa', 'zahnrad', 'rose', 'tropfen')
def _():
    # Es lebt!
    s = Szene(33, licht=(0, -1), rim='#fae5eb')
    s.wand('quader', ['#12101f', '#1a1a2e', '#282834', '#3e3e51'], 0, 138, gr=(16, 16)); s.glanz(62, 84, 70, '#c80480', .75); T = spr('p:6/o08_lab')
    for x in (10, 114): s.fig(T[:, :30], x, 146, 4, schatten=0, ton=('#12101f', .3))
    s.fliesen(136, ['#12101f', '#282834', '#59606e', '#808898'], schach=True); s.glanz(62, 146, 48, '#fc69c6', .7, ry=16)
    s.fig(T[:, 145:175], 62, 150, 5, glut='#fb1ea9', gr=6); s.fig('x:GN587', 62, 128, 5, schatten=0, rim=None, dunkel=0, al=.95)
    for a in ((30, 8), (94, 10)): s.blitz(a[0], a[1], 62 + (a[0] - 62) * .8, 60, ('#ffffff', '#7fdfff', '#0a65ed'), 1, 2)
    s.fig('p:3/f33_heinz', 28, 168, 4, kontur='#12101f'); q = spr('p:3/f33_tools'); l = q[25:, :]; s.fig(l, 98, 170, 3, kontur='#12101f'); s.vignette(.5); return s


@sleeve('live-fire-test', 'eisen', 'niete', 'rubin', 'kreuz')
def _():
    s = Szene(8, licht=(0, 1), rim='#ffc61c')
    s.wand('quader', ['#12101f', '#282834', '#3e3e51', '#59606e'], 0, 128, gr=(20, 14)); s.glanz(62, 74, 72, '#ff7d00', .65)
    for x in range(-20, 140, 12): s.leg('#ffc61c', ((YC > 118) & (YC < 127) & (((XC + YC - x) % 12) < 6) & (XC > x) & (XC <= x + 12)) * 1.)
    s.leg('#12101f', (((np.abs(YC - 118) < .8) | (np.abs(YC - 127) < .8))) * 1.); s.fliesen(128, ['#12101f', '#282834', '#3e3e51', '#59606e']); s.leg('#ff7d00', np.where(np.hypot((XC - 62) / 60, (YC - 150) / 16) < 1, .4, 0))
    for x in (24, 100): s.fig('p:6/o08_dummy', x, 166, 4, kontur='#12101f'); s.glanz(x, 134, 18, '#ff7d00', .5)
    s.fig('p:6/o08_andras', 62, 108, 4, schatten=0, glut='#cc2b00', gr=3, licht=(0, -1)); s.funken(80, y=(60, 165)); s.schatten(62, 152, 16, 4, .6); s.vignette(.5); return s


@sleeve('loan-shark', 'nacht', 'welle', 'rubin', 'zahn')
def _():
    # Oben ein Geschäftsmann. Unten die Wahrheit.
    s = Szene(26, licht=(0, -1), rim='#fff196')
    s.himmel(['#08060c', '#12101f', '#14285a', '#223962', '#405f8c'], 90); s.sterne(70, 60); s.scheibe(62, 44, 33, ['#d1a148', '#ffd966', '#fff8e8', '#ffffff'], '#d1a148', 8)
    s.fig('h:rakah!', 62, 86, 5, schatten=0, kontur='#08060c'); y = 88; s.ramp(['#223962', '#7c6f56', '#d1a148'], 1 - (YC - 85) / 7, np.hypot((XC - 62) / 42, (YC - 89) / 4.5) < 1)
    m = YC > 90; s.ramp(['#4e77ca', '#02398c', '#14285a', '#00213f', '#08060c'], (YC - 90) / 84, m); s.leg('#89abdc', np.where(np.abs(YC - 90.5) < 1, 1, 0)); s.glanz(62, 118, 52, '#1788bd', .5)
    s.fig('c:greatmaw-shark', 62, 152, 4, schatten=0, glut='#1788bd', gr=4, rim='#7fdfff', ton=('#02398c', .15))
    s.blasen(16, y=(100, 160)); s.vignette(.45); return s


@sleeve('luau', 'holz', 'bambus', 'topas', 'blume')
def _():
    s = Szene(10, licht=(0, -1), rim='#ffe469')
    s.himmel(['#58238c', '#c80480', '#ff8566', '#ffc61c', '#fff196'], 100); s.scheibe(62, 84, 22, ['#ff9a1a', '#ffe469', '#fffbd2'], '#ffe469'); m = (YC < 100) & (np.abs(XC - 98) < 8 + np.maximum(0, YC - 50) * .62) & (YC > 50 + np.abs(XC - 98) * .1); s.ramp(['#2e0a51', '#5a023a', '#780014'], (YC - 46) / 56 + (rausch(3, 5, 9) - .5) * .5, m)
    s.leg('#ff9a1a', np.where((np.abs(XC - 98 - np.sin(YC / 5) * 2) < 1.4) & m, 1, 0)); s.wolken(42, 10, ['#401a66', '#7e41ba', '#f174ab'], x0=84, x1=112, r=(4, 7))
    s.wasser(100, ['#ff8566', '#c80480', '#58238c'], .5, glitz='#fffbd2', tiefe=60); g = 124 + 3 * np.sin(np.arange(W) / 15); s.leg('#ffffff', np.where(np.abs(YC - g[None] + 1) < 1, 1, 0)); s.ramp(['#8b5b04', '#d1a148', '#e0c085', '#fff8e8'], .9 - (YC - g) / 60 + (rausch(4, 5, 3) - .5) * .4, YC > g[None])
    for x in (22, 102): s.fig('c:luna-kiai', x, 150, 4)
    f = spr('p:3/b10_hw208')[:, :14]; 
    for x in (36, 88): s.linie(x, 140, x, 164, '#3a2412', 1, 3); s.fig(f, x + 1, 142, 4, schatten=0, glut='#ff7d00', gr=4)
    s.fig('h:luna-pele!', 62, 162, 6); s.funken(30); s.vignette(.35, '#2e0a51'); return s


@sleeve('lunar-new-year', 'rot', 'maeander', 'topas', 'rad')
def _():
    s = Szene(1, licht=(0, -1), rim='#ffd966')
    s.himmel(['#08060c', '#170b28', '#2e0a51', '#5a023a', '#a60f39'], 130); s.sterne(40, 60); r = s.r
    def werk(cx, cy, R, f, n):
        s.glanz(cx, cy, R * 1.5, f[2], .55)
        for ri in range(4):
            q = R * (ri + 1) / 4
            for i in range(n):
                a = 6.2832 * i / n + ri * .0; x, y = cx + math.cos(a) * q, cy + math.sin(a) * q + (ri / 3) ** 2 * 3; s.linie(cx + math.cos(a) * q * .8, cy + math.sin(a) * q * .8, x, y, f[min(ri, 2)], 1)
                if ri == 3: s.zelle(x, y, f[0]); s.zelle(x + 1, y, f[1]); s.zelle(x - 1, y, f[1]); s.zelle(x, y + 1, f[1]); s.zelle(x, y - 1, f[1])
        s.leg('#ffffff', (np.hypot(XC - cx, YC - cy) < 2.5) * 1.)
    werk(36, 42, 24, ('#ffffff', '#ffe469', '#ef2929'), 16); werk(92, 34, 20, ('#ffffff', '#b6eff7', '#08d3ef'), 14); werk(82, 76, 17, ('#ffffff', '#fae5eb', '#fb1ea9'), 12); werk(22, 88, 12, ('#ffffff', '#b3f9b8', '#20ac37'), 10)
    m = (YC > 112) & (YC < 142); s.wand('ziegel', ['#520a0c', '#780014', '#a60f39', '#b21a29'], 118, 142, gr=(12, 6)); 
    for i in range(0, 126, 6): s.leg('#1a4128', ((np.abs(XC - i) < 2.5) & (YC > 110) & (YC < 118)) * 1.); s.linie(i, 110, i, 117, '#3b9159')
    s.linie(0, 109, 125, 109, '#ffc61c'); s.linie(0, 118, 125, 118, '#c68206'); s.fig('p:3/a01_tushu', 28, 122, 3, schatten=0)
    s.fliesen(142, ['#3a2412', '#5a3c14', '#72541d', '#ca874e'], fuge='#1f0f04')
    for x in (13, 112): s.linie(x, 0, x, 20, '#1f0f04'); s.glanz(x, 28, 18, '#ff7d00', .8); e = np.hypot((XC - x) / 7, (YC - 28) / 6); s.ramp(['#8f0000', '#ef2929', '#ff8b1a', '#ffe469'], 1.1 - e, e < 1); s.leg('#ffc61c', ((np.abs(XC - x) < 4) & ((np.abs(YC - 21.5) < 1) | (np.abs(YC - 34.5) < 1))) * 1.); s.linie(x, 35, x, 42, '#ffc61c')
    s.fig('p:3/a01_junshi', 44, 168, 5); s.fig('p:3/a01_xiong', 88, 168, 4); s.vignette(.35); return s


@sleeve('lure-of-the-abyss', 'nacht', 'schuppe', 'rubin', 'tropfen')
def _():
    s = Szene(27, licht=(-1, -.4), rim='#ffd966', ton=('#00213f', .22))
    s.himmel(['#14285a', '#00213f', '#08060c'], 120); L = (24, 60); s.glanz(*L, 78, '#1788bd', .6); s.glanz(*L, 44, '#ffc61c', .75); s.glanz(*L, 20, '#fffbd2', .95)
    s.fig('p:4/f27_siren!', 66, 122, 3, schatten=0, dunkel=.4); s.fig('p:4/f27_l85!', 22, 96, 4, flip=True, schatten=0, rim='#ffd966', licht=(0, -1))
    s.berge(168, 22, ['#08060c', '#00213f', '#14285a'], welle=20); r = s.r
    for i in range(50): s.zelle(r.randrange(W), r.randrange(H), r.choice(('#223962', '#1788bd')))
    s.blasen(14); s.vignette(.6); return s


@sleeve('mimics-lure', 'holz', 'niete', 'rubin', 'zahn')
def _():
    s = Szene(8, licht=(0, -1), rim='#fff196')
    s.wand('quader', ['#08060c', '#12101f', '#1a1a2e', '#282834', '#3e3e51'], 0, 112, gr=(18, 10)); s.fliesen(112, ['#08060c', '#1a1a2e', '#282834', '#3e3e51', '#59606e']); s.kegel(62, -20, 62, 116, 12, 38, '#ffe469', .7, p=.35); s.leg('#ffe469', np.where(np.hypot((XC - 62) / 40, (YC - 116) / 10) < 1, .6, 0))
    s.fig('p:4/b08_mimic', 62, 114, 6, glut='#c80000', gr=4); s.fig('p:4/b08_girl', 62, 184, 6, schatten=0, kontur='#08060c', ton=('#12101f', .12)); r = s.r
    for i in range(24): x, y = 62 + r.uniform(-28, 28), r.uniform(12, 108); s.zelle(x, y, '#fff196')
    s.vignette(.6); return s


@sleeve('moonlit-waltz', 'lila', 'ranke', 'diamant', 'mond')
def _():
    s = Szene(14, licht=(0, -1), rim='#fff8e8')
    s.himmel(['#12101f', '#1a0a3a', '#14285a', '#4e77ca', '#b4cff8'], 140); s.sterne(90, 100); s.scheibe(62, 62, 39, ['#89abdc', '#b4cff8', '#e5edfa', '#ffffff'], '#4e77ca', 8)
    s.wald(136, 30, '#12101f', art='laub'); s.fliesen(136, ['#170b28', '#401a66', '#58238c', '#8066b2', '#b4cff8'], schach=True); s.leg('#e5edfa', np.where(np.hypot((XC - 62) / 40, (YC - 152) / 10) < 1, .55, 0))
    for x in (12, 113): s.fig('p:4/i45_pillar', x, 146, 6, ton=('#1a0a3a', .4), schatten=0)
    s.fig('h:beato!', 62, 150, 6, glut='#d6b3f9', gr=3)
    for x, y, k, f in ((28, 44, 3, 0), (96, 34, 2, 1), (100, 92, 3, 1), (22, 106, 2, 0), (62, 26, 2, 0)): s.fig('c:moonlight-butt!', x, y, k, bool(f), schatten=0, glut='#66d9ff', gr=3)
    s.glitzer_um(62, 90, 40, 62, 10); s.vignette(.45); return s


@sleeve('new-flock', 'silber', 'glatt', 'rubin', 'herz')
def _():
    s = Szene(38, licht=(0, -1), rim='#fffbd2')
    s.wand('ziegel', ['#12101f', '#291f3d', '#401a66', '#58238c'], 0, 126, gr=(14, 7)); r1 = 34; d = np.hypot(XC - 62, YC - 52); a = np.arctan2(YC - 52, XC - 62); i = np.floor(a / 6.2832 * 12); j = np.floor(d / 11.4); F = ['#ef2929', '#ffc61c', '#1ca9fd', '#20ac37', '#fb1ea9', '#ff8b1a']
    s.glanz(62, 60, 64, '#fff8e8', .7); s.leg('#282834', (d < r1 + 3) * 1.); s.leg('#929292', ((d < r1 + 3) & (d > r1 + 1)) * 1.)
    for k, f in enumerate(F): s.leg(f, ((d < r1) & ((i * (1 + j) + j * 2) % 6 == k)) * 1.)
    s.leg('#fffbd2', np.where(d < r1, .95 - d / r1, 0)); s.leg('#1a1a2e', np.where((d < r1) & ((d % 11.4 < 1) | (np.abs(np.sin(a * 6)) * d < 1.6)), 1, 0))
    s.wand('dielen', ['#520a0c', '#780014', '#a60f39', '#c0141c'], 126, 175, gr=8); s.strahlen(62, 52, 14, '#fffbd2', .4, 140, .4, r0=36); s.leg('#ffe469', np.where(np.hypot((XC - 62) / 42, (YC - 152) / 11) < 1, .4, 0))
    for k, x, y, g in (('cloudy', 62, 104, 2), ('darky', 24, 124, 3), ('icy', 102, 124, 3), ('fiery', 18, 146, 3), ('sparky', 106, 146, 3)): s.fig('p:6/o38_' + k, x, y, g)
    s.fig('h:stellan', 62, 156, 7); s.fig('p:6/o38_splashy', 28, 168, 3); s.fig('p:6/o38_shiny', 96, 168, 3); s.vignette(.4); return s
