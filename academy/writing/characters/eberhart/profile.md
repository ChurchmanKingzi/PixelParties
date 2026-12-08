---
id: eberhart
kind: profile
---

# Eberhart von Düsterwald — Profil

> Grundlage: Bibel `cast.CAST.eberhart` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 20 J. · m · CP · rare R101 · Deck „Iron Parade (Fighting, Toras)“ · nicht romanceable

### Auftritte in erzählten Szenen (8)

- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 4 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 · `meet_eberhart` (character/optional, 88 Zeilen) — Auf dem Vordeck schichtet ein breiter Junge mit Narbe fremde Koffer rechtwinklig, ohne darum gebeten worden zu sein: Eberhart von Düsterwald, der nur auf Frage…
- Kurzauftritte (1–2 Zeilen): `pl_r1_watch`, `pl_r3_watch`, `or_tour_rare_tower_talks`, `rl_teammates`, `bf_figures`, `mn_bex`

### Kennenlernen (`met_eberhart`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_eberhart` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), Freetime eberhart, `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)

### Was Rowan über Eberhart von Düsterwald erfahren kann (59 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `eberhart_habit` [habit] a short, correct bow of the head in place of hello, thank you or goodbye — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [Option „"The tall one who walked off with your trunk. Did you ever get to thank…]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“); `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn !met_eberhart]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); Freetime eberhart; +1
- `eberhart_x_anime` [hobby] He has seen exactly one anime, Fate/Zero, because his roommate insisted, and considers Saber's code the only sensible thing in it. — *möglich*: `mn_bex` (Tag 11, „Neben Bex am Projektor“) [Option „Trade lines about the film, fast.“ › wenn !!s.vars && s.vars.bxr_who ==…]; Freetime bex [wenn !!s.vars && s.vars.bxr_who === id && s.vars.bxr_k === key]
- `eberhart_x_ask_properly` [plan] He would not play ranked in the first days; asked properly after the first week, he agreed to a game on the Terraces. — *möglich*: Freetime eberhart [Option „"Want a game, then? Ranked."“]; Freetime eberhart [Option „"Then let me ask properly. A ranked game, when the board allows it."“]
- `eberhart_x_bad_at_lore` [skill] He is bad at Lore & History: he told Prof. Ashdown that the story on a card is for the art department. — *möglich*: Freetime eberhart [Option „"Is there anything here you're bad at?"“]
- `eberhart_x_bonfire_nine` [plan] He agreed to come down to the Bonfire Mixer for ten minutes at nine, when nobody would make a fuss. — *möglich*: Freetime eberhart [wenn s.day === d › Option „"Come down for ten minutes. You can stand at the edg…]
- `eberhart_x_checks_gate` [habit] He checks the main gate himself at ten, because nobody else does. — *möglich*: Freetime eberhart
- `eberhart_x_coins_back` [relation] He found eleven coins in his cup from Mikoto and quietly put them all back. — *möglich*: Freetime mikoto [Option „"Does he know about the cup?"“]
- `eberhart_x_dawn_swim` [habit] He swims a kilometer out to the buoy and back at six in the morning, before anybody else is on the beach. — *möglich*: Freetime eberhart
- `eberhart_x_dorm` [history] He lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“); `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn !met_eberhart]
- `eberhart_x_fences` [hobby] He fences, and asked for a fencing club; there is none on the island. — *möglich*: Freetime eberhart
- `eberhart_x_fencing_club_spring` [plan] He might start a fencing club in the spring, if somebody asked properly. — *möglich*: Freetime eberhart [Option „"You could start a fencing club."“]
- `eberhart_x_harder_regimen` [history] Coach Delgado gave him a harder regimen without his asking; he does it, and now rises at half past four. — *möglich*: Freetime eberhart [Option „"Delgado's given you extra work, hasn't she?"“]; Freetime eberhart
- `eberhart_x_keeps_room` [relation] He will not ask to move out of Rare Hall 101 away from Mikoto: 'One does not change the draw because the opponent talks.' — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"Mikoto, the boy with the gull. He says you carried his trunk up the ga…]
- `eberhart_x_listened_twice` [relation] He listened to Mikoto's whole account of the Bonfire Mixer, twice, at eleven at night. — *möglich*: Freetime eberhart [wenn s.day === d]
- `eberhart_x_paces` [habit] He measures distances in paces: the ferry deck is forty-one round, Rare Hall to the domes six hundred and ten. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“)
- `eberhart_x_protects_mikoto` [relation] He wants to be told the name of anyone who mocks Mikoto for his laughing. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"Mikoto, the boy with the gull. He says you carried his trunk up the ga…]
- `eberhart_x_rooms_with_mikoto` [relation] He shares Rare Hall 101 with Mikoto Yamaguchi. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [Option „"The tall one who walked off with your trunk. Did you ever get to thank…]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"Mikoto, the boy with the gull. He says you carried his trunk up the ga…]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“); Freetime eberhart; Freetime mikoto
- `eberhart_x_scouts_first` [habit] Before he challenges anyone, he watches their games and writes down what he sees. — *möglich*: Freetime eberhart [Option „"Who's worth watching, now the board opens?"“]; Freetime eberhart
- `eberhart_x_second_turn` [skill] He is working on his second turn, which Coach Delgado calls honest and slow. — *möglich*: Freetime eberhart [Option „"What are you working on?"“]
- `eberhart_x_shuffle_drill` [habit] He drills his shuffle for ten minutes every day: ten riffles, a cut, ten riffles. — *möglich*: Freetime eberhart [Option „"What are you doing out here? The gym's shut."“]
- `eberhart_x_squares_things` [habit] He cannot leave things crooked: he squares trunks and luggage to the finger's width and ties down loose corners. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“); `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „Take the other handle of the next one.“]; Freetime mikoto [Option „"Did the side of the room go down well?"“]
- `eberhart_x_timetable_for_mikoto` [relation] He made Mikoto a timetable copied from his own, with the five o'clock crossed out and 'Mikoto: seven' written in. — *möglich*: Freetime mikoto
- `eberhart_x_town_list` [habit] He never goes to town without a list: shoe polish, black sleeves, and a book he will not name. — *möglich*: Freetime eberhart [Option „"What would be on the list?"“]
- `eberhart_1` [trait] He trains to a written regimen pinned square to his wall: five in the morning, every day. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“); `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“); Freetime eberhart; Freetime eberhart [Option „"Congratulations. Three and oh."“]; Freetime eberhart [Option „"Doesn't the line bother you?"“]
- `eberhart_2` [trait] He bows before and after every duel and regards a sloppy shuffle as bad footwork. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „Ask what his mornings look like.“ › wenn !chat_eberhart_2]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); Freetime junho; +1
- `eberhart_3` [trait] He says no to nearly every invitation, politely, and means nothing unfriendly by it. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“); Freetime eberhart; Freetime eberhart [wenn s.day === d]
- `eberhart_4` [trait] The scar through his left eyebrow is from academic fencing, and he considers it a mark of having stood still. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"The scar. Is it rude to ask?"“ › wenn !chat_eberhart_1]
- `eberhart_5` [trait] He carries other people's heavy things without being asked and leaves before he can be thanked. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [Option „"The tall one who walked off with your trunk. Did you ever get to thank…]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“); `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"Mikoto, the boy with the gull. He says you carried his trunk up the ga…]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“)
- `eberhart_6` [trait] His roommate calls him by a cutesy nickname, and he has asked him to stop every day since the first. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [Option „"The tall one who walked off with your trunk. Did you ever get to thank…]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"Mikoto, the boy with the gull. He says you carried his trunk up the ga…]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [Option „"What did you say back to him?"“ › wenn mikoto_said_ebi]; Freetime mikoto
- `eberhart_7` [trait] He feeds the Rare Hall cat from his own plate and denies that the cat is his. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"Whose cat is that?"“]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“)
- `eberhart_8` [trait] He is the youngest son of a family with a title, a ruined house and nothing else, and he will not use the 'von' unless a form requires it. — **offen**
- `eberhart_9` [trait] He reads poetry at night, in a small worn book, and does not wish this known. — **offen**
- `eberhart_x_avoids_crowds` [trait] He avoids crowded rooms; on the ferry he stayed out of the full lounge too. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"It comes later, they tell me. I've been cold since three this morning.…]
- `eberhart_x_dry_humor` [trait] He makes very dry jokes, and it takes a moment to notice them. — *möglich*: Freetime eberhart [Option „"Do you ever do anything just for fun?"“]; Freetime eberhart [Option „"Have you ever done anything just for fun?"“ › wenn !f(s)]
- `eberhart_x_no_betting` [trait] He does not bet. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn ship_knows_wildcard]
- `eberhart_x_eleven_minutes` [event] He came down to the Bonfire Mixer at nine, as he had promised, said ten minutes, and left after eleven. — *möglich*: `bf_shell` (Tag 5, „Die Muschel“) [wenn !!(s.flags || {})[k]]
- `eberhart_x_placement` [event] He went 3–0 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); Freetime eberhart; Freetime junho; Freetime sunny
- `eberhart_x_placement_r1` [event] He beat Jun-ho in his first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime eberhart
- `eberhart_x_placement_r2` [event] He beat Freddie in his second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime eberhart
- `eberhart_x_chairs_low` [opinion] He thinks the chairs in the domes are too low, and told the floor judge so. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“); Freetime eberhart; Freetime sunny
- `eberhart_x_not_a_game` [opinion] Cards are not a game to him but a discipline to train, like footwork. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „Ask what his mornings look like.“ › wenn !chat_eberhart_2]
- `eberhart_want` [want, tief] To be better tomorrow than today, and to be let alone to do it. — **offen**
- `eberhart_fear` [fear, tief] Becoming his brother: gifted, admired and finished at twenty-five. — **offen**
- `eberhart_like_1` [like] Training partners who arrive on time and do not chatter — **offen**
- `eberhart_like_2` [like] Exact criticism of his play — **offen**
- `eberhart_like_3` [like] Being left alone without being left out — *möglich*: Freetime eberhart [Option „"Walk the avenue with me? You don't have to talk."“]
- `eberhart_like_4` [like] Courtesy: a bow returned — **offen**
- `eberhart_like_5` [like] Anyone who trains seriously at anything — **offen**
- `eberhart_like_6` [like] The cat — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Sieg]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Niederlage]
- `eberhart_like_7` [like] A rematch requested properly — **offen**
- `eberhart_x_empty_gym` [like] He is happiest with the gym to himself, as on the first town Saturday. — *möglich*: Freetime eberhart [Option „"Congratulations. Three and oh."“ › Option „"Five is a terrible hour."“]; Freetime eberhart
- `eberhart_dislike_1` [dislike] Nicknames — *möglich*: Freetime eberhart [Option „"Three and oh! Nice one, Ebby."“]
- `eberhart_dislike_2` [dislike] Being pressed to 'come along, it'll be fun' — *möglich*: Freetime eberhart [Option „"Where am I on it?"“ › Option „"Come and watch the challenges with us! …]; Freetime eberhart [Option „"Come along to the theater club with me. It'll be fun!"“]; Freetime eberhart [wenn s.day === d › Option „"Fair enough. Enjoy the quiet."“]
- `eberhart_dislike_3` [dislike] Sloppiness with cards — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „Ask what his mornings look like.“ › wenn !chat_eberhart_2]; Freetime eberhart [Option „"What's Delgado like?"“ › Option „"I just shuffle however. As long as i…]
- `eberhart_dislike_4` [dislike] Mockery of anyone weaker — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"Mikoto, the boy with the gull. He says you carried his trunk up the ga…]; Freetime eberhart [Option „"Bet Mikoto nearly fainted when Santángel called on him."“ › wenn !!(s.…]
- `eberhart_dislike_5` [dislike] Questions about the 'von' — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"What's the 'v' for, on your trunk?"“]; Freetime eberhart [Option „"So it's von Düsterwald? Are you a lord or something?"“]
- `eberhart_dislike_6` [dislike] Drunkenness, his own family's above all — *möglich*: Freetime eberhart [wenn s.day === d › Option „"Come down and have a drink. Freya's handing bottles…]
- `eberhart_secret` [secret, tief] Eberhart is the third son of an old landed family whose name is older than its roof: Schloss Düsterwald is a conference hotel now, and his father manages its car park with great dignity. He grew up among portraits of men with swords and no money, and took from it one usable thing — that what you are is what you have trained yourself to be. An older brother, Konrad, the gifted one, drank himself out of university and came home; Eberhart, sixteen, concluded that talent is nothing and discipline is everything, and has kept a daily log ever since. He fenced Mensur with a student corps at eighteen (the scar: one cut, taken without flinching, which was the point), found Pixel Parties in the corps house, and understood it at once as a martial art: a contest of nerve, distance and timing in which the cards are only the weapon. Toras, master of all weapons, is not a mascot to him; it is the correct tool.
He is not unfriendly. He is unsocial: company costs him effort he would rather spend on training, small talk is a language he does not speak, and he has never learned to refuse warmly, so he refuses briefly. He wants to be left in peace and, to his steady bewilderment, is not: his roommate Mikoto has attached himself like a burr ('Ebi'); the Rare Hall cat sleeps on his regimen; a girl in ribbons has decided he is a knight because he once carried her parasol stand up two flights without a word; Freya Nordlicht treats his composure as a personal challenge. Contradiction: the man who wants only solitude cannot see a heavy box, a frightened first-year or a stray animal without doing something about it. He reads old romantic poets at night. He respects Priya Raman — the dawn range, the stillness before release — as the one person on the island who trains the way he does, and would no more say so than miss a session.
After the first collapse he draws the soldier's conclusion: there is an opponent, it fights by rules, therefore it can be fought. He studies its games as one studies a fencer, and within weeks he believes he sees an opening. He does not. Not in the default order, but he is exactly the kind to issue a formal challenge out of principle, correctly worded, with a bow. If North Crown's captain is on the island he will have found the one other person who thinks as he does, which helps or makes it worse. — **offen**
- `eberhart_deck` [deck] Plays Iron Parade (Fighting, Toras). — **offen**

