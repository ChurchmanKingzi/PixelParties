# -*- coding: utf-8 -*-
"""HOUR OF THE BEAST: Musik und Klänge aus dem RPG-Maker-Original (quellen/spiel/).

  Music/*.mid  →  public/music/bgm_hotb_<name>.ogg   (FluidSynth + FluidR3_GM: apt-get install fluidsynth fluid-soundfont-gm)
  Sound/*.wav  →  klaenge/<name>.ogg + liste.json    (nur die benutzten)

Schleife: RPG Maker springt am Ende zum Ereignis CC 111. Der Spieler von Pixel Parties wiederholt die ganze Datei, darum beginnt sie dort, wo die Schleife
beginnt (ein längeres Vorspiel bleibt dran: VORSPIEL), und der Nachhall des Endes wird an den Anfang gemischt. So hört man keine Naht.
Fünf Klänge fehlten dem Archiv (explode1, explode2, fire1, strike02, wind04 aus dem RPG-Maker-Grundpaket); sie kommen aus dem Hauptspiel bzw. aus Verwandten.
Aufruf: python3 arcade/hour-of-the-beast/tools/ton.py [--klaenge]   (nur die Klänge, ohne Musik)
"""
import json
import os
import re
import struct
import subprocess
import sys
import tempfile
import wave

import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
Q = os.path.join(HIER, 'quellen', 'spiel')
WURZEL = os.path.abspath(os.path.join(HIER, '..', '..', '..'))
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
LAUT = {'haunted': -19, 'malice': -16, 'demonic': -16, 'godslayer': -15, 'showdown': -17}      # LUFS
VORSPIEL = {'malice', 'demonic'}


def zeiten(datei):
    """(Beginn der Schleife, Ende) in Sekunden."""
    b = open(datei, 'rb').read()
    div, spuren, p = struct.unpack('>H', b[12:14])[0], struct.unpack('>H', b[10:12])[0], 14
    tempi, schleife, ende = [], 0, 0

    def vl(q):
        v = 0
        while True:
            c = b[q]
            q += 1
            v = v << 7 | c & 127
            if c < 128:
                return v, q
    for _ in range(spuren):
        q = p + 8
        e = q + struct.unpack('>I', b[p + 4:p + 8])[0]
        p, t, st = e, 0, 0
        while q < e:
            d, q = vl(q)
            t += d
            s = b[q]
            if s & 128:
                q += 1
                st = s if s < 0xf0 else st
            else:
                s = st
            if s == 0xff:
                art = b[q]
                n, q = vl(q + 1)
                if art == 0x51:
                    tempi.append((t, int.from_bytes(b[q:q + n], 'big')))
                q += n
            elif s in (0xf0, 0xf7):
                n, q = vl(q)
                q += n
            elif s >> 4 in (0xc, 0xd):
                q += 1
            else:
                if s >> 4 == 0xb and b[q] == 111:
                    schleife = t
                q += 2
        ende = max(ende, t)

    def sek(t):
        s, vor, mpq = 0., 0, 500000
        for a, m in sorted(tempi):
            if a >= t:
                break
            s += (a - vor) / div * mpq / 1e6
            vor, mpq = a, m
        return s + (t - vor) / div * mpq / 1e6
    return sek(schleife), sek(ende)


def lufs(datei):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', datei, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])


def musik(name, ordner):
    mid, roh, neu = os.path.join(Q, 'Music', name + '.mid'), os.path.join(ordner, name + '.wav'), os.path.join(ordner, name + '_s.wav')
    subprocess.run(['fluidsynth', '-ni', '-g', '0.35', '-r', '44100', '-F', roh, SF2, mid], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    ab, ende = zeiten(mid)
    if name in VORSPIEL:
        ab = 0
    with wave.open(roh) as w:
        d = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').reshape(-1, 2).astype(float)
    a, e = round(ab * 44100), round(ende * 44100)
    stueck, rest = d[a:e].copy(), d[e:e + 44100 * 4]
    rest = rest[:len(stueck)]
    stueck[:len(rest)] += rest
    with wave.open(neu, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(44100)
        w.writeframes(np.clip(stueck, -32768, 32767).astype('<i2').tobytes())
    ziel = os.path.join(WURZEL, 'public', 'music', f'bgm_hotb_{name}.ogg')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', neu, '-af', f'volume={LAUT[name] - lufs(neu):.2f}dB,alimiter=limit=0.93:level=0', '-c:a', 'libvorbis', '-q:a', '4', ziel], check=True)
    print(name, f'{ende - ab:.1f} s', f'{lufs(ziel):.1f} LUFS', os.path.getsize(ziel) // 1024, 'KB')


def klaenge(namen):
    ziel = os.path.join(HIER, '..', 'klaenge')
    ersatz = {'explode1': ('explosion_big', ''), 'explode2': ('explosion_big', 'asetrate=44100*0.8,aresample=44100,'), 'fire1': ('elem_fire', ''), 'strike02': (os.path.join(Q, 'Sound', 'strike01.wav'), ''), 'wind04': (os.path.join(Q, 'Sound', 'wind07.wav'), 'asetrate=44100*1.15,aresample=44100,')}
    for n in namen:
        quelle, filt = os.path.join(Q, 'Sound', n + '.wav'), ''
        if n in ersatz:
            quelle, filt = ersatz[n]
            if not os.path.isabs(quelle):
                quelle = os.path.join(WURZEL, 'public', 'sounds', quelle + '.ogg')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', quelle, '-af', filt + 'aresample=44100', '-c:a', 'libvorbis', '-q:a', '3', os.path.join(ziel, n + '.ogg')], check=True)
    for i, (ab, laenge) in enumerate([(0, .13), (.2, .13), (.42, .13), (.64, .15)]):      # vier einzelne Schritte aus footstep.wav (Varianten von „schritt“)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(ab), '-t', str(laenge), '-i', os.path.join(Q, 'Sound', 'footstep.wav'), '-af', f'aresample=44100,lowpass=f=5200,afade=t=out:st={laenge - .05:.2f}:d=0.05', '-c:a', 'libvorbis', '-q:a', '3', os.path.join(ziel, f'schritt_{i + 1}.ogg')], check=True)
    namen = namen | {f'schritt_{i}' for i in range(1, 5)}
    json.dump(sorted(namen), open(os.path.join(ziel, 'liste.json'), 'w', encoding='utf-8'))


if __name__ == '__main__':
    if '--klaenge' not in sys.argv:
      with tempfile.TemporaryDirectory() as t:
        for n in LAUT:
            musik(n, t)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', '20', '-c:a', 'libvorbis', '-q:a', '0', os.path.join(WURZEL, 'public', 'music', 'bgm_hotb_stille.ogg')], check=True)
    k = json.load(open(os.path.join(HIER, '..', 'daten', 'karte.json'), encoding='utf-8'))
    listen = [s['tun'] for e in k['ereignisse'].values() for s in e['seiten']] + [g['tun'] for g in k['gemeinsam'].values()]
    namen = {b[2] for l in listen for b in l if b[0] == 11550} | {s[1] for l in listen for b in l if b[0] == 11330 for s in b[6] if s[0] == 35}
    klaenge(namen | {'cursor1', 'choice1', 'cancel1'})
    print(len(namen) + 3, 'Klänge')
