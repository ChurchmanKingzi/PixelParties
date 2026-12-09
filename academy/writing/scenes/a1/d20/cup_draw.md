---
id: cup_draw
title: Auslosung und Wooden Spoon
day: 20
time: "10:00"
block: 
strand: main
duty: optional
thread: cup
covers: [cup_draw, cup_spoon]
status: neu
---

# Auslosung und Wooden Spoon

## Kurzfassung
Top 8: Auslosung in der Arena mit Hana; Gani führt über die Bühne, Georgie zählt Schritte. Wer draußen ist, spielt auf den Terraces in Nathans Wooden-Spoon-Klammer ein lockeres Duell.

## Festgelegt
- `cup_draw` nur für die Top 8 (10:00, Arena); `cup_spoon` 11–13 Uhr auf den Terraces für die anderen.
- Klammer siehe `BR(s)`; Standard wie t_cup_final.

## Ton
Bühnenlicht gegen Strandturnier, beides heiter.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~314 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `cup_draw` — 55h-freshman-cup.js:720 · ~190 Wörter
- `cup_spoon` — 55h-freshman-cup.js:743 · ~124 Wörter

**Auslöser:**
- Ereignis `cup_draw` → `cup_draw`, Tag 20 09:00–11:30
- Ereignis `cup_spoon` → `cup_spoon`, Tag 20 11:00–13:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `cup_spoon` Auswahl
  - „"Sit down, Nathan. One game."“
  - „Watch for a while, then go and find lunch.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt gani kennen (Gani Villaluz) — wenn !(s.flags || {})["met_" + id] (`cup_draw`)
- Rowan erfährt georgie_x_counts_steps („She counts her steps under her breath when she is nervous.“) (`cup_draw`)

**Figuren (Anzahl Redezeilen):** nathan (3), gani (1), hana (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
