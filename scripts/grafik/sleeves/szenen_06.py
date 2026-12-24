# -*- coding: utf-8 -*-
from lib import *
from register import sleeve

KIRSCH = ['#5a023a', '#c80480', '#f174ab', '#f8b4df']


@sleeve('night-watch', 'eisen', 'niete', 'topas', 'flamme')
def _():
    # Wer hier Wache hält, wird selbst bewacht
    s = Szene(2, licht=(1, -1), rim='#ffd966')
    s.wand('quader', ['#08060c', '#12101f', '#1a1a2e', '#282834', '#3e3e51'], gr=(20, 11)); s.glanz(78, 96, 66, '#c68206', .75); s.glanz(84, 86, 34, '#ffc61c', .5)
    b = ((np.hypot(XC - 62, YC - 58) < 44) & (YC < 58)) | ((np.abs(XC - 62) < 44) & (YC >= 58)); r = ((np.hypot(XC - 62, YC - 58) < 50) & (YC < 58)) | ((np.abs(XC - 62) < 50) & (YC >= 58))
    s.ramp(['#3a2412', '#59606e', '#7c6f56', '#d1a148'], .1 + YC / 190 + (np.floor(np.arctan2(YC - 58, XC - 62) * 5) % 2) * .15, r & ~b & (YC < 140)); s.leg('#08060c', (b & (YC < 140)) * 1.); s.glanz(84, 92, 40, '#5a3c14', .75)
    s.fig('p:4/a02_bat!', 56, 74, 5, schatten=0, dunkel=0, ton=('#08060c', .45), rim=None)
    for x in (50, 60): s.glanz(x + 1, 58, 9, '#ffc61c', .6)
    s.fliesen(138, ['#12101f', '#282834', '#3e3e51', '#59606e']); s.leg('#ffc61c', np.where(np.hypot((XC - 70) / 46, (YC - 154) / 12) < 1, .45, 0))
    s.fig('p:4/a02_squire', 68, 160, 5, licht=(0, -1)); s.funken(24, y=(60, 120)); s.vignette(.6); return s


@sleeve('nile-night', 'gold', 'maeander', 'saphir', 'mond')
def _():
    s = Szene(50, licht=(0, -1), rim='#fff8e8')
    s.himmel(['#08060c', '#12101f', '#14285a', '#2f539d', '#4e77ca'], 108); s.sterne(130, 90); s.scheibe(62, 34, 21, ['#e5edfa', '#fff8e8', '#ffffff'], '#89abdc', 6)
    p = np.abs(XC - 62) < (YC - 42) * .86; q = np.floor((YC - 42) / 3) % 2; z = (XC + q * 4 + 200) % 8 < 1; li = XC < 62 + (YC - 42) * .22
    s.ramp(['#5a3c14', '#8b5b04', '#d1a148', '#ffd966'], .95 - (YC - 42) / 150 + (rausch(3, 6, 3) - .5) * .5, p & li & (YC > 42) & (YC < 106)); s.ramp(['#1f0f04', '#3a2412', '#5a3c14', '#72541d'], .7 - (YC - 42) / 150 + (rausch(4, 6, 3) - .5) * .5, p & ~li & (YC > 42) & (YC < 106))
    s.leg('#3a2412', np.where(p & (YC > 46) & (YC < 106) & (((YC - 42) % 3 < 1) | z), .4, 0)); m = p & (YC > 42) & (YC < 52); s.leg('#fff196', np.where(m & li, 1, 0)); s.leg('#d1a148', np.where(m & ~li, 1, 0))
    s.huegel(103, 2, ['#5a3c14', '#8b5b04', '#d1a148'], kante='#ffd966'); s.wasser(108, ['#2f539d', '#14285a', '#08060c'], .6, glitz='#ffd966'); s.spiegelpfad(62, 108, '#fff8e8', 12)
    s.wand('quader', ['#3a2412', '#72541d', '#8b5b04', '#d1a148'], 156, 175, gr=(18, 7)); s.linie(0, 156, 125, 156, '#ffe469')
    s.fig('p:2/r2_05_khet', 25, 160, 5); s.fig('p:2/r2_05_khet', 99, 160, 5, flip=True); s.vignette(.4); return s


@sleeve('odd-one-out', 'stein', 'glatt', 'rubin', 'auge')
def _():
    # Einer davon ist keine Statue
    s = Szene(24, licht=(0, -1), rim='#ffffff')
    s.himmel(['#0a65ed', '#1ca9fd', '#7fdfff', '#e5f5fa'], 110); s.wolken(74, 14, ['#89abdc', '#b4cff8', '#e5f5fa', '#ffffff'], dichte=1.3); s.huegel(98, 2, ['#1a4128', '#29663f', '#5b9438'], kante='#89f12d')
    s.fliesen(104, ['#3e3e51', '#59606e', '#7e7d9b', '#929292', '#d2d2db'], b=8); s.kegel(62, -30, 62, 168, 18, 40, '#fff8e8', .5)
    B = 'p:4/e24_busts145!'
    for x, y, k in ((44, 110, 2), (80, 110, 2), (30, 126, 3), (94, 126, 3)): s.fig(B, x, y, k)
    s.fig(B, 16, 160, 5); s.fig(B, 108, 160, 5)
    for y, b, h in ((148, 19, 5), (153, 15, 14), (166, 21, 6)): m = (np.abs(XC - 62) < b) & (YC > y) & (YC < y + h); s.ramp(['#3e3e51', '#7e7d9b', '#929292', '#e6e6e6', '#ffffff'], .85 - np.abs(XC - 54) / 40 - (YC - y) / h * .25, m); s.linie(62 - b, y, 61 + b, y, '#ffffff')
    s.fig('p:4/e24_gnome', 62, 150, 7, kontur='#12101f'); s.vignette(.3); return s


