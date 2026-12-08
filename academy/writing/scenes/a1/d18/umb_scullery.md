---
id: umb_scullery
title: TODO
day: 18
time: "22:30"
block: 
strand: main
duty: optional
covers: [umb_scullery]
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

**Code-Szenen** (1, zusammen ~1795 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_scullery` — 58-arc1-inside.js:385 · ~1795 Wörter

**Auslöser:**
- Ereignis `umb_sc_go` → `umb_scullery` 22:00–23:20, wiederholbar
- aufgerufen von `umb_sc_leave` in `umb_sc_leave` (Tag 15–23)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_courier_index` ← `umb_yearbook` (Tag 4)
- `umb_fence_cut_seen` ← `umb_fence` (Tag 4) [Option „Walk the fence line.“ › wenn !(s.flags || {})[k]]
- `umb_mulligan_sign` ← `umb_mulligan` (Tag 6)

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'll keep watch."“ → +umb_lookout
  - „"I'm coming in."“
- Auswahl [Option „The kitchen wall.“ › wenn !(s.flags || {})[k] › wenn !!(s.flags || {})[k]]
  - „"J. Hart. The sign over the Mulligan says J. Hart."“ → Rowan erfährt josie_x_umbra_first_year („The Umbra House kitchen rota, stopped nine years ago, has one name on it, four days runni…“); +umb_sc_jhart; Affection viktor +1 (Made the connection, quietly)
  - „Keep it to yourself for now.“
- Auswahl [Option „The coat hooks in the hall.“ › wenn !(s.flags || {})[k]]
  - „Take one of the jackets down.“ → +umb_took; Affection viktor -2 (Took a jacket off its hook)
  - „Leave them where they are.“
- Auswahl [Option „The duel room.“ › wenn !(s.flags || {})[k]]
  - „Read the board. Who was winning?“
  - „Don't even lean over it.“
- Auswahl
  - „The kitchen wall.“ (nur wenn !(s.flags || {})[k]) → +umb_sc_k; +umb_sc_rota_seen
  - „The common room.“ (nur wenn !(s.flags || {})[k]) → +umb_sc_c
  - „The coat hooks in the hall.“ (nur wenn !(s.flags || {})[k]) → +umb_sc_h
  - „The duel room.“ (nur wenn !(s.flags || {})[k]) → +umb_sc_d
  - „Go upstairs.“
- Auswahl
  - „"Lift it off its hinges."“ (nur wenn !(s.flags || {})[k]) → +umb_sc_hinge; +umb_hinges_oiled
  - „"Who has the key?"“ (nur wenn !(s.flags || {})[k]) → +umb_sc_key
  - „Put your hand on the pale patch.“ (nur wenn !(s.flags || {})[k]) → +umb_sc_palm
  - „"Leave it. For tonight."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_sc_done
- Rowan erfährt viktor_x_scullery („He gets into Umbra House by a loose scullery shutter behind the house, through a gap in t…“)
- Affection viktor +1 (Kept watch)
- +umbra_entered
- Rowan erfährt rowan_x_inside_umbra („He has been inside Umbra House.“)
- viktor erfährt von Rowan rowan_x_inside_umbra („He has been inside Umbra House.“)
- +umb_saw_room9_door

**Figuren (Anzahl Redezeilen):** viktor (17)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_sc_done` → Logik in 58-arc1-inside.js
- `umb_lookout` → `umb_ghost_watch` (Tag 22), `umb_star_fig` (Tag 24), `umb_hearing` (Tag 9), Logik in 58-arc1-inside.js, Logik in 59-arc1-door.js
- `umbra_entered` → `umb_ed_two` (Tag 16), `umb_ghost_watch` (Tag 22), `umb_star_fig` (Tag 24), `umb_hearing` (Tag 9), Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js, +1
- `umb_took` → `umb_door` (Tag 25)
- `umb_saw_room9_door` → `umb_star_fig` (Tag 24)
- `umb_hinges_oiled` → `umb_star_fig` (Tag 24)
<!-- GEN:END -->
