# -*- coding: utf-8 -*-
"""Kampagnen-Score · Kleine Stadt (Port Mulligan, lebt vom Academy-Campus) → public/music/bgm_score_stadt.ogg            Titel: „Crooked Roofs, Happy Streets“

Port Mulligan: pastellfarbene, schiefe Dächer, ein Hafen „wie ein fallengelassener Teller“, Karren zum Campus, Stände, ein Blasorchester aus vier Leuten mit drei Melodien — eine kleine Stadt, die komplett vom
Academy-Campus lebt: Jeder Laden, jede Hafenbude, jede Tasse Kaffee hängt an den Studierenden, und alle sind darüber ehrlich froh. Fröhliche Marschpolka in F-Dur, 126 BPM, 4/4: Klarinette, Akkordeon und
Pfeife tragen die Melodie, Tuba und Gitarre im Oompah, Tamburin und Besen, Glockenspiel wie die Ladenglocke, ab und zu eine Nebelhorn-Posaune und ein Möwen-Pfiff vom Hafen.

  • **Ohrwurm** (A): zwei „Dum-da-DAA“-Schritte pro Takt, aufsteigend F – C – B♭ – C | F – Dm – B♭ – C, kurze Töne, ein Sprung, ein Lächeln; der Rhythmus eines Menschen, der Brötchen holt und alle grüßt.
  • **B** (Marktgeschwätz): schnelle Achtel-Wiederholer („Wie-gehts-wie-gehts-wie-GEHTS“) von Klarinette und Akkordeon über B♭ – F – Gm – C; die Ladenkasse klingelt, die Marimba klappert.
  • **C** (Hafenabend): ruhiger, lange Töne über Dm – B♭ – F – C: die Akkordeon-Melodie, die Laternen gehen an; das Orchester spielt eine Strophe leise.
  • Schluss-Refrain einen Ganzton höher (G-Dur), alles gemeinsam, Gang-Rufe „Hey!“; Leitmotiv „Freunde“ in der Intro (Klarinette) und im Outro (Pfeife).
Form (56 Takte ≈ 1:47): Intro 4 · A 8 · B 8 · A' 8 · C 8 · B' 8 · A'' +2 8 · Outro 4
Ausklang auf C (Dominante) → zurück in die F-Dur-Intro.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit

BPM, BARS = 126, 56
song = Song(BPM, BARS)
CH = {'F': (5, 'M'), 'C': (0, 'M'), 'Bb': (10, 'M'), 'Dm': (2, 'm'), 'Gm': (7, 'm'), 'Am': (9, 'm')}
kit = Kit(song, CH, seed=1066, tonic_pc=5)
hv, rng = kit.hv, kit.rng

song.inst('clarinet', 'clarinet', vol=88, pan=44)
song.inst('accordion', 'accordion', vol=80, pan=78)
song.inst('whistle', 'whistle', vol=70, pan=62)
song.inst('trumpet', 'trumpet', vol=62, pan=56)
song.inst('tuba', 'tuba', vol=90, pan=60)
song.inst('guitar', 'guitar', vol=78, pan=24)
song.inst('pizz', 'pizz', vol=64, pan=32)
song.inst('marimba', 'marimba', vol=72, pan=40)
song.inst('glock', 'glock', vol=46, pan=90)
song.inst('bell', 'bell', vol=50, pan=72)
song.inst('trombone', 'trombone', vol=64, pan=36)
song.inst('oohs', 'oohs', vol=52, pan=70)
kit.bend_setup('whistle', 'trombone')

A_CH = ['F', 'C', 'Bb', 'C', 'F', 'Dm', 'Bb', 'C']
A_CH_CLOSE = A_CH[:7] + ['F']
A_MEL = [
    [('C5', .5), ('F5', .5), ('A5', 1), ('G5', .5), ('F5', .5), ('A5', 1)],
    [('G5', .5), ('C6', .5), ('E6', 1), ('D6', .5), ('C6', .5), ('G5', 1)],
    [('F5', .5), ('Bb5', .5), ('D6', 1), ('C6', .5), ('Bb5', .5), ('D6', 1)],
    [('C6', .5), ('B5', .5), ('C6', .5), ('E6', .5), ('D6', 1), ('C6', 1)],
    [('C5', .5), ('F5', .5), ('A5', 1), ('C6', 2)],
    [('A5', 1), ('F5', 1), ('D5', 2)],
    [('D5', .5), ('F5', .5), ('Bb5', 1), ('A5', .5), ('G5', .5), ('F5', 1)],
    [('E5', 1), ('G5', 1), ('C6', 2)],
]
A_CLOSE = A_MEL[:7] + [[('F5', 1), ('A5', 1), ('F5', 2)]]
B_CH = ['Bb', 'F', 'Gm', 'C', 'Bb', 'F', 'C', 'C']
B_MEL = [
    [('D6', .5), ('D6', .5), ('Bb5', .5), ('D6', .5), ('C6', 2)],
    [('A5', .5), ('A5', .5), ('F5', .5), ('A5', .5), ('C6', 2)],
    [('G5', .5), ('Bb5', .5), ('D6', .5), ('Bb5', .5), ('G5', 2)],
    [('E5', .5), ('G5', .5), ('C6', .5), ('G5', .5), ('E6', 2)],
    [('D6', .5), ('D6', .5), ('Bb5', .5), ('D6', .5), ('F5', 2)],
    [('C6', .5), ('A5', .5), ('F5', .5), ('A5', .5), ('C6', 2)],
    [('G5', 1), ('C6', 1), ('E6', 1), ('D6', 1)],
    [('C6', 2), (None, 2)],
]
C_CH = ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'C', 'C']
C_MEL = [
    [('A5', 2), ('D6', 2)], [('D6', 2), ('Bb5', 2)], [('C6', 2), ('A5', 2)], [('G5', 3), (None, 1)],
    [('A5', 2), ('F6', 2)], [('D6', 2), ('F5', 2)], [('E6', 2), ('D6', 2)], [('C6', 3), (None, 1)],
]

def oompah(bar0, chords, shift=0, vel=84, light=False):
    """Tuba auf 1 und 3 (Grundton, Quinte), Gitarre in Akkorden auf 2 und 4 und den Auftakt-Achteln; light: nur Tuba und Gitarre auf 2/4."""
    for k, ch in enumerate(chords):
        r = kit.root(ch, shift)
        T = kit.tones(ch, 3, shift)
        t = song.bar(bar0 + k)
        song.add('tuba', t, 0.9, r, hv(vel + 6)); song.add('tuba', t + 2, 0.9, r + 7 if k % 2 == 0 else r, hv(vel - 6))
        for beat in (1, 3):
            for m in (T[1] + 12, T[2] + 12, T[0] + 24): song.add('guitar', t + beat, 0.35, m, hv(vel - 18))
        if not light:
            for beat in (1.5, 3.5):
                for m in (T[1] + 12, T[2] + 12): song.add('guitar', t + beat, 0.25, m, hv(vel - 32))

def town_drums(bar0, nbars, level=1.0, crash=False):
    """Marschpolka: Kick auf 1 und 3, Besen-Snare auf 2 und 4, Tamburin-Achtel (offene Hi-Hat), kleine Tom-Fills im 4. Takt."""
    for k in range(nbars):
        t = song.bar(bar0 + k)
        L = level
        song.dr(t, KICK, int(92 * L), 0.15); song.dr(t + 2, KICK, int(86 * L), 0.15)
        for beat in (1, 3): song.dr(t + beat, SNARE, int(78 * L), 0.1)
        for i in range(8): song.dr(t + i * 0.5, HAT if i % 2 == 0 else OHAT, int((60 if i % 2 == 0 else 70) * L), 0.06)
        if k == 0 and crash: song.dr(t, CRASH, int(86 * L), 1.4)
        if k % 4 == 3:
            for j in range(4): song.dr(t + 2.5 + j * 0.375, (TOM_H, TOM_M, TOM_M, TOM_L)[j], int((70 + 6 * j) * L), 0.12)

def shopbell(bar0, nbars, every=2, vel=44, shift=0):
    """Ladenglocke und Ladenkasse: zwei Glockenspielnoten (Quinte aufwärts), alle paar Takte."""
    for k in range(0, nbars, every):
        t = song.bar(bar0 + k) + rng.choice((0.0, 1.0, 2.0))
        song.add('glock', t, 0.3, pn('F5') + shift, hv(vel)); song.add('glock', t + 0.25, 0.6, pn('C6') + shift, hv(vel + 2))

def harbor(beat, shift=0):
    """Hafenfarbe: ein ferner Nebelhorn-Ton (Posaune, tiefe Quinte, gleitet an) und ein Möwen-Pfiff."""
    kit.glide('trombone', beat, 3.0, pn('F2') + 12 + shift, 66, -2.0, 0.0, steps=10)
    kit.glide('whistle', beat + 4.0, 1.2, pn('A5') + shift, 56, 3.0, -4.0, steps=10)

def a_section(bar0, shift=0, vel=92, closed=False, full=False):
    mel = A_CLOSE if closed else A_MEL
    ch = A_CH_CLOSE if closed else A_CH
    kit.mel('clarinet', bar0, mel, shift=shift, vel=vel, legato=.78)
    kit.mel('accordion', bar0, mel, shift=shift, vel=vel - 22, octave=-1, legato=.85)
    oompah(bar0, ch, shift=shift)
    town_drums(bar0, 8, level=1.0 if not full else 1.1)
    shopbell(bar0, 8, shift=shift)
    if full:
        kit.mel('whistle', bar0, mel, shift=shift, vel=vel - 38, octave=0, legato=.7)
        kit.mel('trumpet', bar0, mel, shift=shift, vel=vel - 34, legato=.8)
        kit.mel('marimba', bar0, mel, shift=shift, vel=vel - 32, octave=0, legato=.4)
        kit.arp(bar0, ch, shift=shift, vel=38, inst='pizz', steps=4, step=1.0, pattern=(1, 2, 3, 2), oct_=4)

b = 0
# ── Intro (4): Ladenglocke, das Leitmotiv „Freunde“ in der Klarinette als Gruß, Tuba und Gitarre stampfen in den Marsch; ein Nebelhorn vom Hafen ───────────────────
t0 = song.bar(b)
for off, d in LEITMOTIVE['freunde']:
    song.add('clarinet', t0, d * .6, pn('F5') + off, hv(88)); t0 += d
shopbell(b, 2, every=2, vel=44)
harbor(song.bar(b + 1))
oompah(b + 2, ['F', 'C'], vel=76, light=True)
town_drums(b + 2, 2, level=0.85)
for j in range(4): song.dr(song.bar(b + 3) + 2.5 + j * 0.375, (TOM_H, TOM_M, TOM_M, TOM_L)[j], 76 + 6 * j, 0.12)
b += 4

# ── A (8): der Ohrwurm — Klarinette, Akkordeon eine Oktave tiefer, Oompah, Besen, Ladenglocke ─────────────────────────────────────────────────────────────────────────
a_section(b)
b += 8

# ── B (8): Marktgeschwätz — schnelle Achtel-Wiederholer in Klarinette und Akkordeon, Marimba klappert, die Kasse klingelt ─────────────────────────────────────────────────
kit.mel('clarinet', b, B_MEL, vel=90, legato=.6)
kit.mel('accordion', b, B_MEL, vel=74, octave=-1, legato=.7)
kit.mel('marimba', b, B_MEL, vel=66, octave=0, legato=.4)
oompah(b, B_CH, vel=86)
town_drums(b, 8, level=1.0)
shopbell(b, 8, every=1, vel=46)
kit.arp(b, B_CH, vel=40, inst='pizz', steps=4, step=1.0, pattern=(1, 2, 3, 2), oct_=4)
b += 8

# ── A' (8): voll — Pfeife, Trompete, Marimba dazu, Pizzicato; geschlossen auf F ──────────────────────────────────────────────────────────────────────────────────────────
a_section(b, vel=96, closed=True, full=True)
b += 8

# ── C (8): Hafenabend — lange Akkordeon-Töne, Klarinette in Terzen, die Laternen gehen an; Gitarre und Tuba leise ───────────────────────────────────────────────────────────
kit.mel('accordion', b, C_MEL, vel=80, legato=1.0)
kit.mel('clarinet', b, C_MEL, vel=62, harm=-2, legato=1.0)
kit.mel('oohs', b, C_MEL, vel=42, legato=1.0)
oompah(b, C_CH, vel=64, light=True)
kit.arp(b, C_CH, vel=40, inst='guitar', steps=8, step=0.5, pattern=(0, 2, 4, 3, 4, 2, 0, 2), oct_=3)
town_drums(b, 8, level=0.55)
kit.sparkle(b, 8, vel=34, notes=('F5', 'A5', 'C6', 'G5', 'D6'), per_bar=1)
harbor(song.bar(b + 3))
kit.roll(b + 7, 2, 4, 40, 96)
b += 8

# ── B' (8): das Marktgeschwätz noch einmal, jetzt mit Trompete und Pfeife obendrauf ─────────────────────────────────────────────────────────────────────────────────────────────
kit.mel('clarinet', b, B_MEL, vel=92, legato=.6)
kit.mel('accordion', b, B_MEL, vel=76, octave=-1, legato=.7)
kit.mel('trumpet', b, B_MEL, vel=62, legato=.6)
kit.mel('whistle', b, B_MEL, vel=44, octave=0, legato=.6)
kit.mel('marimba', b, B_MEL, vel=68, octave=0, legato=.4)
oompah(b, B_CH, vel=90)
town_drums(b, 8, level=1.1)
shopbell(b, 8, every=1, vel=46)
b += 8

# ── A'' +2 (8): G-Dur — Schluss-Refrain, alle gemeinsam, Gang-Rufe „Hey!“ auf der 1 in Takt 4 und 8 ──────────────────────────────────────────────────────────────────────────────
S = 2
a_section(b, shift=S, vel=100, closed=True, full=True)
kit.mel('oohs', b, A_CLOSE, shift=S, vel=44, octave=0, legato=.95)
for k in (3, 7):
    t = song.bar(b + k)
    for m in kit.tones(A_CH_CLOSE[k], 4, S): song.add('oohs', t, 0.35, m, hv(96))
    song.dr(t, CLAP, 108, 0.12)
b += 8

# ── Outro (4): C (Dominante zur F-Dur-Intro) — das Leitmotiv „Freunde“ in der Pfeife, Ladenglocke, Nebelhorn; der Marsch läuft sich aus ───────────────────────────────────────────────────
oompah(b, ['C', 'C', 'C'], vel=72, light=True)
town_drums(b, 3, level=0.75)
t0 = song.bar(b)
for off, d in LEITMOTIVE['freunde']:
    song.add('whistle', t0, d * .92, pn('C5') + off, hv(80)); t0 += d
shopbell(b + 2, 2, every=2, vel=44)
harbor(song.bar(b + 2) + 1.0)
song.dr(song.bar(b + 3) + 2.0, CLAP, 96, 0.12); song.dr(song.bar(b + 3) + 3.0, CLAP, 100, 0.12)
b += 4
assert b == BARS, (b, BARS)

if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_stadt.ogg')
    song.render(sf2, out, target_rms=0.22, saturate=False, compress=True, air_cut=0.45)
