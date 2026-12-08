---
id: rana
kind: profile
---

# Rana Marika — Profil

> Grundlage: Bibel `cast.CAST.rana` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 20 J. · f · CP · commons B3 · Deck „Debug Mode (Cybugs)“ · nicht romanceable

### Auftritte in erzählten Szenen (14)

- Tag 1 08:00 · `meet_rana` (character/optional, 109 Zeilen) — Oben an der Eisentreppe vor dem Steuerhaus sitzt eine Blonde mit zwei Zöpfen und roten Schleifen, sagt „No.“ bevor Rowan etwas fragt, und lässt ihn – wenn er n…
- Tag 1 08:00 · `answer_rana` (character/optional, 13 Zeilen) — Unterszene von `meet_rana`: Fragt Rowan Rana vorsichtig, was sie spielt („I'm not asking for a game“), nennt sie widerwillig Debug Mode. Rowan zählt die Cybugs…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 7 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 13:30 · `placement_call` (spine/mandatory, 7 Zeilen) — Um halb zwei werden alle 38 First-Years gleichzeitig zu den Placements gerufen: drei Runden Schweizer System an zwanzig Tischen in zwei Domes. Rowan spielt am …
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 14 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 9 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 18:00 · `supper_call` (spine/mandatory, 6 Zeilen) — Um sechs ruft Mama Odalys die Commons zum ersten Abendessen. Alle stellen sich mit Bungalow, Namen und „one true thing“ vor, Freddie kommt aus dem Tower dazu, …
- Kurzauftritte (1–2 Zeilen): `pl_r3_watch`, `pl_r3_opponents`, `day2_morning`, `or_tour_stations`, `or_lunch_tables`, `or_tour_commons_talks`, `bf_round`

### Kennenlernen (`met_rana`)

- **Sicher** kennengelernt in: `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“). Ab dann stellt sich Rana Marika **nie wieder vor**.
- Möglich auch in: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“), Freetime rana

### Was Rowan über Rana Marika erfahren kann (64 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `rana_habit` [habit] a muttered 'whatever' to close a subject she cares about — *möglich*: `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [wenn !met_rana]; `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Sieg]; `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Niederlage]; `answer_rana` (Tag 1, „Rana nennt ihr Deck“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“); +6
- `rana_x_anime` [hobby] She watched the shogi anime twice during the bad month after she was held back, and will deny it with her whole chest. — **offen**
- `rana_x_bitten_nails` [body] Her black nail polish is chipped from biting. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- `rana_x_blames_santangel` [relation] She resents Prof. Santángel, who signed the form that held her back a year. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „Sit down on the curb, a few feet away, and say nothing.“]
- `rana_x_cuts_three` [tic] When she is upset she cuts the same three cards to the top of her deck, over and over. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
- `rana_x_dorm` [history] She lives in Bungalow 3 in the Commons, with Inya and Livvie. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"Everybody's still gawping at the island. You haven't looked at it once…]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"Everybody else on this ship is looking at the island. You've got your …]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"Her name's Rana."“]; +3
- `rana_x_hung_sheet` [habit] She has hung a sheet round her bed in Bungalow 3 to shut her roommates out. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"You share a bungalow with Rana, don't you?"“]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime rana
- `rana_x_inya_errands` [relation] She buys Inya's shopping in town (half of it) so that Inya can complain to her; she likes it more than she shows. — *möglich*: Freetime rana
- `rana_x_knew_storm_deck` [history] She knew Best_Tarleinn's Storm deck from the online ladder before she knew his face. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rana_x_knows_abel_jokes` [history] She knows the ferry captain's jokes by heart, pauses included. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“); `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“) [Option „"Number four."“ › wenn rana_knew_joke && !met_rana]; `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“) [Option „"Number four."“ › wenn rana_knew_joke && met_rana]
- `rana_x_last_year_stall` [history] Last year she was up twenty places by the second week, and then she stopped climbing. — *möglich*: Freetime rana
- `rana_x_reads_games` [skill] She can read a game from thirty feet away, off the backs of the cards and the way the players hold their elbows. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „Sit quietly, and find out what she is really looking at.“ › wenn !chat_…]
- `rana_x_reads_hands` [skill] She reads a player's hand, not the board: from across the fair she can tell he is holding Gold for a Reaction he hasn't got. — *möglich*: Freetime rana [Option „"How can you tell?"“]
- `rana_x_replays_losses` [habit] She replays every lost game the same night, every turn. — *möglich*: Freetime priya [wenn PLACEMENT(s).rana === "won"]
- `rana_x_seen_island_before` [history, tief] She has seen the island before, last year, and will not say why. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rana_x_sheet_wall` [habit] She has walled off her bed in Bungalow 3 with a sheet hung from the rafters. — *möglich*: `row_boardwalk` (Tag 1, „Spaziergang über die Bungalow-Reihe“); Freetime teobalt
- `rana_x_sits_apart` [habit] At the Commons table she sits with her back to the wall, and nobody dares take the seats beside her. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"You found the one place on the row where nobody can come up behind you…]
- `rana_x_studded_collar` [skill] She set the silver studs on her gray collar herself, four millimeters apart, with an awl and a spoon. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"Those studs on your collar. Did you set them yourself?"“ › wenn !chat_…]
- `rana_x_was_rare` [history] Last year she wore the blue collar of Rare Hall. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „"What stops it?"“]
- `rana_x_word_on_list` [history, tief] She says she has been 'a word on a list' herself, and will not say which. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- `rana_1` [trait] She is the only student of last year's intake who was held back. — **sicher**: `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „Sit down on the curb, a few feet away, and say nothing.“]; Freetime rana; Freetime ophelia
- `rana_2` [trait] She has not won a single sanctioned event, and has a drawer of second-place tokens she will not throw away. — **offen**
- `rana_3` [trait] She bites her nails during other people's matches, not her own. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „Sit quietly, and find out what she is really looking at.“ › wenn !chat_…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime rana [wenn s.day === 3 && s.minutes >= 930 && s.minutes < 1020]
- `rana_4` [trait] Her Cybug list is entirely her own build and nobody on the ladder runs it the same way. — *möglich*: `answer_rana` (Tag 1, „Rana nennt ihr Deck“) [Option „Say what you know about the deck, quietly.“]; `answer_rana` (Tag 1, „Rana nennt ihr Deck“) [Option „"It sounds interesting to me. Which one do people walk into most?"“]; `pl_find_locust` (Tag 1, „Ranas Locust auf dem Teppich“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"The Locust line was good. You set it up two turns early."“ › wenn s.du…]; Freetime rana [wenn s.day % 2 === 1]; +3
- `rana_5` [trait] She tutors Commons first-years in sequencing at night and tells them to keep quiet about it. — *möglich*: Freetime rana
- `rana_6` [trait] Her parents run a pharmacy back home and wanted a pharmacist; her little sister Nour is on her side. — **offen**
- `rana_7` [trait] She wears her old Rare scarf because, she says, she has not finished with it. — **offen**
- `rana_8` [trait] She has lost four finals from winning positions, and can recite the exact turn each time. — **offen**
- `rana_9` [trait] She would rather be hated than pitied, and has arranged things accordingly. — **offen**
- `rana_x_watched_hands` [trait] Her hands only give her away when somebody who matters is watching; in practice they never do anything. — *möglich*: Freetime rana [Option „"So what's different in a real game?"“]
- `rana_x_announced_repeating` [event] At the placements her name was read out with 'repeating year' after it. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „Sit down on the curb, a few feet away, and say nothing.“]; Freetime eberhart
- `rana_x_hand_froze` [event] In her placement game against Inya her hand froze over a winning line on turn seven. — *möglich*: `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „"Standings?"“]
- `rana_x_passed_shell` [event] At the Bonfire Mixer she passed the talking shell without telling a story. — *möglich*: `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“); Freetime rana [wenn s.day === 5 && s.minutes >= 1140 && s.minutes < 1320]; Freetime rana [wenn !AT_FIRE(s)]
- `rana_x_placement` [event] In the placements she lost to Inya and beat Tomi; her record turned on her first game, against Rowan. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn s.duels["placement_rana"] === "won"]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn !R1W(s)]; `pl_final` (Tag 1, „Rangkarten“) [wenn s.duels["placement_rana"] === "won"]; `pl_final` (Tag 1, „Rangkarten“) [wenn s.duels["placement_rana"] !== "won"]; +2
- `rana_x_placement_r2` [event] She lost to Inya in her second placement game. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) !== "p1" && !!PL_GAME(s, "rana", 2) && PL_GAME(s, "rana", 2).won …]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „"Standings?"“]
- `rana_x_salt_for_inya` [event] At the first supper Mama made her pass the salt to Inya, in front of everyone. — *möglich*: Freetime inya [wenn supper_done]; Freetime rana [wenn f.every(g => g(s))]
- `rana_x_week1_rise` [event] On the first weekly sheet she went up nine places. — *möglich*: Freetime rana; Freetime kenji
- `rana_x_no_clubs` [opinion] She joined four clubs last year and none this year: clubs have biscuits, not trophies. — *möglich*: Freetime rana
- `rana_x_no_game_before` [opinion] She will not play anybody before a placement: you take that game in with you. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- `rana_x_respects_georgie` [opinion] She respects Georgie Santa for saying sorry and not stopping. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „Sit down beside her and watch.“]
- `rana_x_trusts_dice` [opinion] She likes dice because they have never once gone easy on anyone. — **offen**
- `rana_want` [want, tief] One trophy with her name on it, won by finishing the job. — *möglich*: Freetime rana [Option „"You don't want to join anything?"“]
- `rana_x_far_away` [want, tief] She likes the island because it is far away from everything. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"Everybody's still gawping at the island. You haven't looked at it once…]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"Everybody else on this ship is looking at the island. You've got your …]
- `rana_fear` [fear, tief] That she is exactly what the noticeboard says: the one who could not. — **offen**
- `rana_x_freezes` [fear, tief] Her hand sometimes freezes over a winning play, exactly when it matters. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „Hold up your own hand. It is shaking.“]
- `rana_like_1` [like] Being argued with as an equal — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"What should I have done on turn four?"“ › wenn !R1W(s)]
- `rana_like_2` [like] Specific, technical praise of a build or a line — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"Those studs on your collar. Did you set them yourself?"“ › wenn !chat_…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"The Locust line was good. You set it up two turns early."“ › wenn s.du…]
- `rana_like_3` [like] Being asked to test a deck — *möglich*: Freetime rana [wenn s.day % 2 === 0]; Freetime rana [Option „"Testing anything?"“ › wenn KNOWS(s, "rana_4") || DK("rana")(s)]
- `rana_like_4` [like] People who do not flinch when she snaps — **offen**
- `rana_like_5` [like] Black coffee, salt snacks, late hours — *möglich*: Freetime rana [Option „"Why up here?"“]
- `rana_like_6` [like] Loyalty to the Commons — **offen**
- `rana_like_7` [like] Rematches — *möglich*: Freetime rana [Option „"Show me that cut again."“ › Option „"Play me some time. Not ranked."“]
- `rana_like_8` [like] Silence that is not pity — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „Sit down on the stair, two steps below her, and say nothing.“ › Option …]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „Sit down on the curb, a few feet away, and say nothing.“]; Freetime rana [Option „Sit two steps below her and say nothing.“]
- `rana_x_unplayed_tables` [like] She likes the tables before anybody has played on them, and sits up on the empty Duel Terraces on the first day. — *möglich*: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) [Option „Go and sit across from Rana, and say nothing.“]; Freetime rana [Option „"Why up here?"“]
- `rana_dislike_1` [dislike] Pity, pep talks, 'you'll get it next time' — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"Are you all right?"“]; Freetime rana [Option „"Don't take it so hard. It's only the placements."“]; Freetime rana [Option „"Is it always this dark at this end?"“ › Option „"Want me to walk you b…]; Freetime rana [Option „"It'll move. You'll move it."“]; Freetime rana [Option „"Don't you ever get lonely, sitting on your own?"“]
- `rana_dislike_2` [dislike] Being let win — *möglich*: Freetime rana
- `rana_dislike_3` [dislike] Anyone mentioning Priya's team pin — **offen**
- `rana_dislike_4` [dislike] Santángel's name said with respect — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime rana [Option „"Professor Santángel could help you with the build, you know."“ › wenn …]
- `rana_dislike_5` [dislike] Being called 'cute when angry' — *möglich*: Freetime rana [Option „"You're kind of cute when you're grumpy, you know."“]
- `rana_dislike_6` [dislike] Unasked advice at match point — *möglich*: Freetime rana [Option „"Want to test against me? Not ranked."“ › Option „"Thursday, then. Oh, …]
- `rana_dislike_7` [dislike] Bullies — **offen**
- `rana_secret` [secret, tief] Rana is the eldest daughter of Samir and Hala Marika, pharmacists in a busy suburb back home who gave her one year 'to get this out of her system' and have now, grimly, given a second. She is a genuinely excellent deck-builder — careful, inventive, the kind of player who finds the line nobody else saw — and she chokes at match point. Not nerves in general: specifically the last decision of a game she is winning. Her hand physically stalls; she takes the safe line, the wrong line, any line that is not the one that ends it. It began in a regional final at seventeen when she made a winning play, her opponent (a friend) burst into tears, and Rana felt like a thief. Some part of her has refused to finish people off ever since. She does not know this is the cause; she thinks she is simply a coward. Four finals lost from ahead. Held back by Santángel's signature 'for her own good'; demoted from Rare, where her best friend and ex-roommate Priya Raman went on to a Battle Team reserve pin. The bad temper is shame wearing armor: if she bites first, nobody gets close enough to be kind, and kindness is what she cannot stand. Contradiction: she tutors frightened first-years at midnight, patiently, and would deny it under oath. Private joke: she names her Cybugs after people who annoyed her that week; if there is ever one called Rowan it is a promotion.
Route: slow. She has to be argued with, not soothed; respected as a player before anything else; and eventually helped — not told — to see what actually happens at match point. The Island Open (Days 124–126) is her last chance under the school's rules: no sanctioned win by the end of Term 2 means she is out. With the choke understood she can win it; if she does it with Rowan in the top row it is the best scene in her route.
Dark turn: she despised Brant and still goes pale when he is taken. She understands, earlier than most, that a Charter Duel with the Visitor is 'a final you cannot afford to choke in', and it terrifies and fascinates her. In a bad timeline she challenges the Visitor herself after losing the Open, staking her own memories to win back someone else's, having nothing left to lose. In a good one she is the person who, when it counts, makes the last, ugly, necessary play without flinching. — **offen**
- `rana_deck` [deck] Plays Debug Mode (Cybugs). — *möglich*: `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Sieg]; `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Niederlage]
- `rana_x_locust` [deck] Her deck is built around one sleeved Cybug LOCUST, scuffed white at one corner. — *möglich*: `pl_find_locust` (Tag 1, „Ranas Locust auf dem Teppich“)

