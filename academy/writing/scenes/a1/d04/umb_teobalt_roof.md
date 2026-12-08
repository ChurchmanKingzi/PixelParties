---
id: umb_teobalt_roof
title: TODO
day: 4
time: "14:00"
block: 
strand: main
duty: optional
covers: [umb_teobalt_roof]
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

**Code-Szenen** (1, zusammen ~150 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_teobalt_roof` — 56-arc1-closed.js:366 · ~150 Wörter

**Auslöser:**
- aufgerufen von `umb_fence` in `umb_fence` (Tag 4)
- aufgerufen von `umb_fence_teobalt` in `umb_fence_teobalt` (Tag 2–14)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `teobalt_x_rarity_houses` („He noticed that the houses are named up the rarity table, Commons, Ra…“) ← `or_tour_stations` (Tag 2) [wenn !!V(s, "ort_rh_wait")]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_measured_umbra („He measured Umbra House's roofline with a pencil at arm's length, three ways: level.“)
- Rowan erfährt teobalt_x_rarity_houses („He noticed that the houses are named up the rarity table, Commons, Rare, Spectral, Umbra,…“) — wenn !f(s)
- Rowan erfährt teobalt_x_unexplained_list („He keeps a list of everything nobody at the Academy has explained yet; at the top, that n…“)
- Notiz teobalt: „Measured Umbra House's roofline three ways with a pencil at arm's length: level, level, l…“ — wenn !!(s.flags || {})["met_" + id]

**Figuren (Anzahl Redezeilen):** teobalt (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `teobalt_x_measured_umbra` („He measured Umbra House's roofline with a pencil at arm's length, thr…“) → `umb_fence_teobalt` (Tag 2–14)
<!-- GEN:END -->
