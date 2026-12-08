---
id: umb_mulligan
title: TODO
day: 6
time: "18:00"
block: 
strand: main
duty: optional
covers: [umb_mulligan]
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

**Code-Szenen** (1, zusammen ~629 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_mulligan` — 56-arc1-closed.js:609 · ~629 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_yearbook_seen` ← `umb_yearbook` (Tag 4)

**Entscheidungen des Spielers:**
- Auswahl [Option „Look at the jacket behind the bottles.“]
  - „"Whose jacket is that?"“ → +umb_josie_question
  - „"Did you know Professor Hale?"“ (nur wenn !!(s.flags || {})[k]) → Affection josie -2 (Asked about Hale); +umb_josie_barred
  - „Don't ask.“ → Affection josie +1 (Didn't ask)
- Auswahl
  - „"Why does he drink free?"“ → Rowan erfährt josie_x_doubles_viktor („She pours Viktor Hale's drinks on the house and tears up his tabs, and will not say why.“)
  - „Look at the jacket behind the bottles.“ → Rowan erfährt josie_dislike_6 („Anyone reaching for the jacket behind the bottles“)
  - „Take your drink down the bar and sit by Viktor.“ (nur wenn !!(s.flags || {})["met_" + id]) → Affection viktor +1 (Sat with me without talking much)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_mulligan_done
- +umb_mulligan_sign
- lernt josie kennen (Josie)
- +umb_josie_jacket_seen

**Figuren (Anzahl Redezeilen):** josie (11), viktor (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_mulligan_done` → `umb_mulligan_again` (Tag 2–14)
- `umb_mulligan_sign` → `umb_scullery` (Tag 18)
- `umb_josie_barred` → `umb_mulligan_again` (Tag 2–14), Logik in 56-arc1-closed.js
<!-- GEN:END -->
