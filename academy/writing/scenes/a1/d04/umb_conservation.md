---
id: umb_conservation
title: TODO
day: 4
time: "14:00"
block: 
strand: main
duty: optional
covers: [umb_conservation, umb_tariq]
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

**Code-Szenen** (2, zusammen ~318 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_conservation` — 56-arc1-closed.js:457 · ~135 Wörter
- `umb_tariq` — 56-arc1-closed.js:471 · ~183 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `umb_tariq` Auswahl
  - „"Who asked for it last?"“ → Rowan erfährt tariq_3 („He notices when anything in the archive has been moved, borrowed or put back wrong.“); +umb_tariq_last
  - „"Thanks. I'll leave it in conservation, then."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_catalog_seen (`umb_conservation`)
- lernt tariq kennen (Tariq) (`umb_tariq`)
- Rowan erfährt tariq_x_conservation („He says A. Hale's survey report has been "in conservation" for nine years.“) (`umb_tariq`)
- +umb_tariq_told (`umb_tariq`)

**Figuren (Anzahl Redezeilen):** tariq (6), shirin (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_catalog_seen` → Logik in 56-arc1-closed.js
- `umb_tariq_told` → `umb_ashdown_after` (Tag 17), Logik in 56-arc1-closed.js, Logik in 58-arc1-inside.js
<!-- GEN:END -->
