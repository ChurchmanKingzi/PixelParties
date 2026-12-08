---
id: ashton
kind: profile
---

# Ashton Beaumont-Lyle — Profil

> Grundlage: Bibel `cast.CAST.ashton` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 19 J. · m · CP · spectral S4 · Deck „Spell Industrialization (Pollution)“ · nicht romanceable

### Auftritte in erzählten Szenen (28)

- Tag 1 08:00 · `meet_ashton` (character/optional, 133 Zeilen)
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 4 Zeilen)
- Tag 1 13:56 · `pl_r1_opponents` (spine/mandatory, 9 Zeilen)
- Tag 1 15:24 · `pl_r3_watch` (spine/optional, 3 Zeilen)
- Tag 1 15:24 · `pl_r3_opponents` (spine/mandatory, 5 Zeilen)
- Tag 2 15:50 · `rl_start` (spine/mandatory, 7 Zeilen)
- Tag 2 · `rl_auction` (spine/mandatory, 4 Zeilen)
- Tag 2 · `rl_finale` (spine/mandatory, 7 Zeilen)
- Tag 2 · `rl_ta` (spine/optional, 3 Zeilen)
- Tag 2 · `rl_draft` (spine/optional, 4 Zeilen)
- Tag 2 · `rl_swap` (spine/optional, 4 Zeilen)
- Tag 2 · `rl_arcade` (spine/optional, 3 Zeilen)
- Tag 2 · `rl_kids` (spine/optional, 4 Zeilen)
- Tag 2 · `rl_race` (spine/optional, 3 Zeilen)
- Tag 2 · `rl_hold` (spine/optional, 3 Zeilen)
- Tag 2 · `rl_customs` (spine/optional, 3 Zeilen)
- Tag 2 · `rl_trade` (spine/optional, 6 Zeilen)
- Tag 2 · `rl_nell` (spine/optional, 14 Zeilen)
- Tag 2 · `rl_teammates` (spine/optional, 6 Zeilen)
- Tag 3 21:45 · `tod_night` (side/optional, 35 Zeilen)
- Kurzauftritte (1–2 Zeilen): `meet_jessica`, `pl_r1_watch`, `pl_r2_opponents`, `pl_r2_watch`, `or_tour_rare_tower_talks`, `rl_tips`, `bf_crowd`, `bf_round`

### Kennenlernen (`met_ashton`)

- **Sicher** kennengelernt in: `ferry_arrival` (Tag 1), `pl_r1_opponents` (Tag 1), `pl_r3_opponents` (Tag 1). Ab dann stellt sich Ashton Beaumont-Lyle **nie wieder vor**.
- Möglich auch in: `meet_ashton` (Tag 1), `tod_night` (Tag 3), Freetime ashton, `rl_start` (Tag 2)

