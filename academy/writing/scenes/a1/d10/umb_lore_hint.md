---
id: umb_lore_hint
title: Viktors Bett ist wieder leer
day: 10
time: "07:00"
block: Bewegung II „Rope“
strand: main
duty: skippable
thread: umbra
covers: [umb_lore_hint]
status: ok
---

# Viktors Bett ist wieder leer

## Kurzfassung
Morgen von Tag 10: Ed steht vor Bungalow 5, zwei Bleistifte hinter jedem Ohr, und meldet fröhlich, Viktors Bett sei schon wieder leer. Wenn Professor Ashdown in Lore fragt, will er „something GOOD“ sagen.

## Festgelegt
- Läuft Tag 10, 07:00–08:40, wenn Rowan in den Commons ist (und `viktor_cut_off` nicht gilt).
- Im Handgelenk-Fall: "He went to get his wrist looked at. Or that's what his note says. His note just says 'wrist'."
- Kündigt die Deckungsfrage in `umb_cover` an; Ed wird sich verplappern, wenn Rowan schweigt.

## Ton
Ed-Komik am Morgen, kurz.

## Offene Fäden
- `umb_cover` (Karte `umb_lore10_bell`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~64 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_lore_hint` — 57-arc1-rope.js:595 · ~64 Wörter

**Auslöser:**
- Ereignis `umb_lore_hint` → `umb_lore_hint`, Tag 10 07:00–08:40

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_rope_held` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- `umb_viktor_wrist` ← `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** ed (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
