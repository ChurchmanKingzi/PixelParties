---
id: rl_arcade
title: TODO
day: 2
time: 
block: 
strand: spine
duty: optional
covers: [rl_arcade]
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

**Code-Szenen** (1, zusammen ~905 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_arcade` — 97c-rally-arcade.js:67 · ~905 Wörter

**Auslöser:**
- Platz `arcade` (gus) → `rl_arcade`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_gus` ← System 94-town-d.js

**Entscheidungen des Spielers:**
- „Marble Run: three puzzles, one turn each.“
  - „Step up to the cabinet.“
  - „Not yet.“
- „(The card game isn't connected here.)“ [wenn LAST(s) === "" || LAST(s) === "nobridge"]
  - „Count this stage as solved.“
  - „Count it as missed.“
- Auswahl
  - „Try that stage again.“
  - „Leave it for now. There are other stations.“
- „Gus also has a shoebox of first-edition prizes behind the counter. One goes in your rally box.“ [wenn (st(s).offer || []).length > 0]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt gus kennen (Gus Pallino) — wenn !(s.flags || {}).met_gus

**Figuren (Anzahl Redezeilen):** gus (21), victoria (4), ashton (3), wynn (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
