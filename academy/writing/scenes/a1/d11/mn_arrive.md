---
id: mn_arrive
title: TODO
day: 11
time: "19:00"
block: 
strand: spine
duty: mandatory
covers: [mn_arrive]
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

**Code-Szenen** (1, zusammen ~641 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_arrive` — 54-movie-night.js:116 · ~641 Wörter

**Auslöser:**
- Ereignis `mn_enter` → `mn_arrive`, Tag 11 19:00–21:50

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Hold the chair and take the cord.“ → lernt bex kennen (Bex Calloway); Rowan erfährt bex_1 („She runs the campus stream 'The Top Deck' and half the island watches it nightly.“), bex_x_projector („She runs the old projector at movie night herself and can rethread a jammed reel in the d…“); Affecti…
  - „"Seats from half past, the flyer said?"“ → lernt bex kennen (Bex Calloway); Rowan erfährt bex_x_projector („She runs the old projector at movie night herself and can rethread a jammed reel in the d…“)
- Auswahl
  - „Sit on the edge of the projector table.“ → $mn_seat = "bex"
  - „Sit by the door, next to the popcorn.“ → $mn_seat = "tomi"
  - „Take the floor at the back, on your own.“ → $mn_seat = "alone"

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +mn_arrived
- +mn_early
- Rowan erfährt bex_habit („'BREAKING:' before a piece of gossip“)
- +mn_late
- +mn_tail
- +mn_film_done

**Figuren (Anzahl Redezeilen):** bex (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `mn_arrived` → `mn_film` (Tag 11)
- `mn_late` → `mn_film` (Tag 11)
- `mn_film_done` → `mn_tomi` (Tag 11), `mn_film` (Tag 11), Logik in 54-movie-night.js
<!-- GEN:END -->
