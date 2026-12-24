# -*- coding: utf-8 -*-
from lib import *
from register import sleeve


def saeule(s, x, b, y0, y1, farben, kante='#d2d2db'):
    """Runde Säule mit Basis und Kapitell."""
    m = (np.abs(XC - x) < b) & (YC > y0) & (YC < y1); s.ramp(farben, .95 - np.abs(XC - x + b * .3) / b * .8, m)
    for y in (y0, y1 - 4): k = (np.abs(XC - x) < b + 2) & (YC > y) & (YC < y + 4); s.ramp(farben, .95 - np.abs(XC - x + b * .3) / b * .7, k); s.linie(x - b - 2, y, x + b + 1, y, kante)


def kerze(s, x, y, h=8, r=14):
    s.leg('#fff8e8', ((np.abs(XC - x) < 1.6) & (YC > y - h) & (YC < y)) * 1.); s.glanz(x, y - h - 3, r, '#ff9a1a', .75); s.leg('#ffe469', (np.hypot((XC - x) / 1.5, (YC - y + h + 3) / 3.2) < 1) * 1.)


@sleeve('sandtrap-oasis', 'gold', 'welle', 'topas', 'zahn')
def _():
    # Die Knochenschlange wartet genau zwischen Karawane und Wasser
    s = Szene(37, licht=(1, -1), rim='#fffbd2')
    s.himmel(['#0a65ed', '#1ca9fd', '#7fdfff', '#fff8e8'], 74); s.scheibe(98, 32, 13, ['#ffe469', '#fffbd2', '#ffffff'], '#fffbd2'); s.berge(70, 10, ['#d1a148', '#e0c085', '#ffd966'], welle=30)
    s.huegel(66, 4, ['#8b5b04', '#c68206', '#d1a148', '#ffd966', '#fff196'], kante='#fffbd2', tiefe=90); s.rippel(74, ('#c68206', '#fff196'))
    s.leg('#5b9438', (np.hypot((XC - 98) / 25, (YC - 84) / 8) < 1) * 1.); m = np.hypot((XC - 98) / 21, (YC - 85) / 6) < 1; s.ramp(['#7fdfff', '#1ca9fd', '#0a65ed'], (YC - 79) / 12, m)
    for x, y, f in ((84, 80, 0), (112, 82, 1)):
        for i in range(24): s.leg('#8b5b04' if i % 4 else '#5a3c14', ((np.abs(XC - x - (i / 12) ** 2 * (1 - 2 * f)) < 1.6) & (np.abs(YC - y + i) < .6)) * 1.)
        tx = x + 4 * (1 - 2 * f)
        for w in (-2.9, -2.3, -1.6, -.8, -.2, .3):
            for i in range(12): px, py = tx + math.cos(w) * i, y - 24 + math.sin(w) * i * .7 + (i / 5) ** 2; s.leg('#29663f' if i % 3 else '#5b9438', (np.hypot(XC - px, YC - py) < 1.6) * 1.)
    for i in range(5): m = np.hypot((XC - 50) / (44 - i * 8), (YC - 128) / (17 - i * 3.2)) < 1; s.leg(('#c68206', '#8b5b04', '#72541d', '#5a3c14', '#3a2412')[i], m * 1.)
    s.fig('h:bakhm', 48, 130, 3, schatten=0, kontur='#3a2412', flip=True); m = (np.hypot((XC - 50) / 26, (YC - 131) / 8) < 1) & (YC > 126 + 2 * np.sin(XC / 3)); s.ramp(['#8b5b04', '#c68206', '#d1a148'], .5 + (rausch(4, 4, 3) - .5), m)
    s.fig('p:6/o37_camel', 90, 164, 3, flip=True); s.vignette(.3, '#3a2412'); return s


@sleeve('scribe-of-souls', 'gold', 'maeander', 'smaragd', 'auge')
def _():
    s = Szene(32, licht=(1, -1), rim='#ffe469')
    s.wand('quader', ['#1f0f04', '#3a2412', '#5a3c14', '#72541d', '#8b5b04'], 0, 140, gr=(15, 8)); s.glanz(62, 58, 58, '#29663f', .7); s.glanz(62, 120, 60, '#c68206', .5)
    for k, x, y, g in (('c:soul-shard-sekhem', 30, 64, 2), ('c:soul-shard-ba', 62, 46, 2), ('c:soul-shard-khet', 95, 64, 2)):
        s.fig(solide(k, .3), x, y, g, schatten=0, glut='#75f091', gr=5, rim=None)
    s.fliesen(136, ['#3a2412', '#5a3c14', '#8b5b04', '#c68206'], schach=True); s.fig('p:6/o32_statue', 16, 142, 5, flip=True); s.fig('p:6/o32_statue', 109, 142, 5)
    s.fig('h:thep', 60, 164, 7, kontur='#1f0f04'); r = s.r
    for i in range(40): t = i / 40; x = 76 + math.sin(t * 9) * 12 * t; s.zelle(x, 118 - t * 60, '#b3f9b8'); s.zelle(x + 1, 118 - t * 60, '#3ddc57')
    s.vignette(.5, '#1f0f04'); return s


