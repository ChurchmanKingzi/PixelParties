#!/usr/bin/env python3
# Erzeugt die Klänge der Phönix-Animationen (app-fx-139: Victory Phoenix Cannon, Phoenix Tackle) rein synthetisch:
#   python3 scripts/sfx/phoenix-sounds.py
# Braucht numpy, scipy und ffmpeg (libvorbis).
#   phoenix_cry     Schrei des Phönix beim Abflug: kurzer Tschirp, dann ein rauer, trillernder Raubvogelschrei, der nach unten kippt, zwei leise Nachrufe
#   explosion_big   große Explosion beim Einschlag: Knall, Sub-Boom, Feuerwalze, prasselnde Trümmer, langes Grollen
import os
import subprocess
import tempfile
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
RNG = np.random.default_rng(20261224)
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'sounds')


def achse(sec):
    return np.arange(int(sec * SR)) / SR


def filt(x, art, fc, ordnung=2):
    return sosfilt(butter(ordnung, fc, art, fs=SR, output='sos'), x)


def verlauf(t, punkte):
    """Stützpunkte (Zeit, Wert) → Kurve, weich verbunden."""
    x = np.interp(t, [p[0] for p in punkte], [p[1] for p in punkte])
    k = np.hanning(int(0.012 * SR)); k /= k.sum()
    return np.convolve(np.pad(x, len(k) // 2, mode='edge'), k, 'same')[len(k) // 2:len(k) // 2 + len(x)]


def dazu(buf, x, ab, g=1.0):
    i = int(ab * SR); j = min(len(buf), i + len(x))
    if i < len(buf):
        buf[i:j] += x[:j - i] * g


def hall(x, wet, tail, hell=5200):
    """Einfacher Hall: abklingendes Rauschen als Impulsantwort."""
    t = achse(tail); ir = RNG.standard_normal(len(t)) * np.exp(-t / (tail * 0.24)); ir = filt(ir, 'low', hell); ir /= np.sqrt((ir ** 2).sum())
    n = len(x) + len(ir); y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[:len(x)]
    return x * (1 - wet * 0.4) + y * wet


def ruf(sec, bahn, lauter, triller=0.0, rate=30.0, rau=0.35, luft=0.3):
    """Vogelruf: gleitender Ton mit Obertönen, Triller (FM), rauer Kehle (schnelle AM) und Atemrauschen auf derselben Tonhöhe."""
    t = achse(sec); f = verlauf(t, bahn)
    f = f * (1 + triller * np.clip(t / (sec * 0.35), 0, 1) * np.sin(2 * np.pi * rate * t) + 0.012 * filt(RNG.standard_normal(len(t)), 'low', 90) * 12)
    ph = 2 * np.pi * np.cumsum(f) / SR; e = verlauf(t, lauter)
    ton = np.sin(ph) + 0.62 * np.sin(2 * ph + 0.4) + 0.4 * np.sin(3 * ph + 1.1) + 0.2 * np.sin(4 * ph) + 0.28 * np.sin(0.5 * ph + 0.8)
    kehle = 1 - rau * (0.5 + 0.5 * np.sin(2 * np.pi * 74 * t + 2 * np.sin(2 * np.pi * 9 * t)))
    atem = filt(RNG.standard_normal(len(t)), 'band', [1500, 7500]) * (0.6 + 0.4 * np.sin(ph))
    return np.tanh((ton * kehle * 0.8 + atem * luft) * 1.3) * e


def phoenix_cry():
    out = np.zeros(int(1.25 * SR))
    dazu(out, ruf(0.085, [(0, 2100), (0.03, 4300), (0.085, 3300)], [(0, 0), (0.008, 1), (0.05, 0.9), (0.085, 0)], rau=0.1, luft=0.15), 0.0, 0.75)
    dazu(out, ruf(0.70, [(0, 2000), (0.06, 3700), (0.2, 3500), (0.42, 2900), (0.70, 1450)], [(0, 0), (0.02, 1), (0.3, 1), (0.52, 0.7), (0.70, 0)], triller=0.055, rate=27), 0.095, 1.0)
    dazu(out, ruf(0.09, [(0, 2500), (0.03, 3500), (0.09, 2400)], [(0, 0), (0.01, 1), (0.05, 0.8), (0.09, 0)], rau=0.15, luft=0.2), 0.83, 0.34)
    dazu(out, ruf(0.10, [(0, 2300), (0.03, 3200), (0.10, 1900)], [(0, 0), (0.01, 1), (0.05, 0.8), (0.10, 0)], rau=0.15, luft=0.2), 0.95, 0.22)
    out = filt(hall(out, 0.42, 0.9, 6500), 'high', 500)
    return out


def explosion_big():
    sec = 2.5; t = achse(sec); n = len(t); out = np.zeros(n)
    f = 30 + 95 * np.exp(-t * 7); boom = np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 2.2) * np.clip(t / 0.004, 0, 1) * np.exp(-t / 0.42)                # Sub-Boom
    knall = filt(RNG.standard_normal(n), 'high', 900) * np.exp(-t / 0.022)                                                                                 # Knall
    r = RNG.standard_normal(n); walze = np.zeros(n)                                                                                                       # Feuerwalze: Rauschen, das von hell nach dumpf kippt
    for tief, hoch, tau, g in ((900, 5200, 0.09, 0.8), (350, 1900, 0.24, 1.2), (120, 800, 0.5, 1.6), (45, 260, 0.85, 2.2)):
        walze += filt(r, 'band', [tief, hoch]) * np.exp(-t / tau) * g
    walze *= np.clip(t / 0.006, 0, 1) * (1 + 0.35 * filt(RNG.standard_normal(n), 'low', 14) * 30)
    out += boom * 1.15 + knall * 0.7 + np.clip(walze, -3, 3) * 0.75
    for _ in range(46):                                                                                                                                  # prasselnde Trümmer
        ab = 0.12 + RNG.beta(1.3, 2.6) * 1.5; l = int(RNG.uniform(0.012, 0.05) * SR); q = np.arange(l) / SR
        k = filt(RNG.standard_normal(l), 'band', [RNG.uniform(250, 900), RNG.uniform(1600, 4800)]) * np.exp(-q / RNG.uniform(0.004, 0.014))
        dazu(out, k, ab, RNG.uniform(0.25, 0.8) * np.exp(-ab * 0.9))
    out = np.tanh(hall(out, 0.4, 1.8, 2600) * 1.5)
    return out


def schreibe(name, x, spitze=0.97, ausklang=0.2):
    m = int(ausklang * SR); x = x - x.mean(); x[-m:] *= np.linspace(1, 0, m) ** 1.5; x = x / np.abs(x).max() * spitze
    with tempfile.TemporaryDirectory() as d:
        wav = os.path.join(d, name + '.wav')
        with wave.open(wav, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
        ziel = os.path.abspath(os.path.join(OUT, name + '.ogg'))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libvorbis', '-q:a', '5', ziel], check=True)
    print('geschrieben', os.path.relpath(ziel), '%.2f s' % (len(x) / SR))


if __name__ == '__main__':
    schreibe('phoenix_cry', phoenix_cry())
    schreibe('explosion_big', explosion_big())
