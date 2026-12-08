---
id: sleep
title: TODO
day: 1
time: 
block: 
strand: frame
duty: mandatory
covers: [sleep]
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

**Code-Szenen** (1, zusammen ~379 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sleep` — 45-days.js:82 · ~379 Wörter

**Auslöser:**
- Ereignis `pp_day1_bed` → `sleep`, Tag 1
- Ereignis `pp_late_sleep` → `sleep`, wiederholbar
- aufgerufen von `go_to_bed` in `go_to_bed` (täglich)
- aufgerufen von `tod_night_hook` in `tod_night_hook` (täglich)
- aufgerufen von `date_after_fiona` in `date_fiona` (Tag 5)
- aufgerufen von `ff_late` in `ff_late` (Tag 12)
- aufgerufen von `ff_walk` in `ff_late` (Tag 12)
- aufgerufen von `ff_door_fail` in `ff_late` (Tag 12)
- aufgerufen von `umb_gorge` in `umb_gorge` (Tag 8)
- aufgerufen von `umb_second_walk` in `umb_second_walk` (Tag 9)
- aufgerufen von `umb_ruins_night` in `umb_ruins_night` (Tag 15)
- aufgerufen von `umb_scullery` in `umb_scullery` (Tag 18)
- aufgerufen von `umb_ghost_inside` in `umb_ghost_inside` (Tag 22)
- aufgerufen von `umb_door` in `umb_door` (Tag 25)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `day1_complete` ← `first_night` (Tag 1)
- `pp_day2_note` ← `day2_morning` (Tag 2)
- `tod_attended` ← `tod_night` (Tag 3)
- `tod_invited` ← `tod_invite` (Tag 3); `tod_invite_found` (Tag 3)
- `umb_rope_held` ← `umb_gorge` (Tag 8)
- `umb_viktor_wrist` ← `umb_wrist` (Tag 9)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt nathan_2 („He snores, leaves wet towels on other people's beds and eats in his.“) — wenn pp_day2_note && s.day >= 2 && s.day % 3 === 0
- umb_night 
- Rowan erfährt baylee_2 („He fixes things around the Commons without being asked and gets embarrassed if thanked.“) — wenn s.day === TOD_DAY && !tod_invited
- Rowan erfährt nathan_x_cant_look („He cannot bear to look at his own ladder position and sends Rowan to look for him.“) — wenn s.day === 12
- Rowan erfährt baylee_1 („He gets up at half past four every morning because he never learned how not to.“) — wenn !tfMorning(s) && !DAYNOTE(s) && s.day % 3 === 0
- Rowan erfährt baylee_x_leaves_coffee („Some mornings he leaves a mug of coffee on Rowan's trunk, never by accident.“) — wenn !tfMorning(s) && !DAYNOTE(s) && s.day % 3 === 1

**Figuren (Anzahl Redezeilen):** nathan (4), baylee (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `baylee_1` („He gets up at half past four every morning because he never learned h…“) → Freetime baylee
<!-- GEN:END -->
