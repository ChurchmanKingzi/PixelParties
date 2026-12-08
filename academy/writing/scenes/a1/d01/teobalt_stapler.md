---
id: teobalt_stapler
title: TODO
day: 1
time: "08:00"
block: 
strand: spine
duty: optional
covers: [teobalt_stapler]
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

**Code-Szenen** (1, zusammen ~305 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `teobalt_stapler` — 37-bridge.js:1015 · ~305 Wörter

**Auslöser:**
- aufgerufen von `ferry_teobalt` in `meet_teobalt` (Tag 1)
- aufgerufen von `teobalt_list` in `meet_teobalt` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `teobalt_list_told` ← `meet_teobalt` (Tag 1)

**Entscheidungen des Spielers:**
- Auswahl
  - „"It was behind a duffel in the lounge. With a sock."“
  - „"It says to staple nothing. I stapled nothing."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_stapler („He lost a stapler stenciled with his name on the ferry and drew up a list of suspects.“)
- Rowan erfährt teobalt_x_tuba („An unclaimed tuba in the ferry's luggage cage worried him; he meant to carry it up himsel…“) — wenn !chat_teobalt_1 && teobalt_list_told
- Rowan erfährt teobalt_x_tuba („An unclaimed tuba in the ferry's luggage cage worried him; he meant to carry it up himsel…“) — wenn !chat_teobalt_1 && !teobalt_list_told
- +stapler_returned
- +teobalt_tuba_quest
- Notiz teobalt: „Somebody boarded with a tuba that nobody has claimed. He would like its owner found.“
- Affection teobalt +4 (Returned his stapler)

**Figuren (Anzahl Redezeilen):** teobalt (11)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `stapler_returned` → `meet_teobalt` (Tag 1), Freetime teobalt
- `teobalt_tuba_quest` → `meet_teobalt` (Tag 1), Freetime teobalt
<!-- GEN:END -->
