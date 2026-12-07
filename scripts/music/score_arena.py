# -*- coding: utf-8 -*-
"""Kampagnen-Score · Arena, Duell-Terrassen, Turnhalle, Vault-Vorraum (great_arena, duel_terraces, gym, vault_antechamber) → bgm_score_arena.ogg · „Roar of the Stands“: Wettkampf-Fanfare, E-Dur, 132 BPM, Blech/Pauken/Rockgitarre."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit, T3


BPM, BARS = 132, 56
song = Song(BPM, BARS)
CH = {'E': (4, 'M'), 'A': (9, 'M'), 'B': (11, 'M'), 'C#m': (1, 'm'), 'F#m': (6, 'm'), 'B7': (11, '7')}
kit = Kit(song, CH, seed=2024, tonic_pc=4)
hv, rng = kit.hv, kit.rng
song.inst('trumpet', 'trumpet', vol=82, pan=70); song.inst('horns', 'horns', vol=74, pan=52); song.inst('rockgtr', 'rockgtr', vol=66, pan=22)
song.inst('bass', 'bass', vol=94, pan=62); song.inst('timp', 'timp', vol=74, pan=60); song.inst('strings', 'tremolo', vol=44, pan=60)
song.inst('piano', 'piano', vol=52, pan=50); song.inst('xylo', 'xylo', vol=40, pan=90); song.inst('choir', 'choir', vol=46, pan=64); song.inst('trombone', 'trombone', vol=58, pan=40)
A_CH = ['E', 'E', 'A', 'B', 'E', 'C#m', 'A', 'B7']
A_MEL = [[('E5', 1), ('G#5', 1), ('B5', 2)], [('E6', 1.5), ('D#6', .5), ('B5', 2)], [('C#6', 1), ('E6', 1), ('A6', 2)], [('G#6', 1.5), ('F#6', .5), ('D#6', 2)],
         [('E6', 1), ('B5', 1), ('G#5', 2)], [('G#5', 1), ('C#6', 1), ('E6', 2)], [('C#6', 1), ('E6', 1), ('A6', 2)], [('F#6', 2), ('D#6', 2)]]
B_CH = ['C#m', 'A', 'E', 'B', 'C#m', 'F#m', 'A', 'B7']
B_MEL = [[('E5', 2), ('G#5', 2)], [('A5', 2), ('C#6', 2)], [('B5', 2), ('G#5', 2)], [('F#5', 2), ('D#6', 2)], [('E6', 2), ('G#5', 2)], [('A5', 1), ('C#6', 1), ('F#6', 2)], [('E6', 2), ('C#6', 2)], [('D#6', 3), (None, 1)]]
def bed(b, ch, vel=60, level=.95):
    kit.bass(b, ch, vel=92, style='pump'); kit.drums(b, len(ch), style='chorus', level=level, fills=True)
    kit.strum(b, ch, vel=vel, style='folk', inst='rockgtr'); kit.pad(b, ch, vel=vel - 18, inst='strings')
    for k in range(len(ch)): song.add('timp', song.bar(b + k), 1.0, pn('E2'), hv(72))
b = 0
bed(b, ['E', 'E', 'A', 'B'], 54, .65); kit.leit('trumpet', b + 1, 'E5', 76)
b += 4
kit.mel('trumpet', b, A_MEL, vel=84, legato=.9); kit.mel('horns', b, A_MEL, vel=64, harm=-2, legato=.9); bed(b, A_CH)
b += 8
kit.mel('horns', b, B_MEL, vel=76, legato=.95); kit.mel('choir', b, B_MEL, vel=48, octave=0); kit.mel('trombone', b, B_MEL, vel=54, octave=-1, legato=.95); bed(b, B_CH, 64)
b += 8
kit.mel('trumpet', b, A_MEL, vel=88, legato=.9); kit.mel('horns', b, A_MEL, vel=68, harm=-2, legato=.9); kit.mel('xylo', b, A_MEL, vel=40, octave=1); bed(b, A_CH, 66, 1.0)
b += 8
kit.mel('horns', b, B_MEL, vel=78, legato=.95); kit.mel('trumpet', b, B_MEL, vel=64, octave=1, legato=.9); kit.mel('choir', b, B_MEL, vel=50); bed(b, B_CH, 66, 1.0)

b += 8
kit.mel('trumpet', b, A_MEL, vel=88, legato=.9); kit.mel('horns', b, A_MEL, vel=68, harm=-2, legato=.9); kit.mel('xylo', b, A_MEL, vel=40, octave=1); bed(b, A_CH, 66, 1.0)
b += 8
kit.mel('horns', b, B_MEL, vel=78, legato=.95); kit.mel('trumpet', b, B_MEL, vel=64, octave=1, legato=.9); kit.mel('choir', b, B_MEL, vel=50); bed(b, B_CH, 66, 1.0)
b += 8
bed(b, ['B7', 'B7', 'B7', 'B7'], 46, .55); kit.leit('trumpet', b, 'B4', 68)
b += 4

assert b == BARS, (b, BARS)
kit.enrich(counter='trombone', pulse='piano', fill='trumpet', swell='choir', counter2='horns', perc='hat', lo=50, hi=68, vel=52, seed=68)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_arena.ogg'); song.render(sf2, out, target_rms=0.21, saturate=False, compress=True, air_cut=0.3)