@sleeve('searing-grace', 'gold', 'flamme', 'rubin', 'stern')
def _():
    s = Szene(1, licht=(0, -1), rim='#fffbd2')
    s.himmel(['#520a0c', '#a60f39', '#ff491a', '#ff9a1a', '#ffe469'], 150); s.strahlen(62, 86, 26, '#ffe469', .5, 130, .5); s.glanz(62, 86, 58, '#fffbd2', .9)
    for r in (40, 46): s.ring(62, 86, r, '#fffbd2' if r < 45 else '#c68206', 2)
    for i in range(12): a = i * .5236; x, y = 62 + math.cos(a) * 43, 86 + math.sin(a) * 43; s.leg('#8f0000', (np.abs(XC - x) + np.abs(YC - y) < 3.6) * 1.); s.leg('#ffe469', (np.abs(XC - x) + np.abs(YC - y) < 2.2) * 1.)
    for x, h in ((12, 46), (26, 32), (98, 32), (112, 48), (44, 20), (80, 20)): s.flammen(x, 178, 11, h)
    s.huegel(146, 2, ['#520a0c', '#8f0000', '#cc2b00', '#ff7d00'], kante='#ffe469'); s.fig('h:nao', 62, 154, 7, kontur='#520a0c'); s.funken(70); s.vignette(.3, '#520a0c'); return s


@sleeve('severed-spell', 'nacht', 'glatt', 'amethyst', 'kreuz')
def _():
    # Der Zauber endet genau an der Klinge
    s = Szene(30, licht=(-1, 0), rim='#ff9a1a')
    s.wand('quader', ['#08060c', '#12101f', '#1a1a2e', '#282834'], 0, 145, gr=(20, 10)); s.fliesen(140, ['#08060c', '#1a1a2e', '#282834', '#3e3e51']); g = 88 + (XC - 40) * 1.6
    n = linie(4, 9)[None]; b = 13 - XC * .05; d = np.abs(YC - 107 + (n - .5) * 6); t = d / b
    m = (XC < 22) & (t < 1); s.glanz(30, 107, 52, '#cc2b00', .85); s.ramp(['#fffbd2', '#ffe469', '#ff9a1a', '#ff491a', '#8f0000'], t + (rausch(9, 9, 3) - .5) * .5, m)
    for si in (-1, 1): # die zwei Hälften des zerteilten Zaubers
        c = 107 + si * (5 + np.maximum(0, XC - 20) * .85); w = 11 * np.clip(1 - (XC - 20) / 84, 0, 1); q = np.abs(YC - c + (n - .5) * 5) / np.maximum(w, .1); s.ramp(['#fffbd2', '#ffc61c', '#ff7d00', '#cc2b00', '#520a0c'], q + (rausch(5, 7, 3) - .5) * .5, (XC >= 20) & (q < 1) & (XC < 110))
    s.fig('h:null-the', 72, 156, 5, kontur='#08060c', glut='#7e41ba', gr=3); s.funken(50, x=(8, 118), y=(30, 130)); s.vignette(.45); return s


@sleeve('shield-shrine', 'jade', 'bambus', 'rubin', 'blatt')
def _():
    s = Szene(4, licht=(0, -1), rim='#fff8e8')
    s.himmel(['#29663f', '#5b9438', '#b3f9b8', '#fff8e8'], 130); s.glanz(62, 66, 60, '#fffbd2', .8); r = s.r
    for x in list(range(4, 125, 8)):
        x += r.randint(-2, 2); f = r.choice((['#0f2412', '#1a4128', '#29663f'], ['#1a4128', '#29663f', '#5b9438'])); m = np.abs(XC - x) < r.choice((1.6, 2.4)); s.ramp(f, .9 - (XC - x + 2.4) / 5, m & (YC < 134)); s.leg('#08060c', np.where(m & ((YC + x * 5) % 17 < 1) & (YC < 134), .8, 0))
    F = ['#2a0404', '#780014', '#c0141c', '#ef2929', '#ff8566']
    for x in (22, 102): s.ramp(F, .9 - np.abs(XC - x + 1.5) / 5, (np.abs(XC - x) < 4) & (YC > 40) & (YC < 140))
    q = ((XC - 62) / 58) ** 2 * 5; s.ramp(F, .9 - (YC - 28 + q) / 9, (YC > 28 - q) & (YC < 36 - q)); s.ramp(['#12101f', '#3e3e51'], .9 - (YC - 24 + q) / 5, (YC > 24 - q) & (YC < 28 - q)); s.ramp(F, .8 - (YC - 50) / 6, (YC > 48) & (YC < 54) & (np.abs(XC - 62) < 48))
    s.huegel(132, 2, ['#0f2412', '#1a4128', '#29663f', '#5b9438'], kante='#b3f9b8')
    for y, b, h in ((126, 34, 9), (135, 42, 12)): m = (np.abs(XC - 62) < b) & (YC > y) & (YC < y + h); s.ramp(['#3e3e51', '#59606e', '#929292', '#d2d2db'], 1 - (YC - y) / h * .7 + (rausch(b, 6, 4) - .5) * .4, m); s.linie(62 - b, y, 61 + b, y, '#ffffff')
    s.fig('p:6/o04_shield', 62, 126, 5, schatten=0, glut='#ffe469', gr=5, kontur='#520a0c'); s.fig('p:6/o04_xiong', 62, 168, 4, kontur='#0f2412'); s.blaetter(24, ('#29663f', '#5b9438', '#89f12d')); s.vignette(.4, '#0a1a04'); return s


