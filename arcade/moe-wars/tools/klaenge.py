# -*- coding: utf-8 -*-
"""MOE Wars: eigene Klänge, rein synthetisch.   python3 arcade/moe-wars/tools/klaenge.py   → arcade/moe-wars/klaenge/*.ogg + liste.json; mit Namen dahinter nur diese

Kurz und knackig (Schüsse unter 0,15 s, Tode unter 0,5 s), damit auch bei vielen Gegnern jeder Klang seinem Ereignis zuzuordnen ist. Jede Tierart hat
eine eigene Stimme für Schuss und Tod (Abschnitt „Tierstimmen“), je drei Varianten `_1`…`_3`, die arcade/shared/klang.js zufällig wechselt. Lautheit angeglichen (Spitze −1 dB, dazu ein weicher Begrenzer). Braucht numpy und ffmpeg (libvorbis).
"""
import json
import os
import re
import subprocess
import tempfile
import sys
import wave
import zlib

import numpy as np

SR = 32000
AUS = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'klaenge'))
RNG = np.random.default_rng(31122026)


def zeit(sek):
    return np.arange(int(sek * SR)) / SR


def huell(t, an, ab, start=0.0):
    x = t - start
    return np.where(x < 0, 0, np.clip(x / an, 0, 1) * np.exp(-np.clip(x - an, 0, None) / ab))


def ton(f, form='sinus', puls=.5):
    """f = Frequenzverlauf je Abtastwert."""
    p = np.cumsum(f) / SR
    if form == 'sinus':
        return np.sin(2 * np.pi * p)
    q = p % 1
    if form == 'dreieck':
        return 4 * np.abs(q - .5) - 1
    if form == 'rechteck':
        return np.where(q < puls, 1.0, -1.0)
    return 2 * q - 1


def tief(x, fc):
    a = np.exp(-2 * np.pi * np.broadcast_to(fc, x.shape) / SR)
    y, s = np.zeros_like(x), 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s
        y[i] = s
    return y


def band(x, f, guete):
    """Resonanzfilter (Zustandsvariablen) mit Frequenzverlauf f: gibt Tierstimmen ihren Vokal."""
    y, lo, bd = np.zeros_like(x), 0.0, 0.0
    f = np.broadcast_to(f, x.shape)
    for i in range(len(x)):
        g = 2 * np.sin(np.pi * min(f[i], SR / 7) / SR)
        lo += g * bd
        hi = x[i] - lo - bd / guete
        bd += g * hi
        y[i] = bd
    return y


def rausch(t):
    return RNG.standard_normal(len(t))


def kurve(t, *punkte):
    """Stückweise Verlauf aus (Zeit, Wert)."""
    return np.interp(t, [p[0] for p in punkte], [p[1] for p in punkte])


def note(t, f, start, ab=.09, form='dreieck'):
    return ton(np.full_like(t, f), form) * huell(t, .003, ab, start)


def puff(t, laut=1.0, hell=2600, ab=.06):
    return tief(rausch(t), kurve(t, (0, hell), (ab * 3, 350))) * huell(t, .002, ab) * laut


K = {}


def klang(f):
    K[f.__name__] = f
    return f


# ── Schüsse ───────────────────────────────────────────────────────────
@klang
def schuss():                    # Molinda: helles „piu“ mit Herzklopfen
    t = zeit(.13)
    return ton(kurve(t, (0, 1500), (.03, 1050), (.13, 520)), 'dreieck') * huell(t, .002, .035) + .5 * ton(kurve(t, (0, 260), (.05, 110))) * huell(t, .002, .03)


@klang
def schuss_helferin():
    t = zeit(.12)
    return ton(kurve(t, (0, 1900), (.12, 1300))) * huell(t, .003, .03)


@klang
def schuss_boss():
    t = zeit(.17)
    return ton(kurve(t, (0, 720), (.17, 190)), 'rechteck', .4) * huell(t, .003, .05) + .6 * ton(kurve(t, (0, 200), (.1, 75))) * huell(t, .002, .05)


