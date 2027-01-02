# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Setts Figur, zugleich das MUSTER für jeden neuen Kämpfer: Alles, was die Sprite-Werkzeuge über ihn wissen müssen, steht hier; figuren.py, skins.py, portraets.py, effekte.py lesen es und ändern sich nie.

Quellen: quellen/sett/ (sett_vorlagen.py). Von vorn seine Hero-Idle, Seite und Rücken aus dem alten Sheet des Spielgestalters. Er hat keine Beine, sondern gleitet auf den Tentakeln seiner Kutte. Der Knochenarm (D)
ist eine eigene Ebene (js/gruft.js), seine Skelette backt skelette.py.

PFLICHT  KUERZEL (Anfang der Dateinamen in quellen/pixellab/: <kürzel>_<bewegung>_<seite>_<saat>.png; eindeutig, zwei bis drei Buchstaben), ORIGINAL (seine Hero-Idle), auswahl(alle), PORTRAETS
         und quellen/<id>/grund.png (Grundhaltung s sw w nw n), koepfe.png (Zeilen neutral, Mund offen, Augen zu × dieselben fünf Spalten), idle.png (Hero-Idle, 20 Bilder je Zeile); Zellen 64 × 64, Bodenpunkt [32, 46].
MÖGLICH  AUSDRUCK {bewegung: 'schrei' | 'zu'}, LIEGT, ROH (Erklärung an den gleichnamigen Tabellen in figuren.py), HOEHER (so viele Pixel größer als 25 darf er sein), HALS (Farbe einer Lücke unter dem Kopf),
         idle(F) (sonst figuren.idle_standard), rand(F, a, kopf, d), rueckt(F, bew, seite, i), putze(F, o, a, s, d), SKINS mit skin_bild und skin_idle, effekte(E) für eigene Effektblätter.
