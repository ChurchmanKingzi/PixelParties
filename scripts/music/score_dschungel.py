# -*- coding: utf-8 -*-
"""Kampagnen-Score · Dschungel, Tropeninsel-Wildnis (jungle_*) → bgm_score_dschungel.ogg · „Vine Canopy“: tropischer Marimba-Groove, G-Dur, 116 BPM, Calypso."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit, T3


BPM, BARS = 116, 40
song = Song(BPM, BARS)
CH = {'G': (7, 'M'), 'C': (0, 'M'), 'D7': (2, '7'), 'Em': (4, 'm'), 'Am': (9, 'm'), 'D': (2, 'M'), 'Bm': (11, 'm')}
kit = Kit(song, CH, seed=1957, tonic_pc=7)
hv, rng = kit.hv, kit.rng
song.inst('marimba', 'marimba', vol=86, pan=44); song.inst('kalimba', 'kalimba', vol=62, pan=84); song.inst('whistle', 'whistle', vol=66, pan=64)
song.inst('bass', 'acbass', vol=90, pan=62); song.inst('guitar', 'guitar', vol=62, pan=22); song.inst('flute', 'flute', vol=70, pan=70)
song.inst('xylo', 'xylo', vol=52, pan=90); song.inst('oohs', 'oohs', vol=40, pan=60); song.inst('glock', 'glock', vol=40, pan=92)
A_CH = ['G', 'C', 'G', 'D7', 'G', 'C', 'D7', 'G']
A_MEL = [[('B4', .5), ('D5', .5), ('G5', 1), ('B5', 1), ('A5', 1)], [('G5', 1), ('E5', 1), ('C5', 2)], [('D5', .5), ('G5', .5), ('B5', 1), ('D6', 1), ('B5', 1)], [('A5', 1.5), ('F#5', .5), ('D5', 2)],
         [('B4', .5), ('D5', .5), ('G5', 1), ('B5', 1), ('A5', 1)], [('G5', 1), ('E5', 1), ('G5', 1), ('C6', 1)], [('B5', 1), ('A5', 1), ('F#5', 1), ('A5', 1)], [('G5', 3), (None, 1)]]
B_CH = ['Em', 'Am', 'D', 'G', 'Em', 'Am', 'D7', 'D7']
B_MEL = [[('E5', 1), ('G5', 1), ('B5', 2)], [('A5', 1), ('C6', 1), ('E6', 2)], [('F#5', 1), ('A5', 1), ('D6', 2)], [('B5', 2), ('G5', 2)], [('E5', 1), ('G5', 1), ('B5', 2)], [('C6', 1), ('A5', 1), ('E5', 2)], [('F#5', 1), ('A5', 1), ('C6', 1), ('A5', 1)], [('D6', 3), (None, 1)]]
def bed(b, ch, vel=56, level=.8):
    kit.bass(b, ch, vel=88, style='jig'); kit.drums(b, len(ch), style='calypso', level=level, fills=True)
    kit.strum(b, ch, vel=vel, style='folk'); kit.arp(b, ch, vel=vel - 14, inst='kalimba', steps=8, step=.5, oct_=5)
b = 0
bed(b, ['G', 'C', 'G', 'D7'], 50, .6); kit.leit('whistle', b + 1, 'G4', 66)
b += 4
kit.mel('marimba', b, A_MEL, vel=86, legato=.6); kit.mel('whistle', b, A_MEL, vel=62, octave=1, legato=.9); bed(b, A_CH)
b += 8
kit.mel('flute', b, B_MEL, vel=76); kit.mel('xylo', b, B_MEL, vel=52, legato=.6); kit.mel('oohs', b, B_MEL, vel=40, harm=-2); bed(b, B_CH, 60)
b += 8
kit.mel('marimba', b, A_MEL, vel=88, legato=.6); kit.mel('xylo', b, A_MEL, vel=52, octave=1, legato=.6); kit.mel('whistle', b, A_MEL, vel=60, octave=1, legato=.9); bed(b, A_CH, 62, .9)
b += 8
kit.mel('flute', b, B_MEL, vel=78); kit.mel('marimba', b, B_MEL, vel=62, octave=-1, legato=.6); kit.mel('whistle', b, B_MEL, vel=52, octave=1, legato=.9); bed(b, B_CH, 62, .9)
b += 8
bed(b, ['D7', 'D7', 'D7', 'D7'], 44, .5); kit.leit('whistle', b, 'D5', 62)
b += 4

assert b == BARS, (b, BARS)
kit.enrich(counter='flute', pulse='kalimba', fill='xylo', swell='oohs', counter2='whistle', perc='hat', lo=62, hi=79, vel=50, seed=95)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_dschungel.ogg'); song.render(sf2, out, target_rms=0.2, saturate=False, compress=True, air_cut=0.35)
