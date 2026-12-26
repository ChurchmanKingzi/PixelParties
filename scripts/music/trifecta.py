# -*- coding: utf-8 -*-
"""Held-Thema „Tri Fecta, the Puppet Master“ → public/music/bgm_trifecta.ogg             Titel: „Strings of the Swarm“

Tri Fecta ist eine fast gottgleiche Puppenspielerin/ein Puppenspieler, die/der die Schicksale der Menschen an Fäden führt — und zugleich zentraler Hero des Bomblebee-Decks, dessen Bienen freundlich und süß wirken
(und dann explodieren). „Tri“ → Dreiertakt: ein **mechanischer Walzer-Marsch** in c-Moll, 3/4, 174 BPM.

  • **Uhrwerk**: Cembalo- und Pizzicato-Ticken, Seitenstock, Kuhglocke als Zahnräder; das Intro zieht sich auf.
  • **Fäden-Motiv** (drei Töne, G–E♭–C): Spieluhr-Glockenspiel, später Blech, Orgel und Glocken — der Puppenspieler.
  • **Thema A** (Puppenmeister): ein großer, singbarer Walzer in Violine und Horn, Kick auf 1, Snare auf 2 und 3.
  • **Thema B** (Bomblebees, Es-Dur): süßes, hüpfendes Pfeif-/Flöten-Motiv über summendem Schwarm — am Phrasenende kleine Explosionen.
  • **Die Fäden** (C): gottgleich — Orgel, Chor, Blech in langen Tönen, Fäden-Motiv in den Glocken.
  • **Schwarmangriff** (D): Summen in 16teln, Thema A + Bienen-Gegenstimme, Bombeneinschläge alle vier Takte mit Sturzflug-Pfiff.
  • **Puppentanz** (E): Spieluhr und Zupfer (Drums laufen leise weiter, kein Loch), **Finale** einen Ganzton höher (d-Moll), Coda: das Uhrwerk läuft aus, Ausklang auf G7 → zurück ins Intro.
Form (104 Takte ≈ 1:48): Aufziehen 8 · A 16 · B Bienen 16 · C Fäden 16 · D Schwarm 16 · E Tanz 8 · Finale +2 16 · Coda 8
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn
from score_kit import Kit

BPM, BARS = 174, 104
song = Song(BPM, BARS, beats_per_bar=3)
CH = {'Cm': (0, 'm'), 'Ab': (8, 'M'), 'Fm': (5, 'm'), 'G7': (7, '7'), 'Eb': (3, 'M'), 'Bb': (10, 'M'), 'G': (7, 'M')}
kit = Kit(song, CH, seed=333, tonic_pc=0)
hv, rng = kit.hv, kit.rng

song.inst('violin', 'violin', vol=96, pan=72)
song.inst('horn', 'horns', vol=88, pan=50)
song.inst('trumpet', 'trumpet', vol=78, pan=78)
song.inst('organ', 'pipeorgan', vol=68, pan=64)
song.inst('choir', 'choir', vol=70, pan=58)
song.inst('tremolo', 'tremolo', vol=64, pan=40)
song.inst('pizz', 'pizz', vol=86, pan=30)            # Walzer-Pah
song.inst('harpsi', 'harpsichord', vol=76, pan=26)   # Uhrwerk
song.inst('glock', 'glock', vol=70, pan=92)          # Spieluhr / Fäden
song.inst('flute', 'flute', vol=82, pan=66)
song.inst('whistle', 'whistle', vol=70, pan=84)      # Bienen / Sturzflug
song.inst('buzz', 'saw', vol=42, pan=54)             # der Schwarm
song.inst('bass', 'contra', vol=104, pan=62)
song.inst('tuba', 'tuba', vol=90, pan=58)
song.inst('timp', 'timp', vol=100, pan=64)
kit.bend_setup('whistle', 'buzz')

# ═══ Material ═══════════════════════════════════════════════════════════════════════════════════
A_CH = ['Cm', 'Cm', 'Ab', 'Ab', 'Fm', 'Fm', 'G7', 'G7', 'Cm', 'Cm', 'Ab', 'Fm', 'Eb', 'Bb', 'G7', 'Cm']
A_MEL = [[('G5', 1), ('Eb5', 1), ('C5', 1)], [('D5', .5), ('Eb5', .5), ('G5', 2)], [('Ab5', 1), ('Eb5', 1), ('C5', 1)], [('C5', .5), ('Eb5', .5), ('Ab5', 2)],
         [('Ab5', 1), ('F5', 1), ('C5', 1)], [('F5', .5), ('Ab5', .5), ('C6', 2)], [('B5', 1.5), ('Ab5', .5), ('G5', 1)], [('F5', 1), ('D5', 1), ('B4', 1)],
         [('C5', 1), ('Eb5', 1), ('G5', 1)], [('C6', 2), ('Bb5', 1)], [('Ab5', 1), ('C6', 1), ('Eb6', 1)], [('C6', 2), ('Ab5', 1)],
         [('G5', 1), ('Bb5', 1), ('Eb6', 1)], [('D6', 2), ('Bb5', 1)], [('B5', 1), ('D6', 1), ('G5', 1)], [('C6', 3)]]
B_CH = ['Eb', 'Eb', 'Bb', 'Bb', 'Cm', 'Ab', 'Bb', 'Eb', 'Eb', 'Eb', 'Bb', 'Bb', 'Ab', 'Fm', 'Bb', 'G7']
B_MEL = [[('G5', .5), ('Bb5', .5), ('Eb6', 1), ('Bb5', 1)], [('G5', .5), (None, .5), ('G5', .5), (None, .5), ('Bb5', 1)], [('F5', .5), ('Bb5', .5), ('D6', 1), ('Bb5', 1)], [('F5', 1), ('Bb5', 1), ('D6', 1)],
         [('Eb6', 1), ('C6', 1), ('G5', 1)], [('Ab5', .5), ('C6', .5), ('Eb6', 2)], [('D6', 1), ('Bb5', 1), ('F5', 1)], [('Eb6', 2), (None, 1)],
         [('G5', .5), ('Bb5', .5), ('Eb6', 1), ('G6', 1)], [('F6', .5), ('Eb6', .5), ('Bb5', 2)], [('F5', .5), ('Bb5', .5), ('D6', 1), ('F6', 1)], [('D6', 1), ('Bb5', 1), ('F5', 1)],
         [('C6', 1), ('Eb6', 1), ('Ab5', 1)], [('Ab5', 1), ('C6', 1), ('F6', 1)], [('D6', .5), ('Eb6', .5), ('F6', 1), ('D6', 1)], [('D6', 1), ('B5', 1), ('G5', 1)]]
C_CH = ['Cm', 'Cm', 'Fm', 'Fm', 'Ab', 'Ab', 'G7', 'G7', 'Cm', 'Cm', 'Fm', 'Fm', 'Ab', 'Bb', 'G7', 'G7']
C_MEL = [[('G5', 3)], [('Eb5', 2), ('G5', 1)], [('Ab5', 3)], [('F5', 2), ('Ab5', 1)], [('C6', 3)], [('Eb6', 2), ('C6', 1)], [('B5', 3)], [('D6', 2), ('B5', 1)],
         [('C6', 3)], [('G5', 2), ('C6', 1)], [('F6', 3)], [('Ab5', 2), ('C6', 1)], [('Eb6', 3)], [('D6', 2), ('F6', 1)], [('G6', 3)], [('D6', 3)]]
MOTIF = [('G5', 1), ('Eb5', 1), ('C5', 1)]
E_CH = ['Cm', 'Cm', 'Ab', 'Ab', 'Fm', 'Fm', 'G7', 'G7']

# ═══ Bausteine ══════════════════════════════════════════════════════════════════════════════════
def waltz(bar0, chords, shift=0, vel=84, tick=True):
    """Bass auf 1, Pizzicato-Akkorde auf 2 und 3, Uhrwerk-Cembalo in Achteln."""
    for k, ch in enumerate(chords):
        t = song.bar(bar0 + k); r = kit.root(ch, shift, oct_=1, lo=28, hi=44)
        T = kit.tones(ch, 4, shift)
        song.add('bass', t, .9, r, hv(vel + 8)); song.add('tuba', t, .9, r, hv(vel - 10))
        for b_ in (1, 2):
            for m in (T[0], T[1], T[2]): song.add('pizz', t + b_, .35, m, hv(vel - 8))
        if tick:
            for i in range(6):
                m = (T[0], T[2], T[1], T[2], T[0] + 12, T[2])[i]
                song.add('harpsi', t + i * .5, .3, m, hv(vel - 26 + (8 if i % 2 == 0 else 0)))

def pad(bar0, chords, shift=0, vel=44, insts=('organ',)):
    for k, ch in enumerate(chords):
        T = kit.tones(ch, 3, shift); t = song.bar(bar0 + k)
        for m in (T[0], T[1], T[2]):
            for inst in insts: song.add(inst, t, 2.95, m + (12 if inst == 'choir' else 0), vel)

def drums(bar0, n, level=1.0, kind='full', crash=True):
    L = level
    for k in range(n):
        t = song.bar(bar0 + k)
        if kind == 'full':
            song.dr(t, KICK, int(106 * L), .15); song.dr(t + 2.5, KICK, int(72 * L), .12)
            for b_ in (1, 2): song.dr(t + b_, SNARE, int((100 if b_ == 1 else 88) * L), .1)
            for i in range(6): song.dr(t + i * .5, HAT, int((68 if i % 2 == 0 else 46) * L), .05)
        elif kind == 'light':
            song.dr(t, KICK, int(86 * L), .15)
            for b_ in (1, 2): song.dr(t + b_, SIDESTICK, int(70 * L), .1)
            for i in range(6): song.dr(t + i * .5, HAT, int(44 * L), .05)
        elif kind == 'half':
            song.dr(t, KICK, int(112 * L), .2)
            song.dr(t + 2, SNARE, int(98 * L), .15)
            for i in range(3): song.dr(t + i, RIDE, int(58 * L), .3)
        if k == 0 and crash: song.dr(t, CRASH, int(96 * L), 1.5)
        if k % 8 == 7 and kind != 'light':
            for j in range(4): song.dr(t + 1.5 + j * .375, (TOM_H, TOM_M, TOM_M, TOM_L)[j], int((80 + 8 * j) * L), .12)

def bees(bar0, chords, shift=0, vel=40):
    """Schwarm: 16tel zwischen Terz und Quinte, leicht vibrierende Tonhöhe (Summen)."""
    ch_ = song.ch['buzz'][0]
    for k, ch in enumerate(chords):
        T = kit.tones(ch, 4, shift); t = song.bar(bar0 + k)
        for i in range(12):
            song.add('buzz', t + i * .25, .24, T[1] if i % 2 == 0 else T[2], hv(vel + (6 if i % 4 == 0 else 0)))
            song.ev.append((int(round((t + i * .25) * TPB)), 0, mido.Message('pitchwheel', channel=ch_, pitch=(260 if i % 2 else -260))))
    song.ev.append((int(round(song.bar(bar0 + len(chords)) * TPB)), 0, mido.Message('pitchwheel', channel=ch_, pitch=0)))

def boom(beat_, vel=112, dive=True):
    """Bombeneinschlag: Sturzflug-Pfiff, dann Pauke, Tom, Crash, Tuba."""
    if dive:
        kit.glide('whistle', beat_ - 1.5, 1.4, pn('C6'), hv(72), lo=4.0, hi=-9.0, steps=14)
    song.add('timp', beat_, 1.5, pn('C2'), vel); song.dr(beat_, KICK, vel, .25); song.dr(beat_, TOM_L, vel - 4, .4); song.dr(beat_, CRASH, vel - 14, 2.0)
    for m in (pn('C2'), pn('G2')): song.add('tuba', beat_, 1.2, m, vel - 12)

def motif(bar0, inst='glock', octave=1, shift=0, vel=70, every=2, n=4):
    for k in range(0, n * every, every):
        kit.mel(inst, bar0 + k, [MOTIF], shift=shift, octave=octave, vel=vel, legato=.85)

def timp_pulse(bar0, chords, shift=0, vel=80):
    for k, ch in enumerate(chords):
        t = song.bar(bar0 + k); r = kit.root(ch, shift, oct_=1, lo=26, hi=40)
        song.add('timp', t, .8, r, hv(vel))
        if k % 2 == 1: song.add('timp', t + 2.5, .4, r, hv(vel - 16))

# ═══ Form ═══════════════════════════════════════════════════════════════════════════════════════
b = 0
# 1 · Aufziehen (8): Uhrwerk, Fäden-Motiv, Orgel schwillt
IN_CH = ['Cm', 'Cm', 'Ab', 'Ab', 'Fm', 'Fm', 'G7', 'G7']
waltz(b, IN_CH, vel=84); pad(b, IN_CH, vel=50)
for k in range(8):
    t = song.bar(b + k)
    for i in range(3): song.dr(t + i, SIDESTICK, 66 + 4 * k if i == 0 else 46 + 4 * k, .08)
    if k >= 2:
        for i in range(6): song.dr(t + i * .5, COWBELL if i % 3 == 0 else HAT, 36 + 4 * k, .05)
    if k >= 4: song.dr(t, KICK, 76, .15); song.add('timp', t, .8, pn('C2'), hv(58 + 4 * k))
motif(b, vel=82, n=4)
drums(b + 6, 2, .7, 'light', False)
for j in range(6): song.dr(song.bar(b + 7) + 1.5 + j * .25, SNARE, 56 + 9 * j, .06)
b += 8
# 2 · Thema A: der Puppenmeister (16)
waltz(b, A_CH); drums(b, 16, 1.0); pad(b, A_CH, vel=36); timp_pulse(b, A_CH)
kit.mel('violin', b, A_MEL, vel=100, legato=.93); kit.mel('horn', b, A_MEL, vel=72, octave=-1, legato=.95)
kit.mel('flute', b + 8, A_MEL[8:], vel=54, legato=.9)
for k in (0, 4, 8, 12): motif(b + k, vel=46, n=1)
b += 16
# 3 · Thema B: die Bomblebees (16)
waltz(b, B_CH, vel=94, tick=True); drums(b, 16, 1.08); pad(b, B_CH, vel=40, insts=('choir', 'organ')); bees(b, B_CH, vel=48); timp_pulse(b, B_CH, vel=78)
kit.mel('flute', b, B_MEL, vel=96, legato=.8); kit.mel('whistle', b, B_MEL, vel=58, legato=.8); kit.mel('glock', b, B_MEL, vel=52, legato=.5)
for k in range(16):
    T = kit.tones(B_CH[k], 3); song.add('horn', song.bar(b + k) + 1, 1.8, T[1] + 12, hv(46))
for k in (7, 15): boom(song.bar(b + k) + 2.0, 96)
b += 16
# 4 · Die Fäden: gottgleich (16)
waltz(b, C_CH, vel=78, tick=True); drums(b, 16, 1.0, 'half'); pad(b, C_CH, vel=58, insts=('organ', 'choir')); timp_pulse(b, C_CH, vel=96)
kit.mel('horn', b, C_MEL, vel=100, octave=-1, legato=.98); kit.mel('trumpet', b, C_MEL, vel=80, octave=-1, legato=.98); kit.mel('violin', b, C_MEL, vel=78, legato=.98)
for k in range(0, 16, 2): motif(b + k, vel=72, octave=1, n=1)
for k, ch in enumerate(C_CH):
    T = kit.tones(ch, 4)
    for i in range(12): song.add('tremolo', song.bar(b + k) + i * .25, .23, T[(0, 2, 1, 2)[i % 4]], hv(46 + (8 if i % 4 == 0 else 0)))
b += 16
# 5 · Schwarmangriff (16)
waltz(b, A_CH, vel=92); drums(b, 16, 1.1); pad(b, A_CH, vel=40); timp_pulse(b, A_CH, vel=92); bees(b, A_CH, vel=44)
kit.mel('violin', b, A_MEL, vel=104, legato=.93); kit.mel('trumpet', b, A_MEL, vel=78, legato=.92); kit.mel('horn', b, A_MEL, vel=70, octave=-1, legato=.95)
kit.mel('flute', b, B_MEL, vel=52, legato=.7)
for k in (3, 7, 11): boom(song.bar(b + k) + 2.0, 100)
boom(song.bar(b + 15) + 2.0, 116)
b += 16
# 6 · Puppentanz (8)
waltz(b, E_CH, vel=88); drums(b, 8, .9, 'full', False); pad(b, E_CH, vel=56, insts=('choir', 'organ')); timp_pulse(b, E_CH, vel=80)
kit.mel('glock', b, A_MEL[:8], vel=82, octave=0, legato=.6); kit.mel('flute', b, A_MEL[:8], vel=74, legato=.85); kit.mel('horn', b, A_MEL[:8], vel=48, octave=-1, legato=.9)
bees(b + 4, E_CH[4:], vel=34)
for j in range(8): song.dr(song.bar(b + 7) + 1 + j * .25, SNARE, 52 + 9 * j, .06)
b += 8
# 7 · Finale +2 (16)
waltz(b, A_CH, shift=2, vel=98); drums(b, 16, 1.15); pad(b, A_CH, shift=2, vel=58, insts=('organ', 'choir')); timp_pulse(b, A_CH, shift=2, vel=100); bees(b, A_CH, shift=2, vel=42)
kit.mel('violin', b, A_MEL, vel=108, shift=2, legato=.93); kit.mel('trumpet', b, A_MEL, vel=88, shift=2, legato=.92); kit.mel('horn', b, A_MEL, vel=86, shift=2, octave=-1, legato=.95)
kit.mel('whistle', b + 8, A_MEL[8:], vel=50, shift=2, legato=.9)
for k in range(0, 16, 4): motif(b + k, vel=78, shift=2, n=1)
for k in (7, 15): boom(song.bar(b + k) + 2.0, 108)
b += 16
# 8 · Coda (8): das Uhrwerk läuft aus
CO = ['Cm', 'Cm', 'Ab', 'Ab', 'Fm', 'Fm', 'G7', 'G7']
boom(song.bar(b), 112, dive=False)
waltz(b, CO, vel=68); pad(b, CO, vel=40)
motif(b, vel=72, n=4)
drums(b, 4, .9, 'light', False)
for k in range(4, 8):
    t = song.bar(b + k)
    for i in range(3): song.dr(t + i, SIDESTICK, 70 - 5 * (k - 4), .08)
    song.add('timp', t, .8, pn('G1'), hv(60))
b += 8
assert b == BARS, (b, BARS)

if os.environ.get('TRIFECTA_NORENDER') != '1':
    sf2, out = cli_paths('bgm_trifecta.ogg')
    song.render(sf2, out, target_rms=0.27, saturate=False, compress=True, air_cut=0.35)
