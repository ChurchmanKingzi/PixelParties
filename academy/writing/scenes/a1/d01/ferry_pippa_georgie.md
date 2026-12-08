---
id: ferry_pippa_georgie
title: TODO
day: 1
time: "08:00"
block: 
strand: spine
duty: optional
covers: [ferry_pippa_georgie]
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

**Code-Szenen** (1, zusammen ~1787 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_pippa_georgie` — 33a-pippa-georgie.js:8 · ~1787 Wörter

**Auslöser:**
- aufgerufen von `ferry_georgie` in `meet_georgie` (Tag 1)
- aufgerufen von `ferry_pippa` in `meet_pippa` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `found_lenscap` ← `stern_wake` (Tag 1)
- `lenscap_returned` ← `pippa_lenscap` (Tag 1) [Option „Give Pippa the lens cap you found.“]
- `pg_from_pippa` ← `meet_pippa` (Tag 1) [wenn !pg_met]
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1); `ship_figures_it_out` (Tag 1); `lounge_first` (Tag 1)

**Entscheidungen des Spielers:**
- Auswahl
  - „"It's the ship's rope. I think that makes it anybody's. I'm Rowan."“ → Rowan erfährt georgie_x_asks_permission („She asks permission for the smallest things, even to sit on a coil of rope.“)
  - „"I wasn't looking at the rope. You're holding that deck box as if it were full of eggs. I'm Rowan."“ → +georgie_egg_slip
  - „"Sit wherever you like. I spent the night on a bench, I don't own anything on this ship. I'm Rowan."“ → georgie erfährt von Rowan rowan_x_slept_on_deck („He spent the night of the crossing out on deck, asleep against the rail and on the bench …“); Affection georgie +1 (Said thank you)
- Auswahl
  - „"What shot? Nobody told me I was being photographed."“
  - „"Do I get to see it, at least?"“ → Rowan erfährt pippa_4 („Her camera was her grandfather's and takes only film; she develops the prints herself, so…“)
  - „Hold the pose a moment longer, in case she needs another.“ → Affection pippa +1 (Held still for her)
- Auswahl
  - „"Fourteen, and on this ship. You must be very good."“ → Rowan erfährt georgie_x_u16_champion („She has won the under-sixteen national title twice.“), georgie_like_1 („Being talked to normally, not as a celebrity or a baby“); +georgie_said_titles; Affection georgie +1 (Didn't go strange)
  - „"Does she always tell people how old you are?"“ → Rowan erfährt georgie_x_met_pippa („She met Pippa only at the harbor; Pippa asked to take her picture and simply stayed.“); Rowan erfährt pippa_2 („She has appointed herself Georgie Santa's big sister and checks she has eaten.“); +pg_harbour; Affection georgi…
  - „Sit down on the other end of the rope.“ → Pippa-Foto „Two people on a rope, neither of them sure they're allowed:…“; +pg_sat; Affection georgie +2 (Sat down too)
- Auswahl
  - „"I've never shuffled for a real game in my life. Online, the computer does it."“ → georgie, pippa bezeugen rowan_x_first_table („He had never played on a physical table in front of people before the…“); +georgie_knows_online; Affection georgie +2 (Told her something true)
  - „"I do three and hope."“ → Rowan erfährt georgie_x_blushes („She goes red at the smallest thing.“); Rowan erfährt georgie_x_apologizes („She apologizes for almost everything, not only for winning.“); Affection georgie +1 (Let her be right)
  - „"Did you get that?" Ask Pippa, not her.“ → Pippa-Foto „Georgie's hands shuffling, eight riffles, Ember at her elbo…“; Rowan erfährt georgie_x_sharp_with_cards („With cards in her hands her shyness drops away and she turns clipped, exact and certain.“); +pg_two_people; Affection pippa +2 (Asked about t…
- Auswahl
  - „"Vance. Rowan Vance."“ → pippa, georgie bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“); Rowan erfährt pippa_x_discreet („She keeps what she notices to herself: "I take pictures, I don't develop them out loud."“); +told_wildcard; +…
  - „"Just Rowan will do for a caption."“ → pippa, georgie bezeugen rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“)
- Auswahl
  - „"Would you like a game, Georgie? Nothing riding on it, just for fun."“ → Rowan erfährt georgie_x_no_stakes („She is not allowed to play for anything.“); +georgie_game_asked; +georgie_wants_game_now; Affection georgie +2 (Asked for a game)
  - „"It was good to meet you both. I'll leave you to the volcano."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Pippa-Foto „Georgie on the rope coil, feather to the light, looking at …“
- Rowan erfährt georgie_x_goes_still („When she is noticed she goes very still, like a small animal that has learned that moving…“)
- Rowan erfährt georgie_x_blushes („She goes red at the smallest thing.“)
- Rowan erfährt georgie_x_apologizes („She apologizes for almost everything, not only for winning.“)
- lernt georgie kennen (Georgie Santa)
- Rowan erfährt pippa_x_photographer („She has appointed herself the photographer of the year: nobody asked, she just got there …“)
- lernt pippa kennen (Pippa Lund)
- Rowan erfährt georgie_x_fourteen („She is fourteen, the youngest first-year.“), georgie_x_asks_permission („She asks permission for the smallest things, even to sit on a coil of rope.“)
- pippa erfährt von Rowan rowan_x_checks_pocket („He keeps touching the deck in his pocket, as if checking it is still there.“)
- Pippa-Foto „Rowan looking at the island, hand flat on his pocket“
- +pg_met
- −pg_from_pippa
- $ferry_talked += 2
- Notiz georgie: „Very small, very shy. Holds her deck box in both hands.“
- Notiz pippa: „The photographer. Has been photographing Georgie on the rope coil.“
- weiß von Beziehung pippa–georgie
- +rel_pippa_georgie
- Pippa-Foto „Nathan and Baylee on the stairs, one pointing at a gull and…“ — wenn follow_nathan&&follow_baylee
- Rowan erfährt georgie_2 („Her dragon plush is called Ember and sits on the table edge at every match.“), georgie_x_sharp_with_cards („With cards in her hands her shyness drops away and she turns clipped, exact and certain.“)
- Pippa-Foto „Georgie's hands shuffling, eight riffles, Ember at her elbo…“
- Rowan erfährt georgie_x_eight_riffles („She always does eight riffles: seven is for fifty-two cards, and her deck has more.“)
- georgie, pippa bezeugen rowan_x_checks_pocket („He keeps touching the deck in his pocket, as if checking it is still …“)
- Pippa-Foto „Frame thirty-four: Rowan, rope, pocket“
- Rowan erfährt pippa_x_all_faces („She meant to photograph all thirty-eight first-years on film before the ferry docked.“), pippa_4 („Her camera was her grandfather's and takes only film; she develops the prints herself, so…“), pippa_7 („She dates her negatives and never deletes a frame, even the bad ones.“)
- +pippa_film
- Notiz pippa: „Shoots on film: one go at every second, no deleting.“
- +pg_wild
- pippa, georgie bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“)
- Rowan erfährt pippa_8 („She would like to be looked at, for once, the way she looks at other people.“)
- Pippa-Foto „A gull going over the foredeck, low“

**Figuren (Anzahl Redezeilen):** pippa (36), georgie (30), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `georgie_egg_slip` → `meet_georgie` (Tag 1)
- `pg_met` → `meet_georgie` (Tag 1), `meet_pippa` (Tag 1), `tod_night` (Tag 3)
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- `georgie_said_titles` → `meet_georgie` (Tag 1)
- weiß `pippa_2` („She has appointed herself Georgie Santa's big sister and checks she h…“) → `meet_pippa` (Tag 1)
- `georgie_knows_online` → `meet_georgie` (Tag 1)
- `pg_two_people` → `meet_pippa` (Tag 1)
- `pippa_film` → `meet_pippa` (Tag 1)
- `told_wildcard` → `meet_pippa` (Tag 1), `lounge_first` (Tag 1), `meet_ashton` (Tag 1), `meet_sunny` (Tag 1), `meet_livvie` (Tag 1), `meet_cas` (Tag 1)
- `georgie_wants_game_now` → `meet_georgie` (Tag 1), `meet_pippa` (Tag 1), `georgie_game` (Tag 1)
<!-- GEN:END -->
