---
id: meet_odalys
title: TODO
day: 1
time: "11:00"
block: 
strand: character
duty: optional
covers: [isle_odalys, chal_odalys]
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

**Code-Szenen** (2, zusammen ~154 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `isle_odalys` — 40-island.js:36 · ~88 Wörter
- `chal_odalys` — 46-isle-challenge.js:384 · ~66 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `had_lunch` ← `row_lunch` (Tag 1)

**Entscheidungen des Spielers:**
- `isle_odalys` Auswahl
  - „Sit down and peel.“ → Rowan erfährt odalys_4 („She sings while she cooks and expects harmony from whoever is peeling.“); +isle_odalys_peeled
  - „Ask whether she plays cards.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „"Six o'clock. I'll be there."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +isle_odalys_asked (`isle_odalys`)
- Rowan erfährt odalys_3 („The wooden spoon is for stirring, pointing and, in theory, discipline.“) (`isle_odalys`)
- Rowan erfährt odalys_habit („'mijo' or 'mija' for whoever is in front of her“), odalys_2 („She knows who has not eaten, who has not slept and who has been crying.“) (`isle_odalys`)
- Rowan erfährt odalys_x_dominoes („She plays dominoes, not cards, and wins, and nobody asks how.“) (`chal_odalys`)
- Notiz odalys: „Plays dominoes, not cards, and wins.“ (`chal_odalys`)
- +chal_odalys_no (`chal_odalys`)

**Figuren (Anzahl Redezeilen):** odalys (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
