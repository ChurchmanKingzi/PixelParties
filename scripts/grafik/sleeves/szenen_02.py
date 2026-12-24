# -*- coding: utf-8 -*-
from lib import *
from register import sleeve


@sleeve('black-tortoise', 'nacht', 'maeander', 'saphir', 'tropfen')
def _():
    s = Szene(35, licht=(1, -1), rim='#b4cff8', ton=('#14285a', .12))
    s.himmel(['#08060c', '#12101f', '#14285a', '#223962', '#405f8c'], 92); s.sterne(80, 70); s.scheibe(93, 38, 17, ['#808898', '#d2d2db', '#fff8e8', '#ffffff'], '#4e77ca', 8)
    s.berge(94, 54, ['#12101f', '#14285a', '#405f8c'], welle=32, schnee=('#808898', '#e5edfa')); s.schleier(90, 10, '#405f8c', .8)
    s.fig('c:cardinal-beast-xuan!', 60, 106, 4, schatten=0)
    s.wasser(105, ['#14285a', '#12101f', '#08060c'], .62, glitz='#89abdc', n=46); s.spiegelpfad(93, 105, '#e5edfa', 11)
    s.leg('#b4cff8', np.where((YC > 104.5) & (YC < 106) & (XC > 16) & (XC < 88), .8, 0)); s.vignette(.45)
    return s


@sleeve('blackport-nightfall', 'stein', 'niete', 'saphir', 'mond')
def _():
    # König Arthor vor seiner Stadt, wenn die Lichter angehen
    s = Szene(36, licht=(1, -1), rim='#b4cff8', ton=('#14285a', .1))
    s.himmel(['#08060c', '#12101f', '#14285a', '#2b457e', '#405f8c'], 130); s.sterne(80, 90); s.scheibe(62, 60, 38, ['#89abdc', '#b4cff8', '#e5edfa', '#ffffff'], '#4e77ca', 10)
    s.wolken(88, 8, ['#14285a', '#223962', '#405f8c'], x0=70, r=(4, 8)); s.wolken(74, 6, ['#14285a', '#223962', '#405f8c'], x1=40, r=(4, 8))
    s.fig('p:3/d21_castle', 62, 118, 5, silh='#223962', schatten=0, rim='#89abdc')
    r = s.r; x = -2
    while x < W:
        b = r.randint(8, 15); h = r.randint(14, 30); m = (XC > x) & (XC < x + b) & (YC > 128 - h) | (np.abs(XC - x - b / 2) < (YC - 128 + h + b * .6)) & (YC <= 128 - h) & (np.abs(XC - x - b / 2) < b / 2 + 1); s.leg('#08060c' if r.random() < .5 else '#12101f', m * 1.)
        for _ in range(r.randint(1, 4)): wx, wy = r.randint(int(x) + 2, int(x) + b - 3), r.randint(128 - h + 3, 124); s.zelle(wx, wy, '#ffc61c'); s.zelle(wx, wy + 1, '#ff8b1a')
        x += b - 1
    s.wand('quader', ['#08060c', '#12101f', '#1a1a2e', '#282834', '#3e3e51'], 126, 175, gr=(16, 9)); s.leg('#59606e', np.where((YC > 125.6) & (YC < 127), 1, 0))
    s.fig('h:arthor-the-king', 62, 164, 7); s.schleier(166, 12, '#223962', .5); s.vignette(.45); return s


@sleeve('blast-radius', 'eisen', 'niete', 'lava', 'flamme')
def _():
    # Bartas dreht sich nicht um
    s = Szene(2, licht=(0, -1), rim='#ffe469', ton=('#5b0102', .1))
    s.himmel(['#270d0c', '#520a0c', '#7a1900', '#b62600'], 150); d = np.hypot(XC - 62, (YC - 76)); n = rausch(3, 12, 12, 3); w = np.arctan2(YC - 76, XC - 62)
    s.strahlen(62, 76, 18, '#ff491a', .5, 130, .45); f = d + (n - .5) * 34 + 5 * np.sin(w * 9 + n * 6)
    s.ramp(['#5b0102', '#7a1900', '#cc2b00', '#ff7d00', '#ffc61c', '#fff196', '#ffffff'], 1 - f / 62, f < 61)
    s.leg('#fffbd2', np.where(np.abs(d - 70) < 1.6, .8, 0)); s.leg('#ff7d00', np.where((d > 71) & (d < 77), .4, 0))
    r = s.r
    for i in range(26): a = r.random() * 6.28; q = r.uniform(48, 84); x, y = 62 + math.cos(a) * q, 76 + math.sin(a) * q; b = r.randint(1, 3); s.leg('#270d0c', ((np.abs(XC - x) + np.abs(YC - y)) < b + .5) * 1.); s.linie(x, y, x - math.cos(a) * 9, y - math.sin(a) * 9, '#ff7d00', .7)
    s.wand('ziegel', ['#141414', '#270d0c', '#520a0c', '#7a1900', '#b62600'], 142, 175); s.leg('#ffc61c', np.where((YC > 141) & (YC < 143), 1, 0)); s.glanz(62, 142, 60, '#ff7d00', .5, ry=16)
    s.fig('h:bomb-berserker!', 62, 160, 7); s.funken(50, schweif=3); s.vignette(.45); return s


