---
id: q_inya_crate_look
title: Under the Bunk – Die Apfelkiste
day: 9-63
time: 
block: Erkunden
strand: side
duty: skippable
thread: quest-inya
covers: [q_inya_crate_look]
status: neu
---

# Under the Bunk – Die Apfelkiste

## Kurzfassung
Spot in Bungalow 3: halb unter Inyas Bett eine Apfelkiste mit OLD ORCHARD-Schablone und einem Handtuch darüber; etwas darin wird sehr still. Ist Inya auf der Reihe, steht sie gleich in der Tür (q_inya_crate, Weg „crate“), sonst geht Rowan wieder.

## Festgelegt
- Spur 32. Die Kiste ist als Sprite unter dem roten Bett in Bungalow 3 zu sehen, solange sie dort steht.

## Ton
Still, ein wenig ertappt.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~66 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_crate_look` — 71-q-inya.js:241 · ~66 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_inya_clue
- set q_inya_how — wenn ["commons_beach", "commons_room"].indexOf(PLACE(id, s)) >= 0

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
