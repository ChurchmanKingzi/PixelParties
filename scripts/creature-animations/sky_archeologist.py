# -*- coding: utf-8 -*-
"""Idle-Animation für „Sky Archeologist“ (Creature) — der weißhaarige alte Archäologe holt mit der Spitzhacke über den Kopf aus und schlägt vor sich in den Boden.

RUNDE 11 (Spielgestalter 31.12.2026: „mit PixelLab neubauen, er soll tatsächlich mit seiner Spitzhacke zuschlagen, weiterhin im Stil des Spiels“).

Quellen (src/, alle Pixel nur in Farben der beiden Originalposen):
* sky-archeologist.png (23×28): Originalfigur, Hacke erhoben = Ruhebild (Frame 0). PICK: [["MotiveMoe", 466, 1]].
* sky-archeologist-schlag.png (17×29): ORIGINALPOSE des Spielgestalters beim Zuschlagen (MotiveMoe, Ebene 459 „Mine Mine Mine“) = Einschlag.
* sky-archeologist-pixellab.png (10 Bilder à 64×64): Zwischenbilder von PixelLab (/animate-with-text-v3, Anfangs- und Endbild = die beiden Originalposen,
  Saaten 1–3 je Richtung, die besten Bilder gewählt), eingerastet auf die Originalfarben. PixelLab wird zum Bauen nicht gebraucht.
  Aufruf: `auftrag` aus arcade/moe-wars/tools/pixellab.py, 64×64, frame_count 8, 1 Generierung je Lauf. Text (Schlag): „small old archeologist with white hair and
  white beard, brown coat, holding a long pickaxe with a dark wooden handle and gray steel head. He swings the pickaxe forward and down in one fast powerful
  overhead strike … until the steel head hits the ground in front of his feet. Feet stay planted in place, facing right, static camera, the pickaxe keeps its
  length and shape.“ Heben ebenso („pulls the pickaxe out of the ground and lifts it back up …“).

Was hier an den Zwischenbildern vereinheitlicht wird: Schwungschlieren weg, KOPF immer aus einer der beiden Originalposen (sonst wandern Auge und Bart),
Mantel braun wie im Original, Stiel und Eisen in den Tönen des Originals; verwischte Hacken sind durch gespiegelte bzw. um 90° gedrehte saubere ersetzt
(45° = Original, 67° und 90° = PixelLab). Nichts wird stufenlos gedreht.

Leinwand 64×64 (Originalfigur bei (16,18), Sohle immer Zeile 45), am Ende auf den Bewegungsraum zugeschnitten. `kern` = Ruhefigur: Größe und Platz auf dem
Brett bleiben wie beim alten Sheet, obwohl die Hacke über den Kopf und unter die Sohle schwingt.

Ablauf (36 Frames à 60 ms = 2,16 s, nahtlos; Spielgestalter 31.12.2026: „verharrt zu lange bei den beiden vorgegebenen Frames, wirkt stiff“ → kein Bild steht
länger als zwei Frames, in beiden Originalposen sackt der Oberkörper 1 px ein und federt 1 px hoch): Hacke oben setzen → Ausholen über 67°, 90°, 112° bis hinter
den Kopf, strecken → Schlag in zwei Bildern → Einschlag mit Steinsplittern, nachfedern, Luft holen → Hacke in sechs Bildern wieder hochheben.
"""
import os
import sys

import numpy as np

import anim_lib as L
import anim_textur as TX

MS, G, OX, OY = 60, 64, 16, 18
RUHE, TIEF, PL = L.lade('sky-archeologist'), L.lade('sky-archeologist-schlag'), L.lade('sky-archeologist-pixellab')
W67, W90, W90B, W135, S30, S_20, S_45, H_45, H0, H40 = range(10)     # Bilder des PixelLab-Streifens (Winkel der Hacke; W = Ausholen, S = Schlag, H = Heben)