@sleeve('silken-descent', 'lila', 'seil', 'amethyst', 'auge')
def _():
    s = Szene(11, licht=(0, -1), rim='#d6b3f9')
    s.himmel(['#08060c', '#170b28', '#1a0a3a', '#2e0a51', '#401a66'], 175); s.glanz(62, 70, 60, '#7e41ba', .7); s.wald(150, 40, '#08060c', art='kahl')
    c = (62, 62); P = [(math.cos(i * .5236 + .1), math.sin(i * .5236 + .1)) for i in range(12)]
    for a, b in P: s.linie(c[0], c[1], c[0] + a * 90, c[1] + b * 90, '#7e7d9b', .9)
    for q in range(10, 86, 9):
        for i in range(12): a, b = P[i], P[(i + 1) % 12]; mx, my = (a[0] + b[0]) / 2 * .9, (a[1] + b[1]) / 2 * .9; s.linie(c[0] + a[0] * q, c[1] + a[1] * q, c[0] + mx * q, c[1] + my * q, '#89abdc', .8); s.linie(c[0] + mx * q, c[1] + my * q, c[0] + b[0] * q, c[1] + b[1] * q, '#89abdc', .8)
    s.linie(63, 0, 63, 60, '#ffffff', 1, 2); s.fig('h:alleria!', 62, 122, 6, schatten=0, kontur='#08060c', glut='#7e41ba', gr=4)
    for k, x, y in (('c:diamond-spider', 24, 150), ('c:cute-spider', 101, 152), ('c:jumper-spider', 62, 160)): s.linie(x, 0, x, y - 16, '#b4cff8', .9); s.fig(k, x, y, 3, schatten=0, kontur='#08060c', hell=.12)
    s.vignette(.45); return s


@sleeve('sirens-song', 'meer', 'welle', 'perle', 'tropfen')
def _():
    # Oben hört er zu, unten liegt, wer schon zugehört hat
    s = Szene(9, licht=(0, -1), rim='#b6eff7')
    s.himmel(['#08060c', '#14285a', '#223962', '#405f8c'], 96); s.sterne(60, 70); s.scheibe(98, 28, 12, ['#e5edfa', '#fff8e8', '#ffffff'], '#89abdc', 3)
    s.wasser(94, ['#4e77ca', '#2d4362', '#14285a', '#00213f', '#08060c'], .35, glitz='#b6eff7'); s.kegel(98, 96, 60, 175, 5, 26, '#4e77ca', .4)
    m = YC > 44 + np.abs(XC - 34) * .9 + (linie(3, 5) - .5)[None] * 10; m &= YC < 112 + (linie(6, 7) - .5)[None] * 8; s.ramp(['#08060c', '#1a1a2e', '#2d4362', '#59606e'], .8 - (YC - 50) / 90 - (XC - 24) / 130 + (rausch(5, 6, 5) - .5) * .8, m & (XC < 74))
    s.fig('p:3/b09_ds325', 36, 78, 4, schatten=0, hell=.12, kontur='#08060c')
    s.fig('p:3/b09_gw559', 97, 108, 3, schatten=0, kontur='#08060c'); m = YC > 101 + np.sin(XC / 3) * .8; s.leg('#223962', np.where(m & (np.abs(XC - 97) < 20) & (YC < 112), .9, 0)); s.linie(78, 101, 116, 101, '#b6eff7'); s.fig('p:3/b09_ds320', 58, 158, 5, schatten=0, hell=.1, ton=('#14285a', .15))
    for x, y, f in ((64, 44, '#b278ed'), (72, 62, '#ffe469'), (84, 52, '#66ff71'), (80, 74, '#ff8566')): s.linie(x + 2, y - 8, x + 2, y, f, 1, 1); s.leg(f, (np.hypot((XC - x) / 2.2, (YC - y) / 1.8) < 1) * 1.); s.linie(x + 2, y - 8, x + 6, y - 5, f)
    s.blasen(16, ('#4e77ca', '#b6eff7', '#ffffff'), y=(120, 165)); s.vignette(.45, '#00213f'); return s


