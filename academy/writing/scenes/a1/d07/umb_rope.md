---
id: umb_rope
title: TODO
day: 7-20
time: 
block: 
strand: main
duty: optional
covers: [umb_rope]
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

**Code-Szenen** (1, zusammen ~462 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_rope` — 57-arc1-rope.js:127 · ~462 Wörter

**Auslöser:**
- Ereignis `umb_rope_hear` → `umb_rope` 18:30–20:00, wiederholbar
- Platz `commons_beach` (viktor) → `umb_rope`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_viktor` ← `supper_call` (Tag 1); `meet_viktor` (Tag 1); `umb_inquest` (Tag 3); `umb_field` (Tag 13); +1

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'm not afraid of heights."“
  - „"What for?"“ → +umb_rope_whatfor
  - „"Ed would go."“
  - „Nod, once.“ → Affection viktor +2 (Didn't make a speech of it); +umb_rope_yes
  - „Keep walking.“
- Auswahl
  - „"Don't mind them."“
  - „"I'd rather not."“ → +umb_rope_closed
- Auswahl
  - „"I don't ask questions."“ → Affection viktor +1 (Took the rope); +umb_rope_yes
  - „"What's the other half?"“ → +umb_rope_whatfor
  - „Say nothing. Wait.“ → Affection viktor +1 (Took the rope); +umb_rope_yes
- Auswahl
  - „"No questions. I'm in."“ → Affection viktor +1 (Came back without a question); +umb_rope_yes
  - „"I'd still like to know what for."“ → +umb_rope_closed
  - „Keep walking.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt viktor kennen (Viktor Hale)
- Notiz viktor: „Asked on his porch who wasn't afraid of heights and bad at asking questions. Meeting behi…“

**Figuren (Anzahl Redezeilen):** viktor (26)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_rope_yes` → `umb_wrist` (Tag 9), Logik in 57-arc1-rope.js
- `umb_rope_closed` → Logik in 57-arc1-rope.js
<!-- GEN:END -->
