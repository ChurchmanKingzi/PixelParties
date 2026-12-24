# -*- coding: utf-8 -*-
from lib import *
from register import sleeve


@sleeve('afterimage', 'lila', 'maeander', 'smaragd', 'blume')
def _():
    # Daiyos Geist zieht durch den nächtlichen Kirschhain – hinter ihm verblassen seine eigenen Nachbilder
    s = Szene(24, licht=(0, -1), rim='#b3f9b8')
    s.himmel(['#08060c', '#170b28', '#1a0a3a', '#2e0a51', '#58238c'], 150, 1.1); s.sterne(60, 90, ('#58238c', '#a36afb', '#ffffff'))
    s.scheibe(88, 44, 21, ['#b278ed', '#d6b3f9', '#f1e5fa', '#ffffff'], '#8066b2', 6)
    s.wald(130, 66, '#170b28', art='kahl', dichte=.6)
    for x, y, q in ((8, 84, 20), (30, 74, 15), (112, 86, 20), (126, 74, 17)): s.wolken(y, 18, ['#5a023a', '#c80480', '#f174ab', '#f8b4df'], x0=x - q, x1=x + q, r=(5, 9), dichte=3)
    s.schleier(128, 26, '#7e41ba', .8); s.huegel(138, 3, ['#08060c', '#170b28', '#1a0a3a', '#2e0a51'], kante='#7e41ba')
    g = solide('h:idej-lord-daiyo')
    for x, a, f in ((105, .45, '#58238c'), (89, .6, '#7e41ba'), (73, .75, '#b278ed')): s.fig(g, x, 150, 5, al=a, schatten=0, rim=None, silh=f)
    s.fig(g, 48, 160, 6, glut='#20ac37', kontur='#0f2412', gr=4)
    s.blaetter(46, ('#c80480', '#f174ab', '#f8b4df', '#fae5eb')); s.vignette(.5)
    return s


@sleeve('all-seeing', 'bronze', 'stern', 'topas', 'auge')
def _():
    # Kassaran steht in der Pupille eines Auges, das den ganzen Himmel ausfüllt
    s = Szene(14, licht=(0, -1), rim='#ffe469', ton=('#1a0a3a', .1))
    s.himmel(['#08060c', '#170b28', '#1a0a3a', '#2e0a51', '#1a0a3a', '#08060c'], 175); s.sterne(130, 175, ('#58238c', '#a36afb', '#ffffff'), 8)
    dx = (XC - 62.5) / 62; lid = np.abs(YC - 84) < 47 * np.clip(1 - np.abs(dx) ** 1.6, 0, 1); d = np.hypot(XC - 62.5, YC - 84); w = np.arctan2(YC - 84, XC - 62.5)
    s.leg('#a040ff', np.where(~lid & (np.abs(YC - 84) < 53 * np.clip(1 - np.abs(dx) ** 1.6, 0, 1)), .7, 0))
    s.ramp(['#6a1c14', '#c7855b', '#ebdcc1', '#fff8e8'], 1.25 - d / 62, lid)
    f = rausch(5, 3, 3, 2); str_ = .5 + .35 * np.sin(w * 34 + f * 2)
    s.ramp(['#5b0102', '#b62600', '#ee6428', '#ffb91a', '#ffe469'], np.clip(1.25 - np.abs(d - 34) / 20, 0, 1) * .6 + str_ * .4, d < 46)
    s.leg('#1f0f04', np.where((d > 43) & (d < 46.5) & lid, 1, 0)); s.ramp(['#ee6428', '#5b0102', '#170b28', '#08060c', '#08060c'], np.clip((28 - d) / 14, 0, 1), d < 28)
    s.fig('h:kassaran-seer', 62.5, 107, 5, schatten=0, glut='#ffe469')
    s.strahlen(62.5, 84, 24, '#a040ff', .3, 120, .3, r0=66); s.vignette(.5)
    return s


