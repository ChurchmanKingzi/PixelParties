---
id: sunny
kind: profile
---

# Sunniva "Sunny" Aldane — Profil

> Grundlage: Bibel `cast.CAST.sunny` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 19 J. · f · CP · rare R202 · Deck „Slip 'n Slide“ · nicht romanceable

### Auftritte in erzählten Szenen (16)

- Tag 1 08:00 · `meet_sunny` (character/optional, 120 Zeilen) — Auf der unteren Relingstange über dem Kielwasser sitzt Sunny Aldane barfuß, fängt einen halben Kartenstapel blind hinterm Rücken, macht Rowan ein Kompliment üb…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 12 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 13:56 · `pl_r1_watch` (spine/optional, 3 Zeilen) — Während Rowan wartet, spielen an den anderen neunzehn Tischen noch alle Paarungen der Runde 1. Er kann jedem Tisch zusehen (plw1) und, sobald ein Spiel vorbei …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 4 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 2 · `rl_teammates` (spine/optional, 4 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 5 20:05 · `bf_dance` (spine/skippable, 3 Zeilen) — Nach dem Singen tragen Rafa und Baylee ein Bankett auf ausgehängten Bungalowtüren heran, Ed spielt seine drei Akkorde, Jessica holt ihre Geige, Tobias erkennt …
- Tag 5 20:15 · `bf_duels` (spine/skippable, 5 Zeilen) — Teobalt läutet die Feuerschein-Duelle ein: keine Hologramme, keine Uhr, keine Rangliste, „Winner stays“. Inya hält die große Planke sechs Spiele lang, bis Gide…
- Tag 12 20:25 · `ff_talks` (character/optional, 6 Zeilen) — An der Cove kann Rowan sieben Figuren ansprechen: Freya (vor dem Trinken oder schon laut), Trixie am leuchtenden Wasser, Hedda mit dem Wasserkrug, die Rettungs…
- Tag 12 21:15 · `ff_swim` (spine/skippable, 5 Zeilen) — Um Viertel nach neun rennen alle ins schwarze, grün leuchtende Wasser. Geht Rowan hinein, hört er eine Stimme im Dunkeln (Freya, Saoirse oder Sunny) und rät, w…
- Tag 12 22:50 · `ff_late` (side/skippable, 4 Zeilen) — Die Party dünnt aus: Cas (und ggf. Sammy) gehen, Freya tanzt barfuß am Feuer, Rowan sitzt mit Saoirse, Trixie oder Sunny, bis gegen eins Freyas Glanz plötzlich…
- Kurzauftritte (1–2 Zeilen): `ferry_docks`, `pl_r2_watch`, `pl_r3_watch`, `or_lunch_tables`, `rl_finale`, `or_tour_rare_tower_talks`

### Kennenlernen (`met_sunny`)

- **Sicher** kennengelernt in: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“). Ab dann stellt sich Sunniva "Sunny" Aldane **nie wieder vor**.
- Möglich auch in: `meet_sunny` (Tag 1, „Sunny auf der Reling“), `ff_talks` (Tag 12, „Gespräche an der Cove“), Freetime sunny, `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)

### Was Rowan über Sunniva "Sunny" Aldane erfahren kann (58 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `sunny_habit` [habit] 'No dramas' to wave off a problem — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Sieg]; Freetime sunny [wenn !!(s.flags || {})[k]]
- `sunny_x_anime` [hobby] She only watches sports anime, and only to shout at the technique. — *möglich*: Freetime bex [wenn !!s.vars && s.vars.bxr_who === id && s.vars.bxr_k === key]
- `sunny_x_card_tricks` [skill] She can flip half a deck into the air and catch every card behind her back without looking. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `sunny_x_counts_heads` [habit] At a night swim she stands in the shallows and counts heads out loud, off duty or not. — *möglich*: `ff_talks` (Tag 12, „Gespräche an der Cove“); `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“)
- `sunny_x_dorm` [history] She lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `sunny_x_evening_swim` [habit] She swims five lengths of the Commons cove at six every evening, two hundred meters point to point. — *möglich*: Freetime sunny [wenn !!(s.flags || {})[k]]; Freetime sunny
- `sunny_x_eyes_ashton` [relation] She likes the look of Ashton ('great jaw, knows it') and means to tell him so by lunch. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"'I like you. There, said it.' Do you say that to everyone?"“ › wenn su…]; `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“)
- `sunny_x_hands_visible` [habit] She keeps her hands flat where people can see them, as a lifeguard does with a swimmer. — *möglich*: `ff_talks` (Tag 12, „Gespräche an der Cove“); Freetime sunny [Option „"Did you learn anything in Practicum?"“]
- `sunny_x_medal_table` [habit] She keeps a medal table of her roommate Noor's rare moments of rule-bending. — *möglich*: Freetime noor [wenn s.day === d]; Freetime noor [Option „"Do you ever bend a rule?"“]; Freetime sunny [wenn s.day === d]; Freetime sunny [Option „"What table?"“]
- `sunny_x_never_leaves_post` [habit] On shift she will not leave the lifeguard's chair, not even for five minutes: 'Nobody watches the water but me.' — *möglich*: `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [Option „[[sunny|The lifeguard]], who is still watching the water.“]; Freetime sunny [Option „"Come down for five minutes. I'll watch the water."“]
- `sunny_x_outswims_baraka` [skill] She already out-swims Baraka, who holds the certificate she lifeguards under; he will not tell her so. — *möglich*: Freetime baraka [wenn k.indexOf(WHERE(id, s)) >= 0]
- `sunny_x_races_freddie` [relation] She is racing Freddie at dawn, and means to lend her the first race and take every one after. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"Have you met Freddie? Red hair, goggles, a certain amount of seaweed?"…]
- `sunny_x_rematch_eberhart` [plan] She wants a rematch with Eberhart, who beat her in the placements and told her that her fourth turn 'was afraid'. — *möglich*: Freetime sunny [Option „"Still raging about the fourth turn?"“ › wenn !!(s.flags || {})[k]]; Freetime sunny [Option „"Did Eberhart say anything after the game?"“ › wenn !(s.flags || {})[k]]
- `sunny_x_second_nationals` [history] She came second in the 200 meters butterfly at national juniors, by a hand's breadth, and still thinks about the hand. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"You said you got fast. How fast is fast?"“ › wenn chat_sunny_1 && !cha…]
- `sunny_x_shoulder` [history] Her shoulder went at seventeen: a torn labrum, two surgeries, and her times never came back. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"Sports scholarship. How does a swimmer end up at a card school?"“ › we…]
- `sunny_x_swim_lessons` [relation] She offered to teach Baylee to swim, and didn't laugh. — *möglich*: Freetime baylee [Option „"Sunny will teach you."“]
- `sunny_x_times_freddie` [habit] She times Freddie's swims, and, Freddie says, rounds down. — *möglich*: `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- `sunny_x_watches_freddie` [relation] She keeps a lifeguard's eye on Freddie and counts how long she stays under. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"Have you met Freddie? Red hair, goggles, a certain amount of seaweed?"…]; `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [Option „Ask whether she has met Sunny.“ › wenn met_sunny && !chat_freddie_4]; `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `sunny_1` [trait] She is on a sports scholarship and lifeguards at the campus pool every afternoon. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“); `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"You said you got fast. How fast is fast?"“ › wenn chat_sunny_1 && !cha…]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn freddie_jumped]; Freetime sunny; +2
- `sunny_2` [trait] She swims two kilometers before breakfast and thinks everyone should. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“); Freetime sunny [Option „"Why the sea and not the pool?"“]
- `sunny_3` [trait] She tells people she likes them the moment she decides it — and tells them just as plainly when she has stopped; she dated the rose-carrying Spectral boy for five days in week one. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“); `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"'I like you. There, said it.' Do you say that to everyone?"“ › wenn su…]; Freetime sunny [wenn s.minutes >= h * 60]; Freetime sunny; Freetime sunny [wenn f.some(g => g(s))]
- `sunny_4` [trait] She picked up the game in physio waiting rooms and plays it like a sport. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"Sports scholarship. How does a swimmer end up at a card school?"“ › we…]
- `sunny_5` [trait] She is teaching Baylee Halvorsen to swim and is fiercely proud of him. — *möglich*: Freetime sunny; Freetime sunny [Option „"You're good with beginners."“]
- `sunny_6` [trait] She grew up in Coralhaven, a reef town in the hot north, and was national-junior level in butterfly before her shoulder went. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"Sports scholarship. How does a swimmer end up at a card school?"“ › we…]
- `sunny_7` [trait] She cannot sit still through a lecture and takes notes standing at the back. — **sicher**: `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“)
- `sunny_8` [trait] She has pulled someone out of the water who did not make it, and never talks about that one. — **offen**
- `sunny_9` [trait] She is afraid of being the fun one nobody takes seriously. — **offen**
- `sunny_x_correct_early` [trait] She answers before the question is finished; Professor Santángel called her 'correct, and early', and she would like, once, to be correct and on time. — *möglich*: Freetime sunny; Freetime sunny [Option „"Correct and early sounds like you."“]
- `sunny_x_hates_waiting` [trait, tief] She says waiting is what she is worst at: holding on to a thing she should have said until the moment has gone. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"'I like you. There, said it.' Do you say that to everyone?"“ › wenn su…]
- `sunny_x_knows_where_sea` [trait, tief] She likes to know exactly where the sea is, even at night from the quay: 'Can't help it.' — *möglich*: Freetime sunny [Option „"Best place in town?"“]
- `sunny_x_never_looks_away` [trait] She will not look away from anybody in the water, not for a game, not for anything. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“); `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“)
- `sunny_x_sport` [trait] She treats every round like a race and warms up for it. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); Freetime sunny [wenn s.minutes >= 600 && ODD(s)]; Freetime sunny
- `sunny_x_beach_lifeguard` [event] She lifeguarded the Beach Day at Driftwood Cove from the high chair, whistle ready for anyone. — *möglich*: Freetime cas; Freetime marit; Freetime noor; Freetime sunny; Freetime baraka; +1
- `sunny_x_placement` [event] She went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); Freetime eberhart; Freetime rafa; Freetime sunny
- `sunny_x_placement_r1` [event] She beat Rafa in her first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime sunny
- `sunny_x_placement_r2` [event] She beat Leona in her second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime sunny
- `sunny_x_swim_squad` [event] She recruits for the swim squad from a lifeguard chair: early mornings, cold water, big breakfasts; the squad meets on Wednesday afternoons. — *möglich*: Freetime sunny; Freetime baraka [wenn k.indexOf(WHERE(id, s)) >= 0]
- `sunny_x_engine_no_race` [opinion] Coach Delgado says she has 'an engine and no race'; Sunny admits she does not always know what she is being quick for. — *möglich*: Freetime sunny; Freetime sunny [Option „"What does she mean, no race?"“]; Freetime sunny [wenn s.day === d]
- `sunny_want` [want, tief] To be quick enough, this time, and to be taken seriously while she is at it. — *möglich*: Freetime sunny [Option „"What does she mean, no race?"“]
- `sunny_fear` [fear, tief] Being forty seconds late again. — **offen**
- `sunny_like_1` [like] Directness — say it or do it — *möglich*: `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) [Option „"I'll stay inside your count."“]
- `sunny_like_2` [like] Any physical activity shared: swimming, running, carrying — *möglich*: `ff_talks` (Tag 12, „Gespräche an der Cove“) [Option „"Want company? I'll count the left side."“]
- `sunny_like_3` [like] Being asked her opinion and having it used — **offen**
- `sunny_like_4` [like] People who try something they are bad at — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"Badly. Mostly sideways."“]; Freetime sunny [Option „"I can't swim fast enough for a squad."“]
- `sunny_like_5` [like] Compliments returned without awkwardness — **offen**
- `sunny_like_6` [like] Early mornings, cold water, big breakfasts — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"Two kilometers before breakfast. Why?"“ › wenn sunny_said_two_k && !ch…]; Freetime sunny
- `sunny_like_7` [like] Kindness to Baylee — **offen**
- `sunny_like_8` [like] Being raced — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“); Freetime sunny [Option „"Race me sometime."“]; Freetime sunny [Option „"Race you to the end of the market."“ › wenn s.day === 6 && s.minutes >…]
- `sunny_x_prefers_sea` [like] She would rather swim in the sea than in Rare Hall's fifty-meter pool, because the sea has weather. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“); Freetime sunny
- `sunny_x_quiet_water` [like] She swims at six because the water is quiet then: just her and the line on the bottom of the pool. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"Two kilometers before breakfast. Why?"“ › wenn sunny_said_two_k && !ch…]; Freetime sunny [Option „"Why the sea and not the pool?"“]
- `sunny_dislike_1` [dislike] Being called 'just' the lifeguard or the fun one — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"I love it. It's a really cute deck."“]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"You said you got fast. How fast is fast?"“ › wenn chat_sunny_1 && !cha…]; Freetime sunny [Option „"Lifeguard, though. So you're the fun one with the whistle."“]; Freetime sunny [Option „"I'll count for you."“ › Option „"You'd make a great lifeguard. You're …]
- `sunny_dislike_2` [dislike] Dithering and mixed signals — *möglich*: Freetime sunny [Option „"Maybe. Or not. I don't know, what do you think? In? Out?"“]; Freetime sunny [Option „Sign the swim squad's sheet.“ › wenn !(s.flags || {})[k]]
- `sunny_dislike_3` [dislike] People who mock beginners — *möglich*: Freetime sunny [Option „"I'll come and watch Baylee try to swim. That'll be a laugh."“ › wenn f…]
- `sunny_dislike_4` [dislike] Recklessness around water — *möglich*: `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“); Freetime sunny [Option „"Why the sea and not the pool?"“ › Option „"Night swim, then? Out past …]
- `sunny_dislike_5` [dislike] Being left out of the dangerous part — **offen**
- `sunny_dislike_6` [dislike] Sulking — **offen**
- `sunny_secret` [secret, tief] Sunny was going to the Games; everybody in Coralhaven said so. A torn labrum at seventeen, two surgeries, and the times never came back. Pixel Parties filled the waiting rooms; the Academy's sports scholarship (they wanted a lifeguard and a face for the brochure) filled the hole. She is exactly as cheerful as she seems, and it is also a discipline: she decided not to be bitter, the way she used to decide to get up at five. Wound: at sixteen, volunteering on a surf patrol, she reached a drowning boy forty seconds too late. She does not do 'too late' any more — which is why she says what she feels at once, flirts at once, acts at once. Contradiction: the most carefree girl on campus is driven by a stopwatch. She is brighter than her grades; she reads people's bodies the way Noor reads rules. Private joke: she rates her roommate Noor's rare moments of rule-bending on a medal table.
She flirts first, fast and physically, enjoys it for its own sake, and is entirely fine with a no. What she does not expect is someone taking her seriously — asking what she thinks about a matchup, about the school, about anything — and that is the hook of her route. She is not jealous by temperament but she is honest: she will ask straight out where she stands.
Dark turn: she is the pool's trained first-aider, and it is Sunny, out on her dawn run along the duel terraces, who finds one of the Visitor's early victims (by default the second; who and when depend on play): sitting at a top-terrace table on the duel terraces, a finished game in front of them, awake, breathing and knowing nothing. She does CPR on someone who is breathing perfectly, because she cannot make sense of it, and it shakes her badly — it is 'too late' with a pulse. Camille leans on her as an unofficial orderly in ward B, where the Assimilated lie. She cannot stand helplessness and will want to DO something: swim to the islet, hike to the crater, challenge '{H}' to anything at all. Keeping her from a reckless challenge without benching her is the task; she is the one who gets people physically out of places when it counts. — **offen**
- `sunny_deck` [deck] Plays Slip 'n Slide. — **offen**

### Was Sunniva "Sunny" Aldane über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn ship_knows_wildcard]; **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); +2
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn !ship_knows_wildcard]
- `rowan_x_swims_badly` He swims badly, 'mostly sideways'. — `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"Badly. Mostly sideways."“]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `rowan_deck` Plays Gather That Storm!. — `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `freddie_x_races_sunny` She is racing Sunny at dawn and means to let Sunny think she is winning for a bit. — `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"Have you met Freddie? Red hair, goggles, a certain amount of…]
- `rowan_x_freddie_jump` He held Freddie's jacket and told her to go when she dived off the ferry. — **sicher** `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rowan_x_built_table` He built a makeshift second table in the ferry lounge so that Gideon would finally play Inya. — `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn ferry_table_settled]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn placement_won]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn placement_lost]; Freetime sunny
- `teobalt_x_fond_of_freddie` He has fallen for Freddie, visibly to everyone before himself. — `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [wenn met_sunny]
- `rowan_x_firelight_duel` He played a firelight duel on plank two at the Bonfire Mixer. — `bf_duels` (Tag 5, „Duelle im Feuerschein“) [Option „Take plank two against the girl still steaming from the sea.“]; `bf_duels` (Tag 5, „Duelle im Feuerschein“) [wenn !!(s.duels || {}).bf_nathan || !!(s.duels || {}).bf_sunny]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_swam_out` At Freya's night swim he swam out past the rocks in the dark, and Sunny fetched him back. — `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“)
- `rowan_x_ff_drunk` He drank too much at Freya's First Friday, and Sunny walked him home. — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `eberhart_x_chairs_low` He thinks the chairs in the domes are too low, and told the floor judge so. — Freetime sunny
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — Freetime sunny [Option „"How did your hands do at the table?"“]
- `rowan_x_lazy_kick` He swims, but not fast; Sunny says his kick is lazy. — Freetime sunny [Option „Swim one length with her.“]; Freetime sunny [Option „"I can't swim fast enough for a squad."“]
- `noor_x_bonfire_two_hours` She stayed at the Bonfire Mixer two hours instead of the one she had stated, and contests the gold medal Sunn… — Freetime sunny [wenn s.day === d]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("sunny", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (66):
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Took the compliment“ [Option „"Thank you, I think. Nobody has ever complimented me before breakfast."“]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Watched the trick“ [Option „"How did you catch all of those without looking?"“]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Noticed the hair“ [Option „"Your hair is wet. It hasn't rained."“]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Made her list“ [Option „"Well enough that you won't have to fish me out."“]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Admitted he's bad at it“ [Option „"Badly. Mostly sideways."“]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Asked which Sunny“ [Option „"Is that the lifeguard asking, or you?"“]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Asked straight back“ [Option „"You've known me for about three minutes."“]
  - +3 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Said it back“ [Option „"I think I like you too. I'm just slower at it."“]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Played along“ [Option „"Race you where, exactly?"“]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Blushed“ [Option „Go red and say nothing.“]
  - +3 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Took the loss well“ [Sieg]
  - +4 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Did the push-ups“ [Niederlage]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Close enough“ [Option „"Towel, goggle marks, wet ponytail. Water, then? Deepsea Idols, sharks,…]
  - -1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Called my deck cute“ [Option „"I love it. It's a really cute deck."“]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Talked it through“
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Asked about her story“ [Option „"Sports scholarship. How does a swimmer end up at a card school?"“ › we…]
  - -1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Said next time“ [Option „"You said you got fast. How fast is fast?"“ › wenn chat_sunny_1 && !cha…]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Took her seriously“ [Option „"You said you got fast. How fast is fast?"“ › wenn chat_sunny_1 && !cha…]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Took it in stride“ [Option „"'I like you. There, said it.' Do you say that to everyone?"“ › wenn su…]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Asked about the early swim“ [Option „"Two kilometers before breakfast. Why?"“ › wenn sunny_said_two_k && !ch…]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Remembered six o'clock“ [Option „"Is this where six o'clock happens?"“ › wenn sunny_invited_swim]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Got his feet wet“ [Option „Stand in the water for a minute.“]
  - +1 `bf_duels` (Tag 5, „Duelle im Feuerschein“) „A good game by the fire“ [Option „Take plank two against the girl still steaming from the sea.“ › Sieg]
  - +1 `bf_duels` (Tag 5, „Duelle im Feuerschein“) „Did the push-ups without arguing“ [Option „Take plank two against the girl still steaming from the sea.“ › Niederl…]
  - +2 `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) „Raced me, badly“ [Option „Ask Sunny.“ › wenn !(s.flags || {})[k]]
  - +1 `ff_talks` (Tag 12, „Gespräche an der Cove“) „Offered to watch the water with her“ [Option „"Want company? I'll count the left side."“]
  - +1 `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) „Knew her voice in the dark“ [wenn !!ff_swim_guess_right]
  - +1 `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) „Stayed where she could see him“ [Option „"I'll stay inside your count."“]
  - -2 `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) „Swam out past the rocks in the dark“
  - +1 `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) „Kept her company on watch“ [Option „[[sunny|The lifeguard]], who is still watching the water.“]
  - +1 `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) „Trusted her with it“ [Option „"Sunny, can you? I'll carry the cups."“]
  - +1 `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) „Got walked home“
  - +1 Freetime sunny „Stood in the water with her“ [Option „Take your shoes off and stand in the water with her.“]
  - +1 Freetime sunny „Talked about nerves with her“ [Option „"How did your hands do at the table?"“]
  - -1 Freetime sunny „Called her the fun one“ [Option „"Lifeguard, though. So you're the fun one with the whistle."“]
  - +2 Freetime sunny „Swam with her“ [Option „Swim one length with her.“]
  - +1 Freetime sunny „Counted her lengths“ [Option „"I'll count for you."“]
  - -1 Freetime sunny „Said I was made for lifeguarding“ [Option „"I'll count for you."“ › Option „"You'd make a great lifeguard. You're …]
  - -1 Freetime sunny „Dithered“ [Option „"Maybe. Or not. I don't know, what do you think? In? Out?"“]
  - +1 Freetime sunny „Asked about the sea“ [Option „"Why the sea and not the pool?"“]
  - -1 Freetime sunny „Suggested the rocks at night“ [Option „"Why the sea and not the pool?"“ › Option „"Night swim, then? Out past …]
  - +1 Freetime sunny „Challenged her to a race“ [Option „"Race me sometime."“]
  - -1 Freetime sunny „Asked about my medals“ [Option „"Race me sometime."“ › Option „"You must have won loads of medals back …]
  - +1 Freetime sunny „Asked what the coach meant“ [Option „"What does she mean, no race?"“]
  - -1 Freetime sunny „Called it just watching“ [Option „"When's the pool open?"“ › Option „"On the chair all day? Doesn't it ge…]
  - -1 Freetime sunny „Talked about a day off from the pool“ [Option „"Bet you can't wait for a day off from the pool."“]
  - +1 Freetime sunny „Asked if I get cold“ [Option „"Don't you ever get cold?"“]
  - +2 Freetime sunny „Said I did a good first day“ [Option „"Good first day on the job, lifeguard."“]
  - +1 Freetime sunny „Saw her clearly“ [Option „"Correct and early sounds like you."“]
  - +1 Freetime sunny „Asked what she had learned“ [Option „"Did you learn anything in Practicum?"“]
  - -1 Freetime sunny „Asked if I take anything seriously“ [Option „"Did you learn anything in Practicum?"“ › Option „"You make it all soun…]
  - +2 Freetime sunny „Signed up without dithering“ [Option „Sign the swim squad's sheet.“ › wenn !(s.flags || {})[k]]
  - -2 Freetime sunny „Wanted to laugh at a beginner“ [Option „"I'll come and watch Baylee try to swim. That'll be a laugh."“ › wenn f…]
  - +1 Freetime sunny „Admitted he was slow“ [Option „"I can't swim fast enough for a squad."“]
  - +1 Freetime sunny „Got her to sit down“ [Option „"Sit down before you set your towel on fire."“ › wenn s.day === d]
  - +2 Freetime sunny „Raced her“ [Option „"Race you to the end of the market."“ › wenn s.day === 6 && s.minutes >…]
  - -1 Freetime sunny „Said I nearly knocked a kid over“ [Option „"Race you to the end of the market."“ › wenn s.day === 6 && s.minutes >…]
  - -1 Freetime sunny „Told me to relax about the sea“ [Option „"Best place in town?"“ › Option „"You can relax, you know. The sea's no…]
  - +1 Freetime sunny „Respected her shift“ [Option „"Come down for five minutes. I'll watch the water."“]
  - -1 Freetime sunny „Told her to relax on duty“ [Option „"Nobody's drowning, Sunny. You could relax for once."“]
  - +1 Freetime sunny „Noticed she was happy“ [Option „"You look happy up there."“]
  - +1 Freetime sunny „Asked to learn from her“ [Option „"Teach me too."“]
  - +1 Freetime sunny „Praised her teaching“ [Option „"You're good with beginners."“]
  - -1 Freetime sunny „Took Noor's side“ [Option „"How's Noor?"“ › Option „"Maybe she's right. Six is pretty extreme."“]
  - +1 System 96-jobs.js „passed the swim test“
  - +1 System 96-jobs.js „used the whistle“ [Option „Blow the whistle.“]

### Grundhaltungen (Wissenskatalog `relBase`)

- ashton>sunny -1 ab Tag 2 „exes“: Five days in the first week of term. She ended it on Day 6, mid-swim, with a laugh. He says they 'parted as equals'.
- baylee>sunny +2 ab Tag 9 „friends“: She is teaching him to swim and has never once laughed.
- noor>sunny +1 ab Tag 1 „roommates“: Her roommate is on a different timetable and a different volume. They get on absurdly well.
- pippa>sunny +2 ab Tag 7 „friends“: Pool-side photo shoots and a shared weakness for liquorice.
- sunny>ashton -1 ab Tag 2 „exes“: Fun for five days, then all foreground. No hard feelings; she would still hear an apology out, with her arms crossed.
- sunny>priya +2 ab Tag 8 „friends“: Her favorite person to out-train, because Priya never lets her.
- sunny>saoirse +2 ab Tag 6 „friends“: Her surf teacher and favorite bad influence.
- sunny>baylee +2 ab Tag 9 „friends“: Her proudest pupil; six foot seven and scared of the shallow end.
- sunny>noor +1 ab Tag 1 „roommates“: Keeps a medal table of Noor's rare moments of rule-bending.
- sunny>pippa +2 ab Tag 7 „friends“: Keeps trying to get Pippa in front of the camera.
- sunny>rox +2 ab Tag 3 „protégé“: The one coach who talks to her like an athlete.
- sunny>selene +2 ab Tag 4 „friends“: Pool and spa share a corridor; they swap shifts and gossip about nothing.
- sunny>ed +2 ab Tag 3 „friends“: Says yes before she has finished the dare. She has pulled him out of the water twice and is more frightened for him than she lets on.
- sunny>trixie +2 ab Tag 6 „friends“: Finally somebody with the same engine. They do the cliff path flat out and argue about bees the whole way.
- sunny>baraka +2 ab Tag 3 „protégé“: She lifeguards under his certificate. He times her lengths and never says the number.
- saoirse>sunny +2 ab Tag 6 „friends“: Dawn water people; Saoirse is teaching her to surf.
- priya>sunny +2 ab Tag 8 „friends“: Dawn regulars at the gym; a friendly argument about whether swimming or archery is harder.
- rox>sunny +2 ab Tag 3 „mentor“: An ex-swimmer with a competitor's engine; Rox means to find it a new race.
- selene>sunny +2 ab Tag 4 „friends“: The loud one from the pool, whose company she finds restful anyway.
- ed>sunny +2 ab Tag 3 „friends“: Sunny's the best. She lets him race her and only wins by a lot.
- trixie>sunny +2 ab Tag 6 „friends“: Sunny runs with her in the mornings and never tells her to slow down.
- baraka>sunny +2 ab Tag 3 „mentor“: She lifeguards under his certificate and out-swims him now. He times her lengths and says nothing about it.
- senna>sunny -1 ab Tag 0 „rivals“: Sunny guards the Academy pool; Senna calls it 'the bath'. They race once a month and neither will say who wins.

Änderungen in Szenen:
- Haltung sunny→freddie +1 (Liked that Freddie is scheming to beat her) — `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"Have you met Freddie? Red hair, goggles, a certain…]
- Haltung freddie→sunny +1 (Jumped in after her) — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- Haltung baylee→sunny +1 (Offered to teach him to swim and didn't laugh) — Freetime baylee [Option „"Sunny will teach you."“]
- Haltung bex→sunny +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]

