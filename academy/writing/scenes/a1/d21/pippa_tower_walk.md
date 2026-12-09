---
id: pippa_tower_walk
title: Georgie heimbringen
day: 21-22
time: "19:10"
block: 
strand: side
duty: optional
thread: romance
covers: [pippa_tower_walk]
status: neu
---

# Georgie heimbringen

## Kurzfassung
Pippa und Rowan bringen Georgie vor acht zum Spectral Tower. Unterwegs fragt Georgie ein Verb ab, an der Tür trägt Pippa sie selbst in Thandis grünes Buch ein, und Georgie lädt Rowan wieder ein: „She said yes too fast, so it's a real yes.“

## Festgelegt
- Tag 21–22, 19:10–19:40, auf dem Campus, einmal; mit Pippa-Route oder Pippa ab Bindung 2 (Friend).
- Wahl beim Verb: als Regel erklären (Georgie +1, `georgie_like_2`), sie selbst finden lassen (+1) oder „champion“ nennen (−1).
- Flag `pippa_tower_walk_done`; Fakten `georgie_x_bedtime`, `pippa_x_signs_georgie_in`.

## Ton
Alltäglich, zärtlich-komisch; Georgie trägt die Szene.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~551 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pippa_tower_walk` — 55g-victims-weave2.js:195 · ~551 Wörter

**Auslöser:**
- Ereignis `pp_pippa_tower_walk` → `pippa_tower_walk` 19:10–19:40

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Lead on."“
  - „"Not tonight. Good night, Georgie."“ → +pippa_tower_walk_done
- Auswahl
  - „"'Swam' on its own. 'Swum' needs a 'have' in front of it."“ → Rowan erfährt georgie_like_2 („Help with language homework“); Affection georgie +1 (Explained it like a rule)
  - „"What does the book say exactly?"“ → Affection georgie +1 (Let me find it myself)
  - „"Champions don't need verbs, Georgie."“ → Affection georgie -1 (Called me a champion instead)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt georgie kennen (Georgie Santa) — wenn !(s.flags || {})["met_" + id]
- Rowan erfährt georgie_x_bedtime („Her bedtime in Spectral Tower is eight o'clock, and the junior warden enforces it.“)
- Notiz pippa: „Walked Georgie up to the Spectral Tower before lights-out with Rowan, and signed her in a…“
- Notiz georgie: „Let Rowan walk her up the hill with Pippa, and told him he may come again.“
- rowan bezeugen pippa_x_signs_georgie_in („Before lights-out at eight she walks Georgie up the hill to the Tower…“)
- +pippa_tower_walk_done

**Figuren (Anzahl Redezeilen):** pippa (11), georgie (9)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `pippa_tower_walk_done` → Logik in 55g-victims-weave2.js
<!-- GEN:END -->
