# -*- coding: utf-8 -*-
from lib import *
from register import sleeve
from szenen_07 import saeule, kerze


@sleeve('sunforged-summit', 'gold', 'flamme', 'topas', 'flamme')
def _():
    s = Szene(42, licht=(1, -1), rim='#ffe469')
    s.himmel(['#14285a', '#58238c', '#a60f39', '#ff7d00', '#ffd966'], 150); s.scheibe(62, 62, 34, ['#ff9a1a', '#ffe469', '#fffbd2'], '#ffe469'); s.strahlen(62, 62, 24, '#ffe469', .4, 130, .4, r0=34)
    s.berge(128, 34, ['#58238c', '#a60f39', '#ee6428'], zacken=9, welle=24); s.wolken(132, 14, ['#a60f39', '#ee6428', '#ff9b3a', '#ffd966'], dichte=1.8, r=(5, 10))
    n = (linie(7, 6) - .5)[None] * 8; m = YC > 142 + np.abs(XC - 62) * .55 + n * (np.abs(XC - 62) > 14); s.ramp(['#1f0f04', '#3a2412', '#5a3c14', '#8b5b04', '#d1a148'], .95 - (YC - 138) / 50 - (XC < 62) * .2 + (rausch(9, 7, 6) - .5) * .9, m)
    s.fig('h:taio', 62, 146, 6, kontur='#1f0f04', glut='#ff7d00', gr=4); s.funken(60); s.vignette(.35, '#520a0c'); return s


@sleeve('sword-in-the-stone', 'moos', 'ranke', 'topas', 'kreuz')
def _():
    s = Szene(7, licht=(0, -1), rim='#fffbd2')
    s.himmel(['#0f2412', '#1a4128', '#29663f', '#5b9438'], 140); s.wald(120, 80, '#0f2412', art='laub'); s.glanz(62, 60, 62, '#fffbd2', .75); s.kegel(62, -30, 62, 160, 12, 44, '#fffbd2', .55)
    s.huegel(128, 4, ['#0a1a04', '#18300a', '#2f4e1d', '#5b9438'], kante='#89f12d'); s.gras(130, ('#29663f', '#89f12d'), n=90)
    a = np.rot90(spr('p:4/b07_sword'), -1); s.fig(a, 62, 106, 5, schatten=0, kontur='#1f0f04', glut='#ffe469', gr=5); s.fig(spr('p:4/b07_rock')[8:], 62, 158, 2, schatten=.6, kontur='#08060c', hell=.08)
    r = s.r
    for i in range(34): x, y = r.randrange(10, 114), r.randrange(14, 160); s.zelle(x, y, '#fffbd2' if i % 3 else '#ffe469')
    for i in range(18): x, y = r.randrange(10, 114), r.randrange(150, 167); f = r.choice(('#ffffff', '#ffe469', '#f8b4df')); [s.zelle(x + u, y + v, f) for u, v in ((-1, 0), (1, 0), (0, -1), (0, 1))]; s.zelle(x, y, '#c68206')
    s.glitzer([(74, 40, 3), (50, 66, 2)]); s.vignette(.45, '#0a1a04'); return s


@sleeve('t-rex-breach', 'stein', 'ziegel', 'rubin', 'zahn')
def _():
    s = Szene(20, licht=(0, -1), rim='#ffd966')
    s.himmel(['#0a65ed', '#1ca9fd', '#7fdfff'], 60); F = ['#282834', '#3e3e51', '#59606e', '#7e7d9b', '#929292']; s.wand('quader', F, 34, 146, gr=(13, 7))
    for x in range(9, 118, 14): s.ramp(F, .85, (np.abs(XC - x) < 4.5) & (YC > 26) & (YC < 35)); s.linie(x - 4, 26, x + 4, 26, '#d2d2db')
    for x in (14, 110): s.wand('quader', ['#3e3e51', '#59606e', '#7e7d9b', '#929292', '#b9b9b9'], 20, 146, x0=x - 13, x1=x + 13, gr=(11, 7)); s.linie(x - 14, 20, x + 13, 20, '#e6e6e6', 1, 2); s.leg('#08060c', ((np.abs(XC - x) < 2) & (np.abs(YC - 44) < 6)) * 1.)
    n = (linie(5, 5) - .5)[None] * 9; v = (rausch(8, 200, 6)[:, :1] - .5) * 12; h = (np.abs(XC - 62 + v) < 41) & (YC > 48 + n + ((XC - 62) / 30) ** 2 * 6) & (YC < 148); s.leg('#12101f', h * 1.); s.glanz(62, 86, 40, '#8b5b04', .7)
    s.fliesen(142, ['#3a2412', '#5a3c14', '#72541d', '#8b5b04']); s.fig('p:2/r2_07_kingtrex', 60, 146, 3, schatten=.5, kontur='#1f0f04'); r = s.r
    for i in range(16):
        x, y, q = r.uniform(12, 112), r.uniform(136, 162), r.uniform(2, 5); m = np.hypot((XC - x) / q, (YC - y) / q / .8) < 1; s.leg('#12101f', (np.hypot((XC - x) / (q + 1), (YC - y) / (q + 1) / .8) < 1) * 1.); s.ramp(['#3e3e51', '#7e7d9b', '#b9b9b9'], .5 - (XC - x + YC - y) / q * .3, m)
    s.fig('p:3/d20_guard', 24, 168, 3, kontur='#12101f'); s.fig('p:3/d20_townsman', 100, 168, 3, flip=True, kontur='#12101f'); s.schleier(140, 14, '#929292', .4); s.vignette(.35); return s


