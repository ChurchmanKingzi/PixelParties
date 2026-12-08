---
id: umb_chuck_roof
title: TODO
day: 5
time: "10:30"
block: 
strand: main
duty: optional
covers: [umb_chuck_roof]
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

**Code-Szenen** (1, zusammen ~360 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_chuck_roof` — 56-arc1-closed.js:565 · ~360 Wörter

**Auslöser:**
- aufgerufen von `umb_design_class` in `umb_design_class` (Tag 5)
- aufgerufen von `umb_chuck_roof_sh` in `umb_chuck_roof_sh` (Tag 2–14)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_design_attended` ← `umb_design_class` (Tag 5)

**Entscheidungen des Spielers:**
- Auswahl
  - „"The roof looks fine from the ridge."“ → Affection chuck -1 (Pushed about Umbra House); +umb_chuck_pressed
  - „"Who's it for, when it's done?"“ → +umb_chuck_forwhom
  - „"Show me the typo."“ → Affection chuck +1 (Asked to see the typo card); +umb_chuck_typo

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_chuck_asked
- Rowan erfährt chuck_x_umbra_roof („Asked about Umbra House: "Good house. Bad roof. We're seeing to it." Who it is being done…“)

**Figuren (Anzahl Redezeilen):** chuck (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_chuck_asked` → `umb_design_class` (Tag 5), Logik in 56-arc1-closed.js
<!-- GEN:END -->
