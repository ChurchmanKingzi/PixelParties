# -*- coding: utf-8 -*-
"""MOE Wars: Himmel backen. Jede Stufe hat ihren eigenen (Farbe des Bosses, eigene Dekoration), dazu `titel` für den Titelschirm.

    python3 arcade/moe-wars/tools/kulisse.py [thema …]        → arcade/moe-wars/sprites/himmel/<thema>-{erde,wolken,inseln,deko}.png + <thema>.json

Neuer oder anderer Himmel: Eintrag in THEMEN (Farbreihen von dunkel nach hell, Landmassen, Requisiten je Insel, Schwebendes am Himmel, Teilchen).

Vorlagen in `quellen/kulisse/`:
  * **Fliegende Inseln = Originale des Spielgestalters** (Ebenen aus MotiveMoe.xcf: „Ebene #168“ Tarleinns Insel, „Hausinsel“, „Relic-Insel“, „Kleine
    Insel“, „Ebene #37“, „Ebene #30“, Laub „Robird #3“). Im Titel unverändert; in den Stufen sind Wiese, Fels und Dach auf die Farbreihe der Stufe
    gesetzt (Körnung und Schattierung bleiben). Generierte Inseln passten nicht zu seinem Stil (31.12.2026: zu glatt, zu detailliert).
  * **Requisiten `deko/` = Originale** aus seinen Motiv-Dateien (Repo PixelPartiesSprites, _effects), in seinen Farben. Immer ganze
    Dinge, die für sich stehen können (kein Bildrest, kein Banner ohne Mast).
  * Landmassen und Wolken: PixelLab /create-image-pixen (Landmassen 640×400: „aerial view from very high altitude straight down onto <Motiv>, open deep
    blue sea … along all image borders“; Wolken: „hand painted anime summer sky style, irregular billowing masses …“).
Alles außer den Inseln steht in der Spielpalette, Übergänge im Bayer-Raster, keine Halbtransparenz.
"""
import os
import sys

import numpy as np
from PIL import Image

from umwelt import AUS, B4, HIER, gitter, h, meta, png, raste, teile, verlauf

Q = os.path.join(HIER, 'quellen', 'kulisse')


def lies(name):
    a = np.array(Image.open(os.path.join(Q, name + '.png')).convert('RGBA')).astype(int)
    a[..., 3] = (a[..., 3] > 127) * 255
    a[a[..., 3] == 0] = 0
    return a


def zuschnitt(a):
    y, x = np.nonzero(a[..., 3])
    return a[y.min():y.max() + 1, x.min():x.max() + 1]


def hell(c):
    return (c[..., :3] @ np.array([.3, .59, .11])) / 255