### Was Rana Marika über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); +1
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"Those studs on your collar. Did you set them yourself?"“ › w…]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"Everybody's still gawping at the island. You haven't looked …]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"Everybody else on this ship is looking at the island. You've…]
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — **sicher** `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"It wasn't close. Your list did what it was built to do."“ › …]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „Hold up your own hand. It is shaking.“]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — **sicher** `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“)
- `rowan_deck` Plays Gather That Storm!. — **sicher** `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); `answer_rana` (Tag 1, „Rana nennt ihr Deck“) [Option „"Storm. Online, mostly."“]
- `rowan_x_beat_rana` He beat Rana Marika in the first round of the placements. — `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Sieg]
- `rowan_x_lost_to_rana` He lost to Rana Marika in the first round of the placements. — `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Niederlage]
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — **sicher** `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“)
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_counts_things` He counts things when he is nervous: seats, steps, cards. — **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `answer_rana` (Tag 1, „Rana nennt ihr Deck“) [Option „Say what you know about the deck, quietly.“]; `answer_rana` (Tag 1, „Rana nennt ihr Deck“) [Option „"It sounds interesting to me. Which one do people walk into m…]
- `rowan_x_plays_online` He knows most decks from playing against them online, never from across a real table. — `answer_rana` (Tag 1, „Rana nennt ihr Deck“) [Option „"Storm. Online, mostly."“]
- `rowan_x_covered_branden` He backed up Branden's lifebuoy 'exercise' in front of the captain: eleven seconds, he said. — **sicher** `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rowan_x_photographed_pippa` He took Pippa's own photograph with her camera as the island arrived. — **sicher** `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_door` After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk; Hedda stopped him a… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [Option „"I'm in."“ › wenn !!beach_vb_won]; Freetime inya [Option „"I'm in."“ › wenn !VB_WON(s)]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime rana

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("rana", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (72):
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Didn't push“ [Option „Sit down on the stair, two steps below her, and say nothing.“ › Option …]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked something small“ [Option „Sit down on the stair, two steps below her, and say nothing.“ › Option …]
  - +3 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Said nothing at all“ [Option „Sit down on the stair, two steps below her, and say nothing.“ › Option …]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Stayed anyway“ [Option „"I'm Rowan. I don't mean to bother you. What's your name?"“ › Option „"…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked where to be alone“ [Option „"I'm Rowan. I don't mean to bother you. What's your name?"“ › Option „"…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Went when told“ [Option „"I'm Rowan. I don't mean to bother you. What's your name?"“ › Option „"…]
  - -2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Pushed“ [Option „"Why are you sitting all the way out here by yourself?"“ › Option „"Bec…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Backed off“ [Option „"Why are you sitting all the way out here by yourself?"“ › Option „"You…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Noticed, and let it lie“ [Option „Say nothing. Let her see that you heard.“]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Thanked her plainly“ [Option „"Thanks for not saying it."“]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Left it shut“ [Option „Nod, once, and leave it shut.“]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Apologized without a speech“ [Option „"I asked something that wasn't mine to ask. I'm sorry."“]
  - +2 `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) „Respected the game“ [Sieg]
  - +1 `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) „Won without gloating“ [Niederlage]
  - +1 `answer_rana` (Tag 1, „Rana nennt ihr Deck“) „Asked, and didn't push“
  - +2 `answer_rana` (Tag 1, „Rana nennt ihr Deck“) „Read the names“ [Option „Say what you know about the deck, quietly.“]
  - +1 `answer_rana` (Tag 1, „Rana nennt ihr Deck“) „Asked the right question“ [Option „"It sounds interesting to me. Which one do people walk into most?"“]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked what she was looking for“ [Option „Sit with her for a while and say nothing.“ › wenn !chat_rana_1 && ASHOR…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Stayed, and said nothing“ [Option „Sit with her for a while and say nothing.“ › wenn !chat_rana_1 && ASHOR…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked what she saw“ [Option „Sit quietly, and find out what she is really looking at.“ › wenn !chat_…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Stayed, and said nothing“ [Option „Sit quietly, and find out what she is really looking at.“ › wenn !chat_…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked the real question“ [Option „"Everybody's still gawping at the island. You haven't looked at it once…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Gave her something to say“ [Option „"Everybody's still gawping at the island. You haven't looked at it once…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Gave her something to say“ [Option „"Everybody else on this ship is looking at the island. You've got your …]
  - +3 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Praised the work, exactly“ [Option „"Those studs on your collar. Did you set them yourself?"“ › wenn !chat_…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked about the rule“ [Option „"Those studs on your collar. Did you set them yourself?"“ › wenn !chat_…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Didn't flinch“ [Option „"Those studs on your collar. Did you set them yourself?"“ › wenn !chat_…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked about the sheet“ [Option „"Does the sheet work?"“]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Took the next rock“ [Option „Sit down on the next rock along, and say nothing.“]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Talked about the line“ [Option „"Nobody. It was waiting for one thing. I didn't give it the thing."“ › …]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Praised the list, not her“ [Option „"It wasn't close. Your list did what it was built to do."“ › wenn s.due…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Said nothing about it“ [Option „"I'm not going to say anything about any of it."“]
  - +2 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Talked about her build“ [Option „"The Locust line was good. You set it up two turns early."“ › wenn s.du…]
  - +2 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Asked her, as an equal“ [Option „"What should I have done on turn four?"“ › wenn !R1W(s)]
  - +2 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Brought back her Locust“ [Option „Give her the Locust from the carpet.“ › wenn pl_has_locust && !pl_locus…]
  - -1 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Asked if she was all right“ [Option „"Are you all right?"“]
  - +2 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Sat with her without asking“ [Option „Sit down on the curb, a few feet away, and say nothing.“]
  - +2 `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) „Showed her his hands“ [Option „Hold up your own hand. It is shaking.“]
  - +1 `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) „Watched without talking“ [Option „Sit down beside her and watch.“]
  - +1 `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) „Found her Locust“ [wenn pl_locust_zeynep && !pl_locust_back]
  - +1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Sat and said nothing“ [Option „Go and sit across from Rana, and say nothing.“]
  - +1 `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) „Passed the shell, like me“ [Option „Pass it on, the way Rana did.“]
  - -1 System 50l-ladder.js „Turned down their ranked challenge“ [Option „"Not today."“]
  - +2 Freetime rana „Asked about her build“ [Option „"Show me that cut again."“]
  - -1 Freetime rana „Said it was only the placements“ [Option „"Don't take it so hard. It's only the placements."“]
  - +1 Freetime rana „Sat without talking“ [Option „Sit two steps below her and say nothing.“]
  - +1 Freetime rana „Let her talk shop“ [Option „"You knew the Storm deck."“ › wenn row_knows_handle]
  - -1 Freetime rana „Said I should coach“ [Option „"You knew the Storm deck."“ › wenn row_knows_handle › Option „"You shou…]
  - -2 Freetime rana „Called her cute when grumpy“ [Option „"You're kind of cute when you're grumpy, you know."“]
  - -1 Freetime rana „Offered to walk me back“ [Option „"Is it always this dark at this end?"“ › Option „"Want me to walk you b…]
  - +1 Freetime rana „Didn't flinch“ [Option „"Are we?"“]
  - -1 Freetime rana „Pep talk“ [Option „"It'll move. You'll move it."“]
  - +1 Freetime rana „Stood next to her“ [Option „Stand next to her anyway.“ › wenn s.day === 2 && s.minutes >= 465 && s.…]
  - -1 Freetime rana „Offered to walk her to the board“ [Option „"Want company on the walk down to the board?"“]
  - +2 Freetime rana „Took the right hand at her table“ [Option „Sit down across from her and take over the right hand.“]
  - +1 Freetime rana „Sat with my back to the room as well“ [Option „Sit down with your back to the room as well.“]
  - -1 Freetime rana „Asked about last year“ [Option „"What was last year like?"“]
  - -1 Freetime rana „Pep talk“ [Option „"You'll make the team, you know. You're better than half of them."“]
  - +2 Freetime rana „Offered to stand at the back with her“ [Option „"Want to stand at the back together?"“]
  - -1 Freetime rana „Said the obvious about her hands“ [Option „"So they only shake when it counts? That's worse, isn't it?"“]
  - +1 Freetime rana „Asked, as an equal“ [Option „"How can you tell?"“]
  - -2 Freetime rana „Suggested coaching instead of playing“ [Option „"You'd make a good coach, you know. Ever thought about that instead?"“]
  - +1 Freetime rana „Offered to pass with her“ [Option „"I'll pass it too, if you like."“ › wenn s.day === 5 && s.minutes >= 11…]
  - -1 Freetime rana „Pushed her to take the shell“ [Option „"Come on, say something when it comes round. Everyone else is."“ › wenn…]
  - +2 Freetime rana „Tested her deck“ [Option „"Testing anything?"“ › wenn KNOWS(s, "rana_4") || DK("rana")(s)]
  - -2 Freetime rana „Brought up Santángel respectfully“ [Option „"Professor Santángel could help you with the build, you know."“ › wenn …]
  - +1 Freetime rana „Stayed in the quiet“ [Option „"I'll sit here, then."“]
  - -1 Freetime rana „Pitied her“ [Option „"Don't you ever get lonely, sitting on your own?"“]
  - -1 Freetime rana „Mentioned my extra year“ [Option „"First weekly sheet tomorrow."“ › Option „"You'll climb, though. You've…]
  - -1 Freetime rana „Gave me advice I didn't ask for“ [Option „"Want to test against me? Not ranked."“ › Option „"Thursday, then. Oh, …]
  - … und 2 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- inya>rana +1 ab Tag 1 „roommates“: Bungalow 3. Rana has hung a sheet round her bed like a wall; Inya talks to her through it and asks for deck advice on purpose. Friends, mor…
- livvie>rana +1 ab Tag 1 „roommates“: Bungalow 3. Rana pretends not to see the skipped meals and leaves crackers on Livvie's bunk 'by mistake'.
- nathan>rana +2 ab Tag 1 „friends“: Thinks they are friends. Announced her hold-back to the whole dock on Day 1.
- rana>inya +1 ab Tag 1 „roommates“: The green-haired one will not stop talking through the sheet. By about the third week Rana has, grudgingly, started answering.
- rana>livvie +1 ab Tag 1 „roommates“: The only person in the bungalow who works later than Rana sulks. She respects that, and says nothing about the spreadsheet in the wardrobe.
- rana>kenji +2 ab Tag 0 „friends“: The one teammate from her old year who never changed how he spoke to her.
- rana>priya -1 ab Tag 0 „rivals“: Priya got the team pin while Rana got the gray collar. Rana cannot sit in that chair.
- rana>nathan -2 ab Tag 1 „distrusts“: He read her shame off a noticeboard at full volume. She has not forgiven it, though she knows he meant nothing.
- rana>santangel -2 ab Tag 0 „distrusts“: He signed the form that held her back.
- rana>brant -3 ab Tag 0 „enemies“: He calls her 'Oh-for-a-year'. She has a Cybug named after him.
- rana>ophelia +2 ab Tag 0 „friends“: One of the few from her old year who neither pities nor avoids her. No jokes. Rana finds that restful.
- rana>dmitri +2 ab Tag 8 „friends“: The one person awake when she is. He does not ask about last year.
- brant>rana -3 ab Tag 0 „enemies“: An easy target who bites back.
- kenji>rana +2 ab Tag 0 „friends“: Came up in the same intake; he still scrims with her at midnight because she is the best builder he knows.
- priya>rana +2 ab Tag 0 „friends“: Her roommate and best friend last year; she saves her a chair that stays empty.
- santangel>rana +2 ab Tag 0 „protégé“: He believes holding her back was a mercy; he sees his own lost final in her.
- ophelia>rana +2 ab Tag 0 „friends“: They came in together. Ophelia thinks what was done to Rana was stupid and has said so to the department head's face.
- dmitri>rana +2 ab Tag 8 „friends“: She tutors at the kitchen table until one; he brings the thermos. Neither has ever mentioned it by day.
- keoni>rana +2 ab Tag 6 „friends“: He mended her bunk light, and she thanked him the way people pay a bill.
- shirin>rana +1 ab Tag 10 „colleagues“: Somebody tutors the bungalows at midnight better than her desk does. Shirin has a fair idea who, and has sent her three students without a …

Änderungen in Szenen:
- Haltung rana→baylee +1 (Told Nathan to leave her be) — `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn follow_nathan && follow_baylee]
- Haltung rana→hana -1 (Announced her as a repeating year in front of the benches) — `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“)
- Haltung livvie→rana +1 (Left her the bunk by the window) — `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [Option „"Is the bungalow all right?"“]
- Haltung nathan→rana +1 (Rowan made him hear how 'repeating year' sounds) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"Her name's Rana."“]
- Haltung rana→rowan +1 (Said it out loud) — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]

### Flags rund um Rana Marika (gesetzt → gelesen)

- `chal_rana_no` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → nirgends gelesen
- `deck_skipped_rana` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → nirgends gelesen
- `fd_rev_rana` ← System 96-market.js → nirgends gelesen
- `pl_nathan_rana` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → nirgends gelesen
- `pl_rana_build` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → nirgends gelesen
- `pl_rana_hands` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → nirgends gelesen
- `pl_rana_santangel` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → nirgends gelesen
- `placement_rana_won` ← `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) → nirgends gelesen
- `rana_apologised` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → nirgends gelesen
- `rana_came_back` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- `rana_deck_talk` ← `answer_rana` (Tag 1, „Rana nennt ihr Deck“) → nirgends gelesen
- `rana_knew_joke` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“)
- `rana_left_first` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- `rana_list_word` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- `rana_pressed` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- `rana_said_repeating` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
- `rana_tutor_known` ← Freetime rana → Freetime rana, Logik in 93-talk-g1.js
- `rel_inya_rana` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `rel_livvie_rana` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `supper_with_rana` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → Freetime rana

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
