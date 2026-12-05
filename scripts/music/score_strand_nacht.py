# -*- coding: utf-8 -*-
"""Kampagnen-Score · Ruhiger Strand (paradiesische Insel mit Bungalows) → public/music/bgm_score_strand_ruhig_nacht.ogg           Titel: „Slow Tide, Warm Porch“ (Abend und Nacht)

Die Abend-/Nachtfassung des ruhigen Inselstrands (Tagfassung: score_strand_tag.py, gleiches Lied, mehr Energie): ein menschenleerer Strand im letzten Licht, Palmenschatten, Bungalows mit Veranda, Hängematte, kleine Wellen, ein Kolibri
irgendwo. Ein langsamer Lounge-Bossa in E-Dur (mit großen Septimen), 78 BPM, 4/4: Ocarina und Flöte singen ein sehr schlichtes Lied, Nylon-Gitarre und Harfe wiegen es in weichen Arpeggien,
Marimba und Vibraphon tropfen wie Wassertropfen auf Holz, Streicher und Oohs breiten Wärme aus, Windspiel (Glocken) und Kalimba klimpern leise, Wellen kommen und gehen (Wind-Pad per Pitch-Bend).
Das Schlagzeug ist nur ein Hauch (Besen-Sidestick, Shaker).

  • **Ohrwurm** (A): ein Dreiklangs-Aufstieg „H–E–Gis–Fis“ mit lang gehaltener Spitze, danach ein sanfter Abstieg; über Emaj7 – Cism7 – Amaj7 – H | Emaj7 – Cism7 – Amaj7 – H; singbar, atmend, schwer zu vergessen.
  • **B** (Abendlicht): ein zweites, absteigend-aufsteigendes Thema in Marimba und Flöte über Amaj7 – Emaj7 – Fism7 – H | Amaj7 – Gism7 – Cism7 – H, die Sonne wird tiefer.
  • **A'** (Schluss): Ocarina, Flöte und Oohs im Terzabstand, Streicher breiter, geschlossen auf E; zuletzt verklingt es im Windspiel.
  • Leitmotiv „Freunde“ (Do–Re–Mi–Sol–La–Sol) in der Ocarina der Intro und der Flöte des Outros.
Form (32 Takte ≈ 1:38): Intro 4 · A 8 · B 8 · A' 8 · Outro 4
Ausklang auf H (Dominante) → zurück in die E-Dur-Intro.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit

BPM, BARS = 78, 32
song = Song(BPM, BARS)
CH = {'Emaj7': (4, 'M7'), 'C#m7': (1, 'm7'), 'Amaj7': (9, 'M7'), 'B': (11, 'M'), 'F#m7': (6, 'm7'), 'G#m7': (8, 'm7'), 'E': (4, 'M')}
kit = Kit(song, CH, seed=1969, tonic_pc=4)
hv, rng = kit.hv, kit.rng

song.inst('ocarina', 'ocarina', vol=80, pan=60)
song.inst('flute', 'flute', vol=78, pan=82)
song.inst('guitar', 'guitar', vol=78, pan=24)
song.inst('harp', 'harp', vol=70, pan=36)
song.inst('marimba', 'marimba', vol=72, pan=44)
song.inst('vibes', 'vibes', vol=62, pan=88)
song.inst('strings', 'slowstr', vol=50, pan=62)
song.inst('oohs', 'oohs', vol=48, pan=70)
song.inst('bass', 'acbass', vol=80, pan=62)
song.inst('glock', 'glock', vol=44, pan=92)
song.inst('bell', 'bell', vol=36, pan=76)
song.inst('kalimba', 'kalimba', vol=52, pan=30)
song.inst('sweep', 'sweep', vol=40, pan=64)
kit.bend_setup('sweep')

A_CH = ['Emaj7', 'C#m7', 'Amaj7', 'B', 'Emaj7', 'C#m7', 'Amaj7', 'B']
A_MEL = [
    [('B4', 1), ('E5', 1), ('G#5', 1.5), ('F#5', .5)],
    [('E5', 1), ('G#5', 1), ('B5', 2)],
    [('C#6', 1.5), ('B5', .5), ('G#5', 1), ('E5', 1)],
    [('F#5', 2), ('D#5', 1), ('B4', 1)],
    [('B4', 1), ('E5', 1), ('G#5', 1), ('B5', 1)],
    [('C#6', 1.5), ('B5', .5), ('G#5', 2)],
    [('A5', 1), ('G#5', 1), ('E5', 1), ('C#5', 1)],
    [('D#5', 2), ('F#5', 2)],
]
A_CLOSE = A_MEL[:7] + [[('E5', 4)]]
A_CH_CLOSE = A_CH[:7] + ['E']
B_CH = ['Amaj7', 'Emaj7', 'F#m7', 'B', 'Amaj7', 'G#m7', 'C#m7', 'B']
B_MEL = [
    [('E6', 2), ('C#6', 2)], [('B5', 2), ('G#5', 2)], [('A5', 1.5), ('C#6', .5), ('F#6', 2)], [('D#6', 2), ('B5', 2)],
    [('C#6', 1), ('E6', 1), ('A6', 2)], [('G#5', 1.5), ('B5', .5), ('D#6', 2)], [('E6', 1.5), ('D#6', .5), ('B5', 2)], [('B5', 3), (None, 1)],
]

def waves(bar0, nbars, vel=36, shift=0):
    """Wellen: das Wind-Pad schwillt an und ab (Pitch-Bend), je vier Takte ein Atemzug."""
    for k in range(0, nbars, 4):
        kit.glide('sweep', song.bar(bar0 + k), 6.0, pn('E5') + shift, vel, -3.0, 5.0, steps=24)
        kit.glide('sweep', song.bar(bar0 + k) + 6.0, 6.0, pn('E5') + shift + 5, vel - 6, 5.0, -6.0, steps=24)

def chimes(bar0, nbars, vel=36, shift=0):
    """Windspiel: einzelne hohe Glockentöne (E-Dur-Pentatonik), selten und leise."""
    for k in range(nbars):
        if k % 2 == 0 or rng.random() < 0.3:
            t = song.bar(bar0 + k) + rng.choice((0.5, 1.5, 2.5, 3.5))
            song.add(rng.choice(('bell', 'glock')), t, 1.2, pn(rng.choice(('E6', 'G#6', 'B6', 'C#6', 'F#6'))) + shift, hv(vel))

def drops(bar0, nbars, vel=50, shift=0):
    """Wassertropfen: Kalimba-/Marimba-Einzeltöne, gelegentlich."""
    for k in range(nbars):
        if k % 2 == 1:
            t = song.bar(bar0 + k) + rng.choice((1.0, 2.0, 3.0))
            song.add('kalimba', t, 0.6, pn(rng.choice(('E5', 'G#5', 'B5', 'C#6'))) + shift, hv(vel))

def sway(bar0, chords, shift=0, vel=50):
    """Weiche Begleitung: Gitarren-Arpeggio (Achtel), Bass-Bossa, sehr leiser Besen-Rhythmus."""
    kit.arp(bar0, chords, shift=shift, vel=vel, inst='guitar', steps=8, step=0.5, pattern=(0, 2, 4, 3, 4, 2, 0, 2), oct_=3)
    kit.bass(bar0, chords, shift=shift, vel=vel + 24, style='bossa')
    kit.drums(bar0, len(chords), style='bossa', level=0.42, fills=False, crash=False)

b = 0
# ── Intro (4): Wellen und Windspiel, ein Harfenlauf, die Ocarina stellt das Leitmotiv „Freunde“ ganz ruhig vor ─────────────────────────────────────
waves(b, 4, vel=44)
chimes(b, 4, vel=38)
for i, n in enumerate(('E5', 'G#5', 'B5', 'D#6', 'E6')): song.add('harp', song.bar(b) + i * 0.25, 1.4, pn(n), hv(50 + 2 * i))
kit.pad(b, ['Emaj7', 'Emaj7', 'C#m7', 'B'], vel=30, inst='strings')
t0 = song.bar(b + 1)
for off, d in LEITMOTIVE['freunde']:
    song.add('ocarina', t0, d * .96, pn('E5') + off, hv(70)); t0 += d
kit.bass(b + 2, ['C#m7', 'B'], vel=62, style='half')
kit.arp(b + 2, ['C#m7', 'B'], vel=40, inst='guitar', steps=8, step=0.5, pattern=(0, 2, 4, 3, 4, 2, 0, 2), oct_=3)
b += 4

# ── A (8): das schlichte Lied — Ocarina trägt, Flöte hauchzart darüber, Gitarre und Harfe wiegen; Windspiel, Wassertropfen ───────────────────────────
kit.mel('ocarina', b, A_MEL, vel=80, legato=.98)
kit.mel('flute', b, A_MEL, vel=38, octave=0, legato=.98, harm=-2)
sway(b, A_CH, vel=48)
kit.arp(b, A_CH, vel=40, inst='harp', steps=4, step=1.0, pattern=(2, 4, 5, 3), oct_=4)
kit.pad(b, A_CH, vel=34, inst='strings')
waves(b, 8, vel=34)
chimes(b, 8, vel=34)
drops(b, 8)
b += 8

# ── B (8): Abendlicht — Marimba und Flöte, Vibraphon in Terzen, Oohs; die Sonne wird tiefer ─────────────────────────────────────────────────────
kit.mel('marimba', b, B_MEL, vel=74, octave=-1, legato=.8)
kit.mel('flute', b, B_MEL, vel=58, octave=-1, legato=.98, harm=-2)
kit.mel('vibes', b, B_MEL, vel=44, octave=0, legato=.85)
kit.mel('oohs', b, B_MEL, vel=38, octave=-1, legato=1.0)
sway(b, B_CH, vel=50)
kit.pad(b, B_CH, vel=40, inst='strings')
waves(b, 8, vel=38)
chimes(b, 8, vel=36)
drops(b, 8, vel=46)
b += 8

# ── A' (8): Ocarina, Flöte und Oohs im Terzabstand, Streicher breiter, geschlossen auf E ───────────────────────────────────────────────────────────
kit.mel('ocarina', b, A_CLOSE, vel=82, legato=.98)
kit.mel('flute', b, A_CLOSE, vel=62, harm=-2, legato=.98)
kit.mel('oohs', b, A_CLOSE, vel=44, octave=0, legato=1.0)
kit.mel('vibes', b, A_CLOSE, vel=36, octave=0, legato=.85)
sway(b, A_CH_CLOSE, vel=52)
kit.arp(b, A_CH_CLOSE, vel=44, inst='harp', steps=4, step=1.0, pattern=(2, 4, 5, 3), oct_=4)
kit.pad(b, A_CH_CLOSE, vel=44, inst='strings')
waves(b, 8, vel=40)
chimes(b, 8, vel=38)
drops(b, 8, vel=48)
b += 8

# ── Outro (4): H (Dominante zur E-Dur-Intro) — das Leitmotiv „Freunde“ in der Flöte, Wellen verebben, Windspiel ────────────────────────────────────
kit.pad(b, ['B', 'B', 'B'], vel=34, inst='strings')
kit.bass(b, ['B', 'B', 'B'], vel=60, style='half')
kit.arp(b, ['B', 'B', 'B'], vel=40, inst='guitar', steps=8, step=0.5, pattern=(0, 2, 4, 3, 4, 2, 0, 2), oct_=3)
t0 = song.bar(b)
for off, d in LEITMOTIVE['freunde']:
    song.add('flute', t0, d * .96, pn('B4') + off, hv(62)); t0 += d
kit.glide('sweep', song.bar(b + 1), 8.0, pn('B4'), 40, 4.0, -8.0, steps=24)
chimes(b, 4, vel=38)
for i, n in enumerate(('B5', 'G#5', 'E5', 'D#5')): song.add('glock', song.bar(b + 3) + 0.5 + i * 0.5, 1.0, pn(n), hv(44))
b += 4
assert b == BARS, (b, BARS)

if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_strand_ruhig_nacht.ogg')
    song.render(sf2, out, target_rms=0.2, saturate=False, compress=True, air_cut=0.45)
