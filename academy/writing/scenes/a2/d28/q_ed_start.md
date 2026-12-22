---
id: q_ed_start
title: The Last Red Cross I – Vier Kreuze
day: 28-75
time: "14:00"
block: Nachmittag / Driftwood Cove
strand: side
duty: skippable
thread: quest-ed
covers: [q_ed_start]
status: neu
---

# The Last Red Cross I – Vier Kreuze

## Kurzfassung
Am Nachmittag sitzt Ed in der Driftwood Cove auf einem Treibholzstamm und klettert auf nichts: Er hat die Karte von der Wand über seiner Koje genommen und schaut sie an wie eine Hand voll Karten. Er hat den Knall in der Nacht verschlafen, als der Himmel aufleuchtete, und will nichts mehr verpassen. Vier Kreuze ohne Haken: drei vom Hörensagen (eine Glocke unter dem Meer von Hob, etwas „still warm“ von Tomi, „the organ“ von Mr. Grieve), und eins an den Gull Stacks, ohne Wort, so oft nachgezogen, dass das Papier weich ist. Darüber geht sein Daumen hinweg. Rowan kommt mit, unter einer Bedingung: ein richtiges Seil und ein Erste-Hilfe-Set, jedes Mal.

## Festgelegt
- Start der Quest „The Last Red Cross“ (70-quests.js): 50 Zuneigung, Tag 28–75 (Akt 2, OPEN O-197), nicht an Sperrtagen, 14:00–17:30 in der Driftwood Cove, wenn Ed laut Tagesplan dort ist, nicht bei Regen. In Sunny-Läufen erst nach `memories_back_ed`.
- Anlass ist `ed_6` (Knall verschlafen); Ed sagt es schnell, ohne Pathos.
- Die Karte: Filzstift auf der Rückseite eines Kalenderblatts der Lazy V (rückwirkend über der Koje in Bungalow 5, `71-q-ed-map.js`, `ed_2`): die große, nur rote Kreuze und Haken; die mit den roten Kreisen und blauen Linien (Geländer, Mess) ist eine andere. In den ersten zwei Wochen sind erst wenige Kreuze abgehakt. „Ticks go on at home.“
- Eds eigene Regel („the wild bits only in daylight, and never alone“) und Rowans Regel (Seil und Set, jedes Mal). Ed hat elf Fuß Seil und einen Affenfaust-Knoten und spart auf vierzig Yards. Wissen `ed_2`, `ed_x_q_four_crosses`; Zuneigung +2 bzw. +1.
- Wo man Seil und Set kauft, sagt Ed (Hob am Hafen, der Chemist an der Main Street), solange Rowan sie nicht hat.

## Ton
Ed leiser als sonst, aber noch Ed. Das vierte Kreuz ist ein Loch in der Szene: Er sagt nichts dazu und faltet die Ecke darüber.

## Offene Fäden
- Die Suche nach den drei Fragezeichen (q_ed_hunt), die Gull Stacks (q_ed_edge).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~667 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_ed_start` — 71-q-ed.js:146 · ~667 Wörter

**Auslöser:**
- Ereignis `ev_q_ed_start` → `q_ed_start` 14:00–17:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"What's the fourth one?"“
  - „"Is that one the dangerous one?"“
  - „Say nothing about it.“
- Auswahl
  - „"I'm in. My rule too: a proper rope and a first-aid kit. Every time."“ → Affection ed +2 (Came in on the last crosses)
  - „"Only if we take a rope and a first-aid kit."“ → Affection ed +1 (Came in on the last crosses)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_ed_d0
- Rowan erfährt ed_2 („There is a hand-drawn map over his bunk with red crosses on everything marked DANGER, and…“), ed_x_q_four_crosses („Four crosses on his map had no tick: three places he had only heard of (a bell under the …“)
- Notiz ed: „Four crosses on his map have no tick. Three are hearsay (a bell under the sea from Hob, s…“

**Figuren (Anzahl Redezeilen):** ed (17)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
