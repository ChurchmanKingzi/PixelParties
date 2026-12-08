---
id: hedda
kind: profile
---

# Hedda Njord — Profil

> Grundlage: Bibel `cast.CAST.hedda` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 18 J. · f · GD · commons B2 · Deck „Elven Vanguard (Elven)“ · nicht romanceable

### Auftritte in erzählten Szenen (32)

- Tag 1 08:00 · `meet_hedda` (character/optional, 67 Zeilen)
- Tag 1 10:40 · `row_b2` (spine/optional, 42 Zeilen)
- Tag 1 13:56 · `pl_r1_opponents` (spine/mandatory, 6 Zeilen)
- Tag 1 14:30 · `placement_r2` (spine/optional, 3 Zeilen)
- Tag 1 14:40 · `pl_r2_opponents` (spine/mandatory, 7 Zeilen)
- Tag 1 15:10 · `placement_r3` (spine/optional, 3 Zeilen)
- Tag 2 11:00 · `or_tour_stations` (spine/optional, 3 Zeilen)
- Tag 2 12:30 · `or_lunch_tables` (spine/optional, 4 Zeilen)
- Tag 2 18:00 · `freya_evening` (side/optional, 13 Zeilen)
- Tag 3 18:00 · `freya_public` (side/optional, 3 Zeilen)
- Tag 3 21:45 · `tod_night` (side/optional, 28 Zeilen)
- Tag 12 19:30 · `ff_pit` (spine/optional, 4 Zeilen)
- Tag 12 20:25 · `ff_talks` (spine/optional, 6 Zeilen)
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `ferry_docks`, `pl_r1_watch`, `pl_r3_opponents`, `supper_call`, `day2_morning`, `or_hall`, `day2_walk`, `or_tour_commons_talks`, `rl_teammates`, `freya_open`, `freya_night`, `bf_wood`, `bf_crowd`, `bf_song`, `bf_shell`, `bf_round`, `ff_swim`, `ff_late`

### Kennenlernen (`met_hedda`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1), `pl_r1_opponents` (Tag 1), `pl_r2_opponents` (Tag 1). Ab dann stellt sich Hedda Njord **nie wieder vor**.
- Möglich auch in: `row_b2` (Tag 1), `placement_r2` (Tag 1), `placement_r3` (Tag 1), `meet_hedda` (Tag 1), `tod_night` (Tag 3), `pl_r1_opponents` (Tag 1), Freetime hedda

