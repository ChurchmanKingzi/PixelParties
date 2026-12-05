# -*- coding: utf-8 -*-
"""Kampagnen-Score · Kleine Stadt (Port Mulligan, lebt vom Academy-Campus) → public/music/bgm_score_stadt.ogg            Titel: „Crooked Roofs, Happy Streets“

Port Mulligan: pastellfarbene, schiefe Dächer, ein Hafen „wie ein fallengelassener Teller“, Karren zum Campus, Stände, ein Blasorchester aus vier Leuten mit drei Melodien — eine kleine Stadt, die komplett vom
Academy-Campus lebt: Jeder Laden, jede Hafenbude, jede Tasse Kaffee hängt an den Studierenden, und alle sind darüber ehrlich froh. Fröhliche Marschpolka in F-Dur, 126 BPM, 4/4: Klarinette, Akkordeon und
Pfeife tragen die Melodie, Tuba und Gitarre im Oompah, Tamburin und Besen, Glockenspiel wie die Ladenglocke, ab und zu eine Nebelhorn-Posaune und ein Möwen-Pfiff vom Hafen.

  • **Ohrwurm** (A): zwei „Dum-da-DAA“-Schritte pro Takt, aufsteigend F – C – B♭ – C | F – Dm – B♭ – C, kurze Töne, ein Sprung, ein Lächeln; der Rhythmus eines Menschen, der Brötchen holt und alle grüßt.
  • **B** (Marktgeschwätz): schnelle Achtel-Wiederholer („Wie-gehts-wie-gehts-wie-GEHTS“) von Klarinette und Akkordeon über B♭ – F – Gm – C; die Ladenkasse klingelt, die Marimba klappert.
  • **C** (Hafenabend): ruhiger, lange Töne über Dm – B♭ – F – C: die Akkordeon-Melodie, die Laternen gehen an; das Orchester spielt eine Strophe leise.
  • Schluss-Refrain einen Ganzton höher (G-Dur), alles gemeinsam, Gang-Rufe „Hey!“; Leitmotiv „Freunde“ in der Intro (Klarinette) und im Outro (Pfeife).
Version 2 (mehr Elan, mehr Instrumente, mehr Tonspuren): 138 statt 126 BPM; zusätzlich Klavier im Stride (Bass auf 1/3, Akkord auf 2/4), Horn-Satz mit Auftakt-Stößen und Fanfaren, Fiedel mit Sechzehntel-Läufen,
laufende Tuba (Viertel-Gang) in den vollen Teilen, Cowbell/Tamburin/Klatschen, Gegenmelodien (Klarinette in Terzen, Akkordeon-Nachschläge), Posaunen-Gegenstimme und Gang-Rufe; die Pfeifen-Stimme wechselt
mitten im Stück ihr Instrument (Pfeife → Blockflöte → Flöte), damit mehr Klangfarben in 15 Kanälen Platz finden. Wirbel und Becken an allen Abschnittsgrenzen.
Form (56 Takte ≈ 1:38): Intro 4 · A 8 · B 8 · A' 8 · C 8 · B' 8 · A'' +2 8 · Outro 4
Ausklang auf C (Dominante) → zurück in die F-Dur-Intro.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from score_common import pn, LEITMOTIVE
from score_kit import Kit

BPM, BARS = 138, 56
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
song.inst('piano', 'piano', vol=72, pan=52)
song.inst('horns', 'horns', vol=70, pan=46)
song.inst('violin', 'violin', vol=70, pan=82)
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


def stride(bar0, chords, shift=0, vel=70):
    """Klavier im Stride: Bassnote auf 1 und 3 (Grundton, Quinte), Akkord auf 2 und 4 — das Stadtfest-Klavier."""
    for k, ch in enumerate(chords):
        r = kit.root(ch, shift) + 12
        T = kit.tones(ch, 4, shift)
        t = song.bar(bar0 + k)
        song.add('piano', t, 0.4, r, hv(vel + 8)); song.add('piano', t + 2, 0.4, r + 7, hv(vel))
        for beat in (1, 3):
            for m in (T[0], T[1], T[2]): song.add('piano', t + beat, 0.3, m, hv(vel - 6))

def tuba_walk(bar0, chords, shift=0, vel=88):
    """Laufende Tuba: Viertel-Gang (Grundton, Terz, Quinte, Anschleichton) statt Oompah."""
    kit.bass(bar0, chords, shift=shift, vel=vel, style='walk', inst='tuba')

def fiddle_runs(bar0, nbars, shift=0, vel=70, every=2):
    """Fiedel-Läufe: Sechzehntel-Tonleiter aufwärts am Taktende (F-Dur)."""
    sc = [pn(n) + shift for n in ('F5', 'G5', 'A5', 'Bb5', 'C6', 'D6', 'E6')]
    for k in range(0, nbars, every):
        t = song.bar(bar0 + k) + 3.0
        st = rng.randint(0, 3)
        for i in range(4): song.add('violin', t + i * 0.25, 0.25, sc[st + i], hv(vel + 3 * i))

def brass_stabs(bar0, chords, shift=0, vel=84, fanfare=False):
    """Horn-Satz: Nachschläge auf 2 und 4 (kurz), auf der 1 jedes 4. Takts ein langer Akkord; fanfare: Auftakt-Stoß vor dem Abschnitt."""
    for k, ch in enumerate(chords):
        T = kit.tones(ch, 3, shift)
        t = song.bar(bar0 + k)
        for beat in (1, 3):
            for m in (T[0] + 12, T[1] + 12, T[2] + 12): song.add('horns', t + beat, 0.3, m, hv(vel - 14))
        if k % 4 == 0:
            for m in (T[0] + 12, T[1] + 12, T[2] + 12): song.add('horns', t, 1.5, m, hv(vel))
    if fanfare:
        T = kit.tones(chords[0], 3, shift)
        for m in (T[0] + 12, T[2] + 12, T[0] + 24): song.add('horns', song.bar(bar0) - 0.5, 0.45, m, hv(vel + 6))

def trombone_counter(bar0, chords, shift=0, vel=70):
    """Posaunen-Gegenstimme: absteigende Achtelketten (Quinte–Terz–Grundton) im zweiten Taktteil."""
    for k, ch in enumerate(chords):
        T = kit.tones(ch, 3, shift)
        t = song.bar(bar0 + k) + 2.0
        for i, m in enumerate((T[2], T[1], T[0], T[1])): song.add('trombone', t + i * 0.5, 0.45, m, hv(vel))

def percussion_extra(bar0, nbars, level=1.0, cow=True):
    """Cowbell auf den Offbeat-Achteln, Klatschen auf 2 und 4 — mehr Schwung."""
    for k in range(nbars):
        t = song.bar(bar0 + k)
        if cow:
            for i in range(4): song.dr(t + 0.5 + i, COWBELL, int(54 * level), 0.08)
        for beat in (1, 3): song.dr(t + beat, CLAP, int(66 * level), 0.1)

def hey(bar0, ks, chords, shift=0, vel=96):
    for k in ks:
        t = song.bar(bar0 + k)
        for m in kit.tones(chords[k], 4, shift): song.add('oohs', t, 0.35, m, hv(vel))
        song.dr(t, CLAP, 110, 0.12)

def section_break(bar, crash=True):
    """Wirbel in den letzten zwei Schlägen des Vortakts und Becken auf der 1 des Abschnitts."""
    kit.roll(bar - 1, 2, 4, 52, 112)
    if crash: song.dr(song.bar(bar), CRASH, 100, 1.6)

def switch_whistle(beat, instr):
    song.program('whistle', beat, instr)

def a_section(bar0, shift=0, vel=94, closed=False, full=False):
    mel = A_CLOSE if closed else A_MEL
    ch = A_CH_CLOSE if closed else A_CH
    kit.mel('clarinet', bar0, mel, shift=shift, vel=vel, legato=.78)
    kit.mel('accordion', bar0, mel, shift=shift, vel=vel - 20, octave=-1, legato=.85)
    kit.mel('clarinet', bar0, mel, shift=shift, vel=vel - 36, harm=-2, legato=.78)
    if full: tuba_walk(bar0, ch, shift=shift)
    oompah(bar0, ch, shift=shift, vel=84 if not full else 78, light=full)
    stride(bar0, ch, shift=shift, vel=64)
    town_drums(bar0, 8, level=1.06 if not full else 1.18)
    percussion_extra(bar0, 8, level=1.0)
    shopbell(bar0, 8, shift=shift)
    fiddle_runs(bar0, 8, shift=shift, vel=64)
    brass_stabs(bar0, ch, shift=shift, vel=82 if not full else 90)
    if full:
        kit.mel('whistle', bar0, mel, shift=shift, vel=vel - 38, octave=0, legato=.7)
        kit.mel('trumpet', bar0, mel, shift=shift, vel=vel - 32, legato=.8)
        kit.mel('marimba', bar0, mel, shift=shift, vel=vel - 32, octave=0, legato=.4)
        kit.arp(bar0, ch, shift=shift, vel=40, inst='pizz', steps=4, step=1.0, pattern=(1, 2, 3, 2), oct_=4)
        trombone_counter(bar0, ch, shift=shift)
        hey(bar0, (3, 7), ch, shift=shift)

b = 0
# ── Intro (4): Ladenglocke und Nebelhorn, das Leitmotiv „Freunde“ in der Klarinette als Gruß, Horn-Fanfare, Wirbel — dann der Marsch ──────────────────────────────────────────────────
t0 = song.bar(b)
for off, d in LEITMOTIVE['freunde']:
    song.add('clarinet', t0, d * .6, pn('F5') + off, hv(90)); t0 += d
shopbell(b, 2, every=2, vel=46)
harbor(song.bar(b + 1))
oompah(b + 2, ['F', 'C'], vel=78, light=True)
stride(b + 2, ['F', 'C'], vel=60)
brass_stabs(b + 2, ['F', 'C'], vel=84)
town_drums(b + 2, 2, level=0.9)
percussion_extra(b + 2, 2, level=0.8, cow=False)
switch_whistle(song.bar(b), 'whistle')
kit.roll(b + 3, 1, 4, 44, 116)
b += 4

# ── A (8): der Ohrwurm — Klarinette (mit Terz-Harmonie), Akkordeon eine Oktave tiefer, Oompah, Klavier-Stride, Horn-Nachschläge, Fiedel-Läufe, Cowbell ────────────────────────────────────────────
song.dr(song.bar(b), CRASH, 100, 1.6)
a_section(b)
b += 8

# ── B (8): Marktgeschwätz — schnelle Achtel-Wiederholer in Klarinette, Akkordeon und Trompete, Marimba und Fiedel klappern, die Kasse klingelt, Posaune antwortet ────────────────────────────────
section_break(b)
switch_whistle(song.bar(b), 'recorder')
kit.mel('clarinet', b, B_MEL, vel=92, legato=.6)
kit.mel('accordion', b, B_MEL, vel=76, octave=-1, legato=.7)
kit.mel('trumpet', b, B_MEL, vel=60, legato=.6)
kit.mel('marimba', b, B_MEL, vel=70, octave=0, legato=.4)
kit.mel('violin', b, B_MEL, vel=52, octave=0, legato=.5, harm=-2)
kit.mel('whistle', b, B_MEL, vel=42, octave=0, legato=.6)
oompah(b, B_CH, vel=88)
stride(b, B_CH, vel=64)
brass_stabs(b, B_CH, vel=86)
trombone_counter(b, B_CH, vel=66)
town_drums(b, 8, level=1.12)
percussion_extra(b, 8, level=1.0)
shopbell(b, 8, every=1, vel=46)
kit.arp(b, B_CH, vel=42, inst='pizz', steps=4, step=1.0, pattern=(1, 2, 3, 2), oct_=4)
b += 8

# ── A' (8): voll — Pfeife/Blockflöte, Trompete, Marimba, Pizzicato, laufende Tuba, Posaune, Gang-Ruf „Hey!“ in Takt 4 und 8; geschlossen auf F ──────────────────────────────────────────────────
section_break(b)
a_section(b, vel=98, closed=True, full=True)
b += 8

# ── C (8): Hafenabend — lange Akkordeon-Töne, Klarinette in Terzen, Violine und Oohs tragen; die Laternen gehen an; Gitarre perlt, Klavier tupft, Besen ganz leise; Aufbau am Ende ────────────────────
section_break(b, crash=False)
switch_whistle(song.bar(b), 'flute')
kit.mel('accordion', b, C_MEL, vel=82, legato=1.0)
kit.mel('clarinet', b, C_MEL, vel=62, harm=-2, legato=1.0)
kit.mel('violin', b, C_MEL, vel=58, octave=0, legato=1.0)
kit.mel('oohs', b, C_MEL, vel=44, legato=1.0)
kit.mel('horns', b, C_MEL, vel=48, octave=-1, legato=1.0)
oompah(b, C_CH, vel=66, light=True)
stride(b, C_CH, vel=46)
kit.arp(b, C_CH, vel=42, inst='guitar', steps=8, step=0.5, pattern=(0, 2, 4, 3, 4, 2, 0, 2), oct_=3)
kit.arp(b, C_CH, vel=34, inst='pizz', steps=4, step=1.0, pattern=(1, 2, 3, 2), oct_=4)
town_drums(b, 8, level=0.6)
kit.sparkle(b, 8, vel=34, notes=('F5', 'A5', 'C6', 'G5', 'D6'), per_bar=1)
harbor(song.bar(b + 3))
for k in range(4, 8):                                         # Aufbau: Stride und Trommel werden wieder lauter
    for beat in range(4): song.dr(song.bar(b + k) + beat, KICK, 60 + 8 * (k - 4), 0.15)
kit.roll(b + 7, 1, 4, 44, 112)
b += 8

# ── B' (8): das Marktgeschwätz noch einmal, jetzt mit allem — Flöte, Trompete, Horn-Satz, Fiedel, Marimba; Klatschen und Cowbell ────────────────────────────────────────────────────────────────────
section_break(b)
kit.mel('clarinet', b, B_MEL, vel=94, legato=.6)
kit.mel('accordion', b, B_MEL, vel=78, octave=-1, legato=.7)
kit.mel('trumpet', b, B_MEL, vel=66, legato=.6)
kit.mel('whistle', b, B_MEL, vel=52, octave=0, legato=.6)
kit.mel('marimba', b, B_MEL, vel=72, octave=0, legato=.4)
kit.mel('violin', b, B_MEL, vel=60, octave=0, legato=.5, harm=-2)
kit.mel('horns', b, B_MEL, vel=56, octave=-1, legato=.6)
tuba_walk(b, B_CH, vel=90)
oompah(b, B_CH, vel=78, light=True)
stride(b, B_CH, vel=68)
brass_stabs(b, B_CH, vel=92)
trombone_counter(b, B_CH, vel=70)
town_drums(b, 8, level=1.2)
percussion_extra(b, 8, level=1.1)
shopbell(b, 8, every=1, vel=48)
hey(b, (3, 7), B_CH)
b += 8

# ── A'' +2 (8): G-Dur — Schluss-Refrain, alle gemeinsam, Flöte, Gang-Rufe „Hey!“; Fanfare auf der 1 ──────────────────────────────────────────────────────────────────────────────────────────────────
S = 2
section_break(b)
switch_whistle(song.bar(b), 'flute')
a_section(b, shift=S, vel=102, closed=True, full=True)
kit.mel('oohs', b, A_CLOSE, shift=S, vel=48, octave=0, legato=.95)
kit.mel('horns', b, A_CLOSE, shift=S, vel=60, octave=-1, legato=.9)
kit.mel('violin', b, A_CLOSE, shift=S, vel=56, octave=0, legato=.85)
brass_stabs(b, A_CH_CLOSE, shift=S, vel=96, fanfare=True)
b += 8

# ── Outro (4): C (Dominante zur F-Dur-Intro) — das Leitmotiv „Freunde“ in der Pfeife, Ladenglocke, Nebelhorn; der Marsch läuft sich aus, letztes Klatschen ───────────────────────────────────────────────────
switch_whistle(song.bar(b), 'whistle')
oompah(b, ['C', 'C', 'C'], vel=74, light=True)
stride(b, ['C', 'C', 'C'], vel=54)
town_drums(b, 3, level=0.8)
t0 = song.bar(b)
for off, d in LEITMOTIVE['freunde']:
    song.add('whistle', t0, d * .92, pn('C5') + off, hv(82)); t0 += d
shopbell(b + 2, 2, every=2, vel=46)
harbor(song.bar(b + 2) + 1.0)
song.dr(song.bar(b + 3) + 2.0, CLAP, 100, 0.12); song.dr(song.bar(b + 3) + 3.0, CLAP, 104, 0.12)
kit.roll(b + 3, 0, 2, 48, 110)
b += 4
assert b == BARS, (b, BARS)

if os.environ.get('SCORE_NORENDER') != '1':
    sf2, out = cli_paths('bgm_score_stadt.ogg')
    song.render(sf2, out, target_rms=0.24, saturate=False, compress=True, air_cut=0.45)