@sleeve('blood-eclipse', 'glut', 'stern', 'rubin', 'mond')
def _():
    s = Szene(34, licht=(0, -1), rim='#ff1a1a', ton=('#2a0404', .15))
    s.himmel(['#08060c', '#2a0404', '#520a0c', '#780000', '#8f0000'], 150); s.sterne(60, 110, ('#8f0000', '#e94e53', '#f9b3b3'))
    s.glanz(62, 66, 84, '#e92f38', .8, 1.5); s.strahlen(62, 66, 26, '#ff491a', .5, 78, .35, r0=30); d = np.hypot(XC - 62, YC - 66)
    s.leg('#ff491a', (d < 43) * 1.); s.leg('#ffd966', np.where(d < 41.5, 1, 0)); s.ramp(['#1f0f04', '#2a0404', '#08060c'], d / 39, np.hypot(XC - 62, YC - 67.5) < 39.5)
    s.glitzer([(94, 40, 4)], '#ffffff', '#ff8566')
    s.berge(150, 34, ['#08060c', '#2a0404', '#520a0c'], welle=24, zacken=9); s.wolken(108, 7, ['#2a0404', '#520a0c', '#8f0000'], dichte=.9, r=(4, 10)); s.schleier(132, 14, '#8f0000', .7)
    s.fig('p:3/f34_null', 62, 162, 7, dunkel=.3, hell=.04); s.funken(26, farben=('#5b0102', '#c80000', '#ff6666')); s.vignette(.5); return s


@sleeve('bone-tide', 'knochen', 'knochen', 'smaragd', 'zahn')
def _():
    # Vacarn ruft – und die Flut aus Knochen steigt hinter ihm auf
    s = Szene(7, licht=(0, -1), rim='#66ff71', ton=('#0f2412', .15))
    s.himmel(['#08060c', '#0f2412', '#1a4128', '#29663f', '#3b9159'], 100); s.scheibe(62, 34, 18, ['#5bbd7e', '#b3f9b8', '#e5fae7'], '#3ddc57', 6); s.wolken(50, 10, ['#0f2412', '#1a4128', '#29663f'], r=(4, 9), dichte=.8)
    k = ['c:skeleton-archer!', 'c:skeleton-king', 'c:skeleton-mage!', 'c:skeleton-healer!', 'c:skeleton-bard!', 'c:skeleton-priest!', 'c:skeleton-death']; r = s.r
    for reihe, (y, n, g, d) in enumerate(((76, 12, 2, .7), (92, 9, 3, .5), (112, 6, 4, .28))):
        for i in range(n): x = (i + .5 + r.uniform(-.2, .2)) * W / n; s.fig(k[(i * 3 + reihe * 2) % 7], x, y + 5 * math.sin(i * 1.7 + reihe) + 6 * abs(x - 62) / 62 * (reihe - 1), g, flip=x > 62, ton=('#0f2412', d), schatten=0, rst=.35)
        s.schleier(y + 4, 13, '#29663f', .75)
    s.huegel(124, 3, ['#08060c', '#0a1a04', '#0f2412', '#1a4128'], kante='#3b9159'); s.glanz(62, 128, 50, '#20ac37', .7, modus='add')
    s.fig('h:vacarn-the-dark!', 62, 162, 7, glut='#1aff73', gr=3); s.funken(36, farben=('#1a4128', '#20ac37', '#66ff71', '#e5fae7')); s.vignette(.6); return s


@sleeve('bone-wyrm', 'knochen', 'knochen', 'topas', 'zahn')
def _():
    s = Szene(60, licht=(-1, -1), rim='#fff8e8', ton=('#ae264c', .05))
    s.himmel(['#2e0a51', '#702db3', '#ae264c', '#ee6428', '#ff9b3a', '#ffd966'], 128); s.scheibe(28, 100, 19, ['#ff9a1a', '#ffd61a', '#fffbd2'], '#ffd966'); s.sterne(30, 40)
    s.berge(128, 26, ['#6a1c14', '#9d342f', '#e37435'], welle=36); s.huegel(128, 5, ['#5a3c14', '#8b5b04', '#c68206', '#d1a148', '#fbc86a'], kante='#ffe469', tiefe=50); s.rippel(131, ('#8b5b04', '#fbc86a'), st=.6)
    s.schatten(78, 151, 40, 7, .7, '#3a2412'); s.fig('h:bakhm!', 60, 153, 4, schatten=0)
    r = s.r
    for i in range(80): a = r.random(); s.leg('#d1a148' if i % 3 else '#ffe469', (np.hypot(XC - 82 - (a - .5) * 76, YC - 150 + r.random() ** 2 * 26 * (1 - abs(a - .5) * 1.7)) < r.uniform(.5, 1.6)) * 1.)
    s.fig('p:3/h60_iman', 29, 165, 3, flip=True); s.vignette(.35, '#2a0404'); return s


