---
id: first_night
title: TODO
day: 1
time: 
block: 
strand: spine
duty: mandatory
covers: [first_night]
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

**Code-Szenen** (1, zusammen ~461 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `first_night` — 14-14-day1-commons.js:1428 · ~461 Wörter

**Auslöser:**
- Ereignis `pp_first_night` → `first_night`, Tag 1
- Ereignis `pp_first_night_late` → `first_night`, Tag 1 23:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `supper_done` ← `supper_call` (Tag 1)
- $placement_r3 ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „"They did, honestly. My hands shook the whole time."“
  - „"It was fine, really. I've done harder things."“
  - „"Were you, Nathan? Scared, I mean?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt baylee_x_still_listening („When he goes completely still, he is listening.“)
- nathan, baylee bezeugen rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
- rowan, baylee bezeugen nathan_x_always_scared („He says he is scared all the time, of everything, and just does it lo…“)
- Haltung baylee→nathan +1 (Nathan admitted in the dark that he is scared all the time)
- $aff_nathan += 3
- $aff_baylee += 2
- +told_roommates_nerves
- $aff_nathan += 1
- rowan, baylee bezeugen nathan_x_far_from_home („He admits he is a bit scared: nobody here is from anywhere near where…“), nathan_3 („He is one of four brothers from Brinehaven, a harbor town, and grew u…“)
- rowan, nathan bezeugen baylee_x_cows („He has cows back home, a lot of them.“)
- $aff_nathan += 2
- Rowan erfährt nathan_x_snores („He snores like a chainsaw, "a friendly chainsaw", as his mom puts it, and warns everyone …“)
- +day1_complete

**Figuren (Anzahl Redezeilen):** nathan (13), baylee (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- $aff_nathan → `ferry_arrival` (Tag 1)
- $aff_baylee → `ferry_arrival` (Tag 1)
- `day1_complete` → `sleep` (Tag 1)
<!-- GEN:END -->
