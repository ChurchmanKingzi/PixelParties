# -*- coding: utf-8 -*-
"""Kampagnen-Score · Verwaltung (Chancellor's Office, Student Council, Faculty Wing) → public/music/bgm_score_amt.ogg      Titel: „Official Business“

Würdevoll, wichtig, ein wenig umständlich und mit einem Augenzwinkern: Amtsstuben, Aktenstapel, Stempel, Sitzungen. C-Dur, 100 BPM, 4/4, ein gemessener Marsch-Menuett-Gang: Hörner und Fagott tragen das Thema (punktierte
„Ich-bin-wichtig“-Gestalt), das Cembalo ziert, Pizzicato tippt wie Federkiele, Pauke und Glocke „stempeln“. Der Ohrwurm A: „Dah-di-DAH-DAAH-dah“ über C – G – Am – F | C – G – F – G, jeden Takt eine
neue Stufe. Teil B ist das Papiergeraschel (schnelle Achtel in Cembalo/Oboe); Teil C die Prozession (lange Töne, Streicher). Leitmotiv „Freunde“ als Stempel-Gruß in der Intro und im Outro.
Form (48 Takte ≈ 1:55): Intro 4 · A 8 · B 8 · A' 8 · C 8 · A'' +2 8 · Outro 4   — Ausklang auf G (Dominante) → zurück in die C-Dur-Intro.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit

BPM, BARS = 100, 48
song = Song(BPM, BARS)
CH = {'C': (0, 'M'), 'G': (7, 'M'), 'Am': (9, 'm'), 'F': (5, 'M'), 'Dm': (2, 'm'), 'Em': (4, 'm')}
kit = Kit(song, CH, seed=1801, tonic_pc=0)
hv, rng = kit.hv, kit.rng
song.inst('horns', 'horns', vol=84, pan=46); song.inst('bassoon', 'bassoon', vol=80, pan=52); song.inst('harpsi', 'harpsichord', vol=80, pan=36)
song.inst('pizz', 'pizz', vol=72, pan=30); song.inst('flute', 'flute', vol=70, pan=82); song.inst('trumpet', 'trumpet', vol=70, pan=60)
song.inst('strings', 'slowstr', vol=56, pan=64); song.inst('timp', 'timp', vol=84, pan=64); song.inst('oboe', 'oboe', vol=70, pan=76)
song.inst('glock', 'glock', vol=58, pan=90); song.inst('bass', 'acbass', vol=84, pan=62)

A_CH = ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G']
A_MEL = [[('E5', .75), ('E5', .25), ('G5', 1), ('C6', 1), ('G5', 1)], [('D5', .75), ('D5', .25), ('G5', 1), ('B5', 1), ('G5', 1)],
         [('C5', .75), ('C5', .25), ('E5', 1), ('A5', 1), ('E5', 1)], [('F5', .75), ('A5', .25), ('C6', 1), ('A5', 1), ('F5', 1)],
         [('E5', .75), ('E5', .25), ('G5', 1), ('C6', 1), ('G5', 1)], [('G5', .75), ('B5', .25), ('D6', 1), ('B5', 1), ('G5', 1)],
         [('A5', 1), ('F5', 1), ('C6', 2)], [('B5', 1), ('D6', 1), ('G5', 2)]]
A_CLOSE = A_MEL[:7] + [[('G5', 1), ('E5', 1), ('C5', 2)]]; A_CH_CLOSE = A_CH[:7] + ['C']
B_CH = ['Am', 'Dm', 'G', 'C', 'Am', 'Dm', 'G', 'G']
B_MEL = [[('E5', .5), ('A5', .5), ('C6', .5), ('A5', .5), ('E5', .5), ('A5', .5), ('C6', 1)], [('F5', .5), ('A5', .5), ('D6', .5), ('A5', .5), ('F5', .5), ('A5', .5), ('D6', 1)],
         [('D5', .5), ('G5', .5), ('B5', .5), ('G5', .5), ('D6', 2)], [('E5', .5), ('G5', .5), ('C6', .5), ('G5', .5), ('C6', 2)],
         [('E5', .5), ('A5', .5), ('C6', .5), ('E6', .5), ('C6', .5), ('A5', .5), ('E5', 1)], [('F5', .5), ('A5', .5), ('D6', .5), ('F6', .5), ('D6', .5), ('A5', .5), ('F5', 1)],
         [('G5', .5), ('B5', .5), ('D6', .5), ('B5', .5), ('G5', 2)], [('D6', 2), (None, 2)]]
C_CH = ['Dm', 'G', 'C', 'Am', 'F', 'G', 'C', 'G']
C_MEL = [[('F5', 2), ('A5', 2)], [('G5', 2), ('B5', 2)], [('C6', 3), ('E6', 1)], [('A5', 2), ('C6', 2)], [('F5', 2), ('A5', 2)], [('G5', 2), ('D6', 2)], [('E6', 3), ('C6', 1)], [('B5', 3), (None, 1)]]

def papers(bar0, nbars, vel=50):
    for k in range(nbars):
        t = song.bar(bar0 + k)
        for i in range(8): song.add('pizz', t + i * 0.5, 0.15, pn('C6') if i % 2 == 0 else pn('G5'), hv(vel + (8 if i % 4 == 0 else 0)))
def stamp(beat, vel=88):
    song.add('timp', beat, 0.6, pn('C2') + 12, vel); song.add('glock', beat, 0.6, pn('C6'), vel - 20); song.dr(beat, KICK, vel + 10, 0.2)
def a_sec(b, shift=0, vel=88, closed=False, full=False):
    mel = A_CLOSE if closed else A_MEL; ch = A_CH_CLOSE if closed else A_CH
    kit.mel('horns', b, mel, shift=shift, vel=vel, legato=.88); kit.mel('bassoon', b, mel, shift=shift, vel=vel - 16, octave=-1, legato=.88)
    kit.mel('harpsi', b, mel, shift=shift, vel=vel - 22, octave=1, legato=.5)
    kit.bass(b, ch, shift=shift, vel=80, style='walk'); papers(b, 8, 46); kit.drums(b, 8, style='soft', level=0.9)
    kit.pad(b, ch, shift=shift, vel=32, inst='strings')
    for k in (0, 4): stamp(song.bar(b + k), 84)
    if full:
        kit.mel('trumpet', b, mel, shift=shift, vel=vel - 28, legato=.8); kit.mel('flute', b, mel, shift=shift, vel=vel - 30, octave=1, legato=.8)
        kit.piano(b, ch, shift=shift, vel=46, style='block', inst='harpsi')

b = 0
kit.roll(b, 0, 3, 40, 100); stamp(song.bar(b + 1)); kit.leit('horns', b + 1, 'C4', 80, stretch=1.0, beat_off=1.0)
kit.bass(b + 2, ['G', 'G'], vel=70, style='half'); kit.pad(b + 2, ['G', 'G'], vel=34, inst='strings'); stamp(song.bar(b + 3))
b += 4
a_sec(b); b += 8
kit.mel('harpsi', b, B_MEL, vel=82, legato=.6); kit.mel('oboe', b, B_MEL, vel=66, legato=.7); kit.mel('flute', b, B_MEL, vel=54, octave=1, legato=.6)
kit.bass(b, B_CH, vel=82, style='walk'); papers(b, 8, 56); kit.drums(b, 8, style='folk', level=0.85); kit.pad(b, B_CH, vel=34, inst='strings')
kit.mel('bassoon', b, B_MEL, vel=54, octave=-1, legato=.6)
b += 8
a_sec(b, vel=94, closed=True, full=True); b += 8
kit.mel('strings', b, C_MEL, vel=76, legato=1.0); kit.mel('horns', b, C_MEL, vel=66, octave=-1, legato=1.0); kit.mel('oboe', b, C_MEL, vel=54, legato=1.0)
kit.bass(b, C_CH, vel=76, style='half'); kit.pad(b, C_CH, vel=40, inst='strings'); kit.drums(b, 8, style='soft', level=0.8)
for k in range(0, 8, 2): song.add('timp', song.bar(b + k), 1.6, pn('C2') + 12, 66)
kit.arp(b, C_CH, vel=36, inst='harpsi', steps=4, step=1.0, pattern=(0, 2, 4, 3), oct_=4); kit.roll(b + 7, 2, 4, 40, 100)
b += 8
a_sec(b, shift=2, vel=98, closed=True, full=True); b += 8
kit.bass(b, ['G', 'G', 'G'], vel=70, style='half'); kit.pad(b, ['G', 'G', 'G'], vel=36, inst='strings'); papers(b, 3, 44); kit.drums(b, 3, style='soft', level=0.8)
kit.leit('flute', b, 'G4', 72); stamp(song.bar(b + 2)); stamp(song.bar(b + 3) + 1.0, 90); kit.roll(b + 3, 2, 4, 40, 96)
b += 4
assert b == BARS, (b, BARS)
kit.enrich(counter='oboe', pulse='harpsi', fill='flute', swell='strings', counter2='trumpet', perc='hat', lo=56, hi=74, vel=48, seed=76)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_amt.ogg'); song.render(sf2, out, target_rms=0.22, saturate=False, compress=True, air_cut=0.3)