@sleeve('tainted-fountain', 'moos', 'schuppe', 'smaragd', 'tropfen')
def _():
    s = Szene(3, licht=(0, 1), rim='#b3f9b8')
    s.himmel(['#08060c', '#0f2412', '#1a4128', '#29663f'], 130); s.wald(122, 60, '#0a1a04', art='kahl'); s.glanz(62, 92, 66, '#20ac37', .75); s.fliesen(130, ['#08060c', '#1a1a2e', '#282834', '#3e3e51'])
    F = ['#282834', '#3e3e51', '#59606e', '#929292']; G = ['#0f2412', '#20ac37', '#3ddc57', '#b3f9b8']
    m = (np.abs(XC - 62) < 8 - np.minimum(3, np.abs(YC - 110) / 8)) & (YC > 74) & (YC < 146); s.ramp(F, .9 - np.abs(XC - 58) / 10, m)
    for y, b, h in ((78, 26, 8), (128, 52, 20)):
        m = (np.hypot((XC - 62) / b, (YC - y) / h) < 1) & (YC > y); s.ramp(F, .95 - np.abs(XC - 52) / b * .7 - (YC - y) / h * .3, m); e = np.hypot((XC - 62) / b, (YC - y) / (b * .16)) < 1; s.leg('#929292', e * 1.); e = np.hypot((XC - 62) / (b - 3), (YC - y) / (b * .16 - 1.4)) < 1; s.ramp(G, .4 + (rausch(y, 7, 2) - .5) * 1.3, e)
    for x in (39, 47, 56, 69, 78, 86): m = (np.abs(XC - x - np.sin(YC / 3 + x) * .6) < 1.5) & (YC > 80) & (YC < 128); s.ramp(G, .6 + (rausch(x, 2, 5) - .5) * 1.2, m)
    s.fig('p:6/o03_zsos!', 62, 78, 4, schatten=0, kontur='#08060c', hell=.06); s.blasen(20, ('#20ac37', '#75f091', '#e5fae7'), y=(90, 128))
    for x, b in ((24, 11), (100, 13), (60, 9)): m = np.hypot((XC - x) / b, (YC - 160) / (b * .3)) < 1; s.ramp(G, .45 + (rausch(x, 6, 2) - .5), m)
    s.vignette(.5); return s


@sleeve('the-summoning', 'rot', 'glatt', 'amethyst', 'auge')
def _():
    s = Szene(22, licht=(0, -1), rim='#fae5eb')
    s.wand('quader', ['#08060c', '#12101f', '#1a0a3a', '#282834'], 0, 122, gr=(20, 10)); s.fliesen(118, ['#08060c', '#170b28', '#1a0a3a', '#2e0a51']); s.glanz(62, 76, 70, '#c80480', .6)
    s.fig('p:2/mo_summ', 62, 122, 4, schatten=0, rim=None, silh='#f174ab', glut='#c80480', gr=5); s.glanz(62, 74, 34, '#f8b4df', .7); s.fig('p:3/d22_knife', 62, 104, 5, schatten=0, kontur='#2a0404')
    for x, y in ((16, 142), (30, 134), (96, 134), (110, 142)): kerze(s, x, y, 8)
    s.fig('p:3/d22_kohta', 62, 167, 5, kontur='#08060c'); s.glitzer_um(62, 74, 26, 52, 10, '#ffffff', '#f8b4df'); s.vignette(.5); return s


