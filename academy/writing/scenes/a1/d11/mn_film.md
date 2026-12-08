---
id: mn_film
title: TODO
day: 11
time: "19:58"
block: 
strand: spine
duty: mandatory
covers: [mn_film, mn_dark_alone, mn_walk_alone]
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

**Code-Szenen** (3, zusammen ~1476 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_film` — 54-movie-night.js:376 · ~1329 Wörter
- `mn_dark_alone` — 54-movie-night.js:843 · ~109 Wörter
- `mn_walk_alone` — 54-movie-night.js:932 · ~38 Wörter

**Auslöser:**
- Ereignis `mn_lights` → `mn_film`, Tag 11 19:58–21:30
- aufgerufen von `mn_p_marit` in `mn_marit` (Tag 11)
- aufgerufen von `mn_p_inya` in `mn_inya` (Tag 11)
- aufgerufen von `mn_p_pippa` in `mn_pippa` (Tag 11)
- aufgerufen von `mn_p_tomi` in `mn_tomi` (Tag 11)
- aufgerufen von `mn_p_bex` in `mn_bex` (Tag 11)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `mn_arrived` ← `mn_arrive` (Tag 11)
- `mn_attended` ← (Motor/Hülle oder nie gesetzt)
- `mn_bet_void` ← (Motor/Hülle oder nie gesetzt)
- `mn_film_done` ← `mn_arrive` (Tag 11)
- `mn_late` ← `mn_arrive` (Tag 11)

**Entscheidungen des Spielers:**
- `mn_film` „Quick. Where?“
  - „Front, next to Marit.“ → $mn_seat = "marit"
  - „The green sofa, next to Inya.“ → $mn_seat = "inya"
  - „By the wall, next to Pippa.“ → $mn_seat = "pippa"
  - „By the door, next to the popcorn.“ → $mn_seat = "tomi"
  - „The projector table.“ → $mn_seat = "bex"
  - „The floor at the back, alone.“ → $mn_seat = "alone"
- `mn_film` „She is not going to stop by herself.“
  - „Throw a cushion at her.“ → +mn_cushion_rowan; Affection marit +1 (Played along with her bit); Rowan erfährt marit_like_1 („Playing along with a bit, fully“)
  - „"Shh."“ → +mn_shushed; Affection marit -1 (Shushed her); Rowan erfährt marit_dislike_1 („'Calm down' and 'you're too much'“)
  - „Feed her a line: "And the parrot is the real captain!"“ → +mn_fed_line; Affection marit +1 (Gave her a good line); Rowan erfährt marit_like_2 („Being given a good line (and credit)“), marit_6 („She keeps a notebook of other people's best lines and credits them when she reuses them.“); Haltung inya→rowan -1 (Egged Ma…
  - „Let the room deal with it.“
- `mn_film` Auswahl
  - „Get up and hold the torch for her.“
  - „Stay where you are.“
- `mn_film` „The parrot. Real or not?“
  - „"Real. Nobody can fake that much contempt."“ → +mn_parrot_real
  - „"Puppet. You could see the stick."“ → +mn_parrot_fake
  - „Stay out of it.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt marit kennen (Marit Solberg) — wenn SEAT(s) === id (`mn_film`)
- lernt inya kennen (Inya Bell) — wenn SEAT(s) === id (`mn_film`)
- lernt pippa kennen (Pippa Lund) — wenn SEAT(s) === id (`mn_film`)
- lernt tomi kennen (Tomás Reyes) — wenn SEAT(s) === id (`mn_film`)
- lernt bex kennen (Bex Calloway) — wenn SEAT(s) === id (`mn_film`)
- marit erfährt von Rowan rowan_x_movie_night („He came to the first Movie Night in the Student Lounge.“) — wenn SEAT(s) === id (`mn_film`)
- inya erfährt von Rowan rowan_x_movie_night („He came to the first Movie Night in the Student Lounge.“) — wenn SEAT(s) === id (`mn_film`)
- pippa erfährt von Rowan rowan_x_movie_night („He came to the first Movie Night in the Student Lounge.“) — wenn SEAT(s) === id (`mn_film`)
- tomi erfährt von Rowan rowan_x_movie_night („He came to the first Movie Night in the Student Lounge.“) — wenn SEAT(s) === id (`mn_film`)
- bex erfährt von Rowan rowan_x_movie_night („He came to the first Movie Night in the Student Lounge.“) — wenn SEAT(s) === id (`mn_film`)
- Rowan erfährt rowan_x_movie_night („He came to the first Movie Night in the Student Lounge.“) (`mn_film`)
- Rowan erfährt marit_x_declaims („She recites and declaims aloud to anything, gulls and ferries included.“) (`mn_film`)
- Rowan und 6 Anwesende bezeugen marit_x_movie_narrates („At the first Movie Night she narrated the pirate film to the room unt…“) (`mn_film`)
- Rowan erfährt inya_x_cushion_thrower („At the first Movie Night she was the one who threw the cushion that silenced Marit.“) — wenn !mn_cushion_rowan (`mn_film`)
- Rowan erfährt inya_x_film_footwork („She heckles the sword fights in films for their footwork, under her breath.“) (`mn_film`)
- Rowan erfährt inya_7 („She grew up mostly in hotel rooms near tournaments and conventions, with a tutor and a su…“) (`mn_film`)
- Rowan erfährt bex_x_anime_refs („She makes anime references all the time, some famous and some very obscure, and does not …“), bex_x_chat_gets_it („Her stream regulars catch every reference she makes, so she takes it for granted that som…“) (`mn_film`)
- Haltung bex→inya +1 (Caught her Evangelion reference at Movie Night) (`mn_film`)
- +mn_reel_helped (`mn_film`)
- Affection bex +2 (Helped her fix the reel in the dark) (`mn_film`)
- Rowan erfährt bex_like_5 („Technical help with the rig“) (`mn_film`)
- bex erfährt von Rowan rowan_x_held_torch („He held the torch while Bex rethreaded the jammed reel at movie night.“) (`mn_film`)
- Rowan erfährt tomi_x_three_rules („His uncle's three rules: never lie about the condition, never lie about the price, and lo…“) — wenn !!mn_bet_void (`mn_film`)
- Affection tomi -1 (Tried to fix his book) — wenn !!mn_bet_void (`mn_film`)

**Figuren (Anzahl Redezeilen):** bex (6), marit (5), tomi (5), inya (3), junho (1), pippa (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `marit_6` („She keeps a notebook of other people's best lines and credits them wh…“) → Freetime marit
<!-- GEN:END -->
