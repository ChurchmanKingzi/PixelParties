---
id: freya
kind: profile
---

# Freya Nordlicht — Profil

> Grundlage: Bibel `cast.CAST.freya` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 20 J. · f · CP · commons B2 · Deck „Glacier (Mischief Militia: freeze)“ · nicht romanceable

### Auftritte in erzählten Szenen (34)

- Tag 1 08:00 · `meet_freya` (character/optional, 52 Zeilen)
- Tag 1 10:40 · `row_b2` (spine/optional, 22 Zeilen)
- Tag 1 13:56 · `pl_r1_watch` (spine/optional, 4 Zeilen)
- Tag 1 14:30 · `placement_r2` (spine/optional, 3 Zeilen)
- Tag 1 14:40 · `pl_r2_opponents` (spine/mandatory, 3 Zeilen)
- Tag 2 18:00 · `freya_evening` (side/optional, 116 Zeilen)
- Tag 2 · `rl_teammates` (spine/optional, 5 Zeilen)
- Tag 3 18:00 · `freya_public` (side/optional, 4 Zeilen)
- Tag 3 21:45 · `tod_night` (side/optional, 79 Zeilen)
- Tag 3–5 · `freya_step_back` (side/optional, 9 Zeilen)
- Tag 4 18:00 · `freya_open` (side/optional, 4 Zeilen)
- Tag 4 22:00 · `freya_night` (side/optional, 17 Zeilen)
- Tag 5 19:50 · `bf_song` (spine/mandatory, 3 Zeilen)
- Tag 5 20:05 · `bf_dance` (side/mandatory, 14 Zeilen)
- Tag 12 19:30 · `ff_pit` (spine/optional, 10 Zeilen)
- Tag 12 20:25 · `ff_arrive` (spine/mandatory, 13 Zeilen)
- Tag 12 20:25 · `ff_talks` (spine/optional, 7 Zeilen)
- Tag 12 21:15 · `ff_swim` (spine/mandatory, 3 Zeilen)
- Tag 12 21:55 · `ff_toasts` (spine/mandatory, 6 Zeilen)
- Tag 12 22:50 · `ff_late` (spine/mandatory, 15 Zeilen)
- Tag 12 · `ff_porch_cold` (spine/optional, 5 Zeilen)
- Tag 13 07:00 · `ff_dawn` (spine/optional, 8 Zeilen)
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `supper_call`, `day2_morning`, `or_tour_stations`, `or_lunch_tables`, `day2_walk`, `or_tour_commons_talks`, `rl_auction`, `bf_crowd`, `bf_embers`, `ff_procession`, `ff_lecture`

### Kennenlernen (`met_freya`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1). Ab dann stellt sich Freya Nordlicht **nie wieder vor**.
- Möglich auch in: `row_b2` (Tag 1), `placement_r2` (Tag 1), `meet_freya` (Tag 1), `tod_night` (Tag 3), `pl_r1_watch` (Tag 1), `bf_dance` (Tag 5), Freetime freya, `rl_teammates` (Tag 2)

