#!/usr/bin/env python3
# Erzeugt den Schritt-Klang der Kampagne (public/sounds/footstep.ogg) rein synthetisch:
#   python3 scripts/sfx/footstep.py
# Braucht numpy und ffmpeg (libvorbis). Ein Schritt = Ferse (dumpfer, kurz abfallender Ton) + Sohle (gefiltertes Rauschen)
# + leises Abrollen der Spitze. Die Engine (academy/src/engine.js, footstep) spielt ihn, sobald ein Fuß aufsetzt (Laufphase
# 1 und 2), und färbt ihn per playbackRate um: drinnen härter (Holz, Fliesen), draußen weicher, der rechte Fuß etwas tiefer.
import os
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
RNG = np.random.default_rng(20261207)
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'sounds')


def env(n, attack, tau, start=0.0):
    t = np.arange(n) / SR - start
    a = np.clip(t / attack, 0, 1)
    return np.where(t < 0, 0, a * np.exp(-np.clip(t, 0, None) / tau))


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y


def highpass(x, fc):
    return x - lowpass(x, fc)


def footstep():
    sec = 0.16
    n = int(sec * SR); t = np.arange(n) / SR
    f = 150 * np.exp(-t / 0.03) + 62                                  # Ferse: Ton sackt schnell ab
    heel = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.028)
    noise = RNG.standard_normal(n)
    sole = highpass(lowpass(noise, 2400), 220) * env(n, 0.0015, 0.016)
    toe = highpass(lowpass(RNG.standard_normal(n), 1600), 260) * env(n, 0.004, 0.02, start=0.045)
    x = 0.9 * heel + 0.75 * sole + 0.32 * toe
    x *= np.minimum(1, (sec - t) / 0.03)                              # sauberes Ende
    return x / np.max(np.abs(x)) * 0.7


def write_ogg(name, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2')
    with tempfile.TemporaryDirectory() as d:
        wav = os.path.join(d, name + '.wav')
        with wave.open(wav, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
        out = os.path.abspath(os.path.join(OUT, name + '.ogg'))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libvorbis', '-q:a', '4', out], check=True)
    print('geschrieben', os.path.relpath(out), '%.2f s' % (len(x) / SR))


if __name__ == '__main__':
    write_ogg('footstep', footstep())
