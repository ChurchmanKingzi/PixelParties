---
id: lore1_frame
title: Lore & History, Stunde 1 – Spiel, Liga, Academy, Pixel Planet
day: 3
time: "09:12"
block: Lore & History
strand: spine
duty: skippable
covers: [lore1_frame, lore1_monia]
status: ok
---

# Lore & History, Stunde 1 – der Rahmen der Stunde

## Kurzfassung
Nach dem Namensaufruf erklärt Professor Ashdown, dass das Modul die Geschichte des Spiels auf drei Ebenen erzählt: das Spiel selbst, das organisierte Spiel (Turniere, Pro League, Academy) und die Spielwelt Pixel Planet mit ihren Helden. Ebene 3 steht laut ihr auf Wunsch von Mr. Kaboom im Lehrplan, sie trägt sie sachlich und ohne Begeisterung vor. Rowan darf nach Ebene 2 eine Frage stellen (Warum die Insel? Prüft Mr. Kaboom den Lehrplan?) oder schweigen. Die Stunde endet mit dem Namen Monia; die eigentliche Monia-Geschichte (Visual Novel) folgt später.

## Festgelegt
Auf jedem Pfad (auch zu spät, dann ohne Namensaufruf):
- Drei Ebenen: (1) das Spiel, (2) das organisierte Spiel, (3) die Spielwelt. Ebene 3 „at the express request of Mr. Kaboom, who lives in that world almost as thoroughly as he lives in this one“; „The accuracy is mine. The enthusiasm is on loan.“
- Methode: „Flavor text is evidence … The Founder's tales are evidence too. Of what the Founder believes.“
- Ebene 1 (vage): junger Matrose, Schiffbruch an der Nordküste der Insel, lange allein, ein Notizbuch voller Zeichnungen (Legende, ausführlich erst in Woche 2). Kein Name, keine Wochenzahl. Die Mosaiken der Insel „sollen ihn inspiriert haben“: „The surface mosaics are decorative. Probably.“ Vor 30 Jahren der Druck des Notizbuchs: Kaboom Alpha, auf dieser Insel gedruckt, erste Iteration des Spiels; die Karte ganz ohne Bild („Somebody meant to paint it later. Or never.“). Danach Turniere in jedem Hafen.
- Ebene 2: erstes organisiertes Turnier vor 30 Jahren (dieses Frühjahr), erste Weltmeisterschaft, Kaboom Entertainment (organized-play division), Kaboom Pro League („Saturday evenings, streamed“; die Top Deck ist voll); Academy gebaut vom Founder auf der Insel, auf der die Legende beginnt; Charter, Häuser, Ladder („a matter for Professor Santángel“). Warum hier: „outside the syllabus … for the quiet“ (nie das Portal, nie Umbra, nie Hale).
- Ebene 3: Pixel Planet ist quadratisch, „like one gigantic pixel“ (offizielle Lore); Mr. Kaboom wollte es als Geschichte der Welt gelehrt, „as if somebody might check“. Der König, der mit seinem Deck begraben wurde („Forty cards and a crown“), der Krieg um ein Fischereirecht (20 Minuten; Hedda fragt „Which fish?“; Ashdown antwortet mit Datum, Fluss und dem Namen eines kleinen Fisches). Chuck, the Crazy Veteran: von der Marketingabteilung gedruckt, während er auf See war; seitdem prüft er jede Karte selbst.
- Schluss: „The island keeps its own counsel. So should a good historian, until she has two sources.“ Dann Monia: „the coolest girl Pixel Planet ever saw“, COOL RESCUER, „cool“ elfmal pro Seite.
- Setzt `lore1_done`, je nach Wahl `lore1_why` / `lore1_checks` / `lore1_quiet`, `lore1_monia_started`; Rowan erfährt `chuck_7`. Notiz an Ashdown je nach Wahl. Flag-Zweige aus dem Namensaufruf bleiben (`umb_rc_notes`: der eine Bleistift, TELL; `umb_rc_ashdown`: `ashdown_8`).
- Das Spiel ist höchstens 30 Jahre alt; Chucks Geburtsname (Bell) fällt nie (Inyas Tarnung).

## Ton
Trocken-komisch und knapp: Ashdown trägt die Stunde, mit warmer Schärfe; Ebene 3 flach, datiert und genau vorgetragen, gerade deshalb fesselnd. Hedda bekommt ihre eine Szene. Nichts Düsteres außer einem Blick zum Vulkan.

## Offene Fäden
- Die Monia-Geschichte (`lore1_monia` ist ein Platzhalter bis zur Glocke; Visual Novel mit animierten Idle-Sprites von Heroes und Creatures, schreibt der Spielgestalter selbst; `OPEN.md` O-193).
- Pro-League-Samstag mit Watchparty und Lilia auf dem Schirm: `OPEN.md` O-191.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1589 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lore1_frame` — 56a-lore-class.js:34 · ~1548 Wörter
- `lore1_monia` — 56a-lore-class.js:118 · ~41 Wörter

**Auslöser:**
- aufgerufen von `umb_rollcall` in `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_rc_ashdown` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn nicht s.minutes > HM("09:03") › Option „Watch Professor Ashdown.“]; `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn s.minutes > HM("09:03") › Option „Watch Professor Ashdown.“]
- `umb_rc_notes` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn nicht s.minutes > HM("09:03") › Option „Get your pencil out. Tak…]; `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn s.minutes > HM("09:03") › Option „Get your pencil out. Take note…]

**Entscheidungen des Spielers:**
- `lore1_frame` Auswahl
  - „Raise a hand. "Why here? Why an Academy on this island?"“ → +lore1_why; Notiz ashdown: „At the first Lore lecture, asked her why the Academy stands on this island. She said it w…“
  - „Raise a hand. "Does Mr. Kaboom check what you teach?"“ → +lore1_checks; Notiz ashdown: „At the first Lore lecture, asked whether Mr. Kaboom checks her syllabus. He reads it twic…“
  - „Keep your hand down and write.“ → +lore1_quiet

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +lore1_done (`lore1_frame`)
- ashdown erfährt von Rowan rowan_x_handwritten_notes („He takes lecture notes by hand instead of photographing the slides.“) — wenn !!(s.flags || {})[k] (`lore1_frame`)
- Rowan erfährt ashdown_8 („She avoids one first-year in particular and watches him when he is not looking.“) — wenn !!(s.flags || {})[k] (`lore1_frame`)
- Rowan erfährt chuck_7 („There is a Hero card called 'Chuck, the Crazy Veteran' and he is embarrassed by it: marke…“) (`lore1_frame`)
- +lore1_monia_started (`lore1_monia`)

**Figuren (Anzahl Redezeilen):** ashdown (25), hedda (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
