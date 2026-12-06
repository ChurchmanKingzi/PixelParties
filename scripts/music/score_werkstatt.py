# -*- coding: utf-8 -*-
"""Kampagnen-Score · Werkstatt, Druckerei, Labor, Funkturm (chuck_workshop, old_print_works, design_lab, radio_tower, maintenance) → bgm_score_werkstatt.ogg · „Gears and Glue“: tüftelnder Marimba-Groove, C-Dur, 108 BPM."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit, T3


BPM, BARS = 108, 40
song = Song(BPM, BARS)
CH = {'C': (0, 'M'), 'F': (5, 'M'), 'G': (7, 'M'), 'Am': (9, 'm'), 'Dm': (2, 'm'), 'E7': (4, '7'), 'G7': (7, '7')}
kit = Kit(song, CH, seed=4242, tonic_pc=0)
hv, rng = kit.hv, kit.rng
song.inst('marimba', 'marimba', vol=86, pan=40); song.inst('xylo', 'xylo', vol=60, pan=88); song.inst('clarinet', 'clarinet', vol=70, pan=68)
song.inst('pizz', 'pizz', vol=74, pan=30); song.inst('bass', 'acbass', vol=88, pan=62); song.inst('glock', 'glock', vol=52, pan=92)
song.inst('piano', 'piano', vol=62, pan=52); song.inst('bell', 'bell', vol=40, pan=80); song.inst('oohs', 'oohs', vol=36, pan=60)
A_CH = ['C', 'Am', 'F', 'G7', 'C', 'Am', 'Dm', 'G7']
A_MEL = [[('E5', .5), ('G5', .5), ('C6', 1), ('G5', 1), ('E5', 1)], [('A5', 1), ('C6', 1), ('E6', 1), ('C6', 1)], [('F5', .5), ('A5', .5), ('C6', 1), ('A5', 1), ('F5', 1)], [('D6', 1.5), ('B5', .5), ('G5', 2)],
         [('E5', .5), ('G5', .5), ('C6', 1), ('E6', 1), ('G6', 1)], [('E6', 1), ('C6', 1), ('A5', 2)], [('F5', 1), ('A5', 1), ('D6', 1), ('F6', 1)], [('D6', 1), ('B5', 1), ('G5', 2)]]
B_CH = ['F', 'G7', 'C', 'Am', 'F', 'G7', 'E7', 'G7']
B_MEL = [[('A5', 1), ('C6', 1), ('F6', 2)], [('G6', 1), ('F6', 1), ('D6', 2)], [('E6', 1), ('G6', 1), ('C6', 2)], [('A5', 1), ('C6', 1), ('E6', 2)], [('A5', 1), ('C6', 1), ('F6', 2)], [('D6', 1), ('B5', 1), ('G5', 2)], [('G#5', 1), ('B5', 1), ('E6', 2)], [('D6', 3), (None, 1)]]
def bed(b, ch, vel=56, level=.8):
    kit.bass(b, ch, vel=84, style='walk'); kit.drums(b, len(ch), style='light', level=level, fills=True)
    kit.arp(b, ch, vel=vel - 6, inst='pizz', steps=8, step=.5, oct_=3, pattern=(0, 2, 1, 2, 0, 2, 3, 2)); kit.piano(b, ch, vel=vel - 8, style='offbeat')
b = 0
bed(b, ['C', 'Am', 'F', 'G7'], 48, .55); kit.leit('marimba', b + 1, 'C5', 70)
b += 4
kit.mel('marimba', b, A_MEL, vel=86, legato=.6); kit.mel('clarinet', b, A_MEL, vel=52, octave=0, legato=.85, harm=-2); bed(b, A_CH)
b += 8
kit.mel('clarinet', b, B_MEL, vel=74, legato=.9); kit.mel('xylo', b, B_MEL, vel=52, legato=.6); kit.mel('oohs', b, B_MEL, vel=36, harm=-2); bed(b, B_CH, 60)
b += 8
kit.mel('marimba', b, A_MEL, vel=88, legato=.6); kit.mel('xylo', b, A_MEL, vel=54, octave=1, legato=.6); kit.mel('clarinet', b, A_MEL, vel=56, harm=-2, legato=.85); bed(b, A_CH, 62, .9)
b += 8
kit.mel('clarinet', b, B_MEL, vel=76, legato=.9); kit.mel('marimba', b, B_MEL, vel=64, octave=-1, legato=.6); kit.mel('glock', b, B_MEL, vel=40, octave=0); bed(b, B_CH, 62, .9)
b += 8
bed(b, ['G7', 'G7', 'G7', 'G7'], 44, .5); kit.leit('marimba', b, 'G4', 64)
b += 4

assert b == BARS, (b, BARS)
kit.enrich(counter='clarinet', pulse='pizz', fill='xylo', swell='oohs', counter2='glock', perc='hat', lo=55, hi=73, vel=48, seed=85)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_werkstatt.ogg'); song.render(sf2, out, target_rms=0.2, saturate=False, compress=True, air_cut=0.35)
