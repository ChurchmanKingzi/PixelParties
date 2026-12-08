---
id: chal_freddie
title: TODO
day: 1
time: "10:40"
block: 
strand: spine
duty: optional
covers: [chal_freddie]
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

**Code-Szenen** (1, zusammen ~176 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `chal_freddie` — 46-isle-challenge.js:352 · ~176 Wörter

**Auslöser:**
- aufgerufen von `isle_freddie` in `isle_freddie` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `flag_freddie_game` ← `ferry_freddie` (Tag 1)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt freddie_x_always_in_sea („She is practically never out of the sea.“)
- Rowan erfährt freddie_x_thinks_underwater („She says she thinks best underwater.“) — wenn flag_freddie_game
- Affection freddie +1 (Played on the wet sand) — Sieg
- Notiz freddie: „Lost a game to you on the island, before the placements.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i)
- Affection freddie +2 (Agreed to hold it) — Niederlage
- Notiz freddie: „Beat you in a game on the island, before the placements.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i)
- +chal_freddie_done
- +chal_freddie_no

**Figuren (Anzahl Redezeilen):** freddie (8)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
