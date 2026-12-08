---
id: rl_customs
title: TODO
day: 2
time: 
block: 
strand: spine
duty: optional
covers: [rl_customs]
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

**Code-Szenen** (1, zusammen ~589 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_customs` — 97g-rally-customs.js:154 · ~589 Wörter

**Auslöser:**
- Platz `w_customs` (kerensa) → `rl_customs`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_kerensa` ← System 96-shipyard.js

**Entscheidungen des Spielers:**
- Auswahl
  - „Take the papers.“
  - „"We'll come back."“
- Auswahl [wenn f(SS(s), s)]
  - „Take the second crate's papers.“
  - „"In a minute."“
- Auswahl [wenn f(SS(s), s)]
  - „Take the next crate.“
  - „"We'll come back."“
- „Three cards in brown paper, each with a weighed tag. Pick one for your rally box.“ [wenn (st(s).offer || []).length > 0]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** kerensa (20), victoria (4), ashton (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
