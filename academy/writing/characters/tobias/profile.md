---
id: tobias
kind: profile
---

# Tobias Crowe — Profil

> Grundlage: Bibel `cast.CAST.tobias` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 20 J. · m · CP · commons B6 · Deck „Smash and Grab (Andras, with Sid)“ · nicht romanceable

### Auftritte in erzählten Szenen (18)

- Tag 1 08:00 · `meet_tobias` (character/optional, 58 Zeilen) — Auf der mittleren Bank des Vordecks sitzt ein schwarzhaariger Junge mit gebrochener Nase, Hände in den Taschen, neben einer silbernen Deckbox, die nicht ihm ge…
- Tag 1 11:20 · `row_b6` (character/optional, 29 Zeilen) — Auf der Veranda von Bungalow 6, gleich neben Rowans eigenem, halten drei Jungen sorgfältig Abstand voneinander: Sammy brütet im schwarzen Mantel am Rand des Sc…
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 6 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:29 · `placement_r2` (spine/mandatory, 3 Zeilen) — Zweite Runde am selben Feature-Tisch. Je nach Ergebnis gegen Rana spielt Rowan gegen eine von neun festgelegten Gegnerinnen bzw. Gegnern; danach ist er mit 0, …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 3 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 2 · `rl_teammates` (spine/optional, 5 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 3 21:45 · `tod_night` (side/mandatory, 25 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Tag 5 20:05 · `bf_dance` (spine/skippable, 3 Zeilen) — Nach dem Singen tragen Rafa und Baylee ein Bankett auf ausgehängten Bungalowtüren heran, Ed spielt seine drei Akkorde, Jessica holt ihre Geige, Tobias erkennt …
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `pl_r1_watch`, `supper_call`, `day2_walk`, `or_hall`, `or_tour_stations`, `or_lunch_tables`, `or_tour_commons_talks`, `date_fiona`, `bf_embers`

### Kennenlernen (`met_tobias`)

- **Sicher** kennengelernt in: `placement_r2` (Tag 1, „Placement Runde 2“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“). Ab dann stellt sich Tobias Crowe **nie wieder vor**.
- Möglich auch in: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), Freetime tobias

### Was Rowan über Tobias Crowe erfahren kann (62 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `tobias_habit` [habit] pricing an object aloud as he looks at it — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“); `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"Loser owes the other a favor."“ › wenn { const k = w && w.stake; if (!…]; Freetime tobias; +2
- `tobias_x_anime` [hobby] His boxing club had the old anime tapes; Tomorrow's Joe is the only thing he has ever called beautiful. — **offen**
- `tobias_x_back_to_wall` [habit] He sits with his hood up and his back to the wall. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); Freetime tobias [Option „"Come and sit by the fire."“ › wenn f.every(g => g(s))]
- `tobias_x_boxing` [history] He learned to box at a church club back home; his broken nose was a boy called Dougie, who had a good left. — *möglich*: Freetime tobias [Option „"How'd you break your nose?"“ › wenn !f(s)]; Freetime tobias [Option „"You box?"“ › wenn !f(s)]
- `tobias_x_church_boxing` [hobby] He learned to box at a church boxing club. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"The nose. Do I ask?"“ › wenn !chat_tobias_ferry_1]
- `tobias_x_counts_exits` [habit] He sits with his back to a wall and counts the ways out of a place. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Leona.“ › wenn !tod_asked_leona && !tod_dared_leona › Option „"…]
- `tobias_x_counts_meals` [habit] He eats like someone who has learned to count meals. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `day2_morning` (Tag 2, „Aufwachen und Pflichtfrühstück bei Mama“)
- `tobias_x_dorm` [history] He lives in Bungalow 6 in the Commons, with Sammy and Dmitri. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“); `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn !s.flags["met_" + id]]; Freetime sammy; +1
- `tobias_x_fast_hands` [skill] He deals with a speed that has nothing to do with card games. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Sieg]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Niederlage]
- `tobias_x_folds_laundry` [habit] He folds other people's forgotten laundry (bungalow five's shirts) and won't admit to it. — *möglich*: Freetime tobias [Option „"It's you, isn't it? Folding them."“]
- `tobias_x_from_saltgate` [history] He comes from Saltgate, a wet brick mill town nobody has heard of. — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [Option „"Where are you from, Tobias? I can't place the accent."“ › wenn !tobias…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [Option „Lean on the rail by Tobias.“ › wenn !chat_tobias_done › Option „"What d…]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"Where's the accent from? I can't place it."“ › wenn !chat_tobias_ferry…]
- `tobias_x_kid_photo` [history, tief] The most valuable thing he owns is a school photo of a kid; he will not say whose. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]
- `tobias_x_knows_flowers` [relation, tief] He knows who has been leaving unsigned flowers on Fiona's porch, and will not say. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tobias_x_minds_lost_property` [habit] He keeps an eye on things people leave lying about and coughs when the owner walks past. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"Anybody else leave their silver lying about?"“ › wenn chat_tobias_ferr…]
- `tobias_x_nose_broken_twice` [body] His nose has been broken twice: once fairly, in a boxing ring, and once not in a ring. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"The nose. Do I ask?"“ › wenn !chat_tobias_ferry_1]
- `tobias_x_one_holdall` [history] Everything he owns is in one holdall; unlike the rich students, he has no house to go back to if this goes wrong. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"Where's the accent from? I can't place it."“ › wenn !chat_tobias_ferry…]
- `tobias_x_protects_sammy` [relation] He has quietly let it be known that nobody is to bother Sammy. — *möglich*: Freetime tobias
- `tobias_x_quiet_favors` [habit] He does people quiet favors and doesn't want them to know it was him. — *möglich*: Freetime tobias
- `tobias_x_saltgate` [history] He is from Saltgate, and that is all he says about it. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: Freetime tobias [Option „"Where are you from, Tobias?"“ › wenn !s.flags[k]]
- `tobias_x_scarred_knuckles` [body] He has scarred knuckles and surprisingly careful hands. — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [Option „Lean on the rail by Tobias.“ › wenn !chat_tobias_done › Option „"Is the…]
- `tobias_x_sister_sixteen` [family] His sister is sixteen, still in Saltgate, and sharper than he is. — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [Option „Lean on the rail by Tobias.“ › wenn !chat_tobias_done › Option „"What d…]
- `tobias_x_watches_bags` [habit] He keeps watch over the bags the rich students leave lying about, for their sake. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); Freetime tomi [Option „"Do you ever swim?"“ › wenn f.every(g => g(s))]; Freetime tobias [wenn f.every(g => g(s))]; Freetime tobias [wenn !f(s)]
- `tobias_x_watches_for_sammy` [relation] He looks up when Sammy comes into a room, though he pretends to be looking at the door. — *möglich*: `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- `tobias_x_working` [relation] Whenever anyone asks what he was doing near Freya, he says he was 'working'; his ears go red. — *möglich*: Freetime tobias
- `tobias_1` [trait] He has a way of looking a room over that makes people check their pockets. — **sicher**: `placement_r2` (Tag 1, „Placement Runde 2“); *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“); `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [Option „"Do you know the two on the benches behind us?"“ › wenn !chat_sammy_fer…]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"Somebody could walk off with that."“]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"The boy in the black coat says you looked at him and he checked his po…]; +1
- `tobias_2` [trait] He is unfailingly decent to anyone poor, small or picked on, and has never taken so much as a sleeve from the Commons. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“); `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [Option „"You saw everybody come aboard. What did you see?"“ › wenn !chat_dmitri…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [Option „"Sammy. Drink some water."“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › Option „"…]; +4
- `tobias_3` [trait] His deck batters you with one fighter while a thief lifts the best card out of your deck. — **sicher**: `placement_r2` (Tag 1, „Placement Runde 2“)
- `tobias_4` [trait] He calls the Academy 'a club for fat cats' and says so in class. — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [Option „Lean on the rail by Tobias.“ › wenn !chat_tobias_done › Option „"What d…]; Freetime tobias [Option „"What do you make of the place so far?"“]
- `tobias_5` [trait] There is a floorboard by his bed that does not sit flat. — **offen**
- `tobias_6` [trait] Things that went missing from the bully of Rare Hall have a way of turning up back on their owners' pillows. — **offen**
- `tobias_7` [trait] He grew up in care in Saltgate and learned to box at a church club. — **offen**
- `tobias_8` [trait] He sends money every month to a younger sister who is still in the system. — **offen**
- `tobias_9` [trait] He has brought a crowbar to a card school, and has a list of doors. — **offen**
- `tobias_10` [trait] Classical music is his guilty pleasure: he can name most pieces within a few bars, from the one radio station in the care home that had no adverts, and would much rather nobody knew. — *möglich*: `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `tobias_x_names_bach` [event] At the Bonfire Mixer he named Jessica's Bach from his rock before he could stop himself ('Radio. In the home.'); she let him choose the next piece. — *möglich*: `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `tobias_x_placement` [event] He went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; Freetime tobias [wenn f.every(g => g(s))]; Freetime tobias [wenn !f(s)]
- `tobias_x_placement_r1` [event] He beat Ed in his first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"How did your game go?"“]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"How did your first go?"“]
- `tobias_x_week1_rise` [event] On the first weekly sheet he went up six, taking the place off a Spectral boy. — *möglich*: Freetime tobias
- `tobias_x_expects_suspicion` [opinion] He knows how rich students see a bungalow boy holding their silver, and plans around it. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"Why not take it back to him?"“]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"He counted them. In front of you."“]
- `tobias_x_keeps_reasons` [opinion] He believes you should never tell people your reasons, because they will learn how to use them. — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [Option „Lean on the rail by Tobias.“ › wenn !chat_tobias_done › Option „"What d…]
- `tobias_x_no_clubs` [opinion] He signed no clubs: clubs are for people with spare evenings, and there is no boxing club. — *möglich*: Freetime tobias
- `tobias_x_no_money_row` [opinion] He will not play the Commons for money; the Tower, he says, he would happily take a week of pocket money off. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"Ten a side?"“ › wenn WAGER_EV(a, s) && WAGER_EV(b, s)]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"Nothing. Just the game."“]
- `tobias_x_respects_sammy` [opinion] He thinks Sammy, skint and spending all he had on turning up as somebody, is the bravest person on the deck. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"The boy in the black coat says you looked at him and he checked his po…]
- `tobias_x_thief_rule` [opinion, tief] He admits he has stolen, but never from anybody who would miss it; that, he says, is the whole rule. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]
- `tobias_want` [want, tief] Enough to get his sister out and set up — and to take it from people who will not feel the loss. — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [Option „Lean on the rail by Tobias.“ › wenn !chat_tobias_done › Option „"What d…]
- `tobias_fear` [fear, tief] Being the kind of thief who takes from someone with nothing; and Keeley learning what he does. — **offen**
- `tobias_like_1` [like] Straight dealing — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"The nose. Do I ask?"“ › wenn !chat_tobias_ferry_1 › Option „"What happ…]
- `tobias_like_2` [like] People who share what little they have — **offen**
- `tobias_like_3` [like] A lock worth the trouble — *möglich*: Freetime tobias
- `tobias_like_4` [like] Standing up to bullies — **offen**
- `tobias_like_5` [like] Boxing, done properly — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"The nose. Do I ask?"“ › wenn !chat_tobias_ferry_1 › Option „"Do you st…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]; Freetime tobias [Option „"How'd you break your nose?"“ › wenn !f(s)]; Freetime tobias [Option „"You box?"“ › wenn !f(s)]
- `tobias_like_6` [like] Being trusted with something valuable (he will not take it) — **offen**
- `tobias_like_7` [like] Tea with three sugars — *möglich*: Freetime tobias
- `tobias_x_bacon` [like] He eats bacon every morning, three rashers, and says so to Hedda's face. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › Option „"…]
- `tobias_dislike_1` [dislike] Wealth worn as a right — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); Freetime tobias [Option „"You're definitely looking."“ › Option „"Well, they've earned it, I sup…]
- `tobias_dislike_2` [dislike] Bullies who pick down — **offen**
- `tobias_dislike_3` [dislike] Being watched by staff — *möglich*: Freetime tobias [Option „"How'd you break your nose?"“ › wenn !f(s) › Option „"Do you still box?…]
- `tobias_dislike_4` [dislike] Snitches — *möglich*: Freetime tobias [Option „"If anyone bothers Sammy, I'll tell Ms. Kirishima."“]
- `tobias_dislike_5` [dislike] Charity with a speech attached — *möglich*: Freetime tobias [Option „"What did you make of supper?"“]; Freetime tobias [Option „"Don't you want to swim?"“ › Option „"Somebody should get you a proper …]
- `tobias_dislike_6` [dislike] Questions about where something came from — *möglich*: Freetime tobias [Option „"The talking's the point, though."“ › Option „"Where'd you get your dec…]; Freetime tobias [Option „"Where'd you learn prices like that? Did you sell things on?"“]
- `tobias_secret` [secret, tief] Tobias Crowe went into care in Saltgate at seven with his sister Keeley, then three, and came out of it at eighteen alone, because the system separated them at her second placement. He boxed, he thieved, he did four months in a young offenders' unit for a warehouse job, and he has a code as rigid as Eberhart's regimen: never from the weak, never with violence against someone who cannot hit back, and a share always goes to somebody worse off — beginning, he says with a straight face, with himself, since he is poor. He sees himself as a modern Robin Hood and is honest enough to grin at the description. He qualified at an open regional with a deck built entirely from stolen cards and regards the Academy as the richest building he has ever been let into by the front door: 'a club for fat cats', with a founder who keeps sixty cards worth a street of houses in a sea-chest. He is here to rob it. He has smuggled in a crowbar (under the floorboard, with a roll of coins, a set of picks and Keeley's school photograph), and he has a list: Ashton Beaumont-Lyle's cufflinks and cravat pins; Jessica Montclair's three caskets; the campus store's cash box; and, as the season's real prize, the Card Archive.
Complications, in the order he meets them. Jessica: he cases her suite within a fortnight, follows her into town, and sees her come out of the pawn shop with a ticket — and understands at once, as only someone who has pawned things can, that the caskets are all she has. He crosses her off the list and tells no one; it is the first crack in his theory about the rich. Brant Kessler: a bully who robs the poor is, to Tobias, the lowest thing alive; from about Day 9 the cards Brant extorts start reappearing on their owners' pillows, and Brant never works out how. Leona Helical: he knows a professional's walk when he sees one and has kept quiet about hers. Fiona Blackwood: he knows who leaves flowers lifted from the Spectral terrace planters on her porch, and will not say (who it is: OPEN). Marrow: from Day 61 a man in a gray suit is exactly the fat cat Tobias came to rob, and Tobias is exactly the kind of tool such a man would try to hire (what Marrow wants on the island is OPEN); he would enjoy robbing Marrow more.
After Brant's collapse: he took Brant's hoard back from him card by card, and then saw what was done to him in a single night — everything taken, by the rules, with the owner's consent. It is the purest robbery he has ever heard of, and it turns his stomach. 'That's not thieving. A thief leaves you yourself.' He is at risk because he would stake anything on a job, and an asset because the Card Archive, Chuck's sea-chest and Umbra House are all doors, and he opens doors. Arc: from robbing the school to robbing FOR it. — **offen**
- `tobias_deck` [deck] Plays Smash and Grab (Andras, with Sid). — **sicher**: `placement_r2` (Tag 1, „Placement Runde 2“); *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn !R2W(s)]

### Was Tobias Crowe über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !tobias_ferry_met]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“); `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [Option „Lean on the rail by Tobias.“ › wenn !chat_tobias_done › Optio…]; +1
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn row_b6_names]; **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_deck` Plays Gather That Storm!. — **sicher** `placement_r2` (Tag 1, „Placement Runde 2“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — **sicher** `placement_r2` (Tag 1, „Placement Runde 2“)
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — **sicher** `placement_r2` (Tag 1, „Placement Runde 2“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn !R2W(s)]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"Where's the accent from? I can't place it."“ › wenn !chat_to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Op…]; +1
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn TOD_FS(s) && freya_open_secret]
- `rowan_x_freya_porch` He spends evenings on Freya's porch. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !TOD_FS(s) && !TOD_FN(s) && freya_kissed]
- `rowan_x_declined_freya` He turned Freya down, kindly, and they stayed friends. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !TOD_FS(s) && (freya_declined || freya_friends)]
- `rowan_x_fiona_candle` On the ferry he kept Fiona's candle alight for her in a high wind. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn fiona_ferry_candle]
- `rowan_x_tod_thought_freya` At Fiona's Truth or Dare he said Freya was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_pippa` At Fiona's Truth or Dare he said Pippa was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Pippa."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_fiona` At Fiona's Truth or Dare he said Fiona was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Fiona."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_ashton` At Fiona's Truth or Dare he named Ashton, dryly, as the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Ashton. Somebody ought to."“ › wenn TOD_…]
- `rowan_x_tod_thought_marit` At Fiona's Truth or Dare he said Marit was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Marit."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_inya` At Fiona's Truth or Dare he said Inya was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Inya."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_kiss_freya` On a dare at Fiona's bonfire he kissed Freya. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_kissed_freya` He has kissed Freya. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 …]
- `rowan_x_tod_kiss_pippa` On a dare at Fiona's bonfire he kissed Pippa on the cheek. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Kiss Pippa on the cheek.“ › wenn TOD_AFF(s…]
- `rowan_x_tod_kiss_marit` On a dare at Fiona's bonfire he kissed Marit on the cheek. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Marit, across the fire, if she'll let …]
- `rowan_x_tod_kiss_inya` At Fiona's Truth or Dare he asked Inya, on Freya's dare, and she kissed him: 'Now it's not a dare, it's a dec… — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Inya, across the fire, if she wants to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]
- `rowan_x_tod_kiss_fiona_hand` On a dare at Fiona's bonfire he kissed the back of Fiona's hand. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Cross the circle and kiss the back of Fion…]
- `rowan_x_tod_kiss_bottle` Dared to kiss somebody at Fiona's bonfire, he kissed the bottle instead. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Pick up the bottle and kiss that.“]
- `rowan_x_tod_worst_loss` On Inya's dare at Fiona's fire he told the whole circle his worst ranked loss, move by move. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_na…]
- `rowan_x_fixed_dryer` He once broke a dryer at his aunt's laundromat, then fixed it himself (the belt). — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]
- `rowan_x_threw_mouse` He once threw a computer mouse at a wall after a bad ranked game. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A mouse. I threw it at a wall after a ba…]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"No. Not with everyone watching."“]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn s.duels["placement_r2"] === "won"]; Freetime tobias [wenn f.every(g => g(s))]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_door` After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk; Hedda stopped him a… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [Option „"I'm in."“ › wenn !!beach_vb_won]; Freetime inya [Option „"I'm in."“ › wenn !VB_WON(s)]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime tobias

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("tobias", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (63):
  - +3 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Plain question“ [Option „"Where are you from, Tobias? I can't place the accent."“ › wenn !tobias…]
  - +3 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Remembered Saltgate“ [Option „"Is the row anything like Saltgate, Tobias?"“ › wenn tobias_said_saltga…]
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [Sieg]
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [Niederlage]
  - +2 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Asked his opinion“ [Option „Lean on the rail by Tobias.“ › wenn !chat_tobias_done › Option „"Is the…]
  - +2 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Heard his reason“ [Option „Lean on the rail by Tobias.“ › wenn !chat_tobias_done › Option „"What d…]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Saw what he was doing“ [Option „"And you've been guarding it ever since."“]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Looked at him first“ [Option „"Somebody could walk off with that."“]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Saw the insult“ [Option „"He counted them. In front of you."“]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Wanted better for him“ [Option „"You could have said something."“]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Sat and said nothing“ [Option „Say nothing. Sit down where the box was.“]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Straight answer“ [Option „"A deck and a phone with a cracked screen."“]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Nothing to hide“ [Option „"Nothing. I checked before I left."“]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Asked about the boxing“ [Option „"The nose. Do I ask?"“ › wenn !chat_tobias_ferry_1 › Option „"Do you st…]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Took no for an answer“ [Option „"The nose. Do I ask?"“ › wenn !chat_tobias_ferry_1 › Option „"What happ…]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „No pity, one joke“ [Option „"Where's the accent from? I can't place it."“ › wenn !chat_tobias_ferry…]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Took it seriously“ [Option „"Where's the accent from? I can't place it."“ › wenn !chat_tobias_ferry…]
  - -1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Pitied him“ [Option „"Where's the accent from? I can't place it."“ › wenn !chat_tobias_ferry…]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Spoke up for the kid“ [Option „"The boy in the black coat says you looked at him and he checked his po…]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Played him straight“ [Sieg]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Didn't sulk“ [Niederlage]
  - +1 `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) „Let Dmitri sleep“ [wenn s.vars.or_seat === k › Option „"Should we wake him?"“]
  - +1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Let him say it“ [Option „Glance at Tobias.“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Let the kid be“ [Option „Towards Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › Option „"…]
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Leaned on the kid“ [Option „Towards Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › Option „"…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Took the answer, left it“ [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]
  - -2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Fished for more“ [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Didn't ask whose“ [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked whose“ [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Fair dare“ [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Good sport“ [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]
  - +1 `bf_embers` (Tag 5, „Glut“) „Raked the ash with me“ [Option „Help Tobias rake the ash over the embers.“]
  - -1 Freetime tobias „Said the Rare lot earned it“ [Option „"You're definitely looking."“ › Option „"Well, they've earned it, I sup…]
  - -1 Freetime tobias „Wanted staff to let me in“ [Option „"How'd you break your nose?"“ › wenn !f(s) › Option „"Do you still box?…]
  - +1 Freetime tobias „Understood about Dougie“ [Option „"How'd you break your nose?"“ › wenn !f(s) › Option „"Sounds like Dougi…]
  - -1 Freetime tobias „Made a speech of my sugar“ [Option „"Three sugars?"“ › Option „"I'll pick you up a bag of sugar in town. Le…]
  - -1 Freetime tobias „Wanted to tell staff“ [Option „"If anyone bothers Sammy, I'll tell Ms. Kirishima."“]
  - +1 Freetime tobias „Noticed the same thing“ [Option „"What did you make of supper?"“]
  - +1 Freetime tobias „Sat with me at the fountain“ [Option „Sit down on the fountain rim beside him.“]
  - -1 Freetime tobias „Told me to cheer up“ [Option „"Cheer up. You look like somebody died."“]
  - -1 Freetime tobias „Said I could sit with the Tower“ [Option „"You could go and sit up there today. Nobody's enforcing it."“]
  - +1 Freetime tobias „Passed the salt“ [Option „Pass him the salt before he asks for it.“]
  - -1 Freetime tobias „Pushed me to have a go“ [Option „"Go on, have a go. Nobody's in there."“]
  - +1 Freetime tobias „Stood and looked with me“ [Option „Stand beside him and look at the bags too.“]
  - -1 Freetime tobias „Wanted me to ask for money“ [Option „"You should get paid for this. Ask her."“]
  - +1 Freetime tobias „Scraped the hull with me“ [Option „Pick up the other scraper and take the other side of the hull.“]
  - +1 Freetime tobias „Watched the net-men with me“ [Option „Take the next crate and watch a game with him.“]
  - -1 Freetime tobias „Offered to look after me“ [Option „"Let me get you a tea from somewhere. You look like you could use looki…]
  - +1 Freetime tobias „Sat out with me“ [Option „"Sit on the bottom step a minute before you go in."“]
  - -1 Freetime tobias „Told me off for walking home“ [Option „"You shouldn't walk back from town alone at night, you know."“]
  - -1 Freetime tobias „Asked where my deck came from“ [Option „"The talking's the point, though."“ › Option „"Where'd you get your dec…]
  - +1 Freetime tobias „Suggested a boxing club“ [Option „"You should start a boxing club."“]
  - -1 Freetime tobias „Told me to relax“ [Option „"Come and sit by the fire."“ › wenn f.every(g => g(s)) › Option „"Nobod…]
  - +1 Freetime tobias „Brought me a marshmallow“ [Option „"Want a marshmallow?"“ › wenn f.every(g => g(s))]
  - -1 Freetime tobias „Sneered at the pawnshops“ [Option „"Going to town?"“ › wenn !f(s) › Option „"Pawnshops? I'd steer clear. H…]
  - +1 Freetime tobias „Asked about the watch“ [Option „"Are you going to buy it?"“]
  - -2 Freetime tobias „Asked where I learned prices“ [Option „"Where'd you learn prices like that? Did you sell things on?"“]
  - +2 Freetime tobias „Watched the bags with me“ [Option „Sit down and watch the bags with him.“ › wenn f.every(g => g(s))]
  - -1 Freetime tobias „Wanted me to charge for it“ [Option „Sit down and watch the bags with him.“ › wenn f.every(g => g(s)) › Opti…]
  - -1 Freetime tobias „Thought I hadn't got trunks“ [Option „"Don't you want to swim?"“ › Option „"Somebody should get you a proper …]
  - -1 Freetime tobias „Wanted to tell on me“ [Option „"I'll tell them it's you. They ought to thank you."“]
  - -1 Freetime tobias „Pried about Freya“ [Option „"So you fancy Freya, then?"“]
  - +1 Freetime tobias „Teased me fair“ [Option „"Your ears went red."“]

### Grundhaltungen (Wissenskatalog `relBase`)

- ashton>tobias -2 ab Tag 3 „distrusts“: The fellow from the bungalows looks at one's cravat pin as though reading its hallmark. Ashton now counts them.
- jessica>tobias -2 ab Tag 14 „distrusts“: He looks at her jewelry as a valuer would. She does not know that he knows, or that he is the reason nobody else does.
- livvie>tobias +2 ab Tag 10 „friends“: He means well and she will not take it. He carries her boxes instead, which she allows.
- tomi>tobias +1 ab Tag 4 „teammates“: Never asks where Tobias was. Never buys what he would not want traced. They understand each other.
- gideon>tobias -3 ab Tag 6 „enemies“: A thug in a hood who has been seen on the Spectral stairs. Gideon has reported it and been ignored.
- brant>tobias -3 ab Tag 9 „enemies“: Someone is getting into his room. He suspects the Commons kid with the nose and cannot prove it.
- silas>tobias -2 ab Tag 20 „distrusts“: The boy has a bar under his coat and a list in his head. Silas is waiting to see which doors.
- odalys>tobias +2 ab Tag 2 „friends“: Hands like a boxer, manners like an altar boy at her table. She has told him she knows a rascal and to mind himself.
- sammy>tobias +1 ab Tag 1 „roommates“: Bungalow 6. Tobias terrifies him and has twice quietly dealt with people who laughed at the coat.
- leona>tobias -2 ab Tag 12 „distrusts“: He saw how she moves through a building, understood, and said nothing. That makes him the one classmate she has to watch.
- fiona>tobias +2 ab Tag 6 „friends“: He leaves flowers on the porch and then has nothing to say. She would like him better if he said it.
- freya>tobias +2 ab Tag 5 „friends“: He turned down a drink because he was 'working', which no man has ever said to her. She flirts with him on principle and he never takes the…
- tobias>sammy +1 ab Tag 1 „roommates“: The kid with the stare is harmless and trying too hard. Nobody touches him while Tobias is about.
- tobias>dmitri +1 ab Tag 1 „roommates“: Bungalow 6. The one roommate who sees what time he comes in and through which window, and has never said a word.
- tobias>leona +2 ab Tag 12 „friends“: She walks like someone counting doors. Not his business; he has kept it that way.
- tobias>fiona +2 ab Tag 6 „friends“: She talks about death the way the boxing coach did: plainly. He respects that more than he can say.
- tobias>freya +2 ab Tag 5 „friends“: Good laugh, hollow legs, no questions. He has carried her home once and locked her door from the outside.
- tobias>ashton -2 ab Tag 3 „distrusts“: Cufflinks worth a term's stipend, and he leaves them on the terrace wall.
- tobias>jessica +2 ab Tag 14 „friends“: He cased her suite, followed her to the pawn shop and understood. She is off the list, and he has told nobody what he saw.
- tobias>brant -3 ab Tag 9 „enemies“: A bully who robs the poor is the lowest thing alive. What Brant takes has been reappearing on its owners' pillows.
- tobias>tomi +1 ab Tag 4 „teammates“: The row's honest dealer. Tobias brings him nothing hot and expects fair weight; he gets it.
- tobias>livvie +2 ab Tag 10 „friends“: He left forty SC in her cardigan pocket once. She worked out whose they were and gave them back with a look he has not forgotten.
- tobias>gideon -3 ab Tag 6 „enemies“: White gloves. Says 'the cove'. Top of the list.
- tobias>silas -2 ab Tag 20 „distrusts“: The old man caught him looking at the padlock on the sealed house and only said 'not that one, lad'.
- tobias>odalys +2 ab Tag 2 „friends“: The only person on the island he calls 'ma'am'. Nothing has ever gone missing from her kitchen and nothing will.
- dmitri>tobias +1 ab Tag 1 „roommates“: Tobias keeps odd hours too, and nothing on the row has ever gone missing. Dmitri notes the times only.

Änderungen in Szenen:
- Haltung tobias→sammy +1 (Offered him a mint) — `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn chat_sammy_ferry_3]
- Haltung sammy→tobias +1 (Looked at the coat and didn't laugh) — `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [Option „"Do you know the two on the benches behind us?"“ › …]
- Haltung tobias→nathan -1 (Gawped at his broken nose) — `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn follow_nathan]
- Haltung tobias→baylee +1 (Apologized for Nathan) — `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn follow_baylee]
- Haltung tobias→sammy +1 (Spent all he had on turning up as somebody) — `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [Option „"The boy in the black coat says you looked at him a…]
- Haltung dmitri→tobias +1 (Carried an old woman's bag and wanted no coin) — `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [Option „"You saw everybody come aboard. What did you see?"“…]
- Haltung sammy→tobias +1 (Put out a jug of water for him) — `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [Option „"Sammy. Drink some water."“]
- Haltung sammy→tobias +1 (Caught him when he tripped) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung sammy→tobias +1 (Stood up for him about the coat) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Sammy.“ › wenn !tod_asked_sammy && !tod_dar…]
- Haltung tobias→leona +1 (Saw how much she notices) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Leona.“ › wenn !tod_asked_leona && !tod_dar…]
- Haltung tobias→leona +1 (Watched her lift the cufflink, a fellow professional) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Leona.“ › wenn !tod_asked_leona && !tod_dar…]
- Haltung leona→tobias +1 (Kept quiet about her sleight of hand) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Leona.“ › wenn !tod_asked_leona && !tod_dar…]
- Haltung ashton→tobias +1 (Said something true and kind about him) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_d…]
- Haltung tobias→freya +1 (Beat him fairly at arm-wrestling) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_d…]

### Flags rund um Tobias Crowe (gesetzt → gelesen)

- `chal_tobias_no` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → nirgends gelesen
- `pl2_tobias` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → Freetime tobias, Logik in 47-placement-afternoon.js
- `rel_freya_tobias` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_sammy_tobias` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_tobias_dmitri` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `rowan_owes_tobias` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → nirgends gelesen
- `t8_mar_tobias` ← System 94-town-c.js → nirgends gelesen
- `tobias_ferry_met` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)
- `tobias_knows_laundromat` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → nirgends gelesen
- `tobias_owes_favor` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → nirgends gelesen
- `tobias_said_saltgate` ← `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“), Freetime tobias → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), Freetime tobias, Logik in 42-truth-or-dare.js, Logik in 93-talk-g2.js
- `tod_asked_tobias` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime tobias
- `tod_dared_tobias` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime tobias
- `tod_pried_tobias` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime tobias
- `wager_isle_tobias_lost` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → nirgends gelesen
- `wager_isle_tobias_won` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
