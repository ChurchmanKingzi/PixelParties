# -*- coding: utf-8 -*-
"""Kampagnen-Score · Spa, Onsen, Heilquelle, Bad (spa_*, hot_spring) → bgm_score_spa.ogg · „Warm Water Afternoon“: Entspannung, F-Dur, 66 BPM, Harfe/Flöte/Vibraphon, ohne Drums."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit, T3


BPM, BARS = 66, 32
song = Song(BPM, BARS)
CH = {'Fmaj7': (5, 'M7'), 'Dm7': (2, 'm7'), 'Bb': (10, 'M'), 'C': (0, 'M'), 'Gm7': (7, 'm7'), 'Am7': (9, 'm7'), 'F': (5, 'M')}
kit = Kit(song, CH, seed=77, tonic_pc=5)
hv, rng = kit.hv, kit.rng
song.inst('harp', 'harp', vol=82, pan=36); song.inst('flute', 'flute', vol=74, pan=64); song.inst('vibes', 'vibes', vol=62, pan=84)
song.inst('guitar', 'cleangtr', vol=58, pan=24); song.inst('bass', 'acbass', vol=62, pan=62); song.inst('strings', 'slowstr', vol=50, pan=60)
song.inst('kalimba', 'kalimba', vol=50, pan=90); song.inst('oohs', 'oohs', vol=46, pan=70); song.inst('piano', 'piano', vol=56, pan=52)
A_CH = ['Fmaj7', 'Dm7', 'Gm7', 'C', 'Fmaj7', 'Am7', 'Bb', 'C']
A_MEL = [[('A5', 2), ('C6', 1), ('A5', 1)], [('F5', 2), ('D5', 2)], [('G5', 1.5), ('Bb5', .5), ('D6', 2)], [('C6', 2), ('G5', 2)],
         [('A5', 2), ('C6', 1), ('F6', 1)], [('E6', 1.5), ('C6', .5), ('A5', 2)], [('D6', 2), ('Bb5', 2)], [('G5', 3), (None, 1)]]
B_CH = ['Bb', 'C', 'Am7', 'Dm7', 'Bb', 'C', 'Gm7', 'C']
B_MEL = [[('D6', 2), ('F6', 2)], [('E6', 2), ('G6', 2)], [('C6', 2), ('E6', 2)], [('D6', 3), ('A5', 1)], [('Bb5', 2), ('D6', 2)], [('C6', 2), ('E6', 2)], [('D6', 2), ('Bb5', 2)], [('G5', 3), (None, 1)]]
def bed(b, ch, vel=48):
    kit.bass(b, ch, vel=60, style='half'); kit.pad(b, ch, vel=vel - 8, inst='strings'); kit.arp(b, ch, vel=vel + 10, inst='harp', steps=8, step=.5, pattern=(0, 2, 4, 5, 4, 2, 4, 2))
    kit.piano(b, ch, vel=vel - 14, style='ballad'); kit.sparkle(b, len(ch), vel=34, inst='vibes', per_bar=1)
b = 0
bed(b, ['Fmaj7', 'Dm7', 'Gm7', 'C'], 40); kit.leit('flute', b + 1, 'F4', 62)
b += 4
kit.mel('flute', b, A_MEL, vel=76, legato=1.0); kit.mel('vibes', b, A_MEL, vel=46, legato=.9, harm=-2); bed(b, A_CH)
b += 8
kit.mel('harp', b, B_MEL, vel=70, legato=.95); kit.mel('oohs', b, B_MEL, vel=52, legato=1.0); kit.mel('flute', b, B_MEL, vel=56, harm=-2, legato=1.0); bed(b, B_CH, 52)
b += 8
kit.mel('flute', b, A_MEL, vel=78, legato=1.0); kit.mel('oohs', b, A_MEL, vel=46, legato=1.0); kit.mel('kalimba', b, A_MEL, vel=44, octave=0, legato=.8); bed(b, A_CH, 52)
b += 8
bed(b, ['C', 'C', 'C', 'C'], 36); kit.leit('flute', b, 'C5', 58)
b += 4

assert b == BARS, (b, BARS)
kit.enrich(counter='harp', pulse='kalimba', fill='vibes', swell='oohs', counter2='flute', lo=55, hi=72, vel=44, seed=9)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_spa.ogg'); song.render(sf2, out, target_rms=0.18, saturate=False, compress=True, air_cut=0.4)
