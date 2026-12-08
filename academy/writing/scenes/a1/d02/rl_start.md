---
id: rl_start
title: TODO
day: 2
time: "15:50"
block: 
strand: spine
duty: mandatory
covers: [rl_start]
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

**Code-Szenen** (1, zusammen ~1875 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_start` — 97t-rally-teams.js:235 · ~1875 Wörter

**Auslöser:**
- Ereignis `rl_start` → `rl_start`, Tag 2 15:50–23:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_ashton` ← (Motor/Hülle oder nie gesetzt)
- `follow_victoria` ← (Motor/Hülle oder nie gesetzt)
- `rl_started` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'm in. Let's win it."“ → Affection inya +1 (Said we'd win it together)
  - „"It's a town rally, Inya. It's meant to be fun."“
  - „"Isn't it drawn by lot?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +rl_notice
- +rl_inya_pickup
- lernt augustin kennen (Augustin Pelletier)
- lernt ashton kennen (Ashton Beaumont-Lyle) — wenn KN(s, id) === n
- lernt victoria kennen (Victoria Capulet) — wenn KN(s, id) === n
- lernt tomi kennen (Tomás "Tomi" Reyes) — wenn !MT(s, id)

**Figuren (Anzahl Redezeilen):** augustin (13), inya (9), ashton (7), victoria (7), petra (3), tomi (3), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `rl_notice` → Logik in 97-rally.js
- `rl_inya_pickup` → Logik in 97t-rally-teams.js
<!-- GEN:END -->