@sleeve('skulltop-storm', 'knochen', 'knochen', 'saphir', 'stern')
def _():
    s = Szene(6, licht=(-1, -1), rim='#b6eff7')
    s.himmel(['#08060c', '#12101f', '#14285a', '#223962', '#4e77ca'], 175); s.wolken(28, 26, ['#12101f', '#1a1a2e', '#282834', '#3e3e51'], dichte=2, r=(8, 15))
    s.blitz(16, 30, 24, 96, ('#ffffff', '#b6eff7', '#4e77ca'), 1, 2); s.blitz(112, 26, 102, 90, ('#ffffff', '#b6eff7', '#4e77ca'), 1, 2); s.berge(120, 30, ['#14285a', '#223962', '#2d4362'], zacken=9, welle=22)
    s.fig('p:6/o06_skulltop', 62, 146, 4, schatten=0, kontur='#12101f'); s.wolken(142, 22, ['#2d4362', '#59606e', '#89abdc', '#e5edfa'], dichte=1.8, r=(7, 13)); s.fig('p:6/o06_zi', 28, 166, 3, kontur='#12101f'); s.regen(60); s.vignette(.45); return s


@sleeve('slime-drive', 'moos', 'seil', 'topas', 'stern')
def _():
    # Viehtrieb im Abendrot
    s = Szene(42, licht=(0, -1), rim='#ffe469')
    s.himmel(['#401a66', '#a60f39', '#ff7d00', '#ffd966'], 74); s.scheibe(62, 60, 20, ['#ff9a1a', '#ffe469', '#fffbd2'], '#ffe469'); s.berge(72, 14, ['#2e0a51', '#58238c', '#a60f39'], welle=24)
    s.huegel(70, 3, ['#1a4128', '#29663f', '#5b9438', '#89f12d'], kante='#ffe469', tiefe=110); m = np.abs(XC - 62 - 8 * np.sin(YC / 18)) < 7 + (YC - 70) * .42; s.ramp(['#8b5b04', '#c68206', '#d1a148', '#e0c085'], .5 + (rausch(3, 9, 4) - .5) * 1.3, m & (YC > 72)); s.gras(90, ('#1a4128', '#89f12d'), n=60)
    s.fig('p:3/g42_rancher', 62, 104, 4, kontur='#1f0f04')
    for k, x, y, g in (('cloudy', 34, 96, 2), ('hardy', 96, 98, 2), ('fiery', 26, 124, 3), ('icy', 99, 126, 3), ('sparky', 32, 158, 4), ('shiny', 62, 140, 4), ('slimy', 94, 162, 4)): s.fig('p:3/g42_' + k, x, y, g, kontur='#12101f')
    s.vignette(.35); return s


@sleeve('smog-drill', 'eisen', 'zahnrad', 'lava', 'rad')
def _():
    s = Szene(40, licht=(0, -1), rim='#ffd966')
    s.himmel(['#282834', '#3e3e51', '#7c6f56', '#b29466', '#ffc61c'], 82); s.wolken(24, 22, ['#1a1a2e', '#282834', '#3e3e51', '#59606e'], dichte=2, r=(8, 14)); r = s.r
    for x, h, b in ((14, 40, 8), (34, 26, 7), (92, 30, 7), (112, 46, 8)): s.leg('#12101f', ((np.abs(XC - x) < b) & (YC > 82 - h + b * 2)) * 1.); s.leg('#12101f', ((np.abs(XC - x) < 2.6) & (YC > 82 - h) & (YC < 90)) * 1.); s.glanz(x, 80 - h, 9, '#ff7d00', .6); [s.zelle(x - 4 + i * 3, 74 + j * 4, '#ffc61c') for i in range(4) for j in range(3) if r.random() < .5]
    s.wand('fels', ['#1f0f04', '#3a2412', '#5a3c14', '#72541d'], 84, 175); s.linie(0, 84, 125, 84, '#ca874e', 1, 2)
    m = (np.abs(XC - 62) < 40 - (YC - 84) * .32) & (YC > 86); s.leg('#08060c', m * .95); s.glanz(62, 162, 42, '#ff7d00', .85)
    s.fig('p:6/o40_drill', 62, 162, 5, schatten=0, rim='#ffc61c', licht=(0, 1), hell=.12); s.fig('h:victorica', 62, 90, 4, kontur='#12101f'); s.fig('p:6/o40_spewer', 22, 88, 3); s.fig('p:6/o40_spewer', 103, 88, 3, flip=True)
    for i in range(40): a = r.uniform(3.5, 5.9); q = r.uniform(6, 34); s.zelle(62 + math.cos(a) * q, 164 + math.sin(a) * q * .7, r.choice(('#ff7d00', '#ffc61c', '#ca874e')))
    s.vignette(.4); return s