@klang
def muster():                    # Magenta/Mary: schillernder Akkord
    t = zeit(.42)
    return sum(note(t, f, i * .028, .11) for i, f in enumerate((523, 659, 784, 1047, 1319))) + .3 * puff(t, 1, 5000, .05)


@klang
def feuer():
    t = zeit(.4)
    return tief(rausch(t), kurve(t, (0, 700), (.1, 2600), (.4, 400))) * huell(t, .03, .1) * 1.4 + .5 * ton(kurve(t, (0, 170), (.4, 70))) * huell(t, .01, .1)


# ── Tode: Stimme des Tiers + „plopp“ + Glitzern ───────────────────────
def glitzer(t, start, oktave=1.0, laut=.45):
    return laut * sum(note(t, f * oktave, start + i * .035, .06, 'sinus') for i, f in enumerate((1568, 2093, 2637)))


def plopp(t, start=0.0):
    x = t - start
    return ton(np.where(x < 0, 200, 200 + 900 * np.clip(x / .05, 0, 1))) * huell(t, .002, .03, start) + tief(rausch(t), 3000) * huell(t, .002, .045, start) * .9


@klang
def eep():                       # Magentas erschrockenes Quieken
    t = zeit(.42)
    return .7 * ton(kurve(t, (0, 1400), (.05, 2300), (.12, 1500)), 'dreieck') * huell(t, .003, .04) + plopp(t, .04) + glitzer(t, .1, 1.12)


@klang
def tod_phoenix():
    t = zeit(.8)
    return ton(kurve(t, (0, 1500), (.1, 2100), (.5, 420)), 'saege') * huell(t, .01, .14) * .4 + tief(rausch(t), kurve(t, (0, 900), (.08, 3600), (.7, 250))) * huell(t, .01, .2) * 1.5 + ton(kurve(t, (0, 180), (.4, 45))) * huell(t, .003, .16) + glitzer(t, .25, .75)


@klang
def tod_boss():
    t = zeit(1.5)
    x = ton(kurve(t, (0, 190), (.7, 32))) * huell(t, .004, .35) * 1.3 + tief(rausch(t), kurve(t, (0, 4200), (1.2, 180))) * huell(t, .004, .32) * 1.2
    return x + .5 * sum(note(t, f, .18 + i * .075, .2) for i, f in enumerate((1568, 1319, 1047, 784, 659, 523)))


# ── Treffer und Schaden ───────────────────────────────────────────────
@klang
def treffer():                   # Herz trifft, Gegner lebt noch
    t = zeit(.1)
    return ton(kurve(t, (0, 1100), (.03, 1900)), 'rechteck', .3) * huell(t, .001, .02) + .7 * tief(rausch(t), 4000) * huell(t, .001, .015) + .7 * ton(kurve(t, (0, 330), (.06, 140))) * huell(t, .001, .025)


@klang
def verletzt():                  # Molinda verliert ein Herz
    t = zeit(.6)
    x = ton(kurve(t, (0, 880), (.08, 700), (.081, 520), (.35, 260)), 'rechteck', .35) * huell(t, .003, .16) * .8
    return x + tief(rausch(t), 1400) * huell(t, .001, .06) * 1.3 + ton(kurve(t, (0, 170), (.2, 50))) * huell(t, .002, .1) * 1.2


@klang
def explosion():
    t = zeit(.7)
    return tief(rausch(t), kurve(t, (0, 5000), (.12, 1500), (.7, 150))) * huell(t, .002, .15) * 1.8 + ton(kurve(t, (0, 210), (.3, 38))) * huell(t, .002, .16) * 1.2


@klang
def zuender():
    t = zeit(.5)
    an = (np.sin(2 * np.pi * kurve(t, (0, 5), (.5, 13)) * t) > 0).astype(float)
    return ton(kurve(t, (0, 700), (.5, 1500)), 'rechteck', .3) * tief(an, 300) * kurve(t, (0, .5), (.5, 1)) * .6