@sleeve('open-lead', 'eis', 'welle', 'saphir', 'stern')
def _():
    s = Szene(1, licht=(-1, -1), rim='#ffffff')
    n = rausch(5, 14, 14); s.ramp(['#00213f', '#02398c', '#1788bd', '#1ca9fd'], .3 + (n - .5) * .7 + np.sin(YC / 5 + n * 9) * .05); s.leg('#66d9ff', np.where(np.abs((YC * .6 + n * 26) % 12 - 6) < .5, .7, 0))
    l = 27 + 9 * np.sin(YC / 24) + (rausch(3, 200, 8)[:, :1] - .5) * 16; r1 = 98 + 7 * np.sin(YC / 19 + 2) + (rausch(8, 200, 8)[:, :1] - .5) * 16
    for d, f in ((5, '#02398c'), (3.4, '#4e77ca'), (1.6, '#89abdc')): s.leg(f, ((XC < l + d) | (XC > r1 - .2 + 0) | (XC > r1 - d + 3)) * 1.)
    e = (XC < l) | (XC > r1); m = rausch(6, 12, 9); s.ramp(['#89abdc', '#b4cff8', '#e5edfa', '#ffffff', '#ffffff'], .72 + (m - np.roll(m, (1, 1), (0, 1))) * 6 + (m - .5) * .5, e)
    for i in range(1, 4): s.ring(62, 36, 9 + i * 7, '#b6eff7', .8, 0, .8)
    for q in range(60, 168, 3): s.leg('#b6eff7', np.where((np.abs(np.abs(XC - 62) - (q - 44) * .22 - 8) < .8) & (np.abs(YC - q) < 1) & ~e, .8, 0))
    s.fig('p:4/a01_narw', 62, 158, 5, flip=False, dreh=2, schatten=0, kontur='#00213f'); s.fig('p:4/a01_snobbit', 105, 120, 4); s.glitzer([(18, 40, 2), (110, 60, 2), (16, 140, 1)]); s.vignette(.25, '#00213f'); return s


@sleeve('pharaohs-tomb', 'gold', 'ziegel', 'saphir', 'auge')
def _():
    s = Szene(5, licht=(0, -1), rim='#fff196')
    s.wand('quader', ['#3a2412', '#72541d', '#8b5b04', '#c68206', '#d1a148'], gr=(16, 9)); s.glanz(62, 96, 74, '#ffc61c', .6); s.strahlen(62, 100, 20, '#ffe469', .4, 100, .4, r0=26)
    m = (YC > 9) & (YC < 46); s.ramp(['#8b5b04', '#c68206', '#f9ac20', '#ffd966'], .9 - np.abs(XC - 62) / 90, m); s.linie(0, 46, 125, 46, '#3a2412', 1, 2); s.fig('p:2/r2_05_eye', 62, 45, 2, schatten=0, rim=None)
    s.fliesen(142, ['#3a2412', '#5a3c14', '#8b5b04', '#c68206'], schach=True); 
    s.fig('p:2/r2_05_ren', 62, 138, 5, glut='#ffe469', gr=4, schatten=0); s.schatten(62, 150, 20, 4, .6)
    g = spr('p:2/r2_05_guards'); s.fig(g[:, :31], 26, 168, 4); s.fig(g[:, 30:], 98, 168, 4); s.fig('p:2/r2_05_khet', 62, 171, 3); s.funken(20); s.vignette(.5, '#1f0f04'); return s


@sleeve('phoenix-call', 'glut', 'flamme', 'rose', 'herz')
def _():
    s = Szene(13, licht=(0, 1), rim='#ffe469')
    s.himmel(['#0351c9', '#66b6ff', '#f8b4df', '#ffd966', '#ff9a1a'], 175); s.wolken(150, 22, ['#ee6428', '#ff9b3a', '#ffd966', '#fff8e8'], dichte=1.6, r=(7, 13)); s.strahlen(62, 96, 24, '#fff8e8', .5, 120, .45)
    s.fig('p:6/o13_phoenix', 62, 158, 6, schatten=0, glut='#ff7d00', gr=5); s.fig('p:5/h05_mini', 62, 104, 6, schatten=0, kontur='#520a0c')
    s.fig('c:cute-cat', 22, 128, 2, schatten=0, kontur='#520a0c'); s.fig('c:cute-cat', 102, 128, 2, flip=True, schatten=0, kontur='#520a0c'); s.funken(70); s.vignette(.3, '#520a0c'); return s


