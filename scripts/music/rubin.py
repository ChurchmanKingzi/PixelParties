# -*- coding: utf-8 -*-
"""Held-Thema „Rubin, the Dragoneer Champion“ → public/music/bgm_rubin.ogg                 Titel: „The Hatchery March“

Rubin ist ein mächtiger Drachen-General: er brütet seine Drachen-Soldaten aus Eiern aus, führt sie in die Schlacht und schießt dabei selbst Feuerbälle und Blitze. Eine gefürchtete, imposante Gestalt.
Das Theme ist ein großes, marschierendes Schlacht-Theme in d-Moll, 140 BPM, 4/4 — erst Brut, dann Heer, dann Sturm:

  • **Gelege** (Intro): Pauken-Herzschlag, knackende Schalen (Seitenstock/Kuhglocke, immer dichter), Glocken, ein Chor schwillt — dann der erste Schrei (Posaune/Tuba gleiten abwärts) und der Einsatz.
  • **Riff & Hauptthema**: unerbittliche Achtelkette in Bass, Tuba, Posaune und E-Gitarre auf dem Akkordgrundton (Dm–B♭–C–A); darüber das Hauptthema in Horn und Trompete — ein Dreiklangs-Aufstieg D–F–A,
    ein fallender Schweif, dann der Leitton C♯ vor der Wiederholung: stolz, drohend, unverkennbar.
  • **Schlupf**: das Schlagwerk wird zu Schalenbruch (unregelmäßige Cracks), Marimba-Trippeln, ein Glockenspiel-Motiv, die Küken piepsen (Gleiter nach oben, „goblins“), Streicher-Tremolo und Chor schwellen.
  • **Marsch der Brut**: Fanfare (B♭–C–Dm) über militärischer Snare, Pauken und Tuba — das Heer formiert sich.
  • **Feuerball & Blitz**: absteigende harmonisch-Moll-Läufe (Square-Lead und Streicher) als Blitze; Feuerbälle als aufsteigende Synth-Gleiter mit Einschlag (Pauke, Tom, Crash), bedrohliche ♭II-Wendung (E♭).
  • **Der Drache brüllt** (Break): Halbzeit, Pedal D, Posaune/Tuba/Horn brüllen in tiefen Glissandi, Orgelcluster, Glockenschläge; Snare-Wirbel und Riser bauen auf.
  • **Finale** einen Ganzton höher (e-Moll) mit allem; Coda wieder im Herzschlag, Ausklang auf A (Dominante) → zurück ins Gelege.
Form (72 Takte ≈ 2:03): Gelege 4 · Riff A 8 · Schlupf B 8 · Marsch C 8 · Feuer & Blitz D 8 · Thema A' 8 · Brüllen E 8 · Marsch C' 8 · Finale +2 8 · Coda 4
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn
from score_kit import Kit

BPM, BARS = 140, 72
song = Song(BPM, BARS)
CH = {'Dm': (2, 'm'), 'Bb': (10, 'M'), 'C': (0, 'M'), 'Gm': (7, 'm'), 'A7': (9, '7'), 'F': (5, 'M'), 'Eb': (3, 'M'), 'Dm7': (2, 'm7'), 'Am': (9, 'm')}
kit = Kit(song, CH, seed=1812, tonic_pc=2)
hv, rng = kit.hv, kit.rng

song.inst('horn', 'horns', vol=92, pan=50)
song.inst('trumpet', 'trumpet', vol=84, pan=74)
song.inst('trombone', 'trombone', vol=88, pan=40)
song.inst('tuba', 'tuba', vol=96, pan=58)
song.inst('bass', 'bass', vol=104, pan=62)
song.inst('rockgtr', 'rockgtr', vol=76, pan=24)
song.inst('timp', 'timp', vol=106, pan=64)
song.inst('organ', 'pipeorgan', vol=70, pan=64)
song.inst('choir', 'choir', vol=78, pan=58)
song.inst('tremolo', 'tremolo', vol=70, pan=44)
song.inst('square', 'square', vol=62, pan=84)       # Blitze
song.inst('sweep', 'sweep', vol=64, pan=64)         # Feuerball-Gleiter
song.inst('goblins', 'goblins', vol=56, pan=90)     # Küken
song.inst('marimba', 'marimba', vol=76, pan=36)     # Schlupf-Trippeln
song.inst('glock', 'glock', vol=64, pan=94)
kit.bend_setup('sweep', 'goblins', 'trombone', 'tuba', 'horn')

# ═══ Material ═══════════════════════════════════════════════════════════════════════════════════
A_CH = ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Dm', 'Bb', 'A7']
A_MEL = [[('D5', 1), ('F5', 1), ('A5', 2)], [('A5', 1.5), ('G5', .5), ('F5', 1), ('D5', 1)], [('D5', 1), ('F5', 1), ('Bb5', 2)], [('A5', 1), ('G5', 1), ('E5', 2)],
         [('D5', 1), ('F5', 1), ('A5', 1), ('D6', 1)], [('C6', 1.5), ('A5', .5), ('F5', 2)], [('G5', 1), ('Bb5', 1), ('D6', 2)], [('C#6', 1), ('E6', 1), ('A5', 2)]]
B_CH = ['Dm', 'Dm', 'Gm', 'Gm', 'Bb', 'A7', 'Dm', 'A7']
B_MEL = [[('D6', .5), (None, .5), ('E6', .5), (None, .5), ('F6', 1), ('E6', 1)], [('D6', .5), (None, .5), ('A5', .5), (None, .5), ('D6', 2)],
         [('G5', .5), (None, .5), ('Bb5', .5), (None, .5), ('D6', 1), ('C6', 1)], [('Bb5', 2), ('G5', 2)], [('Bb5', .5), (None, .5), ('D6', .5), (None, .5), ('F6', 2)],
         [('E6', 1), ('C#6', 1), ('A5', 2)], [('D6', 1), ('F6', 1), ('A6', 2)], [('G6', 1), ('E6', 1), ('C#6', 2)]]
C_CH = ['Bb', 'C', 'Dm', 'Dm', 'Bb', 'C', 'A7', 'A7']
C_MEL = [[('F5', .5), ('F5', .5), ('Bb5', 1), ('D6', 2)], [('E6', .5), ('E6', .5), ('C6', 1), ('G5', 2)], [('F5', .5), ('F5', .5), ('A5', 1), ('D6', 2)], [('C6', 1), ('A5', 1), ('F5', 2)],
         [('Bb5', .5), ('Bb5', .5), ('D6', 1), ('F6', 2)], [('G6', 1), ('E6', 1), ('C6', 2)], [('A5', .5), ('C#6', .5), ('E6', 1), ('A6', 2)], [('G6', 1), ('E6', 1), ('C#6', 2)]]
D_CH = ['Dm', 'Eb', 'Dm', 'A7', 'Dm', 'Eb', 'A7', 'A7']
D_MEL = [[('A5', 2), ('Bb5', 2)], [('G5', 2), ('Bb5', 2)], [('A5', 2), ('F5', 2)], [('E5', 1), ('G5', 1), ('C#6', 2)],
         [('A5', 2), ('Bb5', 1), ('D6', 1)], [('Bb5', 2), ('G5', 2)], [('C#6', 1.5), ('E6', .5), ('A6', 2)], [('A6', 3), (None, 1)]]
E_CH = ['Dm', 'Dm', 'Eb', 'Eb', 'Dm', 'Dm', 'A7', 'A7']

# Blitz-Läufe: absteigende harmonisch Moll (D E F G A Bb C# D)
SCALE = [pn(x) for x in ('D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C#5', 'D5', 'E5', 'F5', 'G5', 'A5', 'Bb5', 'C#6', 'D6')]

# ═══ Bausteine ══════════════════════════════════════════════════════════════════════════════════
def riff(bar0, chords, shift=0, vel=88, octave_hits=True):
    """Achtelkette auf dem Grundton, jeden zweiten Takt mit Oktavsprüngen — Bass, Tuba, Posaune, E-Gitarre."""
    for k, ch in enumerate(chords):
        r = kit.root(ch, shift, oct_=1, lo=28, hi=44)
        t = song.bar(bar0 + k)
        for i in range(8):
            up = octave_hits and i in (3, 6) and k % 2 == 1
            m = r + (12 if up else 0)
            acc = 8 if i % 2 == 0 else 0
            song.add('bass', t + i * .5, .42, m, hv(vel + acc)); song.add('tuba', t + i * .5, .42, m, hv(vel - 8 + acc))
            song.add('trombone', t + i * .5, .42, m + 12, hv(vel - 22 + acc))
            song.add('rockgtr', t + i * .5, .4, m + 24, hv(vel - 22 + acc)); song.add('rockgtr', t + i * .5, .4, m + 31, hv(vel - 30 + acc))

def power(bar0, chords, shift=0, vel=72):
    for k, ch in enumerate(chords):
        T = kit.tones(ch, 3, shift); t = song.bar(bar0 + k)
        for beat, d in ((0, 1.5), (2, 1), (3, 1)):
            for m in (T[0], T[0] + 7, T[0] + 12): song.add('rockgtr', t + beat, d, m, hv(vel))

def pad(bar0, chords, shift=0, vel=50):
    for k, ch in enumerate(chords):
        T = kit.tones(ch, 3, shift); t = song.bar(bar0 + k)
        for m in (T[0], T[1], T[2], T[0] + 12): song.add('organ', t, 3.9, m, vel)
        for m in (T[1] + 12, T[2] + 12): song.add('tremolo', t, 3.9, m, vel + 6)

def timpani(bar0, chords, shift=0, vel=96, run=True):
    for k, ch in enumerate(chords):
        t = song.bar(bar0 + k); r = kit.root(ch, shift, oct_=1, lo=26, hi=40)
        song.add('timp', t, 1.0, r, hv(vel)); song.add('timp', t + 2, 1.0, r, hv(vel - 10))
        if run and k % 2 == 1:
            for j, m in enumerate((r + 7, r + 7, r)): song.add('timp', t + 3 + j * .33, .3, m, hv(vel - 12 + 6 * j))

def beat(bar0, n, kind='full', level=1.0, crash_first=True):
    """full: Rock-Battle-Beat · march: militärische Snare · half: Halbzeit · egg: Schalenbruch."""
    L = level
    for k in range(n):
        t = song.bar(bar0 + k)
        if kind == 'full':
            for b_, v in ((0, 106), (1.5, 82), (2, 98), (3.5, 82)): song.dr(t + b_, KICK, int(v * L), .15)
            for b_ in (1, 3): song.dr(t + b_, SNARE, int(112 * L), .12)
            for i in range(16): song.dr(t + i * .25, HAT, int((76 if i % 4 == 0 else (58 if i % 2 == 0 else 44)) * L), .05)
            for b_ in (.5, 2.5): song.dr(t + b_, OHAT, int(66 * L), .12)
        elif kind == 'march':
            song.dr(t, KICK, int(104 * L), .15); song.dr(t + 2, KICK, int(98 * L), .15)
            for i in range(16):
                v = 104 if i in (4, 12) else (84 if i % 4 == 0 else (66 if i % 2 == 0 else 46))
                song.dr(t + i * .25, SNARE, int(v * L), .06)
            for b_ in (0, 2): song.dr(t + b_, TOM_L, int(76 * L), .15)
        elif kind == 'half':
            song.dr(t, KICK, int(110 * L), .2); song.dr(t + 2, SNARE, int(114 * L), .2); song.dr(t + 1.5, KICK, int(80 * L), .15); song.dr(t + 3.5, KICK, int(84 * L), .15)
            for b_ in (0, 1, 2, 3): song.dr(t + b_, RIDE, int(66 * L), .3)
            if k % 2 == 1: song.dr(t + 3, TOM_L, int(90 * L), .2)
        elif kind == 'egg':
            for b_ in (0, 2): song.dr(t + b_, KICK, int(86 * L), .15)
            for i in range(8):
                if rng.random() < .55: song.dr(t + i * .5, rng.choice((SIDESTICK, SIDESTICK, COWBELL, HAT)), int(rng.randint(52, 84) * L), .06)
        if k == 0 and crash_first and kind != 'egg': song.dr(t, CRASH, int(100 * L), 1.6)
        if k % 4 == 3 and kind in ('full', 'march'):
            for j in range(4): song.dr(t + 2.5 + j * .375, (TOM_H, TOM_M, TOM_M, TOM_L)[j], int((78 + 7 * j) * L), .12)

def riser(beat_, dur, pitch, vel=60, lo=-12.0, hi=12.0, steps=32, inst='sweep'):
    ch = song.ch[inst][0]
    song.add(inst, beat_, dur + .2, pitch, vel)
    for i in range(steps + 1):
        f = i / steps
        song.ev.append((int(round((beat_ + dur * f) * TPB)), 0, mido.Message('pitchwheel', channel=ch, pitch=int(max(-8192, min(8191, (lo + (hi - lo) * f) / 12.0 * 8192))))))
    song.ev.append((int(round((beat_ + dur + .3) * TPB)), 0, mido.Message('pitchwheel', channel=ch, pitch=0)))

def roar(beat_, dur=3.0, base='D3', vel=100):
    """Brüllen: Posaune, Tuba und Horn gleiten in tiefen Glissandi abwärts."""
    p = pn(base)
    kit.glide('trombone', beat_, dur, p + 7, hv(vel), lo=4.0, hi=-6.0); kit.glide('tuba', beat_, dur, p - 5, hv(vel - 6), lo=3.0, hi=-5.0)
    kit.glide('horn', beat_, dur, p + 19, hv(vel - 14), lo=5.0, hi=-4.0)
    for m in (p - 12, p - 5): song.add('organ', beat_, dur, m, hv(vel - 20))
    song.dr(beat_, CRASH, 100, 2.0); song.add('timp', beat_, 1.5, p - 12, hv(110))

def lightning(beat_, vel=70, start=14, n=8, step=.25):
    """Ein Blitz: schneller Abstieg durch d-harmonisch-Moll (Square, dazu Streicher-Tremolo eine Oktave tiefer)."""
    for i in range(n):
        m = SCALE[max(0, start - i)]
        song.add('square', beat_ + i * step, step * .9, m, hv(vel + 2 * i)); song.add('tremolo', beat_ + i * step, step * .9, m - 12, hv(vel - 20))
    song.dr(beat_, CRASH, 74, .8)

def fireball(beat_, vel=84):
    """Ein Feuerball: Gleiter steigt in 3 Schlägen auf, dann Einschlag mit Pauke, Tom und Crash."""
    riser(beat_, 3.0, pn('D4'), vel=vel - 24, lo=-12.0, hi=12.0, steps=24)
    t = beat_ + 3.0
    song.add('timp', t, 1.2, pn('D2'), 118); song.dr(t, TOM_L, 110, .3); song.dr(t, KICK, 110, .2); song.dr(t, CRASH, 104, 1.8)
    for m in (pn('D2'), pn('A2'), pn('D3')): song.add('tuba', t, 1.0, m, hv(vel + 6))

def brass_main(bar0, mel, vel=96, shift=0):
    kit.mel('horn', bar0, mel, vel=vel, shift=shift, legato=.95); kit.mel('trumpet', bar0, mel, vel=vel - 14, shift=shift, legato=.92)
    kit.mel('trombone', bar0, mel, vel=vel - 24, shift=shift, octave=-1, legato=.95)

# ═══ Form ═══════════════════════════════════════════════════════════════════════════════════════
b = 0
# 1 · Gelege (4)
for k in range(4):
    t = song.bar(b + k)
    song.add('timp', t, .8, pn('D2'), hv(52 + 6 * k)); song.add('timp', t + .5, .6, pn('D2'), hv(40 + 6 * k))
    if k >= 1:
        for m in (pn('D3'), pn('A3'), pn('D4')): song.add('choir', t, 3.9, m, 28 + 10 * k)
        song.add('glock', t + 1.5, 1.2, pn('A5'), hv(36)); song.add('glock', t + 3, 1.0, pn('D6'), hv(34))
beat(b, 3, 'egg', .8, False)
for j in range(8): song.dr(song.bar(b + 3) + j * .5, SIDESTICK, int(54 + 5 * j), .06)             # knacken wird dichter
for j in range(4): song.dr(song.bar(b + 3) + 2.5 + j * .375, (TOM_H, TOM_M, TOM_M, TOM_L)[j], 80 + 8 * j, .12)
roar(song.bar(b + 3) + 3.0, 1.0, 'D3', 84)
b += 4
# 2 · Riff A (8)
riff(b, A_CH, vel=88); power(b, A_CH, vel=64); timpani(b, A_CH); beat(b, 8, 'full', 1.0); pad(b, A_CH, vel=40)
brass_main(b, A_MEL, vel=98)
b += 8
# 3 · Schlupf B (8)
beat(b, 8, 'egg', .9, False)
for k in range(8):
    t = song.bar(b + k); r = kit.root(B_CH[k], 0, oct_=1, lo=26, hi=40)
    song.add('timp', t, 1.0, r, hv(78)); song.add('bass', t, 1.8, r, hv(78)); song.add('bass', t + 2, 1.8, r, hv(70))
    T = kit.tones(B_CH[k], 5)
    for i in range(16): song.add('marimba', t + i * .25, .2, T[(0, 1, 2, 1, 2, 1, 0, 2)[i % 8] % 3] + (12 if i % 4 == 3 else 0), hv(60 + (12 if i % 4 == 0 else 0)))
    for m in kit.tones(B_CH[k], 3): song.add('tremolo', t, 3.9, m, hv(56)); song.add('choir', t, 3.9, m + 12, hv(34 + 5 * k))
kit.mel('glock', b, B_MEL, vel=86, octave=0, legato=.8); kit.mel('goblins', b, B_MEL, vel=52, octave=1, legato=.8)
for k in range(0, 8, 2):
    t = song.bar(b + k)
    kit.glide('goblins', t + 3.0, .8, pn(('A5', 'D6', 'F6', 'C6')[k // 2]), 70, lo=-3.0, hi=3.0, steps=8)
pad(b, B_CH, vel=34)
b += 8
roll_b = b
# 4 · Marsch C (8)
riff(b, C_CH, vel=84); timpani(b, C_CH, vel=94); beat(b, 8, 'march', 1.0); power(b, C_CH, vel=60); pad(b, C_CH, vel=40)
brass_main(b, C_MEL, vel=100); kit.mel('choir', b, C_MEL, vel=54, legato=.95)
b += 8
# 5 · Feuer & Blitz (8)
riff(b, D_CH, vel=84, octave_hits=False); timpani(b, D_CH, vel=90, run=False); beat(b, 8, 'full', 1.0); power(b, D_CH, vel=66); pad(b, D_CH, vel=44)
kit.mel('horn', b, D_MEL, vel=94, legato=.97); kit.mel('trombone', b, D_MEL, vel=80, octave=-1, legato=.97); kit.mel('choir', b, D_MEL, vel=50, legato=.97)
for k in (0, 2, 4, 6): lightning(song.bar(b + k) + 2.0, vel=66, start=14 - (k % 3))
for k in (1, 5): fireball(song.bar(b + k))
lightning(song.bar(b + 7), vel=80, start=14, n=16)
b += 8
# 6 · Thema A' (8)
riff(b, A_CH, vel=92); power(b, A_CH, vel=70); timpani(b, A_CH, vel=100); beat(b, 8, 'full', 1.05); pad(b, A_CH, vel=48)
brass_main(b, A_MEL, vel=102); kit.mel('choir', b, A_MEL, vel=62, legato=.97); kit.mel('organ', b, A_MEL, vel=58, octave=-1, legato=.97)
kit.mel('glock', b, A_MEL, vel=50, octave=1, legato=.6)
b += 8
# 7 · Brüllen E (8)
beat(b, 8, 'half', 1.12); pad(b, E_CH, vel=62)
power(b, E_CH, vel=60); timpani(b, E_CH, vel=92, run=False)
for k in range(8):                                             # statt Absturz: Dichte wächst von Takt zu Takt
    t = song.bar(b + k)
    for m in (pn('D3'), pn('A3'), pn('F4')): song.add('choir', t, 3.9, m, hv(46 + 4 * k)); song.add('tremolo', t, 3.9, m + 12, hv(54 + 3 * k))
    if k >= 2:
        for j in range(8): song.add('bass', t + j * .5, .42, pn('D2'), hv(70 + 2 * k)); song.add('rockgtr', t + j * .5, .4, pn('D4'), hv(50 + 2 * k))
    if k >= 4:
        for q in (0, 1, 2, 3): song.dr(t + q, KICK, 92, .15)
for k in range(8):
    t = song.bar(b + k)
    r = pn('D2')
    song.add('tuba', t, 3.9, r, 100); song.add('bass', t, 3.9, r, 100); song.add('organ', t, 3.9, r + 12, 84); song.add('timp', t, 1, r, 100)
    if k in (2, 3):
        for m in (pn('Eb3'), pn('Bb3'), pn('Gb4')): song.add('horn', t, 3.9, m, 80)
    if k % 2 == 0: song.add('bell', t, 3.5, pn('D5'), 60) if 'bell' in song.ch else song.add('glock', t, 3.5, pn('D6'), 50)
roar(song.bar(b), 3.5, 'D3', 104); roar(song.bar(b + 4), 3.5, 'D3', 100)
kit.mel('horn', b + 2, [[('Eb5', 2), ('D5', 2)], [('F5', 2), ('Eb5', 2)]], vel=96, legato=1.0)
kit.mel('horn', b + 6, [[('A5', 2), ('Bb5', 2)], [('C#6', 4)]], vel=98, legato=1.0)
for k in range(3, 8):
    for i in range(8): song.dr(song.bar(b + k) + 2 + i * .25 * (1 if k < 7 else .5), SNARE, int(48 + 10 * (k - 3) + 3 * i), .06)
riser(song.bar(b + 4), 16.0, pn('D4'), vel=48, lo=-12.0, hi=14.0, steps=48)
kit.roll(b + 7, 0, 4, 54, 120)
b += 8
# 8 · Marsch C' (8): Marsch + Thema in Terzen, dichter
riff(b, C_CH, vel=90); timpani(b, C_CH, vel=100); beat(b, 8, 'march', 1.08); power(b, C_CH, vel=68); pad(b, C_CH, vel=48)
brass_main(b, C_MEL, vel=104); kit.mel('choir', b, C_MEL, vel=64, legato=.95); kit.mel('trumpet', b, C_MEL, vel=70, octave=1, legato=.9)
for k in (1, 5): fireball(song.bar(b + k) + 0.0)
for k in (3, 7): lightning(song.bar(b + k) + 2.0, vel=70, start=14)
b += 8
# 9 · Finale +2 (8)
riff(b, A_CH, shift=2, vel=96); power(b, A_CH, shift=2, vel=76); timpani(b, A_CH, shift=2, vel=104); beat(b, 8, 'full', 1.1); pad(b, A_CH, shift=2, vel=54)
brass_main(b, A_MEL, vel=106, shift=2); kit.mel('choir', b, A_MEL, vel=70, shift=2, legato=.97); kit.mel('organ', b, A_MEL, vel=64, shift=2, octave=-1, legato=.97)
kit.mel('trumpet', b, A_MEL, vel=80, shift=2, octave=1, legato=.9); kit.mel('glock', b, A_MEL, vel=56, shift=2, octave=1, legato=.6)
lightning(song.bar(b + 7) + 1.0, vel=84, start=14, n=12)
b += 8
# 10 · Coda (4): zurück in den Herzschlag, Ausklang auf A
for k in range(4):
    t = song.bar(b + k); f = 1.0 - k * .2
    song.add('timp', t, .8, pn('A1'), hv(int(88 * f))); song.add('timp', t + 2, .8, pn('A1'), hv(int(70 * f)))
    for m in (pn('A2'), pn('E3'), pn('A3')): song.add('organ', t, 3.9, m, int(60 * f)); song.add('tuba', t, 3.9, m - 12, int(76 * f))
    for m in (pn('A3'), pn('C#4'), pn('E4')): song.add('choir', t, 3.9, m, int(54 * f))
song.dr(song.bar(b), CRASH, 96, 3.0)
b += 4
assert b == BARS, (b, BARS)

if os.environ.get('RUBIN_NORENDER') != '1':
    sf2, out = cli_paths('bgm_rubin.ogg')
    song.render(sf2, out, target_rms=0.27, saturate=False, compress=True, air_cut=0.25)
