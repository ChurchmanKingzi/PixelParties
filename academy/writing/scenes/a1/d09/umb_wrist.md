---
id: umb_wrist
title: TODO
day: 9
time: "07:00"
block: 
strand: main
duty: optional
covers: [umb_wrist]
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

**Code-Szenen** (1, zusammen ~300 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_wrist` — 57-arc1-rope.js:375 · ~300 Wörter

**Auslöser:**
- Ereignis `umb_wrist` → `umb_wrist` 07:00–11:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_rope_stood_up` ← `umb_gorge` (Tag 8) [Option „Let it go.“]
- `umb_rope_yes` ← `umb_rope` (Tag 7–20) [Option „Nod, once.“]; `umb_rope` (Tag 7–20) [Option „"I don't ask questions."“]; `umb_rope` (Tag 7–20) [Option „Say nothing. Wait.“]; `umb_rope` (Tag 7–20) [Option „"No questions. I'm in."“]

**Entscheidungen des Spielers:**
- Auswahl
  - „"Fell out of bed. Sure."“
  - „Pick up the cards that went under the bench.“ → Affection viktor +1 (Picked up the cards)
  - „Leave him to it.“
- Auswahl
  - „"I'm sorry. I should have been there."“ → Affection viktor -1 (Stood me up at the gorge)
  - „Say nothing.“ → Affection viktor -2 (Stood me up at the gorge)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_wrist_seen
- +umb_viktor_wrist
- Haltung tomi→viktor +1 (Paid up without complaint)
- Rowan erfährt viktor_x_sprained_wrist („In the second week he turned up with his left wrist strapped and said he fell out of bed;…“)
- Notiz viktor: „Turned up in the second week with his left wrist strapped; says he fell out of bed. Lost …“

**Figuren (Anzahl Redezeilen):** viktor (5), ed (1), tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_wrist_seen` → Logik in 57-arc1-rope.js
- `umb_viktor_wrist` → `sleep` (Tag 1), `umb_lore_hint` (Tag 10), `umb_lore10_bell` (Tag 10), `umb_invite` (Tag 7–20), `umb_field` (Tag 13), Logik in 57-arc1-rope.js
<!-- GEN:END -->
