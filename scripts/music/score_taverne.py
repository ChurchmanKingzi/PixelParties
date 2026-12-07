# -*- coding: utf-8 -*-
"""Kampagnen-Score · Taverne, Bar, Pfandhaus, Bootshaus (inn, bar, pawn_shop, boathouse) → bgm_score_taverne.ogg · „Last Round at the Anchor“: Shanty-Jig, D-Dur, 124 BPM, Akkordeon/Fiedel/Tuba."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit, T3


BPM, BARS = 124, 56
song = Song(BPM, BARS)
CH = {'D': (2, 'M'), 'G': (7, 'M'), 'A7': (9, '7'), 'Bm': (11, 'm'), 'Em': (4, 'm'), 'A': (9, 'M')}
kit = Kit(song, CH, seed=1415, tonic_pc=2)
hv, rng = kit.hv, kit.rng
song.inst('accordion', 'accordion', vol=80, pan=48); song.inst('violin', 'violin', vol=76, pan=74); song.inst('whistle', 'whistle', vol=60, pan=66)
song.inst('tuba', 'tuba', vol=88, pan=62); song.inst('guitar', 'guitar', vol=66, pan=22); song.inst('marimba', 'marimba', vol=50, pan=34); song.inst('oohs', 'oohs', vol=40, pan=60)
song.inst('glock', 'glock', vol=36, pan=92)
A_CH = ['D', 'D', 'G', 'A7', 'D', 'Bm', 'A7', 'D']
A_MEL = [[('F#5', 1), ('A5', 1), ('D6', 1), ('A5', 1)], [('F#5', 1), ('A5', 1), ('F#5', 1), ('D5', 1)], [('G5', 1), ('B5', 1), ('D6', 1), ('B5', 1)], [('A5', 1.5), ('G5', .5), ('E5', 2)],
         [('F#5', 1), ('A5', 1), ('D6', 1), ('F#6', 1)], [('E6', 1), ('D6', 1), ('B5', 2)], [('A5', 1), ('C#6', 1), ('E6', 1), ('C#6', 1)], [('D6', 3), (None, 1)]]
B_CH = ['G', 'D', 'Em', 'A7', 'G', 'D', 'A7', 'A7']
B_MEL = [[('B5', 1), ('D6', 1), ('G6', 2)], [('F#6', 1), ('D6', 1), ('A5', 2)], [('G5', 1), ('B5', 1), ('E6', 2)], [('E6', 1), ('C#6', 1), ('A5', 2)], [('B5', 1), ('D6', 1), ('G6', 2)], [('F#6', 1), ('A6', 1), ('D6', 2)], [('E6', 1), ('C#6', 1), ('A5', 1), ('C#6', 1)], [('A5', 3), (None, 1)]]
def bed(b, ch, vel=60, level=.85):
    kit.bass(b, ch, vel=88, style='oompah', inst='tuba'); kit.drums(b, len(ch), style='polka', level=level, fills=True); kit.strum(b, ch, vel=vel, style='folk')
b = 0
bed(b, ['D', 'D', 'G', 'A7'], 54, .6); kit.leit('accordion', b + 1, 'D5', 70)
b += 4
kit.mel('accordion', b, A_MEL, vel=80, legato=.85); kit.mel('violin', b, A_MEL, vel=58, octave=1, legato=.9); bed(b, A_CH)
b += 8
kit.mel('violin', b, B_MEL, vel=78, legato=.9); kit.mel('whistle', b, B_MEL, vel=52, legato=.9); kit.mel('accordion', b, B_MEL, vel=60, harm=-2, legato=.85); bed(b, B_CH, 64)
b += 8
kit.mel('accordion', b, A_MEL, vel=84, legato=.85); kit.mel('violin', b, A_MEL, vel=64, octave=1, legato=.9); kit.mel('whistle', b, A_MEL, vel=48, octave=1); bed(b, A_CH, 66, .95)
b += 8
kit.mel('violin', b, B_MEL, vel=80, legato=.9); kit.mel('accordion', b, B_MEL, vel=66, harm=-2, legato=.85); kit.mel('marimba', b, B_MEL, vel=48, octave=-1, legato=.7); bed(b, B_CH, 66, .95)

b += 8
kit.mel('accordion', b, A_MEL, vel=84, legato=.85); kit.mel('violin', b, A_MEL, vel=64, octave=1, legato=.9); kit.mel('whistle', b, A_MEL, vel=48, octave=1); bed(b, A_CH, 66, .95)
b += 8
kit.mel('violin', b, B_MEL, vel=80, legato=.9); kit.mel('accordion', b, B_MEL, vel=66, harm=-2, legato=.85); kit.mel('marimba', b, B_MEL, vel=48, octave=-1, legato=.7); bed(b, B_CH, 66, .95)
b += 8
bed(b, ['A7', 'A7', 'A7', 'A7'], 46, .5); kit.leit('accordion', b, 'A4', 62)
b += 4

assert b == BARS, (b, BARS)
kit.enrich(counter='whistle', pulse='marimba', fill='violin', swell='accordion', counter2='accordion', perc='hat', lo=64, hi=81, vel=50, seed=4)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_taverne.ogg'); song.render(sf2, out, target_rms=0.2, saturate=False, compress=True, air_cut=0.35)
