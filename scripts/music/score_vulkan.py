# -*- coding: utf-8 -*-
"""Kampagnen-Score · Vulkan, Lavafelder, Schmiede-Dungeon (volcano_*) → bgm_score_vulkan.ogg · „Ash and Ember“: dräuende Spannung mit Pauken, d-Moll, 88 BPM."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit, T3


BPM, BARS = 88, 40
song = Song(BPM, BARS)
CH = {'Dm': (2, 'm'), 'Bb': (10, 'M'), 'C': (0, 'M'), 'A7': (9, '7'), 'Gm': (7, 'm'), 'F': (5, 'M')}
kit = Kit(song, CH, seed=666, tonic_pc=2)
hv, rng = kit.hv, kit.rng
song.inst('horns', 'horns', vol=80, pan=60); song.inst('trombone', 'trombone', vol=66, pan=44); song.inst('timp', 'timp', vol=84, pan=60)
song.inst('bass', 'bass', vol=92, pan=62); song.inst('strings', 'tremolo', vol=56, pan=60); song.inst('marimba', 'marimba', vol=64, pan=34)
song.inst('oohs', 'oohs', vol=48, pan=70); song.inst('bassoon', 'bassoon', vol=60, pan=50); song.inst('trumpet', 'trumpet', vol=70, pan=76); song.inst('bell', 'bell', vol=40, pan=90)
A_CH = ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Gm', 'A7', 'Dm']
A_MEL = [[('D4', 1), ('F4', 1), ('A4', 2)], [('G4', 1), ('F4', 1), ('D4', 2)], [('F4', 1), ('Bb4', 1), ('D5', 2)], [('C5', 1.5), ('E5', .5), ('G5', 2)],
         [('A4', 1), ('D5', 1), ('F5', 2)], [('G5', 1), ('Bb5', 1), ('A5', 2)], [('G5', 1), ('E5', 1), ('C#5', 2)], [('D5', 3), (None, 1)]]
B_CH = ['Bb', 'F', 'Gm', 'A7', 'Bb', 'C', 'A7', 'A7']
B_MEL = [[('D6', 2), ('Bb5', 2)], [('C6', 2), ('A5', 2)], [('Bb5', 1), ('D6', 1), ('G6', 2)], [('E6', 2), ('C#6', 2)], [('D6', 2), ('F6', 2)], [('E6', 2), ('G6', 2)], [('A5', 1), ('C#6', 1), ('E6', 2)], [('A5', 3), (None, 1)]]
def bed(b, ch, vel=56, hit=True):
    kit.bass(b, ch, vel=88, style='pedal'); kit.pad(b, ch, vel=vel - 12, inst='strings')
    for k, c in enumerate(ch):
        t = song.bar(b + k)
        song.add('timp', t, 1.0, pn('D2'), hv(88)); song.add('timp', t + 1.5, 0.5, pn('D2'), hv(60)); song.add('timp', t + 2.0, 1.0, pn('A1'), hv(80))
        if hit: song.add('timp', t + 3.0, .5, pn('D2'), hv(62)); song.add('timp', t + 3.5, .5, pn('D2'), hv(66))
    kit.arp(b, ch, vel=vel - 10, inst='marimba', steps=8, step=.5, oct_=3, pattern=(0, 0, 2, 0, 3, 0, 2, 0))
b = 0
bed(b, ['Dm', 'Dm', 'Bb', 'A7'], 48, False); kit.leit('horns', b + 1, 'D4', 72, minor=True)
b += 4
kit.mel('horns', b, A_MEL, vel=84, legato=.95); kit.mel('trombone', b, A_MEL, vel=58, octave=-1, legato=.95); bed(b, A_CH)
b += 8
kit.mel('trumpet', b, B_MEL, vel=76); kit.mel('horns', b, B_MEL, vel=62, harm=-2); kit.mel('oohs', b, B_MEL, vel=46); bed(b, B_CH, 62)
b += 8
kit.mel('horns', b, A_MEL, vel=88, legato=.95); kit.mel('trumpet', b, A_MEL, vel=54, octave=1); kit.mel('trombone', b, A_MEL, vel=60, octave=-1, legato=.95); bed(b, A_CH, 62)
b += 8
kit.mel('trumpet', b, B_MEL, vel=78); kit.mel('horns', b, B_MEL, vel=64, harm=-2); kit.mel('bell', b, B_MEL, vel=40, octave=0); bed(b, B_CH, 64)
b += 8
bed(b, ['A7', 'A7', 'A7', 'A7'], 44, False); kit.leit('horns', b, 'A3', 62, minor=True)
b += 4

assert b == BARS, (b, BARS)
kit.enrich(counter='bassoon', pulse='marimba', fill='trumpet', swell='strings', counter2='trombone', lo=46, hi=64, vel=52, seed=74)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_vulkan.ogg'); song.render(sf2, out, target_rms=0.21, saturate=False, compress=True, air_cut=0.3)
