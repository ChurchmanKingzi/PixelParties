# -*- coding: utf-8 -*-
"""Held-Thema „Echo, Child of the Salt Dunes“ → public/music/bgm_echo.ogg                 Titel: „Salt Wind Scavenger“

Echo ist ein Kind, das allein in der Einöde einer Salzwüste aufwuchs, sich als Scavenger durchschlug und die riesigen Bestien der Salzdünen zähmen kann: Abenteurer, Tierflüsterer.
Das Theme klingt nach Wüste (Dune-Vibe), Abenteuerlust und Schrott-Sammeln — ein treibendes Battle-Theme in D-dorisch/Moll (nur Töne von D–F–A, C, B♭, G; Dur-Dominante A nur am Satzende), 128 BPM, 4/4. Version 2: v1 klang dem Nutzer zu schief und unmelodisch — jetzt eingängige, singbare Themen, die auf den starken Zählzeiten Akkordtöne treffen, keine chromatischen Reibungen:

  • **Rhythmus**: Dune-Trommeln in 3+3+2 (Kick auf 1, 2&, 4; Toms, Klatschen), Rahmentrommel-Schwirren in 16teln, Kuhglocke/Seitenstock als „Schrott klappert“; dazu ein Pedal-Bass auf D, der im selben 3+3+2 pocht.
  • **Echos Thema** (Oboe als Duduk, Terz-/Oktav-Verstärkung durch Horn): federnder Dreiklangs-Aufstieg D–F–A, ein Rufen über die Dünen.
  • **Scavenging** (B): neugieriges Kalimba/Marimba-Hüpfen, Klappern, Zupfer — Schätze zwischen Salzkristallen.
  • **Tierflüstern** (C): Solo-Stimme ruft in Glissandi, Antwort aus der Tiefe: Posaune/Tuba/Horn brüllen als riesige Dünenwürmer, Chor auf „Ooh“ beruhigt sie.
  • **Dünenritt** (D): Vollgas — Streicher-Achtelostinato, Hörner/Violinen auf dem Thema, Pauke, Blitz-Läufe der Koto.
  • **Der Sturm erwacht** (Break): Halbzeit, tiefer Drone, Windrauschen, Riser; das Thema nur in Fetzen.  • **Finale** einen Ganzton höher (e-Moll) mit allem, Coda im Windrauschen; Ausklang auf A → Intro.
Form (64 Takte ≈ 2:00): Wind 4 · Thema A 8 · Scavenging B 8 · Tierflüstern C 8 · Dünenritt D 8 · Thema A' 8 · Sturm E 8 · Finale +2 8 · Coda 4
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn
from score_kit import Kit

BPM, BARS = 128, 64
song = Song(BPM, BARS)
CH = {'D': (2, 'M'), 'F': (5, 'M'), 'C': (0, 'M'), 'Gm': (7, 'm'), 'Am': (9, 'm'), 'Bb': (10, 'M'), 'A': (9, 'M'), 'Dm': (2, 'm')}
kit = Kit(song, CH, seed=7077, tonic_pc=2)
hv, rng = kit.hv, kit.rng

song.inst('oboe', 'oboe', vol=92, pan=56)           # Duduk
song.inst('voice', 'solovoice', vol=80, pan=70)     # Echos Ruf
song.inst('oohs', 'oohs', vol=70, pan=60)
song.inst('koto', 'koto', vol=84, pan=30)           # Ostinato / Oud
song.inst('kalimba', 'kalimba', vol=74, pan=88)
song.inst('marimba', 'marimba', vol=70, pan=40)
song.inst('bass', 'contra', vol=100, pan=62)
song.inst('bowed', 'bowed', vol=62, pan=50)
song.inst('tremolo', 'tremolo', vol=68, pan=44)
song.inst('horn', 'horns', vol=86, pan=52)
song.inst('trombone', 'trombone', vol=88, pan=40)
song.inst('tuba', 'tuba', vol=94, pan=58)
song.inst('timp', 'timp', vol=100, pan=64)
song.inst('sweep', 'sweep', vol=58, pan=64)         # Wind
song.inst('violin', 'violin', vol=70, pan=78)
kit.bend_setup('voice', 'trombone', 'tuba', 'horn', 'sweep', 'oboe')

A_CH = ['Dm', 'C', 'Bb', 'C', 'Dm', 'F', 'C', 'A']
A_MEL = [[('D5', .5), ('F5', .5), ('A5', 1), ('G5', .5), ('F5', .5), ('D5', 1)], [('E5', .5), ('G5', .5), ('C6', 1), ('A5', .5), ('G5', .5), ('E5', 1)],
         [('D5', .5), ('F5', .5), ('Bb5', 1), ('A5', .5), ('G5', .5), ('F5', 1)], [('E5', 1), ('G5', 1), ('C6', 2)],
         [('D5', .5), ('F5', .5), ('A5', 1), ('D6', 1), ('C6', .5), ('A5', .5)], [('A5', 1), ('C6', 1), ('A5', .5), ('G5', .5), ('F5', 1)],
         [('G5', 1), ('E5', .5), ('G5', .5), ('C6', 2)], [('C#6', 1), ('E6', 1), ('A5', 2)]]
B_CH = ['Bb', 'F', 'C', 'Dm', 'Bb', 'F', 'A', 'A']
B_MEL = [[('F5', .5), ('Bb5', .5), (None, .5), ('D6', .5), ('C6', 1), ('Bb5', 1)], [('A5', .5), ('C6', .5), (None, .5), ('F6', .5), ('C6', 1), ('A5', 1)],
         [('G5', .5), ('C6', .5), (None, .5), ('E6', .5), ('D6', 1), ('C6', 1)], [('D6', 1), ('A5', 1), ('F5', 2)],
         [('F5', .5), ('Bb5', .5), (None, .5), ('D6', .5), ('F6', 1), ('D6', 1)], [('C6', .5), ('A5', .5), (None, .5), ('F5', .5), ('A5', 2)],
         [('E5', .5), ('A5', .5), ('C#6', .5), ('E6', .5), ('A5', 2)], [('E6', 1), ('C#6', 1), ('A5', 2)]]
C_CH = ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'A', 'A']
C_MEL = [[('A5', 3), ('F5', 1)], [('D6', 2), ('Bb5', 2)], [('C6', 2), ('A5', 2)], [('G5', 2), ('E5', 2)], [('A5', 2), ('D6', 2)], [('F6', 2), ('D6', 2)], [('C#6', 2), ('E6', 2)], [('A5', 3), (None, 1)]]
D_CH = ['Dm', 'Bb', 'C', 'F', 'Dm', 'Gm', 'A', 'A']
D_MEL = [[('D6', .5), ('F6', .5), ('A6', 1), ('G6', .5), ('F6', .5), ('D6', 1)], [('D6', .5), ('F6', .5), ('Bb6', 1), ('A6', .5), ('F6', .5), ('D6', 1)],
         [('E6', .5), ('G6', .5), ('C7', 1), ('G6', 1), ('E6', 1)], [('F6', 1), ('A6', 1), ('C7', 2)],
         [('D6', .5), ('F6', .5), ('A6', 1), ('D7', 1), ('C7', 1)], [('Bb6', 1), ('G6', .5), ('D6', .5), ('G6', 2)],
         [('C#6', .5), ('E6', .5), ('A6', 1), ('G6', 1), ('E6', 1)], [('A6', 3), (None, 1)]]
E_CH = ['Dm', 'Dm', 'Bb', 'Bb', 'Dm', 'Dm', 'A', 'A']

def beat(bar0, n, kind='dune', level=1.0, crash_first=True):
    L = level
    for k in range(n):
        t = song.bar(bar0 + k)
        if kind in ('dune', 'ride'):
            for b_, v in ((0, 108), (1.5, 92), (3, 94)): song.dr(t + b_, KICK, int(v * L), .15)
            for b_ in (1, 2.5): song.dr(t + b_, CLAP if kind == 'dune' else SIDESTICK, int(90 * L), .1)
            for b_, tm in ((.75, TOM_H), (2.25, TOM_M), (3.5, TOM_L)): song.dr(t + b_, tm, int(74 * L), .12)
            for i in range(16): song.dr(t + i * .25, HAT, int((70 if i % 4 == 0 else (54 if i % 2 == 0 else 40)) * L), .05)
            song.dr(t + 3.5, OHAT, int(64 * L), .12)
        elif kind == 'half':
            song.dr(t, KICK, int(112 * L), .2); song.dr(t + 2, SNARE, int(108 * L), .2); song.dr(t + 1.5, KICK, int(80 * L), .15); song.dr(t + 3.5, KICK, int(84 * L), .15)
            for b_ in (0, 1, 2, 3): song.dr(t + b_, RIDE, int(60 * L), .3)
            song.dr(t + 3, TOM_L, int(86 * L), .2) if k % 2 else None
        elif kind == 'scav':
            for b_ in (0, 1.5, 3): song.dr(t + b_, KICK, int(86 * L), .15)
            for i in range(8):
                if rng.random() < .6: song.dr(t + i * .5, rng.choice((SIDESTICK, COWBELL, HAT, TOM_H)), int(rng.randint(52, 84) * L), .06)
            song.dr(t + 1, CLAP, int(70 * L), .1); song.dr(t + 2.5, CLAP, int(66 * L), .1)
        if k == 0 and crash_first and kind != 'scav': song.dr(t, CRASH, int(96 * L), 1.6)
        if k % 4 == 3 and kind in ('dune', 'ride'):
            for j in range(4): song.dr(t + 2.5 + j * .375, (TOM_H, TOM_M, TOM_M, TOM_L)[j], int((76 + 7 * j) * L), .12)

def drone(bar0, chords, shift=0, vel=88, pump=True):
    """Pedal-Bass im 3+3+2: Grundton D (oder Akkordgrundton), Quinte darüber leise."""
    for k, ch in enumerate(chords):
        r = kit.root(ch, shift, oct_=1, lo=28, hi=44); t = song.bar(bar0 + k)
        hits = (0, 1.5, 3) if pump else (0,)
        for b_ in hits:
            d = 1.4 if pump else 3.9
            song.add('bass', t + b_, d, r, hv(vel)); song.add('tuba', t + b_, d, r, hv(vel - 12))
        song.add('bowed', t, 3.9, r + 12, hv(vel - 34)); song.add('bowed', t, 3.9, r + 19, hv(vel - 40))

def ostinato(bar0, chords, shift=0, vel=76, inst='koto'):
    """Koto/Oud-Ostinato im 3+3+2 mit der kleinen Sekunde über dem Grundton."""
    for k, ch in enumerate(chords):
        T = kit.tones(ch, 4, shift); t = song.bar(bar0 + k)
        for i, (pos, idx, up) in enumerate(((0, 0, 0), (.5, 2, 0), (1, 1, 0), (1.5, 0, 12), (2, 2, 0), (2.5, 1, 0), (3, 0, 12), (3.5, 2, 0))):
            m = T[idx] + up
            song.add(inst, t + pos, .45, m, hv(vel + (10 if pos in (0, 1.5, 3) else 0)))

def pad(bar0, chords, shift=0, vel=46):
    for k, ch in enumerate(chords):
        T = kit.tones(ch, 3, shift); t = song.bar(bar0 + k)
        for m in (T[0], T[2], T[0] + 12): song.add('tremolo', t, 3.9, m + 12, hv(vel + 8))
        for m in (T[0] + 12, T[1] + 12): song.add('oohs', t, 3.9, m, hv(vel))

def timpani(bar0, chords, shift=0, vel=92):
    for k, ch in enumerate(chords):
        t = song.bar(bar0 + k); r = kit.root(ch, shift, oct_=1, lo=26, hi=40)
        for b_, v in ((0, vel), (1.5, vel - 12), (3, vel - 8)): song.add('timp', t + b_, 1.0, r, hv(v))

def wind(bar0, nbars, vel=34):
    for k in range(nbars):
        t = song.bar(bar0 + k)
        kit.glide('sweep', t, 3.8, pn('D5') + rng.choice((0, 3, 7)), hv(vel), lo=rng.choice((-2.0, 1.0)), hi=rng.choice((2.0, -1.0)), steps=12)

def call(beat_, pitches=('A4', 'D5', 'F5'), vel=84):
    """Echos Ruf: Solo-Stimme rutscht von unten in den Ton (Glissando)."""
    t = beat_
    for p in pitches:
        kit.glide('voice', t, 1.0, pn(p), hv(vel), lo=-2.5, hi=0.0, steps=8); t += 1.0

def beast(beat_, dur=3.0, base='D3', vel=100):
    """Dünenwurm: Posaune, Tuba, Horn gleiten abwärts."""
    p = pn(base)
    kit.glide('trombone', beat_, dur, p + 7, hv(vel), lo=3.0, hi=-5.0); kit.glide('tuba', beat_, dur, p - 5, hv(vel - 6), lo=2.0, hi=-4.0); kit.glide('horn', beat_, dur, p + 19, hv(vel - 16), lo=4.0, hi=-3.0)
    song.add('timp', beat_, 1.5, p - 12, hv(110)); song.dr(beat_, CRASH, 92, 2.0)

def riser(beat_, dur, pitch, vel=48, lo=-12.0, hi=12.0, steps=32):
    kit.glide('sweep', beat_, dur, pitch, vel, lo=lo, hi=hi, steps=steps)

def lead(bar0, mel, shift=0, vel=96, voice=True):
    kit.mel('oboe', bar0, mel, vel=vel, shift=shift, legato=.97)
    if voice: kit.mel('voice', bar0, mel, vel=vel - 24, shift=shift, legato=.97, octave=0)          # Echos Stimme singt das Thema mit

b = 0
# 1 · Wind (4): Echo, allein
wind(b, 4, 40)
for k in range(4):
    t = song.bar(b + k)
    for m in (pn('D2'), pn('A2')): song.add('bowed', t, 3.9, m, 56 + 7 * k)
    song.add('timp', t, .8, pn('D2'), hv(62 + 8 * k))
kit.mel('kalimba', b, [[('D5', .5), ('F5', .5), ('A5', 1), ('G5', .5), ('F5', .5), ('D5', 1)], [('E5', .5), ('G5', .5), ('C6', 1), ('A5', 2)], [('D5', .5), ('F5', .5), ('A5', 1), ('D6', 2)], [('A5', 2), (None, 2)]], vel=66, legato=.9)
call(song.bar(b + 3) + 1.0, ('A4', 'D5', 'F5'), 70)
for j in range(4): song.dr(song.bar(b + 3) + 2.5 + j * .375, (TOM_H, TOM_M, TOM_M, TOM_L)[j], 70 + 8 * j, .12)
b += 4
# 2 · Thema A (8)
drone(b, A_CH); ostinato(b, A_CH); timpani(b, A_CH, vel=88); beat(b, 8, 'dune', 1.0); pad(b, A_CH, vel=40)
lead(b, A_MEL, vel=98); kit.mel('horn', b, A_MEL, vel=52, octave=-1, legato=.97)
b += 8
# 3 · Scavenging B (8)
drone(b, B_CH, vel=98); beat(b, 8, 'scav', 1.25, False); pad(b, B_CH, vel=52)
kit.mel('kalimba', b, B_MEL, vel=84, legato=.8); kit.mel('marimba', b, B_MEL, vel=64, octave=-1, legato=.7); kit.mel('oboe', b, B_MEL, vel=56, legato=.9, delay=1.0)
ostinato(b, B_CH, vel=76, inst='marimba'); ostinato(b, B_CH, vel=60, inst='koto'); timpani(b, B_CH, vel=90)
for k, ch in enumerate(B_CH):
    T = kit.tones(ch, 4)
    for i in range(8): song.add('tremolo', song.bar(b + k) + i * .5, .45, T[(0, 2, 1, 2)[i % 4]] + 12, hv(54 + (8 if i % 2 == 0 else 0)))
b += 8
# 4 · Tierflüstern C (8)
drone(b, C_CH, vel=84); ostinato(b, C_CH, vel=66); beat(b, 8, 'ride', .85); pad(b, C_CH, vel=50); timpani(b, C_CH, vel=80)
kit.mel('oboe', b, C_MEL, vel=90, legato=1.0); kit.mel('oohs', b, C_MEL, vel=64, legato=1.0, harm=-2)
call(song.bar(b), ('A4', 'D5', 'F5', 'A5'), 86); call(song.bar(b + 4), ('G4', 'Bb4', 'D5', 'F5'), 86)
beast(song.bar(b + 3) + 1.0, 3.0, 'D3', 84)
b += 8
# 5 · Dünenritt D (8)
drone(b, D_CH, vel=92); ostinato(b, D_CH, vel=84); timpani(b, D_CH, vel=98); beat(b, 8, 'dune', 1.08); pad(b, D_CH, vel=48)
for k, ch in enumerate(D_CH):
    T = kit.tones(ch, 4); t = song.bar(b + k)
    for i in range(8): song.add('tremolo', t + i * .5, .45, T[(0, 2, 1, 2)[i % 4]] + 12, hv(60 + (8 if i % 2 == 0 else 0)))
kit.mel('horn', b, D_MEL, vel=96, octave=-2, legato=.97); kit.mel('violin', b, D_MEL, vel=80, octave=-1, legato=.95); kit.mel('oboe', b, D_MEL, vel=64, octave=-1, legato=.97)
for k in (3, 7):
    t = song.bar(b + k) + 2.0
    for i in range(8): song.add('koto', t + i * .25, .22, pn('A5') - (0, 2, 4, 5, 7, 9, 11, 12)[i], hv(76 + 2 * i))
beast(song.bar(b + 7) + 1.0, 2.5, 'D3', 100)
b += 8
# 6 · Thema A' (8)
drone(b, A_CH, vel=94); ostinato(b, A_CH, vel=84); timpani(b, A_CH, vel=96); beat(b, 8, 'dune', 1.08); pad(b, A_CH, vel=50)
lead(b, A_MEL, vel=102); kit.mel('horn', b, A_MEL, vel=76, octave=-1, legato=.97); kit.mel('violin', b, A_MEL, vel=62, octave=0, legato=.95); kit.mel('kalimba', b, A_MEL, vel=48, octave=0, legato=.6)
b += 8
# 7 · Sturm E (8): Pegel bleibt hoch, Dichte wächst
beat(b, 8, 'half', 1.2); pad(b, E_CH, vel=68); drone(b, E_CH, vel=70, pump=False); timpani(b, E_CH, vel=84)
for k in range(8):
    t = song.bar(b + k); r = pn('D2') if k < 6 else pn('A1')
    song.add('bass', t, 3.9, r, 100); song.add('tuba', t, 3.9, r, 94); song.add('timp', t, 1, r, 96)
    for m in (pn('D3'), pn('A3'), pn('F4')): song.add('oohs', t, 3.9, m, hv(46 + 4 * k)); song.add('tremolo', t, 3.9, m + 12, hv(54 + 3 * k))
    if k >= 0:
        for j in range(8): song.add('koto', t + j * .5, .42, pn('D4') + (7 if j % 4 == 3 else 0), hv(60 + 3 * k))
    if k >= 4:
        for q in (0, 1, 2, 3): song.dr(t + q, KICK, 90, .15)
wind(b, 8, 46)
kit.mel('oboe', b + 2, [[('A5', 2), ('F5', 2)], [('G5', 2), ('D5', 2)]], vel=88, legato=1.0)
kit.mel('oboe', b + 6, [[('A5', 2), ('D6', 2)], [('C#6', 4)]], vel=94, legato=1.0)
beast(song.bar(b), 3.5, 'D3', 104); beast(song.bar(b + 4), 3.5, 'D3', 100)
for k in range(3, 8):
    for i in range(8): song.dr(song.bar(b + k) + 2 + i * .25 * (1 if k < 7 else .5), SNARE, int(46 + 10 * (k - 3) + 3 * i), .06)
riser(song.bar(b + 4), 16.0, pn('D4'), vel=44, lo=-12.0, hi=14.0, steps=48)
kit.roll(b + 7, 0, 4, 54, 118)
b += 8
# 8 · Finale +2 (8)
drone(b, A_CH, shift=2, vel=98); ostinato(b, A_CH, shift=2, vel=88); timpani(b, A_CH, shift=2, vel=102); beat(b, 8, 'dune', 1.12); pad(b, A_CH, shift=2, vel=56)
lead(b, A_MEL, shift=2, vel=104); kit.mel('horn', b, A_MEL, vel=84, shift=2, octave=-1, legato=.97); kit.mel('violin', b, A_MEL, vel=76, shift=2, octave=0, legato=.95)
kit.mel('oohs', b, A_MEL, vel=66, shift=2, legato=.97); kit.mel('kalimba', b, A_MEL, vel=50, shift=2, octave=0, legato=.6)
beast(song.bar(b + 7) + 1.0, 2.5, 'E3', 100)
b += 8
# 9 · Coda (4): Wind, Herzschlag, Ausklang auf A
wind(b, 4, 36)
for k in range(4):
    t = song.bar(b + k); f = 1.0 - k * .2
    song.add('timp', t, .8, pn('A1'), hv(int(86 * f))); song.add('timp', t + 2, .8, pn('A1'), hv(int(66 * f)))
    for m in (pn('A2'), pn('E3'), pn('A3')): song.add('bowed', t, 3.9, m, int(60 * f)); song.add('tuba', t, 3.9, m - 12, int(72 * f))
    for m in (pn('A3'), pn('C#4'), pn('E4')): song.add('oohs', t, 3.9, m, int(50 * f))
song.dr(song.bar(b), CRASH, 92, 3.0)
b += 4
assert b == BARS, (b, BARS)

if os.environ.get('ECHO_NORENDER') != '1':
    sf2, out = cli_paths('bgm_echo.ogg')
    song.render(sf2, out, target_rms=0.27, saturate=False, compress=True, air_cut=0.45)
