---
id: umb_lore10_bell
title: TODO
day: 10
time: "08:40"
block: 
strand: main
duty: mandatory
covers: [umb_lore10_bell, umb_cover]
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

**Code-Szenen** (2, zusammen ~499 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_lore10_bell` — 57-arc1-rope.js:604 · ~49 Wörter
- `umb_cover` — 57-arc1-rope.js:616 · ~450 Wörter

**Auslöser:**
- Ereignis `umb_lore10_bell` → `umb_lore10_bell`, Tag 10 08:40–09:05

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_ashdown` ← `or_hall` (Tag 2); `umb_field` (Tag 13); Freetime ashdown
- `umb_rope_held` ← `umb_gorge` (Tag 8)
- `umb_viktor_wrist` ← `umb_wrist` (Tag 9)
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `umb_lore10_bell` Auswahl
  - „Go up to the Lecture Hall.“
  - „Skip it this week.“
- `umb_cover` Auswahl
  - „"He's walking the ruins field for your class, Professor."“ (nur wenn !!(s.flags || {})[k]) → +umb_covered_viktor
  - „"Infirmary, Professor. His wrist."“ (nur wenn !!umb_viktor_wrist || (s.day >= 9 && !umb_rope_held)) → +umb_covered_viktor; +umb_covered_wrist
  - „Say nothing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ashdown_first_name (`umb_cover`)
- lernt ashdown kennen (Prof. Ashdown) (`umb_cover`)
- Rowan erfährt rowan_x_covered_viktor („He covered for Viktor at the Lore roll call.“) (`umb_cover`)
- ashdown erfährt von Rowan rowan_x_covered_viktor („He covered for Viktor at the Lore roll call.“) (`umb_cover`)
- ed erfährt von Rowan rowan_x_covered_viktor („He covered for Viktor at the Lore roll call.“) (`umb_cover`)
- viktor erfährt von Rowan rowan_x_covered_viktor („He covered for Viktor at the Lore roll call.“) (`umb_cover`)
- Affection viktor +2 (Covered for me with her) — wenn !!(s.flags || {})[k] (`umb_cover`)
- umb_trust  (`umb_cover`)

**Figuren (Anzahl Redezeilen):** ashdown (6), ed (2), viktor (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ashdown_first_name` → Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js
- `umb_covered_viktor` → `umb_invite` (Tag 7–20), Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js
<!-- GEN:END -->