# ── Bewegung ──────────────────────────────────────────────────────────
@klang
def zisch():                     # fällt oder saust vorbei
    t = zeit(.42)
    return band(rausch(t), kurve(t, (0, 700), (.16, 3200), (.42, 600)), 2.2) * np.sin(np.pi * np.clip(t / .42, 0, 1)) ** 2 + .25 * ton(kurve(t, (0, 2300), (.1, 3000), (.3, 1700))) * huell(t, .02, .08)


@klang
def warnung():
    t = zeit(.34)
    return sum(ton(np.full_like(t, 1245.0), 'rechteck', .5) * huell(t, .002, .03, s) for s in (0, .14))


@klang
def einschlag():                 # Hase landet
    t = zeit(.35)
    return ton(kurve(t, (0, 260), (.12, 55))) * huell(t, .002, .08) * 1.3 + tief(rausch(t), 900) * huell(t, .002, .06) + .4 * ton(kurve(t, (.05, 300), (.14, 760), (.2, 500))) * huell(t, .01, .05, .06)


@klang
def ramme():                     # Monia dasht
    t = zeit(.75)
    return band(rausch(t), kurve(t, (0, 300), (.15, 2200), (.75, 350)), 1.6) * huell(t, .05, .22) * 1.2 + ton(kurve(t, (0, 70), (.12, 190), (.75, 60)), 'saege') * huell(t, .03, .2) * .5


@klang
def anlauf():                    # Monia scharrt: zwei Stöße aufsteigend
    t = zeit(.4)
    return sum(ton(kurve(t, (0, 150), (.4, 420)), 'saege') * huell(t, .01, .05, s) for s in (0, .13, .24)) * .8


@klang
def aufprall():
    t = zeit(.5)
    return ton(kurve(t, (0, 190), (.2, 36))) * huell(t, .001, .12) * 1.5 + tief(rausch(t), kurve(t, (0, 2600), (.3, 200))) * huell(t, .001, .08) * 1.3


# ── Beute und Bombe ───────────────────────────────────────────────────
@klang
def heilen():
    t = zeit(.75)
    return sum(note(t, f, i * .07, .16) for i, f in enumerate((784, 988, 1175, 1568))) + .3 * glitzer(t, .3)


@klang
def bombe_beute():
    t = zeit(.45)
    return sum(note(t, f, i * .06, .1, 'rechteck') * .6 for i, f in enumerate((523, 784, 1047)))


@klang
def beute_faellt():
    t = zeit(.3)
    return note(t, 1318, 0, .08) + note(t, 1760, .07, .1)


@klang
def bombe_los():
    t = zeit(.55)
    return ton(kurve(t, (0, 260), (.55, 1250)), 'dreieck') * kurve(t, (0, .3), (.45, 1), (.55, 0)) + .4 * tief(rausch(t), 2500) * kurve(t, (0, 0), (.45, .8), (.55, 0))


@klang
def moe_explosion():
    t = zeit(2.2)
    x = ton(kurve(t, (0, 160), (1.2, 28))) * huell(t, .003, .55) * 1.6 + tief(rausch(t), kurve(t, (0, 6500), (.3, 2200), (2, 160))) * huell(t, .003, .42) * 1.5
    return x + .55 * sum(note(t, f, .12 + i * .06, .5) for i, f in enumerate((523, 659, 784, 1047, 1319, 1568, 2093)))


@klang
def upgrade():
    t = zeit(.9)
    return sum(note(t, f, i * .08, .22) for i, f in enumerate((523, 659, 784, 1047, 1319)))


@klang
def bluete():
    t = zeit(.16)
    return ton(kurve(t, (0, 520), (.05, 1100))) * huell(t, .002, .04) + .4 * tief(rausch(t), 3500) * huell(t, .001, .03)


# ── Intermezzo: Bühne und Show (Töne aus C-Dur wie Megus Lied) ─────────
@klang
def licht():                     # Schalter klackt, die Scheinwerfer gehen an
    t = zeit(.5)
    return 1.3 * puff(t, 1, 3800, .012) + .8 * ton(kurve(t, (0, 95), (.09, 60))) * huell(t, .002, .05) + .5 * ton(kurve(t, (0, 400), (.5, 1250)), 'dreieck') * huell(t, .12, .12, .05)