BRAUN, STIEL, STIEL_L, EISEN_R = (49, 24, 0), (24, 16, 13), (47, 28, 24), (45, 45, 45)
EISEN = {(131, 126, 121): (160, 160, 160), (123, 123, 123): (160, 160, 160), (189, 189, 189): (180, 180, 180), (213, 213, 213): (201, 201, 201),
         (246, 246, 246): (201, 201, 201), (246, 255, 255): (201, 201, 201), (90, 92, 80): EISEN_R, (41, 41, 41): EISEN_R, (0, 0, 0): STIEL}


def lege(spr, x, y):
    return L.platz(spr, G, G, x, y)


ruhe, tief = lege(RUHE, OX, OY), lege(TIEF, OX, OY + 5)


def ueber(unten, oben):
    out, m = unten.copy(), oben[..., 3] > 0
    out[m] = oben[m]
    return out


def gleich(a, f):
    return (a[..., 3] > 0) & (a[..., :3] == np.array(f)).all(axis=2)


def weg(a, *kaesten):
    """Rechtecke (x0, y0, x1, y1; einschließlich) leeren."""
    for x0, y0, x1, y1 in kaesten:
        a[y0:y1 + 1, x0:x1 + 1] = 0
    return a


def eisen(a, x0, y0=0, y1=63):
    """Hacke ab Spalte x0: Töne des Originals (kein Reinschwarz am Stiel, Eisen nur 160/180/201 mit Rand 45)."""
    t = a[y0:y1 + 1, x0:]
    alt = t.copy()
    for von, nach in EISEN.items():
        t[gleich(alt, von), :3] = nach
    hell = np.zeros((G, G), bool)                                 # offene Eisenkanten mit dem Randton schließen
    for c in ((160, 160, 160), (180, 180, 180), (201, 201, 201)):
        hell[y0:y1 + 1, x0:] |= gleich(t, c)
    for y, x in zip(*np.nonzero(hell)):
        for Y, X in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if not a[Y, X, 3]:
                a[Y, X] = (*EISEN_R, 255)
    return a


def mantel(a, x1=20, y0=35, y1=37):
    """Mantelrücken braun wie im Original (PixelLab machte daraus eine graue Weste)."""
    t = a[y0:y1 + 1, :x1 + 1]
    for f in ((90, 92, 80), (131, 126, 121), (123, 123, 123)):
        t[gleich(t, f), :3] = BRAUN
    return a


def kopf(a, quelle, dx, dy, zeilen, x1=25):
    """Kopf einer Originalpose (Zeilen auf der Leinwand der Quelle, Spalten 16 … x1) auf das Bild setzen."""
    y0, y1 = zeilen
    t = np.zeros_like(a)
    t[y0 + dy:y1 + 1 + dy, 16 + dx:x1 + 1 + dx] = quelle[y0:y1 + 1, 16:x1 + 1]
    return ueber(a, t)


def bild(i):
    return PL[:, i * G:(i + 1) * G].copy()


def abbilden(punkte, f):
    a = L.leer(G, G)
    for (x, y), c in punkte.items():
        X, Y = f(x, y)
        a[Y, X] = (*c, 255)
    return a


def punkte(a):
    return {(int(x), int(y)): tuple(int(v) for v in a[y, x, :3]) for y, x in zip(*np.nonzero(a[..., 3]))}


SCHLIERE67 = ((37, 0, 63, 21), (38, 22, 63, 63))


# --- Hacken -----------------------------------------------------------------------------------------------------------------------------------
def hacke45():
    """Hacke des Originals (Gelenk (35, 21)), Stiel bis Zeile 30."""
    a = ruhe.copy()
    weg(a, (0, 31, 63, 63), (0, 24, 25, 30))
    a[30, 25] = 0
    return punkte(a)


def hacke67():
    a = eisen(weg(bild(W67), *SCHLIERE67, (0, 0, 22, 63), (0, 31, 63, 63), (0, 24, 25, 30)), 22)
    return punkte(a)