@sleeve('pixel-parties', 'gold', 'perlen', 'diamant', 'stern')
def _():
    s = Szene(99, licht=(0, -1), rim='#ffffff')
    s.himmel(['#1a0a3a', '#02398c', '#0a65ed', '#1ca9fd'], 175); s.strahlen(62, 90, 28, '#66d9ff', .5, 130, .5); s.glanz(62, 90, 60, '#fff8e8', .8); r = s.r
    for i in range(90): x, y = r.randrange(8, 118), r.randrange(8, 168); f = r.choice(('#fc69c6', '#ffe469', '#66ff71', '#ff491a', '#ffffff', '#a36afb')); s.zelle(x, y, f); s.zelle(x + 1, y, f); s.zelle(x, y + i % 2, f)
    s.huegel(132, 3, ['#1a0a3a', '#2e0a51', '#401a66', '#7e41ba'], kante='#d6b3f9')
    s.fig('p:3/f33_girl', 101, 126, 5, kontur='#12101f'); s.fig('h:great-detective', 25, 126, 5, kontur='#12101f'); s.fig('x:Main1241', 62, 138, 6, kontur='#12101f')
    s.text('PIXEL', 62, 18, '#ffe469', '#1f0f04', 3); s.text('PARTIES', 62, 145, '#ffe469', '#1f0f04', 2); s.glitzer([(18, 24, 3), (106, 34, 3), (20, 160, 2), (104, 142, 2)]); s.vignette(.3, '#1a0a3a'); return s


@sleeve('poison-dream', 'lila', 'ranke', 'smaragd', 'tropfen')
def _():
    # Doppelkopf: oben die Blüte, unten das Gift
    s = Szene(19, licht=(0, -1), rim='#fff8e8'); g = 87.5 + (XC - 62.5) * -.42; o = YC < g
    s.ramp(['#fae5eb', '#f8b4df', '#f174ab', '#c80480'], np.hypot(XC - 62, YC - 48) / 80, o); s.ramp(['#75f091', '#29663f', '#1a0a3a', '#08060c'], np.hypot(XC - 62, YC - 127) / 78, ~o)
    a = np.arctan2(YC - 87, XC - 62); z = (np.floor(a / 6.2832 * 28) % 2) == 0; s.leg('#ffffff', np.where(o & z, .35, 0)); s.leg('#401a66', np.where(~o & z, .4, 0))
    s.fig('p:3/c19_bloom', 62, 84, 6, schatten=0, maske=o, kontur='#5a023a'); s.fig(spr('p:3/c19_wilt')[::-1], 62, 175 + 1, 6, schatten=0, maske=~o, rim='#b3f9b8', licht=(0, 1), kontur='#08060c')
    for d, f in ((2.6, '#5a3c14'), (1.7, '#ffc61c'), (.6, '#fffbd2')): s.leg(f, (np.abs(YC - g) < d) * 1.)
    r = s.r
    for i in range(20): x, y = r.randrange(10, 116), r.uniform(12, 70); s.zelle(x, y, '#ffffff'); s.zelle(x + 1, y, '#f174ab'); s.zelle(x, y + 1, '#f174ab')
    for i in range(12): s.ring(r.uniform(12, 112), r.uniform(114, 162), r.choice((1.6, 2.6, 3.6)), '#75f091', .9)
    s.vignette(.3); return s


@sleeve('porthole', 'bronze', 'niete', 'saphir', 'zahn')
def _():
    s = Szene(7, licht=(0, -1), rim='#b6eff7')
    s.wand('ziegel', ['#08060c', '#12101f', '#14285a', '#223962', '#2d4362'], gr=(16, 8)); d = np.hypot(XC - 62, YC - 74); m = d < 45
    s.ramp(['#1ca9fd', '#1788bd', '#02398c', '#00213f'], (YC - 30) / 92, m); a = np.arctan2(YC + 10, XC - 40); s.leg('#66d9ff', np.where(m & ((np.floor(a * 9) % 2) == 0), .4 * (1 - YC / 130), 0))
    n = (linie(5, 7) - .5) * 9; s.ramp(['#02398c', '#14285a', '#00213f'], (YC - 100) / 22, m & (YC > 106 + n[None])); s.fig('c:greatmaw-shark', 64, 92, 3, maske=m, schatten=0, kontur='#00213f'); r = s.r
    for x, y in ((28, 52), (36, 44), (96, 50), (88, 42)): s.fig('p:4/f27_l85!', x, y, 2, maske=m, schatten=0, flip=x < 60)
    for i in range(14): t = r.uniform(0, 6.28); q = r.uniform(0, 40); s.ring(62 + math.cos(t) * q, 74 + math.sin(t) * q, r.choice((1.2, 2)), '#b6eff7', .9)
    k = (XC - 62) * -.7 + (YC - 74) * -.7; w = (d >= 45) & (d < 54); s.ramp(['#1f0f04', '#5a3c14', '#ca874e', '#ffd966'], .5 + k / 110 - np.abs(d - 49.5) / 14, w); s.leg('#1f0f04', ((np.abs(d - 45) < .8) | (np.abs(d - 54) < .8)) * 1.)
    for i in range(12): t = i * .5236 + .26; x, y = 62 + math.cos(t) * 49.6, 74 + math.sin(t) * 49.6; s.leg('#1f0f04', (np.hypot(XC - x, YC - y) < 2.6) * 1.); s.leg('#ffe469', (np.hypot(XC - x + .4, YC - y + .4) < 1.6) * 1.)
    s.leg('#ffffff', np.where(m & (np.abs(XC + YC * .8 - 78) < 4), .35, 0)); s.wand('dielen', ['#1f0f04', '#3a2412', '#5a3c14', '#72541d'], 146, 175, gr=8)
    s.fig('h:kit-the', 38, 166, 5, kontur='#08060c'); s.fig('p:3/b07_ds207', 88, 167, 4, kontur='#08060c'); s.vignette(.45); return s