@klang
def dunkel():                    # Zeit im Dunkeln läuft ab: dumpfes Ticken
    t = zeit(.16)
    return ton(kurve(t, (0, 340), (.16, 150)), 'dreieck') * huell(t, .003, .045) + .35 * ton(kurve(t, (0, 175), (.16, 80)), 'rechteck', .3) * huell(t, .003, .04)


@klang
def show():                      # ein heller Synth-Akkordtupfer
    t = zeit(.3)
    return sum(note(t, f, i * .012, .06, 'rechteck') * .5 + note(t, f * 2, i * .012, .04) for i, f in enumerate((523.25, 659.26, 783.99)))


@klang
def kanone():                    # Konfettikanone: Knall, dann Glitzern
    t = zeit(.5)
    return 1.2 * puff(t, 1, 3200, .05) + ton(kurve(t, (0, 210), (.12, 60))) * huell(t, .002, .06) + .45 * sum(note(t, f, .07 + i * .035, .05) for i, f in enumerate((1568, 2093, 1760, 2637, 2349)))


@klang
def buch():                      # Seiten blättern, dann zwei Glockentöne
    t = zeit(.45)
    return .8 * puff(t, 1, 5200, .03) + .7 * tief(rausch(t), 4200) * huell(t, .01, .03, .06) + .8 * note(t, 1174.7, .1, .1) + .7 * note(t, 1760, .18, .12)


# ── Superfan und Melissas Absturz ─────────────────────────────────────
def johlen(t, f0, start, ab):    # „Wuuu!“
    x = ton(kurve(t, (start, f0), (start + .1, f0 * 1.5), (start + ab * 3, f0 * 1.2)) * (1 + .03 * np.sin(2 * np.pi * 7 * t)), 'saege') * huell(t, .03, ab, start)
    return band(x, kurve(t, (start, 500), (start + .12, 1100), (start + ab * 3, 700)), 4)


@klang
def schuss_fan():                # ein kurzes „Hey!“ mit Klatschen
    t = zeit(.2)
    return johlen(t, 300, 0, .045) + .6 * puff(t, 1, 4200, .012)


@klang
def tod_fan():                   # er platzt vor Glück: Jubel, Knall, Glitzern
    t = zeit(.9)
    return .9 * johlen(t, 330, .02, .16) + .7 * johlen(t, 415, .06, .14) + 1.1 * puff(t, 1, 3400, .06) + .5 * sum(note(t, f, .1 + i * .045, .08) for i, f in enumerate((1047, 1319, 1568, 2093, 1760, 2637)))


@klang
def stottern():                  # Motor setzt aus
    t = zeit(.4)
    return sum(tief(rausch(t), 1300) * huell(t, .002, .025, s) + ton(np.full_like(t, 85.0), 'rechteck', .3) * huell(t, .002, .02, s) * .7 for s in (0, .09, .15, .28))


@klang
def absturz():                   # der Pfeifton eines fallenden Flugzeugs über grollendem Motor
    t = zeit(2.3)
    pfiff = ton(kurve(t, (0, 1650), (2.3, 330)) * (1 + .012 * np.sin(2 * np.pi * 6 * t)), 'dreieck') * kurve(t, (0, .15), (.5, .8), (2.1, 1), (2.3, 0))
    motor = tief(ton(kurve(t, (0, 95), (2.3, 170)) * (1 + .05 * np.sin(2 * np.pi * 11 * t)), 'saege') + .5 * rausch(t), 900) * kurve(t, (0, .5), (2, 1), (2.3, 0))
    return .7 * pfiff + .9 * motor