### Was Rowan über Ashton Beaumont-Lyle erfahren kann (55 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `ashton_habit` [habit] 'old thing' or 'darling' for people he has known five minutes — **sicher**: `ferry_arrival` (Tag 1); *möglich*: `meet_ashton` (Tag 1) [Option „"That's — actually quite nice."“]; `meet_ashton` (Tag 1) [Option „"A rose, and you trim the thorns yourself. A flower with a very sharp e…]; `meet_ashton` (Tag 1)
- `ashton_x_anime` [hobby] He watches whatever anime his little sister Clemmie orders him to in her letters, and has extremely detailed opinions on all of it. — **offen**
- `ashton_x_asked_sunny` [relation] On day 2 he asked Sunny, the Rare Hall lifeguard who laughed at his rose, to dinner. — *möglich*: Freetime ashton; `rl_teammates` (Tag 2) [wenn !T_(k)(s)]
- `ashton_x_clubs` [hobby] He joined the Little Theater, 'purely for the lighting'; someone there says he is 'structurally a villain'. — *möglich*: Freetime ashton
- `ashton_x_courting_jessica` [relation] He is courting Jessica Montclair with a rose and a four-paragraph speech, so far without success. — **sicher**: `ferry_arrival` (Tag 1)
- `ashton_x_cuffs_nervous` [tic] He straightens his cuffs when he is nervous. — *möglich*: `meet_jessica` (Tag 1) [wenn jessica_ex_known]
- `ashton_x_dorm` [history] He lives in the Spectral Tower. — *möglich*: `ferry_docks` (Tag 1); `meet_ashton` (Tag 1) [Option „"All right. I'm asking nicely. Game four of the Qualifier."“ › wenn !ch…]
- `ashton_x_eleven_words` [plan] He has written Jessica a sentence of eleven words with no rose in it, and has not yet said it. — *möglich*: `meet_ashton` (Tag 1) [Option „"Did you ever finish that sentence? The one with no rose in it."“ › wen…]
- `ashton_x_eyes_jessica` [relation] He still watches Jessica Montclair when he thinks nobody notices. — **sicher**: `pl_r1_opponents` (Tag 1); *möglich*: `tod_night` (Tag 3) [Option „Towards Leona.“ › wenn !tod_asked_leona && !tod_dared_leona › Option „"…]; `tod_night` (Tag 3) [Option „Towards Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › Option…]; `meet_ashton` (Tag 1) [Option „"Shall we make it interesting?"“]; `meet_ashton` (Tag 1) [Sieg]; +2
- `ashton_x_goes_pink` [tic] He goes pink when somebody picks him, and blames the fire. — *möglich*: `tod_night` (Tag 3) [Option „"Truth."“ › Option „"Ashton. Somebody ought to."“ › wenn TOD_AFF(s, id)…]
- `ashton_x_jessica_well_played` [relation] Jessica told him 'well played'; he has been living on the two words since breakfast. — *möglich*: Freetime ashton [Option „"Did Jessica notice?"“]
- `ashton_x_lines_at_jessica` [relation] He is still courting Jessica, with roses and rehearsed lines delivered at her from the ferry rail. — *möglich*: `meet_jessica` (Tag 1); `meet_ashton` (Tag 1); `meet_cas` (Tag 1); `meet_ashton` (Tag 1) [Option „"Play it as if she weren't there."“]
- `ashton_x_says_he_ended` [relation] He claims that he was the one who ended it with Jessica. — *möglich*: `meet_ashton` (Tag 1) [Option „"She told me about the season in the city. And the letter."“ › wenn jes…]; `meet_ashton` (Tag 1) [Option „"Why her? She's barely looked at you."“ › wenn !chat_ashton_3]
- `ashton_x_sunny_ended` [relation] Sunny ended it with him on the town Saturday at a quarter past nine, mid-swim, with a laugh; he says they parted as equals. — *möglich*: Freetime ashton; Freetime bex
- `ashton_x_theater` [hobby] He rehearses death scenes at the Little Theater for parts nobody has cast him in. — *möglich*: Freetime ashton
- `ashton_1` [trait] He buys roses at the town boutique on account and has given one to every woman in the year. — **sicher**: `pl_r1_opponents` (Tag 1), `bf_crowd` (Tag 5); *möglich*: `stern_first` (Tag 1); `meet_ashton` (Tag 1) [Option „"Is that the only rose, or is there a supply somewhere?"“ › wenn !chat_…]; `meet_anni` (Tag 1) [Option „"Why write it all down? Who is going to read it?"“ › wenn !chat_anni_1 …]; `tod_night` (Tag 3); +3
- `ashton_2` [trait] He removes the thorns himself with a small silver knife and is weirdly good at it. — *möglich*: `meet_ashton` (Tag 1); Freetime ashton
- `ashton_3` [trait] He has a long list of ex-girlfriends, some of them on this island, and stays on speaking terms with nearly all. — **offen**
- `ashton_4` [trait] He has watched replays of almost everyone in the year and remembers their openers. — *möglich*: `meet_ashton` (Tag 1) [Option „"All right. I'm asking nicely. Game four of the Qualifier."“ › wenn !ch…]; `tod_night` (Tag 3) [Option „Towards Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › Option…]; Freetime ashton
- `ashton_5` [trait] He is terrible with money he did not have to earn and tips absurdly. — *möglich*: `meet_ashton` (Tag 1); `meet_ashton` (Tag 1) [Option „"Is that the only rose, or is there a supply somewhere?"“ › wenn !chat_…]; `meet_ashton` (Tag 1) [Option „"Shall we make it interesting?"“]; Freetime ashton [Option „"You just tipped her more than the roses cost."“]
- `ashton_6` [trait] He writes to his little sister Clemmie every single day, by hand. — *möglich*: `meet_ashton` (Tag 1) [Option „"The joke about gulls. From the speech. Let's hear it."“ › wenn !chat_a…]; Freetime ashton
- `ashton_7` [trait] He has never once been the one who was left without pretending he arranged it. — *möglich*: `meet_ashton` (Tag 1) [Option „"And if the lady doesn't want the rose at all?"“]; Freetime ashton
- `ashton_8` [trait] He does not know whether anyone has ever liked him without the money, and is fairly sure he would not like the answer. — *möglich*: `meet_ashton` (Tag 1) [Option „"Shall we make it interesting?"“]
- `ashton_x_family_name` [trait] He expects everyone to know his family name. — *möglich*: `meet_ashton` (Tag 1); `meet_ashton` (Tag 1) [wenn !met_ashton]
- `ashton_x_hides_card_sense` [trait] He is far sharper about cards than he lets on, and hides it behind the roses. — *möglich*: `meet_ashton` (Tag 1) [Option „"All right. I'm asking nicely. Game four of the Qualifier."“ › wenn !ch…]
- `ashton_x_secretly_trying` [trait] He is climbing by actually trying, and would rather nobody knew: he has a reputation for not trying. — *möglich*: Freetime ashton [Option „"Eleven places is real, Ashton."“]; Freetime magnus
- `ashton_x_tips_quietly` [trait] He tips the kitchen staff properly when nobody is looking, according to Tobias. — *möglich*: `tod_night` (Tag 3) [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]
- `ashton_x_fled_freya` [event] When Freya answered his rose with a plain offer of an evening, he fled: 'withdrew in good order'. — *möglich*: `tod_night` (Tag 3) [Option „Towards Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › Option…]
- `ashton_x_kiss_seven` [event] Jessica gave his kissing seven out of ten: 'very well rehearsed'. — *möglich*: `tod_night` (Tag 3) [Option „Towards Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › Opt…]
- `ashton_x_lost_to_gideon` [event] He lost to Gideon Pryce at the ferry lounge table. — *möglich*: `meet_ashton` (Tag 1) [Option „"You said you lost at the lounge table. What happened down there?"“ › w…]
- `ashton_x_nervous_jessica` [event] He was nervous before his placement duel because Jessica would be watching. — *möglich*: `meet_ashton` (Tag 1)
- `ashton_x_placement` [event] He went 1–2 in the placements. — **sicher**: `pl_r3_opponents` (Tag 1); *möglich*: `pl_board` (Tag 1) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1); Freetime ashton
- `ashton_x_placement_r1` [event] He lost to Jessica in his first placement game. — **sicher**: `pl_r1_opponents` (Tag 1), `pl_r2_opponents` (Tag 1)
- `ashton_x_placement_r2` [event] He lost to Magnus in his second placement game. — **sicher**: `pl_r2_opponents` (Tag 1)
- `ashton_x_shell_truth` [event] At the Bonfire Mixer he held the shell and said he has never once been the one who was left. Everybody laughed. — **sicher**: `bf_round` (Tag 5); *möglich*: Freetime ashton
- `ashton_x_waltz_jessica` [event] At the Bonfire Mixer he and Jessica waltzed to Ed's three guitar chords on wet sand, the only two people on the beach who knew the steps. Her 'one song' became three. — **sicher**: `bf_dance` (Tag 5)
- `ashton_x_week1_rise` [event] On the first printed sheet he climbed eleven places by looking at the cards instead of his opponents. — *möglich*: Freetime ashton
- `ashton_want` [want, tief] To be chosen by someone who could easily have said no. — *möglich*: `meet_ashton` (Tag 1) [Option „"Why her? She's barely looked at you."“ › wenn !chat_ashton_3]
- `ashton_fear` [fear, tief] That without the family name and the roses there is simply nothing there. — **offen**
- `ashton_like_1` [like] Being teased with wit rather than contempt — **offen**
- `ashton_like_2` [like] Anyone who has also watched the replays — *möglich*: Freetime ashton [Option „"I've watched some of yours, too."“]
- `ashton_like_3` [like] Good tailoring, good coffee, bad puns — *möglich*: `meet_ashton` (Tag 1) [Option „"The joke about gulls. From the speech. Let's hear it."“ › wenn !chat_a…]
- `ashton_like_4` [like] Being asked about Clemmie — **offen**
- `ashton_like_5` [like] A rival for a woman's attention who plays fair — **offen**
- `ashton_like_6` [like] Being beaten by a clever line — **offen**
- `ashton_like_7` [like] Small kindnesses to Georgie — **offen**
- `ashton_x_kippers` [like] He eats kippers for breakfast, on purpose. — *möglich*: Freetime hedda
- `ashton_dislike_1` [dislike] Being ignored — *möglich*: Freetime ashton [Option „"Take your shoes off. Just once."“ › Option „Watch the volleyball while…]
- `ashton_dislike_2` [dislike] Open contempt for money from people who then accept the drink — **offen**
- `ashton_dislike_3` [dislike] Cruelty to service staff — **offen**
- `ashton_dislike_4` [dislike] Crude talk about women he has dated — **offen**
- `ashton_dislike_5` [dislike] Dirt, mud, hiking — *möglich*: Freetime ashton [Option „"What's the play?"“ › Option „"Skip the theater. Come out on the cliff …]; Freetime ashton
- `ashton_dislike_6` [dislike] Being called slimy to his face (he knows) — **offen**
- `ashton_secret` [secret, tief] Ashton is the second son of a family that made its fortune in industrial solvents (he finds it very funny that he plays Pollution; his father does not). He was raised by nannies and a boarding school, learned early that charm is a currency and that if you are the one handing out roses nobody notices you were never given one. He is not stupid and not cruel; he is lazy with people because it has always worked. The flirting is real appetite plus a script. The slime is the script. Underneath there is a boy who writes to his eleven-year-old sister daily because she is the only person he is sure loves him, and who memorizes other players' replays because he secretly loves the game more than the audience. His exes on the island: Jessica Montclair (one season in the city, the spring before the Academy; she ended it by letter, on good paper, and he still has it), Selene Vasquez (last summer during the donors' open week, three hot weeks; she ended it laughing), Bex Calloway (two weeks on the summer circuit where she was casting; she ended it on air), Sunny Aldane (five days in the first week of term; she ended it cheerfully on Day 6, mid-swim, and they are entirely friendly), and Isolde Varga (a month at a junior invitational when both were eighteen; she beat him in a duel for 'who apologizes' and left). In every case he tells it as his decision; in truth he keeps a private list of every girl who left him and has never written an apology to one of them. He is not a romance rival in a serious sense — he pursues everyone and is quietly relieved when refused, because being wanted and being known are different and he has only practiced one.
Once the collapses begin his real character shows: he is a physical coward and an unexpectedly loyal friend. He will not go near the crater, he will pay for anything, and when Georgie is frightened he sits outside her door in the Spectral corridor all night with a thermos, telling no one. If Gideon is exposed as an informant it breaks something in him — Gideon was the nearest thing he had to a male friend. Arc: from peacock to someone who gives one rose, once, and means it (not to a route heroine; to a girl in the infirmary he barely knew, one of the Assimilated, every Monday). — **offen**
- `ashton_deck` [deck] Plays Spell Industrialization (Pollution). — **offen**

