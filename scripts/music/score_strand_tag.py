# -*- coding: utf-8 -*-
"""Kampagnen-Score · Ruhiger Strand, TAG (paradiesische Insel mit Bungalows) → public/music/bgm_score_strand_ruhig_tag.ogg        Titel: „Bungalow Morning“

Die Tagfassung desselben Liedes wie die Abend-/Nachtfassung (score_strand_nacht.py „Slow Tide, Warm Porch“): derselbe E-Dur-Strand, aber hell, warm und mit Schwung — Sonne im Zenit, die Veranda ist voll,
jemand schlägt die Hängematte an, Frühstückstassen, Flipflops auf dem Steg. Immer noch entspannt (Insel!), aber deutlich lebendiger als die Nacht: 100 statt 78 BPM, ein swingender Offbeat-Gitarrenschlag,
Bass mit Vorwärtsdrang, Marimba trägt das Lied (Steeldrum-Charakter), die Flöte singt in der Terz darunter statt darüber, Vibraphon und Oohs füllen aus; Hand-Percussion und Shaker halten den Puls.

  • **Gleiche Melodie, andere Haltung**: Ohrwurm A („H–E–Gis–Fis“, hoch gehaltene Spitze) und B (Marimba/Flöte, absteigend-aufsteigend) sind identisch mit der Nachtfassung — so hört man den Tag-Nacht-Wechsel als dasselbe Lied in anderem Licht.
  • **Schrille Höhen vermeiden**: alle Stimmen liegen im mittleren Register (Melodie auf Marimba/Flöte um E5–C♯6, B-Thema eine Oktave tiefer), keine Oktavdopplungen nach oben, sanfter Tiefpass im Render.
  • Leitmotiv „Freunde“ (Do–Re–Mi–Sol–La–Sol) in der Marimba der Intro und in der Flöte des Outros.
Form (40 Takte ≈ 1:36): Intro 4 · A 8 · B 8 · A' 8 · A'' +2 8 · Outro 4
Ausklang auf H (Dominante) → zurück in die E-Dur-Intro.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit

BPM, BARS = 100, 40
song = Song(BPM, BARS)
CH = {'Emaj7': (4, 'M7'), 'C#m7': (1, 'm7'), 'Amaj7': (9, 'M7'), 'B': (11, 'M'), 'F#m7': (6, 'm7'), 'G#m7': (8, 'm7'), 'E': (4, 'M')}
kit = Kit(song, CH, seed=1970, tonic_pc=4)
hv, rng = kit.hv, kit.rng

song.inst('marimba', 'marimba', vol=88, pan=44)          # trägt das Lied (Steeldrum-Charakter)
song.inst('flute', 'flute', vol=72, pan=80)
song.inst('ocarina', 'ocarina', vol=64, pan=60)
song.inst('guitar', 'guitar', vol=82, pan=24)            # Ukulele-/Offbeat-Schlag
song.inst('cleangtr', 'cleangtr', vol=54, pan=98)
song.inst('bass', 'acbass', vol=92, pan=62)
song.inst('vibes', 'vibes', vol=62, pan=88)
song.inst('harp', 'harp', vol=62, pan=36)
song.inst('oohs', 'oohs', vol=50, pan=70)
song.inst('strings', 'slowstr', vol=40, pan=62)
song.inst('kalimba', 'kalimba', vol=54, pan=30)
song.inst('glock', 'glock', vol=42, pan=92)
song.inst('sweep', 'sweep', vol=34, pan=64)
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

def island_groove(bar0, chords, shift=0, vel=70, level=0.8, hands=True):
    """Tag-Groove: Offbeat-Gitarre (Ukulele-Charakter), Bass mit Vorwärtsdrang, Calypso-/Bossa-Drums mit Shaker."""
    kit.strum(bar0, chords, shift=shift, vel=vel, style='offbeat')
    kit.bass(bar0, chords, shift=shift, vel=vel + 22, style='push')
    kit.drums(bar0, len(chords), style='calypso', level=level, fills=True, crash=False)

def shimmer(bar0, nbars, vel=36, shift=0):
    """Sonnenglitzern: leise Einzeltöne in Kalimba und Glockenspiel (mittleres Register)."""
    for k in range(nbars):
        t = song.bar(bar0 + k)
        for _ in range(2):
            song.add(rng.choice(('kalimba', 'kalimba', 'glock')), t + rng.choice((0.5, 1.5, 2.5, 3.5)), 0.5,
                     pn(rng.choice(('E5', 'G#5', 'B5', 'C#6', 'F#5'))) + shift, hv(vel))

def breeze(bar0, nbars, vel=30, shift=0):
    """Meeresbrise: das Wind-Pad atmet über vier Takte (Pitch-Bend) — leiser und kürzer als nachts."""
    for k in range(0, nbars, 4):
        kit.glide('sweep', song.bar(bar0 + k), 7.0, pn('E5') + shift, vel, -3.0, 4.0, steps=24)
        kit.glide('sweep', song.bar(bar0 + k) + 8.0, 6.0, pn('E5') + shift + 4, vel - 4, 4.0, -5.0, steps=24)

b = 0
# ── Intro (4): ein Armvoll Sonne — Meeresbrise, ein Harfenlauf, die Marimba stellt das Leitmotiv „Freunde“ vor, die Gitarre schwingt ein ──────────────────────
breeze(b, 4, vel=32)
for i, n in enumerate(('E5', 'G#5', 'B5', 'D#6', 'E6')): song.add('harp', song.bar(b) + i * 0.25, 1.2, pn(n), hv(56 + 2 * i))
t0 = song.bar(b + 1)
for off, d in LEITMOTIVE['freunde']:
    song.add('marimba', t0, d * .6, pn('E5') + off, hv(86)); t0 += d
island_groove(b + 2, ['C#m7', 'B'], vel=62, level=0.6)
shimmer(b, 4, vel=34)
b += 4

# ── A (8): das Lied in der Marimba (Steeldrum), Flöte in der Terz darunter, Offbeat-Gitarre, Shaker; leichte Brise ───────────────────────────────────────────
kit.mel('marimba', b, A_MEL, vel=86, legato=.75)
kit.mel('flute', b, A_MEL, vel=56, harm=-2, legato=.95)
island_groove(b, A_CH, vel=70, level=0.8)
kit.pad(b, A_CH, vel=30, inst='strings')
shimmer(b, 8)
breeze(b, 8)
b += 8

# ── B (8): Sonne im Zenit — Flöte singt B-Thema (eine Oktave tiefer, mittleres Register), Marimba perlt in Terzen, Clean-Gitarre arpeggiert ──────────────────────
kit.mel('flute', b, B_MEL, vel=76, octave=-1, legato=.98)
kit.mel('marimba', b, B_MEL, vel=70, octave=-1, legato=.7, harm=-2)
kit.mel('oohs', b, B_MEL, vel=36, octave=-1, legato=1.0)
island_groove(b, B_CH, vel=72, level=0.85)
kit.arp(b, B_CH, vel=40, inst='cleangtr', steps=8, step=0.5, pattern=(0, 2, 4, 3, 4, 2, 0, 2), oct_=3)
kit.pad(b, B_CH, vel=34, inst='strings')
shimmer(b, 8, vel=36)
breeze(b, 8, vel=28)
b += 8

# ── A' (8): Marimba + Ocarina + Flöte, Vibraphon füllt, Oohs; geschlossen auf E ──────────────────────────────────────────────────────────────────────────────
kit.mel('marimba', b, A_CLOSE, vel=88, legato=.75)
kit.mel('ocarina', b, A_CLOSE, vel=58, legato=.98)
kit.mel('flute', b, A_CLOSE, vel=54, harm=-2, legato=.95)
kit.mel('vibes', b, A_CLOSE, vel=40, legato=.85)
kit.mel('oohs', b, A_CLOSE, vel=36, legato=1.0)
island_groove(b, A_CH_CLOSE, vel=74, level=0.9)
kit.arp(b, A_CH_CLOSE, vel=44, inst='harp', steps=4, step=1.0, pattern=(2, 4, 5, 3), oct_=4)
kit.pad(b, A_CH_CLOSE, vel=36, inst='strings')
shimmer(b, 8, vel=38)
breeze(b, 8)
b += 8

# ── A'' +2 (8): F♯-Dur — alles zusammen, das Lied in der Marimba, Flöte, Ocarina und Vibraphon; ein Hauch mehr Gas ──────────────────────────────────────────────
S = 2
kit.mel('marimba', b, A_MEL, shift=S, vel=90, legato=.75)
kit.mel('flute', b, A_MEL, shift=S, vel=60, harm=-2, legato=.95)
kit.mel('ocarina', b, A_MEL, shift=S, vel=56, legato=.98)
kit.mel('vibes', b, A_MEL, shift=S, vel=42, legato=.85)
kit.mel('oohs', b, A_MEL, shift=S, vel=40, legato=1.0)
island_groove(b, A_CH, shift=S, vel=76, level=0.95)
kit.arp(b, A_CH, shift=S, vel=44, inst='cleangtr', steps=8, step=0.5, pattern=(0, 2, 4, 3, 4, 2, 0, 2), oct_=3)
kit.pad(b, A_CH, shift=S, vel=40, inst='strings')
shimmer(b, 8, vel=40, shift=S)
breeze(b, 8, shift=S)
b += 8

# ── Outro (4): H (Dominante zur E-Dur-Intro) — das Leitmotiv „Freunde“ in der Flöte, die Brise trägt es fort ─────────────────────────────────────────────────────
kit.strum(b, ['B', 'B', 'B'], vel=62, style='light')
kit.bass(b, ['B', 'B', 'B'], vel=76, style='half')
kit.drums(b, 3, style='soft', level=0.7, fills=False)
t0 = song.bar(b)
for off, d in LEITMOTIVE['freunde']:
    song.add('flute', t0, d * .96, pn('B4') + off, hv(66)); t0 += d
kit.glide('sweep', song.bar(b + 1), 8.0, pn('B4'), 34, 4.0, -8.0, steps=24)
shimmer(b, 4, vel=38)
kit.arp(b, ['B', 'B', 'B'], vel=36, inst='harp', steps=4, step=1.0, pattern=(2, 4, 5, 3), oct_=4)
b += 4
assert b == BARS, (b, BARS)

if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_strand_ruhig_tag.ogg')
    song.render(sf2, out, target_rms=0.2, saturate=False, compress=True, air_cut=0.4)