@sleeve('threads-of-fate', 'perle', 'seil', 'amethyst', 'auge')
def _():
    s = Szene(43, licht=(0, 1), rim='#d6b3f9')
    s.himmel(['#08060c', '#12101f', '#1a0a3a', '#2e0a51'], 175); s.sterne(100, 110); r = s.r; P = [(r.randrange(10, 115), r.randrange(10, 70)) for _ in range(12)]
    for i in range(11): s.linie(*P[i], *P[i + 1], '#58238c', .9)
    for x, y in P: s.stern(x, y, '#d6b3f9', 1)
    s.wald(150, 26, '#08060c', art='kahl'); s.huegel(146, 3, ['#08060c', '#12101f', '#1a0a3a', '#401a66'], kante='#7e41ba')
    a = spr('p:4/i43_norns'); L = teile(a[..., 3] > 0); A = [a.copy(), a.copy()]; A[0][L != 1] = 0; A[1][L == 1] = 0
    def enge(b): y, x = np.where(b[..., 3] > 0); return b[y.min():y.max() + 1, x.min():x.max() + 1]
    s.fig(enge(A[0]), 62, 76, 5, schatten=0, kontur='#08060c', hell=.06); s.fig('p:4/i43_norn_left', 26, 142, 5, kontur='#08060c', hell=.06); s.fig(enge(A[1]), 99, 142, 5, kontur='#08060c', hell=.06)
    for p, q, z in (((44, 104), (62, 70), 12), ((62, 70), (82, 106), 12)):
        for i in range(60): t = i / 59; x, y = p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + math.sin(t * 3.14) * z; s.leg('#fffbd2' if i % 5 == 0 else '#ffc61c', (np.hypot(XC - x, YC - y) < 1.1) * 1.)
    for x in (44, 82): s.linie(x, 105, 62, 126, '#ffc61c', 1, 2)
    s.fig('p:4/i43_ball', 62, 168, 5, glut='#7e41ba', gr=5, kontur='#08060c'); s.vignette(.4); return s


@sleeve('thunderhead', 'nacht', 'welle', 'topas', 'stern')
def _():
    s = Szene(59, licht=(0, 1), rim='#fff196')
    s.himmel(['#08060c', '#12101f', '#14285a', '#223962'], 130); s.glanz(62, 96, 62, '#4e77ca', .5); G = ('#ffffff', '#ffe469', '#c68206')
    s.blitz(30, 96, 18, 160, G, 2, 2); s.blitz(94, 96, 106, 160, G, 2, 2); s.blitz(62, 98, 58, 150, G, 1, 2); s.wasser(144, ['#223962', '#14285a', '#08060c'], .4, glitz='#ffe469'); s.wolken(18, 14, ['#08060c', '#12101f', '#1a1a2e'], dichte=1.6, r=(7, 12))
    s.wolken(100, 20, ['#08060c', '#1a1a2e', '#282834', '#3e3e51', '#59606e'], dichte=2.6, r=(8, 14)); s.fig('s:sol-rym-the-thunder-djinn-cloud', 62, 106, 4, schatten=0, kontur='#08060c'); s.fig('s:sol-rym-the-thunder-djinn-body', 62, 88, 5, schatten=0, kontur='#08060c', glut='#1ca9fd', gr=3); s.regen(60); s.vignette(.45); return s


@sleeve('tiger-and-ox', 'rot', 'maeander', 'topas', 'mond')
def _():
    # Zwei Seelen, ein Träger
    s = Szene(31, licht=(0, -1), rim='#fff8e8')
    li = XC < 62.5; s.ramp(['#520a0c', '#cc2b00', '#ff9a1a', '#ffd966'], (YC - 10) / 130, li); s.ramp(['#08060c', '#1a1a2e', '#282834', '#59606e'], (YC - 10) / 130, ~li)
    s.scheibe(62, 58, 26, ['#ffd966', '#fff8e8', '#ffffff'], '#fff8e8'); d = np.hypot(XC - 62, YC - 58) < 26; s.leg('#12101f', ((d & ~li & ~(np.hypot(XC - 62, YC - 71) < 13)) | False) * 1.); s.leg('#12101f', (np.hypot(XC - 62, YC - 45) < 13) * 1.); s.leg('#fff8e8', (np.hypot(XC - 62, YC - 71) < 13) * 1.); s.leg('#fff8e8', (np.hypot(XC - 62, YC - 45) < 3.6) * 1.); s.leg('#12101f', (np.hypot(XC - 62, YC - 71) < 3.6) * 1.)
    s.fig('p:6/o31_tiger', 30, 56, 5, schatten=0, kontur='#2a0404', glut='#ff7d00', gr=4); s.fig('p:6/o31_ox', 94, 62, 5, schatten=0, kontur='#08060c', glut='#89abdc', gr=4)
    s.huegel(136, 3, ['#08060c', '#1f0f04', '#3a2412', '#5a3c14'], kante='#ca874e'); s.fig('p:6/o31_tomb', 20, 144, 5, schatten=.4); s.fig('p:6/o31_tomb', 105, 144, 5, schatten=.4); s.fig('h:ghuanjun', 62, 162, 7, kontur='#08060c'); s.blaetter(24, ('#cc2b00', '#ff9a1a', '#ffd966')); s.vignette(.45); return s


