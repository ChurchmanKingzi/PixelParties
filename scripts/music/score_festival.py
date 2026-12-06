# -*- coding: utf-8 -*-
"""Kampagnen-Score · Festplatz, Obstgarten, Gewächshaus, Dachgarten (festival_grounds, orchard, greenhouse, rooftop_garden, campsite) → bgm_score_festival.ogg · „Bunting and Barley“: Volksfest-Folk, A-Dur, 128 BPM."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit, T3


BPM, BARS = 128, 56
song = Song(BPM, BARS)
CH = {'A': (9, 'M'), 'D': (2, 'M'), 'E': (4, 'M'), 'F#m': (6, 'm'), 'Bm': (11, 'm'), 'E7': (4, '7')}
kit = Kit(song, CH, seed=3131, tonic_pc=9)
hv, rng = kit.hv, kit.rng
song.inst('violin', 'violin', vol=80, pan=72); song.inst('accordion', 'accordion', vol=74, pan=46); song.inst('whistle', 'whistle', vol=62, pan=66)
song.inst('guitar', 'guitar', vol=70, pan=22); song.inst('bass', 'acbass', vol=90, pan=62); song.inst('harmonica', 'harmonica', vol=60, pan=54)
song.inst('marimba', 'marimba', vol=54, pan=34); song.inst('glock', 'glock', vol=40, pan=92); song.inst('oohs', 'oohs', vol=40, pan=60)
A_CH = ['A', 'D', 'A', 'E', 'A', 'F#m', 'D', 'E7']
A_MEL = [[('E5', .5), ('A5', .5), ('C#6', 1), ('E6', 1), ('C#6', 1)], [('D6', 1), ('A5', 1), ('F#5', 2)], [('E5', .5), ('A5', .5), ('C#6', 1), ('E6', 1), ('A6', 1)], [('G#6', 1.5), ('E6', .5), ('B5', 2)],
         [('E5', .5), ('A5', .5), ('C#6', 1), ('E6', 1), ('C#6', 1)], [('A5', 1), ('C#6', 1), ('F#6', 2)], [('F#6', 1), ('D6', 1), ('A5', 1), ('D6', 1)], [('E6', 1), ('D6', 1), ('B5', 2)]]
B_CH = ['D', 'A', 'Bm', 'E', 'D', 'A', 'E', 'E7']
B_MEL = [[('F#5', 1), ('A5', 1), ('D6', 2)], [('C#6', 1), ('A5', 1), ('E5', 2)], [('D5', 1), ('F#5', 1), ('B5', 2)], [('G#5', 1), ('B5', 1), ('E6', 2)], [('F#6', 1), ('D6', 1), ('A5', 2)], [('E6', 1), ('C#6', 1), ('A5', 2)], [('G#5', 1), ('B5', 1), ('D6', 1), ('B5', 1)], [('E6', 3), (None, 1)]]
def bed(b, ch, vel=62, level=.9):
    kit.bass(b, ch, vel=88, style='polka'); kit.drums(b, len(ch), style='polka', level=level, fills=True); kit.strum(b, ch, vel=vel, style='folk')
b = 0
bed(b, ['A', 'D', 'A', 'E'], 54, .6); kit.leit('violin', b + 1, 'A4', 72)
b += 4
kit.mel('violin', b, A_MEL, vel=82, legato=.9); kit.mel('accordion', b, A_MEL, vel=56, harm=-2, legato=.85); bed(b, A_CH)
b += 8
kit.mel('whistle', b, B_MEL, vel=72, legato=.9); kit.mel('accordion', b, B_MEL, vel=66, legato=.85); kit.mel('oohs', b, B_MEL, vel=40); bed(b, B_CH, 66)
b += 8
kit.mel('violin', b, A_MEL, vel=86, legato=.9); kit.mel('whistle', b, A_MEL, vel=56, octave=1, legato=.9); kit.mel('accordion', b, A_MEL, vel=60, harm=-2, legato=.85); bed(b, A_CH, 68, 1.0)
b += 8
kit.mel('accordion', b, B_MEL, vel=76, legato=.85); kit.mel('violin', b, B_MEL, vel=68, octave=1, legato=.9); kit.mel('marimba', b, B_MEL, vel=48, octave=-1, legato=.7); bed(b, B_CH, 68, 1.0)

b += 8
kit.mel('violin', b, A_MEL, vel=86, legato=.9); kit.mel('whistle', b, A_MEL, vel=56, octave=1, legato=.9); kit.mel('accordion', b, A_MEL, vel=60, harm=-2, legato=.85); bed(b, A_CH, 68, 1.0)
b += 8
kit.mel('accordion', b, B_MEL, vel=76, legato=.85); kit.mel('violin', b, B_MEL, vel=68, octave=1, legato=.9); kit.mel('marimba', b, B_MEL, vel=48, octave=-1, legato=.7); bed(b, B_CH, 68, 1.0)
b += 8
bed(b, ['E7', 'E7', 'E7', 'E7'], 46, .5); kit.leit('violin', b, 'E4', 66)
b += 4

assert b == BARS, (b, BARS)
kit.enrich(counter='harmonica', pulse='marimba', fill='whistle', swell='accordion', counter2='violin', perc='hat', lo=58, hi=76, vel=50, seed=58)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_festival.ogg'); song.render(sf2, out, target_rms=0.2, saturate=False, compress=True, air_cut=0.35)