### Was Ashton Beaumont-Lyle über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — **sicher** `ship_figures_it_out` (Tag 1); `meet_ashton` (Tag 1); `ferry_docks` (Tag 1); **sicher** `ferry_arrival` (Tag 1); +1
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — **sicher** `ship_figures_it_out` (Tag 1); `meet_ashton` (Tag 1)
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `meet_ashton` (Tag 1) [Option „"Have you heard how it ended at the lounge table?"“ › wenn ta…]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `meet_ashton` (Tag 1) [Option „"Have you heard how it ended at the lounge table?"“ › wenn ta…]; `ferry_docks` (Tag 1)
- `rowan_x_built_table` He built a makeshift second table in the ferry lounge so that Gideon would finally play Inya. — `meet_ashton` (Tag 1) [Option „"Have you heard how it ended at the lounge table?"“ › wenn ta…]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — `ferry_docks` (Tag 1)
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_ashton` (Tag 1) [Option „"All right. I'm asking nicely. Game four of the Qualifier."“ …]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `meet_ashton` (Tag 1) [Option „"All right. I'm asking nicely. Game four of the Qualifier."“ …]
- `rowan_x_freddie_jump` He held Freddie's jacket and told her to go when she dived off the ferry. — **sicher** `ferry_arrival` (Tag 1)
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_ashton` (Tag 1) [wenn placement_done]; **sicher** `pl_r3_opponents` (Tag 1)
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
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `tod_night` (Tag 3) [Option „"Dare."“ › Option „Try it.“]; `tod_night` (Tag 3) [Option „"Dare."“ › Option „"No. Not with everyone watching."“]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — **sicher** `bf_round` (Tag 5)
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — Freetime ashton