# ── Tierstimmen ───────────────────────────────────────────────────────
# Spielgestalter 31.12.2026: „klingen wie Affenschreie statt süße kleine Kätzchen“. Schuld war ein roher Sägezahn, der durch EINEN Resonanzfilter abwärts
# rutschte. Jetzt wie ein echtes Tier: Kehlkopf (Obertöne eines weich geführten Grundtons, leises Zittern, etwas Hauch) und Mundraum (drei Formanten, die sich
# öffnen und schließen: „m-i-au“). Die Werte sind mit dem Klangerkennungs-Modell YAMNet gesucht, bis es sie sicher als Katze, Hund und Vogel hört.
def glatt(t, *pkt):
    """Weicher Verlauf (Kosinus) durch die Punkte (Zeit, Wert)."""
    x, y = np.array([p[0] for p in pkt], float), np.array([p[1] for p in pkt], float)
    i = np.clip(np.searchsorted(x, t, side='right') - 1, 0, len(x) - 2)
    k = (1 - np.cos(np.pi * np.clip((t - x[i]) / (x[i + 1] - x[i]), 0, 1))) / 2
    return y[i] + (y[i + 1] - y[i]) * k


def stimme(t, f0, formanten, laut, neigung, hauch, zittern=.005, rauh=0.0):
    """formanten: (Mitte, Breite, Stärke); jeder Oberton ist so laut, wie ihn der Mund durchlässt."""
    raster = np.arange(0, t[-1] + .02, .012)
    f = f0 * (1 + zittern * np.interp(t, raster, RNG.standard_normal(len(raster))))
    ph, y = np.cumsum(f) / SR, np.zeros(len(t))
    for k in range(1, 60):
        fr = k * f
        if fr.min() > 13500:
            break
        mund = .015 + sum(a / (1 + ((fr - m) / (b / 2)) ** 2) for m, b, a in formanten)
        y += np.sin(2 * np.pi * k * ph + k * k * .7) * k ** -neigung * mund * np.clip((14000 - fr) / 1500, 0, 1)
    y *= 1 - rauh * (.5 + .5 * np.sin(np.pi * ph))
    fr = np.fft.rfftfreq(len(t), 1 / SR)
    h = np.fft.irfft(np.fft.rfft(rausch(t)) * (.03 + sum(a / (1 + ((fr - np.mean(m)) / (b * .8)) ** 2) for m, b, a in formanten)), len(t))
    y = (y + hauch * 3 * np.abs(y).max() * h / np.abs(h).max()) * laut
    return y / np.abs(y).max()


def miau(d, hoch, ab=.82, i=3700, rauh=0.0):
    """Kätzchen: „m“ (Mund zu), „i“ (weit offen), „au“ (schließt sich). d Dauer, hoch Grundton, ab wie weit er am Ende fällt, i zweiter Formant."""
    t = zeit(d)
    v = lambda *p: glatt(t, *[(a * d, b) for a, b in p])
    return stimme(t, v((0, hoch * .87), (.16, hoch), (.6, hoch * .97), (1, hoch * ab)),
                  [(v((0, 500), (.21, 1570), (.65, 1750), (1, 650)), 260, 1), (v((0, 2000), (.21, i), (1, i * .47)), 820, 1.6), (v((0, 4200), (.21, 5500), (1, 5000)), 900, .12)],
                  v((0, 0), (.07, .3), (.21, 1), (.55, .85), (1, 0)), .57, .025, .005, rauh)


def wif(d, hoch):
    """Welpe: kurz, hell, der Ton springt hoch und fällt wieder."""
    t = zeit(d)
    v = lambda *p: glatt(t, *[(a * d, b) for a, b in p])
    return stimme(t, v((0, hoch * .54), (.38, hoch), (1, hoch * .6)), [(v((0, 500), (.25, 1370), (1, 820)), 855, 1), (v((0, 1300), (.25, 2450), (1, 1715)), 455, 1.06), (5200, 1200, .45)],
                  v((0, 0), (.05, .55), (.2, 1), (.45, .7), (1, 0)), 1.3, .03, .02, .3)


def mip(d, hoch):
    """Häschen: ein winziges weiches Quieken."""
    t = zeit(d)
    v = lambda *p: glatt(t, *[(a * d, b) for a, b in p])
    return stimme(t, v((0, hoch * .66), (.5, hoch), (1, hoch * .85)), [(v((0, 2160), (.4, 3600), (1, 2520)), 1000, 1), (6500, 1200, .9)], v((0, 0), (.15, 1), (.5, .8), (1, 0)), .5, .08, .006)


