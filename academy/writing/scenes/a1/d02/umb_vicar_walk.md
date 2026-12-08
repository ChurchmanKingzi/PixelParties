---
id: umb_vicar_walk
title: TODO
day: 2-14
time: 
block: 
strand: main
duty: optional
covers: [umb_vicar_walk]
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

**Code-Szenen** (1, zusammen ~290 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_vicar_walk` — 56-arc1-closed.js:210 · ~290 Wörter

**Auslöser:**
- Ereignis `umb_vicar_walk` → `umb_vicar_walk` 07:00–07:40

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_vicar` ← `ferry_docks` (Tag 1)
- weiß `tavita_x_umbra` („On the orientation tour he pointed out Umbra House on the north ridge…“) ← `or_tour_stations` (Tag 2)
- weiß `vicar_x_umbra_closed` („She told the first-years that Umbra House on the north ridge is close…“) ← `or_hall` (Tag 2)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Good morning, Chancellor."“
  - „"What are they doing to Umbra House?"“ (nur wenn !!(s.flags || {}).or_umbra_seen || KNOWS(s, "tavita_x_umbra") || KNOWS(s, "vicar_x_umbra_closed")) → +umb_vw_asked; Rowan erfährt vicar_dislike_3 („Any mention of Umbra House by a student“); Affection vicar -1 (Asked about Umbra House)
  - „Say nothing. Just watch her go.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_vw1
- Rowan erfährt vicar_7 („There is one building on campus she never looks at when she passes it.“)
- Notiz vicar: „Walks the Quad at seven with a notebook, writing down every cracked flagstone. Never look…“ — wenn !!(s.flags || {})["met_" + id]

**Figuren (Anzahl Redezeilen):** vicar (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_vw1` → Logik in 56-arc1-closed.js
<!-- GEN:END -->
