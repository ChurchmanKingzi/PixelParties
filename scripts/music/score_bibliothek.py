# -*- coding: utf-8 -*-
"""Kampagnen-Score · Bibliothek (Library, Card Archive, Old Print Works) → public/music/bgm_score_bibliothek.ogg                Titel: „Quiet Pages“

Eine Bibliothek: Stille, die nach Papier riecht, Lampenlicht, Regale bis zur Decke, irgendwo raschelt eine Seite. G-Dur, 72 BPM, 4/4, sehr leise und weit: Klavier und Harfe tragen eine schlichte, stufenweise Melodie, die Flöte
singt darüber, Streicher breiten Wärme aus, Klarinette und Pizzicato „blättern“, Glockenspiel wie Staubkörner im Licht. Kein Schlagzeug, nur ein Hauch Besen. Ohrwurm A: „D–G–A–H–A–G“ — der Dur-Dreiklangs-Anlauf, dann ein
Neuansatz um eine Stufe tiefer, über G – Em – C – D | G – Em – Am – D; B wechselt nach e-Moll (Em – C – G – D) mit der Klarinette; C ist ein langer, ruhiger Mittelteil mit Streichern und Harfe. Leitmotiv „Freunde“ leise im Klavier der Intro und im Outro (Flöte).
Form (40 Takte ≈ 2:13): Intro 4 · A 8 · B 8 · A' 8 · C 8 · Outro 4   — Ausklang auf D (Dominante) → zurück in die G-Dur-Intro.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit

BPM, BARS = 72, 40
song = Song(BPM, BARS)
CH = {'G': (7, 'M'), 'Em': (4, 'm'), 'C': (0, 'M'), 'D': (2, 'M'), 'Am': (9, 'm'), 'Bm': (11, 'm')}
kit = Kit(song, CH, seed=1455, tonic_pc=7)
hv, rng = kit.hv, kit.rng
song.inst('piano', 'piano', vol=82, pan=50); song.inst('harp', 'harp', vol=70, pan=34); song.inst('flute', 'flute', vol=72, pan=82)
song.inst('clarinet', 'clarinet', vol=66, pan=44); song.inst('strings', 'slowstr', vol=50, pan=62); song.inst('pizz', 'pizz', vol=56, pan=28)
song.inst('glock', 'glock', vol=48, pan=92); song.inst('bass', 'contra', vol=62, pan=62); song.inst('oohs', 'oohs', vol=42, pan=70)
song.inst('violin', 'violin', vol=64, pan=76)

A_CH = ['G', 'Em', 'C', 'D', 'G', 'Em', 'Am', 'D']
A_MEL = [[('D5', 1), ('G5', 1), ('A5', 1), ('B5', 1)], [('A5', 1.5), ('G5', .5), ('E5', 2)], [('G5', 1), ('C6', 1), ('D6', 1), ('E6', 1)], [('D6', 2), ('B5', 1), ('A5', 1)],
         [('D5', 1), ('G5', 1), ('A5', 1), ('B5', 1)], [('G5', 1.5), ('E5', .5), ('G5', 2)], [('A5', 1), ('C6', 1), ('B5', 1), ('A5', 1)], [('F#5', 2), ('A5', 2)]]
A_CLOSE = A_MEL[:7] + [[('G5', 4)]]; A_CH_CLOSE = A_CH[:7] + ['G']
B_CH = ['Em', 'C', 'G', 'D', 'Em', 'C', 'G', 'D']
B_MEL = [[('G5', 2), ('B5', 2)], [('E6', 2), ('C6', 2)], [('B5', 1), ('D6', 1), ('G6', 2)], [('F#6', 2), ('D6', 2)], [('E6', 1.5), ('D6', .5), ('B5', 2)], [('C6', 1), ('E6', 1), ('G6', 2)],
         [('D6', 2), ('B5', 1), ('G5', 1)], [('A5', 3), (None, 1)]]
C_CH = ['C', 'G', 'Am', 'Em', 'F' if False else 'C', 'D', 'G', 'D']
C_MEL = [[('E6', 4)], [('D6', 2), ('B5', 2)], [('C6', 2), ('E6', 2)], [('G5', 3), (None, 1)], [('E6', 2), ('G6', 2)], [('F#6', 2), ('A5', 2)], [('B5', 3), ('G5', 1)], [('A5', 3), (None, 1)]]

def pages(b, n, vel=44):
    """Seiten rascheln: leises Pizzicato/Glockenspiel-Tupfer (G-Dur-Pentatonik) in unregelmäßigen Abständen."""
    for k in range(n):
        if k % 3 == 1:
            t = song.bar(b + k) + rng.choice((1.0, 2.0, 3.0)); song.add('pizz', t, 0.2, pn(rng.choice(('D6', 'G6', 'B6', 'A6'))), hv(vel))
        if k % 2 == 0: song.add('glock', song.bar(b + k) + rng.choice((0.5, 1.5, 2.5, 3.5)), 0.5, pn(rng.choice(('D7', 'G6', 'B6', 'E7'))), hv(vel - 4))
def bed(b, ch, vel=52, shift=0):
    kit.bass(b, ch, shift=shift, vel=58, style='half'); kit.piano(b, ch, shift=shift, vel=vel, style='ballad'); kit.pad(b, ch, shift=shift, vel=32, inst='strings')

b = 0
bed(b, ['G', 'G', 'C', 'D'], vel=44); kit.leit('piano', b + 1, 'G5', 62, stretch=1.0); pages(b, 4)
b += 4
kit.mel('piano', b, A_MEL, vel=82, legato=.97); kit.mel('flute', b, A_MEL, vel=44, octave=0, legato=1.0, harm=-2); bed(b, A_CH); pages(b, 8)
kit.arp(b, A_CH, vel=34, inst='harp', steps=4, step=1.0, pattern=(2, 4, 5, 3), oct_=4); kit.drums(b, 8, style='soft', level=0.4)
b += 8
kit.mel('clarinet', b, B_MEL, vel=76, legato=1.0); kit.mel('flute', b, B_MEL, vel=48, octave=0, legato=1.0, harm=-2); kit.mel('violin', b, B_MEL, vel=42, octave=-1, legato=1.0)
bed(b, B_CH, vel=54); pages(b, 8, 46); kit.arp(b, B_CH, vel=38, inst='harp', steps=4, step=1.0, pattern=(2, 4, 5, 3), oct_=4); kit.drums(b, 8, style='soft', level=0.4)
b += 8
kit.mel('flute', b, A_CLOSE, vel=76, legato=.97); kit.mel('piano', b, A_CLOSE, vel=66, octave=-1, legato=.97); kit.mel('oohs', b, A_CLOSE, vel=40, legato=1.0); kit.mel('violin', b, A_CLOSE, vel=50, harm=-2, legato=1.0)
bed(b, A_CH_CLOSE, vel=54); pages(b, 8, 46); kit.arp(b, A_CH_CLOSE, vel=40, inst='harp', steps=4, step=1.0, pattern=(2, 4, 5, 3), oct_=4); kit.drums(b, 8, style='soft', level=0.4)
b += 8
kit.mel('violin', b, C_MEL, vel=72, legato=1.0); kit.mel('flute', b, C_MEL, vel=48, octave=0, legato=1.0, harm=-2)
kit.bass(b, C_CH, vel=54, style='half'); kit.pad(b, C_CH, vel=44, inst='strings'); kit.arp(b, C_CH, vel=44, inst='harp', steps=8, step=0.5, pattern=(0, 2, 4, 3, 4, 2, 0, 2), oct_=4); pages(b, 8, 46)
b += 8
bed(b, ['D', 'D', 'D'], vel=40); kit.leit('flute', b, 'D5', 56, stretch=1.0); pages(b, 4, 40)
b += 4
assert b == BARS, (b, BARS)
kit.enrich(counter='clarinet', pulse='pizz', fill='flute', swell='strings', counter2='violin', lo=55, hi=72, vel=44, seed=26)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_bibliothek.ogg'); song.render(sf2, out, target_rms=0.19, saturate=False, compress=True, air_cut=0.35)
