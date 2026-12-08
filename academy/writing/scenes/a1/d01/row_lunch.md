---
id: row_lunch
title: TODO
day: 1
time: "11:30"
block: 
strand: spine
duty: optional
covers: [row_lunch]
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

**Code-Szenen** (1, zusammen ~218 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `row_lunch` — 14-14-day1-commons.js:68 · ~218 Wörter

**Auslöser:**
- aufgerufen von `isle_odalys` in `meet_odalys` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt odalys_4 („She sings while she cooks and expects harmony from whoever is peeling.“)
- Rowan erfährt odalys_x_house_rules („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet from ten, and if you …“), odalys_dislike_1 („Skipped meals“)
- Rowan erfährt odalys_dislike_3 („Snobbery about the Commons“), odalys_5 („She has been warden for all twelve years and remembers every student who came through.“)
- +had_lunch
- $aff_odalys += 3

**Figuren (Anzahl Redezeilen):** odalys (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `odalys_x_house_rules` („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet f…“) → `meet_viktor` (Tag 1)
- `had_lunch` → `meet_odalys` (Tag 1), Freetime camille, Logik in 00-world.js
<!-- GEN:END -->
