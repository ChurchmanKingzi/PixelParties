---
id: umb_door
title: TODO
day: 25
time: "23:00"
block: 
strand: main
duty: optional
covers: [umb_door]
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

**Code-Szenen** (1, zusammen ~1876 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_door` — 59-arc1-door.js:336 · ~1876 Wörter

**Auslöser:**
- Platz `old_observatory` (viktor) → `umb_door`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_door_done` ← (Motor/Hülle oder nie gesetzt)
- `umb_door_night` ← (Motor/Hülle oder nie gesetzt)
- `umb_door_pact` ← `umb_star_fig` (Tag 24) [Option „"Tomorrow night. I'm coming."“ › wenn !!(s.flags || {})[k]]
- `umb_ghost_was_us` ← `umb_ghost_inside` (Tag 22)
- `umb_reached_ring` ← `umb_locks` (Tag 9) [Option „Reach for the ring.“]
- `umb_said_leave` ← `umb_star_fig` (Tag 24) [Option „"Leave it, Viktor."“]
- `umb_suggested_silas` ← `umb_star_fig` (Tag 24) [Option „"Ask Mr. Grieve. In daylight."“]
- `umb_took` ← `umb_scullery` (Tag 18) [Option „The coat hooks in the hall.“ › wenn !(s.flags || {})[k] › Opt…]

**Entscheidungen des Spielers:**
- Auswahl
  - „Put your hand on his shoulder.“ → Affection viktor +1 (Hand on the shoulder at the door)
  - „"Knock."“ → +umb_knocked
  - „"Use the bar. Now."“ → +umb_bar; Affection silas -1 (Put a bar to the door)
- Auswahl
  - „Say nothing. Stand beside him.“ → Affection viktor +2 (Stood beside him at the door); Affection silas +1 (Knows when to hold his tongue)
  - „"Mr. Grieve, he has a right to be in here."“ → +umb_spoke_for_viktor; Affection silas +1 (Spoke up for the boy); Affection viktor +1 (Spoke up for him)
  - „"We were only looking around."“ → +umb_lied_silas; +umb_door_lie; Affection silas -2 (Lied to him, at that door)
  - „"Give him the key."“ → +umb_gave_key_demand; Affection silas -1 (Told him to hand over the key)
  - „"There's a jacket missing from the hall. I took it. I'll bring it back."“ (nur wenn !!(s.flags || {})[k]) → +umb_jacket_promised; Affection silas +2 (Owned up to the jacket)
- Auswahl
  - „"Now you know he'll talk."“ → Affection viktor +1 (Pointed him at Sunday)
  - „"Are you all right?"“ → Affection viktor +1 (Asked if he was all right)
  - „Walk him to the steps of five.“ → Affection viktor +1 (Walked him home)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt silas_x_sits_in_room9 („He sits in room 9 of Umbra House some nights, the lantern turned low and his cap in his h…“)
- Rowan erfährt silas_x_knew_hale („He knew Professor Hale: "He tipped his hat to this house every morning. Made the lads lau…“)
- viktor bezeugen silas_x_knew_hale („He knew Professor Hale: "He tipped his hat to this house every mornin…“), silas_x_sits_in_room9 („He sits in room 9 of Umbra House some nights, the lantern turned low …“)
- Rowan erfährt viktor_x_drawing_room9 („A crayon drawing he made at nine, a man with a shovel, signed VIKTOR, hangs over the desk…“)
- silas bezeugen viktor_x_drawing_room9 („A crayon drawing he made at nine, a man with a shovel, signed VIKTOR,…“)
- Rowan erfährt rowan_x_room9_threshold („He stood at the threshold of room 9 in Umbra House with Viktor while Mr. Grieve sat insid…“)
- +umb_sunday
- Rowan erfährt silas_x_sunday („He told Viktor to come to the lighthouse on Sunday, after he has wound the clock, and to …“)
- viktor bezeugen silas_x_sunday („He told Viktor to come to the lighthouse on Sunday, after he has woun…“)
- Notiz silas: „Sat in room 9 of Umbra House with the lamp low. Asked you and Viktor to the lighthouse on…“
- Notiz viktor: „A drawing he made at nine hangs over the desk in room 9.“
- Rowan erfährt viktor_x_everyone_knew („After room 9: "He knew on the quay. Everyone on this island knew but me."“)

**Figuren (Anzahl Redezeilen):** silas (24), viktor (15)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_knocked` → Logik in 59-arc1-door.js
- `umb_lied_silas` → Logik in 59-arc1-door.js
<!-- GEN:END -->
