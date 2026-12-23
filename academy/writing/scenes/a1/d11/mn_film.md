---
id: mn_film
title: Der Piratenfilm
day: 11
time: "20:00"
block: Movie Night
strand: spine
duty: skippable
thread: movie-night
covers: [mn_film, mn_dark_alone, mn_walk_alone]
status: ok
---

# Der Piratenfilm

## Kurzfassung
Licht aus: ein schwarz-weißer Piratenfilm mit Modellschiff. Marit kommentiert, bis ein Kissen sie trifft (von Rowan oder von Inya), die Rolle springt und Bex braucht eine Taschenlampe, dann folgt die stille Szene neben dem gewählten Sitznachbarn. Zum Schluss Tomis Wette, der Streit um den Papagei und der Heimweg; wer allein hinten saß, genießt es, dass niemand etwas von ihm will.

## Festgelegt
- Ohne vorherige Wahl fragt die Szene beim Lichtausgehen „Quick. Where?“: Marit (vorn auf dem Boden), Inya (grünes Sofa), Pippa (Wand), Tomi (Tür), Bex (Projektortisch), allein (hinten). Gewählt wird `mn_seat`; außer bei „allein“ dauerhaft `mn_seat_<id>`. Der Nachbar stellt sich vor, falls unbekannt (Marit Solberg, Inya Bell „Bungalow three“, Pippa Lund „Rare Hall“, Tomás Reyes, Bex Calloway) und weiß `rowan_x_movie_night`. Setzt `mn_film_done`, `mn_attended`.
- Film (auf jedem Pfad): Totenkopfflagge, Trompeten, ein Modellschiff in einer Badewanne; Kapitän ein Schurke, die Heldin bekommt am Ende das Schiff, der Held die Heldin „or possibly the parrot“. Der Koch geht mit der Kombüse unter.
- Nur wer rechtzeitig kam: Marit steht vorn auf und kommentiert („*BEHOLD!* The year: unspecified! The sea: cardboard!“; `marit_x_movie_narrates`, Zeugen u. a. Inya, Pippa, Tomi, Bex, Jun-ho, Mikoto). Rowan wirft das Kissen (`mn_cushion_rowan`, Marit +1: „*SLAIN!* By a CUSHION!“), sagt „Shh.“ (`mn_shushed`, Marit −1, `marit_dislike_1`), liefert ihr „And the parrot is the real captain!“ (`mn_fed_line`, Marit +1, `marit_6`: sie notiert die Zeile mit „Credit: Vance“; sitzt er bei Inya, Inya-Haltung −1, „Rude.“) oder lässt den Raum machen. Wirft Rowan nicht, trifft nach der Hafenausfahrt ein Kissen vom grünen Sofa: Inya ist die Werferin (`inya_x_cushion_thrower`); sitzt er bei ihr und kennt die Ringe vom Night Market (`nm_rings`): „Wrist. Not shoulder. I told you at the rings.“
- Auf jedem Pfad: Jun-ho zählt Kanonen (14, später 19 ohne Nachladen); Inya sagt bei jedem Fechtkampf „Footwork“ (`inya_x_film_footwork`); ab sf_stage 2 flüstert Fiona „Now: the coat“. Die Rolle springt; Bex: „Pattern blue. Everybody stay in your seats.“ Inya: „Pattern blue's an Angel. … Grew up in convention hotels.“ (`inya_7`); kennt Rowan `inya_7` schon (Truth or Dare), sagt sie nur „That's worse.“ und Rowan erinnert sich an die Hotels; Bex mag Inya dafür (Haltung +1). Hält Rowan die Taschenlampe (`mn_reel_helped`; automatisch, wenn er bei Bex sitzt) → Bex +2, Bex weiß `rowan_x_held_torch`.
- Allein hinten (`mn_dark_alone`): „This is the first time since the ferry I've sat in a room full of people and nobody wanted anything from me.“ Heimweg allein über den Quad.
- Tomis Buch (`mn_bet` aus `mn_tomi`): 1 = „vor der Hafenausfahrt“, 2 = „danach“. Wettet Rowan „vor“ und wirft dann selbst, ist die Wette ungültig (`mn_bet_void`, 10 SC zurück, Tomi −1, `tomi_x_three_rules`: „You don't back a horse and then shoot it.“). „Danach“ ohne eigenen Wurf: 15 SC. „Danach“ mit eigenem Wurf oder „vor“ ohne: das Buch behält die zehn.
- Papagei echt (`mn_parrot_real`) oder Puppe (`mn_parrot_fake`, Marit vom Boden: „*Heresy!*“); Jun-ho hält ihn für echt. Bex: „Movie night runs every other Thursday, and I remember faces.“

## Ton
Gemütliches, lautes Gemeinschaftskino mit vielen kleinen Pointen; Marit und Bex tragen den Saal, die eigentliche Szene ist die leise im Dunkeln.

## Offene Fäden
- Nächste Movie Night „every other Thursday“ (siehe Bericht zu Tag 30).
- Der Papagei-Streit als Running Gag; Jun-hos Kanonen „which I will be putting in writing“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1572 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_film` — 54-movie-night.js:416 · ~1425 Wörter
- `mn_dark_alone` — 54-movie-night.js:957 · ~109 Wörter
- `mn_walk_alone` — 54-movie-night.js:1086 · ~38 Wörter

**Auslöser:**
- Ereignis `mn_lights` → `mn_film`, Tag 11 19:58–21:30
- aufgerufen von `mn_p_marit` in `mn_marit` (Tag 11, „Neben Marit im Kino“)
- aufgerufen von `mn_p_inya` in `mn_inya` (Tag 11, „Neben Inya im Kino“)
- aufgerufen von `mn_p_pippa` in `mn_pippa` (Tag 11, „Neben Pippa im Kino“)
- aufgerufen von `mn_p_tomi` in `mn_tomi` (Tag 11, „Neben Tomi im Kino“)
- aufgerufen von `mn_p_bex` in `mn_bex` (Tag 11, „Neben Bex am Projektor“)
- aufgerufen von `mn_p_fiona` in `mn_fiona` (Tag 11, „Neben Fiona im Kino“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `mn_arrived` ← `mn_arrive` (Tag 11, „Ankunft in der Lounge“)
- `mn_attended` ← (Motor/Hülle oder nie gesetzt)
- `mn_bet_void` ← (Motor/Hülle oder nie gesetzt)
- `mn_film_done` ← `mn_arrive` (Tag 11, „Ankunft in der Lounge“) [wenn s.minutes >= 1290]
- `mn_late` ← `mn_arrive` (Tag 11, „Ankunft in der Lounge“) [wenn nicht s.minutes >= 1290 › wenn s.minutes >= 1200]
- `nm_rings` ← `nm_band` (Tag 6, „Blaskapelle und Ringwerfen“) [Option „Have a go yourself. (3 Smug Coins for three rings)“ › wenn (s…]
- weiß `inya_7` („She grew up mostly in hotel rooms near tournaments and conventions, w…“) ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › wen…]

**Entscheidungen des Spielers:**
- `mn_film` „Quick. Where?“ [wenn nicht !!SEAT(s)]
  - „Front, next to Marit.“ → $mn_seat = "marit"
  - „The green sofa, next to Inya.“ → $mn_seat = "inya"
  - „By the wall, next to Pippa.“ → $mn_seat = "pippa"
  - „The back sofa, next to Fiona.“ (nur wenn !!(STORY.romance && STORY.romance.route(s) === id)) → $mn_seat = "fiona"
  - „By the door, next to the popcorn.“ → $mn_seat = "tomi"
  - „The projector table.“ → $mn_seat = "bex"
  - „The floor at the back, alone.“ → $mn_seat = "alone"
- `mn_film` „She is not going to stop by herself.“ [wenn nicht !!mn_late]
  - „Throw a cushion at her.“ → +mn_cushion_rowan; Affection marit +1 (Played along with her bit); Rowan erfährt marit_like_1 („Playing along with a bit, fully“)
  - „"Shh."“ → +mn_shushed; Affection marit -1 (Shushed her); Rowan erfährt marit_dislike_1 („'Calm down' and 'you're too much'“)
  - „Feed her a line: "And the parrot is the real captain!"“ → +mn_fed_line; Affection marit +1 (Gave her a good line); Rowan erfährt marit_like_2 („Being given a good line (and credit)“), marit_6 („She keeps a notebook of other people's best lines and credits them when she reuses them.“); Haltung inya→rowan -1 (Egged Ma…
  - „Let the room deal with it.“
- `mn_film` Auswahl [wenn nicht SEAT(s) === id]
  - „Get up and hold the flashlight for her.“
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
- fiona erfährt von Rowan rowan_x_movie_night („He came to the first Movie Night in the Student Lounge.“) — wenn SEAT(s) === id (`mn_film`)
- Rowan erfährt rowan_x_movie_night („He came to the first Movie Night in the Student Lounge.“) (`mn_film`)
- Rowan erfährt marit_x_declaims („She recites and declaims aloud to anything, gulls and ferries included.“) — wenn nicht !!mn_late (`mn_film`)
- Rowan und 6 Anwesende bezeugen marit_x_movie_narrates („At the first Movie Night she narrated the pirate film to the room unt…“) — wenn nicht !!mn_late (`mn_film`)
- Rowan erfährt inya_x_cushion_thrower („At the first Movie Night she was the one who threw the cushion that silenced Marit.“) — wenn nicht !!mn_late › wenn !mn_cushion_rowan (`mn_film`)
- Rowan erfährt inya_x_film_footwork („She heckles the sword fights in films for their footwork, under her breath.“) (`mn_film`)
- Rowan erfährt inya_7 („She grew up mostly in hotel rooms near tournaments and conventions, with a tutor and a su…“) (`mn_film`)
- Rowan erfährt bex_x_anime_refs („She makes anime references all the time, some famous and some very obscure, and does not …“), bex_x_chat_gets_it („Her stream regulars catch every reference she makes, so she takes it for granted that som…“) (`mn_film`)
- Haltung bex→inya +1 (Caught her Evangelion reference at Movie Night) (`mn_film`)
- +mn_reel_helped (`mn_film`)
- Affection bex +2 (Helped her fix the reel in the dark) (`mn_film`)
- Rowan erfährt bex_like_5 („Technical help with the rig“) (`mn_film`)
- bex erfährt von Rowan rowan_x_held_torch („He held the flashlight while Bex rethreaded the jammed reel at movie night.“) (`mn_film`)
- Rowan erfährt tomi_x_three_rules („His uncle's three rules: never lie about the condition, never lie about the price, and lo…“) — wenn !!mn_bet_void (`mn_film`)
- Affection tomi -1 (Tried to fix his book) — wenn !!mn_bet_void (`mn_film`)

**Figuren (Anzahl Redezeilen):** bex (6), inya (5), marit (5), tomi (5), junho (1), pippa (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `mn_cushion_rowan` → Logik in 93-talk-g1.js, Logik in 93-talk-g3.js
- weiß `marit_6` („She keeps a notebook of other people's best lines and credits them wh…“) → Freetime marit
<!-- GEN:END -->