@sleeve('snipers-ledge', 'holz', 'maser', 'smaragd', 'blatt')
def _():
    s = Szene(33, licht=(1, -1), rim='#ffd966')
    s.himmel(['#170b28', '#401a66', '#a60f39', '#ee6428', '#ffd966'], 150); s.sterne(30, 40); s.scheibe(92, 84, 17, ['#ff9a1a', '#ffe469', '#fffbd2'], '#ffe469'); s.wolken(54, 7, ['#58238c', '#a60f39', '#ee6428'], x0=60, r=(4, 8)); s.berge(118, 26, ['#58238c', '#a60f39', '#ee6428'], welle=34); s.wald(134, 20, '#2e0a51'); s.wald(150, 26, '#170b28')
    m = (YC > 142 + np.maximum(0, XC - 82) * 1.6 + (linie(2, 6) - .5)[None] * 4); s.ramp(['#08060c', '#1f0f04', '#3a2412', '#5a3c14', '#8b5b04'], .75 - (YC - 142) / 44 + (rausch(8, 7, 5) - .5) * .9, m); s.leg('#89f12d', np.where(m & (YC < 145 + (XC % 3)) & (XC < 88), 1, 0)); s.leg('#29663f', np.where(m & (YC >= 145) & (YC < 149 + (XC * 7 % 4)) & (XC < 86), 1, 0))
    s.fig('h:bow-sniper-darge', 50, 146, 7, kontur='#1f0f04'); s.blaetter(14, ('#5b9438', '#ffc61c')); s.vignette(.4); return s


@sleeve('specimen-wing', 'silber', 'niete', 'rubin', 'tropfen')
def _():
    # Ausstellungsstück und Aufseher sind dasselbe
    s = Szene(28, licht=(0, -1), rim='#7fdfff')
    s.wand('quader', ['#08060c', '#12101f', '#1a1a2e', '#282834', '#3e3e51'], gr=(22, 12)); s.glanz(62, 60, 66, '#02398c', .8); s.fig('p:6/o28_nero', 62, 112, 3, schatten=0, kontur='#08060c')
    m = (XC > 12) & (XC < 113) & (YC > 88) & (YC < 160); s.ramp(['#1ca9fd', '#1788bd', '#02398c', '#00213f'], (YC - 88) / 74 + (rausch(3, 20, 9) - .5) * .3, m); s.kegel(40, 80, 34, 160, 4, 14, '#7fdfff', .5); s.kegel(88, 80, 96, 160, 4, 14, '#7fdfff', .5)
    s.fig('p:6/o28_infected', 62, 154, 2, schatten=0, kontur='#00213f'); s.blasen(20, ('#1788bd', '#7fdfff', '#ffffff'), y=(94, 154))
    s.leg('#ffffff', np.where(m & ((np.abs(XC + YC * .7 - 100) < 3) | (np.abs(XC + YC * .7 - 109) < 1)), .3, 0))
    for y, h in ((85, 6), (157, 6)): k = (YC > y) & (YC < y + h) & (np.abs(XC - 62) < 53); s.ramp(['#282834', '#59606e', '#929292', '#d2d2db'], 1 - (YC - y) / h * .8, k); s.linie(10, y, 114, y, '#ffffff')
    for x in (10, 111): k = (XC > x) & (XC < x + 4) & (YC > 90) & (YC < 158); s.ramp(['#282834', '#59606e', '#929292', '#d2d2db'], .9 - (XC - x) / 5, k)
    s.fliesen(162, ['#12101f', '#282834', '#3e3e51', '#59606e']); s.vignette(.4); return s


@sleeve('spellstorm', 'nacht', 'stern', 'rubin', 'kristall')
def _():
    s = Szene(45, licht=(0, -1), rim='#ffd966')
    s.himmel(['#08060c', '#170b28', '#2e0a51', '#58238c'], 175); s.sterne(60, 120); s.glanz(62, 92, 70, '#ff491a', .7)
    for i, (x, y) in enumerate(((22, 32), (102, 30), (18, 94), (108, 98), (62, 20))): s.fig('p:6/o45_burst', x, y + 16, 2 if i % 2 else 3, schatten=0, rim=None); 
    P = (('#ff491a', '#ffe469'), ('#1ca9fd', '#ffffff'), ('#3ddc57', '#e5fae7'), ('#c80480', '#fae5eb'), ('#a040ff', '#ffffff'), ('#ffc61c', '#ffffff')); r = s.r
    for i in range(18):
        a = r.uniform(0, 6.28); q = r.uniform(44, 74); x, y = 62 + math.cos(a) * q, 92 + math.sin(a) * q * 1.1; f, h = P[i % 6]
        for j in range(13): s.leg(f, (np.hypot(XC - x - math.cos(a) * j, YC - y - math.sin(a) * j) < 2.2 * (1 - j / 14)) * 1.)
        s.leg(h, (np.hypot(XC - x, YC - y) < 1.4) * 1.)
    s.huegel(150, 4, ['#08060c', '#1a0a3a', '#2e0a51', '#401a66'], kante='#ff7d00'); s.fig('h:chaos-diamond', 62, 158, 4, kontur='#08060c', glut='#7e41ba', gr=3); s.vignette(.4); return s


