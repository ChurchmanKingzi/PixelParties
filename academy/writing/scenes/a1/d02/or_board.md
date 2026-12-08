---
id: or_board
title: TODO
day: 2
time: "07:30"
block: 
strand: spine
duty: mandatory
covers: [or_board]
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

**Code-Szenen** (1, zusammen ~699 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_board` — 50-orientation.js:277 · ~699 Wörter

**Auslöser:**
- Ereignis `or_board` → `or_board`, Tag 2 07:30–08:05
- aufgerufen von `day2_breakfast` in `day2_morning` (Tag 2)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Find Nathan's line for him.“ (nur wenn !!s.flags["met_" + id]) → Affection nathan +1 (Read the board for him); Notiz nathan: „Couldn't look at the ladder board himself on the first morning; you read his line for him.“
  - „Look for Magnus's line.“ (nur wenn !!s.flags["met_" + id]) → Rowan erfährt magnus_x_board_clatter („He wants to be the reason the ladder board on the Quad clatters.“)
  - „Look at line one for a while.“
  - „Read the rows around your own.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +or_board_seen
- Rowan erfährt nathan_x_cant_look („He cannot bear to look at his own ladder position and sends Rowan to look for him.“)
- Rowan erfährt silas_x_bell_fast („He sets the campus bell, which has run two minutes fast for thirty years; nobody has aske…“) — wenn !!s.flags["met_" + id]
- Rowan erfährt lilia_x_board_gap („On the ladder board her name stands alone at number one, with a gap one row deep under it…“)
- rowan, jessica, magnus, zeynep bezeugen georgie_x_stared_at („She hates being stared at; when the board clattered her name first on…“), georgie_x_hides_behind_jessica („When the board clattered her name first, Georgie stepped behind Jessi…“)
- Rowan erfährt georgie_x_hides_behind_jessica („When the board clattered her name first, Georgie stepped behind Jessica; Jessica was hono…“) — wenn !!s.flags["met_" + id]

**Figuren (Anzahl Redezeilen):** magnus (5), nathan (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `or_board_seen` → `or_season` (Tag 2)
<!-- GEN:END -->