def zwitschern(hoch, n=5, d=.04, pause=.075, streu=.16, von=.6, bis=.68, tr=.03, tf=20):
    """Vögelchen: mehrere schnelle Silben, jede etwas anders hoch."""
    teile, s = [], 0.0
    for i in range(n):
        l = d * (1 + .25 * (i * 7 % 3 - 1))
        t, h = zeit(l), hoch * (1 + streu * (i * 5 % 3 - 1))
        f = glatt(t, (0, h * von), (l * .5, h * 1.1), (l, h * bis)) * (1 + tr * np.sin(2 * np.pi * tf * t))
        teile.append((s, 1 - .08 * i, (ton(f) + .1 * ton(2 * f)) * glatt(t, (0, 0), (l * .15, 1), (l * .6, .8), (l, 0))))
        s += l + pause
    return reihe(*teile)


def reihe(*teile):
    """Klänge zusammensetzen: (Beginn, Lautstärke, Klang)."""
    y = np.zeros(max(int(s * SR) + len(x) for s, _, x in teile))
    for s, laut, x in teile:
        y[int(s * SR):int(s * SR) + len(x)] += laut * x
    return y


def geht_auf(stimme_, ab, oktave):      # die Cutes gehen in Herzen auf: ganz leises Glitzern nach der Stimme, sonst verdeckt es das Tier
    t = zeit(.42)
    return reihe((0, 1, stimme_ / np.abs(stimme_).max()), (ab, 1, .1 * glitzer(t, .02, oktave)))


def varianten(name, *bau):
    for i, f in enumerate(bau):
        K['%s_%d' % (name, i + 1)] = f


varianten('schuss_katze', lambda: miau(.34, 1010, .86), lambda: miau(.36, 1060, .84), lambda: miau(.38, 940, .84, 3500))
varianten('tod_katze', lambda: geht_auf(miau(.56, 960, .8), .3, 1), lambda: geht_auf(miau(.54, 1040, .78), .3, 1.12), lambda: geht_auf(miau(.6, 900, .85), .32, 1))
varianten('schuss_hund', lambda: wif(.16, 790), lambda: wif(.15, 880), lambda: wif(.17, 720))
varianten('tod_hund', lambda: reihe((0, 1, wif(.16, 800)), (.24, 1, wif(.17, 860))), lambda: reihe((0, 1, wif(.15, 880)), (.23, 1, wif(.16, 800))), lambda: reihe((0, 1, wif(.17, 720)), (.24, 1, wif(.17, 800))))      # ohne Glitzern: Es verdeckt so kurze Stimmen
varianten('schuss_hase', lambda: mip(.13, 1640), lambda: mip(.12, 1780), lambda: mip(.14, 1540))
varianten('tod_hase', lambda: mip(.2, 1640), lambda: reihe((0, 1, mip(.13, 1560)), (.17, 1, mip(.18, 1760))), lambda: mip(.22, 1540))
varianten('vogel', lambda: reihe((0, .25, zisch()), (.02, 1, zwitschern(4180))), lambda: reihe((0, .25, zisch()), (.02, 1, zwitschern(4080, 4, .09, .06, .08, .6, .94, .05, 44))), lambda: reihe((0, .25, zisch()), (.02, 1, zwitschern(3300, 4, .1, .06, .2, 1.1, .9, .06, 60))))
varianten('tod_vogel', lambda: geht_auf(zwitschern(4300, 5, .045, .05), .36, 1.26), lambda: geht_auf(zwitschern(4080, 4, .08, .05, .1, .6, .9, .05, 44), .36, 1.26))


@klang
def katzen():                    # eine ganze Schar
    return reihe(*[(s, l, miau(d, f, .82)) for s, l, d, f in ((0, 1, .5, 960), (.3, .75, .4, 1080), (.55, .9, .5, 900))])


@klang
def kreischt():                  # Mini, wie eine Katze, der jemand auf den Schwanz tritt
    return miau(.8, 1120, .78, 3900, .1)


