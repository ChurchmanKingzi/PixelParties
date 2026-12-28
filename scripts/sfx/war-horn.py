#!/usr/bin/env python3
# Erzeugt das Kriegshorn von Tharx (public/sounds/war_horn.ogg) rein synthetisch:
#   python3 scripts/sfx/war-horn.py
# Braucht numpy und ffmpeg (libvorbis). Zwei gebundene Töne (Grundton, dann die Quinte) aus einem Obertonspektrum, das mit dem Atemdruck heller wird (wie bei einem echten Naturhorn),
# leicht gestufte Amplitude (Retro-Klang der übrigen Effekte), etwas Rauheit im Ansatz. Bild dazu: public/app-fx-150.jsx (Ton setzt bei 180 ms ein).
import os
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'sounds')


def horn():
    sec = 1.25
    n = int(sec * SR); t = np.arange(n) / SR
    f0, f1 = 146.8, 220.0                                              # D3 → A3
    f = f0 + (f1 - f0) * np.clip((t - 0.30) / 0.05, 0, 1)
    f = f * (1 - 0.06 * np.exp(-t / 0.035)) * (1 + 0.006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - 0.5) / 0.3, 0, 1))
    druck = np.interp(t, [0, 0.05, 0.27, 0.31, 0.40, 0.85, sec], [0, 0.85, 0.7, 0.6, 1.0, 0.9, 0]) ** 1.2
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.zeros(n)
    for k in range(1, 15):                                             # je mehr Druck, desto mehr hohe Teiltöne
        x += np.sin(k * ph + 0.3 * k) * (k ** -0.55) * np.exp(-k / (1.6 + 4.6 * druck)) * (k * f < 9000)
    rau = np.random.default_rng(20261228).standard_normal(n); rau = np.convolve(rau, np.ones(12) / 12, 'same') * np.exp(-t / 0.05) * 0.5
    x = np.tanh((x / np.max(np.abs(x)) + rau) * 1.5) * druck
    x = np.round(x * 24) / 24
    echo = np.zeros(n); d = int(0.115 * SR); echo[d:] = x[:-d] * 0.22
    x = (x + echo) * np.minimum(1, (sec - t) / 0.08)
    return x / np.max(np.abs(x)) * 0.75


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
    write_ogg('war_horn', horn())