@sleeve('angels-mirror', 'perle', 'perlen', 'diamant', 'kristall')
def _():
    # Der Engel blickt ins Wasser – und der gefallene Engel blickt zurück
    s = Szene(40, licht=(0, -1), rim='#ffffff')
    s.himmel(['#4e77ca', '#68c6fd', '#b3e8f9', '#fff8e8'], 88); s.strahlen(62, 20, 22, '#ffffff', .6, 120, .5)
    s.wolken(80, 12, ['#89abdc', '#b4cff8', '#e5f5fa', '#ffffff'], dichte=1.4, r=(5, 11)); s.glanz(62, 48, 44, '#fffbd2', 1)
    s.fig('p:3/g40_angel', 62, 80, 5, schatten=0, glut='#ffe469')
    s.ramp(['#7a1900', '#5b0102', '#2e0a51', '#170b28', '#08060c'], (YC - 88) / 70, YC >= 88)
    y = YC >= 88; s.leg('#c80000', np.where(y, .55 * np.clip(1 - np.hypot(XC - 62, YC - 130) / 50, 0, 1), 0), 5)
    s.fig('p:3/g40_undead', 62, 95, 5, kopf=True, schatten=0, rim='#ff491a', licht=(0, 1), glut='#8f0000', anker='fuss')
    s.spiegeln('p:3/g40_undead', 62, 95, 5, '#e94e53', .15, wob=1.0)
    r = s.r
    for i in range(46):
        yy = 90 + r.random() ** 1.4 * 76; l = r.randint(2, 9); x = r.randrange(6, 118)
        for j in range(l): s.zelle(x + j, yy, '#e73b41' if i % 3 else '#ec7f79', .7)
    s.leg('#ffffff', np.where((YC > 86.9) & (YC < 88), 1, 0)); s.blaetter(9, ('#b4cff8', '#ffffff', '#ffffff'), y=(12, 84)); s.vignette(.35)
    return s


@sleeve('autumn-tiger', 'rot', 'maeander', 'topas', 'blatt')
def _():
    s = Szene(18, licht=(0, -1), rim='#ffc61c', ton=('#7a1900', .08))
    s.himmel(['#5b0102', '#b62600', '#ee6428', '#ff9b3a', '#ffd966', '#fff196'], 125, .9)
    s.scheibe(62, 66, 36, ['#ff9a1a', '#ffd61a', '#fff196', '#fffbd2'], '#ffe469')
    s.schleier(40, 16, '#ff8b1a', .6); s.berge(128, 48, ['#8f0000', '#b62600', '#e37435'], welle=34); s.schleier(118, 14, '#ffd066', .7)
    s.wald(134, 34, '#7a1900', art='laub', kante='#ee6428'); s.huegel(138, 3, ['#270d0c', '#520a0c', '#7a1900', '#b62600'], kante='#ff7d00')
    s.fig('c:cardinal-beast-baihu!', 62, 158, 6, sb=34, glut='#ffc61c', gr=4)
    s.blaetter(48, ('#8f0000', '#cc2b00', '#ff7d00', '#ffc61c')); s.vignette(.45, '#2a0404')
    return s


@sleeve('balloon-drift', 'lila', 'seil', 'rubin', 'herz')
def _():
    # Der Clown treibt an seinen Ballons aus dem Abend hinaus
    s = Szene(25, licht=(-1, 1), rim='#ffd066', ton=('#ae264c', .06))
    s.himmel(['#1a0a3a', '#47117e', '#903ae6', '#f174ab', '#ff8566', '#ffd066', '#fff196'], 160); s.sterne(50, 60)
    s.scheibe(86, 118, 24, ['#ff9a1a', '#ffd966', '#fffbd2'], '#fff196')
    s.wolken(62, 10, ['#7e41ba', '#b278ed', '#f174ab', '#f8b4df'], x0=94, x1=135, r=(4, 9)); s.wolken(88, 6, ['#7e41ba', '#f174ab', '#f8b4df'], x0=-6, x1=26, r=(4, 8))
    s.wolken(150, 26, ['#9d342f', '#e94e53', '#ff8566', '#ffd066', '#fff8e8'], dichte=2, r=(7, 15))
    s.fig('c:the-creepy-clown-of!', 60, 143, 6, schatten=0)
    s.wolken(170, 16, ['#ae264c', '#e94e53', '#ff8566', '#ffd066', '#fff8e8'], dichte=1.6, r=(8, 14)); s.vignette(.3, '#1a0a3a')
    return s


@sleeve('bamboo-sentinel', 'moos', 'bambus', 'smaragd', 'blatt')
def _():
    s = Szene(47, licht=(1, -1), rim='#f7f7ad', ton=('#18300a', .1))
    s.himmel(['#18300a', '#3a5a25', '#5b9438', '#80bf59', '#cbff66', '#f7f7ad'], 170, 1)
    r = s.r
    for ebene, (n, b, f, y) in enumerate(((26, 2, ['#3a5a25', '#5b9438', '#80bf59'], 130), (13, 4, ['#18300a', '#3a5a25', '#5b9438'], 140), (6, 7, ['#0a1a04', '#18300a', '#3a5a25', '#5b9438'], 170))):
        for i in range(n):
            x = (i + r.random() * .8) * W / n if ebene < 2 else (3, 14, 30, 100, 112, 122)[i]; m = (XC >= x) & (XC < x + b) & (YC < y); o = r.randrange(24)
            s.ramp(f, np.clip(.15 + (XC - x) / b * .85, 0, 1), m); s.leg(f[0], np.where(m & ((YY + o) % (12 + 5 * ebene) == 0), 1, 0)); s.leg(f[-1], np.where(m & ((YY + o) % (12 + 5 * ebene) == 1), 1, 0))
        s.schleier(118 - ebene * 14, 34, '#cbff66', .55 - ebene * .12)
    for x in (70, 96, 124): s.kegel(x + 26, -4, x - 40, 176, 4, 13, '#f7f7ad', .45)
    s.huegel(142, 3, ['#0a1a04', '#18300a', '#2f4e1d', '#3a5a25'], kante='#80bf59'); s.gras(146, ['#3a5a25', '#5b9438', '#2f4e1d'], n=70)
    s.fig('h:xiong-the-bamboo', 62, 160, 7); s.blaetter(26, ('#3a5a25', '#80bf59', '#cbff66')); s.vignette(.45, '#0a1a04')
    return s


