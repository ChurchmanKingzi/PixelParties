---
id: sunfred_gull
title: Die Möwe
day: 21-26
time: "17:00"
block: 
strand: side
duty: optional
covers: [sunfred_gull]
status: neu
---

# Die Möwe

## Kurzfassung
Das Zählen ist Alltag geworden: 350 s, Sunny sagt 345. Freddie hat Sunny als Karte gezeichnet, als Möwe, die laut ist, alles zählt und Pommes klaut („a safety chip“). Auf Sunnys Route verrät Freddie, dass Sunny dauernd von Rowan redet.

## Festgelegt
- Tag 21–26, 17:00–18:00, dieselben Plätze; nach `sunfred_count`, nicht am Tag eines Sunny-Routenschritts; einmal.
- Möwen-Karte: zählt jede Creature auf dem Brett, laut, jeden Zug; fehlt eine, steht das Spiel still. Kosten: eine Pfeife.
- Fragen, was die Karte tut: Freddie +1 (`freddie_like_6`). „More of a dolphin“: Sunny +1. Gehen: Ende.
- Mit Sunny-Route ab `sunny_step` 4 erzählt Freddie von den sieben Metern („told me four times“), vorher von den „very fond bubbles“.
- Fakt `freddie_x_gull_card`.

## Ton
Leicht, Wortgefecht; die Freundschaft ist selbstverständlich geworden, kurz vor Tag 26.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~285 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sunfred_gull` — 43c-freetime-duos.js:423 · ~285 Wörter

**Auslöser:**
- Platz `commons_beach` (sunny) → `sunfred_gull`
- Platz `commons_beach` (freddie) → `sunfred_gull`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"What does the gull card do?"“ → Rowan erfährt freddie_like_6 („Being asked what a creature would do as a card“); Affection freddie +1 (Asked what the card does)
  - „"She's more of a dolphin."“ → Affection sunny +1 (Took my side against the gull)
  - „Leave them to their argument.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt freddie_x_gull_card („She has drawn Sunny as a card: a gull that counts every Creature on the board, out loud, …“)
- Notiz freddie: „Has drawn Sunny as a card: a gull that counts every Creature on the board, out loud, ever…“
- Notiz sunny: „Still counts Freddie's dives before supper, and still rounds down. Freddie has drawn her …“

**Figuren (Anzahl Redezeilen):** freddie (8), sunny (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