# ── Schlussszene ──────────────────────────────────────────────────────
@klang
def aufladen():                  # Glut strömt zusammen: Grollen, das drei Sekunden lang steigt, dazu immer schnelleres Flackern
    t = zeit(3.1)
    an = kurve(t, (0, .05), (2.7, 1), (3.05, 1), (3.1, 0)) ** 1.6
    flackern = .6 + .4 * np.sin(2 * np.pi * np.cumsum(kurve(t, (0, 5), (3, 26))) / SR)
    return (1.2 * tief(rausch(t), kurve(t, (0, 260), (3, 3800))) * flackern + .7 * tief(ton(kurve(t, (0, 48), (3, 190)), 'saege'), 1200) + .35 * ton(kurve(t, (0, 220), (3, 1760)))) * an


@klang
def phoenix_gross():             # der Schrei des Riesenphönix über einer Stichflamme
    t = zeit(2.0)
    v = lambda *p: glatt(t, *p)
    schrei = stimme(t, v((0, 520), (.22, 1180), (.9, 980), (1.7, 420), (2, 380)) * (1 + .03 * np.sin(2 * np.pi * 9 * t)), [(v((0, 900), (.3, 2100), (1.8, 1100)), 700, 1), (v((0, 2400), (.3, 3800), (1.8, 2600)), 900, .9)], v((0, 0), (.12, 1), (1.1, .8), (2, 0)), .6, .22, .02, .35)
    return .9 * schrei + 1.1 * tief(rausch(t), kurve(t, (0, 5000), (.3, 2200), (2, 300))) * huell(t, .01, .5) + .9 * ton(kurve(t, (0, 150), (1, 38))) * huell(t, .01, .45)


@klang
def schild():                    # zartes, glasiges Aufspannen
    t = zeit(1.5)
    return sum(note(t, f, i * .05, .42, 'sinus') for i, f in enumerate((659, 988, 1319, 1661, 1976, 2637))) + .25 * tief(rausch(t), kurve(t, (0, 900), (.4, 7000))) * huell(t, .2, .2) + .4 * ton(kurve(t, (0, 330), (.4, 660))) * huell(t, .1, .35)


@klang
def zerschellt():                # Aufprall, dann brandet das Feuer lange ab; der Schild singt mit
    t = zeit(3.0)
    knall = 1.6 * tief(rausch(t), kurve(t, (0, 9000), (.1, 3500), (.6, 900))) * huell(t, .001, .13) + 1.7 * ton(kurve(t, (0, 170), (.7, 30))) * huell(t, .001, .3)
    brand = 1.2 * tief(rausch(t), kurve(t, (0, 2600), (.5, 3800), (3, 260))) * (.75 + .25 * np.sin(2 * np.pi * 13 * t)) * huell(t, .08, .8)
    return knall + brand + .3 * sum(note(t, f, .04 + i * .02, .7, 'sinus') for i, f in enumerate((1319, 1976, 2637)))


@klang
def keuchen():                   # zwei schwere Atemzüge
    t = zeit(1.6)
    zug = lambda s, d, a, b: band(rausch(t), kurve(t, (s, a), (s + d, b)), 1.6) * np.sin(np.pi * np.clip((t - s) / d, 0, 1)) ** 2
    return zug(0, .32, 900, 2100) * .7 + zug(.36, .4, 1700, 700) + zug(.86, .28, 900, 2100) * .7 + zug(1.16, .4, 1700, 650)


@klang
def verwandlung():               # das Herz schließt sich, platzt, und es zwitschert
    t = zeit(1.5)
    auf = ton(kurve(t, (0, 300), (.42, 1250))) * kurve(t, (0, 0), (.05, .7), (.42, .8), (.46, 0))
    return reihe((0, .8, auf), (.43, .7, plopp(zeit(.3))), (.5, .7, glitzer(zeit(.6), 0)), (.9, .55, zwitschern(4300, 4, .05, .06)))