@sleeve('pride-of-diamond', 'silber', 'glatt', 'diamant', 'kristall')
def _():
    # Fertiges Bild des Spielgestalters: hier nur auf Raster, Palette und Rahmenfamilie gebracht
    s = Szene(1); a = np.array(Image.open(os.path.join(QUELLEN, 'pride-of-diamond.png')).convert('RGB')).astype(float)
    s.c[:] = np.pad(a, ((0, 0), (16, 16), (0, 0)), 'edge')[2:352]; s.vignette(.25); return s


@sleeve('projection', 'nacht', 'zahnrad', 'amethyst', 'auge')
def _():
    s = Szene(48, licht=(0, 1), rim='#d6b3f9')
    s.himmel(['#08060c', '#12101f', '#1a0a3a', '#2e0a51', '#58238c'], 150); s.sterne(120, 120); s.wald(150, 16, '#12101f')
    s.kegel(62, 140, 62, 14, 5, 46, '#7e41ba', .75, p=.3); s.kegel(62, 140, 62, 14, 3, 30, '#b278ed', .5, p=.3)
    H_ = solide('p:4/j48_holo', .25); s.fig(H_, 62, 124, 8, schatten=0, rim='#fae5eb', dunkel=.3, glut='#a040ff', gr=5); s.leg('#d6b3f9', np.where((YC % 4 < 1) & (np.abs(XC - 62) < 34) & (YC > 30) & (YC < 124), .35, 0))
    for i, (y, b) in enumerate(((146, 34), (160, 52))): m = (YC > y) & (YC < y + 9) & (np.abs(XC - 62) < b + ((YC - y) / 9) ** 2 * 9); s.ramp(['#d6b3f9', '#7e41ba', '#401a66', '#170b28'], (YC - y) / 9 + ((XC % 4) < 1) * .2, m); s.leg('#170b28', ((YC >= y + 9) & (YC < y + 15) & (np.abs(XC - 62) < b - 4)) * 1.); 
    for x in range(26, 100, 10): s.leg('#ffc61c', ((np.abs(XC - x) < 2) & (np.abs(YC - 158) < 1.6) & (np.abs(XC - 62) < 30)) * 1.)
    s.fig('p:4/j48_proj', 62, 146, 4, schatten=0, glut='#d6b3f9', gr=4); s.vignette(.45); return s


