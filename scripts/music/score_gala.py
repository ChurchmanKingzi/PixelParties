# -*- coding: utf-8 -*-
"""Kampagnen-Score · Winterball (Gala Ballroom) → public/music/bgm_score_gala.ogg                    Titel: „Winter Gala Waltz“

Der große Ballsaal im Winter: Kronleuchter, Kleider, ein Streichorchester, Tanzende. Ein schneller Wiener Walzer in Es-Dur, 3/4, 112 BPM: Violinen und Flöte tragen die weit schwingende Melodie, Hörner und Cello (Violine tief)
den Bass-Akkord-Schritt (Eins tief, Zwei-Drei Akkord), Harfe perlt, Pauke und Becken zu den Höhepunkten, Glockenspiel funkelt wie Schnee im Licht. Ohrwurm A: ein Sprung zur Sexte, dann ein Wirbel
(„Es–C–Es–G–Es–B, Wirbel“) über Es – B♭ – Cm – As | Es – B♭ – As – B♭; B ist ein Zwischenspiel mit Trillern in der Flöte; C ein ruhiger Mittelteil in c-Moll → Es-Dur; Finale einen Ganzton höher (F-Dur).
Leitmotiv „Freunde“ in den Flöten der Intro (als Tanzaufforderung) und im Outro.
Form (56 Takte ≈ 1:30): Intro 4 · A 8 · B 8 · A' 8 · C 8 · B' 8 · A'' +2 8 · Outro 4   — Ausklang auf B♭ (Dominante) → zurück in die Es-Dur-Intro.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit

BPM, BARS = 112, 56
song = Song(BPM, BARS, beats_per_bar=3)
CH = {'Eb': (3, 'M'), 'Bb': (10, 'M'), 'Cm': (0, 'm'), 'Ab': (8, 'M'), 'Fm': (5, 'm'), 'Gm': (7, 'm')}
kit = Kit(song, CH, seed=1900, tonic_pc=3)
hv, rng = kit.hv, kit.rng
song.inst('violin', 'violin', vol=88, pan=72); song.inst('flute', 'flute', vol=76, pan=84); song.inst('horns', 'horns', vol=70, pan=46)
song.inst('cello', 'violin', vol=70, pan=40); song.inst('harp', 'harp', vol=74, pan=34); song.inst('strings', 'slowstr', vol=58, pan=62)
song.inst('timp', 'timp', vol=84, pan=64); song.inst('glock', 'glock', vol=54, pan=92); song.inst('piano', 'piano', vol=66, pan=50)
song.inst('oboe', 'oboe', vol=66, pan=76); song.inst('bass', 'contra', vol=78, pan=62); song.inst('oohs', 'oohs', vol=50, pan=70)

A_CH = ['Eb', 'Bb', 'Cm', 'Ab', 'Eb', 'Bb', 'Ab', 'Bb']
A_MEL = [[('Eb5', 1), ('C6', 1), ('Eb6', 1)], [('D6', 1.5), ('Bb5', .5), ('F5', 1)], [('G5', 1), ('C6', 1), ('Eb6', 1)], [('Eb6', 1.5), ('C6', .5), ('Ab5', 1)],
         [('Eb5', 1), ('G5', 1), ('Bb5', 1)], [('D6', 1), ('F6', 1), ('D6', 1)], [('C6', 1), ('Ab5', 1), ('F5', 1)], [('F5', 2), ('D5', 1)]]
A_CLOSE = A_MEL[:7] + [[('Eb5', 3)]]; A_CH_CLOSE = A_CH[:7] + ['Eb']
B_CH = ['Ab', 'Eb', 'Fm', 'Bb', 'Ab', 'Eb', 'Bb', 'Bb']
B_MEL = [[('C6', .5), ('Eb6', .5), ('C6', .5), ('Ab5', .5), ('C6', .5), ('Eb6', .5)], [('Bb5', .5), ('G5', .5), ('Bb5', .5), ('Eb6', .5), ('Bb5', .5), ('G5', .5)],
         [('Ab5', .5), ('C6', .5), ('F6', .5), ('C6', .5), ('Ab5', .5), ('F5', .5)], [('D6', 1.5), ('Bb5', .5), ('F5', 1)],
         [('C6', .5), ('Eb6', .5), ('Ab6', .5), ('Eb6', .5), ('C6', .5), ('Ab5', .5)], [('G5', .5), ('Bb5', .5), ('Eb6', .5), ('Bb5', .5), ('G5', .5), ('Eb5', .5)],
         [('F5', 1), ('Bb5', 1), ('D6', 1)], [('F6', 2), (None, 1)]]
C_CH = ['Cm', 'Gm', 'Ab', 'Eb', 'Fm', 'Cm', 'Bb', 'Bb']
C_MEL = [[('G5', 3)], [('Bb5', 2), ('D6', 1)], [('C6', 3)], [('Bb5', 2), ('G5', 1)], [('Ab5', 3)], [('G5', 2), ('Eb5', 1)], [('D5', 2), ('F5', 1)], [('F5', 3)]]

def waltz(b, chords, shift=0, vel=70, light=False):
    kit.bass(b, chords, shift=shift, vel=vel - 6, style='oompah')
    for k, ch in enumerate(chords):
        T = kit.tones(ch, 3, shift); t = song.bar(b + k)
        song.add('cello', t, 0.9, T[0] - 12 + 12, hv(vel - 10))
        for beat in (1, 2):
            for m in (T[1] + 12, T[2] + 12, T[0] + 24): song.add('strings', t + beat, 0.7, m, hv(vel - 22))
            if not light:
                for m in (T[0], T[2]): song.add('horns', t + beat, 0.5, m + 12, hv(vel - 30))
    kit.arp(b, chords, shift=shift, vel=vel - 28, inst='harp', steps=6, step=0.5, pattern=(0, 2, 4, 3, 4, 2))
def snow(b, n, shift=0, vel=46):
    for k in range(n):
        if k % 2 == 0: song.add('glock', song.bar(b + k) + rng.choice((0.5, 1.5, 2.5)), 0.5, pn(rng.choice(('Eb6', 'G6', 'Bb6', 'C7'))) + shift, hv(vel))
def a_sec(b, shift=0, vel=88, closed=False, full=False):
    mel = A_CLOSE if closed else A_MEL; ch = A_CH_CLOSE if closed else A_CH
    kit.mel('violin', b, mel, shift=shift, vel=vel, legato=.98); kit.mel('flute', b, mel, shift=shift, vel=vel - 24, octave=0, legato=.98, harm=-2)
    waltz(b, ch, shift=shift, vel=68 if not full else 76); snow(b, 8, shift=shift)
    kit.drums(b, 8, style='waltz', level=0.4 if not full else 0.55, fills=False, crash=False)
    if full:
        kit.mel('oboe', b, mel, shift=shift, vel=vel - 34, octave=0, legato=.98); kit.mel('oohs', b, mel, shift=shift, vel=46, octave=0)
        for k in (0, 4): song.add('timp', song.bar(b + k), 1.2, pn('Eb2') + 12 + shift, 66)

b = 0
kit.bass(b, ['Eb', 'Eb', 'Bb', 'Bb'], vel=62, style='oompah'); kit.pad(b, ['Eb', 'Eb', 'Bb', 'Bb'], vel=40, inst='strings')
kit.arp(b, ['Eb', 'Eb', 'Bb', 'Bb'], vel=40, inst='harp', steps=6, step=0.5, pattern=(0, 2, 4, 3, 4, 2)); kit.leit('flute', b + 1, 'Eb5', 70, stretch=0.75); snow(b, 4)
b += 4
a_sec(b); b += 8
kit.mel('flute', b, B_MEL, vel=80, legato=.8); kit.mel('violin', b, B_MEL, vel=66, harm=-2, legato=.85); kit.mel('oboe', b, B_MEL, vel=50, legato=.9)
waltz(b, B_CH, vel=70); snow(b, 8, vel=50); kit.drums(b, 8, style='waltz', level=0.45, fills=False, crash=False)
b += 8
a_sec(b, vel=94, closed=True, full=True); b += 8
kit.mel('violin', b, C_MEL, vel=76, legato=1.0); kit.mel('oboe', b, C_MEL, vel=54, legato=1.0, harm=-2); kit.mel('horns', b, C_MEL, vel=48, octave=-1, legato=1.0)
kit.bass(b, C_CH, vel=62, style='oompah'); kit.pad(b, C_CH, vel=44, inst='strings'); kit.arp(b, C_CH, vel=48, inst='harp', steps=6, step=0.5, pattern=(0, 2, 4, 3, 4, 2)); snow(b, 8, vel=52)
for k in range(4, 8): song.add('timp', song.bar(b + k), 2.5, pn('Eb2') + 12, 48 + 6 * (k - 4))
b += 8
kit.mel('flute', b, B_MEL, vel=84, legato=.8); kit.mel('violin', b, B_MEL, vel=72, harm=-2, legato=.85); kit.mel('horns', b, B_MEL, vel=54, octave=-1, legato=.9); kit.mel('oboe', b, B_MEL, vel=54, legato=.9)
waltz(b, B_CH, vel=76); snow(b, 8, vel=54); kit.drums(b, 8, style='waltz', level=0.55, fills=False, crash=False)
for k in (0, 4): song.add('timp', song.bar(b + k), 1.2, pn('Eb2') + 12, 66)
b += 8
a_sec(b, shift=2, vel=100, closed=True, full=True)
kit.mel('horns', b, A_CLOSE, shift=2, vel=60, octave=-1, legato=.98); song.dr(song.bar(b), CRASH, 84, 1.6)
b += 8
kit.bass(b, ['Bb', 'Bb', 'Bb'], vel=60, style='oompah'); kit.pad(b, ['Bb', 'Bb', 'Bb'], vel=40, inst='strings'); kit.arp(b, ['Bb', 'Bb', 'Bb'], vel=40, inst='harp', steps=6, step=0.5, pattern=(0, 2, 4, 3, 4, 2))
kit.leit('flute', b, 'Bb4', 66, stretch=0.75); snow(b, 4, vel=44)
b += 4
assert b == BARS, (b, BARS)
kit.enrich(counter='cello', pulse='harp', fill='flute', swell='oohs', counter2='violin', lo=50, hi=68, vel=46, seed=34)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_gala.ogg'); song.render(sf2, out, target_rms=0.22, saturate=False, compress=True, air_cut=0.35)