@klang
def fluch():                     # tiefe Glocke, dunkler Chor, etwas saugt die Luft weg
    t = zeit(2.6)
    glocke = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in ((98, 1, 1.1), (147, .5, .8), (233, .5, .6), (311, .3, .45), (466, .2, .3)))
    chor = tief(sum(ton(np.full_like(t, f) * (1 + .006 * np.sin(2 * np.pi * (4 + i) * t)), 'saege') for i, f in enumerate((110, 130.8, 164.8, 116.5))), 700) * kurve(t, (0, 0), (1, .45), (2.2, .6), (2.6, 0))
    return glocke + .5 * chor + .7 * band(rausch(t), kurve(t, (0, 200), (2.3, 1500)), 2) * kurve(t, (0, 0), (2.2, 1), (2.45, 0), (2.6, 0)) ** 2


@klang
def altern():                    # Knistern und Knarren, alles sinkt ab
    t = zeit(3.4)
    knack = sum(tief(rausch(t), 2600) * huell(t, .001, .012, s) for s in np.sort(RNG.uniform(.05, 3.0, 34)))
    knarrt = band(ton(kurve(t, (0, 74), (1.2, 52), (2, 66), (3.4, 34)), 'saege'), kurve(t, (0, 1100), (3.4, 380)), 5) * kurve(t, (0, 0), (.3, .5), (3, .4), (3.4, 0))
    return .8 * knack + .6 * knarrt + .4 * ton(kurve(t, (0, 520), (3.2, 130)) * (1 + .02 * np.sin(2 * np.pi * 5 * t))) * kurve(t, (0, 0), (.2, .6), (2.8, .3), (3.4, 0))


@klang
def abflug():                    # drei kräftige Flügelschläge, dann rauscht sie davon
    t = zeit(1.15)
    schlag = sum(l * band(rausch(t), kurve(t, (s, 420), (s + .06, 1500), (s + .17, 380)), 1.3) * np.sin(np.pi * np.clip((t - s) / .17, 0, 1)) ** 1.5 for s, l in ((0, 1), (.19, .95), (.36, .85)))
    return schlag + .8 * band(rausch(t), kurve(t, (.4, 500), (.7, 2600), (1.15, 1100)), 1.8) * np.sin(np.pi * np.clip((t - .4) / .72, 0, 1)) ** 2 + .35 * ton(kurve(t, (0, 150), (.1, 70), (.2, 150), (.3, 70), (.4, 140), (.5, 60))) * huell(t, .01, .2)


@klang
def federn():                    # viele weiche Schläge, die weniger werden
    t = zeit(1.9)
    return sum(band(rausch(t), 1500 + 900 * RNG.random(), 1.4) * huell(t, .012, .035, s) * (1 - s / 2.2) for s in np.sort(RNG.uniform(0, 1.6, 22) ** 1.2 / 1.12)) + .15 * tief(rausch(t), 900) * huell(t, .2, .6)


if __name__ == '__main__':
    os.makedirs(AUS, exist_ok=True)
    for name, f in K.items():
        if len(sys.argv) > 1 and name not in sys.argv[1:]:
            continue
        RNG = np.random.default_rng(zlib.crc32(name.encode('utf-8')))
        x = f()
        x = x - x.mean()
        x = np.tanh((.6 if re.match('(schuss|tod)_(katze|hund|hase|vogel)|vogel|katzen|kreischt', name) else 1.5) * x / np.abs(x).max())            # (Tierstimmen fast unverzerrt) weicher Begrenzer: dichter, ohne Übersteuern
        aus = min(len(x), int(.012 * SR))
        x[-aus:] *= np.linspace(1, 0, aus)
        x = x / np.abs(x).max() * .89
        with tempfile.NamedTemporaryFile(suffix='.wav') as w:
            with wave.open(w.name, 'wb') as o:
                o.setnchannels(1)
                o.setsampwidth(2)
                o.setframerate(SR)
                o.writeframes((x * 32767).astype('<i2').tobytes())
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w.name, '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libvorbis', '-q:a', '4', os.path.join(AUS, name + '.ogg')], check=True)
        print('%-16s %.2f s  RMS %.1f dB' % (name, len(x) / SR, 20 * np.log10(np.sqrt((x[:int(.12 * SR)] ** 2).mean()))))
    with open(os.path.join(AUS, 'liste.json'), 'w', encoding='utf-8') as f:
        json.dump(sorted(K), f, indent=1)
        f.write('\n')
