# -*- coding: utf-8 -*-
"""Kampagnen-Score · Umbra House, Wartungstunnel, „Cold Table“ (umbra_*, maintenance_tunnels, hollow_field) → public/music/bgm_score_umbra.ogg          Titel: „Shade House“

Ein Haus voller Schatten, Geheimnisse, Tuscheln hinter Türen, Tunnel unter dem Campus: nicht bedrohlich, aber verschwiegen und ein bisschen verrucht. Slow-Swing-Noir in d-Moll, 80 BPM, 4/4 (Triolen-Swing):
Klarinette führt eine schleichende Linie mit chromatischem Vorhalt, gedämpfte Trompete antwortet, Vibraphon tropft, Klavier-Comping auf den Triolen-Offbeats, Kontrabass geht, Besen-Schlagzeug, ein Chor-Oohs wie ein
Flüstern. Ohrwurm A: „–A–D–F–E–D“ synkopiert (Pause vor dem Auftakt) über Dm – B♭ – Gm – A7 | Dm – B♭ – A7 – Dm. B wechselt auf Gm/Cm-Farben mit Trompete; C: Pizzicato-Schleichen auf einem Orgelpunkt (der Tunnel), dann zurück.
Leitmotiv „Freunde“ in Moll (Dur-Terz und -Sexte gesenkt) in der Klarinette der Intro und im Outro.
Form (32 Takte ≈ 1:36): Intro 4 · A 8 · B 8 · A' 8 · Outro 4   — Ausklang auf A7 (Dominante) → zurück in die d-Moll-Intro.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit, T3

BPM, BARS = 80, 32
song = Song(BPM, BARS)
CH = {'Dm': (2, 'm'), 'Bb': (10, 'M'), 'Gm': (7, 'm'), 'A7': (9, '7'), 'Cm': (0, 'm'), 'F': (5, 'M'), 'Em': (4, 'm')}
kit = Kit(song, CH, seed=1928, tonic_pc=2)
hv, rng = kit.hv, kit.rng
song.inst('clarinet', 'clarinet', vol=84, pan=44); song.inst('muted', 'muted', vol=70, pan=78); song.inst('vibes', 'vibes', vol=66, pan=88)
song.inst('piano', 'piano', vol=70, pan=54); song.inst('bass', 'acbass', vol=90, pan=62); song.inst('oohs', 'oohs', vol=44, pan=70)
song.inst('guitar', 'cleangtr', vol=56, pan=24); song.inst('pizz', 'pizz', vol=70, pan=32); song.inst('strings', 'tremolo', vol=44, pan=60)

A_CH = ['Dm', 'Bb', 'Gm', 'A7', 'Dm', 'Bb', 'A7', 'Dm']
A_MEL = [[(None, .5), ('A4', .5), ('D5', .5), ('F5', .5), ('E5', 1), ('D5', 1)], [(None, .5), ('D5', .5), ('F5', .5), ('Bb5', .5), ('A5', 1), ('F5', 1)],
         [(None, .5), ('G5', .5), ('Bb5', .5), ('D6', .5), ('C#6', 1), ('Bb5', 1)], [('A5', 1), ('G5', .5), ('E5', .5), ('C#5', 2)],
         [(None, .5), ('A4', .5), ('D5', .5), ('F5', .5), ('E5', 1), ('D5', 1)], [(None, .5), ('F5', .5), ('Bb5', .5), ('D6', .5), ('C6', 1), ('A5', 1)],
         [('G5', .5), ('E5', .5), ('C#5', .5), ('E5', .5), ('A5', 2)], [('D5', 2), ('F5', 1), ('A4', 1)]]
B_CH = ['Gm', 'Dm', 'Bb', 'A7', 'Gm', 'Dm', 'A7', 'A7']
B_MEL = [[('G5', 1.5), ('Bb5', .5), ('D6', 2)], [('A5', 1.5), ('F5', .5), ('D5', 2)], [('Bb5', 1), ('D6', 1), ('F6', 2)], [('E6', 2), ('C#6', 2)],
         [('G5', 1.5), ('Bb5', .5), ('D6', 2)], [('F6', 1), ('D6', 1), ('A5', 2)], [('C#6', 1), ('E6', 1), ('A5', 2)], [('A5', 3), (None, 1)]]

def comp(b, chords, vel=50):
    for k, ch in enumerate(chords):
        T = kit.tones(ch, 4); t = song.bar(b + k)
        for pos in (2 * T3, 2.0 + 2 * T3, 3.0 + 2 * T3):
            for m in (T[1], T[2], T[0] + 12): song.add('piano', t + pos, 0.4, m, hv(vel))
def bed(b, ch, vel=50):
    kit.bass(b, ch, vel=84, style='walk'); comp(b, ch, vel); kit.drums(b, len(ch), style='swing', level=0.62, fills=False)
    for k, c in enumerate(ch):
        T = kit.tones(c, 3)
        for m in (T[1], T[2]): song.add('strings', song.bar(b + k), 3.9, m, 28)
def whisper(b, n, vel=34):
    for k in range(n):
        if k % 2 == 1: song.add('vibes', song.bar(b + k) + rng.choice((1.0, 2.0, 3.0)), 1.0, pn(rng.choice(('D6', 'A5', 'F6', 'C#6', 'Bb5'))), hv(vel))

b = 0
bed(b, ['Dm', 'Bb', 'Gm', 'A7'], 40); kit.leit('clarinet', b + 1, 'D5', 70, stretch=1.0, minor=True); whisper(b, 4)
b += 4
kit.mel('clarinet', b, A_MEL, vel=82, legato=.88); kit.mel('vibes', b, A_MEL, vel=44, octave=1, legato=.8); bed(b, A_CH); whisper(b, 8)
b += 8
kit.mel('muted', b, B_MEL, vel=74, legato=.9); kit.mel('clarinet', b, B_MEL, vel=54, harm=-2, legato=.9); kit.mel('oohs', b, B_MEL, vel=40, octave=0, legato=1.0)
bed(b, B_CH, 52); whisper(b, 8)
b += 8
kit.mel('clarinet', b, A_MEL[:7] + [[('D5', 2), ('F5', 1), ('A4', 1)]], vel=84, legato=.88); kit.mel('muted', b, A_MEL, vel=52, harm=-2, legato=.88); kit.mel('vibes', b, A_MEL, vel=50, octave=0, legato=.8)
bed(b, A_CH, 54); whisper(b, 8, 38)
for k in range(8): kit.arp(b + k, [A_CH[k]], vel=28, inst='pizz', steps=4, step=1.0, pattern=(1, 2, 3, 2), oct_=4)
b += 8
bed(b, ['A7', 'A7', 'A7'], 38); kit.leit('clarinet', b, 'A4', 62, minor=True); whisper(b, 4)
b += 4
assert b == BARS, (b, BARS)
kit.enrich(counter='muted', pulse='vibes', fill='clarinet', swell='oohs', perc='hat', lo=56, hi=72, vel=44, seed=45)
if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_umbra.ogg'); song.render(sf2, out, target_rms=0.2, saturate=False, compress=True, air_cut=0.3)