F = Modul figuren, S = Modul skins, E = Modul effekte. Nur ihn backen: python3 arcade/the-pixel-cup/tools/figuren.py sett   (ebenso skins.py <skin>)
"""
import os

import numpy as np
from PIL import Image

KUERZEL, ORIGINAL = 'se', 'sett-the-adept-of-necromancy'
PORTRAETS = {'sett': ('Sett_the_Adept_of_Necromancy', 23, 12), 'sett-dunking-on-you': ('skin_Sett_Dunking_on_You', 23, 12)}      # Kartenbild und linke obere Ecke des Ausschnitts (portraets.py)
SKINS = ['sett-dunking-on-you']
HOEHER = 3


def auswahl(alle):
    """Je Bewegung: b = {Richtung: (Saat, Bilder)}, dauer in ms je Bild, teile, marken (figuren.py, Kopf). `alle(saat, bilder, s=(…))` setzt alle fünf Richtungen."""
    return {
    'idle': None,                                      # seine Hero-Idle (`idle_sett`)
    'lauf': dict(b={'s': (1, list(range(1, 10))), 'sw': (1, list(range(1, 10))), 'w': (1, list(range(1, 11))), 'nw': (1, list(range(1, 10))), 'n': (1, list(range(1, 10)))}, dauer=[60] + [0] * 9, zyklus=820, teile={'an': [0, 1], 'schleife': [1, 9]}),
    'w': dict(b=alle(1, [1, 2, 3, 4, 5, 7], n=(1, [1, 1, 2, 4, 5, 7])), dauer=[70, 80, 60, 90, 90, 70], teile={'an': [0, 2], 'aktiv': [2, 3], 'aus': [5, 1]}, marken={'schlag': 2}),
    'a': dict(b=alle(1, [1, 2, 3, 5, 6, 7, 8, 9, 11], s=(1, [1, 2, 3, 4, 6, 7, 8, 10, 11]), w=(1, [1, 2, 3, 5, 6, 7, 8, 10, 11])), dauer=[70, 90, 120, 90, 60, 90, 100, 80, 70], teile={'an': [0, 5], 'aktiv': [5, 2], 'aus': [7, 2]}, marken={'schlag': 5}),
    's': dict(b=alle(1, [1, 2, 3, 4, 5, 7, 9, 11], nw=(1, [1, 1, 2, 3, 4, 6, 8, 9])), dauer=[70, 80, 90, 60, 90, 100, 90, 70], teile={'an': [0, 3], 'aktiv': [3, 3], 'aus': [6, 2]}, marken={'schlag': 3}),
    # die Kutte geht auf (dieselben weit offenen Arme wie bei S, nur schnell), darunter schießt der Knochenarm hervor
    'd': dict(b=alle(1, [1, 3, 's.4', 's.6', 's.9', 's.11'], s=(1, ['s.1', 's.3', 's.4', 's.6', 's.9', 's.11']), sw=(1, ['s.1', 's.3', 's.4', 's.6', 's.9', 's.11']), w=(1, ['s.1', 's.3', 's.4', 's.6', 's.9', 's.11']), nw=(1, ['s.1', 's.2', 's.3', 's.5', 's.8', 's.9']), n=(1, ['s.1', 's.3', 's.4', 's.6', 's.9', 's.11'])), dauer=[50, 60, 70, 120, 80, 60], teile={'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, marken={'schlag': 2}),
    'treffer': dict(b=alle(1, [2, 3, 4, 6, 7], nw=(1, [5, 6, 5, 6, 7])), dauer=[40, 90, 90, 70, 60], teile={'an': [0, 1], 'schleife': [1, 2], 'aus': [3, 2]}),
    'schleudern': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 8, 9, 10, 11]), dauer=[40, 45, 75, 75, 75, 75, 70, 80, 80, 70], teile={'an': [0, 2], 'schleife': [2, 4], 'aus': [6, 4]}),
    'wackeln': dict(b=alle(1, list(range(8))), dauer=[75] * 8, teile={'schleife': [0, 8]}),
    'ko': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 12], sw=(1, [1, 2, 3, 's:4', 's:5', 's:6', 's:7', 's:8', 's:9', 's:12']), n=(1, [1, 2, 3, 'nw:4', 'nw:5', 'nw:6', 'nw:7', 'nw:8', 'nw:9', 'nw:12'])), dauer=[60, 60, 70, 70, 70, 80, 80, 90, 200, 400], teile={'an': [0, 9], 'schleife': [9, 1]}),
    'sieg': dict(b={'s': (1, ['a.1', 'a.6', 'a.7', 'a.8', 'a.7', 'a.9', 'a.7'])}, dauer=[90, 90, 90, 130, 130, 130, 130], teile={'an': [0, 3], 'schleife': [3, 4]}),      # er lacht mit hochgerissenen Armen
    }


LIEGT = {'ko': {'s': ('s', 1, 4, 12), 'w': ('s', 1, 5, 12)}}
# Hier bleibt seine Kapuze, wie PixelLab sie gemalt hat: Im Flug und auf dem Bauch liegend biegt sie sich, ein starr gedrehter Kopf passte nicht hinein
ROH = {('ko', 'nw'): (4, 12), ('ko', 'w'): (4, 4), **{('schleudern', q): (1, 9) for q in ('s', 'sw', 'w', 'nw', 'n')}}


def rand(F, a, k, d):
    """Setts Kapuze ist so schwarz wie seine Kutte, die Farben allein verraten nicht, wo sie sitzt. Darum: (Achse, Versatz), mit dem ihre Spitze am Rand der Figur liegt, oben bzw. im Liegen am Kopfende."""
    p = a[..., :3].astype(int)
    dunkel = (a[..., 3] > 0) & (p.max(-1) < 120)
    if not d:
        x = np.nonzero(dunkel)[1]
        mitte = int(np.median(x))
        dunkel[:, :max(0, mitte - 7)] = dunkel[:, mitte + 8:] = False
        y = int(np.nonzero(dunkel)[0].min())
        o = np.nonzero(k[..., 3])[0].min()
        spitze = lambda m, z: np.nonzero(m[z + 2:z + 9])[1]
        return 0, y - int(o), int(np.median(spitze(dunkel, y)) - np.median(spitze(k[..., 3] > 0, o)))
    q, z = np.nonzero(dunkel)[1], np.nonzero(k[..., 3])[1]
    return 1, int(q.min() - z.min() if d == 1 else q.max() - z.max())


def rueckt(F, bew, seite, i):
    """Die gemalte Kapuze hängt hier nach rechts und zieht die Suche mit: (dy, dx) Korrektur."""
    return (0, -4) if (bew, seite) == ('s', 'sw') and 4 <= i <= 9 else None


def putze(F, o, a, s, d):
    """Die gemalte Kapuze neben der echten: weg bis auf Ärmel, die zu einer Hand führen oder weiter hinausragen. o = Bild (wird geändert), s = Originalkopf, d = Drehung."""
    ys, xs = np.nonzero(s)
    y, x = np.mgrid[:F.Z, :F.Z]
    ueber = (y <= ys.min() + 10 if d == 0 else x <= xs.min() + 10 if d == 1 else x >= xs.max() - 10) & F.dicker(s, 5) & ~s
    p = o[..., :3].astype(int)
    arm = F.dicker((o[..., 3] > 0) & (p[..., 0] > 150) & ~F.dicker(s, 1), 4)
    o[ueber & ~arm] = 0


def idle(F):
    """Von vorn seine Hero-Idle, unverändert; Seite und Rücken federn mit den drei Bildern des alten Sheets im selben Takt, die Schrägen heben und senken sich mit."""
    IDLE, GEHT = F.vorlage('sett', 'idle'), F.vorlage('sett', 'geht')
    n, blatt = 40, np.zeros((F.Z * 8, F.Z * 40, 4), np.uint8)
    grund = {s: F.vorlage('sett', 'grund')[:, i * F.Z:(i + 1) * F.Z] for i, s in enumerate(F.SEITEN)}
    bild = lambda k: IDLE[k // 20 * F.Z:k // 20 * F.Z + F.Z, k % 20 * F.Z:k % 20 * F.Z + F.Z]
    hoch = [int(np.nonzero(bild(k)[..., 3].any(1))[0].min()) for k in range(n)]
    for r, (s, sp) in enumerate(F.REIHEN):
        for k in range(n):
            h, g, a = max(-1, min(1, hoch[k] - int(np.median(hoch)))), grund[s], np.zeros((F.Z, F.Z, 4), np.uint8)
            if s == 's':
                a = bild(k)
            elif s in ('w', 'n'):
                z, c = (1 if s == 'w' else 0) * F.Z, (1 - h) * F.Z
                a = GEHT[z:z + F.Z, c:c + F.Z]
            else:
                a[37:] = g[37:]
                if h < 0:
                    a[:36], a[36] = g[1:37], g[36]
                elif h > 0:
                    a[1:37] = g[:36]
                else:
                    a[:37] = g[:37]
            blatt[r * F.Z:(r + 1) * F.Z, k * F.Z:(k + 1) * F.Z] = a[:, ::-1] if sp else a
    return blatt, dict(dauer=[100] * n, teile={'schleife': [0, n]}), {}


# ---- Sett Dunking on You ----------------------------------------------------------------------------------------------------------------------------------
# Dieselbe Figur wie Sett, nur glimmt unter der Kapuze kein rotes Auge, sondern ein türkises auf der anderen Seite. Er schaut immer damit, auch wenn Sett die Augen zu hat.
DUNK = 'sett-dunking-on-you'
DUNKAUGE = {'s': [(31, 29, 'ffffff'), (31, 30, '000000'), (31, 33, '00ecfe'), (31, 34, '00ecfe')], 'sw': [(31, 27, 'ffffff'), (31, 28, '000000'), (31, 30, '00ecfe'), (31, 31, '00ecfe')], 'w': [(31, 26, '00ecfe'), (31, 27, '00ecfe')]}


def dunkbild(F, S, a, v, d, dy, dx):
    o = a.copy()
    o[F.ist(a, [F.rgb('ff0000')])] = (*F.rgb('b47b31'), 255)
    if v in DUNKAUGE:
        t = np.zeros_like(a)
        for y, x, h in DUNKAUGE[v]:
            t[y, x] = (*F.rgb(h), 255)
        t = np.roll(S.wende(t, d, F.kopf('sett', v, '', 0)), (dy, dx), (0, 1))
        m = (t[..., 3] > 0) & (o[..., 3] > 0)
        o[m] = t[m]
    return F.rasten(o, S.PAL[DUNK])


def skin_bild(F, S, skin, bew, seite, k, rechts):
    sch, i = S.bildnr('sett', bew, seite, k)
    a = F.streifen('sett', *sch)[0][i]
    v, d, dy, dx, _ = F._kopf[('sett', *sch)][i]
    roh = F.ROH.get(('sett', sch[0], sch[1]))
    return dunkbild(F, S, a, '' if roh and roh[0] <= i <= roh[1] else v, d, dy, dx)      # wo die Kapuze gemalt blieb, sieht man kein Auge


def skin_idle(F, S, skin):
    """Von vorn seine Hero-Idle (48 Bilder auf Setts 40 verteilt); sonst wie Sett."""
    h, blatt = S.hero(DUNK), np.array(Image.open(os.path.join(F.ZIEL, 'sett-idle.png')).convert('RGBA'))
    for r, (s, sp) in enumerate(F.REIHEN):
        g = F.vorlage('sett', 'grund')[:, F.SEITEN.index(s) * F.Z:F.SEITEN.index(s) * F.Z + F.Z]
        for k in range(40):
            z = np.s_[r * F.Z:(r + 1) * F.Z, k * F.Z:(k + 1) * F.Z]
            if s == 's':
                o, q = np.zeros((F.Z, F.Z, 4), np.uint8), k * 48 // 40
                o[16:49, 17:43] = h[:33, q * 26:q * 26 + 26]
                blatt[z] = o
                continue
            a = blatt[z][:, ::-1] if sp else blatt[z]
            dy = int(np.nonzero(a[..., 3].any(1))[0].min() - np.nonzero(g[..., 3].any(1))[0].min())
            o = dunkbild(F, S, a, s, 0, dy, 0)
            blatt[z] = o[:, ::-1] if sp else o
    return blatt


# ── PixelLab (Rezept: pixellab.py) ──
WER = 'chibi hooded necromancer with a big pointed black hood hat with a curled tip that hides the eyes, small bare hands, long black robe; he has no legs, the hem of his robe ends in short curling black tentacles he glides on'
POSE = {'s':'standing on the curled hem of his robe, facing the viewer, both small hands held together in front of his chest','sw':'standing on the curled hem of his robe, facing the viewer and a little to the left, hands in front of his chest','w':'standing on the curled hem of his robe, side view facing left, hands in front of his chest','nw':'standing on the curled hem of his robe, seen diagonally from behind, facing away to the upper left','n':'standing on the curled hem of his robe, seen exactly from behind, no face visible'}
REIN = ' Only the character moves: no legs or feet appear, no magic, no glow, no smoke, no flashes, no smears, no particles, no weapon, no skeleton. The hood stays on and never changes its shape. Hands keep their small normal size.'
BEWEGUNGEN = {
 'lauf':(16,0,'He glides {v} smoothly, leaning forward a little, the tentacles at the hem of his robe wriggle and crawl along the ground like an octopus, the tip of his hood sways. A full crawling cycle that keeps going, moving on the spot.'),
 'w':(8,1,'He ducks a little, then raises one arm straight up high with an open hand, as if pulling something up out of the ground, holds this for a moment, then returns to the starting pose.'),
 'a':(12,1,'He bends down deep and presses both open hands to the ground in front of him, then rises powerfully and lifts both arms high above his head, holds this for a moment, then returns to the starting pose.'),
 's':(12,1,'He crosses both arms in front of his chest, then sweeps both arms wide open to the left and the right like a conductor in front of an orchestra, chin up, holds this for a moment, then returns to the starting pose.'),
 'treffer':(8,1,'He is hit: his body jerks back {k}, his arms fly up, the robe flutters. He stays like this for a moment, then returns to the starting pose.'),
 'schleudern':(12,1,'He is thrown backwards through the air {f}. He flies like this helplessly with a fluttering robe, lands, then quickly gets back up into the starting pose.'),
 'wackeln':(8,1,'He is stunned and dizzy: arms hanging, his whole body wobbles and sways helplessly from side to side, the hem of his robe staying in place.'),
 'ko':(12,0,'He is knocked out: he sinks down, falls over and ends lying flat on the ground on his back, arms spread, robe spread out, not moving.'),
 'sieg':(12,1,'He throws both arms high into the air and laughs triumphantly with his head thrown back, shaking, for a while, then lowers them and returns to the starting pose.'),
}
# Setts Skelette: je Haltung nur EINE Drehung aus den Sheets (`/generate-8-rotations-v3`), benutzt sind allein die Schrägen (quellen/sett/skelette-schraeg.png): Archer Saat 1, zielend 2, Bogen ohne Pfeil 2 (Text: „holding a tall
# brown wooden bow upright in front of him, no arrow“), mit Dolch 2, Knight 2, Knight ohne Waffe 1; dazu je ein Lauf aus 16 Bildern (sk_*, Saat 1). Alles andere sind die Originalbilder.
SKELETTE = {'sett':'chibi hooded necromancer, big pointed black hood hat with a curled tip that covers the eyes, small visible face, small bare hands held together in front of the chest, long black robe whose hem ends in curling black tentacles instead of legs',
 'archer':'chibi skeleton archer with a big white skull, glowing green eyes, iron kettle hat with a green feather, bare white ribs and bones, a brown wooden bow slung over the back, red gloves, brown boots',
 'knight':'chibi skeleton death knight in heavy black spiked plate armor, horned black helmet with glowing red eyes, a huge black greatsword with a green glowing core carried upright on the back'}
