# -*- coding: utf-8 -*-
"""Kampagnen-Score · Spectral Tower, Observatorium, Uhrturm (spectral_*, old_observatory, clock_tower, sea_cave) → public/music/bgm_score_spectral.ogg        Titel: „Tower of Pale Light“

Ein Turm aus blassem Licht: Gespenster, die höflich bleiben, Sterne, die zu nah scheinen, eine Uhr, die etwas flüstert. D-Dur mit lydischer Färbung (Gis über E-Dur, #4), 72 BPM, 4/4, ohne Schlagzeug:
Vibraphon und Glockenspiel tropfen wie Licht, ein Kristall-Pad und Glas-Streicher schweben, die Harfe zieht Arpeggien in zwei Oktaven, Chor-Oohs „singen“ lange Töne, die Flöte führt die Melodie weit und
zögerlich; ein Windspiel (Glocken) läutet leise. Ohrwurm A: ein schwebender Dreiklangs-Aufstieg „A–Fis–D“ mit langer Spitze, dann ein Abstieg in Terzen, über Dmaj7 – E – Fism7 – A | Dmaj7 – E – Fism7 – A.
B (Mittelteil) in h-Moll (Hm7 – Gmaj7 – Dmaj7 – A) mit Chor. Leitmotiv „Freunde“ in der Harfe der Intro und der Flöte des Outros.
Form (32 Takte ≈ 1:47): Intro 4 · A 8 · B 8 · A' 8 · Outro 4   — Ausklang auf A (Dominante) → zurück in die D-Dur-Intro.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit

BPM, BARS = 72, 32
song = Song(BPM, BARS)
CH = {'Dmaj7': (2, 'M7'), 'E': (4, 'M'), 'F#m7': (6, 'm7'), 'A': (9, 'M'), 'Bm7': (11, 'm7'), 'Gmaj7': (7, 'M7')}
kit = Kit(song, CH, seed=1313, tonic_pc=2)
hv, rng = kit.hv, kit.rng
song.inst('vibes', 'vibes', vol=76, pan=82); song.inst('glock', 'glock', vol=54, pan=92); song.inst('crystal', 'crystal', vol=52, pan=88)
song.inst('bowed', 'bowed', vol=58, pan=28); song.inst('harp', 'harp', vol=76, pan=34); song.inst('oohs', 'oohs', vol=56, pan=70)
song.inst('flute', 'flute', vol=74, pan=64); song.inst('bell', 'bell', vol=44, pan=76); song.inst('choir', 'choir', vol=52, pan=56)
song.inst('bass', 'contra', vol=58, pan=62); song.inst('strings', 'slowstr', vol=46, pan=60)

A_CH = ['Dmaj7', 'E', 'F#m7', 'A', 'Dmaj7', 'E', 'F#m7', 'A']
A_MEL = [[('A5', 2), ('F#5', 1), ('D6', 1)], [('G#5', 2), ('B5', 2)], [('A5', 1.5), ('C#6', .5), ('E6', 2)], [('E6', 2), ('C#6', 1), ('A5', 1)],
         [('F#5', 1), ('A5', 1), ('D6', 2)], [('B5', 1.5), ('G#5', .5), ('E5', 2)], [('C#6', 2), ('A5', 2)], [('E5', 3), (None, 1)]]
A_CLOSE = A_MEL[:7] + [[('D5', 4)]]; A_CH_CLOSE = A_CH[:7] + ['Dmaj7']
B_CH = ['Bm7', 'Gmaj7', 'Dmaj7', 'A', 'Bm7', 'Gmaj7', 'Dmaj7', 'A']
B_MEL = [[('F#5', 4)], [('G5', 2), ('B5', 2)], [('A5', 4)], [('E5', 2), ('C#6', 2)], [('D6', 4)], [('B5', 2), ('G5', 2)], [('F#5', 2), ('A5', 2)], [('E5', 3), (None, 1)]]

def light(b, n, vel=44, shift=0):
    """Tropfendes Licht: Vibraphon-/Glockenspiel-/Kristall-Einzeltöne, Windspiel."""
    for k in range(n):
        t = song.bar(b + k)
        for _ in range(2): song.add(rng.choice(('vibes', 'glock', 'crystal')), t + rng.choice((0.5, 1.0, 1.5, 2.5, 3.0)), 1.0, pn(rng.choice(('A5', 'D6', 'F#5', 'E6', 'C#6', 'B5'))) + shift, hv(vel))
        if k % 2 == 0: song.add('bell', t, 3.0, pn('A6') + shift - 12, hv(vel - 10))
def bed(b, ch, vel=44, shift=0):
    kit.bass(b, ch, shift=shift, vel=54, style='half'); kit.pad(b, ch, shift=shift, vel=vel - 10, inst='strings')
    for k, c in enumerate(ch):
        T = kit.tones(c, 5, shift)
        for m in (T[0], T[2]): song.add('crystal', song.bar(b + k), 3.9, m, vel - 6); song.add('bowed', song.bar(b + k), 3.9, m - 12, vel - 8)
    kit.arp(b, ch, shift=shift, vel=vel + 4, inst='harp', steps=8, step=0.5, pattern=(0, 2, 4, 5, 4, 2, 4, 2))

b = 0
bed(b, ['Dmaj7', 'Dmaj7', 'E', 'A'], 40); kit.leit('harp', b + 1, 'D5', 64, stretch=1.0, beat_off=0.0); light(b, 4, 40)
b += 4
kit.mel('flute', b, A_MEL, vel=74, legato=1.0); kit.mel('vibes', b, A_MEL, vel=48, legato=.9, harm=-2); bed(b, A_CH); light(b, 8)
b += 8
kit.mel('oohs', b, B_MEL, vel=64, legato=1.0); kit.mel('choir', b, B_MEL, vel=50, legato=1.0, harm=-2); kit.mel('vibes', b, B_MEL, vel=56, octave=0, legato=.95)
bed(b, B_CH, 48); light(b, 8, 46)
b += 8
kit.mel('flute', b, A_CLOSE, vel=76, legato=1.0); kit.mel('oohs', b, A_CLOSE, vel=48, legato=1.0); kit.mel('vibes', b, A_CLOSE, vel=48, octave=0, legato=.9, harm=-2); kit.mel('bowed', b, A_CLOSE, vel=40, octave=-1, legato=1.0)
bed(b, A_CH_CLOSE, 48); light(b, 8, 46)
b += 8
bed(b, ['A', 'A', 'A'], 36); kit.leit('flute', b, 'A4', 60); light(b, 4, 40)
b += 4
assert b == BARS, (b, BARS)
kit.enrich(counter='bowed', pulse='crystal', fill='glock', swell='choir', counter2='oohs', lo=52, hi=70, vel=44, seed=55)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_spectral.ogg'); song.render(sf2, out, target_rms=0.19, saturate=False, compress=True, air_cut=0.4)