@sleeve('birthday-wish', 'rosa', 'perlen', 'topas', 'herz')
def _():
    # Ein dunkles Zimmer, drei Kerzen – und der Moment vor dem Pusten
    s = Szene(15, licht=(0, 1), rim='#ffd966', ton=('#47117e', .1))
    s.wand('holz', ['#170b28', '#291f3d', '#401a66', '#58238c'], 0, 124, gr=13); s.glanz(62, 92, 66, '#ff8b1a', .75); s.glanz(62, 112, 40, '#ffd966', .8)
    s.fig('p:4/c15_balloon', 62, 96, 5, schatten=0, ton=('#401a66', .15), rim='#ff9b3a')
    s.fig('p:3/f33_girl', 62, 128, 7, schatten=0)
    s.wand('dielen', ['#2a0404', '#5b0102', '#8f0000', '#c0141c'], 130, 175, gr=11); s.leg('#ff8566', np.where((YC > 129.5) & (YC < 131), 1, 0))
    s.glanz(62, 140, 52, '#ff9b3a', .5, ry=20)
    s.fig('p:4/c15_cake', 62, 165, 3, licht=(0, -1), glut='#ffc61c', gr=6); s.fig('p:4/c15_gift', 24, 166, 3, licht=(1, -1)); s.fig('p:4/c15_gift', 101, 166, 3, licht=(-1, -1), flip=True)
    r = s.r
    for i in range(50): x, y = r.randrange(W), r.randrange(8, 120); s.zelle(x, y, r.choice(('#fc69c6', '#ffe469', '#66d9ff', '#66ff71'))); s.zelle(x + 1, y, r.choice(('#fc69c6', '#ffe469')))
    s.vignette(.6); return s


@sleeve('black-ice-hall', 'eis', 'schuppe', 'rubin', 'kristall')
def _():
    # Hel wartet in der Halle aus schwarzem Eis; der Boden spiegelt nur sie
    s = Szene(39, licht=(0, -1), rim='#b6eff7', ton=('#00213f', .1))
    s.himmel(['#08060c', '#00213f', '#14285a', '#2b457e'], 118); s.glanz(62, 66, 60, '#07aec5', .7); s.glanz(62, 60, 30, '#91e6e6', .8)
    for i, (x, b) in enumerate(((44, 4), (81, 4), (32, 7), (93, 7), (12, 12), (113, 12))):
        f = ['#08060c', '#00213f', '#223962', '#4e77ca', '#b4cff8'][: 3 + i // 2 + 1]; m = np.abs(XC - x) < b / 2; s.ramp(f, .85 - np.abs((XC - x) / b + (.2 if x < 62 else -.2)) * 1.3 + (rausch(i + 4, 3, 20, 2) - .5) * .4, m & (YC < 112 + i * 3))
    r = s.r
    for i in range(34):
        x = r.randrange(4, 121); l = r.randint(6, 26) * (1.3 if abs(x - 62) > 30 else .7); q = np.clip((l - YC) / l, 0, 1) * 3; s.ramp(['#4e77ca', '#89abdc', '#e5f5fa'], .5 - (XC - x) / 5, (np.abs(XC - x) < q) & (YC < l + 8))
    s.fig('h:hel-the-bound', 62, 122, 7, schatten=0, glut='#08d3ef')
    s.ramp(['#223962', '#14285a', '#00213f', '#08060c'], (YC - 121) / 50, YC >= 121); s.glanz(62, 124, 40, '#07aec5', .5, ry=14)
    s.spiegeln('h:hel-the-bound', 62, 122, 7, '#00213f', .55, wob=.4)
    for i in range(14): x, y = r.randrange(5, 118), r.randrange(124, 168); s.linie(x, y, x + r.randint(-14, 14), y + r.randint(2, 7), '#89abdc', .55)
    s.schleier(122, 9, '#b6eff7', .8); s.schnee(40, gross=4); s.vignette(.55); return s