@sleeve('spider-nest', 'stein', 'ranke', 'rubin', 'auge')
def _():
    s = Szene(4, licht=(0, -1), rim='#89abdc')
    s.wand('fels', ['#08060c', '#12101f', '#1a1a2e', '#282834', '#3e3e51']); s.glanz(62, 84, 62, '#59606e', .7); c = (62, 84); P = [(math.cos(i * .4488 + .2), math.sin(i * .4488 + .2)) for i in range(14)]
    for a, b in P: s.linie(c[0], c[1], c[0] + a * 110, c[1] + b * 110, '#b4cff8', .9)
    for q in range(8, 100, 8):
        for i in range(14): a, b = P[i], P[(i + 1) % 14]; s.linie(c[0] + a[0] * q, c[1] + a[1] * q, c[0] + b[0] * q, c[1] + b[1] * q, '#89abdc', .85)
    s.fig('c:brain-spider!', 62, 118, 7, schatten=0, kontur='#08060c', hell=.1); m = 0
    for k, x, y, g in (('c:diamond-spider', 27, 52, 4), ('c:crimson-skull', 98, 56, 3), ('c:cute-spider', 28, 158, 4), ('c:box-spider', 98, 162, 4)): s.fig(k, x, y, g, schatten=0, kontur='#08060c', hell=.1)
    r = s.r
    for i in range(9): s.fig('c:baby-spider', r.choice((r.randint(12, 24), r.randint(98, 112), r.randint(50, 76))), r.choice((78, 88, 130, 140, 34)), 1, schatten=0, hell=.15)
    s.vignette(.5); return s


@sleeve('spring-thunder', 'jade', 'welle', 'smaragd', 'blatt')
def _():
    s = Szene(51, licht=(0, -1), rim='#ffffff')
    s.himmel(['#0f2412', '#1a4128', '#29663f', '#75f091', '#e5fae7'], 150); s.wolken(26, 24, ['#1a1a2e', '#2d4362', '#59606e', '#89abdc'], dichte=2, r=(8, 14))
    s.blitz(20, 36, 14, 120, ('#ffffff', '#7fdfff', '#1788bd'), 2, 2); s.blitz(104, 34, 111, 122, ('#ffffff', '#7fdfff', '#1788bd'), 2, 2); s.blitz(62, 24, 62, 60, ('#ffffff', '#7fdfff', '#1788bd'), 1, 2)
    s.berge(134, 18, ['#1a4128', '#29663f', '#5b9438'], welle=20); s.huegel(136, 3, ['#0f2412', '#1a4128', '#29663f', '#5b9438'], kante='#b3f9b8'); s.fig('p:4/r4q_qinglong', 62, 122, 3, schatten=0, kontur='#00213f', glut='#7fdfff', gr=4)
    F = ('#f174ab', '#ffe469', '#ffffff', '#b278ed')
    for i in range(26): x, y = s.r.randrange(10, 116), s.r.randrange(144, 166); f = F[i % 4]; s.linie(x, y, x, y + 4, '#89f12d'); [s.zelle(x + a, y + b, f) for a, b in ((-1, 0), (1, 0), (0, -1), (0, 1))]; s.zelle(x, y, '#c68206')
    s.regen(50, '#e5f5fa'); s.vignette(.35, '#0a1a04'); return s


@sleeve('stargazer', 'nacht', 'stern', 'topas', 'mond')
def _():
    s = Szene(11, licht=(1, -1), rim='#7fdfff')
    s.himmel(['#08060c', '#12101f', '#14285a', '#223962', '#405f8c'], 160); d = (YC - 58) - (XC - 62) * -.85; n = rausch(7, 22, 10, 4); b = np.exp(-(d / 22) ** 2) * (.45 + n * .8)
    for f, g in (('#223962', .25), ('#4e77ca', .5), ('#7e41ba', .72), ('#b4cff8', .86), ('#ffffff', 1.02)): s.leg(f, np.clip((b - g) * 5, 0, .9))
    s.sterne(150, 140); s.leg('#ffffff', (np.hypot(XC - 104, YC - 26) < .1) * 1.); s.stern(103, 38, '#ffffff', 5, '#ffd966'); s.wald(144, 18, '#08060c')
    s.huegel(144, 5, ['#08060c', '#12101f', '#0f2412', '#1a4128'], kante='#29663f'); s.fig('p:4/c11_star', 58, 160, 6, kontur='#08060c'); s.vignette(.4); return s


