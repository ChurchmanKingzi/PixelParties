# -*- coding: utf-8 -*-
"""Kampagnen-Score · Kleines Theater, Rundfunkstudio, Aula-Bühne (theatre, broadcast_studio) → bgm_score_theater.ogg · „Curtain Up“: Vaudeville-Swing, Bb-Dur, 120 BPM, Klavier/Blech/Klarinette."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit, T3


BPM, BARS = 120, 56
song = Song(BPM, BARS)
CH = {'Bb': (10, 'M'), 'Eb': (3, 'M'), 'F7': (5, '7'), 'Gm': (7, 'm'), 'Cm': (0, 'm'), 'D7': (2, '7'), 'F': (5, 'M')}
kit = Kit(song, CH, seed=1920, tonic_pc=10)
hv, rng = kit.hv, kit.rng
song.inst('piano', 'piano', vol=84, pan=50); song.inst('clarinet', 'clarinet', vol=80, pan=44); song.inst('trumpet', 'muted', vol=70, pan=78)
song.inst('trombone', 'trombone', vol=62, pan=36); song.inst('bass', 'acbass', vol=90, pan=62); song.inst('xylo', 'xylo', vol=50, pan=88)
song.inst('tuba', 'tuba', vol=70, pan=60); song.inst('oohs', 'oohs', vol=36, pan=60); song.inst('vibes', 'vibes', vol=46, pan=86)
A_CH = ['Bb', 'Gm', 'Cm', 'F7', 'Bb', 'D7', 'Gm', 'F7']
A_MEL = [[('D5', .5), ('F5', .5), ('Bb5', 1), ('D6', 1), ('Bb5', 1)], [('G5', 1), ('Bb5', 1), ('D6', 2)], [('Eb6', 1), ('C6', 1), ('G5', 1), ('Eb5', 1)], [('F5', 1.5), ('A5', .5), ('C6', 2)],
         [('D5', .5), ('F5', .5), ('Bb5', 1), ('D6', 1), ('F6', 1)], [('F#6', 1), ('D6', 1), ('A5', 2)], [('G5', 1), ('Bb5', 1), ('D6', 1), ('G6', 1)], [('F6', 2), ('C6', 2)]]
B_CH = ['Eb', 'Bb', 'Cm', 'F7', 'Eb', 'Gm', 'F7', 'F7']
B_MEL = [[('G5', 1), ('Bb5', 1), ('Eb6', 2)], [('D6', 1), ('Bb5', 1), ('F5', 2)], [('Eb5', 1), ('G5', 1), ('C6', 2)], [('A5', 1), ('C6', 1), ('F6', 2)], [('G6', 1), ('Eb6', 1), ('Bb5', 2)], [('D6', 1), ('Bb5', 1), ('G5', 2)], [('A5', 1), ('C6', 1), ('Eb6', 1), ('C6', 1)], [('F5', 3), (None, 1)]]
def bed(b, ch, vel=60, level=.8):
    kit.bass(b, ch, vel=86, style='walk'); kit.drums(b, len(ch), style='swing', level=level, fills=True); kit.piano(b, ch, vel=vel, style='offbeat')
    for k in range(len(ch)):
        if k % 2 == 0: song.add('tuba', song.bar(b + k), 1.0, kit.root(ch[k], oct_=1, lo=34, hi=48), hv(62))
b = 0
bed(b, ['Bb', 'Gm', 'Cm', 'F7'], 52, .55); kit.leit('clarinet', b + 1, 'Bb4', 74)
b += 4
kit.mel('clarinet', b, A_MEL, vel=82, legato=.85); kit.mel('xylo', b, A_MEL, vel=44, octave=1, legato=.6); bed(b, A_CH)
b += 8
kit.mel('trumpet', b, B_MEL, vel=76, legato=.9); kit.mel('trombone', b, B_MEL, vel=54, octave=-1, legato=.9); kit.mel('oohs', b, B_MEL, vel=36); bed(b, B_CH, 64)
b += 8
kit.mel('clarinet', b, A_MEL, vel=84, legato=.85); kit.mel('trumpet', b, A_MEL, vel=60, harm=-2, legato=.9); kit.mel('vibes', b, A_MEL, vel=46, octave=0, legato=.8); bed(b, A_CH, 66, .9)
b += 8
kit.mel('trumpet', b, B_MEL, vel=78, legato=.9); kit.mel('clarinet', b, B_MEL, vel=64, harm=-2, legato=.85); kit.mel('xylo', b, B_MEL, vel=44, octave=1, legato=.6); bed(b, B_CH, 66, .9)

b += 8
kit.mel('clarinet', b, A_MEL, vel=84, legato=.85); kit.mel('trumpet', b, A_MEL, vel=60, harm=-2, legato=.9); kit.mel('vibes', b, A_MEL, vel=46, octave=0, legato=.8); bed(b, A_CH, 66, .9)
b += 8
kit.mel('trumpet', b, B_MEL, vel=78, legato=.9); kit.mel('clarinet', b, B_MEL, vel=64, harm=-2, legato=.85); kit.mel('xylo', b, B_MEL, vel=44, octave=1, legato=.6); bed(b, B_CH, 66, .9)
b += 8
bed(b, ['F7', 'F7', 'F7', 'F7'], 46, .5); kit.leit('clarinet', b, 'F4', 64)
b += 4

assert b == BARS, (b, BARS)
kit.enrich(counter='trombone', pulse='vibes', fill='xylo', swell='oohs', counter2='clarinet', perc='hat', lo=50, hi=68, vel=50, seed=10)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_theater.ogg'); song.render(sf2, out, target_rms=0.2, saturate=False, compress=True, air_cut=0.35)
