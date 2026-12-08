---
id: umb_lamp
title: TODO
day: 8
time: "16:00"
block: 
strand: main
duty: optional
covers: [umb_lamp]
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

**Code-Szenen** (1, zusammen ~692 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_lamp` — 57-arc1-rope.js:441 · ~692 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_silas` ← `or_hall` (Tag 2); Freetime silas; System 96-jobs.js

**Entscheidungen des Spielers:**
- Auswahl
  - „Do the back as carefully as the front.“ → +umb_lamp_honest
  - „Do the front properly. The back can wait.“
- Auswahl
  - „"The front. I skimped on the back."“ → Affection silas +1 (Owned up and did the back)
  - „"All of it."“ → +umb_lied_silas; Affection silas -1 (Said it was all done)
- Auswahl
  - „Ask before you touch it.“ → Affection silas +1 (Asked first)
  - „Take it down.“
- Auswahl
  - „"Is that you, at the oars?"“
  - „"Who was he? The man in the blanket."“
  - „Put the log back exactly where it was.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt silas kennen (Mr. Grieve)
- Rowan erfährt silas_4 („He hires Commons students for honest work and pays in cash the same day.“)
- Affection silas +1 (Did the job without being checked)
- Rowan erfährt silas_x_log_north_shore („His oldest worn logbook records taking one man off the north shore forty-five years ago, …“)
- +umb_lamp_done
- Notiz silas: „Paid twelve coins for polishing the lighthouse lens, same day, counted out. Goes up the r…“

**Figuren (Anzahl Redezeilen):** silas (12)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_lied_silas` → Logik in 59-arc1-door.js
- `umb_lamp_done` → Logik in 57-arc1-rope.js, Logik in 96-jobs.js
<!-- GEN:END -->