@sleeve('steam-crest', 'bronze', 'zahnrad', 'topas', 'rad')
def _():
    # Wappen: Zahnrad, davor der Mech, darin sein Erbauer
    s = Szene(15, licht=(0, -1), rim='#fff196')
    s.wand('ziegel', ['#1f0f04', '#3a2412', '#520a0c', '#5a3c14'], gr=(14, 7)); s.glanz(62, 78, 72, '#c68206', .75); a = np.arctan2(YC - 78, XC - 62); d = np.hypot(XC - 62, YC - 78); R = 47 + 5 * (np.sin(a * 12) > 0)
    k = ((XC - 62) * -.7 + (YC - 78) * -.7) / 90; s.leg('#1f0f04', (d < R + 1.4) * 1.); s.ramp(['#3a2412', '#72541d', '#ca874e', '#ffd966', '#fff196'], .5 + k, (d < R) & (d > 34)); s.ring(62, 78, 41, '#3a2412', 1.4)
    for i in range(12): x, y = 62 + math.cos(i * .5236) * 41, 78 + math.sin(i * .5236) * 41; s.leg('#1f0f04', (np.hypot(XC - x, YC - y) < 3) * 1.); s.leg('#fff196', (np.hypot(XC - x + .5, YC - y + .5) < 1.7) * 1.)
    s.ramp(['#cc2b00', '#8f0000', '#520a0c'], d / 36, d < 33); s.strahlen(62, 78, 16, '#ff7d00', .4, 33, .5); s.leg('#1f0f04', (np.abs(d - 33.5) < 1) * 1.); s.fig('p:3/c15_eng', 62, 116, 4, schatten=0, kontur='#1f0f04')
    s.fig('p:3/c15_mech', 28, 164, 4, kontur='#1f0f04'); s.fig('p:3/c15_mech', 97, 164, 4, flip=True, kontur='#1f0f04')
    m = (YC > 146) & (YC < 159) & (np.abs(XC - 62) < 22); s.ramp(['#8f0000', '#c0141c', '#ef2929'], 1 - (YC - 146) / 13, m); s.text('STEAM', 62, 149, '#ffe469', '#1f0f04', 1); s.wolken(18, 9, ['#59606e', '#929292', '#d2d2db'], x1=32, r=(4, 8)); s.wolken(18, 9, ['#59606e', '#929292', '#d2d2db'], x0=94, r=(4, 8)); s.vignette(.45); return s


@sleeve('sticky-fingers', 'holz', 'glatt', 'smaragd', 'kristall')
def _():
    # Halloweennacht, alles schläft, die Truhe ist offen
    s = Szene(18, licht=(0, -1), rim='#fff196')
    s.himmel(['#08060c', '#12101f', '#14285a', '#223962'], 120); s.sterne(60, 70); s.scheibe(28, 32, 14, ['#ffd966', '#fff8e8', '#ffffff'], '#ffd966', 3)
    F = ['#08060c', '#12101f', '#1a0a3a', '#2e0a51']; m = (np.abs(XC - 78) < 34) & (YC > 56) & (YC < 122); s.ramp(F, .7 - (YC % 5 < 1) * .4 - (XC - 50) / 160, m)
    m = (YC > 30 + np.abs(XC - 78) * .7) & (YC < 60) & (np.abs(XC - 78) < 41); s.ramp(['#12101f', '#401a66', '#58238c'], .8 - ((YC + (np.floor(XC / 5) % 2) * 2) % 5 < 1) * .5 - (YC - 30) / 60, m)
    for x, y in ((62, 70), (94, 70), (78, 48), (94, 92)): s.leg('#ffc61c', ((np.abs(XC - x) < 5) & (np.abs(YC - y) < 6)) * 1.); s.linie(x, y - 6, x, y + 6, '#12101f'); s.linie(x - 5, y, x + 5, y, '#12101f'); s.glanz(x, y, 14, '#ff9a1a', .4)
    s.huegel(120, 3, ['#08060c', '#0f2412', '#1a4128', '#29663f'], kante='#5b9438'); s.glanz(92, 150, 40, '#ffc61c', .75); s.fig('p:6/o18_chest', 92, 162, 5, kontur='#1f0f04')
    s.fig('h:lilly', 42, 164, 7, flip=False, kontur='#12101f'); r = s.r
    for i in range(16): x, y = r.randrange(74, 112), r.randrange(106, 140); s.leg('#ffe469', (np.hypot(XC - x, YC - y) < 1.4) * 1.); s.zelle(x, y, '#ffffff')
    s.glitzer([(84, 116, 2), (104, 124, 2)]); s.vignette(.45); return s