@sleeve('prophecy-fulfilled', 'glut', 'stern', 'lava', 'auge')
def _():
    # Er hat es allen gesagt
    s = Szene(47, licht=(0, -1), rim='#ffc61c')
    s.himmel(['#08060c', '#2a0404', '#7a1900', '#cc2b00', '#ff8b1a', '#ffd966'], 140)
    for q in range(40): s.glanz(62 + q * 1.1, 46 - q * 1.5, 30 - q * .6, '#ff7d00' if q > 12 else '#ffc61c', .35)
    d = np.hypot(XC - 60, YC - 50); n = rausch(4, 9, 9); s.ramp(['#08060c', '#270d0c', '#7a1900', '#ff7d00', '#fff196'], .1 + d / 60 + (n - .5) * .9, d < 25 + (n - .5) * 5); s.strahlen(60, 50, 18, '#ffe469', .35, 120, .3, r0=26); r = s.r
    for x, y, q in ((20, 34, 2), (104, 74, 2.6), (30, 78, 1.8), (96, 24, 1.6)):
        for i in range(12): s.leg('#ffc61c' if i < 4 else '#ff491a', (np.hypot(XC - x - i * .9, YC - y + i * 1.3) < q * (1 - i / 14)) * 1.)
        s.leg('#270d0c', (np.hypot(XC - x, YC - y) < q * .7) * 1.)
    x = 0
    while x < W: b = r.randint(6, 13); h = r.randint(12, 34); s.leg('#1f0f04', ((XC >= x) & (XC < x + b) & (YC > 134 - h)) * 1.); [s.zelle(x + 1 + i * 2, 134 - h + 3 + j * 4, '#ffc61c') for i in range(b // 2 - 1) for j in range(h // 5) if r.random() < .45]; x += b
    s.flammen(16, 138, 14, 40); s.flammen(108, 138, 16, 46); s.huegel(134, 3, ['#08060c', '#1f0f04', '#270d0c', '#520a0c'], kante='#ff7d00'); s.fig('h:damus', 62, 164, 7, glut='#ff7d00', gr=3); s.funken(80); s.vignette(.4); return s


@sleeve('puppet-theater', 'rot', 'seil', 'topas', 'stern')
def _():
    # Fünf Puppen an den Fäden, oben die Hand, die sie führt
    s = Szene(3, licht=(0, -1), rim='#fff196')
    s.vorhang(0, 125, 146, ['#12101f', '#1a0a3a', '#2e0a51', '#401a66', '#58238c'], falten=13)
    s.kegel(62, 30, 62, 150, 26, 50, '#fff196', .45); s.wand('dielen', ['#3a2412', '#72541d', '#8b5b04', '#ca874e'], 144, 175, gr=7); s.leg('#fff196', np.where(np.hypot((XC - 62) / 48, (YC - 154) / 9) < 1, .5, 0))
    P = (('saras', 28, 118, 3), ('shishi', 95, 118, 3), ('brammi', 30, 162, 3), ('laki', 96, 162, 3), ('pavi', 62, 142, 3)); N = dict(saras='clever-puppet', shishi='destructive', brammi='creative-pup', laki='lucky-pup', pavi='loving-pup')
    for n, x, y, k in P:
        a = spr('c:' + N[n]); t = y - a.shape[0] * k / 2
        for q in (-6, 0, 6): s.linie(62 + (x - 62) * .55 + q * .6, 46, x + q, t + 6, '#d6b3f9', .8)
    for n, x, y, k in P: s.fig('c:' + N[n], x, y, k, schatten=0)
    s.fig('h:tri-ad-the', 62, 58, 3, schatten=0, kontur='#12101f'); m = (YC > 50) & (YC < 58); s.ramp(['#5a3c14', '#8b5b04', '#ca874e', '#ffd966'], 1 - (YC - 50) / 8, m); s.linie(0, 50, 125, 50, '#ffe469'); s.linie(0, 58, 125, 58, '#1f0f04')
    F = ['#2a0404', '#5b0102', '#a60f39', '#c0141c', '#ef2929']; s.vorhang(-8, 14, 178, F, falten=3); s.vorhang(111, 133, 178, F, falten=3); s.vignette(.4); return s


@sleeve('pyre-of-the-warband', 'knochen', 'knochen', 'lava', 'flamme')
def _():
    s = Szene(35, licht=(0, -1), rim='#ffc61c')
    s.himmel(['#08060c', '#1f0f04', '#520a0c', '#8f0000', '#cc2b00'], 130); s.sterne(20, 40); s.glanz(62, 100, 76, '#ff7d00', .7); s.wald(126, 26, '#1f0f04', art='kahl')
    for x in range(12, 120, 9): s.leg('#1f0f04', ((np.abs(XC - x) < 1.6) & (YC > 116 - (x * 7) % 9) & (YC < 134)) * 1.)
    s.huegel(130, 3, ['#1f0f04', '#3a2412', '#5a3c14', '#72541d'], kante='#c68206'); s.fig('p:6/o35_pyre', 62, 142, 5, schatten=0, glut='#cc2b00', gr=5); s.leg('#ff9a1a', np.where(np.hypot((XC - 62) / 56, (YC - 146) / 10) < 1, .5, 0))
    s.fig('p:6/o35_chaorc', 22, 150, 4) ; s.fig('p:6/o35_chaorc', 103, 150, 4, flip=True); s.fig('h:calamitusk!', 62, 168, 5, schatten=.5, kontur='#1f0f04'); s.funken(80); s.vignette(.5); return s


@sleeve('rain-singer', 'meer', 'welle', 'saphir', 'tropfen')
def _():
    s = Szene(28, licht=(1, -1), rim='#b6eff7')
    s.himmel(['#12101f', '#1a1a2e', '#2d4362', '#58238c', '#ee6474', '#ffd966'], 118); s.wolken(30, 24, ['#12101f', '#1a1a2e', '#282834', '#3e3e51'], dichte=2.2, r=(8, 15))
    s.fig('p:5/h04_tornado', 96, 122, 4, schatten=0, ton=('#223962', .2)); s.blitz(24, 38, 14, 104, ('#ffffff', '#b6eff7', '#4e77ca'), 1, 2); s.wasser(116, ['#4e77ca', '#2d4362', '#14285a', '#00213f'], .4, glitz='#b6eff7')
    for q in (8, 14, 20): s.ring(97, 122, q, '#e5f5fa', .8, q * .2, .8)
    s.ramp(['#08060c', '#1a1a2e', '#282834', '#59606e'], .9 - (YC - 146) / 24 + (rausch(6, 7, 5) - .5) * .8, YC > 150 + (np.abs(XC - 50) / 14) ** 2 * 2 + (linie(3, 5) - .5)[None] * 4)
    s.fig('p:4/f28_moana', 50, 158, 7); r = s.r
    for i in range(110): x, y = r.randrange(W), r.randrange(8, 168); l = r.randint(3, 6); s.linie(x, y, x - l * .4, y + l, '#89abdc', .7)
    for x, y in ((92, 56), (84, 44), (100, 36)): s.linie(x + 2, y - 8, x + 2, y, '#b6eff7'); s.leg('#b6eff7', (np.hypot((XC - x) / 1.6, YC - y) < 1.7) * 1.); s.linie(x + 2, y - 8, x + 5, y - 6, '#b6eff7')
    s.vignette(.45); return s


@sleeve('raise-the-minions', 'moos', 'knochen', 'smaragd', 'kreuz')
def _():
    s = Szene(41, licht=(0, -1), rim='#75f091')
    s.himmel(['#08060c', '#12101f', '#0f2412', '#1a4128', '#29663f'], 100); s.scheibe(62, 44, 24, ['#75f091', '#b3f9b8', '#e5fae7', '#ffffff'], '#20ac37', 6); s.wald(98, 34, '#0a1a04', art='kahl', dichte=.9)
    s.huegel(98, 3, ['#08060c', '#0f2412', '#18300a', '#2f4e1d', '#5b9438'], kante='#3ddc57'); s.schleier(100, 16, '#20ac37', .6)
    for x in (18, 46, 80, 108): s.leg('#08060c', (((np.abs(XC - x) < 7) & (YC > 90) & (YC < 106)) | (np.hypot(XC - x, YC - 91) < 7)) * 1.); s.ramp(['#282834', '#3e3e51', '#59606e'], .8 - (XC - x) / 14 - (YC - 90) / 40, ((np.abs(XC - x) < 6) & (YC > 90) & (YC < 106)) | (np.hypot(XC - x, YC - 91) < 6)); s.linie(x - 3, 92, x + 2, 92, '#1a1a2e'); s.linie(x - .5, 89, x - .5, 97, '#1a1a2e')
    for k, x, y, g in (('p:3/g41_skel_c', 62, 116, 3), ('p:3/g41_skel_a', 26, 134, 4), ('p:3/g41_skel_b', 99, 134, 4)): 
        s.glanz(x, y - 4, 22, '#3ddc57', .8, ry=10); s.fig(k, x, y, g, schatten=0); m = np.hypot((XC - x) / (g * 5), (YC - y - 1) / 5) < 1; s.ramp(['#1f0f04', '#3a2412', '#5a3c14'], .5 + (rausch(x, 3, 3) - .5) * 1.4, m & (YC > y - 2))
    s.fig('p:3/g41_necro', 62, 178, 7, schatten=0, kontur='#08060c', glut='#20ac37', gr=3); r = s.r
    for i in range(50): x, y = r.randrange(10, 114), r.randrange(60, 160); s.zelle(x, y, '#75f091'); s.zelle(x, y + 1, '#20ac37')
    s.vignette(.5); return s


@sleeve('rampart-of-deri', 'eisen', 'ziegel', 'lava', 'raute')
def _():
    # Hinter der Mauer steht jemand, der nicht weicht
    s = Szene(41, licht=(0, -1), rim='#ffd966')
    s.wand('fels', ['#08060c', '#1f0f04', '#270d0c', '#520a0c', '#5a3c14'], 0, 130); s.glanz(62, 120, 90, '#ff7d00', .8)
    for x, b in ((20, 5), (106, 6), (92, 3)): n = rausch(int(x), 4, 9); s.ramp(['#cc2b00', '#ff7d00', '#ffc61c', '#fff196'], .4 + (n - .5) * 1.4 - np.abs(XC - x) / b * .3, (np.abs(XC - x - np.sin(YC / 9) * 1.5) < b) & (YC < 140))
    s.fig('p:3/c14_brewer', 34, 62, 3, schatten=0); s.leg('#1f0f04', ((np.abs(XC - 36) < 26) & (np.abs(YC - 64) < 2.5)) * 1.); s.linie(10, 62, 62, 62, '#ca874e'); s.fig('p:6/o41_ext', 88, 74, 3, schatten=0)
    s.fig('h:layn', 62, 154, 7, schatten=0, kontur='#08060c')
    m = YC > 150; s.wand('quader', ['#08060c', '#282834', '#3e3e51', '#59606e', '#929292'], 150, 175, gr=(18, 8))
    for x in (8, 117): z = (np.abs(XC - x) < 11) & (YC > 128) & (YC < 151); s.ramp(['#282834', '#3e3e51', '#59606e', '#929292'], .9 - (YC - 128) / 34, z); s.linie(x - 11, 128, x + 10, 128, '#d2d2db'); s.linie(x + 10, 128, x + 10, 150, '#08060c'); s.linie(x - 11, 128, x - 11, 150, '#08060c')
    s.linie(0, 150, 125, 150, '#d2d2db'); s.funken(60); s.vignette(.4); return s


@sleeve('red-tide', 'rot', 'welle', 'rubin', 'tropfen')
def _():
    s = Szene(15, licht=(0, -1), rim='#ff8566')
    s.himmel(['#08060c', '#2a0404', '#5b0102', '#a60f39', '#e94e53'], 116); s.scheibe(62, 62, 40, ['#a60f39', '#e94e53', '#ff8566', '#ffd966'], '#c80000', 8); s.wolken(26, 9, ['#2a0404', '#5b0102', '#780014'], x1=40, r=(4, 9)); s.wolken(36, 8, ['#2a0404', '#5b0102', '#780014'], x0=88, r=(4, 8))
    s.fig('h:siphem!', 62, 150, 6, schatten=0, kontur='#2a0404')
    for i, y in enumerate((116, 130, 144, 158)):
        g = y + 4 * np.sin((np.arange(W) + i * 13) / (9 + i)) + 2 * np.sin(np.arange(W) / 4 + i) + (np.maximum(0, 1 - np.abs(np.arange(W) - 62) / 44) * (34 - i * 16) if i < 2 else 0); m = YC > g[None]; v = np.ones(W, bool)
        s.ramp(['#e94e53', '#c0141c', '#780014', '#2a0404'], (YC - g) / 22 + (rausch(i + 3, 7, 3) - .5) * .4, m); s.leg('#f9b3b3', np.where((np.abs(YC - g[None] - .5) < 1) & v[None], .95, 0))
    s.blasen(12, ('#780014', '#ff6666', '#f9b3b3'), y=(130, 165)); s.vignette(.45); return s


@sleeve('rift-over-earth', 'nacht', 'stern', 'rubin', 'auge')
def _():
    s = Szene(16, licht=(0, -1), rim='#7fdfff')
    s.himmel(['#08060c', '#12101f', '#1a0a3a', '#2e0a51', '#14285a'], 175); s.sterne(150, 150); n = rausch(8, 30, 20, 4); s.leg('#58238c', np.where(n > .55, (n - .55) * 2.4, 0)); s.leg('#a60f39', np.where(n > .66, (n - .66) * 3, 0))
    d = np.hypot(XC - 62, YC - 262); s.glanz(62, 262, 134, '#1ca9fd', 1, .5); q = rausch(3, 20, 11, 4); m = d < 116; s.ramp(['#02398c', '#0a65ed', '#1ca9fd', '#7fdfff'], .1 + (116 - d) / 70 * -.2 + .5 + (q - .5) * .4, m); s.ramp(['#1a4128', '#29663f', '#5b9438', '#89f12d'], .4 + (q - .5) * 2, m & (q > .54)); s.leg('#ffffff', np.where(m & (rausch(9, 24, 5, 3) > .62), .85, 0)); s.leg('#e5f5fa', (np.abs(d - 116) < 1) * 1.)
    s.glanz(62, 74, 64, '#c80000', .6)
    for a, b in ((14, 20), (110, 16), (8, 104), (118, 108), (62, 6)): s.blitz(62, 74, a, b, ('#ffd966', '#ff1a1a', '#780000'), 1, 1, zack=8)
    s.fig('h:argos', 62, 144, 2, schatten=0, rim='#ff1a1a', rst=.7, glut='#780014', gr=4); s.vignette(.35); return s


@sleeve('rise-of-the-phoenix', 'gold', 'flamme', 'lava', 'flamme')
def _():
    s = Szene(31, licht=(0, 1), rim='#fffbd2')
    s.himmel(['#5a023a', '#a60f39', '#ff491a', '#ff9a1a', '#ffe469'], 170); s.strahlen(62, 74, 28, '#ffe469', .5, 130, .5); s.glanz(62, 74, 56, '#fffbd2', .85); s.wolken(150, 20, ['#a60f39', '#ee6428', '#ff9b3a', '#ffd966'], dichte=1.7, r=(7, 13))
    s.flammen(62, 176, 34, 84); s.flammen(40, 176, 18, 54); s.flammen(86, 176, 18, 56); s.fig('p:3/e31_mary', 62, 112, 3, schatten=0, kontur='#8f0000', rim=None)
    for x, y, f in ((24, 128, 0), (100, 122, 1), (30, 30, 0), (98, 28, 1)): s.fig('p:3/e31_firebird!', x, y, 3, flip=bool(f), schatten=0, kontur='#8f0000')
    s.funken(80); s.vignette(.3, '#520a0c'); return s


@sleeve('root-of-all-presents', 'holz', 'seil', 'rubin', 'stern')
def _():
    s = Szene(23, licht=(0, -1), rim='#ffd966')
    s.himmel(['#08060c', '#12101f', '#14285a', '#223962', '#405f8c'], 130); s.sterne(60, 70); s.glanz(62, 88, 70, '#8f0000', .6); s.glanz(62, 88, 46, '#ff8b1a', .35)
    s.wald(128, 46, '#14285a', kante='#89abdc'); s.wald(136, 26, '#0f2412', kante='#b4cff8'); s.huegel(134, 4, ['#4e77ca', '#89abdc', '#b4cff8', '#e5edfa', '#ffffff'], kante='#ffffff', tiefe=50)
    s.fig('p:4/e23_root', 62, 154, 4, kontur='#08060c'); g = spr('p:4/e23_gifts'); s.fig('p:4/e23_gifts', 62, 170, 3, schatten=.4); s.schnee(110); s.vignette(.45); return s


@sleeve('rotten-mastermind', 'rot', 'ranke', 'topas', 'auge')
def _():
    # Audienz: sie steht, er sitzt
    s = Szene(35, licht=(0, -1), rim='#ffd966')
    s.wand('quader', ['#08060c', '#12101f', '#2a0404', '#3a2412'], 0, 118, gr=(18, 10)); s.glanz(62, 66, 60, '#8f0000', .75); s.fliesen(116, ['#08060c', '#2a0404', '#520a0c', '#780014'], schach=True)
    m = (np.abs(XC - 62) < 13 + (YC - 104) * .3) & (YC > 104); s.ramp(['#a60f39', '#8f0000', '#5b0102'], (YC - 104) / 70, m); s.leg('#ffc61c', (np.abs(np.abs(XC - 62) - 12 - (YC - 104) * .3) < 1) * (YC > 104) * 1.)
    s.fig('p:3/a02_throne', 62, 108, 5, ton=('#2a0404', .3)); s.fig('p:3/f35_mithuru', 62, 104, 5, schatten=0)
    for x in (16, 109):
        s.linie(x, 72, x, 122, '#c68206', 1, 2); s.linie(x - 6, 74, x + 7, 74, '#c68206', 1, 2)
        for q in (-6, 0, 7): s.leg('#fff8e8', ((np.abs(XC - x - q - .5) < 1.2) & (YC > 66) & (YC < 74)) * 1.); s.glanz(x + q, 62, 12, '#ff9a1a', .8); s.leg('#ffe469', (np.hypot((XC - x - q - .5) / 1.2, (YC - 62.5) / 3) < 1) * 1.)
    s.fig('p:3/f35_celia', 62, 180, 6, schatten=0, kontur='#08060c'); s.vignette(.6); return s


@sleeve('sakura-mirror', 'rosa', 'maeander', 'amethyst', 'blume')
def _():
    # Der Teich zeigt nicht den, der davor steht
    s = Szene(44, licht=(0, -1), rim='#fae5eb')
    s.himmel(['#58238c', '#b278ed', '#f174ab', '#f8b4df', '#fff8e8'], 92); s.scheibe(62, 50, 26, ['#ffd966', '#fff8e8', '#ffffff'], '#fff8e8'); s.berge(88, 16, ['#7e41ba', '#b278ed', '#d6b3f9'], welle=26)
    for x, y, q in ((6, 34, 28), (24, 22, 16), (120, 32, 28), (100, 20, 16)): s.wolken(y, 22, KIRSCH, x0=x - q, x1=x + q, r=(5, 10), dichte=3)
    for x in (12, 114): s.linie(x, 44, x, 92, '#3a2412', 1, 4)
    s.huegel(87, 1, ['#1a4128', '#29663f', '#5b9438'], kante='#89f12d'); s.fig('p:6/o44_champion', 62, 92, 5, schatten=0, kontur='#12101f')
    m = YC > 92; s.ramp(['#7e41ba', '#401a66', '#170b28', '#08060c'], (YC - 92) / 80, m); s.leg('#fae5eb', (np.abs(YC - 92.5) < 1) * 1.); s.scheibe(62, 134, 24, ['#5b0102', '#a60f39', '#e94e53'], '#a60f39')
    s.fig(spr('p:6/o44_tengu')[::-1], 62, 170, 5, schatten=0, rim='#ff8566', licht=(0, 1), kontur='#08060c')
    for y in range(96, 170, 4): s.leg('#b278ed', np.where((np.abs(YC - y - .5) < .6) & (rausch(y, 16, 200, 1) > .62), .6, 0))
    s.blaetter(50, ('#c80480', '#f174ab', '#f8b4df', '#fae5eb')); s.vignette(.35); return s


@sleeve('salt-squall', 'eisen', 'schuppe', 'rubin', 'kristall')
def _():
    # Aufbau der ersten Fassung (Vorbild des Spielgestalters): Echo groß im Sturm, der Salzwurm im Dunst dahinter
    s = Szene(49, licht=(0, -1), rim='#fff8e8')
    s.himmel(['#282834', '#3e3e51', '#59606e', '#7e7d9b', '#c8a0a8', '#e2d8cb'], 100)
    s.fig('s:salt-worm', 66, 100, 2, schatten=0, ton=('#7e7d9b', .3), rim='#d2d2db', rst=.4)
    s.schleier(92, 14, '#d2d2db', .8); s.berge(98, 7, ['#929292', '#b9b9b9', '#d2d2db'], welle=16); s.huegel(97, 2, ['#808898', '#929292', '#b9b9b9', '#d2d2db', '#ffffff'], kante='#ffffff', tiefe=60); s.rippel(102, ('#929292', '#ffffff'), st=.8)
    s.fig('s:salt-shark', 100, 122, 2, flip=True, schatten=0, kontur=None); s.fig('s:salt-shark', 22, 134, 2, schatten=0)
    s.huegel(140, 4, ['#59606e', '#808898', '#b9b9b9', '#d2d2db'], kante='#ffffff', tiefe=40); s.rippel(145, ('#808898', '#ffffff'), st=.7)
    s.fig('s:echo-child-of-the-salt-dunes!', 62, 162, 8, kontur='#1f0f04'); r = s.r
    for i in range(46):
        x, y, l = r.randrange(-10, W), r.randrange(10, 168), r.randint(5, 18)
        for j in range(l):
            if (j * 7 + i) % 5 or j < l * .6: s.zelle(x + j, y + j // 9, '#ffffff', .9)
    s.vignette(.35, '#1a1a2e'); return s
