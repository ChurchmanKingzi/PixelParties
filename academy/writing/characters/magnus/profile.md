---
id: magnus
kind: profile
---

# Magnus Prospero — Profil

> Grundlage: Bibel `cast.CAST.magnus` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 19 J. · m · CP · spectral S6 · Deck „This Week: … (a different Starter or Structure Deck every week or two, from the lists nobody else on campus plays; see deckPool)“ · nicht romanceable

### Auftritte in erzählten Szenen (11)

- Tag 1 · `meet_magnus` (character/optional, 129 Zeilen) — Zwei Bänke hinter dem Kartentisch führt ein blonder Junge auf dem Tablet Buch über die Spiele – und über Rowan: Magnus Prospero, Prospero_GG, seit zwei Jahren …
- Tag 2 07:30 · `or_board` (spine/mandatory, 5 Zeilen) — Rowan kommt mit den Commons auf den vollen Quad, wo die Fallblatt-Tafel unter dem Uhrturm um 07:45 alle 144 Namen durchklappert. Ganz oben steht MANN, L. mit e…
- Tag 2 08:10 · `or_magnus` (spine/mandatory, 14 Zeilen) — Nach der Rede kommt Magnus mit dem Tablet und fordert Rowan, wenn dieser in Reichweite ist, zum ersten Ranked-Duell der Saison auf den Terraces heraus. Rowan s…
- Tag 2 15:00 · `bt_practice` (spine/skippable, 4 Zeilen) — In der Great Arena stellt Gani über die Lautsprecher das Battle Team vor, jedes Mitglied mit Deck und Hologramm. Lilia Mann ist nur ein leerer Scheinwerfer mit…
- Tag 2 · `rl_teammates` (spine/optional, 7 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Kurzauftritte (1–2 Zeilen): `pl_r1_watch`, `pl_r2_opponents`, `pl_r2_watch`, `bt_fetch`, `rl_auction`, `or_tour_rare_tower_talks`

### Kennenlernen (`met_magnus`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_magnus` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“), Freetime magnus, `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)

### Was Rowan über Magnus Prospero erfahren kann (53 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `magnus_habit` [habit] quoting his own and the other person's ladder positions, unprompted, as a greeting — *möglich*: Freetime magnus
- `magnus_x_anime` [hobby] He watches anime at double speed while the ladder queue runs, and knows every phantom-thief episode of Detective Conan because of his father. — *möglich*: Freetime bex [wenn !!s.vars && s.vars.bxr_who === id && s.vars.bxr_k === key]
- `magnus_x_arcade_board` [plan] He has his eye on one cabinet at Coin-Op Cove whose high score nobody has beaten since it opened. — **offen**
- `magnus_x_astronomy` [hobby] He signed up for the Astronomy Club: 'orbits are a ladder that goes round'. — *möglich*: Freetime magnus [Option „"Sign up for something else."“]
- `magnus_x_board_clatter` [plan] He wants to be the reason the ladder board on the Quad clatters. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“); `or_board` (Tag 2, „Die Ladder-Tafel klappert zum ersten Mal“) [Option „Look for Magnus's line.“ › wenn !!s.flags["met_" + id]]
- `magnus_x_dorm` [history] He lives in the Spectral Tower. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `magnus_x_event_sneakers` [habit] He wears a new pair of sneakers to every event: "a pair with no losses in it." — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Those shoes have never touched a pavement, have they?"“ › wenn !chat_m…]
- `magnus_x_first_sneakers` [history] His first pair of sneakers was the first thing he bought with ladder winnings, in season one. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Those shoes have never touched a pavement, have they?"“ › wenn !chat_m…]
- `magnus_x_hand_tell` [tic] When he is holding an answer online, he stops thinking on his own turns and plays them in two seconds flat. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"If I passed, I thought you were holding the answer. Were you?"“]
- `magnus_x_logs` [habit] He logs every game and number on his tablet, and finds it hard not to look at it. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime magnus
- `magnus_x_lost_turn` [habit] He logs his losses turn by turn and tells nobody which turn lost it. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“)
- `magnus_x_reads_prize_terms` [habit] He reads the terms of every prize. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"All right. Let's play."“ › wenn !flag_magnus_played › Option „"I could…]
- `magnus_x_rival_file` [relation] He has kept a file on Rowan as his rival for two years, with Rowan's handle marked in red. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“)
- `magnus_x_rival_rowan` [plan] He means to beat Rowan on the official ladder board, never off the record. — **sicher**: `or_magnus` (Tag 2, „Magnus fordert das erste Ranked-Duell“); *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“)
- `magnus_x_studies_lilia` [plan] He studies Lilia Mann's published season record, looking for a hole. — *möglich*: Freetime magnus [wenn s.day % 2 === 0]
- `magnus_x_why_column` [habit] His file on Rowan has a WHY column for every turn, and it is all question marks. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Forty-one games on file. What do you actually put in a file like that?…]
- `magnus_1` [trait] Online he is 'Prospero_GG', ranked directly below Best_Tarleinn for two straight years. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“); Freetime ashton; Freetime magnus
- `magnus_2` [trait] He really does change his deck every week or two: always a Starter or Structure Deck nobody else on campus is playing, unmodified, and he drops it the day after Rowan beats it. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Is that how you pick a deck, too? Off a grid?"“ › wenn !chat_magnus_2]; Freetime magnus; Freetime magnus [Option „"What are you playing this week?"“]
- `magnus_3` [trait] A ladder graph is taped across his suite window with one handle circled in red. — *möglich*: Freetime magnus
- `magnus_4` [trait] He attends every party with his tablet and talks about nothing but rankings. — **offen**
- `magnus_5` [trait] He owns a great many pairs of sneakers, most of them unworn. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Those shoes have never touched a pavement, have they?"“ › wenn !chat_m…]
- `magnus_6` [trait] His father is a famous stage magician, and Magnus was his assistant until he was fourteen. — *möglich*: Freetime magnus [Option „"Prospero. Like the magician?"“]
- `magnus_7` [trait] He has never had a favorite card, and looks blank when asked. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Is that how you pick a deck, too? Off a grid?"“ › wenn !chat_magnus_2 …]; Freetime magnus; Freetime magnus [Option „"Do you have a favorite card?"“]; Freetime magnus [Option „"What are you playing this week?"“ › Option „"Don't you ever keep one?"“]
- `magnus_8` [trait] He has replayed every game he ever lost to one particular player, and there are forty-one. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“); Freetime magnus [Option „"So, forty-two losses to me now?"“]; Freetime magnus
- `magnus_x_asked_win_rate` [event] When Nathan spread the Wildcard news, the boy with the tablet asked at once for Rowan's win rate. — *möglich*: `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"What did the eleven say?"“]
- `magnus_x_first_ranked` [event] He challenged Rowan to the first ranked game of Season 1 on the opening morning and played it on the Terraces, under Zeynep's stamp. — **sicher**: `or_magnus` (Tag 2, „Magnus fordert das erste Ranked-Duell“)
- `magnus_x_friday_draft` [event] He skipped the Bonfire Mixer for the Friday Night Draft at the Sleeve & Binder and went two and one. — *möglich*: Freetime magnus
- `magnus_x_placement` [event] He went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; Freetime magnus
- `magnus_x_placement_nerves` [event] He was nervous before his placement duel, with cold hands, and logged it as nervous. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"You're nervous."“]
- `magnus_x_placement_r1` [event] He lost to Georgie in his first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“)
- `magnus_x_placement_r2` [event] He beat Ashton in his second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `magnus_x_saturday_sanctioned` [event] On the town Saturday he played the Sanctioned at the Sleeve & Binder, talking to his tablet between games, and lost the final to an old harbor net-mender with a card he can't find in any database. — *möglich*: Freetime gideon; Freetime magnus
- `magnus_x_week1` [event] In the first ladder week he won seven ranked games, all within his model; he finds being right very boring. — *möglich*: Freetime magnus [Option „"Show me yours."“]
- `magnus_x_never_gg` [opinion] What he resented most was that Rowan never once typed "gg" to him in two years. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Why me? There are four names above mine on that ladder."“ › wenn !chat…]; `meet_magnus` (Tag 1, „Magnus, Nummer sechs“)
- `magnus_x_no_loved_deck` [opinion] He plays the best list of the week, never a deck he loves: "love has a win rate, and it is poor." — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“)
- `magnus_want` [want, tief] To be ranked above Rowan Vance, once, with everyone watching. — *möglich*: Freetime magnus [wenn s.day % 2 === 1]; Freetime magnus; Freetime magnus [Option „"Why is mine red?"“]
- `magnus_x_make_noise` [want, tief] Online a rank only blinks; on the island board it clatters, and he wants to be the reason it makes the noise. — *möglich*: Freetime magnus
- `magnus_fear` [fear, tief] Being the assistant — second, and unnoticed — for the rest of his life. — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Why me? There are four names above mine on that ladder."“ › wenn !chat…]
- `magnus_like_1` [like] Being remembered as an opponent — **offen**
- `magnus_like_2` [like] Statistics, replays, exact numbers — *möglich*: Freetime magnus
- `magnus_like_3` [like] A ranked rematch accepted on the spot — **offen**
- `magnus_like_4` [like] Being beaten by better preparation (he respects it) — **offen**
- `magnus_like_5` [like] New sneakers — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Those shoes have never touched a pavement, have they?"“ › wenn !chat_m…]
- `magnus_like_6` [like] Stream coverage that says his handle correctly — **offen**
- `magnus_like_7` [like] Anyone asking how the old magic act worked — **offen**
- `magnus_dislike_1` [dislike] Indifference — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Is that how you pick a deck, too? Off a grid?"“ › wenn !chat_magnus_2 …]; Freetime magnus [Option „"Honestly? I don't much care where I end up."“]; Freetime magnus [Option „"Two and one. Same as the placements."“ › Option „"Or stop tracking it …]
- `magnus_dislike_2` [dislike] 'It's only a ladder' — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Forty-one games on file. What do you actually put in a file like that?…]; Freetime magnus [Option „"So, forty-two losses to me now?"“ › Option „"Relax. It's only a ladder…]; Freetime magnus [Option „"It's only a ladder, Magnus."“]
- `magnus_dislike_3` [dislike] Loyalty to one deck, which he calls superstition — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Is that how you pick a deck, too? Off a grid?"“ › wenn !chat_magnus_2 …]; Freetime magnus [Option „"Who sent you a report?"“ › Option „"Bring your lucky deck next time. T…]
- `magnus_dislike_4` [dislike] Being nicknamed 'Maggie' — *möglich*: Freetime magnus [Option „"Cheer up, Maggie."“]
- `magnus_dislike_5` [dislike] Card tricks — *möglich*: `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Want to see a card trick while you wait? Somebody showed me one on the…]; Freetime magnus [Option „"Prospero. Like the magician?"“]; Freetime magnus [Option „"Prospero. Like the magician?"“ › Option „Cheer him up with the one car…]
- `magnus_dislike_6` [dislike] Losing to something he cannot chart — *möglich*: Freetime magnus
- `magnus_secret` [secret, tief] Magnus is the only son of Aurelio 'The Great' Prospero, a touring illusionist, and spent his childhood in a spangled waistcoat being sawn in half. His father's creed, delivered nightly: the audience remembers one name, and the other person on the stage is furniture. Magnus left the act at fourteen, found a ladder where position is a number nobody can take away with a flourish, and has been climbing it ever since with his father's work ethic and none of his joy. For two years he has sat one rank below Best_Tarleinn. He has built the whole thing into a rivalry — forty-one losses cataloged, a red circle on the window — and what he cannot forgive is not that Rowan beats him, but that Rowan does it from a cracked phone in a laundromat, on one deck he obviously loves, without knowing Magnus exists. It offends his entire theory of the world, which is that resources, preparation and the best list win. He has no deck of his own because he has never let himself love one: a favorite is a liability. Contradiction: the least sentimental player in the year is driven entirely by a feeling he will not name, and the name is 'look at me'.
His rivalry is one-sided and very aggressive: he challenges Rowan on the ladder whenever the rules allow, turns up at his matches to take notes, trash-talks on the stream, and will go on doing so. He is not malicious — he is honest about results, shakes hands, and is quietly fair to weaker players — and he is desperately easy to wound by indifference. The way to him is to remember one of the forty-one games. Ophelia Capulet, who beat him with a deck he had dismissed and did not even look pleased, has got under his skin as a rival.
From Day 30 the ladder acquires a problem he cannot solve: a Commons nobody climbing faster than is arithmetically reasonable. He is the first to chart it and the first to be beaten by it in a ranked game (around Day 36), and it does not gloat, which he finds unbearable. In the weeks that follow he rotates decks at it like a man trying keys. Not in the default order, but he is a standing risk: he declares rivalries out loud, which is exactly the conflict it needs, and he would accept a formal rematch on any terms, even the stake it always names: his memories.
THE DECK OF THE WEEK (author, 8.12.2026: he really does it): he rotates through every Starter and Structure Deck nobody else at the Academy plays (deckPool), unmodified, a new one most Mondays and always the day after Rowan beats him. It is the creed in practice: a favorite is a liability, so nothing is allowed to become one. Under it, each new deck is another key tried in the same lock; the one list he will not touch is Rowan's own. — **offen**
- `magnus_deck` [deck] Plays This Week: … (a different Starter or Structure Deck every week or two, from the lists nobody else on campus plays; see deckPool). — **offen**

### Was Magnus Prospero über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"What did the eleven say?"“]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `meet_magnus` (Tag 1, „Magnus, Nummer sechs“); Freetime magnus
- `rowan_x_names_off` Online he played with his opponents' names switched off and only ever saw their decks. — `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"I don't. I'm sorry. I play with the names switched off. I on…]
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Ask me again after a game on a real table. I've never played…]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"All right. Let's play."“ › wenn !flag_magnus_played]
- `rowan_deck` Plays Gather That Storm!. — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“); `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- `rowan_x_ferry_table` How his game at the ferry lounge table went (against Inya or Gideon, won or lost). — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Niederlage]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Niederlage]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"I did hurry. Online nobody's watching my hands. Here you wer…]
- `rowan_x_one_deck` He has played the same deck for two years and never changed it. — `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Is that how you pick a deck, too? Off a grid?"“ › wenn !chat…]
- `rowan_x_chat_off` Online he kept the chat switched off for everyone and never typed a word. — `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"Why me? There are four names above mine on that ladder."“ › …]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"I've had mine already."“ › wenn placement_done]; Freetime magnus
- `rowan_x_placement_r1` How his first placement game, against Rana Marika, went. — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `rowan_x_placement_r2` How his second placement game went. — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `rowan_x_asked_santangel` On the opening morning he asked Prof. Santángel a real question about the twenty-place rule, in front of the … — `or_season` (Tag 2, „Santángel eröffnet Season 1“) [Option „"When does 'within twenty' count: when it's said, or when it'…]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("magnus", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (53):
  - +1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Knew his own row“ [Option „Look at what is on the tablet.“]
  - +3 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Remembered the game“ [Option „"The Nightfall Open, game three. You were on the top list, and your rea…]
  - -1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Was only a decklist“ [Option „"I don't. I'm sorry. I play with the names switched off. I only ever sa…]
  - +2 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Answered the real question“ [Option „"If I passed, I thought you were holding the answer. Were you?"“]
  - +2 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Gave him a lead“ [Option „"Ask me again after a game on a real table. I've never played on one. Y…]
  - -1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Lost to you“ [Option „"All right. Let's play."“ › wenn !flag_magnus_played › Sieg]
  - +1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Beat you fairly“ [Option „"All right. Let's play."“ › wenn !flag_magnus_played › Niederlage]
  - +1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Spoke his language“ [Option „"Does it have to be?"“]
  - +1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Spoke his language“ [Option „"Then why not play one you do?"“]
  - +1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Talked it through“
  - +1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Talked it through“
  - +3 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Filled in a why“ [Option „"Forty-one games on file. What do you actually put in a file like that?…]
  - +1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Saw the hours“ [Option „"Forty-one games on file. What do you actually put in a file like that?…]
  - -1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Said it was only a ladder“ [Option „"Forty-one games on file. What do you actually put in a file like that?…]
  - +1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Answered honestly“ [Option „"Is that how you pick a deck, too? Off a grid?"“ › wenn !chat_magnus_2 …]
  - -1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Didn't mind what he played“ [Option „"Is that how you pick a deck, too? Off a grid?"“ › wenn !chat_magnus_2 …]
  - +2 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Asked something new“ [Option „"Is that how you pick a deck, too? Off a grid?"“ › wenn !chat_magnus_2 …]
  - +2 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Caught him out“ [Option „"Those shoes have never touched a pavement, have they?"“ › wenn !chat_m…]
  - +1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Did his sums for him“ [Option „"Those shoes have never touched a pavement, have they?"“ › wenn !chat_m…]
  - +1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Noticed the shoes“ [Option „"Those shoes have never touched a pavement, have they?"“ › wenn !chat_m…]
  - +2 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „It wasn't personal“ [Option „"Why me? There are four names above mine on that ladder."“ › wenn !chat…]
  - +3 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Said it at last“ [Option „"Why me? There are four names above mine on that ladder."“ › wenn !chat…]
  - +2 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Had noticed him“ [Option „"Why me? There are four names above mine on that ladder."“ › wenn !chat…]
  - +1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Said it beforehand“ [Option „"You will be. Probably the morning it opens."“]
  - +2 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Saw it and stayed“ [Option „"You're nervous."“]
  - +1 `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) „Told him himself“ [Option „"I've had mine already."“ › wenn placement_done]
  - -1 `or_magnus` (Tag 2, „Magnus fordert das erste Ranked-Duell“) „Turned down his first ranked challenge“ [Option „"Not today, Magnus."“]
  - -1 System 50l-ladder.js „Turned down their ranked challenge“ [Option „"Not today."“]
  - +1 Freetime magnus „Told me to ask nicely“ [Option „"Ask her for a rematch. Nicely."“]
  - -1 Freetime magnus „Said it was only a ladder“ [Option „"So, forty-two losses to me now?"“ › Option „"Relax. It's only a ladder…]
  - +1 Freetime magnus „Asked for the data“ [Option „"Who's the best first-year you've seen today?"“]
  - -2 Freetime magnus „Called me Maggie“ [Option „"Cheer up, Maggie."“]
  - +1 Freetime magnus „Took me on“ [Option „"Then let's both be loud."“]
  - -1 Freetime magnus „Said he doesn't care“ [Option „"Honestly? I don't much care where I end up."“]
  - -1 Freetime magnus „Said it's only a ladder“ [Option „"It's only a ladder, Magnus."“]
  - +1 Freetime magnus „Asked when“ [Option „"When, then?"“]
  - +1 Freetime magnus „Asked to see the graph“ [Option „"Show me the graph."“]
  - -1 Freetime magnus „Said it was too early to count“ [Option „"Bit early for graphs, isn't it? It's been a few hours."“]
  - -1 Freetime magnus „Said ouch about my loss“ [Option „"You lost to a card that isn't even good? Ouch."“]
  - +1 Freetime magnus „Said it won't be new tomorrow“ [Option „"New to you today. Not tomorrow."“]
  - -1 Freetime magnus „Wanted me to just rip them open“ [Option „"Just rip them open! That's the fun part."“]
  - +2 Freetime magnus „Guessed a packet against me“ [Option „Write down your own guess for the first packet and let him open it.“]
  - -1 Freetime magnus „Asked for card tricks“ [Option „"Can you do card tricks?"“ › wenn !KNOWS(s, "magnus_6")]
  - +1 Freetime magnus „Gave me something to chart“ [Option „"Maybe the captain's watching the ladder."“]
  - -1 Freetime magnus „Wrote me off“ [Option „"No tryouts. So you're out of luck, then."“]
  - -1 Freetime magnus „Told him to stop keeping track“ [Option „"Two and one. Same as the placements."“ › Option „"Or stop tracking it …]
  - -1 Freetime magnus „Showed him a card trick“ [Option „"Prospero. Like the magician?"“ › Option „Cheer him up with the one car…]
  - +1 Freetime magnus „Wished me luck“ [Option „"Good luck, Magnus."“ › wenn s.day === 6 && s.minutes < 900]
  - +1 Freetime magnus „Invited me“ [Option „"Come next time. It's not a ranked game."“]
  - -1 Freetime magnus „Talked about lucky decks“ [Option „"Who sent you a report?"“ › Option „"Bring your lucky deck next time. T…]
  - -1 Freetime magnus „Called my graph obsessive“ [Option „"All hundred and forty-four? That's a bit obsessive, Magnus."“]
  - +1 Freetime magnus „Asked about the red line“ [Option „"Why is mine red?"“]
  - +1 Freetime magnus „Wanted to know the rules of his rotation“ [Option „"What are you playing this week?"“ › Option „"So if I beat this one?"“]

### Grundhaltungen (Wissenskatalog `relBase`)

- rowan>magnus 0 ab Tag 0 „strangers“: Prospero_GG, the handle that was always one rank below. Rowan never gave him a thought until the dock on Day 1.
- ashton>magnus +2 ab Tag 2 „friends“: Brings statistics to a soirée. Ashton introduces him as 'our accountant' and is fond of him.
- georgie>magnus +2 ab Tag 3 „friends“: He asked for a rematch nicely and told her exactly where she had been lucky. She was not lucky, but it was nice of him.
- gideon>magnus +2 ab Tag 2 „friends“: Useful, tireless and incapable of discretion. Gideon lets him talk and takes notes.
- dom>magnus +2 ab Tag 15 „mentor“: The first-year's data is good. His conclusions are about one person only, which is not analysis.
- kenji>magnus -1 ab Tag 5 „rivals“: A net-decker with no hours on any list. Annoyingly, he keeps the numbers honest.
- bex>magnus +2 ab Tag 6 „friends“: A walking ladder segment: quotable, furious, always available.
- rex>magnus -1 ab Tag 0 „rivals“: Prospero: plays a different deck every week and loses with all of them.
- ophelia>magnus 0 ab Tag 20 „strangers“: A first-year who keeps turning up with 'matchup questions'. She answers them. She has not wondered why.
- magnus>ophelia -1 ab Tag 20 „rivals“: She beat him with a deck he had written off and did not even look pleased. He has replayed it more than any ladder game.
- magnus>rowan -1 ab Tag 0 „rivals“: Ranked one place above him online for two years. Magnus has forty-one losses to him on file and a red circle round the handle.
- magnus>rex -1 ab Tag 0 „rivals“: Another name from the top of the online ladder, with a worse attitude and a better win rate.
- magnus>kenji -1 ab Tag 5 „rivals“: Fourteen hours a day on one deck. Magnus calls it a waste and checks his log every morning.
- magnus>gideon +2 ab Tag 2 „friends“: The suite next door: someone else who thinks the Commons qualifier was a mistake.
- magnus>dom +2 ab Tag 15 „protégé“: The vice-captain has a number for everyone. Magnus wants to see the spreadsheet more than he wants a team place.
- magnus>bex +2 ab Tag 6 „friends“: She says his handle wrong on air on purpose. He submits a correction every time.
- magnus>ashton +2 ab Tag 2 „friends“: Beaumont-Lyle's parties are where the rankings get talked about. He is there every time, with the tablet.
- magnus>georgie -1 ab Tag 3 „rivals“: A fourteen-year-old took him apart in week one and said sorry. It is not in the forty-one, and it should be.
- magnus>mikoto -2 ab Tag 3 „distrusts“: The one who calls him Maggie. In public. He has asked. It continues.
- magnus>sebastian +2 ab Tag 10 „friends“: The vice-president understands that a refusal of ranked play is a refusal. Useful man.
- mikoto>magnus +2 ab Tag 3 „friends“: 'Maggie' has the best statistics in the year and shouts when he is nervous, which Mikoto understands completely.
- sebastian>magnus +2 ab Tag 10 „friends“: A Spectral first-year who files every dodged challenge correctly. Sebastian upholds them to the letter.
- zeynep>magnus -1 ab Tag 12 „rivals“: He disputes two places on every printed sheet. She shows him the arithmetic, every time, in full.

Änderungen in Szenen:
- Haltung bex→magnus +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→magnus +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→magnus +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→magnus +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→magnus +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→magnus +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→magnus +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→magnus +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]

### Flags rund um Magnus Prospero (gesetzt → gelesen)

- `beat_magnus` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) → `table_vouch` (Tag 1, „Rowan bürgt für Inya“), `meet_magnus` (Tag 1, „Magnus, Nummer sechs“)
- `chal_magnus_no` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) → nirgends gelesen
- `deck_remark_magnus` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) → nirgends gelesen
- `flag_magnus_played` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) → `meet_magnus` (Tag 1, „Magnus, Nummer sechs“)
- `magnus_knows_no_table` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) → `meet_magnus` (Tag 1, „Magnus, Nummer sechs“)
- `magnus_ranked_owed` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) → Freetime magnus, Logik in 34-lounge-b.js
- `magnus_recalled` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) → nirgends gelesen
- `magnus_said_superstition` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) → `meet_magnus` (Tag 1, „Magnus, Nummer sechs“)
- `magnus_saw_print` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) → nirgends gelesen
- `magnus_told_hand` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) → nirgends gelesen
- `or_magnus_asked` ← `or_magnus` (Tag 2, „Magnus fordert das erste Ranked-Duell“) → `or_magnus` (Tag 2, „Magnus fordert das erste Ranked-Duell“)
- `or_magnus_later` ← `or_magnus` (Tag 2, „Magnus fordert das erste Ranked-Duell“) → nirgends gelesen
- `or_magnus_now` ← `or_magnus` (Tag 2, „Magnus fordert das erste Ranked-Duell“) → nirgends gelesen
- `or_magnus_ranked` ← `or_magnus` (Tag 2, „Magnus fordert das erste Ranked-Duell“) → Freetime magnus
- `pl2_magnus` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → Logik in 47-placement-afternoon.js
- `rl_tm_magnus` ← `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“) → nirgends gelesen
- `wager_ferry_magnus_lost` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) → nirgends gelesen
- `wager_ferry_magnus_won` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
