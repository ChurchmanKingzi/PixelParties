# -*- coding: utf-8 -*-
"""Werkzeugkasten für die Kampagnen-Score-Tracks (siehe score_common.py für die Regeln).

`Kit(song, chord_table, seed)` bündelt die wiederkehrenden Begleit-Bausteine, damit jeder Track nur noch Melodie, Akkorde und Arrangement festlegt:
Melodie-Setzen mit Terz-Harmonien/Verzögerung (Kanon), Basslinien, Gitarren-/Klavier-Begleitmuster, Pads, Schlagzeug-Stile (Folk, Swing, Walzer, Bossa, Calypso, Jig, Polka, Lo-Fi, Ballade),
Wirbel, Glitzer, Läufe. Takte werden über `song.bar(n)` und `song.bpb` (Schläge je Takt) gezählt; Rhythmen sind für 4/4, 3/4, 2/4 und 6/8 (als 2 Schläge mit je drei Triolen) definiert.
"""
import random
from lib import *
from score_common import pn, make_tones, make_hv, scale_step

T3 = 1.0 / 3.0

class Kit:
    def __init__(self, song, chord_table, seed=1, tonic_pc=0):
        self.song, self.tones, self.tonic_pc = song, make_tones(chord_table), tonic_pc
        self.rng, self.hv = make_hv(seed)
        self.chordmap, self.shifts = {}, {}

    def _log(self, bar0, chords, shift=0):
        for k, c in enumerate(chords): self.chordmap.setdefault(bar0 + k, c); self.shifts.setdefault(bar0 + k, shift)

    # ── Melodie ───────────────────────────────────────────────────────────────────────────────
    def mel(self, inst, bar0, bars, shift=0, vel=88, octave=0, legato=.92, harm=None, delay=0.0, stretch=1.0, interval=0, min_dur=0.1):
        """Liste von Takten (je Liste aus (Notenname|None, Dauer)). harm=-2: diatonische Terz darunter; delay: Kanon-Versatz in Schlägen."""
        song = self.song
        tpc = (self.tonic_pc + shift) % 12
        t = song.bar(bar0) + delay
        for bar in bars:
            for name, dur in bar:
                d = dur * stretch
                if name is not None:
                    p = pn(name) + shift + 12 * octave + interval
                    if harm: p = scale_step(p, tpc, harm)
                    song.add(inst, t, max(min_dur, d * legato), p, self.hv(vel))
                t += d

    def seq(self, inst, beat0, notes, shift=0, vel=88, octave=0, legato=.92):
        """Notenfolge ab Beat (über Taktgrenzen)."""
        t = beat0
        for name, dur in notes:
            if name is not None:
                self.song.add(inst, t, max(0.1, dur * legato), pn(name) + shift + 12 * octave, self.hv(vel))
            t += dur

    # ── Hilfen ────────────────────────────────────────────────────────────────────────────────
    def root(self, ch, shift=0, oct_=1, lo=28, hi=46):
        r = self.tones(ch, oct_, shift)[0]
        while r < lo: r += 12
        while r > hi: r -= 12
        return r

    def bass(self, bar0, chords, shift=0, vel=92, style='pump', inst='bass'):
        self._log(bar0, chords, shift)
        """pump (4/4: Grundton, Quinte auf 2&, Grundton, Anschleichton) · walk (4/4: Viertelgang) · half (halbe Noten) · oompah (3/4/2/4: Grundton auf 1) · pedal (ganze Note) · bossa · jig (6/8)."""
        song, hv = self.song, self.hv
        for k, ch in enumerate(chords):
            r = self.root(ch, shift)
            nxt = self.root(chords[(k + 1) % len(chords)], shift)
            T = self.tones(ch, 1, shift)
            third = T[1] + (12 if T[1] < 28 else 0)
            fifth = r + 7
            t = song.bar(bar0 + k)
            app = nxt - 1 if nxt > r else nxt + 1
            if style == 'pump':
                song.add(inst, t, .95, r, hv(vel + 8)); song.add(inst, t + 1.5, .45, fifth, hv(vel - 8))
                song.add(inst, t + 2, .95, r, hv(vel)); song.add(inst, t + 3.5, .45, app, hv(vel - 12))
            elif style == 'walk':
                song.add(inst, t, .95, r, hv(vel + 6)); song.add(inst, t + 1, .95, third if third < r + 12 else r + 4, hv(vel - 4))
                song.add(inst, t + 2, .95, fifth, hv(vel)); song.add(inst, t + 3, .95, app, hv(vel - 6))
            elif style == 'half':
                song.add(inst, t, 1.9, r, hv(vel + 4)); song.add(inst, t + 2, 1.9, fifth, hv(vel - 6))
            elif style == 'oompah':
                song.add(inst, t, .9, r, hv(vel + 6))
            elif style == 'pedal':
                song.add(inst, t, song.bpb - .05, r, hv(vel))
            elif style == 'bossa':
                song.add(inst, t, 1.4, r, hv(vel + 4)); song.add(inst, t + 1.5, .9, fifth, hv(vel - 6)); song.add(inst, t + 2.5, 1.2, r, hv(vel))
            elif style == 'jig':
                song.add(inst, t, 0.9, r, hv(vel + 6)); song.add(inst, t + 1, 0.9, fifth if k % 2 == 0 else r + 12 - 5 + 5, hv(vel - 4))
            elif style == 'polka':
                song.add(inst, t, 0.45, r, hv(vel + 6)); song.add(inst, t + 1, 0.45, fifth, hv(vel - 6))
            elif style == 'push':
                song.add(inst, t, .95, r, hv(vel + 6)); song.add(inst, t + 1.5, .45, r, hv(vel - 8)); song.add(inst, t + 2.5, .45, fifth, hv(vel - 6)); song.add(inst, t + 3.5, .45, app, hv(vel - 10))

    def chord_notes(self, ch, oct_, shift=0, n=5):
        T = self.tones(ch, oct_, shift)
        base = (T[0], T[2], T[0] + 12, T[1] + 12, T[2] + 12)
        return base[:n]

    def strum(self, bar0, chords, shift=0, vel=70, style='folk', inst='guitar', oct_=3):
        self._log(bar0, chords, shift)
        """Gitarren-Begleitmuster. folk (4/4 Wechselschlag) · light (nur Ab auf 1 und 3) · waltz (3/4) · bossa · calypso · jig (6/8) · polka (2/4) · offbeat (Auftakt-Achtel)."""
        song, hv = self.song, self.hv
        pats = {
            'folk':    ((0, 1.0, 1.0), (1, .5, .8), (1.5, .5, .65), (2.5, .5, .65), (3, .5, .85), (3.5, .5, .65)),
            'light':   ((0, 1.5, 1.0), (2, 1.5, .85)),
            'waltz':   ((0, 1.0, 1.0), (1, .8, .7), (2, .8, .7)),
            'bossa':   ((0, .9, 1.0), (1.5, .45, .7), (2, .9, .85), (3, .45, .65), (3.5, .45, .7)),
            'calypso': ((0, .5, 1.0), (.75, .4, .6), (1.5, .45, .85), (2.5, .45, .7), (3, .5, .85), (3.5, .4, .6)),
            'jig':     ((0, .6, 1.0), (T3, .3, .6), (2 * T3, .3, .6), (1, .6, .85), (1 + T3, .3, .6), (1 + 2 * T3, .3, .6)),
            'polka':   ((0, .4, .9), (.5, .4, .8), (1, .4, .9), (1.5, .4, .8)),
            'offbeat': ((.5, .35, .9), (1.5, .35, .9), (2.5, .35, .9), (3.5, .35, .9)),
            'two':     ((0, 1.0, 1.0), (1, .8, .8)),
        }[style]
        for k, ch in enumerate(chords):
            notes = self.chord_notes(ch, oct_, shift)
            t = song.bar(bar0 + k)
            for beat, dur, f in pats:
                for j, m in enumerate(notes):
                    song.add(inst, t + beat + j * 0.012, dur + 0.1, m, hv(int(vel * f)))

    def arp(self, bar0, chords, shift=0, vel=52, inst='cleangtr', oct_=4, steps=8, step=0.5, pattern=(0, 2, 4, 3, 4, 2, 0, 2)):
        self._log(bar0, chords, shift)
        """Arpeggio: Index in (Grundton, Terz, Quinte, Oktave, Terz+12, Quinte+12)."""
        song, hv = self.song, self.hv
        for k, ch in enumerate(chords):
            T = self.tones(ch, oct_, shift)
            ext = (T[0], T[1], T[2], T[0] + 12, T[1] + 12, T[2] + 12)
            t = song.bar(bar0 + k)
            for i in range(steps):
                song.add(inst, t + i * step, step * .9, ext[pattern[i % len(pattern)] % 6], hv(vel + (8 if i % 2 == 0 else 0)))

    def pad(self, bar0, chords, shift=0, vel=44, inst='strings', oct_=3, notes=3):
        self._log(bar0, chords, shift)
        song = self.song
        for k, ch in enumerate(chords):
            T = self.tones(ch, oct_, shift)
            ext = (T[0], T[1], T[2], T[0] + 12)
            for m in ext[:notes]: song.add(inst, song.bar(bar0 + k), song.bpb - 0.05, m, vel)

    def piano(self, bar0, chords, shift=0, vel=60, style='offbeat', inst='piano', oct_=4):
        self._log(bar0, chords, shift)
        """offbeat (Achtel-Auftakte 4/4) · block (Akkord auf 1 und 3) · ballad (Bass + Akkord-Arpeggio in Achteln)."""
        song, hv = self.song, self.hv
        for k, ch in enumerate(chords):
            T = self.tones(ch, oct_, shift)
            t = song.bar(bar0 + k)
            if style == 'offbeat':
                for i in range(int(song.bpb)):
                    for m in (T[1], T[2], T[0] + 12): song.add(inst, t + 0.5 + i, 0.3, m, hv(vel))
            elif style == 'block':
                for beat in (0, 2):
                    for m in (T[0], T[1], T[2]): song.add(inst, t + beat, 1.6, m, hv(vel))
            elif style == 'ballad':
                for i, m in enumerate((T[0] - 12, T[2] - 12, T[0], T[1], T[2], T[1], T[0], T[1])):
                    song.add(inst, t + i * 0.5, 0.9 if i < 2 else 0.6, m, hv(vel + (6 if i == 0 else 0)))
            elif style == 'waltz':
                song.add(inst, t, 0.9, T[0] - 12, hv(vel + 6))
                for beat in (1, 2):
                    for m in (T[1], T[2], T[0] + 12): song.add(inst, t + beat, 0.7, m, hv(vel - 8))

    # ── Schlagzeug ────────────────────────────────────────────────────────────────────────────
    def drums(self, bar0, nbars, style='folk', level=1.0, fills=True, crash=True, fill_every=4):
        """folk · chorus · light · swing (Triolen-Hi-Hat, Besen-Snare) · waltz · bossa · calypso · jig (6/8, 2 Schläge) · polka (2/4) · lofi · soft · pulse."""
        song = self.song
        L = level
        for k in range(nbars):
            t = song.bar(bar0 + k)
            if style in ('folk', 'chorus', 'light'):
                song.dr(t, KICK, int(96 * L), 0.2); song.dr(t + 2, KICK, int(88 * L), 0.2)
                for beat in (1, 3): song.dr(t + beat, SIDESTICK if style == 'light' else CLAP, int((80 if style == 'light' else 100) * L), 0.12)
                if style == 'chorus':
                    song.dr(t + 1.5, KICK, int(78 * L), 0.15); song.dr(t + 3.5, KICK, int(74 * L), 0.15)
                    for i in range(16): song.dr(t + i * 0.25, HAT, int((74 if i % 4 == 0 else (58 if i % 2 == 0 else 44)) * L), 0.05)
                    for i in range(4): song.dr(t + 0.5 + i, OHAT, int(70 * L), 0.12)
                else:
                    for i in range(8): song.dr(t + i * 0.5, HAT, int((76 if i % 2 else 56) * L), 0.05)
            elif style == 'swing':
                song.dr(t, KICK, int(62 * L), 0.15); song.dr(t + 2, KICK, int(56 * L), 0.15)
                for beat in (0, 1, 2, 3): song.dr(t + beat, HAT, int(78 * L), 0.08); song.dr(t + beat + 2 * T3, HAT, int(60 * L), 0.08)
                for beat in (1, 3): song.dr(t + beat, SIDESTICK, int(72 * L), 0.1)
                song.dr(t + 1 + T3 * 2, SNARE, int(34 * L), 0.06)
            elif style == 'waltz':
                song.dr(t, KICK, int(88 * L), 0.2)
                for beat in (1, 2): song.dr(t + beat, SIDESTICK, int(72 * L), 0.1)
                for i in range(6): song.dr(t + i * 0.5, HAT, int((66 if i % 2 else 50) * L), 0.05)
            elif style == 'bossa':
                for beat, v in ((0, 90), (1.5, 70), (2, 84), (3.5, 70)): song.dr(t + beat, KICK, int(v * L), 0.15)
                for beat in (0.5, 1, 2, 3, 3.5): song.dr(t + beat, SIDESTICK, int(70 * L), 0.1)
                for i in range(8): song.dr(t + i * 0.5, HAT, int((62 if i % 2 else 46) * L), 0.05)
            elif style == 'calypso':
                for beat, v in ((0, 92), (2.5, 78)): song.dr(t + beat, KICK, int(v * L), 0.15)
                for beat in (1, 3): song.dr(t + beat, CLAP, int(86 * L), 0.12)
                for i in range(8): song.dr(t + i * 0.5, HAT, int((74 if i % 2 else 52) * L), 0.05)
                song.dr(t + 1.5, TOM_M, int(66 * L), 0.1); song.dr(t + 3.5, TOM_L, int(70 * L), 0.1)
            elif style == 'jig':
                song.dr(t, KICK, int(98 * L), 0.2); song.dr(t + 1, TOM_L, int(86 * L), 0.2)
                for beat in (0, 1):
                    for j in range(3): song.dr(t + beat + j * T3, HAT, int((80 if j == 0 else 58) * L), 0.05)
                song.dr(t + 1, CLAP, int(76 * L), 0.12)
            elif style == 'polka':
                song.dr(t, KICK, int(98 * L), 0.15); song.dr(t + 1, SNARE, int(90 * L), 0.12)
                song.dr(t + 0.5, HAT, int(70 * L), 0.06); song.dr(t + 1.5, HAT, int(74 * L), 0.06)
            elif style == 'lofi':
                song.dr(t, KICK, int(84 * L), 0.2); song.dr(t + 1.75, KICK, int(66 * L), 0.15); song.dr(t + 2, SIDESTICK, int(70 * L), 0.1)
                song.dr(t + 1, SNARE, int(52 * L), 0.1); song.dr(t + 3, SNARE, int(66 * L), 0.1)
                for i in range(8): song.dr(t + i * 0.5, HAT, int((54 if i % 2 else 40) * L), 0.05)
            elif style == 'soft':
                song.dr(t, KICK, int(62 * L), 0.2)
                for beat in range(int(song.bpb)): song.dr(t + beat, HAT, int(46 * L), 0.05)
            elif style == 'pulse':
                for beat in range(int(song.bpb)): song.dr(t + beat, KICK if beat % 2 == 0 else SIDESTICK, int(70 * L), 0.12)
            if k == 0 and crash and style in ('chorus', 'calypso'): song.dr(t, CRASH, int(90 * L), 1.6)
            if fills and fill_every and k % fill_every == fill_every - 1 and style in ('folk', 'chorus', 'light', 'calypso', 'bossa', 'lofi', 'polka'):
                b0 = song.bpb - 1.5
                for j in range(4): song.dr(t + b0 + j * 0.375, (TOM_H, TOM_M, TOM_M, TOM_L)[j], int((72 + 6 * j) * L), 0.12)

    def roll(self, bar0, start, end, v0=44, v1=108):
        t0 = self.song.bar(bar0) + start
        n = int((end - start) * 4)
        for i in range(n): self.song.dr(t0 + i * 0.25, SNARE, int(v0 + (v1 - v0) * i / max(1, n - 1)), 0.1)

    def sparkle(self, bar0, nbars, shift=0, vel=54, notes=('D6', 'G6', 'B6', 'E6', 'A6'), per_bar=2, inst='glock'):
        song, rng, hv = self.song, self.rng, self.hv
        slots = [i * 0.5 for i in range(int(song.bpb * 2))]
        for k in range(nbars):
            t = song.bar(bar0 + k)
            for _ in range(per_bar):
                song.add(inst, t + rng.choice(slots), 0.35, pn(rng.choice(notes)) + shift, hv(vel))

    def run(self, beat, notes, step=0.25, shift=0, vel=70, inst='flute', legato=1.0):
        """Schneller Lauf: Liste von Notennamen."""
        for i, n in enumerate(notes): self.song.add(inst, beat + i * step, step * legato, pn(n) + shift, self.hv(vel + i))

    def hit(self, beat, chord, shift=0, vel=96, dur=0.8, insts=('guitar', 'piano'), oct_=3):
        T = self.tones(chord, oct_, shift)
        for inst in insts:
            for m in T: self.song.add(inst, beat, dur, m, vel)

    # ── Pitch-Bend (±12 Halbtöne): Gleiter, Wind, Wellen ──────────────────────────────────────
    def bend_setup(self, *names):
        for name in names:
            ch = self.song.ch[name][0]
            for cc, v in ((101, 0), (100, 0), (6, 12), (38, 0), (101, 127), (100, 127)):
                self.song.ev.append((0, -2, mido.Message('control_change', channel=ch, control=cc, value=v)))

    def glide(self, name, beat, dur, pitch, vel, lo=-4.0, hi=0.0, steps=16):
        """Eine Note, deren Tonhöhe in `dur` Schlägen von lo nach hi Halbtönen gleitet (bend_setup(name) vorher aufrufen)."""
        ch = self.song.ch[name][0]
        self.song.add(name, beat, dur + 0.2, pitch, vel)
        for i in range(steps + 1):
            f = i / steps
            self.song.ev.append((int(round((beat + dur * f) * TPB)), 0,
                                 mido.Message('pitchwheel', channel=ch, pitch=int(max(-8192, min(8191, (lo + (hi - lo) * f) / 12.0 * 8192))))))
        self.song.ev.append((int(round((beat + dur + 0.25) * TPB)), 0, mido.Message('pitchwheel', channel=ch, pitch=0)))

    # ── Leitmotiv „Freunde“ ───────────────────────────────────────────────────────────────────
    def leit(self, inst, bar, tonic, vel=84, stretch=1.0, legato=.92, beat_off=0.0, minor=False):
        """Das Leitmotiv „Freunde“ (Do–Re–Mi–Sol–La–Sol) ab Takt `bar` auf dem Grundton `tonic` (z. B. 'F5'); minor=True senkt Terz und Sexte."""
        from score_common import LEITMOTIVE
        t = self.song.bar(bar) + beat_off
        for off, d in LEITMOTIVE['freunde']:
            o = off - 1 if (minor and off in (4, 9)) else off
            self.song.add(inst, t, d * stretch * legato, pn(tonic) + o, self.hv(vel)); t += d * stretch

    # ── Füllstimmen: Gegenmelodie, Puls, Läufe, Schweller, Percussion ─────────────────────────
    def enrich(self, counter, pulse=None, fill=None, swell=None, counter2=None, perc=None, lo=58, hi=76, vel=50, intro=4, outro=4, sec=8, seed=0, density=1.0):
        """Reichert einen fertigen Track um Stimmen an (nach der Melodie aufrufen, benutzt das Akkord-Protokoll von bass/pad/arp/strum/piano).
        Aufbau je Abschnitt (`sec` Takte nach dem Vorspann): Stufe 1 = Gegenmelodie; 2 = + Puls, Schweller, Hi-Hat; 3 = + Terzstimme, Läufe, Wirbel/Crash. Vorspann: nur leiser Puls; Nachspann bleibt unberührt.
        Die Gegenmelodie ist ein 2-Takte-Motiv (Rhythmus + Kontur), das sich über die Akkorde wiederholt – eine zweite Hook, die gegen den Hauptgesang spielt."""
        import random as _r
        song, hv, bpb = self.song, self.hv, self.song.bpb
        cm = self.chordmap
        pcs = set()
        for b_, c in cm.items():
            for m in self.tones(c, 3, self.shifts.get(b_, 0)): pcs.add(m % 12)
        pool = [m for m in range(lo - 14, hi + 15) if m % 12 in pcs]
        def near(x): return min(range(len(pool)), key=lambda i: abs(pool[i] - x))
        def stepn(m, d): return pool[max(0, min(len(pool) - 1, near(m) + d))]
        def ctones(c, shift, centre):
            T = self.tones(c, 3, shift); out = []
            for m in T[:3]:
                while m < centre - 6: m += 12
                while m > centre + 6: m -= 12
                out.append(m)
            return out
        P4 = [[(0, 1.5), (1.5, .5), (2, 2)], [(.5, .5), (1, 1), (2, 1), (3, 1)], [(0, 1), (1, .5), (1.5, .5), (2, 2)], [(1, 1.5), (2.5, .5), (3, 1)],
              [(0, .5), (.5, .5), (1, .5), (1.5, .5), (2, 2)], [(2, .5), (2.5, .5), (3, 1)], [(0, 2), (2, 1), (3, .5), (3.5, .5)], [(1, 1), (2, 1), (3, 1)]]
        P3 = [[(0, 1.5), (1.5, .5), (2, 1)], [(1, 1), (2, 1)], [(0, 1), (1, .5), (1.5, .5), (2, 1)], [(.5, .5), (1, 1), (2, 1)]]
        PATS = P4 if bpb == 4 else P3
        bars_total = song.bars
        s0 = intro
        nsec = (bars_total - intro - outro) // sec
        for s in range(nsec):
            rng = _r.Random(seed * 100 + s * 7 + 3)
            lvl = min(3, 1 + s)
            b0 = s0 + s * sec
            centre = (lo + hi) / 2 + rng.choice((-2, 0, 0, 2))
            pa, pb_, pc = rng.sample(PATS, 3)
            shapes = []
            for pat in (pa, pb_):
                sh = []
                for beat, d in pat:
                    strong = beat in (0, 2) or d >= 1.5
                    sh.append((rng.randint(0, 2), 0 if strong else rng.choice((-1, 1, 1, -2))))
                shapes.append(sh)
            for k in range(sec):
                bar = b0 + k; c = cm.get(bar)
                if c is None: continue
                shift = self.shifts.get(bar, 0); t = song.bar(bar)
                CT = ctones(c, shift, centre)
                pat, sh = (pa, shapes[0]) if k % 2 == 0 else (pb_, shapes[1])
                if k % 4 == 3: pat, sh = pc, [(0, 0) if d >= 1 else (1, 1) for _, d in pc]
                if rng.random() > density and k % 4 != 3: continue
                v = vel * (0.82 + 0.06 * lvl)
                prev = None
                for (beat, d), (anc, dl) in zip(pat, sh):
                    m = stepn(CT[anc % 3], dl)
                    song.add(counter, t + beat, min(d, bpb - beat) * .92, m, hv(int(v)))
                    if lvl >= 3 and counter2: song.add(counter2, t + beat, min(d, bpb - beat) * .92, stepn(m, 2), hv(int(v * .72)))
                # Puls
                if pulse and lvl >= 2:
                    base = ctones(c, shift, centre + 4)
                    stp = 0.5 if lvl == 3 else 1.0
                    for i in range(int(bpb / stp)):
                        song.add(pulse, t + i * stp, stp * .8, base[(0, 1, 2, 1)[i % 4]] , hv(int(vel * (.62 if i % 2 == 0 else .5))))
                # Schweller
                if swell and lvl >= 2 and k % 2 == 0:
                    for m in ctones(c, shift, centre - 6): song.add(swell, t, bpb * 2 - .1, m, hv(int(vel * .52)))
                # Läufe
                if fill and lvl >= 1 and (k % 4 == 3):
                    nxt = cm.get(bar + 1, c); ns = self.shifts.get(bar + 1, 0)
                    tgt = ctones(nxt, ns, centre + 6)[0]
                    n_ = 8 if k == sec - 1 else 4
                    stp = 0.25
                    st = bpb - n_ * stp
                    cur = tgt
                    seq = []
                    for i in range(n_): seq.append(cur); cur = stepn(cur, -1 if k % 8 < 4 else 1)
                    for i, m in enumerate(reversed(seq)): song.add(fill, t + st + i * stp, stp * .95, m, hv(int(vel * (.9 + .03 * i))))
                # Percussion
                if perc and lvl >= 2:
                    for i in range(int(bpb * 2)): song.dr(t + i * .5, HAT, int(34 + (14 if i % 2 == 0 else 0)), .1)
                    if k % 4 == 3 and lvl == 3: self.roll(bar, bpb - 1, bpb, 36, 92)
                if perc and k == 0 and s >= 1: song.dr(t, CRASH, 78, 1.5)
        # Vorspann: leiser Puls
        if pulse:
            for bar in range(0, intro):
                c = cm.get(bar)
                if c is None or bar == 0: continue
                shift = self.shifts.get(bar, 0); base = ctones(c, shift, (lo + hi) / 2 + 4); t = song.bar(bar)
                for i in range(int(bpb)): song.add(pulse, t + i, .8, base[(0, 1, 2, 1)[i % 4]], hv(int(vel * .45)))