def stein(key, grenze, farben=('#323232', '#686868', '#929292', '#b9b9b9', '#e6e6e6')):
    """Sprite, das unterhalb der Bruchkante noch aus Stein ist."""
    a = spr(key).copy(); h, w = a.shape[:2]; l = a[..., :3].astype(float) @ [.3, .59, .11] / 255; F = np.array([rgb(f) for f in farben]); risse = []
    for y in range(h):
        for x in range(w):
            if not a[y, x, 3]: continue
            g = grenze + [0, 1, 2, 1, -1, -2, 0, 2, 3, 1][x % 10]
            if y > g: a[y, x, :3] = F[int(min(4, l[y, x] * 4.2 + .6))]
            elif y == g: a[y, x, :3] = rgb('#fffbd2')
    return a


@sleeve('breaking-free', 'stein', 'ziegel', 'topas', 'stern')
def _():
    # Der Fluch bricht: oben schon das Mädchen, unten noch Statue
    s = Szene(10, licht=(0, -1), rim='#fffbd2')
    s.himmel(['#12101f', '#1a1a2e', '#282834', '#3e3e51', '#59606e'], 140); s.strahlen(62, 86, 20, '#fff196', .6, 110, .4); s.glanz(62, 92, 60, '#7a5bd0', .8)
    for x in (22, 103): s.fig('p:4/i45_pillar', x, 146, 6, ton=('#1a1a2e', .4), rim='#ffc61c', licht=(1 if x < 62 else -1, 0))
    s.fliesen(142, ['#1a1a2e', '#282834', '#3e3e51', '#59606e', '#808898'], fuge='#12101f'); s.glanz(62, 148, 46, '#ffc61c', .5, ry=14)
    s.fig(stein('x:Main1499', 14), 62, 154, 9, kontur='#1f0f04', rim=None); r = s.r
    for i in range(40):
        a = r.uniform(-3.3, .2); q = r.uniform(30, 64); x, y = 62 + math.cos(a) * q * .85, 98 + math.sin(a) * q; b = r.choice((.6, 1.4, 2.4)); s.leg('#535353', (np.abs(XC - x) + np.abs(YC - y - 1) < b) * 1.); s.leg('#b9b9b9', (np.abs(XC - x) + np.abs(YC - y) < b) * 1.)
    s.glitzer_um(62, 88, 28, 52, 7); s.vignette(.55); return s


@sleeve('buried-giant', 'holz', 'maser', 'topas', 'zahn')
def _():
    # Oben gräbt ein Hund ein Loch, unten wartet der größte Knochen der Welt
    s = Szene(16, licht=(0, -1), rim='#fff8e8')
    s.himmel(['#4580f6', '#68c6fd', '#b3e8f9', '#fff8e8'], 50); s.wolken(26, 8, ['#89abdc', '#b4cff8', '#ffffff'], x0=66, x1=112, r=(3, 8), dichte=1.4); s.wald(50, 16, '#5bbd7e', art='laub', kante='#92d3a9')
    s.ramp(['#6e4421', '#5a3c14', '#3a2412', '#27180c', '#1f0f04'], (YC - 50) / 115 + (rausch(4, 40, 8, 3) - .5) * .35, YC >= 50); r = s.r
    for y, f in ((70, '#8b5b04'), (92, '#5a341a'), (120, '#3a2412')): g = y + (linie(y, 30) - .5) * 9; s.leg(f, np.where(np.abs(YC - g[None]) < 1.2, .8, 0))
    for i in range(80): x, y, b = r.randrange(W), r.randint(58, 170), r.choice((.6, .6, 1.4, 2.2)); s.leg('#886c44', (np.hypot(XC - x, YC - y) < b) * 1.); s.zelle(x, y - b, '#b29466')
    s.ramp(['#167927', '#3b9159', '#20ac37', '#80bf59'], 1 - (YC - 47) / 6 + (rausch(8, 3, 9, 2) - .5) * .6, (YC >= 47) & (YC < 52 + 2 * np.sin(XC * 1.1))); s.gras(48, ['#5b9438', '#80bf59'], bis=50, n=50)
    m = (np.abs(XC - 62) < 9 - (YC - 47) * .22) & (YC > 45) & (YC < 72); s.leg('#1f0f04', m * 1.)
    s.glanz(62, 116, 62, '#d1a148', .5, ry=46); s.fig('p:3/d21_skull', 62, 154, 4, schatten=0, kontur='#1f0f04', ton=('#d1a148', .3)); s.kegel(62, 46, 62, 112, 8, 24, '#fffbd2', .5)
    s.fig('p:4/d16_dog', 45, 49, 4, schatten=0); 
    for i in range(16): s.leg('#6e4421', (np.hypot(XC - r.uniform(12, 38), YC - r.uniform(22, 44)) < r.choice((.6, 1.3))) * 1.)
    s.vignette(.5, '#1f0f04'); return s
