---
id: q_inya_start
title: Under the Bunk I – Rascheln unter dem Fenster
day: 8-60
time: "19:00"
block: Abend
strand: side
duty: skippable
thread: quest-inya
covers: [q_inya_start]
status: neu
---

# Under the Bunk I – Rascheln unter dem Fenster

## Kurzfassung
Abends auf den Stufen von Bungalow 3: Inya hört Festlandwetter, unter dem Fenster raschelt es, und jedes Mal dreht sie das Radio lauter. Heu hinter dem Ohr, drei frische Kratzer auf dem Handrücken. Sie erklärt nichts; Rowan bemerkt nur, dass das Radio zweimal genau nach dem Geräusch lauter wird.

## Festgelegt
- Start der Quest „Under the Bunk“ (70-quests.js): 50 Zuneigung, Tag 8–60, nie Tag 19–24 (Cup und Bucht-Woche), 27 und 47 (OPEN O-157), Inya laut Tagesplan auf der Reihe, 19:00–21:30 in den Commons. `QUEST.begin`, Stufe 1.
- Drei Spuren gleich zu Beginn (Bits 1 Rascheln/Radio, 2 Heu, 4 Kratzer in `vars.q_inya_clue`); die Kiste steht ab jetzt unter ihrem Bett (`STORY.hutch.put("bunk")`, Sprite in Bungalow 3).
- „Rude.“ für das Heu im Haar; „Brambles fight dirty.“; „I've never been near a farm in my life. Farms have geese.“

## Ton
Trocken, kurz, Inya tut, als wäre nichts. Die Komik liegt im Radio, das immer lauter wird.

## Offene Fäden
- Weitere Spuren (q_inya_roomies, q_inya_bag, die Kiste), Knobeln unter dem Fenster (q_inya_window).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~227 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_start` — 71-q-inya.js:147 · ~227 Wörter

**Auslöser:**
- Ereignis `ev_q_inya_start` → `q_inya_start` 19:00–21:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"You've got hay in your hair."“
  - „"What happened to your hand?"“
  - „Sit on the step below and listen to the forecast.“ → Affection inya +1 (Sat through the forecast)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_inya_d0
- set q_inya_clue
- hutch_put bunk

**Figuren (Anzahl Redezeilen):** inya (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