### Flags rund um Sunniva "Sunny" Aldane (gesetzt → gelesen)

- `bf_danced_sunny` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) → nirgends gelesen
- `bf_duel_sunny` ← `bf_duels` (Tag 5, „Duelle im Feuerschein“) → `bf_duels` (Tag 5, „Duelle im Feuerschein“)
- `chal_sunny_no` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → nirgends gelesen
- `deck_skipped_sunny` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → nirgends gelesen
- `ff_sunny_walked` ← `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) → `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `ff_t_sunny` ← `ff_talks` (Tag 12, „Gespräche an der Cove“) → `ff_talks` (Tag 12, „Gespräche an der Cove“), Logik in 55-first-friday.js
- `flag_sunny_game` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → `meet_sunny` (Tag 1, „Sunny auf der Reling“), Freetime sunny
- `fullname_sunny` ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) → nirgends gelesen
- `pl2_sunny` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), Logik in 47-placement-afternoon.js
- `rel_ashton_sunny` ← Freetime ashton → nirgends gelesen
- `rel_sunny_freddie` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“), `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) → nirgends gelesen
- `sunny_gave_pengu` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → nirgends gelesen
- `sunny_gift_refused` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → nirgends gelesen
- `sunny_go_game` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `sunny_invited_swim` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → `meet_sunny` (Tag 1, „Sunny auf der Reling“), Freetime sunny
- `sunny_rowan_sideways` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `sunny_said_likes` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `sunny_said_two_k` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → `meet_sunny` (Tag 1, „Sunny auf der Reling“)

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