### Was Rowan über Freya Nordlicht erfahren kann (81 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `freya_habit` [habit] proposing a toast to something absurd — **sicher**: `supper_call` (Tag 1), `ff_toasts` (Tag 12); *möglich*: `meet_freya` (Tag 1) [Option „"What's in the flask?"“ › wenn !chat_freya_ferry_3 › Option „Take it.“]; `meet_freya` (Tag 1) [Option „"What's in the flask?"“ › wenn !chat_freya_ferry_3 › Option „"I'm shaky…]; `freya_evening` (Tag 2); `tod_night` (Tag 3)
- `freya_x_always_dare` [habit] At Truth or Dare she always picks dare; truth, she says, she tells for free. — *möglich*: `tod_night` (Tag 3); `tod_night` (Tag 3) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › wenn $tod…]
- `freya_x_anime` [hobby] She approves of exactly one anime, Golden Kamuy, the one with the bears and the rifles; drunk, she will act out Moomin. — **offen**
- `freya_x_announces_deck` [habit] She tells her opponent exactly what her deck will do before the first card, and then does it. — *möglich*: `pl_r1_watch` (Tag 1); `pl_r1_watch` (Tag 1) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; `pl_r1_opponents` (Tag 1) [Option „"What's the book saying?"“ › wenn s.duels["placement_rana"] === "won"]
- `freya_x_bad_before_ten` [habit] She claims she plays badly before ten in the morning, and loses gracefully. — *möglich*: `meet_freya` (Tag 1)
- `freya_x_bear_cousin` [family] She has a cousin who lasted four seconds at the staring game while pretending to be a bear. — *möglich*: `freya_evening` (Tag 2) [Option „Look away, at the sea.“]
- `freya_x_best_night` [history] Her best night: thirty below, a sauna by a frozen lake, a hole in the ice and a fisherman's son. — *möglich*: `tod_night` (Tag 3) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
- `freya_x_bets_herself` [habit] She makes bets with herself and pays them off in drink. — *möglich*: `freya_evening` (Tag 2)
- `freya_x_book_hide` [habit] She lies with a paperback over her face (a murder in her own language) and hears the whole deck from under it. — *möglich*: `row_b2` (Tag 1) [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"Do you alway…]; `row_b2` (Tag 1) [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"A bench this…]; `meet_freya` (Tag 1) [Option „"Neither. I was wondering what the book is."“]; `meet_freya` (Tag 1) [Option „"You've been under that book a good while. Missed anything?"“ › wenn !c…]
- `freya_x_book_on_face` [habit] She lies on the porch bench with a paperback over her face, sometimes even after dark, in protest against the heat. — *möglich*: `freya_evening` (Tag 2); `freya_night` (Tag 4) [wenn freya_nathan_told]; `freya_evening` (Tag 2) [wenn FV(0)(s) && FTIER(s) < 3]
- `freya_x_clubs` [hobby] She signed up for the swim squad and the outdoor club: climbing, hiking and clay shooting on the north shore. — *möglich*: Freetime freya; Freetime trixie [Option „"Did you join anything else?"“]
- `freya_x_confides_hedda` [relation] She tells Hedda nearly everything. — *möglich*: `tod_night` (Tag 3) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya]
- `freya_x_cove_party` [plan] She is throwing a party at the cove on the Friday of the second week and has invited the upper years too. — *möglich*: `ff_card` (Tag 9); Freetime freya [Option „"Is it always this loud on the row?"“]; Freetime freya [wenn s.day >= 9 && s.day <= 12]; Freetime saoirse [wenn s.day <= 12 && met_freya]
- `freya_x_dark_winters` [history] She comes from somewhere far north, where the winter dark lasts for months. — *möglich*: `freya_evening` (Tag 2); `freya_evening` (Tag 2) [Option „"I'd like to. Can we go slower than that?"“]; `ff_talks` (Tag 12) [Option „"You did all this in twelve days?"“]
- `freya_x_dmitri_lighthouse` [relation] She calls Dmitri her lighthouse; he comes to walk her home when she has had too much. — *möglich*: `tod_night` (Tag 3)
- `freya_x_dorm` [history] She lives in Bungalow 2 in the Commons, with Hedda and Trixie. — **sicher**: `supper_call` (Tag 1); *möglich*: `ferry_docks` (Tag 1); `row_b2` (Tag 1); `freya_evening` (Tag 2); `tod_night` (Tag 3); +3
- `freya_x_eyes_closed` [habit] She listens to long speeches at the back with her eyes closed; where she is from, speeches are long and halls are warm. — *möglich*: `or_hall` (Tag 2) [wenn s.vars.or_seat === k]; Freetime freya [Option „"How was orientation?"“ › wenn s.minutes >= 600]; Freetime freya [Option „"See you at orientation."“ › wenn s.minutes < 540]
- `freya_x_flirting_rowan` [relation] She flirts openly with Rowan on her step in the evenings, in front of anyone. — **offen**
- `freya_x_grandmother` [family] Her grandmother, by her account, was nobody's idea of a prim old lady. — *möglich*: `tod_night` (Tag 3) [Option „"Dare."“]
- `freya_x_hedda_labels` [relation] Hedda reads her the ingredients of every bottle; Freya drinks them anyway and lets Hedda win the argument. — *möglich*: Freetime freya
- `freya_x_ice_fishing` [skill] She beat Tobias, a boxer, at arm-wrestling: 'Ice fishing. Forearms.' — *möglich*: `tod_night` (Tag 3) [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]
- `freya_x_morning_swim` [habit] She swims behind the row at half past six, when the sea is 'the only cold thing on this island'. — *möglich*: Freetime freya [Option „"Do you swim every day?"“]
- `freya_x_night_owl` [habit] She is no use to anybody before ten at night, and says she is 'wicked by ten'. — *möglich*: `row_b2` (Tag 1) [wenn !b2_knew_freya && !supper_done]; `row_b2` (Tag 1) [wenn !b2_knew_freya && supper_done]; `row_b2` (Tag 1) [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"Do you alway…]; `row_b2` (Tag 1) [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"A bench this…]; `meet_freya` (Tag 1)
- `freya_x_northern_home` [family] She comes from somewhere far north where snow always wins in the end. — *möglich*: `pl_r2_opponents` (Tag 1) [wenn !R2W(s)]; `ff_pit` (Tag 12) [Option „"Why a cup?"“]; Freetime freya [wenn s.day % 2 === 1]
- `freya_x_plays_cold` [skill] Coach Delgado told her she plays as if she were cold. She agreed. — *möglich*: Freetime freya [Option „"What did Delgado say about yours?"“]
- `freya_x_polar_night` [history] Where she comes from, the sun goes away for three months, and you learn to make your own entertainment. — **sicher**: `supper_call` (Tag 1)
- `freya_x_sings_loud` [hobby] She sings loudly and without shyness, including a very long song from home about a fisherman and a goat. — *möglich*: `freya_evening` (Tag 2) [wenn freya_blink_rowan › Option „"Sing something. From home."“]; `freya_evening` (Tag 2) [wenn FT(1)(s) && FV(1)(s)]; `bf_song` (Tag 5) [Option „Shout for an encore until Freya does a second song.“]; `ff_arrive` (Tag 12) [wenn !ff_cup]
- `freya_x_skis` [hobby] She skis, and does impressions of the worst ski instructor she ever had. — *möglich*: `freya_evening` (Tag 2) [Option „"Not tonight. But I'd like to keep sitting on this step."“]; `freya_evening` (Tag 2) [Option „"I don't think I want that. But I like this. The step. The talking."“]
- `freya_x_splinter_seat` [habit] She keeps the splintery end of her step for people she dislikes. — *möglich*: `freya_evening` (Tag 2)
- `freya_x_staring_game` [hobby] She plays a staring game from the long winters at home: whoever looks away first pays a forfeit. She says she has never lost. — *möglich*: `freya_evening` (Tag 2)
- `freya_x_swims_the_point` [hobby] She swims round the point at Driftwood Cove into the cold current past the rocks, which she calls the best thing on this island. — *möglich*: Freetime freya [wenn s.day === 7 && s.minutes >= 840 && s.minutes < 1050]; Freetime freya [wenn !AT_COVE(s)]; Freetime leona
- `freya_x_tobias_tally` [relation] She keeps a tally of how often Tobias answers 'working'. — *möglich*: Freetime freya; Freetime tobias
- `freya_x_watched_path` [relation] She watched the path all evening waiting for Rowan, and claims she was watching the sea. — *möglich*: `freya_evening` (Tag 2)
- `freya_1` [trait] She seems aloof and mysterious on first meeting, for about as long as it takes to hand her a drink. — **sicher**: `supper_call` (Tag 1), `bf_crowd` (Tag 5), `ff_toasts` (Tag 12)
- `freya_2` [trait] Her empty bottles are lined up along the bungalow step like trophies. — **sicher**: `ff_late` (Tag 12); *möglich*: `row_boardwalk` (Tag 1)
- `freya_3` [trait] She can out-drink anyone on the island and still frequently ends the night unable to find her own door. — **sicher**: `ff_late` (Tag 12); *möglich*: `tod_night` (Tag 3); `meet_freya` (Tag 1) [Sieg]; `bf_embers` (Tag 5) [Option „Help Hedda and Trixie get Freya home.“ › wenn !(s.flags || {})[k]]; Freetime freya [Option „"I wasn't there."“]; +1
- `freya_4` [trait] She says what she likes about a person to their face, and what she would like to do about it. — *möglich*: `row_b2` (Tag 1) [wenn !b2_knew_freya && !supper_done]; `row_b2` (Tag 1) [wenn !b2_knew_freya && supper_done]; `row_b2` (Tag 1) [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"You said 'wi…]; `meet_freya` (Tag 1); `freya_evening` (Tag 2); +4
- `freya_5` [trait] She grew up in Frostmark, a mining town on an island in the far north, where there is a rifle by every door because of the bears. — *möglich*: `meet_freya` (Tag 1) [Option „"You've found the only strip of shade on this side. On purpose?"“ › wen…]; Freetime freya [Option „"Where's home, then?"“ › wenn !KNOWS(s, "freya_5")]; Freetime freya [Option „"Clay shooting?"“]
- `freya_6` [trait] She skis, shoots and can gut a fish in four cuts, and thinks this island is far too warm. — *möglich*: `tod_night` (Tag 3) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]; `meet_freya` (Tag 1); Freetime freya
- `freya_7` [trait] She has one rule she has never broken, and will tell you what it is if asked sober. — *möglich*: Freetime freya [Option „"Any rules for week two?"“]
- `freya_8` [trait] In the mornings, hung over and quiet, she is the sharpest tactical mind in the bungalow. — *möglich*: Freetime freya [Option „"How's the head?"“]; Freetime freya [Option „"How far did the arrow go?"“]
- `freya_9` [trait] She does not like to be alone in a quiet room, and has arranged her life so that she never is. — *möglich*: `meet_freya` (Tag 1) [Option „"People. It passes when I stop being looked at."“]; `meet_freya` (Tag 1) [Option „"You've found the only strip of shade on this side. On purpose?"“ › wen…]; `tod_night` (Tag 3) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]; `ff_late` (Tag 12) [Option „Sit on the step a while, till she's breathing slow.“]; Freetime freya [Option „"Good night, though."“]
- `freya_x_after_ten` [trait] After ten in the evening she turns openly, cheerfully flirtatious: 'wicked by ten'. — *möglich*: `freya_evening` (Tag 2) [wenn freya_said_wicked]; `freya_evening` (Tag 2)
- `freya_x_asks_first` [trait] She asks before she kisses anyone, wants a yes out loud at the door, and takes any no at once. — **sicher**: `bf_dance` (Tag 5); *möglich*: `freya_evening` (Tag 2); `freya_night` (Tag 4)
- `freya_x_burn_peel` [trait] Her answer to sunburn, and most things, is the family method: burn, peel, go on. — *möglich*: Freetime freya [Option „"You'll get sunburned standing like that."“]
- `freya_x_flirts_for_fun` [trait] She flirts because it is fun and means every word, but nothing she has not said. — **sicher**: `ff_late` (Tag 12); *möglich*: `freya_evening` (Tag 2)
- `freya_x_the_rule` [trait] Her one rule, never broken: never the first time when she is drunk, and never with anyone who is. — *möglich*: `ff_pit` (Tag 12) [Option „"You said to ask about your rule. Before a party."“ › wenn KNOWS(s, "fr…]; `ff_arrive` (Tag 12) [wenn SOBER(s) && KNOWS(s, "freya_7") && !RULE(s) › Option „"You said to ask abo…]; `ff_talks` (Tag 12) [Option „"You said to ask about your rule. Before a party."“ › wenn KNOWS(s, "fr…]; `ff_dawn` (Tag 13)
- `freya_x_unread_ending` [trait, tief] She has never read the end of the book she keeps over her face, though she knows who did it; she does not want to find out she is right. — *möglich*: `freya_evening` (Tag 2) [wenn freya_blink_rowan › Option „"Tell me one true thing nobody else here knows…]
- `freya_x_bonfire_singing` [event] At the Bonfire Mixer she conducted the singing with a bottle, and somebody walked her home. — *möglich*: `bf_embers` (Tag 5) [Option „Help Hedda and Trixie get Freya home.“ › wenn !(s.flags || {})[k]]; Freetime freya [Option „"I wasn't there."“]; Freetime dmitri [wenn f.every(g => g(s))]
- `freya_x_first_friday` [event] Twelve days into term she threw her First Friday at Driftwood Cove: a driftwood fire, a night swim and toasts in ascending order of grandeur. — **sicher**: `ff_arrive` (Tag 12)
- `freya_x_mixer_invite` [event] At the Bonfire Mixer she switched to water at the second song so that she could ask Rowan, sober, to her door after the embers. — **sicher**: `bf_dance` (Tag 5)
- `freya_x_placement` [event] She won at least two of her three placement games. — *möglich*: `pl_board` (Tag 1) [wenn PL_PH(s) === p]; Freetime freya [wenn NOPLAY("freya")(s) && PL_WINS(s, "freya", 3) === 3]; Freetime freya [wenn NOPLAY("freya")(s) && PL_WINS(s, "freya", 3) < 3]
- `freya_x_placement_r1` [event] She beat Viktor in her first placement game. — *möglich*: `pl_r1_watch` (Tag 1)
- `freya_x_signed_petition` [event] She signed Hedda's petition from under her book, and likes Hedda for not stopping. — *möglich*: `meet_hedda` (Tag 1) [Option „"Who's been the hardest to get onto that list?"“ › wenn !chat_hedda_fer…]; `meet_freya` (Tag 1) [Option „"You've been under that book a good while. Missed anything?"“ › wenn !c…]
- `freya_x_steep_headland` [event] About one in the morning at her own party she sat down in the sand and announced that the headland had become steeper. — **sicher**: `ff_late` (Tag 12)
- `freya_x_week1_rise` [event] On the first weekly ladder sheet her name had a pencil arrow going up. — *möglich*: Freetime freya
- `freya_x_approves_ashdown` [opinion] She approves of Professor Ashdown, who made a dead king sound like a man you could have a drink with. — *möglich*: Freetime freya
- `freya_want` [want, tief] A full room, a full glass, and — unadmitted — somebody still there in the gray morning. — *möglich*: `ff_dawn` (Tag 13) [Option „Tell her. "You talked about your father. The chair."“ › Option „Don't m…]
- `freya_x_make_it_summer` [want, tief] Where she comes from there are four months of dark; she says she drinks 'to make it summer', and that it is not a diagnosis. — *möglich*: `ff_dawn` (Tag 13) [Option „Tell her. "You talked about your father. The chair."“]
- `freya_x_no_love_story` [want] She says plainly she does not want a love story: a good night and coffee in the morning is the whole offer. — **sicher**: `bf_dance` (Tag 5); *möglich*: `freya_evening` (Tag 2); `freya_night` (Tag 4) [Option „"Should we talk about last night?"“]
- `freya_fear` [fear, tief] A silent room in the dark season, and turning into the man who sat in it. — **sicher**: `ff_late` (Tag 12)
- `freya_like_1` [like] Plain speaking about wanting — *möglich*: `freya_evening` (Tag 2) [Option „"No. I don't think I want that."“]; `freya_evening` (Tag 2) [Option „"I don't think I want that. But I like this. The step. The talking."“]; `tod_night` (Tag 3) [Option „"Dare."“ › Option „"No. Not on a dare."“]; `bf_dance` (Tag 5) [Option „"I don't think I want that. But I liked the dance."“]
- `freya_like_2` [like] People who can keep up, and people who say when they cannot — *möglich*: `meet_freya` (Tag 1) [Option „"What's in the flask?"“ › wenn !chat_freya_ferry_3 › Option „"I'm shaky…]; `freya_evening` (Tag 2) [Option „"Water for me, if there's any going."“]; `ff_arrive` (Tag 12) [Option „"Water for me, for now."“]; `ff_toasts` (Tag 12) [wenn !ff_water › Option „"I'm done. Water."“]
- `freya_like_3` [like] Cold water, hot saunas, the hot springs at night — **sicher**: `ff_swim` (Tag 12); *möglich*: `freya_evening` (Tag 2) [wenn FNIGHTS(s) % 3 === 0]; `tod_night` (Tag 3) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]; Freetime freya; Freetime freya [Option „"Round the headland? On your own?"“]
- `freya_like_4` [like] Being walked home and not pawed — **sicher**: `ff_late` (Tag 12); *möglich*: `ff_late` (Tag 12) [Option „"Not tonight. You've got a rule."“ › wenn KNOWS(s, "freya_x_the_rule")]; `ff_late` (Tag 12) [Option „"Water first. Then bed. Yours, on your own."“]; Freetime freya [Option „"I wasn't there."“]
- `freya_like_5` [like] A good toast — *möglich*: Freetime freya
- `freya_like_6` [like] Company in the morning with no talk about last night — *möglich*: `freya_night` (Tag 4) [Option „Take the coffee and stay.“]; `freya_night` (Tag 4) [Option „"Should we talk about last night?"“]; `freya_evening` (Tag 2) [wenn FNIGHTS(s) % 3 === 2]; `ff_dawn` (Tag 13) [Option „"You sang. Mostly the goat."“]; Freetime freya [Option „"You were magnificent."“]
- `freya_like_7` [like] Being told the truth about her drinking by someone who then stays — *möglich*: `bf_song` (Tag 5) [Option „Sit beside Freya's log and hand her a glass of water between verses.“]; `ff_dawn` (Tag 13) [Option „Tell her. "You talked about your father. The chair."“ › Option „Don't m…]
- `freya_like_8` [like] Dancing — **sicher**: `bf_dance` (Tag 5); *möglich*: `ff_late` (Tag 12) [Option „Dance with her.“]
- `freya_x_aniseed_spirit` [like] She drinks a clear aniseed spirit from home that tastes, she says, of licorice and bad decisions. — *möglich*: `freya_evening` (Tag 2) [Option „Take the glass.“]; `ff_arrive` (Tag 12) [Option „Drink.“]; Freetime freya [Option „"What's in the glass?"“]
- `freya_dislike_1` [dislike] Prudishness and moralizing — *möglich*: `ff_lecture` (Tag 12); Freetime freya [Option „"Should you be drinking that on the first night?"“]; Freetime freya [Option „"Some of those dares went a bit far."“]
- `freya_dislike_2` [dislike] Jealous scenes — *möglich*: `tod_night` (Tag 3) [Option „"Truth."“ › Option „"Pippa."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD_FS…]; Freetime freya [Option „"Whose porch were you on last night?"“ › wenn ((s.vars || {})["freya_ni…]
- `freya_dislike_3` [dislike] Being handled as fragile — *möglich*: `freya_night` (Tag 4) [Option „"Should we talk about last night?"“ › Option „"I don't know yet if it s…]; Freetime freya [Option „"You look pale. Do you want to sit down?"“]; Freetime freya [Option „"Show me."“ › wenn TOWNDAY(s) && s.minutes < 780 › Option „"You nicked …]; Freetime freya [Option „"You shouldn't swim out there on your own. What if you cramp?"“]
- `freya_dislike_4` [dislike] Men who try it when she is drunk — **sicher**: `ff_late` (Tag 12)
- `freya_dislike_5` [dislike] Quiet evenings indoors — *möglich*: Freetime freya [Option „"How do you swim in it, if it's that warm?"“]
- `freya_dislike_6` [dislike] Heat without water nearby — **sicher**: `ferry_arrival` (Tag 1); *möglich*: `freya_evening` (Tag 2) [wenn FV(0)(s) && FTIER(s) < 3]
- `freya_dislike_7` [dislike] Being called 'ice queen' — *möglich*: Freetime freya [Option „"Ice queen of bungalow two, then."“]
- `freya_x_asked_not_dug` [dislike] She doesn't mind being asked; she minds being dug. — *möglich*: Freetime freya [wenn tod_pried_freya]
- `freya_x_hates_heat` [dislike] She finds nineteen degrees far too warm. — *möglich*: `meet_freya` (Tag 1) [Option „"You've found the only strip of shade on this side. On purpose?"“ › wen…]
- `freya_secret` [secret, tief] Freya grew up in Frostmark, seventy-eight degrees north: two thousand people, four months of night, a rifle by the door. Her father, Arne, a mine foreman, drank silently and steadily every dark season and was a gentle, absent man; her mother went south when Freya was eleven. She learned early that in the dark you can either sit in a quiet room with a bottle like her father, or fill the room with people and noise, and she chose the second with her whole heart. She is an absolute party animal: she loves drink, holds a great deal, and still ends up blind drunk with fair regularity simply because of the volume. She has almost no inhibitions and no shame about desire — she likes sex, says so, flirts and invites openly, and treats a refusal as cheerfully as an acceptance. None of that is a wound in itself; where she comes from, bodies are practical things and winter is long. The wound is the quiet room. Sober and alone at three in the afternoon she is her father's daughter, and she knows it. Contradiction: the least inhibited girl in the year is the most guarded about the one thing that matters — she will take anyone to bed and let nobody see her on an ordinary Tuesday morning.
Her one rule, never broken: never the first time when she is drunk, and never with anyone who is. She will say exactly that. (GM: any intimate scene with her happens when she is sober enough to mean it; drunk Freya flirts outrageously and is then walked home — by Dmitri, usually, who is awake anyway and has never once taken advantage, which is why she trusts him.) She likes Tobias Crowe, who has the same carelessness with rules and a better reason for it, and teases him because he never rises to it. She amuses herself trying to crack Eberhart's composure and has failed for weeks.
Under the noise she is clever, a Mischief Militia player with a real sense of tempo, who plays best with a headache. Josie at the Mulligan has cut her off more than once and is the only person who has told her plainly where this goes. Once the curfew comes, it takes away the parties and leaves her with the quiet room; that is the dangerous stretch for her. The thing in bungalow 7 once sat beside her on the step while she was very drunk and asked why she pours things into herself until she stops; she said 'so the night's shorter', and it replied, 'I do not sleep either. It is the same length.' She was sober for three days afterwards. — **offen**
- `freya_deck` [deck] Plays Glacier (Mischief Militia: freeze). — *möglich*: `placement_r2` (Tag 1); `freya_evening` (Tag 2); `pl_r1_watch` (Tag 1)

### Was Freya Nordlicht über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — **sicher** `ship_figures_it_out` (Tag 1); `ferry_docks` (Tag 1); **sicher** `supper_call` (Tag 1)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — **sicher** `ship_figures_it_out` (Tag 1); `meet_freya` (Tag 1)
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — `ferry_docks` (Tag 1); `row_b2` (Tag 1) [wenn !b2_knew_freya && supper_done]; **sicher** `supper_call` (Tag 1)
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `ferry_docks` (Tag 1)
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `placement_r2` (Tag 1) [Sieg]; `meet_freya` (Tag 1); `meet_freya` (Tag 1) [Option „"What's in the flask?"“ › wenn !chat_freya_ferry_3 › Option „…]; `freya_evening` (Tag 2); +7
- `rowan_deck` Plays Gather That Storm!. — `placement_r2` (Tag 1); **sicher** `supper_call` (Tag 1)
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — `placement_r2` (Tag 1)
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `placement_r2` (Tag 1)
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — **sicher** `supper_call` (Tag 1)
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — **sicher** `supper_call` (Tag 1)
- `rowan_x_photographed_pippa` He took Pippa's own photograph with her camera as the island arrived. — **sicher** `ferry_arrival` (Tag 1)
- `rowan_x_stage_fright` He dreads playing, or even walking, with a lot of people watching him. — `meet_freya` (Tag 1) [Option „"People. It passes when I stop being looked at."“]
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `tod_night` (Tag 3) [wenn TOD_FS(s) && freya_open_secret]
- `rowan_x_freya_porch` He spends evenings on Freya's porch. — `tod_night` (Tag 3) [wenn !TOD_FS(s) && !TOD_FN(s) && freya_kissed]
- `rowan_x_declined_freya` He turned Freya down, kindly, and they stayed friends. — `tod_night` (Tag 3) [wenn !TOD_FS(s) && (freya_declined || freya_friends)]
- `rowan_x_fiona_candle` On the ferry he kept Fiona's candle alight for her in a high wind. — `tod_night` (Tag 3) [wenn fiona_ferry_candle]
- `rowan_x_tod_thought_freya` At Fiona's Truth or Dare he said Freya was the one he had thought about kissing. — `tod_night` (Tag 3) [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_pippa` At Fiona's Truth or Dare he said Pippa was the one he had thought about kissing. — `tod_night` (Tag 3) [Option „"Truth."“ › Option „"Pippa."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_fiona` At Fiona's Truth or Dare he said Fiona was the one he had thought about kissing. — `tod_night` (Tag 3) [Option „"Truth."“ › Option „"Fiona."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_ashton` At Fiona's Truth or Dare he named Ashton, dryly, as the one he had thought about kissing. — `tod_night` (Tag 3) [Option „"Truth."“ › Option „"Ashton. Somebody ought to."“ › wenn TOD_…]
- `rowan_x_tod_thought_marit` At Fiona's Truth or Dare he said Marit was the one he had thought about kissing. — `tod_night` (Tag 3) [Option „"Truth."“ › Option „"Marit."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_inya` At Fiona's Truth or Dare he said Inya was the one he had thought about kissing. — `tod_night` (Tag 3) [Option „"Truth."“ › Option „"Inya."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_kiss_freya` On a dare at Fiona's bonfire he kissed Freya. — `tod_night` (Tag 3) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_kissed_freya` He has kissed Freya. — `tod_night` (Tag 3) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 …]
- `rowan_x_tod_kiss_pippa` On a dare at Fiona's bonfire he kissed Pippa on the cheek. — `tod_night` (Tag 3) [Option „"Dare."“ › Option „Kiss Pippa on the cheek.“ › wenn TOD_AFF(s…]
- `rowan_x_tod_kiss_marit` On a dare at Fiona's bonfire he kissed Marit on the cheek. — `tod_night` (Tag 3) [Option „"Dare."“ › Option „Ask Marit, across the fire, if she'll let …]
- `rowan_x_tod_kiss_inya` At Fiona's Truth or Dare he asked Inya, on Freya's dare, and she kissed him: 'Now it's not a dare, it's a dec… — `tod_night` (Tag 3) [Option „"Dare."“ › Option „Ask Inya, across the fire, if she wants to…]; `tod_night` (Tag 3) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]
- `rowan_x_tod_kiss_fiona_hand` On a dare at Fiona's bonfire he kissed the back of Fiona's hand. — `tod_night` (Tag 3) [Option „"Dare."“ › Option „Cross the circle and kiss the back of Fion…]
- `rowan_x_tod_kiss_bottle` Dared to kiss somebody at Fiona's bonfire, he kissed the bottle instead. — `tod_night` (Tag 3) [Option „"Dare."“ › Option „Pick up the bottle and kiss that.“]
- `rowan_x_tod_worst_loss` On Inya's dare at Fiona's fire he told the whole circle his worst ranked loss, move by move. — `tod_night` (Tag 3) [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_na…]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `tod_night` (Tag 3) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]; `tod_night` (Tag 3) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `tod_night` (Tag 3) [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Op…]; `bf_round` (Tag 5) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_fixed_dryer` He once broke a dryer at his aunt's laundromat, then fixed it himself (the belt). — `tod_night` (Tag 3) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]
- `rowan_x_threw_mouse` He once threw a computer mouse at a wall after a bad ranked game. — `tod_night` (Tag 3) [Option „"Truth."“ › Option „"A mouse. I threw it at a wall after a ba…]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — **sicher** `bf_round` (Tag 5)
- `rowan_x_asked_the_rule` He asked Freya about her rule while she was sober, before her First Friday. — `ff_pit` (Tag 12) [Option „"You said to ask about your rule. Before a party."“ › wenn KN…]; `ff_arrive` (Tag 12) [wenn SOBER(s) && KNOWS(s, "freya_7") && !RULE(s) › Option „"You said …]; `ff_talks` (Tag 12) [Option „"You said to ask about your rule. Before a party."“ › wenn KN…]
- `rowan_x_ff_lectured` He lectured Freya about her drinking. — `ff_lecture` (Tag 12)
- `rowan_x_ff_walked_freya` He walked Freya home over the headland after her First Friday and did not take advantage. — `ff_late` (Tag 12) [Option „"Not tonight. You've got a rule."“ › wenn KNOWS(s, "freya_x_t…]; `ff_late` (Tag 12) [Option „"Water first. Then bed. Yours, on your own."“]; **sicher** `ff_late` (Tag 12)
- `rowan_x_kept_the_rule` At her door after the First Friday, he reminded Freya of her own rule and went home. — `ff_late` (Tag 12) [Option „"Not tonight. You've got a rule."“ › wenn KNOWS(s, "freya_x_t…]
- `rowan_x_ff_door` After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk; Hedda stopped him a… — **sicher** `ff_late` (Tag 12)
- `rowan_x_stayed_morning` The morning after the First Friday he told Freya what she had said, and stayed. — `ff_dawn` (Tag 13) [Option „Tell her. "You talked about your father. The chair."“ › Optio…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime freya
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [Option „"I'm in."“ › wenn !!beach_vb_won]; Freetime inya [Option „"I'm in."“ › wenn !VB_WON(s)]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("freya", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (100):
  - +1 `placement_r2` (Tag 1) „A proper game“ [Sieg]
  - +1 `placement_r2` (Tag 1) „A proper game“ [Niederlage]
  - +2 `row_b2` (Tag 1) „Played along“ [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"Do you alway…]
  - +2 `row_b2` (Tag 1) „Played along“ [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"A bench this…]
  - -1 `row_b2` (Tag 1) „Called me sensible“ [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"You said 'wi…]
  - +1 `row_b2` (Tag 1) „Asked straight“ [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"You said 'wi…]
  - +1 `meet_freya` (Tag 1) „Checked she was alive“ [Option „"Checking you're alive, mostly."“]
  - +1 `meet_freya` (Tag 1) „Asked for what he wanted“ [Option „"The bench. I've been on my feet since the harbor."“]
  - +2 `meet_freya` (Tag 1) „Honest about being thrown“ [Option „"Rowan. …Thank you. I have no idea what to do with that."“]
  - +3 `meet_freya` (Tag 1) „Told her the truth“ [Option „"People. It passes when I stop being looked at."“]
  - -1 `meet_freya` (Tag 1) „Thought I'd fled home“ [Option „"You've found the only strip of shade on this side. On purpose?"“ › wen…]
  - +2 `meet_freya` (Tag 1) „Asked about the north“ [Option „"You've found the only strip of shade on this side. On purpose?"“ › wen…]
  - +1 `meet_freya` (Tag 1) „Asked what she'd heard“ [Option „"You've been under that book a good while. Missed anything?"“ › wenn !c…]
  - +2 `meet_freya` (Tag 1) „Drank to the bench“ [Option „"What's in the flask?"“ › wenn !chat_freya_ferry_3 › Option „Take it.“]
  - +2 `meet_freya` (Tag 1) „Said when it was enough“ [Option „"What's in the flask?"“ › wenn !chat_freya_ferry_3 › Option „"I'm shaky…]
  - +1 `meet_freya` (Tag 1) „Fetched the water“ [Sieg]
  - +1 `meet_freya` (Tag 1) „Fetched the water“ [Niederlage]
  - +1 `freya_evening` (Tag 2) „Played along“ [Option „"…Which one?"“]
  - +2 `freya_evening` (Tag 2) „Said he didn't know how“ [Option „"Honestly? I've no idea how to do this part."“]
  - +1 `freya_evening` (Tag 2) „Said what he could bear“ [Option „"Being stared at is the one thing I'm bad at. You've seen my hands."“ ›…]
  - +1 `freya_evening` (Tag 2) „Asked for slower, plainly“ [Option „"I'd like to. Can we go slower than that?"“]
  - +2 `freya_evening` (Tag 2) „Said no straight out“ [Option „"No. I don't think I want that."“]
  - +1 `freya_evening` (Tag 2) „Out-stared her“ [Option „Hold her gaze. Breathe the way you do before a ranked final.“]
  - +1 `freya_evening` (Tag 2) „Saw something true“ [wenn freya_blink_freya › Option „"You sit in a silence like it's a chair."“]
  - +1 `freya_evening` (Tag 2) „Told her he was scared“ [Option „"I want to. I'm also completely terrified."“]
  - +1 `freya_evening` (Tag 2) „Said not tonight, kindly“ [Option „"Not tonight. But I'd like to keep sitting on this step."“]
  - +2 `freya_evening` (Tag 2) „Gave her a real answer“ [Option „"I don't think I want that. But I like this. The step. The talking."“]
  - +1 `freya_evening` (Tag 2) „Kept coming anyway“
  - +1 `freya_evening` (Tag 2) „Said it plainly“ [Option „"Ease off a little tonight? You're winning by a mile."“ › wenn FTIER(s)…]
  - +1 `or_lunch_tables` (Tag 2) „Made her laugh“ [Option „"I'm sitting where I like already. Isn't that the point?"“]
  - +1 `freya_public` (Tag 3) „Bit back in public“ [Option „"They're only wrists. You should see me pass the salt."“]
  - +1 `freya_public` (Tag 3) „Asked her quietly“ [Option „Lean across, and ask her quietly to keep it for the porch.“]
  - +1 `tod_night` (Tag 3) „Kept it, and kept cool“ [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD_FS(s…]
  - +1 `tod_night` (Tag 3) „Went red for me“ [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD_FS(s…]
  - +2 `tod_night` (Tag 3) „Said it to my face“ [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD_FK(s…]
  - +1 `tod_night` (Tag 3) „Said it to my face“ [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD_FO(s…]
  - +2 `tod_night` (Tag 3) „Kept our friendship“ [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 › wenn !TO…]
  - +1 `tod_night` (Tag 3) „Didn't dither“ [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD…]
  - +2 `tod_night` (Tag 3) „Didn't dither“ [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD…]
  - +2 `tod_night` (Tag 3) „Didn't dither“ [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 › wenn !TO…]
  - +2 `tod_night` (Tag 3) „Didn't dither“ [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD…]
  - +1 `tod_night` (Tag 3) „Said no plainly“ [Option „"Dare."“ › Option „"No. Not on a dare."“]
  - +1 `tod_night` (Tag 3) „Asked for the good one“ [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
  - +2 `tod_night` (Tag 3) „Didn't make it a thing“ [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
  - -1 `tod_night` (Tag 3) „Asked a second time“ [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
  - +2 `tod_night` (Tag 3) „Dared me to swim“ [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
  - +1 `tod_night` (Tag 3) „Sneaky, and kind“ [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
  - +1 `freya_step_back` (Tag 3–5) „Thanked me for being decent“ [Option „"Thank you. For being decent about it."“]
  - +1 `freya_night` (Tag 4) „Stopped at the door“ [Option „"…Actually — not tonight. Sorry."“]
  - +2 `freya_night` (Tag 4) „Stayed for coffee“ [Option „Take the coffee and stay.“]
  - +1 `freya_night` (Tag 4) „Didn't pretend“ [Option „"Should we talk about last night?"“ › Option „"I don't know yet if it s…]
  - +1 `freya_open` (Tag 4) „Owned it at the table“ [Option „"It's true. And she's right — it's casual."“]
  - +1 `bf_song` (Tag 5) „Brought water and stayed“ [Option „Sit beside Freya's log and hand her a glass of water between verses.“]
  - +1 `bf_song` (Tag 5) „Called for an encore“ [Option „Shout for an encore until Freya does a second song.“]
  - +1 `bf_dance` (Tag 5) „Said not tonight, kindly“ [Option „"Not tonight. But I'm glad you asked."“]
  - +2 `bf_dance` (Tag 5) „Gave her a real answer“ [Option „"I don't think I want that. But I liked the dance."“]
  - **+1** `bf_dance` (Tag 5) „Danced with me“
  - +1 `ff_pit` (Tag 12) „Asked her rule, sober“ [Option „"You said to ask about your rule. Before a party."“ › wenn KNOWS(s, "fr…]
  - +1 `ff_arrive` (Tag 12) „Brought a cup“ [wenn !!ff_cup]
  - +1 `ff_arrive` (Tag 12) „Asked her rule, sober“ [wenn SOBER(s) && KNOWS(s, "freya_7") && !RULE(s) › Option „"You said to ask abo…]
  - +1 `ff_talks` (Tag 12) „Asked her rule, sober“ [Option „"You said to ask about your rule. Before a party."“ › wenn KNOWS(s, "fr…]
  - +1 `ff_talks` (Tag 12) „Admired the party“ [Option „"You did all this in twelve days?"“]
  - -2 `ff_lecture` (Tag 12) „Lectured her about drinking at her own party“
  - +1 `ff_swim` (Tag 12) „Knew her voice in the dark“ [wenn !!ff_swim_guess_right]
  - +1 `ff_swim` (Tag 12) „Shared the quiet in the water“ [Option „Say nothing. Float beside her a while.“]
  - +1 `ff_toasts` (Tag 12) „Said when he was done“ [wenn !ff_water › Option „"I'm done. Water."“]
  - +1 `ff_toasts` (Tag 12) „Said when he was done“ [wenn !ff_water › Option „"I'm done. Water."“]
  - +1 `ff_toasts` (Tag 12) „Said when he was done“ [wenn !ff_water › Option „"I'm done. Water."“]
  - +1 `ff_toasts` (Tag 12) „Sang the goat song with her“ [wenn !ff_lectured › Option „Sing along.“]
  - +1 `ff_late` (Tag 12) „Danced with her by the fire“ [Option „Dance with her.“]
  - … und 30 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- ashton>freya +2 ab Tag 4 „friends“: The only woman who has ever out-flirted him into retreat. He adores her and is slightly afraid.
- brant>freya -3 ab Tag 8 „enemies“: The Commons blonde who made a fool of him. He keeps well away.
- saoirse>freya +2 ab Tag 5 „friends“: Someone else who thinks this sea is warm. Good company at a fire; Saoirse counts her drinks without comment.
- bex>freya -1 ab Tag 7 „rivals“: The first-year from the north runs Militia like a bar fight. Bex wants her on the stream and has been warned to book her before nine.
- camille>freya +2 ab Tag 10 „friends“: Twenty years old and already drinking like her own father. Camille has said so once, kindly, and left the door open.
- odalys>freya +2 ab Tag 2 „friends“: That one drinks her dinner if nobody stops her. Odalys stops her, with a plate.
- josie>freya +2 ab Tag 6 „friends“: She recognizes that kind of drinking. She serves her, waters the third round and sends for the boy in the blanket.
- freya>hedda +1 ab Tag 1 „roommates“: Bungalow 2. Hedda has read her the ingredients of every bottle. Freya drinks them anyway and lets her win the argument.
- freya>trixie +1 ab Tag 1 „roommates“: Bungalow 2. Trixie puts a glass of water by her bunk and tells the bees to hum quietly in the mornings.
- freya>tobias +2 ab Tag 5 „friends“: He turned down a drink because he was 'working', which no man has ever said to her. She flirts with him on principle and he never takes the…
- freya>dmitri +2 ab Tag 5 „friends“: The one on the porch who always knows which bungalow is hers. She trusts him completely and has never asked why he bothers.
- freya>bex -1 ab Tag 7 „rivals“: They play the same deck and both think theirs is the proper build. It has been settled over drinks four times, differently each time.
- freya>josie +2 ab Tag 6 „friends“: The only bartender who has ever cut her off, and the only person who has told her plainly where this road goes.
- freya>saoirse +2 ab Tag 5 „friends“: Cold water and bonfires: she swims out with her at dawn and they share a flask after.
- freya>brant -3 ab Tag 8 „enemies“: He tried it on at a party. She drank him under the table for his gold chain, wore it for a night and handed it back in front of everyone.
- freya>camille +1 ab Tag 10 „owes“: The nurse has seen her at her worst twice, said nothing clever, and sat with her.
- freya>ashton +2 ab Tag 4 „friends“: He offered a rose; she offered him an evening, in plain words; he went scarlet and fled. They get on famously now.
- freya>odalys +2 ab Tag 2 „friends“: Mama's kitchen is the one warm, loud, sober room she likes being in.
- hedda>freya +1 ab Tag 1 „roommates“: Freya drinks too much, eats fish and is impossible to stay angry with. Hedda has stopped trying before noon.
- tobias>freya +2 ab Tag 5 „friends“: Good laugh, hollow legs, no questions. He has carried her home once and locked her door from the outside.
- trixie>freya +1 ab Tag 1 „roommates“: Freya is funny and sad and smells of aniseed. Trixie has asked her straight out which it is today.
- dmitri>freya +2 ab Tag 5 „friends“: He sees her at three in the morning, after the party, and walks her to her door.

Änderungen in Szenen:
- Haltung sammy→freya +1 (Kissed his forehead like a blessing) — `tod_night` (Tag 3)
- Haltung hedda→freya +1 (Held her when home came up) — `tod_night` (Tag 3) [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dar…]
- Haltung tobias→freya +1 (Beat him fairly at arm-wrestling) — `tod_night` (Tag 3) [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_d…]
- Haltung viktor→freya +1 (She told him her deck first and then did exactly that) — `pl_r1_watch` (Tag 1)

### Flags rund um Freya Nordlicht (gesetzt → gelesen)

- `b2_knew_freya` ← `row_b2` (Tag 1) → `row_b2` (Tag 1)
- `bf_danced_freya` ← `bf_dance` (Tag 5) → nirgends gelesen
- `bf_freya_encore` ← `bf_song` (Tag 5) → nirgends gelesen
- `bf_freya_invite` ← `bf_dance` (Tag 5) → `bf_embers` (Tag 5)
- `bf_freya_water` ← `bf_song` (Tag 5) → nirgends gelesen
- `bf_walked_freya` ← `bf_embers` (Tag 5) → `ff_late` (Tag 12)
- `chal_freya_no` ← `meet_freya` (Tag 1) → nirgends gelesen
- `ff_freya_home` ← `ff_late` (Tag 12) → Logik in 55-first-friday.js
- `ff_pit_seen_freya` ← `ff_pit` (Tag 12) → `ff_pit` (Tag 12)
- `freya_ask_now` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2)
- `freya_blink_freya` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2)
- `freya_blink_rowan` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2)
- `freya_book_told` ← `meet_freya` (Tag 1) → `row_b2` (Tag 1)
- `freya_declined` ← `freya_evening` (Tag 2), `bf_dance` (Tag 5) → `freya_evening` (Tag 2), `tod_night` (Tag 3), `bf_dance` (Tag 5), `ff_pit` (Tag 12), +5
- `freya_door_open` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2)
- `freya_eased` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2)
- `freya_friends` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2), `tod_night` (Tag 3), `bf_dance` (Tag 5), `ff_pit` (Tag 12), +5
- `freya_invited` ← `freya_evening` (Tag 2), `bf_dance` (Tag 5) → `freya_evening` (Tag 2), `bf_freya_door` (Tag 5)
- `freya_kissed` ← `freya_evening` (Tag 2) → `tod_night` (Tag 3), `ff_pit` (Tag 12), `ff_arrive` (Tag 12), `ff_late` (Tag 12), +2
- `freya_lamp_off` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2)
- `freya_nathan_secret` ← `freya_night` (Tag 4) → `freya_evening` (Tag 2), `freya_public` (Tag 3), `freya_open` (Tag 4)
- `freya_nathan_told` ← `freya_night` (Tag 4) → `freya_night` (Tag 4)
- `freya_no_invites` ← `ff_lecture` (Tag 12) → nirgends gelesen
- `freya_no_kiss` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2), `bf_dance` (Tag 5)
- `freya_north_doubted` ← `meet_freya` (Tag 1) → `meet_freya` (Tag 1)
- `freya_not_yet` ← `freya_evening` (Tag 2), `freya_night` (Tag 4), `bf_dance` (Tag 5) → `freya_evening` (Tag 2), Logik in 41-freya-evenings.js
- `freya_open_pub` ← `freya_public` (Tag 3) → `freya_open` (Tag 4)
- `freya_open_secret` ← `freya_open` (Tag 4) → `freya_evening` (Tag 2), `freya_public` (Tag 3), `freya_open` (Tag 4), `tod_night` (Tag 3), +6
- `freya_porch_only` ← `freya_public` (Tag 3) → `freya_public` (Tag 3), Logik in 41-freya-evenings.js
- `freya_reask_final` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2), Logik in 41-freya-evenings.js
- `freya_reask_yes` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2)
- `freya_reoffered` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2)
- `freya_said_t2` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2)
- `freya_said_t3` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2)
- `freya_said_wicked` ← `row_b2` (Tag 1), `meet_freya` (Tag 1) → `row_b2` (Tag 1), `freya_evening` (Tag 2)
- `freya_sea` ← `freya_evening` (Tag 2) → nirgends gelesen
- `freya_slept` ← `freya_night` (Tag 4) → `freya_evening` (Tag 2), `freya_night` (Tag 4), `tod_night` (Tag 3), `freya_step_back` (Tag 3–5), +6
- `freya_slow` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2)
- `freya_stepped_back` ← `freya_step_back` (Tag 3–5) → `freya_evening` (Tag 2)
- `freya_tonight` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2)
- `freya_v1` ← `freya_evening` (Tag 2) → `freya_evening` (Tag 2), `bf_freya_door` (Tag 5)
- `freya_v2` ← `freya_evening` (Tag 2), `bf_dance` (Tag 5) → `freya_evening` (Tag 2), `bf_freya_door` (Tag 5)
- `freya_water` ← `freya_evening` (Tag 2) → `tod_night` (Tag 3)
- `freya_wicked_scoffed` ← `row_b2` (Tag 1) → `row_b2` (Tag 1)
- `pl2_freya` ← `pl_r2_opponents` (Tag 1) → Freetime freya, Logik in 47-placement-afternoon.js
- `rel_ashton_freya` ← `tod_night` (Tag 3) → nirgends gelesen
- `rel_freya_dmitri` ← `tod_night` (Tag 3) → nirgends gelesen
- `rel_freya_hedda` ← `supper_call` (Tag 1), `tod_night` (Tag 3) → nirgends gelesen
- `rel_freya_saoirse` ← `ff_talks` (Tag 12) → nirgends gelesen
- `rel_freya_tobias` ← `tod_night` (Tag 3) → nirgends gelesen
- `rel_freya_trixie` ← `supper_call` (Tag 1) → nirgends gelesen
- `tod_asked_freya` ← `tod_night` (Tag 3) → `tod_night` (Tag 3)
- `tod_dared_freya` ← `tod_night` (Tag 3) → `tod_night` (Tag 3), Freetime freya
- `tod_kissed_freya` ← `tod_night` (Tag 3) → Freetime freya
- `tod_named_freya` ← `tod_night` (Tag 3) → nirgends gelesen
- `tod_pried_freya` ← `tod_night` (Tag 3) → Freetime freya

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
