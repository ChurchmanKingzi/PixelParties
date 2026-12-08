---
id: umb_pawn
title: TODO
day: 6
time: "10:00"
block: 
strand: main
duty: optional
covers: [umb_pawn]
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

**Code-Szenen** (1, zusammen ~432 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_pawn` — 56-arc1-closed.js:682 · ~432 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_yearbook_seen` ← `umb_yearbook` (Tag 4)
- `viktor_journal_seen` ← `umb_journal` (Tag 11)

**Entscheidungen des Spielers:**
- Auswahl [Option „"Whose was it?"“ › wenn !(s.flags || {})[k]]
  - „"They?"“ → +umb_ferry_stub; Rowan erfährt pawnbroker_x_four_on_the_boat („Nine years ago, two days after the date in Viktor's letter, the Umbra students who were l…“)
  - „Leave it there.“
- Auswahl
  - „"Whose was it?"“ (nur wenn !(s.flags || {})[k])
  - „Look through the card trays.“
  - „Leave.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_pawn_seen

**Figuren (Anzahl Redezeilen):** tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_ferry_stub` → `umb_journal` (Tag 11), Logik in 57-arc1-rope.js
<!-- GEN:END -->