def hacke90():
    """Senkrechte Hacke aus W90B: rechte Hälfte sauber, links gespiegelt; Stiel Spalten 23/24, Zeilen 14–29."""
    r, d, g, i = EISEN_R, (160, 160, 160), (180, 180, 180), (201, 201, 201)
    rechts = {(25, 15): r, (26, 15): r, (25, 16): i, (26, 16): i, (27, 16): r, (25, 17): r, (26, 17): g, (27, 17): i, (28, 17): r, (26, 18): r, (27, 18): g,
              (28, 18): g, (29, 18): r, (27, 19): r, (28, 19): d, (29, 19): d, (30, 19): r, (28, 20): r, (29, 20): d, (30, 20): r, (29, 21): r, (30, 21): r}
    p = {**rechts, **{(47 - x, y): c for (x, y), c in rechts.items()}}
    for y in range(15, 30):
        p[(23, y)] = STIEL if y % 5 else STIEL_L
        p[(24, y)] = STIEL if y % 5 != 2 else STIEL_L
    p[(23, 16)] = (80, 48, 41)
    return p


H45, H67, H90 = hacke45(), hacke67(), hacke90()


# --- Schlüsselbilder --------------------------------------------------------------------------------------------------------------------------
def baue():
    k = {'ruhe': ruhe, 'tief': tief}

    a = eisen(weg(bild(W67), *SCHLIERE67), 26, 0, 30)
    a = eisen(a, 22, 0, 23)
    k['aus67'] = kopf(mantel(a), ruhe, 0, 0, (24, 30), 24)

    a = weg(bild(W90), (0, 0, 63, 23), (27, 0, 63, 29), (28, 0, 63, 63), (25, 24, 26, 29))
    a = kopf(mantel(a), ruhe, 0, 0, (24, 30), 24)
    k['aus112'] = ueber(a, abbilden(H67, lambda x, y: (52 - x, y)))
    k['aus90'] = ueber(a, abbilden(H90, lambda x, y: (x + 2, y)))

    a = weg(bild(W135), (0, 0, 63, 23), (0, 24, 16, 63))
    a[29, 28, :3] = BRAUN
    a = kopf(mantel(a, 21), ruhe, 1, 0, (24, 28), 25)
    a = kopf(a, ruhe, 1, 0, (29, 30), 23)
    a = ueber(a, abbilden({p: c for p, c in H45.items() if p[1] <= 28}, lambda x, y: (50 - x, y - 3)))
    # Stiel vom Gelenk bis in die Hand (gerade Diagonale)
    for y in range(22, 29):
        for dx, c in ((-1, STIEL), (0, STIEL_L), (1, STIEL)):
            a[y, y - 3 + dx] = (*c, 255)
    k['aus135'] = L.versetze(a, -1, 0)

    a = eisen(bild(S30), 30)
    a = eisen(a, 27, 19, 31)
    a[35:37, 19][a[35:37, 19, 3] > 0] = (*BRAUN, 255)              # verirrte Ärmelfarbe im Rücken
    k['hoch25'] = L.versetze(kopf(mantel(a), tief, -1, 1, (23, 32)), 1, 0)

    a = weg(bild(S_20), (34, 0, 63, 63), (31, 46, 63, 63), (33, 0, 63, 63))
    a = kopf(mantel(a, 25, 35, 38), tief, 4, 1, (23, 33))
    k['ab20'] = ueber(abbilden(H67, lambda x, y: (32 - (y - 30), 39 + (x - 26))), a)

    a = eisen(bild(S_45), 29)
    k['ein45'] = kopf(mantel(a), tief, 1, 1, (23, 33))

    a = weg(bild(H_45), (26, 40, 63, 63), (0, 46, 63, 63))
    a = L.versetze(kopf(mantel(a), tief, 1, 0, (23, 33)), -1, 0)
    k['heb45'] = ueber(a, abbilden({p: c for p, c in H45.items() if p[1] <= 29}, lambda x, y: (x - 5, 68 - y)))

    a = weg(bild(H0), (28, 0, 63, 63))
    a = kopf(mantel(a), tief, 0, 1, (23, 32))
    k['heb20'] = ueber(abbilden(H67, lambda x, y: (28 - (y - 30), 34 + (x - 26))), a)
    k['heb0'] = ueber(abbilden(H90, lambda x, y: (28 - (y - 29), 34 + (x - 23))), a)

    a = eisen(weg(bild(H40), (42, 0, 63, 24), (43, 25, 63, 63)), 28)
    k['heb40'] = L.versetze(kopf(mantel(a), tief, 1, 1, (23, 32)), -1, 0)
    return k


