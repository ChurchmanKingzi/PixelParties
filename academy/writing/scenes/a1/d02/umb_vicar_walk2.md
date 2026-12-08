---
id: umb_vicar_walk2
title: TODO
day: 2-14
time: 
block: 
strand: main
duty: optional
covers: [umb_vicar_walk2]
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

**Code-Szenen** (1, zusammen ~163 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_vicar_walk2` — 56-arc1-closed.js:237 · ~163 Wörter

**Auslöser:**
- Ereignis `umb_vicar_walk2` → `umb_vicar_walk2` 07:00–07:40

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Good morning, Chancellor."“
  - „"Has the position on Umbra House moved at all?"“ (nur wenn !!(s.flags || {})[k]) → Affection vicar -1 (Asked about Umbra House twice)
  - „"What are they doing to Umbra House?"“ (nur wenn f.every(g => g(s))) → +umb_vw_asked; Rowan erfährt vicar_dislike_3 („Any mention of Umbra House by a student“); Affection vicar -1 (Asked about Umbra House)
  - „Watch her pass the north end.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_vw2

**Figuren (Anzahl Redezeilen):** vicar (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_vw2` → Logik in 56-arc1-closed.js
<!-- GEN:END -->
