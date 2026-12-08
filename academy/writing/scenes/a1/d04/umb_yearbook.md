---
id: umb_yearbook
title: TODO
day: 4
time: "08:00"
block: 
strand: main
duty: optional
covers: [umb_yearbook, umb_courier]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~678 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_yearbook` — 56-arc1-closed.js:395 · ~495 Wörter
- `umb_courier` — 56-arc1-closed.js:440 · ~183 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `or_charter_signed` ← `or_hall` (Tag 2)
- `umb_rollcall_done` ← `umb_rollcall` (Tag 3)

**Entscheidungen des Spielers:**
- `umb_yearbook` Auswahl
  - „Copy the scrap of caption into your notebook.“ → +umb_yearbook_copied
  - „Take it to the tutor desk. "Somebody's cut this book."“ (nur wenn AMB("shirin", s) === "lib" || PLACE("shirin", s) === "library") → +umb_yearbook_shirin
  - „Just look a while longer.“
- `umb_yearbook` Auswahl
  - „Put it back exactly: a finger's width out of line.“ → +umb_yearbook_exact
  - „Push it in straight with the others.“
- `umb_yearbook` Auswahl
  - „Find the Courier for the same year.“
  - „Leave it. That's enough for today.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_yearbook_seen (`umb_yearbook`)
- Rowan erfährt rowan_x_yearbook_cut („In volume three of the yearbook he found the Umbra House page, every collar black, with e…“) (`umb_yearbook`)
- +umb_courier_index (`umb_courier`)
- Rowan erfährt rowan_x_courier_index („In the bound Caldera Courier from nine years ago four issues are cut out, but the index s…“) (`umb_courier`)

**Figuren (Anzahl Redezeilen):** shirin (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_yearbook_seen` → `umb_mulligan` (Tag 6), `umb_pawn` (Tag 6), `umb_inquest` (Tag 3), `umb_field` (Tag 13), `umb_boat` (Tag 15), Logik in 56-arc1-closed.js, +2
- `umb_yearbook_copied` → `umb_journal` (Tag 11), Logik in 57-arc1-rope.js
- `umb_yearbook_exact` → `umb_journal` (Tag 11)
- `umb_courier_index` → `umb_journal` (Tag 11), `umb_scullery` (Tag 18), Logik in 56-arc1-closed.js, Logik in 57-arc1-rope.js
<!-- GEN:END -->
