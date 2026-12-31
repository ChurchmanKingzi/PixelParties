# -*- coding: utf-8 -*-
"""MOE Wars: eigene Klänge, rein synthetisch.   python3 arcade/moe-wars/tools/klaenge.py   → arcade/moe-wars/klaenge/*.ogg + liste.json

Kurz und knackig (Schüsse unter 0,15 s, Tode unter 0,5 s), damit auch bei vielen Gegnern jeder Klang seinem Ereignis zuzuordnen ist. Jede Tierart hat
eine eigene „Stimme“ für Schuss und Tod. Lautheit angeglichen (Spitze −1 dB, dazu ein weicher Begrenzer). Braucht numpy und ffmpeg (libvorbis).
"""
import json
import os
import subprocess
import tempfile
import wave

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
def schuss_katze():              # kurzes „mjau“
    t = zeit(.2)
    x = ton(kurve(t, (0, 620), (.05, 940), (.2, 560)), 'saege') * huell(t, .012, .06)
    return band(x, kurve(t, (0, 900), (.06, 2300), (.2, 1000)), 5)


@klang
def schuss_hund():               # „wuff“
    t = zeit(.18)
    x = ton(kurve(t, (0, 420), (.03, 520), (.15, 210)), 'saege') * huell(t, .006, .045) + .35 * rausch(t) * huell(t, .002, .02)
    return band(x, kurve(t, (0, 1300), (.12, 500)), 3)


@klang
def schuss_hase():               # „pip“
    t = zeit(.07)
    return ton(kurve(t, (0, 1250), (.05, 1750)), 'rechteck', .25) * huell(t, .002, .018)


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
def tod_katze():
    t = zeit(.5)
    x = ton(kurve(t, (0, 900), (.07, 1300), (.3, 480)), 'saege') * huell(t, .008, .09)
    return .9 * band(x, kurve(t, (0, 1200), (.07, 2900), (.3, 900)), 5) + plopp(t, .05) + glitzer(t, .13)


@klang
def tod_hund():
    t = zeit(.5)
    x = ton(kurve(t, (0, 700), (.05, 1150), (.2, 380)), 'saege') * huell(t, .005, .06)
    return band(x, kurve(t, (0, 1500), (.2, 700)), 3.5) + plopp(t, .05) + glitzer(t, .13, .84)


@klang
def tod_hase():
    t = zeit(.42)
    return .7 * ton(kurve(t, (0, 1400), (.05, 2300), (.12, 1500)), 'dreieck') * huell(t, .003, .04) + plopp(t, .04) + glitzer(t, .1, 1.12)


@klang
def tod_vogel():
    t = zeit(.42)
    f = kurve(t, (0, 2600), (.04, 3400), (.08, 2300), (.12, 3000), (.2, 1500))
    return .6 * ton(f, 'sinus') * huell(t, .003, .07) + plopp(t, .05) + glitzer(t, .12, 1.26)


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
def vogel():                     # zischt vorbei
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


if __name__ == '__main__':
    os.makedirs(AUS, exist_ok=True)
    for name, f in K.items():
        x = f()
        x = x - x.mean()
        x = np.tanh(1.5 * x / np.abs(x).max())            # weicher Begrenzer: dichter, ohne Übersteuern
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
