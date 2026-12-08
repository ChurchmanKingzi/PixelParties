---
id: freddie
kind: profile
---

# Freddie — Profil

> Grundlage: Bibel `cast.CAST.freddie` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
TODO: Wer sie ist, in drei bis fünf Sätzen; was sie antreibt.

## Stimme
TODO: Sprachregeln (Satzlänge, Wortwahl, Ticks, Anrede für Rowan, was sie NIE sagt), mit je einem kurzen Beleg.

## Dialogproben
TODO: 8–12 neue Beispielzeilen nach Lage (Begrüßung je Stufe, Ärger, Verlegenheit, Freude, über Karten/ihr Deck, wenn Rowan ein Geheimnis kennt).

## Geheimnisse
TODO: was, wer es weiß, wie und ab wann es herauskommen darf.

## Wünsche und Ängste
TODO

## Stärken und Schwächen
TODO

## Haltung zu Rowan nach Stufe
TODO: Stranger (≤25) / Friendly (≤50) / Friend (≤75) / Trusted (≤100): wie sie ihn behandelt, was sie anbietet, welche Themen sie öffnet, welche Dialogoptionen Rowan bekommen sollte.

## Wissenstore
TODO: Schlüsselwissen (Faktenschlüssel) → wie die Figur reagiert, sobald Rowan es weiß, und wie sie reagiert, wenn er es NICHT weiß.

## Kontinuität
TODO: was bereits gesagt/erlebt ist und nicht wiederholt werden darf; Running Gags; feste Details (Namen, Zahlen, Orte).

## Beziehungen
TODO: zu den anderen Figuren (kurz; Grundhaltungen stehen unten im GEN-Block).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten:** ⚠ Kein Eintrag in der Bibel (`cast.CAST.freddie` fehlt). Alles über Freddie steht bisher nur im Code und in den Fakten unten.

### Auftritte in erzählten Szenen (18)

- Tag 1 08:00 · `ferry_freddie` (spine/optional, 87 Zeilen)
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 13 Zeilen)
- Tag 1 10:40 · `isle_freddie` (spine/optional, 26 Zeilen)
- Tag 1 10:40 · `chal_freddie` (spine/optional, 8 Zeilen)
- Tag 1 13:56 · `pl_r1_opponents` (spine/mandatory, 4 Zeilen)
- Tag 1 14:40 · `pl_r2_opponents` (spine/mandatory, 12 Zeilen)
- Tag 2 19:00 · `tf_notice` (side/optional, 4 Zeilen)
- Tag 5 06:30 · `tf_beach` (side/optional, 21 Zeilen)
- Tag 5 20:05 · `bf_dance` (side/mandatory, 3 Zeilen)
- Tag 7 20:30 · `tf_choice` (side/optional, 9 Zeilen)
- Tag 12 06:30 · `tf_coda` (side/optional, 5 Zeilen)
- Tag 14 06:30 · `tf_race` (side/optional, 8 Zeilen)
- Kurzauftritte (1–2 Zeilen): `ferry_docks`, `pl_r1_watch`, `pl_r2_watch`, `supper_call`, `or_lunch_tables`, `or_tour_rare_tower_talks`

### Kennenlernen (`met_freddie`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1), `ferry_arrival` (Tag 1), `pl_r1_opponents` (Tag 1), `pl_r2_opponents` (Tag 1). Ab dann stellt sich Freddie **nie wieder vor**.
- Möglich auch in: `ferry_freddie` (Tag 1), `isle_freddie` (Tag 1), `tf_notice` (Tag 2), `tf_coda` (Tag 12), Freetime freddie

