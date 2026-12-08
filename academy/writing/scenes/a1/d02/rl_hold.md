---
id: rl_hold
title: TODO
day: 2
time: 
block: 
strand: spine
duty: optional
covers: [rl_hold]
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

**Code-Szenen** (1, zusammen ~667 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_hold` — 97e-rally-harbor.js:164 · ~667 Wörter

**Auslöser:**
- Platz `w_slip` (dunstan) → `rl_hold`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_dunstan` ← System 96-shipyard.js

**Entscheidungen des Spielers:**
- „Dunstan lays three cards on the trestle, squared up like planks.“ [Option „"Launch her."“ › Sieg › wenn (st(s).offer || []).length > 0]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- „The tin box sits open on the trestle.“
  - „"Launch her."“
  - „"What do I have to do again?"“
  - „"Not yet."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt dunstan kennen (Dunstan Keel) — wenn !FL(s).met_dunstan
- Rowan erfährt dunstan_1 („He has been building the same hull on the slip for twelve years.“), dunstan_habit („knocking on a plank to hear what it says“) — wenn !FL(s).met_dunstan

**Figuren (Anzahl Redezeilen):** dunstan (20), ashton (3), victoria (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
