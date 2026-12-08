---
id: rl_kids
title: TODO
day: 2
time: 
block: 
strand: spine
duty: optional
covers: [rl_kids]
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

**Code-Szenen** (1, zusammen ~915 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_kids` — 97d-rally-kids.js:57 · ~915 Wörter

**Auslöser:**
- Platz `harbor` (leo) → `rl_kids`
- Platz `harbor` (luz) → `rl_kids`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Sit down at the crate.“
  - „Not yet.“
- „(The card game isn't connected here.)“ [wenn LAST(s) === "" || LAST(s) === "nobridge"]
  - „Count the round as won.“
  - „Count it as lost.“
- Auswahl
  - „Again.“
  - „Leave it for now. There are other stations.“
- „The twins insist on a prize from their binders, too. Nothing shiny, Luz says firmly. Pick one for your rally box.“ [wenn (st(s).offer || []).length > 0]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt leo kennen (Leo Ruiz) — wenn !MET_(s, "leo")
- lernt luz kennen (Luz Ruiz) — wenn !MET_(s, "luz")

**Figuren (Anzahl Redezeilen):** luz (26), leo (15), ashton (4), victoria (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