@sleeve('stormdraw', 'eisen', 'welle', 'saphir', 'stern')
def _():
    s = Szene(4, licht=(0, -1), rim='#7fdfff')
    s.himmel(['#08060c', '#12101f', '#14285a', '#223962', '#4e77ca'], 175); s.wolken(24, 24, ['#12101f', '#1a1a2e', '#2d4362', '#59606e'], dichte=2, r=(8, 14)); s.fig('p:5/h04_tornado', 62, 160, 6, schatten=0, hell=.08)
    a = spr('p:5/h04_cards'); L = teile(a[..., 3] > 0); T = [n for n in range(1, L.max() + 1) if (L == n).sum() > 40][:9]
    for i, n in enumerate(T):
        yy, xx = np.where(L == n); b = a[yy.min():yy.max() + 1, xx.min():xx.max() + 1].copy(); b[L[yy.min():yy.max() + 1, xx.min():xx.max() + 1] != n] = 0
        w = i * 6.283 / len(T) + .4; s.fig(b, 62 + math.cos(w) * 42, 84 + math.sin(w) * 48, 3, schatten=0, kontur='#08060c')
    s.huegel(152, 3, ['#08060c', '#12101f', '#1a1a2e', '#2d4362'], kante='#4e77ca'); s.fig('p:5/h04_champion', 62, 162, 6, kontur='#08060c', glut='#1ca9fd', gr=3); s.blitz(18, 34, 12, 110, ('#ffffff', '#7fdfff', '#4e77ca'), 1, 1); s.blitz(108, 34, 114, 110, ('#ffffff', '#7fdfff', '#4e77ca'), 1, 1); s.vignette(.4); return s


@sleeve('stormward-drift', 'jade', 'ranke', 'amethyst', 'blatt')
def _():
    # Ihre Insel treibt singend auf das Gewitter zu
    s = Szene(20, licht=(-1, -1), rim='#fff8e8')
    s.himmel(['#0a65ed', '#1ca9fd', '#7fdfff', '#fae5eb', '#f8b4df'], 170); k = np.clip((XC - 74) / 50 + (60 - YC) / 200, 0, .9); s.leg('#223962', k); s.wolken(34, 24, ['#12101f', '#1a1a2e', '#2d4362', '#59606e'], x0=78, dichte=2.6, r=(7, 13)); s.blitz(104, 46, 98, 104, ('#ffffff', '#fff196', '#b278ed'), 1, 2)
    s.wolken(36, 9, ['#7fdfff', '#e5f5fa', '#ffffff'], x1=42, r=(5, 9)); s.wolken(158, 18, ['#89abdc', '#b4cff8', '#e5edfa', '#ffffff'], dichte=1.6, r=(7, 13))
    n = (linie(6, 6) - .5)[None] * 9; w = np.sqrt(np.clip(1 - ((XC - 56) / 46) ** 2, 0, 1)); m = (YC > 112) & (YC < 114 + w * 36 + n); s.ramp(['#1f0f04', '#3a2412', '#72541d', '#ca874e'], .9 - (YC - 112) / 44 + (rausch(4, 6, 4) - .5) * .9, m); m = (YC > 108) & (YC < 115 + (XC * 5 % 4)) & (np.abs(XC - 56) < 46); s.ramp(['#29663f', '#5b9438', '#89f12d'], 1 - (YC - 108) / 9, m)
    for x in (20, 90): saeule(s, x, 3.6, 70 if x < 50 else 86, 110, ['#59606e', '#929292', '#d2d2db', '#ffffff'], '#ffffff')
    s.fig('h:tarleinn', 56, 112, 6, kontur='#0f2412', schatten=.4); r = s.r
    for i in range(12): x, y = r.randrange(16, 98), r.randrange(110, 114); s.zelle(x, y, r.choice(('#f174ab', '#ffe469', '#ffffff')))
    s.vignette(.3); return s


@sleeve('summer-blaze', 'glut', 'flamme', 'rubin', 'flamme')
def _():
    s = Szene(52, licht=(0, -1), rim='#fff196')
    s.himmel(['#8f0000', '#ff491a', '#ff9a1a', '#ffe469'], 150); s.scheibe(62, 64, 42, ['#ffc61c', '#ffe469', '#fffbd2'], '#fffbd2'); s.strahlen(62, 64, 22, '#fff196', .5, 130, .45, r0=42)
    s.berge(136, 20, ['#a60f39', '#cc2b00', '#ee6428'], welle=26); s.wasser(136, ['#ff9a1a', '#cc2b00', '#8f0000'], .4, glitz='#ffe469'); s.spiegelpfad(62, 136, '#fff196', 16); s.fig('p:4/r4z_zhuque', 62, 122, 4, schatten=0, kontur='#520a0c')
    s.funken(80); s.vignette(.3, '#520a0c'); return s