def halb(a):
    """Halbe Größe: Mittel je 2×2 (danach wird auf Dunsttöne gerastet)"""
    a = np.pad(a, ((0, a.shape[0] % 2), (0, a.shape[1] % 2), (0, 0)))
    v = a.reshape(a.shape[0] // 2, 2, a.shape[1] // 2, 2, 4).swapaxes(1, 2).reshape(a.shape[0] // 2, a.shape[1] // 2, 4, 4)
    n = (v[..., 3] > 0).sum(-1)
    o = np.zeros(v.shape[:2] + (4,), int)
    o[..., :3] = v[..., :3].sum(2) // np.maximum(n, 1)[..., None]
    o[..., 3] = (n >= 2) * 255
    o[n < 2] = 0
    return o


def packen(bilder, W):
    teil, x, y, zeile = [], 0, 0, 0
    for b in bilder:
        if x + b.shape[1] > W:
            x, y, zeile = 0, y + zeile + 2, 0
        teil.append([x, y, b.shape[1], b.shape[0]])
        x += b.shape[1] + 2
        zeile = max(zeile, b.shape[0])
    o = np.zeros((y + zeile, W, 4), np.uint8)
    for b, (x, y, w, hh) in zip(bilder, teil):
        o[y:y + hh, x:x + w] = b
    return o, teil


def farben(l):
    """nächste Palettenfarben"""
    c = raste(np.array([[[int(x[i:i + 2], 16) for i in (0, 2, 4)] for x in l]]))[0]
    return ['%02x%02x%02x' % tuple(x) for x in c]


# ── Die Himmel ────────────────────────────────────────────────────────
# Inseln: (Grundform, [(Requisit, x, y des Fußpunkts), …]); Grundformen siehe grund(). schwebt: [(Bild, 'dunst' | 'farbe' | 'halb')], teilchen: siehe TEILCHEN.
THEMEN = {
    'titel': dict(
        meer='0351c9', welle='3866f0', flach=['0351c9', '3866f0', '4580f6', '4e9bea', '89abdc'], land=[('gross', 450, 170), ('zwillinge', 175, 455), ('mond', 548, 592), ('runde_a', 60, 190), ('hafen', 660, 392)],
        nah=['4e82cb', '6f9fe0', '89abdc', 'a4c4f0', 'b4cff8', 'c6dcf5'], fern=['3866f0', '4580f6', '4e82cb', '6f9fe0', '89abdc'], dunst=['1c4a9e', '2f539d', '3d6bc0', '4e77ca', '5a93d8', '89abdc', 'b4cff8'],
        inseln=[('tarleinn', []), ('haus', []), ('relikt', []), ('klein', []), ('rund', []), ('wald', [])], schwebt=[], teilchen=None),
    'rot': dict(                                       # Melissa: verbrannte Heide unter einem dunklen Herz
        meer='4b1021', welle='710122', flach=['4b1021', '710122', '8c0014', 'a60f39'], gruen=['270d0c', '3a0000', '55011a', '6a1c14'], braun=['12101f', '3a0000', '520a0c', '6a1c14', '9d342f'],
        land=[('zwillinge', 210, 210), ('runde_b', 520, 420), ('runde_a', 110, 560), ('hafen', 480, 640)],
        nah=['55011a', '710122', '8c0014', 'ae264c', 'e58092'], fern=['55011a', '6a1c14', '8c0014', 'a60f39'], dunst=['270d0c', '3a0000', '5a0c1e', '780014', '8f0a1a', 'a60f39', 'e73b41'],
        gras=['2a0d14', '4b1021', '68332a', '7d3a32', '9d4a3a'], fels=['08060c', '1a1a2e', '282834', '3e3e51', '59606e'], dach=['3a0000', '780014', '8f0000', 'be0e0e', 'e94e53'],
        inseln=[('platz', [('grab', 72, 78), ('grab', 136, 78), ('rubine', 104, 108), ('kreuz', 66, 112), ('kreuz', 142, 112), ('baum_rot', 216, 72), ('rosen', 184, 58)]), ('wiese', [('totenbaum', 104, 78), ('baum_rot', 62, 66), ('baum_rot', 150, 70), ('grab', 84, 104), ('grab', 126, 104), ('kreuz', 40, 58), ('rosen', 184, 74), ('kreuz', 106, 124)]),
                ('klein', [('totenbaum', 52, 78), ('kreuz', 92, 62)]), ('klein_sp', [('baum_rot', 74, 62), ('totenbaum', 48, 82), ('grab', 92, 82)]), ('rund', [('herz_rot', 72, 118)]), ('haus', [('baum_rot', 48, 98), ('rosen', 78, 146), ('baum_rot', 62, 176), ('rubin', 98, 116)])],
        schwebt=[('herz_rot', 'dunst'), ('mond', ['270d0c', '55011a', '8c0014', 'c0141c', 'e73b41'])], teilchen=('blatt', ['780014', 'c0141c', 'e94e53'], 'fallen')),
    'gelb': dict(                                      # Monami: goldener Morgen
        meer='399edf', welle='7bbeea', flach=['399edf', '7bbeea', 'fbe181', 'fff196'], gruen=['a87c00', 'c79e05', 'e3ce36', 'fbe181'], braun=['886c44', 'b29466', 'd1a148', 'e0c085', 'f7e0b5'],
        land=[('gross', 200, 230), ('hafen', 520, 480), ('runde_a', 560, 130)],
        nah=['ffd966', 'ffe469', 'fbe181', 'fff196', 'fffbd2', 'ffffff'], fern=['7bbeea', 'b3d8f9', 'f7e0b5', 'fbe181'], dunst=['4e82cb', '66a1a1', 'b29466', 'd1a148', 'e0c085', 'fbe181', 'fffbd2'],
        gras=['7d5a11', 'a87c00', 'c79e05', 'd1a148', 'fbe181'], fels=None, dach=['8b5b04', 'c68206', 'f8ca21', 'ffdd00', 'fff196'],
        inseln=[('platz', [('vogel_gold', 104, 96), ('baum_gold', 196, 74), ('stroh', 28, 62)]), ('wiese', [('baum_gold', 104, 74), ('baum_gold', 62, 92), ('baum_gold', 160, 90), ('stroh', 126, 100), ('stroh', 38, 62), ('harfe', 100, 126), ('stroh', 196, 62)]),
                ('klein', [('harfe', 60, 78), ('stroh', 92, 62)]), ('klein_sp', [('baum_gold', 72, 76), ('stroh', 40, 80), ('stroh', 100, 82)]), ('rund', [('herz_gelb', 72, 118)]), ('haus', [('baum_gold', 52, 112), ('stroh', 84, 128), ('stroh', 98, 118), ('stroh', 60, 164)])],
        schwebt=[('sonne', 'farbe'), ('herz_gelb', 'dunst')], teilchen=('blatt', ['c68206', 'ffdd00', 'fff196'], 'fallen')),
    'weiss': dict(                                     # Mini: Schnee über einem Wolkenmeer
        meer='9ba3ca', welle='b4cff8', wolkenmeer=['8792c0', '9ba3ca', '9ba3ca', '9ba3ca', 'b4cff8', 'b4cff8'], land=[],
        nah=['b4cff8', 'd2d2db', 'e5edfa', 'f1e5fa', 'ffffff'], fern=['9ba3ca', 'b4cff8', 'd2d2db', 'e5edfa'], dunst=['59606e', '6b78ad', '8792c0', '89abdc', '9ba3ca', 'b4cff8', 'd2d2db'],
        gras=['89abdc', 'b4cff8', 'd2d2db', 'e5edfa', 'ffffff'], fels=['2d4362', '59606e', '7f7f7f', '9ba3ca', 'd2d2db'], dach=['59606e', '9ba3ca', 'b4cff8', 'e5edfa', 'ffffff'],
        inseln=[('platz', [('eisthron', 104, 68), ('geschenke', 74, 102), ('schneemann', 138, 104), ('wolle', 188, 66), ('baum_weiss', 30, 66), ('baum_weiss', 206, 62)]), ('wiese', [('schnee', 104, 82), ('baum_weiss', 52, 72), ('baum_weiss', 164, 78), ('schneemann', 72, 106), ('wolle', 128, 112), ('baum_weiss', 192, 58), ('baum_weiss', 104, 126)]),
                ('klein', [('schneemann', 58, 74), ('wolle', 86, 70)]), ('klein_sp', [('schnee', 78, 62), ('baum_weiss', 42, 84), ('geschenke', 88, 92)]), ('rund', [('herz_weiss', 72, 118)]), ('haus', [('schneemann', 46, 96), ('schnee', 66, 150), ('baum_weiss', 98, 116), ('geschenke', 58, 178)])],
        schwebt=[('herz_weiss', 'dunst'), ('wolle', 'dunst')], teilchen=('flocke', ['ffffff', 'e5edfa', 'ffffff'], 'fallen')),
    'blau': dict(                                      # Monia: Eisnacht am anderen Ende des Himmels
        meer='14285a', welle='223962', flach=['14285a', '2b457e', '4e82cb', '7bbeea', 'b4cff8'], gruen=['2b457e', '405f8c', '4e82cb', '89abdc'], braun=['223962', '2f539d', '4e82cb', '7bbeea', 'bddcef'], sterne=True,
        land=[('mond', 140, 200), ('zwillinge', 420, 540), ('runde_a', 560, 260)],
        nah=['223962', '2f539d', '405f8c', '4e82cb', '89abdc'], fern=['223962', '2b457e', '2f539d', '405f8c'], dunst=['14285a', '223962', '2b457e', '2f539d', '4e77ca', '66b6ff', 'b4cff8'],
        gras=['2b457e', '2f539d', '4e82cb', '7bbeea', 'bddcef'], fels=['00213f', '14285a', '223962', '2d4362', '405f8c'], dach=['00213f', '02398c', '0351c9', '3866f0', '7fdfff'],
        inseln=[('platz', [('kristall', 104, 116), ('eis', 62, 104), ('eis', 146, 104), ('baum_blau', 194, 66), ('zapfen', 30, 62)]), ('wiese', [('baum_blau', 104, 56), ('baum_blau', 62, 80), ('baum_blau', 166, 82), ('eis', 132, 74), ('eis', 90, 112), ('zapfen', 40, 60), ('eis', 126, 122), ('zapfen', 196, 58)]),
                ('klein', [('eis', 58, 76), ('zapfen', 86, 68)]), ('klein_sp', [('baum_blau', 74, 64), ('eis', 46, 84), ('zapfen', 96, 80)]), ('rund', [('herz_blau', 72, 118)]), ('haus', [('baum_blau', 46, 98), ('eis', 74, 130), ('eis', 58, 166), ('baum_blau', 96, 118)])],
        schwebt=[('mond', 'farbe'), ('herz_blau', 'dunst')], teilchen=('glitzer', ['7fdfff', 'b4cff8', 'ffffff'], 'wehen')),
    'lila': dict(                                      # Magenta: Bibliothek in der Dämmerung
        meer='8066b2', welle='ac87de', flach=['8066b2', '9544d5', 'ac87de', 'd6b3f9'], gruen=['58238c', '702db3', '7e41ba', '9544d5'], braun=['401a66', '58238c', '702db3', 'ac87de', 'd6b3f9'],
        land=[('hafen', 180, 170), ('mond', 500, 380), ('runde_b', 150, 580)],
        nah=['8066b2', 'ac87de', 'b38ed7', 'd6bbf1', 'f1e5fa'], fern=['8066b2', '9f84c8', 'ac87de', 'd6b3f9'], dunst=['401a66', '58238c', '702db3', '7e41ba', '9a6fd0', 'd6b3f9', 'f1e5fa'],
        gras=['2e0a51', '47117e', '58238c', '7e41ba', 'ac87de'], fels=['12101f', '1a1a2e', '2b2348', '3e3e51', '59606e'], dach=['2b0b47', '50008c', '7a2bd0', 'a159e9', 'd6b3f9'],
        inseln=[('platz', [('tafel', 104, 80), ('kugel', 104, 112), ('kristall_lila', 72, 92), ('kristall_lila', 136, 92), ('buch_blau', 84, 116), ('buch_rot', 124, 116), ('buch_rot', 28, 60), ('baum_lila', 196, 68)]), ('wiese', [('turm', 104, 74), ('baum_lila', 60, 78), ('baum_lila', 166, 80), ('buch_blau', 82, 88), ('buch_rot', 124, 92), ('kugel', 136, 110), ('buch_blau', 78, 108), ('kristall_lila', 40, 64), ('buch_rot', 104, 122), ('kristall_lila', 196, 60)]),
                ('klein', [('kugel', 60, 80), ('buch_rot', 88, 70), ('buch_blau', 40, 72)]), ('klein_sp', [('baum_lila', 74, 62), ('kugel', 48, 84), ('buch_blau', 86, 86)]), ('rund', [('herz_lila', 72, 118)]), ('haus', [('tafel', 58, 104), ('buch_blau', 40, 124), ('buch_rot', 76, 132), ('baum_lila', 62, 176), ('kugel', 98, 122)])],
        schwebt=[('herz_lila', 'dunst'), ('buch_gross', 'dunst')], teilchen=('glitzer', ['d6b3f9', 'f1e5fa', 'c98aff'], 'steigen')),
    'gruen': dict(                                     # Megu: Bühne im Himmel
        meer='29663f', welle='3b9159', flach=['29663f', '2ca058', '5bbd7e', '92d3a9'], gruen=['1a4128', '2f4e1d', '3a5a25', '5b9438'], braun=['1a4128', '3a5a25', '5b9438', '80bf59', 'b3f9b8'], lichter=['ffeb1a', 'b3f9cf', 'fa6bed'],
        land=[('gross', 440, 220), ('hafen', 150, 520), ('runde_a', 60, 170)],
        nah=['2ca058', '4bcd7c', '75f091', 'b3f9cf', 'e5fae7'], fern=['2ca058', '3b9159', '5bbd7e', '92d3a9'], dunst=['1a4128', '1f5434', '2ca058', '4aa86c', '5bbd7e', '92d3a9', 'e5fae7'],
        gras=['12301c', '1a4128', '29663f', '3b9159', '5bbd7e'], fels=['1a1a2e', '2f3a34', '3e4a44', '59606e', '7f7f7f'], dach=['0f2412', '167927', '20ac37', '4ceb70', 'b3f9cf'],
        inseln=[('platz', [('buehne', 104, 112), ('note_gelb', 30, 62), ('note_lila', 186, 66), ('ballons', 200, 58)]), ('wiese', [('baum_gruen', 104, 50), ('geige', 74, 88), ('gitarre', 128, 80), ('baum_gruen', 166, 82), ('note_rot', 48, 66), ('note_blau', 100, 92), ('note_gelb', 142, 108), ('note_gross', 112, 124), ('ballons', 194, 62)]),
                ('klein', [('gitarre', 60, 72), ('note_gelb', 88, 66)]), ('klein_sp', [('geige', 74, 76), ('note_blau', 46, 82), ('note_lila', 96, 80)]), ('rund', [('herz_gruen', 72, 118)]), ('haus', [('ballons', 60, 96), ('note_gross', 42, 124), ('gitarre', 76, 134), ('baum_gruen', 62, 176), ('note_rot', 98, 118)])],
        schwebt=[('herz_gruen', 'dunst'), ('note_gross', 'dunst')], teilchen=('note', ['5bbd7e', 'b3f9cf', '92d3a9'], 'steigen')),
    'orange': dict(                                    # Mary: ihr Schloss im Abendrot, der Himmel ist rosa
        meer='f8b4c8', welle='fae5eb', flach=['f8b4c8', 'fbc86a', 'f7e0b5', 'fffbd2'], gruen=['f4ae64', 'fbc86a', 'fbe181', 'fff196'], braun=['e37435', 'f29a3e', 'f4ae64', 'fbc86a', 'f7e0b5'],
        land=[('gross', 210, 190), ('zwillinge', 420, 500), ('runde_b', 600, 250)],
        nah=['f4ae64', 'fbc86a', 'f7e0b5', 'fae5eb', 'ffffff'], fern=['f3bad3', 'f9b3b3', 'fbc86a', 'f7e0b5'], dunst=['e58092', 'ec7f79', 'ff8566', 'f4ae64', 'fbc86a', 'f7e0b5', 'ffffff'],
        gras=['b06746', 'e37435', 'f29a3e', 'fbc86a', 'fff196'], fels=['4b1021', '7d3911', '9d612f', 'c7855b', 'f4ae64'], dach=['7a1900', 'bd440f', 'ff7d00', 'ff9b3a', 'ffe469'],
        # Schlossgarten: Thronplatz, Goldtor mit Kirschallee, Rosenbeete. Nur ganze Dinge, spiegelgleich gesetzt, nichts angeschnitten (Spielgestalter 31.12.2026)
        inseln=[('platz', [('thron', 104, 94), ('rosen_rosa', 184, 58), ('baum_rosa', 216, 72)]), ('wiese', [('tor_gold', 104, 90), ('baum_rosa', 48, 66), ('baum_rosa', 160, 66), ('rosen_rosa', 194, 66)]),
                ('klein', [('baum_rosa', 60, 76)]), ('klein_sp', [('rosen_rosa', 58, 84)]), ('rund', [('herz_orange', 72, 118)]), ('haus', [('baum_rosa', 46, 98), ('rosen_rosa', 86, 124), ('baum_rosa', 60, 176)])],
        schwebt=[('herz_orange', 'dunst'), ('sonne', ['ff8b1a', 'ff9b3a', 'fbc86a', 'fff196'])], teilchen=('funke', ['ff7d00', 'ffdd00', 'ffffff'], 'steigen')),
}


# ── Fliegende Inseln ──────────────────────────────────────────────────
def pflanzen():
    """Bäume und Büsche einzeln aus Tarleinns Insel: das Laub liegt als eigene Ebene vor, der Stamm sind die braunen Pixel darunter."""
    voll, laub = lies('insel_tarleinn'), lies('laub_tarleinn')
    r, g = voll[..., 0], voll[..., 1]
    o = {'baum': [], 'tanne': [], 'busch': []}
    for y, x, m in teile(laub[:165, :, 3] > 0):
        hh, w = m.shape
        art = 'baum' if w > 24 and hh > 22 else 'tanne' if w > 12 and hh > 22 else 'busch' if w > 11 and hh > 10 and m.mean() > .7 else None
        if not art:
            continue
        a = voll[y:y + hh + 7, x:x + w].copy()
        stamm = ((r > g + 14) & (r < 200) & (g > 34))[y:y + a.shape[0], x:x + w]
        stamm[:hh - 6] = False
        maske = np.zeros(a.shape[:2], bool)
        maske[:hh] = m
        maske |= stamm & (art != 'busch')
        a[~maske] = 0
        o[art].append(zuschnitt(a))
    return o


def setze(a, b, x, y):
    """b mit dem Fuß (Mitte unten) auf x, y"""
    hh, w = b.shape[:2]
    y0, x0 = y - hh, x - w // 2
    oben = max(0, -y0)
    z = a[y0 + oben:y, x0:x0 + w]
    m = b[oben:, :, 3] > 0
    z[m] = b[oben:][m]


def wiese():
    """Die Relikt-Insel ohne Pflaster und Säulen (bis auf zwei)"""
    a = lies('insel_relikt')
    kachel = a[48:64, 16:32].copy()                     # eine Kachel seiner Wiese
    weg = np.zeros(a.shape[:2], bool)
    weg[32:112, 48:160] = True
    weg[112:128, 78:130] = True
    weg[16:32, 64:144] = True
    for x in (80, 112):                                # Säulen, die oben über den Rand ragen: Rand aus dem Nachbarfeld
        a[0:32, x:x + 16] = a[0:32, 96:112]
    weg[:48, 48:64] = weg[:48, 144:160] = False        # zwei Säulen bleiben stehen
    weg &= a[..., 3] > 0
    yy, xx = np.nonzero(weg)
    a[yy, xx] = kachel[yy % 16, xx % 16]
    return a


def grund(form):
    if form == 'platz':
        return lies('insel_relikt')
    if form == 'rund':
        return lies('insel_rund_gross')
    if form == 'klein_sp':
        return lies('insel_klein')[:, ::-1].copy()
    if form == 'wiese':
        return wiese()
    if form == 'wald':                                 # Titel: Wäldchen aus seinen eigenen Bäumen
        w, P = wiese(), pflanzen()
        for art, k, x, y in (('baum', 0, 104, 46), ('tanne', 0, 136, 58), ('baum', 1, 70, 82), ('baum', 2, 168, 80), ('tanne', 1, 96, 88), ('busch', 0, 124, 88), ('baum', 3, 116, 122), ('busch', 1, 78, 112), ('tanne', 0, 146, 106), ('busch', 0, 40, 62)):
            setze(w, P[art][k % len(P[art])], x, y)
        return w
    return lies('insel_' + form)


# Hier steht der Superfan (Fußpunkt in der Grundform). Requisiten, die dort stünden, entfallen; FAN_PLATZ in js/spiel.js sind dieselben Plätze.
STAND = {'platz': (182, 82), 'wiese': (112, 112), 'klein': (36, 84), 'klein_sp': (92, 84), 'rund': (102, 128), 'haus': (84, 200)}
# Fußpunkte der Zuschauer je Inselform, von der Mitte aus (LEUTE_PLATZ in js/spiel.js sind dieselben).
# Dort keine Requisiten hinsetzen, sonst stehen sie davor.
LEUTE = {'platz': [(-84, -46), (-20, 6)], 'relikt': [(-84, -46), (-20, 6)], 'wiese': [(-48, -12), (34, -30)], 'wald': [(-66, -40), (66, -48)], 'klein': [(16, -62)], 'klein_sp': [(-28, -56)], 'rund': [(-36, 28), (-2, 27)], 'haus': [(-14, 36), (80, 10)], 'tarleinn': [(30, 0), (96, 24)]}


def boden_da(a, x, y):
    """Steht man bei (x, y) wirklich auf der Insel? Rund um die Füße kein Fels, keine Luft (Spielgestalter: niemand steht in der Kante)."""
    k = a[y - 6:y + 6, x - 10:x + 11]
    r, g, b, da = k[..., 0], k[..., 1], k[..., 2], k[..., 3] > 0
    return k.shape[:2] == (12, 21) and da.all() and ((r > b + 22) & (g < r - 6) & (r < 215)).mean() < .12


def reihe(a, m, tone, sanft=0.0):
    """Fläche m auf eine Farbreihe setzen; Helligkeit (Körnung, Schattierung) bleibt. sanft: Ausschläge zur Mitte ziehen (feine statt grober Körnung)."""
    l = hell(a)
    u, o = np.percentile(l[m], (4, 96))
    P = np.array([h(c) for c in farben(tone)])
    v = np.clip((l - u) / max(o - u, .01), 0, 1)
    k = np.clip(np.round((v * (1 - sanft) + .58 * sanft) * (len(P) - 1)), 0, len(P) - 1).astype(int)
    a[m, :3] = P[k[m]]


def faerbe(a, T):
    if 'gras' not in T:
        return
    r, g, b, da = a[..., 0], a[..., 1], a[..., 2], a[..., 3] > 0
    gras, fels, dach = da & (g > r + 8) & (g > b + 15), da & (r > b + 22) & (g < r - 6) & (r < 215), da & (b > r + 22) & (g > r + 14) & (g < b + 12)
    for m, tone in ((gras, T['gras']), (fels, T['fels']), (dach, T['dach'])):
        if tone and m.sum() > 40:
            reihe(a, m, tone, .5 if m is gras else 0)


def requisit(name):
    if name == 'herz_weiss':                           # umgefärbte Fassungen seiner Vorlagen
        a = lies('deko/herz_rosa')
        reihe(a, a[..., 3] > 0, ['89abdc', 'b4cff8', 'd2d2db', 'e5edfa', 'ffffff'])
    elif name == 'herz_orange':
        a = lies('deko/herz_rosa')
        reihe(a, a[..., 3] > 0, ['7a1900', 'cf5f00', 'ff7d00', 'ff9b3a', 'ffd966'])
    elif name == 'rosen':                              # Beet aus einer ganzen Rose (die Vorlage bestand aus abgeschnittenen Ranken)
        q = lies('deko/rose')
        a = np.zeros((34, 44, 4), int)
        for x, y in ((11, 16), (22, 16), (33, 16), (5, 25), (16, 25), (27, 25), (38, 25), (11, 34), (22, 34), (33, 34)):
            setze(a, q, x, y)
    elif name == 'rosen_rosa':
        a = requisit('rosen')
        reihe(a, a[..., 3] > 0, ['a5216c', 'dd4b76', 'fa6bed', 'f9a4b5', 'fae5eb'])
    elif name == 'buch_gross':
        a = np.repeat(np.repeat(lies('deko/buch_blau'), 2, 0), 2, 1)
    else:
        a = lies('deko/' + name)
    return a


def inseln(name, T):
    bilder, mitte, stand = [], [], []
    for form, dinge in T['inseln']:
        a = grund(form)
        gh, gw = a.shape[:2]
        sx, sy = STAND.get(form, (gw // 2, gh // 2))
        for x, y in ([STAND[form]] if form in STAND else []) + [(x + gw // 2, y + gh // 2) for x, y in LEUTE[form]]:
            assert boden_da(a, x, y), f'{form}: kein Boden bei {x}, {y}'
        stand.append([sx - gw // 2, sy - gh // 2 - 19])
        faerbe(a, T)
        a = np.pad(a, ((60, 0), (0, 0), (0, 0)))       # hohe Requisiten ragen über den Rand
        for was, x, y in sorted(dinge, key=lambda d: d[2]):
            if not (abs(x - sx) < 20 and -14 < y - sy < 30):
                setze(a, requisit(was), x, y + 60)
        yy, xx = np.nonzero(a[..., 3])
        mitte.append([gw // 2 - int(xx.min()), gh // 2 + 60 - int(yy.min())])
        bilder.append(zuschnitt(a))
    klein = []
    for b in bilder:                                   # weit weg: halb so groß und im Dunst
        q = halb(b)
        k = q.copy()
        v = k[..., 3] > 0
        l = hell(k)
        u, o = np.percentile(l[v], (2, 97))
        l = np.clip((l - u) / (o - u), 0, 1)
        if name == 'titel':                            # Wiese und Fels sind fast gleich hell: auseinanderziehen
            gras, fels = k[..., 1] > k[..., 0] + 14, k[..., 0] > k[..., 2] + 22
            l = np.where(gras, .46 + (hell(k) - .33) * 2.6, np.where(fels, (hell(k) - .1) * .95, .3 + (hell(k) - .3) * 1.5))
        q[..., :3] = verlauf(np.clip(l, 0, 1) * (len(T['dunst']) - 1), farben(T['dunst']), B4) * v[..., None]
        klein.append(q)
    o, teil = packen(bilder + klein, 760)
    png('himmel/%s-inseln' % name, o)
    n = len(bilder)
    return {'inseln': [t + m for t, m in zip(teil[:n], mitte)], 'inselnFern': teil[n:], 'stand': stand, 'formen': [f for f, _ in T['inseln']], 'leute': [LEUTE[f] for f, _ in T['inseln']]}


# ── Meer und Land tief unten ──────────────────────────────────────────
AUSSCHNITT = {'runde_a': ('runde', 0, 160, 300, 400), 'runde_b': ('runde', 300, 0, 640, 330)}


def weite(m, n):
    """Abstand zur Maske in Pixeln (bis n), Achteck-Metrik"""
    d = np.where(m, 0, n)
    jetzt = m.copy()
    for k in range(1, n):
        z = jetzt.copy()
        z[1:] |= jetzt[:-1]; z[:-1] |= jetzt[1:]; z[:, 1:] |= jetzt[:, :-1]; z[:, :-1] |= jetzt[:, 1:]
        if k % 2:
            y = jetzt
            z[1:, 1:] |= y[:-1, :-1]; z[:-1, :-1] |= y[1:, 1:]; z[1:, :-1] |= y[:-1, 1:]; z[:-1, 1:] |= y[1:, :-1]
        d[z & ~jetzt] = k
        jetzt = z
    return d


def landmaske(c):
    """Alles, was vom Bildrand aus nicht über Wasserfarben erreichbar ist, ist Land (samt Seen, Flüssen und dunklen Felsen)"""
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    nass = (b > r + 12) & (g <= b + 20)
    alles = nass
    nass = weite(~nass, 4) > 2                        # nur breite Wasserflächen: durch dünne dunkle Konturen läuft nichts ins Land
    meer = np.zeros(nass.shape, bool)
    meer[[0, -1]], meer[:, [0, -1]] = nass[[0, -1]], nass[:, [0, -1]]
    while True:                                        # Flutfüllung vom Rand
        z = meer.copy()
        for _ in range(12):
            z[1:] |= z[:-1]; z[:-1] |= z[1:]; z[:, 1:] |= z[:, :-1]; z[:, :-1] |= z[:, 1:]
            z &= nass
        if (z == meer).all():
            break
        meer = z
    meer = (weite(meer, 5) < 4) & alles
    m = ~(weite(meer, 4) < 3)                          # dünne Gischtlinien im Meer gehören nicht zum Land …
    return weite(m, 4) < 3                             # … die Küste schon


def wellen(rng, H, W):
    """Wellenstriche aus dem Atoll-Bild, verstreut und endlos"""
    c = lies('land_atolle')[110:290, 150:430]
    l = hell(c)
    s = l > np.median(l) + .05
    o = np.zeros((H, W), bool)
    for y0 in range(0, H, 90):
        for x0 in range(0, W, 128):
            y, x = rng.integers(0, 90), rng.integers(0, 152)
            t = s[y:y + 90, x:x + 128]
            o[y0:y0 + 90, x0:x0 + 128] = t if rng.random() < .5 else t[:, ::-1]
    return o


def wolkenmeer(T, rng, H, W):
    """Statt Meer und Land: Wolken bis zum Grund (Mini)"""
    P = T['wolkenmeer']
    l = np.full((H, W), 1.0)
    F = wolkenformen()
    for y0 in range(-20, H, 26):                       # von oben nach unten übereinander
        for _ in range(4):
            v, m = F[rng.integers(0, 6)]
            if rng.random() < .5:
                v, m = v[:, ::-1], m[:, ::-1]
            yy, xx = np.nonzero(m)
            zy, zx = (yy + y0) % H, xx + int(rng.integers(-120, W - 40))
            ok = (zx >= 0) & (zx < W)
            l[zy[ok], zx[ok]] = .4 + v[yy[ok], xx[ok]] * 3.4
    return verlauf(np.clip(l, 0, len(P) - 1), farben(P), B4)


def erde(name, T):
    H, W = 720, 640
    rng = np.random.default_rng(3)
    if 'wolkenmeer' in T:
        png('himmel/%s-erde' % name, wolkenmeer(T, rng, H, W))
        return
    striche = wellen(rng, H, W)
    # je Bildpunkt: Farbe der Vorlage, Land?, Nähe zum Land 1..0
    bild, land, nah = np.zeros((H, W, 3), int), np.zeros((H, W), bool), np.zeros((H, W))
    for stueck, mx, my in T['land']:
        q, x0, y0, x1, y1 = AUSSCHNITT.get(stueck, (stueck, 0, 0, 640, 400))
        c = lies('land_' + q)[y0:y1, x0:x1, :3]
        m = landmaske(c)
        d = weite(m, 60)
        ys, xs = np.nonzero(m)
        oy, ox = my - (ys.min() + ys.max()) // 2, mx - (xs.min() + xs.max()) // 2
        yy, xx = np.nonzero(d < 60)
        zy, zx = (yy + oy) % H, xx + ox
        ok = (zx >= 0) & (zx < W)
        yy, xx, zy, zx = yy[ok], xx[ok], zy[ok], zx[ok]
        n = np.clip(1 - (d[yy, xx] - 14) / 40, 0, 1)
        besser = n > nah[zy, zx]
        yy, xx, zy, zx, n = yy[besser], xx[besser], zy[besser], zx[besser], n[besser]
        bild[zy, zx], land[zy, zx], nah[zy, zx] = c[yy, xx], m[yy, xx], n
    l, wasserfarbe = hell(bild), (bild[..., 2] > bild[..., 0] + 25) & (bild[..., 1] <= bild[..., 2] + 20)
    gruen = (bild[..., 1] > bild[..., 0] + 6) & land
    him, wl = h(farben([T['meer']])[0]), h(farben([T['welle']])[0])
    meer = np.where(striche[..., None], wl, him)
    if T.get('sterne'):                                # Sterne spiegeln sich im Wasser
        s = rng.random((H, W))
        meer[s > .9988], meer[(s > .9975) & (s <= .9988)] = h('b4cff8'), h('4e77ca')
    flach = np.clip((l - .3) / .4, 0, 1) * np.clip(nah * 1.4, 0, 1)               # Untiefen: vom Meerton zum hellen Saum
    if name == 'titel':
        q = raste(np.clip(np.round(bild * .54 + him * .36 + 14), 0, 255).astype(int))
    else:
        fl = np.clip((l - .1) * 1.9, 0, 1)
        q = np.where(gruen[..., None], verlauf(fl * (len(T['gruen']) - 1), farben(T['gruen']), B4), verlauf(fl * (len(T['braun']) - 1), farben(T['braun']), B4))
    wasser = verlauf(flach * (len(T['flach']) - 1), farben(T['flach']), B4)
    q = np.where((land & ~(wasserfarbe & (l > .36)))[..., None], q, np.where((flach < .25)[..., None] & ~land[..., None], meer, wasser))
    if T.get('lichter'):                               # das Publikum: Leuchtstäbe überall an Land
        s = rng.random((H, W)) * land
        for k, c in enumerate(T['lichter']):
            q[(s > .985 + k * .005) & (s <= .99 + k * .005)] = h(c)
    png('himmel/%s-erde' % name, np.where((nah > 0)[..., None], q, meer))


# ── Wolken ────────────────────────────────────────────────────────────
WOLKEN = ['gross', 'lang', 'breit', 'schwer', 'turm', 'bauschig', 'klein']


def wolkenformen():
    formen = []
    for n in WOLKEN:
        a = zuschnitt(lies('wolke_' + n))
        m = a[..., 3] > 0
        l = hell(a)
        u, o = np.percentile(l[m], (3, 92))
        l = np.clip((l - u) / (o - u), 0, 1)
        hh, w = m.shape
        yy, xx = np.mgrid[0:hh, 0:w]
        aus = np.minimum(np.minimum(xx, w - 1 - xx) / 14, (hh - 1 - yy) / 9)      # Seiten und Unterkante laufen im Raster aus
        formen.append((l, m & (aus + .06 > gitter(hh, w, B4))))
    return formen


def wolken(name, T):
    bilder = []
    for tone in (T['nah'], T['fern']):
        fb = farben(tone)
        bilder += [np.dstack([verlauf(l * (len(fb) - 1), fb, B4) * m[..., None], m * 255]).astype(np.uint8) for l, m in wolkenformen()]
    o, teil = packen(bilder, 700)
    png('himmel/%s-wolken' % name, o)
    return {'wolken': teil[:len(WOLKEN)], 'wolkenFern': teil[len(WOLKEN):]}


# ── Schwebendes und Teilchen ──────────────────────────────────────────
def muster(zeilen, tone):
    F = farben(tone)
    a = np.zeros((len(zeilen), len(zeilen[0]), 4), int)
    for y, z in enumerate(zeilen):
        for x, c in enumerate(z):
            if c != '.':
                a[y, x] = (*h(F[int(c)]), 255)
    return a


TEILCHEN = {
    'blatt': [['.12.', '0112', '.00.'], ['12', '01', '00'], ['.21', '110', '00.'], ['21', '10']],
    'flocke': [['..1..', '1.2.1', '.222.', '1.2.1', '..1..'], ['.1.', '121', '.1.'], ['22', '22'], ['2']],
    'glitzer': [['..0..', '..1..', '01210', '..1..', '..0..'], ['.1.', '121', '.1.'], ['2'], ['1']],
    'funke': [['12', '01'], ['.1.', '121', '.0.'], ['1'], ['2', '0']],
    'note': [['..122', '..1.2', '..1..', '001..', '000..'], ['.12', '.1.', '.1.', '00.', '00.'], ['.1.', '121', '.1.'], ['2']],
}


def deko(name, T):
    bilder = []
    for was, wie in T['schwebt']:
        a = zuschnitt(requisit(was))
        if wie != 'farbe':
            reihe(a, a[..., 3] > 0, T['dunst'][1:6] if wie == 'dunst' else wie)
        else:
            a[a[..., 3] > 0, :3] = raste(a[a[..., 3] > 0][:, :3])
        bilder.append(a)
    n = len(bilder)
    if T['teilchen']:
        bilder += [muster(z, T['teilchen'][1]) for z in TEILCHEN[T['teilchen'][0]]]
    if not bilder:
        bilder = [np.zeros((1, 1, 4), int)]
        n = 0
    o, teil = packen(bilder, 160)
    png('himmel/%s-deko' % name, o)
    stern = [t for t, (_, wie) in zip(teil, T['schwebt']) if wie != 'dunst']      # Sonne, Mond: nur einmal am Himmel
    return {'schwebt': [t for t in teil[:n] if t not in stern], 'stern': stern, 'teilchen': teil[n:] if T['teilchen'] else [], 'wind': T['teilchen'][2] if T['teilchen'] else None}


if __name__ == '__main__':
    os.makedirs(os.path.join(AUS, 'himmel'), exist_ok=True)
    for name in sys.argv[1:] or THEMEN:
        T = THEMEN[name]
        erde(name, T)
        meta('himmel/' + name, {'meer': '#' + farben([T['meer']])[0], **wolken(name, T), **inseln(name, T), **deko(name, T)})