### Was Rowan über Hedda Njord erfahren kann (58 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `hedda_habit` [habit] reaching for the megaphone when she is already perfectly audible — **sicher**: `ferry_arrival` (Tag 1); *möglich*: `meet_hedda` (Tag 1) [Option „"I'll let you get on. There's a ship to collect."“]
- `hedda_x_anime` [hobby] She calls Princess Mononoke a documentary and Delicious in Dungeon a crime against monsters. — *möglich*: Freetime bex [wenn !!s.vars && s.vars.bxr_who === id && s.vars.bxr_k === key]
- `hedda_x_clubs` [hobby] She joined the gardening club (with Trixie) and the Judge Circle, so she knows the rules before she breaks them. — *möglich*: Freetime hedda
- `hedda_x_cordial` [habit] On nights out she drinks cordial, not alcohol. — *möglich*: `tod_night` (Tag 3)
- `hedda_x_counts_twice` [habit] She counts everything twice. — **sicher**: `ff_swim` (Tag 12); *möglich*: `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"Wha…]; `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"So …]; `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"'As…]; `ff_pit` (Tag 12)
- `hedda_x_dad_writes` [family, tief] Her father writes to her; she does not write back, and will not say why. — *möglich*: `tod_night` (Tag 3) [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › Option „"…]
- `hedda_x_dorm` [history] She lives in Bungalow 2 in the Commons, with Freya and Trixie. — **sicher**: `supper_call` (Tag 1); *möglich*: `ferry_docks` (Tag 1); `row_b2` (Tag 1); `freya_evening` (Tag 2); Freetime hedda; +2
- `hedda_x_hates_attacking` [skill] She plays her forest deck a turn too slowly because she hates to attack. — *möglich*: `tod_night` (Tag 3) [Option „Towards Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › Option…]
- `hedda_x_keeps_petitions` [habit] She keeps every petition; somebody has to. — *möglich*: `pl_r2_opponents` (Tag 1) [Option „"What happens to the petitions?"“]; Freetime hedda [Option „"Does anyone read these?"“]
- `hedda_x_minds_freya` [relation] She counts Freya's glasses and makes her drink a glass of water for each one. — **sicher**: `bf_crowd` (Tag 5); *möglich*: `freya_evening` (Tag 2); `tod_night` (Tag 3) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]; `ff_talks` (Tag 12)
- `hedda_x_moth_guard` [habit] She goes along on Trixie's moth nights to make sure nobody treads on the moths. — *möglich*: `freya_evening` (Tag 2)
- `hedda_x_moth_lamps` [plan] Her petition in the second week is against the boardwalk lamps that burn all night and drive the moths mad. — *möglich*: Freetime hedda [Option „"What's the petition this week?"“]
- `hedda_x_no_page` [habit] She keeps a separate page of everybody who said no, so that she can go back to them. — *möglich*: `meet_hedda` (Tag 1) [Option „"Who's been the hardest to get onto that list?"“ › wenn !chat_hedda_fer…]
- `hedda_x_pot_petition` [plan] She is campaigning for every kitchen on the island to post what is in each dish: 'Ask what's in the pot'. — *möglich*: `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"Wha…]; `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"So …]; `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"'As…]; `meet_hedda` (Tag 1); `meet_hedda` (Tag 1) [wenn !KNOWS_PETITION(s)]
- `hedda_x_rafa_tray` [relation] At the Bonfire Mixer Rafa, the boy from Rare Hall in the chef's bandana, brought her a whole tray and asked what she eats first, which nobody ever asks. — **sicher**: `bf_song` (Tag 5); *möglich*: Freetime hedda
- `hedda_x_reasonable_adults` [habit] She keeps a short list of 'reasonable adults': Professor Ashdown, the nurse provisionally, and Mama, under protest. — *möglich*: Freetime hedda
- `hedda_1` [trait] She carries a megaphone and uses it at breakfast. — **sicher**: `ferry_arrival` (Tag 1), `pl_r1_opponents` (Tag 1); *möglich*: `row_boardwalk` (Tag 1); `placement_r2` (Tag 1); `placement_r3` (Tag 1); `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"Why…]; +3
- `hedda_2` [trait] She eats nothing from an animal and regards people who do as morally lost, at least until proven otherwise. — **sicher**: `supper_call` (Tag 1); *möglich*: `row_b2` (Tag 1); `row_b2` (Tag 1) [Option „"Is the sausage a witness, or a defendant?"“]; `meet_hedda` (Tag 1); `freya_evening` (Tag 2) [wenn FV(0)(s) && FT(3)(s)]; +4
- `hedda_3` [trait] There are protest banners drying on the porch rail of her bungalow most days. — *möglich*: `row_boardwalk` (Tag 1); `row_b2` (Tag 1); `freya_evening` (Tag 2) [wenn FVIS(s) % 3 === n]; Freetime hedda; Freetime teobalt
- `hedda_4` [trait] She starts a new petition roughly every week and actually collects the signatures. — **sicher**: `ferry_arrival` (Tag 1), `pl_r1_opponents` (Tag 1); *möglich*: `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"Wha…]; `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"So …]; `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"'As…]; `meet_hedda` (Tag 1); +6
- `hedda_5` [trait] She counts the birds on the island every morning and keeps the figures in a notebook. — *möglich*: `meet_hedda` (Tag 1) [Option „Her eyes keep going up, past your shoulder. Ask what's up there.“ › wen…]; `freya_evening` (Tag 2); `freya_night` (Tag 4); `freya_evening` (Tag 2) [wenn FNIGHTS(s) % 3 === 2]; `ff_pit` (Tag 12); +3
- `hedda_6` [trait] Her deck is a forest that defends itself, and she will not add a card she thinks is cruel. — *möglich*: `placement_r2` (Tag 1); `placement_r3` (Tag 1); `meet_hedda` (Tag 1) [Sieg]; `meet_hedda` (Tag 1) [Niederlage]
- `hedda_7` [trait] She grew up on the Gannet Isles in a family of fishermen, and has not been home in two years. — *möglich*: `tod_night` (Tag 3) [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › Option „"…]; Freetime hedda [Option „"Njord. Is that a fishing name?"“ › wenn !tod_pried_hedda && !KNOWS(s, …]
- `hedda_8` [trait] She cries at injured animals, privately and furiously. — *möglich*: `row_b2` (Tag 1) [wenn trixie_ferry_belinda]; `meet_hedda` (Tag 1) [Option „Her eyes keep going up, past your shoulder. Ask what's up there.“ › wen…]; Freetime hedda
- `hedda_9` [trait] There is one dish of Mama Odalys's that she eats in secret, late at night, and it is not on any of her leaflets. — *möglich*: `tod_night` (Tag 3) [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › Option „"…]
- `hedda_x_megaphone_size` [trait] She is tiny, and uses the megaphone to be 'the right size' in a crowd. — *möglich*: `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"Why…]
- `hedda_x_never_lies` [trait] She has never once told a lie to anybody's face. — *möglich*: `tod_night` (Tag 3) [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › Option „"…]
- `hedda_x_clean_grill` [event] She fought for one clean grill, never touched by meat, at the Bonfire Mixer, and guarded it herself. — **sicher**: `bf_wood` (Tag 5); *möglich*: Freetime hedda [Option „"Bonfire tonight."“ › wenn s.day === 5]; Freetime hedda; Freetime hedda [Option „"One clean grill?"“]; Freetime hedda [wenn s.day === 5 && s.minutes >= 1140 && s.minutes < 1320]
- `hedda_x_counts_cups` [event] At Freya's First Friday she counted the cups and every swimmer out and back, twice, and went to bed at half past ten for the gulls. — *möglich*: `ff_pit` (Tag 12); `ff_talks` (Tag 12)
- `hedda_x_fair_stall` [event] Her unapproved stall at the Club Fair was moved twice by the council; she moved it back once and called it a dialogue. — *möglich*: Freetime freya; Freetime hedda; Freetime trixie
- `hedda_x_petition_nathan` [event] On placement day she started a petition against shouting in the domes, aimed at Nathan Whisper. — **sicher**: `pl_r1_opponents` (Tag 1); *möglich*: Freetime pippa
- `hedda_x_placement` [event] She won at most one of her three placement games. — *möglich*: `pl_board` (Tag 1) [wenn PL_PH(s) === p]; `pl_r3_opponents` (Tag 1) [wenn Y3(s) === "hedda"]; Freetime hedda [wenn !WON(id)(s) && !LOST(id)(s)]
- `hedda_x_placement_r1` [event] She lost to Nathan in her first placement game. — **sicher**: `pl_r1_opponents` (Tag 1); *möglich*: `pl_r2_opponents` (Tag 1) [wenn X2(s) !== "hedda"]
- `hedda_x_placement_r2` [event] She lost to Livvie in her second placement game. — *möglich*: `pl_r2_opponents` (Tag 1) [wenn X2(s) !== "hedda"]
- `hedda_x_slept_outside` [event] She has slept outside more than once so that Freya could have the bungalow, 'for moths', she says. — *möglich*: `freya_open` (Tag 4)
- `hedda_x_week1` [event] On the first weekly sheet she was up four places and down three: a net of one, which she calls a trend. — *möglich*: Freetime hedda
- `hedda_x_lamp_moths` [opinion] She has counted the moths the Bungalow 2 porch lamp kills, forty a night, and wants it off. — *möglich*: `freya_evening` (Tag 2)
- `hedda_x_sorting` [opinion] She is not against sorting players; she is against pretending it isn't sorting. — *möglich*: Freetime hedda [Option „"What's wrong with round three?"“]
- `hedda_want` [want, tief] A world where nothing has to be hurt — and to be able to go home without betraying that. — **offen**
- `hedda_fear` [fear, tief] That she is the cruel one: that the anger is all she is. — **offen**
- `hedda_like_1` [like] Signing the petition and meaning it — *möglich*: `meet_hedda` (Tag 1) [Option „"I'll sign anything that gets me past."“]; `meet_hedda` (Tag 1) [Option „Take the pen and sign it.“]; `tod_night` (Tag 3) [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda]; `meet_hedda` (Tag 1); `pl_r1_opponents` (Tag 1) [Option „Sign it.“]
- `hedda_like_2` [like] Honest disagreement that stays in the room — *möglich*: `row_b2` (Tag 1) [Option „Take the leaflet and read it.“]; `meet_hedda` (Tag 1) [Option „"'Legibly.' Who decides what counts as legible?"“]
- `hedda_like_3` [like] Care for an animal, shown not announced — *möglich*: `meet_hedda` (Tag 1) [Sieg]; `meet_hedda` (Tag 1) [Niederlage]
- `hedda_like_4` [like] Changing your mind for a reason — *möglich*: Freetime hedda [Option „"What's wrong with round three?"“ › Option „"Isn't sorting what a schoo…]
- `hedda_like_5` [like] Help painting banners — *möglich*: Freetime hedda [Option „"Need a hand with the banner?"“]
- `hedda_like_6` [like] Being asked about the birds — *möglich*: `meet_hedda` (Tag 1) [Option „Her eyes keep going up, past your shoulder. Ask what's up there.“ › wen…]; Freetime hedda [Option „"Can I see the notebook?"“]
- `hedda_like_7` [like] Vegetable dishes cooked with respect — *möglich*: Freetime hedda [Option „"Was the stew really 'mostly'?"“]
- `hedda_like_8` [like] Courage in public — **offen**
- `hedda_x_lavender` [like] She carries a pot of lavender that has been moved across three windowsills, and has promised it the island is the last. — *möglich*: `meet_hedda` (Tag 1) [Option „"That's a lot of shelter for one pot of lavender."“ › wenn !chat_hedda_…]
- `hedda_dislike_1` [dislike] Meat eaten in front of her — *möglich*: Freetime hedda [Option „Fetch a sausage from the next grill and eat it beside her.“ › wenn s.da…]
- `hedda_dislike_2` [dislike] 'It's just how things are' — *möglich*: `ff_pit` (Tag 12) [Option „"It's a party, Hedda."“]; Freetime hedda [Option „"What's wrong with round three?"“ › Option „"Isn't sorting what a schoo…]; Freetime hedda [Option „"It's just how the board works, isn't it?"“]; Freetime hedda [Option „"Maybe let him have his kippers? It's only breakfast."“]
- `hedda_dislike_3` [dislike] Being called shrill or cute — *möglich*: Freetime hedda [Option „"Can I see the notebook?"“ › Option „"That's really sweet, Hedda."“]
- `hedda_dislike_4` [dislike] Jokes about veganism — *möglich*: `row_b2` (Tag 1) [Option „"Is the sausage a witness, or a defendant?"“]; Freetime hedda [Option „"Ever thought about just having a burger and a quiet life?"“]
- `hedda_dislike_5` [dislike] Indifference — *möglich*: Freetime hedda [Option „"It's a drain, Hedda."“]; Freetime hedda [Option „"It's only a crab, Hedda."“]
- `hedda_dislike_6` [dislike] Fishing as sport — *möglich*: `tod_night` (Tag 3) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]; Freetime hedda [Option „"There's a sign for fishing trips on the quay. Two hours. Want to go?"“…]
- `hedda_dislike_7` [dislike] Being humored — *möglich*: `ff_talks` (Tag 12) [Option „"Lighten up, it's Friday."“]; Freetime hedda [Option „"Who else is on the list?"“ › Option „"I'll sign whatever you bring me.…]; Freetime hedda [Option „Nod along, in the voice for small children: "That's great, Hedda. Reall…]
- `hedda_secret` [secret, tief] Hedda Njord comes from the Gannet Isles, from five generations of fishermen. At thirteen she stood on a beach and watched her father and uncles take part in a whale drive — the sea red to the knees — and something in her closed like a door. She has been at war with the world ever since, beginning with her own kitchen. She left at sixteen for a school on the mainland and has not been home; her father writes; she does not answer; her mother sends dried fish she cannot bring herself either to eat or to throw away. The militancy is grief in armor. She is loud because she was once a child nobody listened to on a beach, and she has divided the world into people who hurt things and people who stop them because any other map is unbearable. Contradiction: the most uncompromising person in the year is hungry to be proved wrong about people, and is — one enemy at a time, with terrible reluctance. Mama Odalys, whom she denounced on Day 2, keeps a separate pot for her without a word and has never once argued back. Baylee Halvorsen turned out to be a dairy farmer who names seagulls. Rafa Okonjo answered her leaflet by cooking her something. And at night, when the kitchen is empty, she eats Mama's flan, which is made of eggs and milk, and hates herself and has another spoonful.
She is a Game Design student for a reason: she wants to make a game in which nothing has to be killed to win. Her Elven deck is the nearest existing thing.
Plot: she is the island's best naturalist by accident. She counts birds. She is therefore the first person to have NUMBERS for what happens after Day 27 — forty gulls on the Commons roofs, then thirty, then none within the week; the cats; the geckos — and she makes a public cause of it ('WHERE ARE THE BIRDS?', megaphone, quad) weeks before anyone wants to hear. She borrows a boat and finds them all on Gull Rock, silent, facing the row, and for once has nothing to shout. She feuds openly with anyone, which is exactly the opening the thing {H=@near?on the steps of|in} bungalow 7 looks for: a conflict offered. Default, it finds her interesting and does not challenge her ('She is in conflict with everyone. That cannot be the kind you mean'); but if she decides IT is what frightened the animals she will say so to its face, by name, in front of people. Her route is hard-won: she has to stop treating Rowan as a case to be argued. — **offen**
- `hedda_deck` [deck] Plays Elven Vanguard (Elven). — *möglich*: `placement_r2` (Tag 1); `placement_r3` (Tag 1); `pl_r1_watch` (Tag 1); `pl_r2_opponents` (Tag 1) [wenn X2(s) === "hedda" && !R2W(s)]

### Was Hedda Njord über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — **sicher** `ship_figures_it_out` (Tag 1); `ferry_docks` (Tag 1); **sicher** `supper_call` (Tag 1)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — **sicher** `ship_figures_it_out` (Tag 1); `meet_hedda` (Tag 1)
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — `ferry_docks` (Tag 1); **sicher** `supper_call` (Tag 1); `pl_r1_opponents` (Tag 1) [Option „"He's my roommate."“]
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `ferry_docks` (Tag 1)
- `rowan_deck` Plays Gather That Storm!. — `placement_r2` (Tag 1); `placement_r3` (Tag 1); **sicher** `supper_call` (Tag 1)
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — `placement_r2` (Tag 1); `placement_r3` (Tag 1)
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `placement_r2` (Tag 1); `placement_r3` (Tag 1)
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — **sicher** `supper_call` (Tag 1); `meet_hedda` (Tag 1) [Option „"That's a lot of shelter for one pot of lavender."“ › wenn !c…]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — **sicher** `supper_call` (Tag 1)
- `rowan_x_signed_pot_petition` He signed Hedda's 'Ask what's in the pot' petition. — `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Op…]; `meet_hedda` (Tag 1) [Option „Take the pen and sign it.“]; `meet_hedda` (Tag 1) [Option „"'Legibly.' Who decides what counts as legible?"“ › Option „"…]; `meet_hedda` (Tag 1) [Option „"Give me the pen. I've thought about it."“ › wenn !hedda_sign…]; +1
- `rowan_x_photographed_pippa` He took Pippa's own photograph with her camera as the island arrived. — **sicher** `ferry_arrival` (Tag 1)
- `rowan_x_eats_cheap` He lives mostly on toast and whatever is cheap and still there at midnight. — `meet_hedda` (Tag 1) [Option „"Toast, mostly. Whatever's cheap and still there at midnight.…]
- `rowan_x_eats_meat` He eats meat sometimes. — `meet_hedda` (Tag 1) [Option „"Meat, sometimes. I'd rather you heard it from me."“]; Freetime hedda [Option „Fetch a sausage from the next grill and eat it beside her.“ ›…]
- `rowan_x_no_place_own` He has never had a place of his own to keep anything in. — `meet_hedda` (Tag 1) [Option „"That's a lot of shelter for one pot of lavender."“ › wenn !c…]
- `freya_x_flirting_rowan` She flirts openly with Rowan on her step in the evenings, in front of anyone. — `freya_evening` (Tag 2); `freya_evening` (Tag 2) [wenn FT(2)(s) && FV(0)(s)]
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `freya_night` (Tag 4) [Option „Take the coffee and stay.“]; `freya_night` (Tag 4) [Option „Find your shoes, and slip out before Hedda finishes.“]; `freya_open` (Tag 4); `tod_night` (Tag 3) [wenn TOD_FS(s) && freya_open_secret]; +2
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
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `tod_night` (Tag 3) [Option „"Dare."“ › Option „Try it.“]; `tod_night` (Tag 3) [Option „"Dare."“ › Option „"No. Not with everyone watching."“]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_signed_hedda_petition` He signed Hedda's petition during the placements. — `pl_r1_opponents` (Tag 1) [Option „Sign it.“]; `pl_r2_opponents` (Tag 1) [Option „Sign whatever she's holding.“ › wenn !pl_hedda_signed2]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — **sicher** `bf_round` (Tag 5)
- `rowan_x_walked_freya` After the Bonfire Mixer he helped Hedda and Trixie get Freya home to bungalow 2, and didn't try anything. — `bf_embers` (Tag 5) [Option „Help Hedda and Trixie get Freya home.“ › wenn !(s.flags || {}…]
- `rowan_x_ff_lectured` He lectured Freya about her drinking. — `ff_lecture` (Tag 12)
- `rowan_x_ff_swam_out` At Freya's night swim he swam out past the rocks in the dark, and Sunny fetched him back. — **sicher** `ff_swim` (Tag 12)
- `rowan_x_ff_door` After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk; Hedda stopped him a… — **sicher** `ff_late` (Tag 12)
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime hedda
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [Option „"I'm in."“ › wenn !!beach_vb_won]; Freetime inya [Option „"I'm in."“ › wenn !VB_WON(s)]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("hedda", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): -3 → mindestens 5.
- Quellen (88):
  - -2 `row_b2` (Tag 1) „Joked about veganism“ [Option „"Is the sausage a witness, or a defendant?"“]
  - +4 `row_b2` (Tag 1) „Read the leaflet“ [Option „Take the leaflet and read it.“]
  - +1 `placement_r2` (Tag 1) „A proper game“ [Sieg]
  - +1 `placement_r2` (Tag 1) „A proper game“ [Niederlage]
  - +1 `placement_r3` (Tag 1) „A proper game“ [Sieg]
  - +1 `placement_r3` (Tag 1) „A proper game“ [Niederlage]
  - +2 `row_b2` (Tag 1) „Signed on the porch“ [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"Wha…]
  - +2 `row_b2` (Tag 1) „Asked about her cause“ [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"Wha…]
  - +2 `row_b2` (Tag 1) „Signed on the porch“ [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"So …]
  - +2 `row_b2` (Tag 1) „Asked about her cause“ [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"So …]
  - +2 `row_b2` (Tag 1) „Signed on the porch“ [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"'As…]
  - +2 `row_b2` (Tag 1) „Asked about her cause“ [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"'As…]
  - +1 `row_b2` (Tag 1) „Took the megaphone seriously“ [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"Why…]
  - +1 `meet_hedda` (Tag 1) „Asked to read it first“ [Option „"What would I be signing?"“]
  - -1 `meet_hedda` (Tag 1) „Offered an empty signature“ [Option „"I'll sign anything that gets me past."“]
  - +3 `meet_hedda` (Tag 1) „Signed and meant it“ [Option „Take the pen and sign it.“]
  - +3 `meet_hedda` (Tag 1) „Argued, then signed“ [Option „"'Legibly.' Who decides what counts as legible?"“ › Option „"Then I'd b…]
  - +2 `meet_hedda` (Tag 1) „Disagreed honestly“ [Option „"'Legibly.' Who decides what counts as legible?"“ › Option „"Let me see…]
  - +1 `meet_hedda` (Tag 1) „Said no straight“ [Option „"I don't sign things on my first morning anywhere. Ask me when I've eat…]
  - +1 `meet_hedda` (Tag 1) „Gave a straight answer“ [Option „"Toast, mostly. Whatever's cheap and still there at midnight."“]
  - +2 `meet_hedda` (Tag 1) „Told her to her face“ [Option „"Meat, sometimes. I'd rather you heard it from me."“]
  - +2 `meet_hedda` (Tag 1) „Came back to sign“ [Option „"Give me the pen. I've thought about it."“ › wenn !hedda_signed]
  - +2 `meet_hedda` (Tag 1) „Asked about the gulls“ [Option „Her eyes keep going up, past your shoulder. Ask what's up there.“ › wen…]
  - +2 `meet_hedda` (Tag 1) „Kind about the lavender“ [Option „"That's a lot of shelter for one pot of lavender."“ › wenn !chat_hedda_…]
  - +1 `meet_hedda` (Tag 1) „Thought about the plant“ [Option „"That's a lot of shelter for one pot of lavender."“ › wenn !chat_hedda_…]
  - +1 `meet_hedda` (Tag 1) „Asked about the noes“ [Option „"Who's been the hardest to get onto that list?"“ › wenn !chat_hedda_fer…]
  - +2 `meet_hedda` (Tag 1) „Asked about her, not the cause“ [Option „"Who's been the hardest to get onto that list?"“ › wenn !chat_hedda_fer…]
  - +1 `meet_hedda` (Tag 1) „Played her straight“ [Sieg]
  - +1 `meet_hedda` (Tag 1) „Took the forest seriously“ [Niederlage]
  - +1 `meet_hedda` (Tag 1) „Played her straight“ [Sieg]
  - +1 `meet_hedda` (Tag 1) „Took the forest seriously“ [Niederlage]
  - +1 `pl_r1_opponents` (Tag 1) „Signed her petition“ [Option „Sign it.“]
  - +1 `pl_r2_opponents` (Tag 1) „Signed again“ [Option „Sign whatever she's holding.“ › wenn !pl_hedda_signed2]
  - +1 `freya_evening` (Tag 2) „Sided with the moths“ [Option „"Forty moths? Turn it off. I can go red in the dark."“]
  - +1 `or_lunch_tables` (Tag 2) „Signed the petition“ [Option „Sign it.“]
  - +1 `tod_night` (Tag 3) „Got water into Freya“ [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
  - +2 `tod_night` (Tag 3) „Kept the flan quiet“ [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › Option „"…]
  - -2 `tod_night` (Tag 3) „Made fun of the cause“ [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › Option „"…]
  - +1 `tod_night` (Tag 3) „Let me stop there“ [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › Option „"…]
  - -2 `tod_night` (Tag 3) „Pushed about home“ [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › Option „"…]
  - +2 `tod_night` (Tag 3) „Let me shout something nice“ [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › Option „"…]
  - -1 `bf_song` (Tag 5) „Egged Freya on“ [Option „Shout for an encore until Freya does a second song.“]
  - -1 `bf_round` (Tag 5) „Lied to the shell“ [Option „Tell them a tall story, and swear it's true.“]
  - +1 `ff_pit` (Tag 12) „Offered to count the swimmers“ [Option „"Want me to count with you?"“]
  - +1 `ff_talks` (Tag 12) „Saw what she does for Freya“ [Option „"You're a good friend to her."“]
  - -1 `ff_talks` (Tag 12) „Told her to lighten up“ [Option „"Lighten up, it's Friday."“]
  - **-3** `ff_late` (Tag 12) „Tried to go in with Freya when she was blind drunk“
  - +1 Freetime hedda „Signed the round-three petition“ [Option „Sign it.“]
  - +1 Freetime hedda „Argued back properly“ [Option „"What's wrong with round three?"“ › Option „"Isn't sorting what a schoo…]
  - -1 Freetime hedda „Said it's just how things are“ [Option „"It's just how the board works, isn't it?"“]
  - -1 Freetime hedda „Called the gulls adorable“ [Option „"Need a hand with the banner?"“ › Option „"Your gulls are adorable. Lit…]
  - +1 Freetime hedda „Painted the banner“ [Option „"Need a hand with the banner?"“]
  - -1 Freetime hedda „Shrugged off the drain“ [Option „"It's a drain, Hedda."“]
  - -1 Freetime hedda „Called my counting sweet“ [Option „"Can I see the notebook?"“ › Option „"That's really sweet, Hedda."“]
  - -1 Freetime hedda „Called the gulls rats with wings“ [Option „"Gulls are just rats with wings, aren't they?"“]
  - -1 Freetime hedda „Offered to scare the gulls up“ [Option „"Want me to get them up in the air? They'd be easier to count flying."“]
  - +2 Freetime hedda „Counted the gulls on the rocks with her“ [Option „Take the rocks and count the gulls there for her.“]
  - +2 Freetime hedda „Walked her petition up to the white end“ [Option „"I'll walk up to the white end with you."“]
  - -1 Freetime hedda „Argued the other side of her petition“ [Option „"Maybe people just like sitting with their friends?"“]
  - -1 Freetime hedda „Suggested she take a day off“ [Option „"Do you ever take a day off?"“]
  - +1 Freetime hedda „Held the rule for her“ [Option „Hold the other end of the rule for her.“]
  - +2 Freetime hedda „Promised to look out for the lost cat“ [Option „"I'll keep an eye out for the cat."“]
  - -1 Freetime hedda „Asked her to move her petition off the job slips“ [Option „"Maybe pin it beside the job slips instead of over them? People need th…]
  - -1 Freetime hedda „Said it was only a sock“ [Option „"It's only a sock, Hedda."“]
  - +2 Freetime hedda „Rescued Trixie's sock from the machine“ [Option „Get down on the floor and fish behind the drum.“]
  - -1 Freetime hedda „Offered to sign unread“ [Option „"Who else is on the list?"“ › Option „"I'll sign whatever you bring me.…]
  - +1 Freetime hedda „Took the fish seriously“ [Option „"Did you ask about the fish, or for them?"“]
  - -2 Freetime hedda „Joked about her being vegan“ [Option „"Ever thought about just having a burger and a quiet life?"“]
  - +1 Freetime hedda „Signed at the fair“ [Option „Sign the gull sheet.“ › wenn s.day === 3 && s.minutes >= 870 && s.minut…]
  - -2 Freetime hedda „Told her to give it a rest“ [Option „"Do you ever give it a rest?"“]
  - … und 18 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- baylee>hedda +2 ab Tag 12 „friends“: She was cross about cows. He told her their names. They count birds together some mornings.
- teobalt>hedda +1 ab Tag 10 „teammates“: Forty signatures a week, every week. He has had to give her a clipboard quota.
- saoirse>hedda +2 ab Tag 30 „friends“: The small one shouts at fishermen and can handle a tiller better than half of them. Saoirse likes her.
- octavia>hedda -3 ab Tag 14 „enemies“: A megaphone is not a motion. Octavia has said so in writing.
- wren>hedda +2 ab Tag 15 „mentor“: An impossible brief and a real one. Wren has given her three constraints and told her to come back.
- vicar>hedda -2 ab Tag 9 „distrusts“: Miss Njord has been to the office nine times. On the matter of the birds, she was not wrong.
- odalys>hedda +2 ab Tag 2 „friends“: Tiny, furious, and somebody's baby like the rest. She gets her own pot.
- abel>hedda -2 ab Tag 6 „distrusts“: The wee green one with the loudhailer. He raised his cap to her and she called him a murderer; he has not known what to say since.
- freya>hedda +1 ab Tag 1 „roommates“: Bungalow 2. Hedda has read her the ingredients of every bottle. Freya drinks them anyway and lets her win the argument.
- hedda>freya +1 ab Tag 1 „roommates“: Freya drinks too much, eats fish and is impossible to stay angry with. Hedda has stopped trying before noon.
- hedda>trixie +1 ab Tag 1 „roommates“: Bungalow 2. The one person Hedda has never shouted at: the bee hotel under the eaves settled it on the first day.
- hedda>rafa -1 ab Tag 6 „rivals“: She called his jollof a crime. He cooked her a pot with nothing in it that ever breathed. She said it was acceptable, and has been back for…
- hedda>odalys -1 ab Tag 2 „rivals“: Denounced her kitchen on the second day. Mama has kept a separate pot for her ever since and has never argued back, which is infuriating.
- hedda>teobalt +1 ab Tag 10 „teammates“: The only person who can turn her petitions into something the council has to read.
- hedda>octavia -3 ab Tag 14 „enemies“: The council president has ruled four of her petitions out of order on formatting.
- hedda>abel -2 ab Tag 6 „distrusts“: He lands fish. She has picketed the ferry dock twice.
- hedda>baylee +2 ab Tag 12 „friends“: She came to shout at a dairy farmer and found a man who names the seagulls. She has not got over it.
- hedda>vicar -2 ab Tag 9 „distrusts“: Every authority is guilty until it signs something.
- hedda>saoirse +2 ab Tag 30 „friends“: Saoirse lent her a boat to go and look for the gulls, and did not laugh.
- hedda>wren +2 ab Tag 15 „protégé“: The third-year who took 'a game where nothing has to die' seriously as a design problem.
- hedda>sebastian -3 ab Tag 9 „enemies“: He has never said no to her and she has never had a permit. She would prefer an honest enemy.
- hedda>pilar -3 ab Tag 3 „enemies“: The council's smile on legs. Hedda has been moved on from three pitches and counted every one.
- hedda>hattie +2 ab Tag 0 „friends“: She counts the crows at Tuttle's farm every month, and Hattie tells her each one's name.
- hedda>maud +2 ab Tag 0 „admirer“: The island's bird warden, who whispers and has counted birds for thirty-four years. Hedda would never say she is her hero. She is.
- trixie>hedda +1 ab Tag 1 „roommates“: Hedda is cross about nearly everything and cries about the gulls. Trixie thinks she is lovely.
- rafa>hedda +2 ab Tag 6 „friends“: Loudest critic he has ever had. He reads her leaflets to the end and keeps trying to earn a better word than 'acceptable'.
- sebastian>hedda -3 ab Tag 9 „enemies“: Three unlicensed stalls and a megaphone in open session. Not this term.
- pilar>hedda -3 ab Tag 3 „enemies“: An unlicensed stall with a megaphone, next to the fountain, at HER club fair.
- keoni>hedda +2 ab Tag 5 „friends“: A megaphone at seven in the morning. He built her a cardboard cone that points it at the sea.
- maud>hedda +2 ab Tag 0 „admirer“: Hedda's tally book is the first count Maud has ever called better than her own. They have never met; they leave notes for each other in the…
- hattie>hedda +2 ab Tag 0 „friends“: The Academy girl who counts birds comes to the farm to count her crows; Hattie lets her and pretends it is a nuisance.

Änderungen in Szenen:
- Haltung hedda→nathan -1 (Signed her petition twice) — `meet_hedda` (Tag 1) [wenn follow_nathan]
- Haltung hedda→freya +1 (Held her when home came up) — `tod_night` (Tag 3) [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dar…]
- Haltung hedda→ashton +1 (Told her a plain true thing about her play) — `tod_night` (Tag 3) [Option „Towards Ashton.“ › wenn !tod_asked_ashton && !tod_d…]
- Haltung hedda→maisie +1 (Mended her squealing megaphone) — `tod_night` (Tag 3)
- Haltung hedda→nathan -1 (He celebrated at full volume in a dome while others were st…) — `pl_r1_opponents` (Tag 1)
- Haltung vicar→hedda -1 (Asked about Umbra House in front of the hall) — `or_hall` (Tag 2)
- Haltung hedda→rowan +1 (Kept Freya in water) — `bf_song` (Tag 5) [Option „Sit beside Freya's log and hand her a glass of wate…]
- Haltung hedda→rowan +1 (Helped get Freya home) — `bf_embers` (Tag 5) [Option „Help Hedda and Trixie get Freya home.“ › wenn !(s.f…]
- Haltung hedda→rowan -1 (Swam out past the rocks after drinking) — `ff_swim` (Tag 12)
- Haltung hedda→rowan -3 (Tried to go in with Freya when she was blind drunk) — `ff_late` (Tag 12)
- Haltung hedda→rafa +1 (Brought her a tray and asked what she eats first) — Freetime hedda
- Haltung hedda→nathan -1 (Nearly stepped on a crab at Beach Day) — Freetime hedda
- Haltung hedda→ashton +1 (Argued with her till one in the morning, properly) — Freetime hedda
- Haltung livvie→hedda +1 (Asked her nicely to join, for nothing) — Freetime livvie
- Haltung bex→hedda +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung rafa→hedda +2 (Cooked her own recipe exactly as written) — System 95-recipes.js

### Flags rund um Hedda Njord (gesetzt → gelesen)

- `b2_knew_hedda` ← `row_b2` (Tag 1) → `row_b2` (Tag 1)
- `chal_hedda_no` ← `meet_hedda` (Tag 1) → nirgends gelesen
- `ff_pit_seen_hedda` ← `ff_pit` (Tag 12) → `ff_pit` (Tag 12)
- `ff_t_hedda` ← `ff_talks` (Tag 12) → `ff_talks` (Tag 12), Logik in 55-first-friday.js
- `hedda_bet_lost` ← `meet_hedda` (Tag 1) → nirgends gelesen
- `hedda_leaflet_read` ← `row_b2` (Tag 1) → `row_b2` (Tag 1)
- `hedda_sausage_joke` ← `row_b2` (Tag 1) → `meet_hedda` (Tag 1)
- `hedda_signed` ← `row_b2` (Tag 1), `meet_hedda` (Tag 1) → `row_b2` (Tag 1), `ferry_arrival` (Tag 1), `meet_hedda` (Tag 1), `tod_night` (Tag 3), +4
- `hedda_signed_bet` ← `meet_hedda` (Tag 1) → `row_b2` (Tag 1), Logik in 37-bridge.js
- `pl_hedda_signed` ← `pl_r1_opponents` (Tag 1) → nirgends gelesen
- `pl_hedda_signed2` ← `pl_r2_opponents` (Tag 1) → `pl_r2_opponents` (Tag 1)
- `rc_ask_hedda` ← System 95-recipes.js → nirgends gelesen
- `rel_freya_hedda` ← `supper_call` (Tag 1), `tod_night` (Tag 3) → nirgends gelesen
- `rel_hedda_trixie` ← `supper_call` (Tag 1) → nirgends gelesen
- `t8_bram_hedda` ← System 94-town-a.js → nirgends gelesen
- `t8_hob_hedda` ← System 94-town-c.js → nirgends gelesen
- `tod_asked_hedda` ← `tod_night` (Tag 3) → `tod_night` (Tag 3), Freetime hedda
- `tod_dared_hedda` ← `tod_night` (Tag 3) → `tod_night` (Tag 3), Freetime hedda
- `tod_pried_hedda` ← `tod_night` (Tag 3) → Freetime hedda
- `ws_hedda_spoonbill` ← System 96-outer.js → System 96-outer.js

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