### Affection zu Rowan

- Start: **6** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("ashton", n)` prüft den Zuwachs ab Start (n = Zielwert − 6).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +2 → mindestens 8.
- Quellen (59):
  - +1 `meet_ashton` (Tag 1) „Teased him, with wit“ [Option „"How many lines is that since the harbor?"“]
  - +1 `meet_ashton` (Tag 1) „Praised the line“ [Option „"It's a good line. It might be a better one indoors, with fewer gulls."“]
  - +1 `meet_ashton` (Tag 1) „Saw the courtesy“ [Option „"That's — actually quite nice."“]
  - +1 `meet_ashton` (Tag 1) „Asked the real question“ [Option „"And if the lady doesn't want the rose at all?"“]
  - +1 `meet_ashton` (Tag 1) „Told him straight“ [Option „"No. She hasn't looked round once."“]
  - +1 `meet_ashton` (Tag 1) „Made him laugh“ [Option „"Well, she hasn't thrown one overboard."“]
  - +1 `meet_ashton` (Tag 1) „Shared the story“ [Option „"You said you lost at the lounge table. What happened down there?"“ › w…]
  - +1 `meet_ashton` (Tag 1) „Brought news“ [Option „"Have you heard how it ended at the lounge table?"“ › wenn table_resolv…]
  - +2 `meet_ashton` (Tag 1) „Good sport“ [Option „"Would you fancy a casual game, Ashton? No stake, just something to do …]
  - +2 `meet_ashton` (Tag 1) „Won gracefully“ [Option „"Would you fancy a casual game, Ashton? No stake, just something to do …]
  - +1 `meet_ashton` (Tag 1) „Guessed wrong“ [Option „"A rose, and you trim the thorns yourself. A flower with a very sharp e…]
  - +1 `meet_ashton` (Tag 1) „Talked it through“
  - +1 `meet_ashton` (Tag 1) „Owned the mistake“ [Option „"All right. I'm asking nicely. Game four of the Qualifier."“ › wenn !ch…]
  - +2 `meet_ashton` (Tag 1) „Trusted him with it“ [Option „"All right. I'm asking nicely. Game four of the Qualifier."“ › wenn !ch…]
  - +1 `meet_ashton` (Tag 1) „Noticed the real interest“ [Option „"All right. I'm asking nicely. Game four of the Qualifier."“ › wenn !ch…]
  - +1 `meet_ashton` (Tag 1) „Called his bluff“ [Option „"All right. I'm asking nicely. Game four of the Qualifier."“ › wenn !ch…]
  - +2 `meet_ashton` (Tag 1) „Took him seriously“ [Option „"Why her? She's barely looked at you."“ › wenn !chat_ashton_3 › Option …]
  - +2 `meet_ashton` (Tag 1) „Gave him honest advice“ [Option „"Why her? She's barely looked at you."“ › wenn !chat_ashton_3 › Option …]
  - +1 `meet_ashton` (Tag 1) „Asked who it was for“ [Option „"The joke about gulls. From the speech. Let's hear it."“ › wenn !chat_a…]
  - +2 `meet_ashton` (Tag 1) „Heard the gull joke“ [Option „"The joke about gulls. From the speech. Let's hear it."“ › wenn !chat_a…]
  - +1 `meet_ashton` (Tag 1) „Said it plainly“ [Option „"You're nervous."“]
  - -1 `meet_ashton` (Tag 1) „Said she wasn't watching“ [Option „"Don't worry. I'm sure she isn't even watching."“]
  - +2 `meet_ashton` (Tag 1) „Remembered the sentence“ [Option „"Did you ever finish that sentence? The one with no rose in it."“ › wen…]
  - +1 `meet_ashton` (Tag 1) „Rescued him“ [Sieg]
  - +1 `meet_ashton` (Tag 1) „Rescued him“ [Niederlage]
  - +1 `pl_r1_opponents` (Tag 1) „Gave him back his own advice“ [Option „"Look at the cards, not the faces."“]
  - **+2** `rl_finale` (Tag 2) „Herrings together“
  - +2 `tod_night` (Tag 3) „Picked me, apparently“ [Option „"Truth."“ › Option „"Ashton. Somebody ought to."“ › wenn TOD_AFF(s, id)…]
  - +1 `tod_night` (Tag 3) „Got me a real one“ [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]
  - +1 `tod_night` (Tag 3) „Laughed with me“ [Option „Towards Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › Option…]
  - -1 `tod_night` (Tag 3) „Asked in front of her“ [Option „Towards Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › Option…]
  - +2 `tod_night` (Tag 3) „Made me speak plainly“ [Option „Towards Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › Option…]
  - -3 `tod_night` (Tag 3) „Told her about my words“ [Option „Towards Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › Option…]
  - +1 `bf_crowd` (Tag 5) „Asked for a rose, and wore it“ [Option „Hold out a hand when Ashton comes past with the bucket.“]
  - +1 `bf_round` (Tag 5) „Didn't laugh at the shell“ [Option „Don't laugh.“]
  - +1 Freetime ashton „Asked, and kept it between us“ [Option „"Did you say your eleven words?"“ › wenn !!(s.notes && s.notes[id] && s…]
  - +1 Freetime ashton „Asked for my gossip“ [Option „"Who's the one to watch, then?"“]
  - -1 Freetime ashton „Called me a poor little rich boy“ [Option „"Seven courses and no story? Poor little rich boy."“]
  - -2 Freetime ashton „Called me slimy to my face“ [Option „"Asking the lifeguard out on day two? Bit slimy, Ashton."“]
  - -1 Freetime ashton „Told him to lead with the family name“ [Option „"Forty lengths is a long time to think."“ › Option „"Just tell her who …]
  - +1 Freetime ashton „Teased me properly“ [Option „"Do you ever not have a rose?"“]
  - +2 Freetime ashton „Applauded my death scene“ [Option „Sit down in the front row and applaud the death.“]
  - -1 Freetime ashton „Sent me off to sit in the stands“ [Option „"Shouldn't you be over at the Arena? Everybody's watching the Battle Te…]
  - +2 Freetime ashton „Had watched my replays“ [Option „"I've watched some of yours, too."“]
  - -1 Freetime ashton „Tried to take him hiking“ [Option „"What's the play?"“ › Option „"Skip the theater. Come out on the cliff …]
  - -1 Freetime ashton „Said the villain part suits me“ [Option „"They've got you right, though. Typecasting."“]
  - -1 Freetime ashton „Walked off mid-line“ [Option „Turn back to the fire while he is still talking.“]
  - +1 Freetime ashton „Dared me to be honest“ [Option „"Say something true this time."“]
  - +1 Freetime ashton „Teased me with wit“ [Option „"You just tipped her more than the roses cost."“]
  - +1 Freetime ashton „Asked about my evening“ [Option „"Going to the Night Market tonight?"“]
  - +1 Freetime ashton „Asked properly“ [Option „"Are you actually all right?"“]
  - -1 Freetime ashton „Sneered at the tip“ [Option „"Must be nice, tipping like that."“]
  - +1 Freetime ashton „Got me barefoot“ [Option „"Take your shoes off. Just once."“]
  - -1 Freetime ashton „Watched the volleyball while he talked“ [Option „"Take your shoes off. Just once."“ › Option „Watch the volleyball while…]
  - +1 Freetime ashton „Sat with me“ [Option „"Mind if I take the other chair?"“]
  - -1 Freetime ashton „Called him a performance“ [Option „"Mind if I take the other chair?"“ › Option „"Don't you ever get tired …]
  - -1 Freetime ashton „Thought his money could do the asking“ [Option „"Mind if I take the other chair?"“ › Option „"So. The lifeguard."“ › Op…]
  - -2 Freetime ashton „Gave my family the credit“ [Option „"Eleven places. What did that cost your family?"“]
  - +1 Freetime ashton „Said it was real“ [Option „"Eleven places is real, Ashton."“]

### Grundhaltungen (Wissenskatalog `relBase`)

- ashton>sunny -1 ab Tag 2 „exes“: Five days in the first week of term. She ended it on Day 6, mid-swim, with a laugh. He says they 'parted as equals'.
- ashton>jessica -1 ab Tag 0 „exes“: One season in the city last spring. He says he ended it. He keeps her letter.
- ashton>selene -1 ab Tag 0 „exes“: Three weeks last summer during the donors' open week. He tells it as his triumph.
- ashton>bex -1 ab Tag 0 „exes“: Two weeks on the summer circuit; she ended it live on air.
- ashton>isolde -1 ab Tag 0 „exes“: A month at a junior invitational. She beat him in a duel over who should apologize. He goes pale when North Crown is mentioned.
- ashton>gideon +2 ab Tag 3 „friends“: The nearest thing he has to a male friend in the Tower; assumes they are the same kind of rich.
- ashton>georgie +2 ab Tag 4 „friends“: Taught her to tie the uniform cravat and scares off anyone who teases her.
- ashton>marit -1 ab Tag 7 „rivals“: Two peacocks, one stage: a theatrical feud they both thoroughly enjoy.
- ashton>sammy +2 ab Tag 9 „mentor“: Has taken the gloomy little chap on as a project and is surprised to find he minds how it turns out.
- ashton>magnus +2 ab Tag 2 „friends“: Brings statistics to a soirée. Ashton introduces him as 'our accountant' and is fond of him.
- ashton>freya +2 ab Tag 4 „friends“: The only woman who has ever out-flirted him into retreat. He adores her and is slightly afraid.
- ashton>tobias -2 ab Tag 3 „distrusts“: The fellow from the bungalows looks at one's cravat pin as though reading its hallmark. Ashton now counts them.
- ashton>anni +2 ab Tag 3 „friends“: The dear prefect of the second floor. He has left a rose on her rule booklet twice and been written up for both.
- ashton>sebastian +2 ab Tag 4 „friends“: A capital fellow who makes permits appear. Ashton has not wondered why they appear faster for him.
- jessica>ashton -1 ab Tag 0 „exes“: The audition she walked out of, by letter. She is fond of him the way one is of a mistake that taught something.
- georgie>ashton +2 ab Tag 4 „friends“: He is silly, and he is polite to Ember.
- marit>ashton -1 ab Tag 7 „rivals“: Her declared nemesis. She has written him a death scene.
- sunny>ashton -1 ab Tag 2 „exes“: Fun for five days, then all foreground. No hard feelings; she would still hear an apology out, with her arms crossed.
- gideon>ashton +2 ab Tag 3 „friends“: Kind to him without wanting anything, which Gideon cannot work out. Useful cover, and more than that.
- bex>ashton -1 ab Tag 0 „exes“: Fun, a great segment, and no hard feelings — like a ridiculous dog.
- selene>ashton -1 ab Tag 0 „exes“: A summer fling she ended laughing; she still finds him funny.
- isolde>ashton -1 ab Tag 0 „exes“: He lied about something small. She dueled him for the apology and left.
- sammy>ashton +2 ab Tag 9 „protégé“: Takes instruction from him in how to enter a room. Ashton is the first popular person who has ever bothered.
- magnus>ashton +2 ab Tag 2 „friends“: Beaumont-Lyle's parties are where the rankings get talked about. He is there every time, with the tablet.
- freya>ashton +2 ab Tag 4 „friends“: He offered a rose; she offered him an evening, in plain words; he went scarlet and fled. They get on famously now.
- tobias>ashton -2 ab Tag 3 „distrusts“: Cufflinks worth a term's stipend, and he leaves them on the terrace wall.
- anni>ashton -2 ab Tag 3 „distrusts“: A cad from chapter three, word for word. Six entries, mostly roses in the lift.
- sebastian>ashton +2 ab Tag 4 „friends“: Terrace evenings: Beaumont-Lyle's parties have never once needed a second signature.

Änderungen in Szenen:
- Haltung jessica→ashton -1 (Kept declaiming at her from the rail) — `meet_jessica` (Tag 1)
- Haltung marit→ashton -1 (Dared her into a minute of silence) — `tod_night` (Tag 3)
- Haltung ashton→tobias +1 (Said something true and kind about him) — `tod_night` (Tag 3) [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_d…]
- Haltung ashton→jessica +1 (Let him keep his version in front of everyone) — `tod_night` (Tag 3) [Option „Towards Ashton.“ › wenn !tod_asked_ashton && !tod_d…]
- Haltung hedda→ashton +1 (Told her a plain true thing about her play) — `tod_night` (Tag 3) [Option „Towards Ashton.“ › wenn !tod_asked_ashton && !tod_d…]
- Haltung ashton→marit +1 (Praised his deck and meant it) — `tod_night` (Tag 3) [Option „Towards Marit.“ › wenn !tod_asked_marit && !tod_dar…]
- Haltung marit→ashton +1 (Found she admired his deck) — `tod_night` (Tag 3) [Option „Towards Marit.“ › wenn !tod_asked_marit && !tod_dar…]
- Haltung hedda→ashton +1 (Argued with her till one in the morning, properly) — Freetime hedda
- Haltung ashton→jessica +1 (She told him 'well played') — Freetime ashton [Option „"Did Jessica notice?"“]

### Flags rund um Ashton Beaumont-Lyle (gesetzt → gelesen)

- `ashton_advised` ← `meet_ashton` (Tag 1) → `meet_ashton` (Tag 1), `meet_cas` (Tag 1), `tod_night` (Tag 3), Logik in 42-truth-or-dare.js
- `ashton_gave_coins` ← `meet_ashton` (Tag 1) → nirgends gelesen
- `ashton_heard_news` ← `meet_ashton` (Tag 1) → `meet_ashton` (Tag 1)
- `ashton_lost_table` ← `meet_ashton` (Tag 1) → `meet_ashton` (Tag 1)
- `ashton_owed_word` ← `meet_ashton` (Tag 1) → nirgends gelesen
- `ashton_said_gulls` ← `meet_ashton` (Tag 1) → `meet_ashton` (Tag 1)
- `ashton_said_replays` ← `meet_ashton` (Tag 1) → `meet_ashton` (Tag 1)
- `ashton_says_ended` ← `meet_ashton` (Tag 1) → `meet_jessica` (Tag 1), `meet_ashton` (Tag 1), `meet_cas` (Tag 1), `tod_night` (Tag 3)
- `ashton_sent_hello` ← `meet_ashton` (Tag 1) → `meet_jessica` (Tag 1), `meet_ashton` (Tag 1)
- `ashton_tip_refused` ← `meet_ashton` (Tag 1) → nirgends gelesen
- `ashton_told_table` ← `meet_ashton` (Tag 1) → `meet_ashton` (Tag 1)
- `beat_ashton` ← `meet_ashton` (Tag 1) → `table_vouch` (Tag 1), `meet_ashton` (Tag 1)
- `chal_ashton_no` ← `meet_ashton` (Tag 1) → nirgends gelesen
- `deck_remark_ashton` ← `meet_ashton` (Tag 1) → nirgends gelesen
- `deck_skipped_ashton` ← `meet_ashton` (Tag 1) → nirgends gelesen
- `flag_ashton_game` ← `meet_ashton` (Tag 1) → `meet_ashton` (Tag 1)
- `pl2_ashton` ← `pl_r2_opponents` (Tag 1) → Logik in 47-placement-afternoon.js
- `rel_ashton_bex` ← Freetime bex → nirgends gelesen
- `rel_ashton_freya` ← `tod_night` (Tag 3) → nirgends gelesen
- `rel_ashton_jessica` ← `meet_jessica` (Tag 1), `meet_ashton` (Tag 1), `tod_night` (Tag 3), +1 → nirgends gelesen
- `rel_ashton_marit` ← `tod_night` (Tag 3) → nirgends gelesen
- `rel_ashton_sunny` ← Freetime ashton → nirgends gelesen
- `tod_ashton_betrayed` ← `tod_night` (Tag 3) → Freetime jessica, Freetime ashton
- `tod_asked_ashton` ← `tod_night` (Tag 3) → `tod_night` (Tag 3), Freetime ashton
- `tod_dared_ashton` ← `tod_night` (Tag 3) → `tod_night` (Tag 3), Freetime ashton
- `tod_named_ashton` ← `tod_night` (Tag 3) → Freetime ashton
- `tod_pried_ashton` ← `tod_night` (Tag 3) → nirgends gelesen
- `wager_isle_ashton_lost` ← `meet_ashton` (Tag 1) → nirgends gelesen
- `wager_isle_ashton_won` ← `meet_ashton` (Tag 1) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
