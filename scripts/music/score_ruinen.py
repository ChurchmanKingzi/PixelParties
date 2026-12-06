# -*- coding: utf-8 -*-
"""Kampagnen-Score · Ruinen, Katakomben, Tempel (ruins_*, catacombs_*, temple_*) → bgm_score_ruinen.ogg · „Forgotten Stairs“: Abenteuer-Mystik, a-Moll, 96 BPM, Marimba/Ocarina/Pauken, 32 Takte."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit, T3


BPM, BARS = 96, 40
song = Song(BPM, BARS)
CH = {'Am': (9, 'm'), 'F': (5, 'M'), 'G': (7, 'M'), 'Em': (4, 'm'), 'Dm': (2, 'm'), 'E7': (4, '7'), 'C': (0, 'M')}
kit = Kit(song, CH, seed=808, tonic_pc=9)
hv, rng = kit.hv, kit.rng
song.inst('marimba', 'marimba', vol=82, pan=40); song.inst('ocarina', 'ocarina', vol=80, pan=64); song.inst('flute', 'flute', vol=62, pan=74)
song.inst('bass', 'contra', vol=84, pan=62); song.inst('timp', 'timp', vol=70, pan=60); song.inst('oohs', 'oohs', vol=44, pan=70)
song.inst('harp', 'harp', vol=62, pan=30); song.inst('strings', 'slowstr', vol=50, pan=60); song.inst('guitar', 'guitar', vol=56, pan=22); song.inst('glock', 'glock', vol=44, pan=92)
A_CH = ['Am', 'F', 'G', 'Em', 'Am', 'F', 'E7', 'Am']
A_MEL = [[('A4', 1), ('C5', 1), ('E5', 2)], [('F5', 1.5), ('E5', .5), ('C5', 2)], [('D5', 1), ('G5', 1), ('B5', 2)], [('G5', 2), ('E5', 2)],
         [('A4', 1), ('C5', 1), ('E5', 2)], [('A5', 1.5), ('G5', .5), ('F5', 2)], [('E5', 1), ('G#5', 1), ('B5', 2)], [('A5', 3), (None, 1)]]
B_CH = ['F', 'C', 'Dm', 'E7', 'F', 'G', 'Em', 'E7']
B_MEL = [[('C6', 2), ('A5', 2)], [('G5', 2), ('E5', 2)], [('F5', 2), ('A5', 2)], [('G#5', 2), ('B5', 2)], [('C6', 2), ('E6', 2)], [('D6', 2), ('B5', 2)], [('G5', 3), ('B5', 1)], [('E5', 3), (None, 1)]]
def bed(b, ch, vel=50, drums=True):
    kit.bass(b, ch, vel=80, style='push')
    if drums: kit.drums(b, len(ch), style='folk', level=0.7, fills=True)
    kit.pad(b, ch, vel=vel - 14, inst='strings'); kit.arp(b, ch, vel=vel, inst='harp', steps=8, step=.5)
    for k in range(len(ch)): song.add('timp', song.bar(b + k), 1.0, pn('A2'), hv(60)); song.add('timp', song.bar(b + k) + 2.5, 0.6, pn('E2'), hv(48))
b = 0
bed(b, ['Am', 'Am', 'F', 'E7'], 44, False); kit.leit('ocarina', b + 1, 'A4', 66, minor=True)
b += 4
kit.mel('ocarina', b, A_MEL, vel=80, legato=.92); kit.mel('marimba', b, A_MEL, vel=52, octave=0, legato=.7, harm=-2); bed(b, A_CH)
b += 8
kit.mel('flute', b, B_MEL, vel=74); kit.mel('oohs', b, B_MEL, vel=44, harm=-2); kit.mel('marimba', b, B_MEL, vel=58, octave=-1, legato=.7); bed(b, B_CH, 56)
b += 8
kit.mel('ocarina', b, A_MEL, vel=82, legato=.92); kit.mel('flute', b, A_MEL, vel=52, octave=1, legato=.9); kit.mel('marimba', b, A_MEL, vel=58, octave=-1, legato=.7); bed(b, A_CH, 56)
b += 8
kit.mel('flute', b, B_MEL, vel=76); kit.mel('ocarina', b, B_MEL, vel=60, harm=-2); kit.mel('marimba', b, B_MEL, vel=58, octave=-1, legato=.7); bed(b, B_CH, 58)
b += 8
bed(b, ['E7', 'E7', 'E7', 'E7'], 40, False); kit.leit('ocarina', b, 'E4', 60, minor=True)
b += 4
bed(b, ['E7'], 36, False)
b += 0

assert b == BARS, (b, BARS)
kit.enrich(counter='guitar', pulse='marimba', fill='flute', swell='strings', counter2='oohs', perc='hat', lo=52, hi=70, vel=50, seed=65)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_ruinen.ogg'); song.render(sf2, out, target_rms=0.2, saturate=False, compress=True, air_cut=0.35)
