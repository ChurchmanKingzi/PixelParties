# -*- coding: utf-8 -*-
"""Kampagnen-Score · Rare Hall – Lobby, Gemeinschaftsraum, Zimmer (rare_*), Kanzlei, Fakultätsflügel → bgm_score_rare.ogg · „Velvet and Brass Keys“: noble Salonmusik, G-Dur, 84 BPM, Cembalo/Streicher/Oboe."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit, T3


BPM, BARS = 84, 40
song = Song(BPM, BARS)
CH = {'G': (7, 'M'), 'Em': (4, 'm'), 'C': (0, 'M'), 'D7': (2, '7'), 'Am': (9, 'm'), 'Bm': (11, 'm'), 'D': (2, 'M')}
kit = Kit(song, CH, seed=1717, tonic_pc=7)
hv, rng = kit.hv, kit.rng
song.inst('harpsichord', 'harpsichord', vol=80, pan=40); song.inst('oboe', 'oboe', vol=76, pan=66); song.inst('violin', 'violin', vol=62, pan=74)
song.inst('bass', 'contra', vol=76, pan=62); song.inst('strings', 'slowstr', vol=52, pan=60); song.inst('flute', 'flute', vol=62, pan=70)
song.inst('harp', 'harp', vol=62, pan=30); song.inst('glock', 'glock', vol=36, pan=92); song.inst('pizz', 'pizz', vol=56, pan=34)
A_CH = ['G', 'Em', 'C', 'D7', 'G', 'Bm', 'Am', 'D7']
A_MEL = [[('B5', 1), ('D6', 1), ('G6', 2)], [('F#6', 1), ('E6', 1), ('B5', 2)], [('C6', 1), ('E6', 1), ('G6', 2)], [('F#6', 1.5), ('E6', .5), ('D6', 2)],
         [('B5', 1), ('D6', 1), ('G6', 1), ('B6', 1)], [('A6', 1), ('F#6', 1), ('D6', 2)], [('C6', 1), ('E6', 1), ('A5', 2)], [('D6', 3), (None, 1)]]
B_CH = ['C', 'G', 'Am', 'D7', 'C', 'G', 'D7', 'D7']
B_MEL = [[('E6', 2), ('G6', 2)], [('D6', 2), ('B5', 2)], [('C6', 2), ('E6', 2)], [('F#6', 2), ('A5', 2)], [('G6', 2), ('E6', 2)], [('D6', 1), ('B5', 1), ('G5', 2)], [('A5', 1), ('C6', 1), ('F#6', 2)], [('A5', 3), (None, 1)]]
def bed(b, ch, vel=54):
    kit.bass(b, ch, vel=70, style='half'); kit.pad(b, ch, vel=vel - 8, inst='strings'); kit.arp(b, ch, vel=vel, inst='harpsichord', steps=8, step=.5, oct_=4, pattern=(0, 2, 4, 2, 5, 4, 2, 4))
    kit.arp(b, ch, vel=vel - 22, inst='pizz', steps=4, step=1.0, oct_=3, pattern=(0, 2, 1, 2))
b = 0
bed(b, ['G', 'Em', 'C', 'D7'], 46); kit.leit('oboe', b + 1, 'G4', 66)
b += 4
kit.mel('oboe', b, A_MEL, vel=78, legato=.95); kit.mel('violin', b, A_MEL, vel=48, harm=-2, legato=.95); bed(b, A_CH)
b += 8
kit.mel('flute', b, B_MEL, vel=72, legato=.95); kit.mel('harpsichord', b, B_MEL, vel=56, octave=0, legato=.8); kit.mel('violin', b, B_MEL, vel=50, harm=-2, legato=.95); bed(b, B_CH, 56)
b += 8
kit.mel('oboe', b, A_MEL, vel=80, legato=.95); kit.mel('flute', b, A_MEL, vel=50, octave=1, legato=.95); kit.mel('harpsichord', b, A_MEL, vel=54, octave=0, legato=.8); bed(b, A_CH, 58)
b += 8
kit.mel('violin', b, B_MEL, vel=72, legato=.95); kit.mel('oboe', b, B_MEL, vel=58, harm=-2, legato=.95); kit.mel('glock', b, B_MEL, vel=34, octave=0); bed(b, B_CH, 58)
b += 8
bed(b, ['D7', 'D7', 'D7', 'D7'], 40); kit.leit('oboe', b, 'D4', 60)
b += 4

assert b == BARS, (b, BARS)
kit.enrich(counter='violin', pulse='harp', fill='flute', swell='strings', counter2='oboe', lo=60, hi=77, vel=46, seed=76)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_rare.ogg'); song.render(sf2, out, target_rms=0.19, saturate=False, compress=True, air_cut=0.4)