@sleeve('tormentors-den', 'rot', 'ranke', 'rubin', 'auge')
def _():
    s = Szene(34, licht=(0, -1), rim='#ff8566')
    s.wand('fels', ['#08060c', '#12101f', '#2a0404', '#282834'], 0, 175); s.glanz(62, 78, 66, '#8f0000', .75); s.leg('#08060c', np.clip((np.hypot((XC - 62) / 60, (YC - 80) / 84) - .9) * 4, 0, 1))
    for x in (22, 42, 84, 104):
        for y in range(0, 60 + (x * 7) % 34, 6): s.ring(x, y, 2.4, '#59606e' if y // 6 % 2 else '#929292', 1.1, 3.4)
    s.huegel(134, 3, ['#08060c', '#1a1a2e', '#2a0404', '#520a0c'], kante='#a60f39')
    for x in range(10, 118, 9): h = 8 + (x * 5) % 9; m = np.abs(XC - x) < (YC - 146 + h) / h * 3; s.ramp(['#282834', '#59606e', '#b9b9b9'], .8 - (XC - x + 3) / 7, m & (YC > 146 - h) & (YC < 147))
    s.fig('h:reiza!', 62, 128, 4, schatten=0, kontur='#08060c', glut='#c0141c', gr=4); s.fig('p:6/o34_mush', 26, 166, 4); s.fig('p:6/o34_mush', 104, 164, 3, flip=True); s.fig('p:6/o34_vial', 80, 166, 4, glut='#7e41ba', gr=3); s.funken(40, farben=('#5b0102', '#a60f39', '#e94e53', '#ff8566')); s.vignette(.55); return s


@sleeve('trident-shrine', 'meer', 'maeander', 'amethyst', 'tropfen')
def _():
    s = Szene(52, licht=(0, -1), rim='#fae5eb')
    s.himmel(['#0a65ed', '#02398c', '#00213f', '#08060c'], 175); s.strahlen(62, -20, 26, '#1ca9fd', .3, 160, .4); s.wand('quader', ['#00213f', '#02398c', '#1788bd'], 40, 128, x0=24, x1=101, gr=(16, 8)) ; s.leg('#00213f', np.where((YC > 40) & (YC < 128) & (XC > 24) & (XC < 101), .55, 0))
    for x in (18, 34, 91, 107): saeule(s, x, 5, 34, 134, ['#00213f', '#1788bd', '#66d9ff', '#b6eff7'], '#e5f5fa')
    m = (YC > 14 + np.abs(XC - 62) * .3) & (YC < 34) & (np.abs(XC - 62) < 58); s.ramp(['#02398c', '#1788bd', '#66d9ff'], .9 - (YC - 14) / 22, m); s.linie(4, 34, 121, 34, '#b6eff7')
    s.kegel(62, 0, 62, 132, 12, 16, '#d6b3f9', .85, p=.3); s.kegel(62, 0, 62, 132, 5, 8, '#fae5eb', .8, p=.3); s.fig('p:3/b52_ds192', 62, 122, 6, schatten=0, kontur='#5a023a', glut='#f174ab', gr=5)
    s.fliesen(134, ['#00213f', '#02398c', '#1788bd'])
    for y, b, h in ((124, 26, 8), (131, 38, 10)): m = (np.abs(XC - 62) < b) & (YC > y) & (YC < y + h); s.ramp(['#02398c', '#1788bd', '#66d9ff'], 1 - (YC - y) / h, m); s.linie(62 - b, y, 61 + b, y, '#e5f5fa')
    s.fig('p:3/b52_ds190', 62, 168, 4, kontur='#00213f'); s.blasen(24, ('#1ca9fd', '#7fdfff', '#ffffff')); s.vignette(.45, '#00213f'); return s


@sleeve('trojan-gift', 'holz', 'maeander', 'rubin', 'stern')
def _():
    s = Szene(48, licht=(-1, -1), rim='#ffd966')
    s.himmel(['#08060c', '#14285a', '#223962', '#4e77ca'], 130); s.sterne(90, 80); s.scheibe(30, 34, 14, ['#ffd966', '#fff8e8', '#ffffff'], '#fff8e8', 3)
    F = ['#12101f', '#1a1a2e', '#2d4362', '#59606e']; s.wand('quader', F, 78, 134, gr=(14, 8))
    for x in range(6, 125, 12): s.ramp(F, .75, (np.abs(XC - x) < 3.6) & (YC > 71) & (YC < 79)); s.linie(x - 3, 71, x + 3, 71, '#89abdc')
    for x in (20, 104): s.leg('#1f0f04', (np.abs(XC - x) < 1) * ((YC > 88) & (YC < 100)) * 1.); s.glanz(x, 84, 20, '#ff9a1a', .75); s.flammen(x, 90, 3, 9)
    s.huegel(132, 2, ['#1f0f04', '#3a2412', '#5a3c14', '#72541d'], kante='#8b5b04'); s.fig('p:3/h48_horse', 62, 156, 2, kontur='#1f0f04')
    s.text('A GIFT!', 62, 14, '#ffe469', '#1f0f04', 2); s.vignette(.4); return s


@sleeve('under-the-bed', 'holz', 'seil', 'rubin', 'auge')
def _():
    s = Szene(17, licht=(0, -1), rim='#fff196')
    s.wand('dielen', ['#1a0a3a', '#2e0a51', '#401a66', '#58238c'], 0, 72, gr=9); m = (np.abs(XC - 30) < 13) & (YC > 16) & (YC < 48); s.ramp(['#12101f', '#14285a', '#4e77ca'], (YC - 16) / 32, m); s.scheibe(34, 27, 5, ['#fff8e8', '#ffffff'], '#89abdc')
    for a, b, c, d in ((17, 16, 43, 16), (17, 48, 43, 48), (17, 16, 17, 48), (43, 16, 43, 48), (30, 16, 30, 48), (17, 32, 43, 32)): s.linie(a, b, c, d, '#ca874e', 1, 1)
    s.kegel(32, 40, 60, 96, 12, 34, '#89abdc', .35)
    B = ['#3a2412', '#72541d', '#ca874e', '#ffd966']
    for x in (13, 111): s.ramp(B, .85 - np.abs(XC - x + 1) / 5, (np.abs(XC - x) < 4) & (YC > 48) & (YC < 142)); s.leg('#ffd966', (np.hypot(XC - x, YC - 47) < 4.4) * 1.)
    s.ramp(B, .7 - (YC - 54) / 50, (XC > 16) & (XC < 108) & (YC > 54 + ((XC - 62) / 46) ** 2 * 6) & (YC < 92))
    m = np.hypot((XC - 62) / 40, (YC - 82) / 15) < 1; s.ramp(['#89abdc', '#b4cff8', '#e5edfa', '#ffffff'], .9 - (YC - 68) / 34, m); s.fig('p:3/f33_girl', 54, 104, 5, schatten=0, kontur='#12101f'); s.fig('c:lovely-teddy', 88, 98, 3, schatten=0, kontur='#1f0f04')
    n = np.sin(XC / 6) * 1.6 + np.sin(XC / 2.7); m = (YC > 90 + n) & (YC < 118 + n * .5) & (np.abs(XC - 62) < 47); s.ramp(['#14285a', '#223962', '#405f8c', '#89abdc'], .8 - (YC - 90) / 40 + n * .06, m); s.leg('#e5edfa', (m & (YC < 95 + n)) * 1.); s.leg('#ffe469', np.where(m & (((XC // 2) * 3 + (YC // 2) * 5) % 23 < 1) & (YC > 97), .9, 0))
    s.leg('#08060c', ((YC >= 118 + n * .5) & (YC < 158) & (np.abs(XC - 62) < 47)) * 1.); s.wand('dielen', ['#1f0f04', '#3a2412', '#5a3c14', '#72541d'], 150, 175, gr=8); s.leg('#08060c', np.where((YC > 149) & (YC < 158) & (np.abs(XC - 62) < 47), .7, 0))
    s.fig('p:4/d17_monster', 62, 160, 4, schatten=0, rim=None, ton=('#1a1a2e', .45)); s.glanz(56, 138, 9, '#ff1a1a', .7); s.glanz(66, 138, 9, '#ff1a1a', .7)
    for x, y in ((24, 130), (100, 134), (30, 146), (94, 148)): s.leg('#ff1a1a', ((np.abs(YC - y) < 1) & ((np.abs(XC - x) < 1) | (np.abs(XC - x - 4) < 1))) * 1.)
    s.vignette(.4); return s


@sleeve('vanitas', 'holz', 'maser', 'rubin', 'kreuz')
def _():
    # Stillleben: Wissen, Gift und eine sehr kurze Lunte
    s = Szene(36, licht=(-1, -1), rim='#fff196')
    s.himmel(['#08060c', '#1f0f04', '#3a2412', '#5a3c14'], 150); s.glanz(26, 40, 74, '#c68206', .8); s.vorhang(84, 130, 130, ['#2a0404', '#5b0102', '#8f0000', '#c0141c'], falten=4)
    s.wand('dielen', ['#1f0f04', '#3a2412', '#72541d', '#8b5b04'], 128, 175, gr=10); s.linie(0, 128, 125, 128, '#ca874e', 1, 2)
    s.schatten(56, 150, 50, 7, .6); s.fig('p:3/f36_book', 50, 150, 9, schatten=0, kontur='#1f0f04'); s.fig('p:3/f36_skull', 52, 104, 8, schatten=.4, kontur='#1f0f04'); s.fig('p:3/f36_poison', 100, 142, 7, schatten=.6, kontur='#08060c'); s.fig('p:5/h03_pot_*', 84, 164, 5, schatten=.6, kontur='#1f0f04')
    kerze(s, 18, 128, 20, 22); s.leg('#ca874e', ((np.abs(XC - 18) < 6) & (np.abs(YC - 128) < 1.5)) * 1.); s.funken(16, x=(14, 34), y=(30, 70)); s.vignette(.6); return s


@sleeve('vengeful-vigil', 'nacht', 'glatt', 'rubin', 'mond')
def _():
    # Elf Tiere sind gefallen, die Katze wacht
    s = Szene(22, licht=(0, -1), rim='#ff8566')
    s.himmel(['#08060c', '#12101f', '#2a0404', '#5b0102', '#a60f39'], 118); s.sterne(50, 70); s.scheibe(62, 62, 38, ['#a60f39', '#e94e53', '#ff8566', '#ffd966'], '#c80000', 8); s.wald(116, 24, '#12101f', art='kahl')
    s.huegel(112, 4, ['#08060c', '#12101f', '#2a0404', '#520a0c'], kante='#a60f39', tiefe=60)
    for k, x, y, g, f in (('dead_zhu', 25, 120, 2, 0), ('dead_gou', 100, 118, 2, 1), ('dead_long', 30, 146, 2, 0), ('dead_yang', 104, 140, 2, 0), ('dead_tu', 22, 168, 3, 0), ('dead_hou', 102, 168, 3, 0)): s.fig('p:6/o22_' + k, x, y, g, flip=bool(f), kontur='#08060c')
    s.fig('h:mao', 62, 154, 7, kontur='#08060c', glut='#8f0000', gr=4); s.blaetter(20, ('#5b0102', '#a60f39', '#e94e53')); s.vignette(.45); return s


@sleeve('vials-on-the-vine', 'moos', 'ranke', 'rubin', 'tropfen')
def _():
    s = Szene(3, licht=(0, -1), rim='#b3f9b8')
    s.himmel(['#08060c', '#0f2412', '#1a4128', '#29663f'], 140); s.glanz(62, 80, 62, '#3ddc57', .5); s.wald(130, 60, '#0a1a04', art='kahl'); s.huegel(132, 4, ['#0a1a04', '#18300a', '#2f4e1d', '#5b9438'], kante='#3ddc57'); s.schleier(128, 14, '#3ddc57', .35)
    s.fig('p:5/h03_eyetree', 62, 146, 6, schatten=0, kontur='#08060c', hell=.05)
    for i, (x, y) in enumerate(((20, 60), (36, 40), (88, 42), (106, 62), (24, 96), (102, 98))):
        for q in range(0, y - 14, 1): X = x + math.sin(q / 6 + i) * 2.4; s.zelle(X, q, '#5b9438'); s.zelle(X + 1, q, '#29663f'); [s.zelle(X + 2 * (1 if q % 14 < 7 else -1) + u, q, '#89f12d') for u in (0, 1)] if q % 7 == 0 else 0
        s.fig(('p:5/h03_pot_*', 'p:6/o34_vial', 'p:3/f36_poison')[i % 3], x, y + 4, 4, schatten=0, kontur='#08060c', glut=('#ff491a', '#7e41ba', '#89abdc')[i % 3], gr=3)
    s.fig('p:5/h03_kyli', 62, 168, 5, kontur='#08060c'); s.vignette(.5); return s


@sleeve('weapon-storm', 'eisen', 'niete', 'rubin', 'kreuz')
def _():
    s = Szene(26, licht=(0, -1), rim='#ff8566')
    s.himmel(['#08060c', '#1a1a2e', '#520a0c', '#a60f39', '#ff7d00'], 140); s.wolken(22, 20, ['#08060c', '#12101f', '#1a1a2e', '#282834'], dichte=2, r=(8, 14)); s.huegel(136, 4, ['#08060c', '#1f0f04', '#270d0c', '#520a0c'], kante='#ff7d00'); s.glanz(62, 96, 50, '#ff491a', .55); r = s.r
    W_ = ('p:3/d26_sword2', 'p:3/d26_halbA', 'p:3/d26_swordA', 'p:3/d26_halb2')
    for i, (x, y) in enumerate(((16, 48), (32, 30), (50, 44), (74, 38), (92, 28), (108, 50), (22, 90), (104, 92))): # Klingen fallen senkrecht
        a = spr(W_[i % 4]); a = np.rot90(a, 1 if a[:, -8:, 3].sum() > 0 and i % 4 == 3 else -1); s.fig(a, x, y + 16, 3, schatten=0, kontur='#08060c'); s.linie(x, y - 34, x, y - 12, '#ff8566', .5)
    s.fig('p:3/d26_xal', 62, 152, 6, kontur='#08060c', glut='#c0141c', gr=4)
    for i, (x, y) in enumerate(((20, 160), (104, 162), (36, 168), (90, 169))): s.fig(np.rot90(spr(W_[(i * 2) % 4]), -1), x, y, 3, schatten=.4, kontur='#08060c'); s.leg('#270d0c', (np.hypot((XC - x) / 5, (YC - y) / 2) < 1) * 1.)
    s.funken(50); s.vignette(.45); return s


@sleeve('wheel-of-wisdom', 'silber', 'glatt', 'amethyst', 'stern')
def _():
    s = Szene(43, licht=(0, -1), rim='#fff8e8')
    s.wand('quader', ['#08060c', '#170b28', '#1a0a3a', '#2e0a51'], 0, 142, gr=(18, 9)); s.fliesen(138, ['#12101f', '#1a0a3a', '#401a66', '#58238c'], schach=True)
    for i, f in enumerate(('#ffffff', '#ff491a', '#ffc61c', '#1ca9fd', '#a040ff')): s.kegel(62, 60, 26 + i * 18, 172, 6, 12, f, .4)
    d = np.hypot(XC - 62, YC - 58); s.leg('#08060c', (d < 47) * 1.); s.fig('p:6/o43_glass', 62, 58 + 40, 2, schatten=0, rim=None); s.ramp(['#282834', '#929292', '#ffffff'], .5 - ((XC - 62) + (YC - 58)) / 110, (d > 37.5) & (d < 46)); s.ring(62, 58, 41.5, '#ffd966', 1.6); s.ring(62, 58, 37.5, '#08060c', 1.4)
    for i, n in enumerate(('hat', 'shadow', 'red', 'girl', 'witch')): w = -1.571 + .628 + i * 1.2566; s.fig('p:6/o43_fig_' + n, 62 + math.cos(w) * 21, 58 + math.sin(w) * 22 + 11, 2, schatten=0, kontur='#08060c')
    for i in range(5): w = -1.571 + i * 1.2566; s.linie(62, 58, 62 + math.cos(w) * 38, 58 + math.sin(w) * 38, '#08060c', 1, 2)
    s.fig('p:6/o43_archibald', 62, 167, 5, kontur='#08060c'); s.vignette(.45); return s


@sleeve('white-parade', 'eis', 'perlen', 'rubin', 'stern')
def _():
    s = Szene(18, licht=(-1, -1), rim='#ffffff')
    s.himmel(['#4e77ca', '#89abdc', '#b4cff8', '#fae5eb'], 90); s.berge(92, 40, ['#405f8c', '#4e77ca', '#89abdc'], zacken=8, welle=26, schnee='#ffffff')
    for x, y, g in ((22, 40, 2), (46, 30, 3), (82, 34, 3), (106, 46, 2)): s.fig('p:3/c18_heli', x, y + 14, g, schatten=0, kontur='#14285a')
    s.huegel(92, 3, ['#89abdc', '#b4cff8', '#e5edfa', '#ffffff'], kante='#ffffff', tiefe=90)
    for y, g, n in ((108, 2, 5), (126, 3, 4), (150, 4, 3)):
        for i in range(n): x = 62 + (i - (n - 1) / 2) * g * 11.5 ; s.fig('p:3/c18_soldier', x, y, g, kontur='#14285a') if abs(x - 62) > 15 or y < 110 else None
    s.fig('p:3/c18_stellin', 62, 164, 6, kontur='#14285a'); s.schnee(90); s.vignette(.3, '#14285a'); return s


@sleeve('wingshadow', 'bronze', 'schuppe', 'saphir', 'zahn')
def _():
    # Der Schatten im See ist größer als er selbst
    s = Szene(13, licht=(0, -1), rim='#fff196')
    s.himmel(['#12101f', '#14285a', '#2f539d', '#89abdc', '#fae5eb'], 100); s.scheibe(62, 42, 24, ['#e5edfa', '#fff8e8', '#ffffff'], '#b4cff8', 4); s.berge(98, 34, ['#12101f', '#14285a', '#223962', '#2f539d'], zacken=9, welle=24); s.wald(102, 14, '#08060c'); s.ramp(['#2f539d', '#4e77ca', '#2f539d', '#14285a'], (YC - 102) / 70 + (rausch(5, 30, 2) - .5) * .5, YC > 102); s.glanz(62, 134, 46, '#b4cff8', .85); s.linie(0, 102, 125, 102, '#b4cff8')
    s.fig(spr('p:4/c13_waflav')[::-1], 62, 164, 3, schatten=0, silh='#08060c', al=.92, rim=None); s.fig('p:4/c13_waflav', 62, 92, 3, schatten=0, kontur='#08060c'); 
    for y in range(112, 168, 5): s.linie(16 + (y * 7) % 20, y, 40 + (y * 11) % 60, y, '#4e77ca', .7)
    s.vignette(.4); return s


@sleeve('world-on-a-shell', 'jade', 'welle', 'perle', 'blatt')
def _():
    s = Szene(19, licht=(-1, -1), rim='#fff8e8')
    s.himmel(['#0a65ed', '#1ca9fd', '#7fdfff', '#fff8e8'], 78); s.scheibe(96, 32, 11, ['#ffe469', '#fffbd2'], '#fffbd2'); s.wolken(36, 9, ['#b4cff8', '#e5edfa', '#ffffff'], x1=50, r=(5, 9)); s.wolken(58, 8, ['#b4cff8', '#e5edfa', '#ffffff'], x0=78, r=(4, 8))
    s.wasser(82, ['#1ca9fd', '#0a65ed', '#02398c', '#00213f'], .3, glitz='#ffffff'); s.kegel(96, 82, 40, 175, 8, 30, '#66d9ff', .35); s.fig('p:4/d19_isle', 62, 118, 4, schatten=0, kontur='#0f2412')
    m = (YC > 101 + 1.6 * np.sin(XC / 5)); s.leg('#02398c', np.where(m & (YC < 120), .35, 0)); s.leg('#e5f5fa', (np.abs(YC - 101 - 1.6 * np.sin(XC / 5)) < .8) * ((np.abs(XC - 62) < 52)) * .8)
    s.fig('p:4/d19_fish', 62, 146, 3, schatten=0, kontur='#00213f'); s.fig('p:4/d19_fish', 52, 164, 2, flip=True, schatten=0, kontur='#00213f'); s.blasen(16, ('#1ca9fd', '#7fdfff', '#ffffff'), y=(124, 165)); s.vignette(.3, '#00213f'); return s


@sleeve('wowhalla-watch', 'silber', 'welle', 'rubin', 'stern')
def _():
    s = Szene(10, licht=(0, -1), rim='#ffffff')
    s.himmel(['#0351c9', '#1ca9fd', '#7fdfff', '#fff8e8'], 120); s.wolken(28, 9, ['#b4cff8', '#e5edfa', '#ffffff'], r=(5, 9)); d = np.hypot(XC - 62, YC - 96)
    for i, f in enumerate(('#ff1a1a', '#ff9a1a', '#ffe469', '#3ddc57', '#1ca9fd', '#a040ff')): s.leg(f, ((d < 72 - i * 3) & (d >= 69 - i * 3)) * 1.)
    s.fig('p:6/o10_castle', 62, 118, 1, schatten=0, kontur=None) ; s.berge(122, 10, ['#89abdc', '#b4cff8', '#e5edfa'], welle=16); s.wolken(124, 14, ['#89abdc', '#b4cff8', '#e5edfa', '#ffffff'], dichte=1.8, r=(5, 10))
    s.huegel(132, 3, ['#89abdc', '#b4cff8', '#e5edfa', '#ffffff'], kante='#ffffff', tiefe=60); s.fig('p:6/o10_c125', 24, 150, 3, kontur='#14285a'); s.fig('p:6/o10_x201', 102, 150, 3, flip=True, kontur='#14285a'); s.fig('h:thorad', 62, 165, 6, kontur='#12101f'); s.schnee(70); s.vignette(.3, '#14285a'); return s


@sleeve('yokai-parade', 'moos', 'bambus', 'topas', 'mond')
def _():
    s = Szene(4, licht=(0, -1), rim='#ffd966')
    s.himmel(['#170b28', '#401a66', '#a60f39', '#ee6428', '#ffd966'], 130); s.sterne(40, 40); s.scheibe(62, 50, 28, ['#ffc61c', '#ffe469', '#fffbd2'], '#ffe469'); s.berge(110, 16, ['#2e0a51', '#58238c', '#7e41ba'], welle=26); s.wald(122, 26, '#170b28')
    for x in range(12, 120, 20): y = 20 + ((x - 62) / 50) ** 2 * -8 + 8; s.linie(x, 0, x, y, '#1f0f04'); s.glanz(x, y + 4, 11, '#ff9a1a', .6); m = np.hypot((XC - x - .5) / 4, (YC - y - 4) / 4.6) < 1; s.ramp(['#8f0000', '#ef2929', '#ffc61c'], .9 - np.abs(XC - x) / 5, m); s.linie(x - 2, y, x + 2, y, '#1f0f04'); s.linie(x - 2, y + 8, x + 2, y + 8, '#1f0f04')
    s.fig('p:3/a04_tengu', 92, 84, 3, schatten=0, kontur='#170b28'); s.wasser(140, ['#7e41ba', '#401a66', '#170b28'], .4, glitz='#ffd966'); s.fig('p:3/a04_bridge', 62, 162, 3, schatten=0, kontur='#2a0404')
    s.fig('p:3/a04_tanuki', 34, 136, 4, schatten=0, kontur='#170b28'); s.fig('p:3/a04_oni', 78, 136, 4, schatten=0, kontur='#170b28'); s.fig('p:3/a04_kappa', 50, 169, 3, schatten=0, kontur='#170b28'); s.blaetter(26, ('#c80480', '#f174ab', '#f8b4df')); s.vignette(.4); return s