### Was Eberhart von Düsterwald über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn ship_knows_wildcard]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn !met_eberhart]; +1
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn ship_knows_wildcard]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn !ship_knows_wildcard]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_avoids_crowds` He stayed out in the cold on deck from three in the morning rather than sit in the crowded ferry lounge. — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"It comes later, they tell me. I've been cold since three thi…]
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"Cards. Every night, for years. On a screen; never once on a …]
- `rowan_x_screen_hours` For years he played four or five hours every night on a screen. — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"Cards. Every night, for years. On a screen; never once on a …]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „Ask what his mornings look like.“ › wenn !chat_eberhart_2 › O…]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Niederlage]; Freetime eberhart; Freetime eberhart [Option „Shuffle for him: ten riffles, a cut, ten riffles.“ › wenn f.e…]
- `mikoto_2` He laughs when he is nervous, which is nearly always, and it is never at the right time. — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"Mikoto, the boy with the gull. He says you carried his trunk…]
- `mikoto_x_apologizes` He apologizes constantly: to people, to a gull, to his own stomach. — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [Option „"Mikoto, the boy with the gull. He says you carried his trunk…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn placement_won]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn placement_lost]; Freetime eberhart
- `mikoto_x_two_clubs` He signed six sheets at the Club Fair and kept two: the Design Guild and, unexpectedly, the gardening club. — Freetime eberhart
- `nathan_x_shell_story` At the Bonfire Mixer his shell story about his brothers and a canoe went on so long that Mama took the shell … — Freetime eberhart [wenn s.day === d]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("eberhart", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (50):
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Caught the case“ [Option „Catch the case before it goes.“]
  - +1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Gave a useful warning“ [Option „"That one at the top is about to go."“]
  - -1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Asked about the 'von'“ [Option „"What's the 'v' for, on your trunk?"“]
  - +1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Also avoids the lounge“ [Option „"It comes later, they tell me. I've been cold since three this morning.…]
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Trains every night“ [Option „"Cards. Every night, for years. On a screen; never once on a table."“]
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Asked directly“ [Option „"The scar. Is it rude to ask?"“ › wenn !chat_eberhart_1]
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Shuffled when asked“ [Option „Ask what his mornings look like.“ › wenn !chat_eberhart_2 › Option „Tak…]
  - +1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Named a time“ [Option „Ask what his mornings look like.“ › wenn !chat_eberhart_2 › Option „"Yo…]
  - -1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Liked the nickname“ [Option „"Mikoto, the boy with the gull. He says you carried his trunk up the ga…]
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Spoke up for Yamaguchi“ [Option „"Mikoto, the boy with the gull. He says you carried his trunk up the ga…]
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Took the other handle“ [Option „Take the other handle of the next one.“]
  - +1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Noticed the cat“ [Option „"Whose cat is that?"“]
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „A clean bout“ [Sieg]
  - +1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Stood to the end“ [Niederlage]
  - -1 System 50l-ladder.js „Turned down their ranked challenge“ [Option „"Not today."“]
  - -1 Freetime eberhart „Gave him a nickname“ [Option „"Three and oh! Nice one, Ebby."“]
  - +1 Freetime eberhart „Said he would come at five“ [Option „"Congratulations. Three and oh."“ › Option „"I'll come. Five."“]
  - +2 Freetime eberhart „Kept his word about the shuffle“ [Option „"What are you doing out here? The gym's shut."“ › wenn f.every(g => g(s…]
  - +1 Freetime eberhart „Asked him a question about the game“ [Option „"Who's worth watching, now the board opens?"“]
  - +1 Freetime eberhart „Asked about his roommate“ [Option „"Doesn't the line bother you?"“]
  - +2 Freetime eberhart „Walked with him without talking“ [Option „"Walk the avenue with me? You don't have to talk."“]
  - +1 Freetime eberhart „Gave him room to make a joke“ [Option „"Do you ever do anything just for fun?"“]
  - -2 Freetime eberhart „Asked about the 'von'“ [Option „"So it's von Düsterwald? Are you a lord or something?"“]
  - +2 Freetime eberhart „Kept his word about the shuffle“ [Option „Shuffle for him: ten riffles, a cut, ten riffles.“ › wenn f.every(g => …]
  - -1 Freetime eberhart „Offered to go easy on me“ [Option „"Want a game, then? Ranked."“ › Option „"Don't worry, I'll go easy on y…]
  - -1 Freetime eberhart „Pressed me to come along“ [Option „"Where am I on it?"“ › Option „"Come and watch the challenges with us! …]
  - -1 Freetime eberhart „Told me to take a break“ [Option „"Easy. Take a break before you hurt yourself."“]
  - +1 Freetime eberhart „Asked why I train“ [Option „"Why here, and not at the tables?"“]
  - +2 Freetime eberhart „Held the bag for me“ [Option „Brace the bag for him.“]
  - +2 Freetime eberhart „Walked a length with me between the tour rooms“ [wenn !f(s) › Option „Fall in beside him for the length back, without talking.“]
  - -1 Freetime eberhart „Suggested I skip the tour“ [wenn !f(s) › Option „"Skip the rest of the tour. Nobody's counting."“]
  - +1 Freetime eberhart „Asked about the tour“ [wenn !f(s) › Option „"What's left on your tour?"“]
  - +1 Freetime eberhart „Asked about the gate“ [wenn s.minutes >= 1080 › Option „"Did anybody check it before you came?"“]
  - -1 Freetime eberhart „Told me to leave the gate to the porter“ [wenn s.minutes >= 1080 › Option „"The porter's paid for that, you know. You cou…]
  - +2 Freetime eberhart „Offered to check the gate with me“ [wenn s.minutes >= 1080 › Option „"I'll come back at ten and check it with you."“]
  - +1 Freetime eberhart „Asked about my roommate“ [Option „"Why not tell Mikoto you know?"“]
  - +2 Freetime eberhart „Walked me to the gate at ten“ [Option „"Want company as far as the gate?"“]
  - -1 Freetime eberhart „Called me Ebi“ [Option „"Night, Ebi. That's what Mikoto calls you, isn't it?"“]
  - -1 Freetime eberhart „Laughed at Mikoto“ [Option „"Bet Mikoto nearly fainted when Santángel called on him."“ › wenn !!(s.…]
  - +1 Freetime eberhart „Asked what he was bad at“ [Option „"Is there anything here you're bad at?"“]
  - -1 Freetime eberhart „Said I was good at everything“ [Option „"Is there anything here you're bad at?"“ › Option „"You'll pick it up. …]
  - -1 Freetime eberhart „Shuffles however“ [Option „"What's Delgado like?"“ › Option „"I just shuffle however. As long as i…]
  - +1 Freetime eberhart „Did not press him to join anything“ [Option „"Not joining anything, then?"“]
  - -1 Freetime eberhart „Pressed him to come along“ [Option „"Come along to the theater club with me. It'll be fun!"“]
  - +1 Freetime eberhart „Invited him without pressing“ [wenn s.day === d › Option „"Come down for ten minutes. You can stand at the edg…]
  - -1 Freetime eberhart „Invited him to drink“ [wenn s.day === d › Option „"Come down and have a drink. Freya's handing bottles…]
  - -1 Freetime eberhart „Brought up my family“ [wenn s.day === d › Option „"Fair enough. Enjoy the quiet."“ › Option „"Your fam…]
  - +1 Freetime eberhart „Gave him room to make a joke“ [Option „"Have you ever done anything just for fun?"“ › wenn !f(s)]
  - +1 Freetime eberhart „Got him onto the beach“ [Option „"Come and swim with the rest of us for once."“]
  - +1 Freetime eberhart „Asked him properly“ [Option „"Then let me ask properly. A ranked game, when the board allows it."“]

### Grundhaltungen (Wissenskatalog `relBase`)

- willas>eberhart +2 ab Tag 1 „friends“: Called him a wardrobe with a haircut. The lad didn't blink. Willas likes him.
- baylee>eberhart +2 ab Tag 12 „friends“: Quiet foreign fella. Good lifter. They nod.
- teobalt>eberhart +2 ab Tag 4 „friends“: Never volunteers, always turns up, lifts what nobody else can. Teobalt has him down as 'reliable — do not chat'.
- noor>eberhart +2 ab Tag 9 „friends“: He bows before a duel and accepts a ruling without a word. She finds his company restful, and notices that she finds it so.
- priya>eberhart +2 ab Tag 6 „friends“: The first-year who is at the gym before her. He never talks. She approves.
- rox>eberhart +2 ab Tag 3 „mentor“: Finally, a card player who does the laps. She is trying to teach him that a team is not an interruption.
- isolde>eberhart -1 ab Tag 68 „rivals“: A scar from the Mensur and a correct bow, on this island of all places. She gave him both matches and enjoyed them.
- victoria>eberhart +2 ab Tag 7 „friends“: He carried her parasol stand up two flights and bowed. By her code that makes him a gentleman; she says good afternoon to him at the same h…
- eberhart>mikoto +1 ab Tag 1 „roommates“: Rare Hall 101. Yamaguchi talks, giggles and calls him 'Ebi'. He has asked him to stop daily. He would also break the arm of anyone who mock…
- eberhart>victoria +2 ab Tag 7 „friends“: The young lady with the parasol requires that heavy things be carried and that nobody talk. He can do both.
- eberhart>priya +2 ab Tag 6 „friends“: She trains at dawn and wastes nothing. They exchange one nod each morning at the range.
- eberhart>rox +2 ab Tag 3 „protégé“: The coach gave him a harder regimen without being asked. He is grateful and has shown it by completing it.
- eberhart>noor +2 ab Tag 9 „friends“: Miss Al-Sayed rules correctly and greets correctly. They share a library table in silence.
- eberhart>baylee +2 ab Tag 12 „friends“: The big farm boy also rises early and also does not talk. They have carried a great many boxes together.
- eberhart>willas +2 ab Tag 1 „friends“: Tann insulted his shuffle on the dock and then carried half his trunk. He has decided this is how the man says welcome.
- eberhart>isolde -1 ab Tag 68 „rivals“: The captain of North Crown fences saber and plays as she fences. He requested a bout and a duel in the same sentence.
- eberhart>teobalt +2 ab Tag 4 „friends“: Fullington next door keeps a rota and does not make conversation while handing it over.
- mikoto>eberhart +1 ab Tag 1 „roommates“: Ebi is safe. Mikoto worked that out in two days and has not crossed the middle of the room before six since.

Änderungen in Szenen:
- Haltung mikoto→eberhart +1 (Carried his trunk up the gangway and set it straight) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“)
- Haltung mikoto→eberhart +1 (Rowan convinced him Eberhart was not angry) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [Option „"The tall one who walked off with your trunk. Did y…]
- Haltung mikoto→eberhart +1 (Rowan pointed out that Eberhart had bowed) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [Option „"The tall one who walked off with your trunk. Did y…]
- Haltung eberhart→baylee +1 (Baylee noticed his knot) — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn follow_nathan && follow_baylee]
- Haltung baylee→eberhart +1 (Admired his knot and got a nod) — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn follow_nathan && follow_baylee]
- Haltung mikoto→eberhart +1 (Eberhart carried his trunk a second time) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [Option „"He carried your trunk before you could ask. I'd sa…]
- Haltung bex→eberhart +1 (Caught one of her references) — `mn_bex` (Tag 11, „Neben Bex am Projektor“) [Option „Trade lines about the film, fast.“ › wenn me(s) && …]
- Haltung mikoto→eberhart +1 (Eberhart quietly put back the eleven coins) — Freetime mikoto [Option „"Does he know about the cup?"“]
- Haltung mikoto→eberhart +1 (Eberhart made him his own timetable) — Freetime mikoto
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]

### Flags rund um Eberhart von Düsterwald (gesetzt → gelesen)

- `chal_eberhart_no` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → nirgends gelesen
- `eberhart_ferry_met` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“)
- `eberhart_knows_screen` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → nirgends gelesen
- `eberhart_saw_shuffle` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“)
- `eberhart_shuffle_owed` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), Freetime eberhart
- `eberhart_von_asked` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → nirgends gelesen
- `pl2_eberhart` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), Freetime eberhart, Logik in 47-placement-afternoon.js
- `rel_mikoto_eberhart` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