### Was Rowan über Freddie erfahren kann (57 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `freddie_x_always_in_sea` [habit] She is practically never out of the sea. — *möglich*: `chal_freddie` (Tag 1); `meet_sunny` (Tag 1)
- `freddie_x_bad_at_sums` [skill] She cannot balance a card, and plans to feed fish to somebody good at sums until they help. — *möglich*: `ferry_freddie` (Tag 1) [Option „"Show me one of the cards. A finished one."“ › wenn freddie_said_design…]
- `freddie_x_brothers_cheated` [family] Her brothers used to count her swims out loud, and cheated: they skipped the sevens. — *möglich*: `tf_beach` (Tag 5)
- `freddie_x_clubs` [hobby] She joined the swim squad ('a liability with good lungs', says Sunny) and got the outdoor club to agree the sea counts, technically. — *möglich*: Freetime freddie [wenn f.every(g => g(s))]; Freetime freddie [wenn !f(s)]
- `freddie_x_crab_card` [plan] She is drawing a crab card and has asked Teobalt to do its numbers. — *möglich*: `tf_beach` (Tag 5); Freetime freddie [wenn d.indexOf(s.day) >= 0]; Freetime freddie [wenn !f(s)]
- `freddie_x_dorm` [history] She lives in the Spectral Tower. — **sicher**: `supper_call` (Tag 1); *möglich*: `ferry_docks` (Tag 1)
- `freddie_x_draws_creatures` [habit] She draws people as sea creatures (as a compliment) and fills waterproof sketchbooks with creatures from the cove. — *möglich*: Freetime freddie; Freetime freddie [Option „"Draw me something."“]
- `freddie_x_evening_swims` [hobby] She swims in the cove behind the bungalows after supper, about nine minutes at a time. — *möglich*: `tf_notice` (Tag 2)
- `freddie_x_eyes_the_drop` [plan] She has been eyeing the drop off the ferry's stern as if she means to jump. — *möglich*: `meet_sunny` (Tag 1) [Option „"Have you met Freddie? Red hair, goggles, a certain amount of seaweed?"…]; `ferry_freddie` (Tag 1) [Option „Ask whether she has met Sunny.“ › wenn met_sunny && !chat_freddie_4]
- `freddie_x_five_brothers` [family] She has five brothers, and says nothing embarrasses her any more. — **sicher**: `supper_call` (Tag 1), `ferry_arrival` (Tag 1); *möglich*: `ferry_freddie` (Tag 1) [Option „"Should you be hanging off the stern like that?"“]; `ferry_freddie` (Tag 1) [Option „"I'm Rowan. I can hold your jacket, if you want to lean out a bit furth…]; `ferry_freddie` (Tag 1) [Option „"Every creature in the sea. Which one do you draw first?"“ › wenn fredd…]; `ferry_freddie` (Tag 1) [Option „"Five brothers. Where do you come in?"“ › wenn freddie_said_brothers &&…]; +3
- `freddie_x_game_design` [plan] She studies Game Design and means to draw every creature in the sea as a card. — *möglich*: `ferry_freddie` (Tag 1); `isle_freddie` (Tag 1)
- `freddie_x_hermit_crab` [hobby] She has befriended a hermit crab who lives under Bungalow 4. — *möglich*: `isle_freddie` (Tag 1)
- `freddie_x_hums_underwater` [tic] She hums underwater and laughs at the top of anybody's scale. — *möglich*: `tf_notice` (Tag 2)
- `freddie_x_long_breath` [skill] She can float face down for about six minutes at a time, and stays under longer to keep Sunny counting. — *möglich*: `meet_sunny` (Tag 1) [wenn !freddie_jumped]; `isle_freddie` (Tag 1) [Option „"Is the lifeguard on the beach bothering you?"“ › wenn met_sunny]; `isle_freddie` (Tag 1) [Option „"There's a girl on the beach with a towel who hasn't taken her eyes off…]
- `freddie_x_moray` [hobby] Her first finished card is Moray, the Eel With Opinions. — *möglich*: `ferry_freddie` (Tag 1) [Option „"Show me one of the cards. A finished one."“ › wenn freddie_said_design…]
- `freddie_x_morning_swim` [habit] She swims out to the buoy and back before breakfast, at twenty to seven. — *möglich*: `tf_beach` (Tag 5)
- `freddie_x_needs_water` [tic] Between rounds she has to put something in water, or she 'goes strange'. — **sicher**: `pl_r2_opponents` (Tag 1)
- `freddie_x_nineteen` [body] She is nineteen. — *möglich*: `ferry_freddie` (Tag 1) [Option „"Every single thing? There must be thousands."“]
- `freddie_x_notebook` [habit] She carries a waterproof notebook and draws every creature she meets in about six lines. — *möglich*: `ferry_freddie` (Tag 1); `ferry_freddie` (Tag 1) [Option „"Every creature in the sea. Which one do you draw first?"“ › wenn fredd…]; `tf_beach` (Tag 5)
- `freddie_x_races_sunny` [relation] She is racing Sunny at dawn and means to let Sunny think she is winning for a bit. — *möglich*: `ferry_freddie` (Tag 1) [Option „Ask whether she has met Sunny.“ › wenn met_sunny && !chat_freddie_4]
- `freddie_x_sea_creatures` [hobby] She draws everybody she meets as a sea creature; Rowan is an octopus. — **sicher**: `pl_r1_opponents` (Tag 1), `pl_r2_opponents` (Tag 1); *möglich*: `pl_r2_opponents` (Tag 1) [Option „"What am I, in the sketchbook?"“]; Freetime freddie
- `freddie_x_sea_facts` [hobby] She collects sea facts and shouts them: a starfish has no brain, a shrimp can snap its claw hard enough to boil the water. — *möglich*: `tf_beach` (Tag 5); `tf_choice` (Tag 7) [Option „"Wait here." Go round the fire to Freddie.“]
- `freddie_x_seven_one_bathroom` [family] She grew up one of seven with one bathroom: no rota, only a scrum. — *möglich*: `tf_beach` (Tag 5) [Option „"Teobalt, tell her about the bathroom rota."“ › wenn chat_teobalt_2 && …]
- `freddie_x_shells` [hobby] She collects shells from the beach and lines them up, largest to smallest. — *möglich*: `row_b4` (Tag 1) [wenn met_freddie]
- `freddie_x_spectral` [history] She lives in Spectral Tower, and doesn't want it held against her. — *möglich*: `tf_notice` (Tag 2) [wenn !met_freddie]; `pl_r1_opponents` (Tag 1) [wenn !s.flags["met_" + id]]; `pl_r2_opponents` (Tag 1) [wenn !s.flags["met_" + id]]
- `freddie_x_spectral_suite` [history] She lives in Spectral Tower, in a suite of her own: the first room she has ever had to herself. — *möglich*: `ferry_freddie` (Tag 1) [Option „"Five brothers. Where do you come in?"“ › wenn freddie_said_brothers &&…]; `isle_freddie` (Tag 1)
- `freddie_x_stays_under` [relation] Sunny has been counting how long she stays under since the ferry, so Freddie stays down a little longer each time, 'to keep her interested'. — *möglich*: Freetime freddie [Option „"Sunny's been keeping an eye on you, hasn't she?"“]
- `freddie_x_swim_island` [plan] She means to swim round the whole island in her first week, and then round the other way. — *möglich*: `ferry_freddie` (Tag 1); `isle_freddie` (Tag 1) [wenn freddie_swim_in]; Freetime freddie
- `freddie_x_swimmer` [hobby] She swims; she came to the first supper with her hair still wet. — **sicher**: `supper_call` (Tag 1), `ferry_arrival` (Tag 1); *möglich*: `pl_r1_watch` (Tag 1); `pl_r1_opponents` (Tag 1) [Option „"How did yours go?"“]; `pl_r1_opponents` (Tag 1) [wenn !s.flags["met_" + id]]; `pl_r2_opponents` (Tag 1) [wenn !s.flags["met_" + id]]; +1
- `freddie_x_swims_everywhere` [hobby] She would rather swim than walk: out to the rock and back all afternoon, and down from the Tower to the Bonfire Mixer by sea. — *möglich*: Freetime baylee [Option „Get him into the shade.“ › wenn f.every(g => g(s))]; Freetime freddie [Option „"Will you get back up to the Tower all right?"“]; Freetime freddie [Option „"Swim tomorrow morning?"“]; Freetime freddie [wenn f.every(g => g(s))]; Freetime freddie [wenn !f(s)]
- `freddie_x_teaching_teobalt` [relation] She is teaching Teobalt to swim in the sea, every morning at 06:40, in lanes she makes from rope and floats. — *möglich*: `tf_choice` (Tag 7) [Option „"Ask her to teach you. Lanes and all. You time her, she times you."“]; `tf_coda` (Tag 12)
- `freddie_x_thinks_underwater` [habit] She says she thinks best underwater. — *möglich*: `chal_freddie` (Tag 1) [wenn flag_freddie_game]
- `freddie_x_waterproof_books` [hobby] Her seven waterproof sketchbooks came on the Saturday boat, so she can draw underwater, starting with the bottom of the cove. — *möglich*: Freetime freddie
- `freddie_x_well_swum` [habit] She is teaching Teobalt to lose. Her rule: whoever loses says 'well swum' first, and argues after breakfast. — *möglich*: `tf_race` (Tag 14)
- `freddie_x_always_speaks_first` [trait] She always speaks first, even from underwater. — *möglich*: `tf_advice` (Tag 4)
- `freddie_x_asks_afterwards` [trait] She never asks permission first: best not to ask until afterwards, and then it's just a story. — *möglich*: `ferry_freddie` (Tag 1) [Option „"Has anybody told you that you're allowed to?"“]; Freetime freddie [Option „"Does it count?"“ › Option „"Ask Sunny before you go out past the buoys…]
- `freddie_x_breath_claim` [trait] She claims she stayed under the harbor water for eight and a half minutes; Sunny says it was seven and a half. — *möglich*: `ferry_docks` (Tag 1)
- `freddie_x_no_secrets` [trait] She tells everybody everything, so there is nothing left to dare; Fiona didn't ask her to Truth or Dare. — *möglich*: Freetime freddie
- `freddie_x_sea_her_own` [trait] At home the sea was the one place that was all hers; she was the one who could swim. — *möglich*: `ferry_freddie` (Tag 1) [Option „"Five brothers. Where do you come in?"“ › wenn freddie_said_brothers &&…]; `tf_choice` (Tag 7)
- `freddie_x_jumped_ferry` [event] On arrival day she dived off the ferry's stern and swam for the pier, with Sunny going in after her. — **sicher**: `ferry_arrival` (Tag 1)
- `freddie_x_placement` [event] She went 1–2 in the placements. — *möglich*: `pl_board` (Tag 1) [wenn PL_PH(s) === p]; Freetime freddie
- `freddie_x_placement_r1` [event] She beat Tomi in her first placement game. — **sicher**: `pl_r1_opponents` (Tag 1), `pl_r2_opponents` (Tag 1); *möglich*: `pl_r1_opponents` (Tag 1) [Option „"How did yours go?"“]
- `freddie_x_placement_r2` [event] She lost to Eberhart in her second placement game. — **sicher**: `pl_r2_opponents` (Tag 1)
- `freddie_x_reg_401` [event] After her jump, Captain Abel gave her a talking-to about Regulation 401. — *möglich*: `isle_freddie` (Tag 1) [wenn freddie_jumped]
- `freddie_x_week1_rise` [event] On the first weekly sheet she went up, beating a second-year on the Terraces (Mizune did it again). — *möglich*: Freetime freddie
- `freddie_x_aquatics_for_looks` [opinion] She plays Aquatic Spells none of her Heroes can cast, because they look gorgeous in her hand. — *möglich*: `ferry_freddie` (Tag 1)
- `freddie_x_loudest_animal` [opinion] She maintains that the loudest animal in the sea is herself. — *möglich*: `tf_coda` (Tag 12)
- `freddie_x_prefers_commons` [opinion] She finds the Spectral Tower too quiet (a man pours your water, carpet everywhere) and comes down to the Commons for the noise and Mama's food. — *möglich*: Freetime freddie [Option „"Aren't you due at the Tower for dinner?"“]; Freetime freddie [Option „"What's the Tower actually like?"“]
- `freddie_x_nobody_waited` [want, tief] Nobody ever waited on the beach for her at home; that was the point of the sea. She would quite like somebody to. — *möglich*: `tf_choice` (Tag 7) [Option „"Wait here." Go round the fire to Freddie.“]
- `freddie_x_came_for_noise` [like] She came down to the Commons supper for the noise. — **sicher**: `supper_call` (Tag 1)
- `freddie_x_loves_being_timed` [like] She loves being timed properly and having her facts written down; most people say 'mm' and go and have breakfast. — *möglich*: `tf_beach` (Tag 5)
- `freddie_x_octopus` [like] She will explain the anatomy of an octopus to anyone in range. — **sicher**: `supper_call` (Tag 1); *möglich*: `ferry_freddie` (Tag 1) [Option „"Every creature in the sea. Which one do you draw first?"“ › wenn fredd…]; Freetime freddie; Freetime freddie [wenn !f(s)]; Freetime freddie [wenn d.indexOf(s.day) >= 0]
- `freddie_x_tide_pools` [like] She lies by the tide pools for hours with her goggles on, naming starfish; Rowan has a standing invitation. — *möglich*: Freetime freddie; Freetime freddie [wenn s.minutes >= 700]
- `freddie_x_winifred` [dislike] Her full name is Winifred Camara, and she answers to anything but Winifred. — *möglich*: `ferry_freddie` (Tag 1); `isle_freddie` (Tag 1); `tf_notice` (Tag 2) [wenn !met_freddie]; `tf_coda` (Tag 12) [wenn !met_freddie]; Freetime freddie
- `freddie_deck` [deck] Plays Aquatic (Silent Water Mizune). — **offen**
- `freddie_x_deck` [deck] Her deck leans on Silent Water Mizune; she says Mizune does everything. — **sicher**: `pl_r1_opponents` (Tag 1); *möglich*: `pl_r1_watch` (Tag 1)
- `freddie_x_mizune` [deck] Her deck leans on Mizune, who wins her games while she 'just holds the cards'. — *möglich*: Freetime freddie

### Was Freddie über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — **sicher** `ship_figures_it_out` (Tag 1); `ferry_docks` (Tag 1); **sicher** `supper_call` (Tag 1); `isle_freddie` (Tag 1)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — **sicher** `ship_figures_it_out` (Tag 1); `ferry_freddie` (Tag 1); **sicher** `ferry_arrival` (Tag 1)
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — `ferry_docks` (Tag 1); **sicher** `supper_call` (Tag 1)
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — **sicher** `supper_call` (Tag 1)
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — **sicher** `supper_call` (Tag 1)
- `rowan_deck` Plays Gather That Storm!. — **sicher** `supper_call` (Tag 1); `ferry_freddie` (Tag 1)
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `ferry_freddie` (Tag 1)
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `ferry_freddie` (Tag 1) [wenn !rowan_commons_seen]
- `rowan_x_freddie_jump` He held Freddie's jacket and told her to go when she dived off the ferry. — **sicher** `ferry_arrival` (Tag 1)
- `teobalt_x_warm_towel` He keeps a towel warm inside his buttoned coat for Freddie. — `tf_beach` (Tag 5) [Option „"Teobalt. He was here."“]
- `teobalt_x_pool_lanes` He swims adequately in a pool with lanes, but not in the sea: it has no lanes. — `tf_choice` (Tag 7) [Option „"Wait here." Go round the fire to Freddie.“]
- `teobalt_x_gold_column` He keeps a column in gold ink about Freddie's swims, her times and her facts; he says it is for safety. — `tf_choice` (Tag 7) [Option „"Wait here." Go round the fire to Freddie.“]
- `teobalt_x_fond_of_freddie` He has fallen for Freddie, visibly to everyone before himself. — `tf_choice` (Tag 7) [Option „"Wait here." Go round the fire to Freddie.“]
- `rowan_x_owns_nerves` He owns up to his nerves when somebody asks. — `pl_r2_opponents` (Tag 1) [Option „"Nervous shoulders."“]
- `rowan_x_swims_badly` He swims badly, 'mostly sideways'. — `pl_r2_opponents` (Tag 1) [Option „"I swim. Badly."“]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `pl_r2_opponents` (Tag 1) [Option „"What am I, in the sketchbook?"“]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — **sicher** `bf_round` (Tag 5)
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime freddie

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("freddie", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (59):
  - +2 `ferry_freddie` (Tag 1) „Looked where she pointed“ [Option „"I can't see anything. I think that's the shadow of a cloud."“]
  - +1 `ferry_freddie` (Tag 1) „Asked straight“ [Option „"Should you be hanging off the stern like that?"“]
  - +3 `ferry_freddie` (Tag 1) „Helped without making it weird“ [Option „"I'm Rowan. I can hold your jacket, if you want to lean out a bit furth…]
  - +1 `ferry_freddie` (Tag 1) „Did the sums“ [Option „"Every single thing? There must be thousands."“]
  - +3 `ferry_freddie` (Tag 1) „Asked what the ray does“ [Option „"What does the ray do, as a card?"“]
  - +2 `ferry_freddie` (Tag 1) „Asked why cards“ [Option „"Why cards? You could just study the sea."“]
  - +2 `ferry_freddie` (Tag 1) „Said yes to the swim“ [Option „"I'm in. Slowly."“]
  - +1 `ferry_freddie` (Tag 1) „Took the towel job“ [Option „"I'll hold the towel."“]
  - +2 `ferry_freddie` (Tag 1) „Good game“ [Sieg]
  - +2 `ferry_freddie` (Tag 1) „Played a proper game“ [Niederlage]
  - +3 `ferry_freddie` (Tag 1) „Read her from her gear“ [Option „"Diving goggles on your forehead, algae in your hair, wet from head to …]
  - -1 `ferry_freddie` (Tag 1) „Wanted them on a wall“ [Option „"Honestly, they'd look great framed on a wall."“]
  - +1 `ferry_freddie` (Tag 1) „Talked it through“
  - +3 `ferry_freddie` (Tag 1) „Looked through the notebook“ [Option „"Every creature in the sea. Which one do you draw first?"“ › wenn fredd…]
  - +2 `ferry_freddie` (Tag 1) „Asked about the octopus“ [Option „"Every creature in the sea. Which one do you draw first?"“ › wenn fredd…]
  - +2 `ferry_freddie` (Tag 1) „Took the eel seriously“ [Option „"Show me one of the cards. A finished one."“ › wenn freddie_said_design…]
  - -1 `ferry_freddie` (Tag 1) „Wanted my eel fixed“ [Option „"Show me one of the cards. A finished one."“ › wenn freddie_said_design…]
  - +3 `ferry_freddie` (Tag 1) „Admired her card“ [Option „"Show me one of the cards. A finished one."“ › wenn freddie_said_design…]
  - +3 `ferry_freddie` (Tag 1) „Asked who looked after her“ [Option „"Five brothers. Where do you come in?"“ › wenn freddie_said_brothers &&…]
  - +2 `isle_freddie` (Tag 1) „Held the crab“ [Option „Hold out your hand.“]
  - -1 `isle_freddie` (Tag 1) „Wouldn't hold the crab“ [Option „"Could you just show me? I'd hate to drop it."“]
  - +1 `isle_freddie` (Tag 1) „Asked what the crab does“ [Option „"What does the crab do, as a card?"“]
  - +1 `chal_freddie` (Tag 1) „Played on the wet sand“ [Sieg]
  - +2 `chal_freddie` (Tag 1) „Agreed to hold it“ [Niederlage]
  - +1 `pl_r2_opponents` (Tag 1) „Owned up to the nerves“ [Option „"Nervous shoulders."“]
  - +1 `tf_beach` (Tag 5) „Pointed out the towel“ [Option „"Did you bring her a towel as well, Teobalt?"“]
  - +1 `tf_beach` (Tag 5) „Mentioned the rota“ [Option „"Teobalt, tell her about the bathroom rota."“ › wenn chat_teobalt_2 && …]
  - +1 `tf_choice` (Tag 7) „Sent him over“ [Option „"Ask her to teach you. Lanes and all. You time her, she times you."“]
  - +2 `tf_choice` (Tag 7) „Told me straight“ [Option „"Wait here." Go round the fire to Freddie.“]
  - +1 Freetime freddie „Looked in the pool“ [Option „"What's in the pool?"“]
  - -1 Freetime freddie „Wanted to flip the starfish“ [Option „"What's in the pool?"“ › Option „"Here, I'll flip it over so you can se…]
  - -1 Freetime freddie „Called me Winifred“ [Option „"Nice to meet you, Winifred."“ › wenn /Winifred/.test(((s.names || {}).…]
  - +1 Freetime freddie „Asked about Mizune“ [Option „"Mizune does everything?"“]
  - +2 Freetime freddie „Asked about the octopus“ [Option „"Tell me about the octopus, then."“ › wenn !s.flags[k]]
  - +2 Freetime freddie „Asked about the octopus“ [Option „"Did the bench hear about the jars?"“ › wenn !!s.flags[k]]
  - -1 Freetime freddie „Didn't want the octopus“ [Option „"Can we talk about something other than the octopus?"“]
  - -1 Freetime freddie „Offered to walk me home“ [Option „"Will you get back up to the Tower all right?"“ › Option „"I'll walk yo…]
  - +1 Freetime freddie „Wanted to swim“ [Option „"Swim tomorrow morning?"“]
  - +1 Freetime freddie „Accepted the invitation“ [Option „"I accept the invitation."“]
  - +1 Freetime freddie „Watched Gerald with me“ [Option „Lie down beside her on the warm rock and look.“]
  - -1 Freetime freddie „Wanted to pick Gerald up“ [Option „"Pick him up, so we can see him properly."“]
  - -1 Freetime freddie „Made me take the pyramid down“ [Option „"Shouldn't those go back on the shelf before somebody sees?"“]
  - +1 Freetime freddie „Built the pyramid with me“ [Option „Help her put the last bottle on top.“]
  - -1 Freetime freddie „Recommended the quiet“ [Option „"At least up here you can swim in peace, away from all the noise."“]
  - +1 Freetime freddie „Put his feet in the pool with me“ [Option „Take your shoes off and put your feet in beside hers.“]
  - +1 Freetime freddie „Helped with the crab card“ [Option „"What would the crab cost?"“]
  - -1 Freetime freddie „Said my crab would never see play“ [Option „"What would the crab cost?"“ › Option „"Make it cost more, though. A cr…]
  - +1 Freetime freddie „Asked for a drawing“ [Option „"Draw me something."“]
  - -1 Freetime freddie „Told me to ask permission“ [Option „"Does it count?"“ › Option „"Ask Sunny before you go out past the buoys…]
  - +2 Freetime freddie „Gave me a towel“ [Option „"Want a towel?"“ › wenn f.every(g => g(s))]
  - -1 Freetime freddie „Told me to stay out of the sea“ [Option „"Fire makes people kind?"“ › Option „"Stay out of the water after dark,…]
  - +1 Freetime freddie „Asked what I'll draw“ [Option „"What will you draw first?"“]
  - -1 Freetime freddie „Brushed off the octopus“ [Option „"It's a fish market, Freddie. What did you think they'd do with him?"“]
  - +2 Freetime freddie „Agreed to the swim“ [Option „"Two days and sandwiches. Deal."“ › wenn !s.flags[k]]
  - -1 Freetime freddie „Said I'd drown“ [Option „"Round the whole island? That's mad. You'll drown."“]
  - +1 Freetime freddie „Looked at the drawings“ [Option „"Show me the eleven."“]
  - -1 Freetime freddie „Called my drawings duds“ [Option „"Which ones are cards?"“ › Option „"Run them past Chuck before you fini…]
  - -1 Freetime freddie „Agreed I'd blab“ [Option „"Probably best she didn't. You'd have told everyone everything."“]
  - +1 Freetime freddie „Asked“ [Option „"Nothing left at all?"“]

### Grundhaltungen (Wissenskatalog `relBase`)

- teobalt>freddie +3 ab Tag 4 „crush“: He times her swims, keeps a column on her in four colors of ink and calls it logistics. Everybody can see it before he can. She is also, wi…

Änderungen in Szenen:
- Haltung sunny→freddie +1 (Liked that Freddie is scheming to beat her) — `meet_sunny` (Tag 1) [Option „"Have you met Freddie? Red hair, goggles, a certain…]
- Haltung freddie→baylee +1 (Said the seaweed suits her) — `ferry_freddie` (Tag 1) [wenn follow_nathan && follow_baylee]
- Haltung freddie→sunny +1 (Jumped in after her) — `ferry_arrival` (Tag 1)
- Haltung freddie→teobalt +1 (Times her swims properly) — `tf_beach` (Tag 5)
- Haltung freddie→teobalt +1 (Wrote her sea facts down) — `tf_beach` (Tag 5)
- Haltung freddie→teobalt +1 (Kept a towel warm for her in his coat) — `tf_beach` (Tag 5) [Option „"Did you bring her a towel as well, Teobalt?"“]
- Haltung freddie→teobalt +1 (Left her a warm towel with her times) — `tf_beach` (Tag 5) [Option „"Teobalt. He was here."“]
- Haltung freddie→teobalt +2 (Asked her to teach him to swim, every day) — `tf_choice` (Tag 7) [Option „"Ask her to teach you. Lanes and all. You time her,…]
- Haltung teobalt→freddie +2 (Said yes to lanes and no end date) — `tf_choice` (Tag 7) [Option „"Ask her to teach you. Lanes and all. You time her,…]
- Haltung freddie→teobalt +2 (Learned he keeps a gold column about her) — `tf_choice` (Tag 7) [Option „"Wait here." Go round the fire to Freddie.“]
- Haltung teobalt→freddie +2 (She wrote in his format: lanes, tomorrow) — `tf_choice` (Tag 7) [Option „"Wait here." Go round the fire to Freddie.“]
- Haltung teobalt→freddie +2 (She counted his mornings and told him to get in) — `tf_coda` (Tag 12)
- Haltung freddie→teobalt +2 (He sat on the beach nine mornings timing her) — `tf_coda` (Tag 12)
- Haltung freddie→teobalt +1 (He came back and apologized in four numbered items) — `tf_race` (Tag 14)
- Haltung freddie→tomi +1 (He was gracious about losing to her) — `pl_r1_opponents` (Tag 1)

### Flags rund um Freddie (gesetzt → gelesen)

- `chal_freddie_no` ← `chal_freddie` (Tag 1) → nirgends gelesen
- `deck_remark_freddie` ← `ferry_freddie` (Tag 1) → nirgends gelesen
- `deck_skipped_freddie` ← `ferry_freddie` (Tag 1) → nirgends gelesen
- `flag_freddie_game` ← `ferry_freddie` (Tag 1) → `ferry_freddie` (Tag 1), `chal_freddie` (Tag 1)
- `freddie_gave_arrows` ← `ferry_freddie` (Tag 1) → nirgends gelesen
- `freddie_gift_refused` ← `ferry_freddie` (Tag 1) → nirgends gelesen
- `freddie_go_game` ← `ferry_freddie` (Tag 1) → `ferry_freddie` (Tag 1)
- `freddie_held_jacket` ← `ferry_freddie` (Tag 1) → `ferry_freddie` (Tag 1), `isle_freddie` (Tag 1), Logik in 93-talk-g2.js
- `freddie_jumped` ← `ferry_arrival` (Tag 1) → `ferry_docks` (Tag 1), `ferry_arrival` (Tag 1), `meet_sunny` (Tag 1), `isle_freddie` (Tag 1), +1
- `freddie_said_brothers` ← `ferry_freddie` (Tag 1), `tf_beach` (Tag 5) → `ferry_freddie` (Tag 1)
- `freddie_said_design` ← `ferry_freddie` (Tag 1) → `ferry_freddie` (Tag 1)
- `freddie_swim_in` ← `ferry_freddie` (Tag 1) → `isle_freddie` (Tag 1)
- `freddie_talked_down` ← `ferry_arrival` (Tag 1) → nirgends gelesen
- `fullname_freddie` ← `ferry_docks` (Tag 1), `supper_call` (Tag 1) → nirgends gelesen
- `pl_enc_freddie` ← `pl_r2_opponents` (Tag 1) → `pl_r2_opponents` (Tag 1)
- `rel_sunny_freddie` ← `meet_sunny` (Tag 1), `ferry_freddie` (Tag 1) → nirgends gelesen
- `rel_teobalt_freddie` ← `tf_notice` (Tag 2), `tf_coda` (Tag 12) → nirgends gelesen
- `tf_freddie_knows_towel` ← `tf_beach` (Tag 5) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