K = baue()


def tiefer(a, zeile, x1=G):
    """Oberkörper sackt 1 px ein: Zeile entfällt, alles darüber (Spalten < x1) rückt starr nach."""
    out = a.copy()
    out[1:zeile + 1, :x1], out[0, :x1] = a[:zeile, :x1], 0
    return out


R, T, A135 = K['ruhe'], K['tief'], K['aus135']
R_AUF, R_AB = TX.streck_zeile(R, OY + 21, 1), tiefer(R, OY + 21)  # über der Gürteltasche 1 px höher/tiefer (Arm und Hacke starr)
T_AUF, T_AB = TX.streck_zeile(T, 35, 1), tiefer(T, 36, 27)        # nur Kopf und Schultern, die Hacke bleibt im Boden
A_AUF = TX.streck_zeile(A135, OY + 21, 1)                        # beim Ausholen strecken

ABLAUF = [R, R_AB, R_AB, R, R_AUF, R_AUF] \
    + [K['aus67'], K['aus67'], K['aus90'], K['aus112'], A135, A135, A_AUF, A_AUF, A135] \
    + [K['hoch25'], K['ab20'], K['ein45'], K['ein45']] \
    + [T_AB, T_AB, T, T_AUF, T_AUF, T] \
    + [K['heb45'], K['heb45'], K['ein45'], K['heb20'], K['heb20'], K['heb0'], K['heb0'], K['hoch25'], K['hoch25'], K['heb40'], K['heb40']]
N = len(ABLAUF)
EIN = next(i for i, a in enumerate(ABLAUF) if a is K['ein45'])    # Frame des Einschlags

# Steinsplitter: 2×2 mit Licht oben links, werfen im Bogen; (Start x, y, vx, vy je Frame, Lebensdauer). Schwerkraft 0,8 px/Frame².
SPLITTER = [(33, 48, -1.5, -3.0, 8), (36, 48, 0.6, -3.7, 9), (39, 47, 1.4, -2.3, 7), (30, 48, -0.9, -2.0, 6)]
STEIN = {(0, 0): (201, 201, 201), (1, 0): (160, 160, 160), (0, 1): (131, 126, 121), (1, 1): (90, 92, 80)}


def frame(i, nur=None):
    a, s = ABLAUF[i], L.leer(G, G)
    t = (i - EIN) % N
    if nur is None:
        for x, y, vx, vy, leben in SPLITTER:
            if t >= leben:
                continue
            X, Y = int(round(x + vx * (t + 1))), int(round(y + vy * (t + 1) + 0.4 * (t + 1) ** 2))
            for (dx, dy), c in STEIN.items():
                s[Y + dy, X + dx] = (*c, 255)
    return ueber(s, a)                                           # Splitter fliegen hinter Figur und Hacke


def zuschnitt(frames, rand=2):
    m = np.any([f[..., 3] > 0 for f in frames], axis=0)
    ys, xs = np.nonzero(m)
    return int(xs.min()) - rand, int(ys.min()) - rand, int(xs.max()) + 1 + rand, int(ys.max()) + 1 + rand


if __name__ == '__main__':
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    alle = [frame(i) for i in range(N)]
    x0, y0, x1, y1 = zuschnitt(alle)
    frames = [f[y0:y1, x0:x1] for f in alle]
    assert np.array_equal(alle[0], ruhe), 'Frame 0 muss das Original sein'
    L.pruefe(frames, quelle=np.concatenate([RUHE.reshape(-1, 4), TIEF.reshape(-1, 4)])[None])
    kern = {'x': OX - x0, 'y': OY - y0, 'w': RUHE.shape[1], 'h': RUHE.shape[0]}
    L.speichern('sky-archeologist', 'Sky Archeologist', frames, MS, prev, face_x=OX - x0 + 11.5, extra={'kern': kern})
    if prev:
        os.makedirs(prev, exist_ok=True)
        nr = [0, 1, 4, 6, 9, 10, 15, 16, 17, 19, 28, 30]
        L.streifen(prev + '/sky-archeologist-strip.png', [frames[i] for i in nr], spalten=4, scale=9)
