---
id: noor
kind: profile
---

# Noor Al-Sayed — Profil

> Grundlage: Bibel `cast.CAST.noor` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 19 J. · f · CM · rare R202 · Deck „Countdown (Doom Clock)“ · nicht romanceable

### Auftritte in erzählten Szenen (15)

- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 5 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 13:56 · `pl_r1_watch` (spine/optional, 3 Zeilen) — Während Rowan wartet, spielen an den anderen neunzehn Tischen noch alle Paarungen der Runde 1. Er kann jedem Tisch zusehen (plw1) und, sobald ein Spiel vorbei …
- Tag 1 14:29 · `placement_r2` (spine/mandatory, 3 Zeilen) — Zweite Runde am selben Feature-Tisch. Je nach Ergebnis gegen Rana spielt Rowan gegen eine von neun festgelegten Gegnerinnen bzw. Gegnern; danach ist er mit 0, …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 3 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 · `meet_noor` (character/optional, 124 Zeilen) — Auf einer Fensterbank der Lounge, mit einem halben Meter Abstand rundum, liest Noor zum dritten Mal Artikel sieben der Academy Charter. Fragt Rowan sie nach de…
- Tag 1 · `table_settle` (spine/branch, 4 Zeilen) — Mit Noors Charta-Auslegung im Rücken baut Rowan aus zwei Bänken, einer Reisetasche und einer Jacke einen zweiten Tisch an der Kombüse und fordert Gideon öffent…
- Tag 2 12:30 · `or_lunch_tables` (spine/branch, 3 Zeilen) — Je nach Tischwahl erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan geht es um Tavita und Eds Umbra-Plan. Bei den Bungalows legt Hedda eine Petition gegen…
- Tag 2 · `rl_teammates` (spine/optional, 6 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 18 19:00 · `umb_noor_note` (main/optional, 11 Zeilen) — Donnerstagabend in der Bibliothek: Noor und Jun-ho bilden mit Rowan die Charter Reading Group. Bevor sie Artikel eins lesen, zeigt Noor in einer alten Ausgabe …
- Kurzauftritte (1–2 Zeilen): `pl_r3_watch`, `or_tour_stations`, `or_tour_rare_tower_talks`, `bf_dance`, `umb_field`, `umb_star_fig`

### Kennenlernen (`met_noor`)

- **Sicher** kennengelernt in: `placement_r2` (Tag 1, „Placement Runde 2“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“). Ab dann stellt sich Noor Al-Sayed **nie wieder vor**.
- Möglich auch in: `meet_noor` (Tag 1, „Noor und Artikel sieben“), `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“), `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“), `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“), Freetime noor, `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)

### Was Rowan über Noor Al-Sayed erfahren kann (68 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `noor_habit` [habit] 'To be precise —' before a correction — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"What does 'winner stays' on that plate actually mean? Does he get to c…]; `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“); `placement_r2` (Tag 1, „Placement Runde 2“) [Niederlage]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn !R2W(s)]; +2
- `noor_x_anime` [hobby] She has read the rules written inside the Death Note and has opinions about how badly they were drafted. — **offen**
- `noor_x_charter_early` [history] She wrote to the registrar in March for her own copy of the Charter. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"Is that the rulebook for the whole Academy? I'm Rowan. All I got was a…]; `meet_noor` (Tag 1, „Noor und Artikel sieben“)
- `noor_x_counts_whistles` [habit] She counts the whistles Sunny blows at her on the beach, and may start a table of her own. — *möglich*: Freetime noor [Option „"Sunny's going to blow that whistle all afternoon."“]
- `noor_x_dorm` [history] She lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“)
- `noor_x_ferry_ruling` [history] The ruling she got wrong: on the ferry she told a boy he could not shuffle his discard pile in a casual game; she apologized at the docks. — *möglich*: Freetime noor [Option „"What's the ruling you got wrong?"“]
- `noor_x_full_stops` [tic] She finishes every sentence on purpose; corrected in three languages, she learned to arrive at the full stop. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"You read that book as if you already know it. When did you learn it?"“…]
- `noor_x_gavel_brooch` [body] She pins her hijab with a tiny gold gavel brooch. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“)
- `noor_x_grandmother_promise` [family] Her grandmother taught her that a promise is only as good as the person who can say what it meant. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"You read that book as if you already know it. When did you learn it?"“…]
- `noor_x_green_ink` [hobby] She spent the first town Saturday in the library reading old council minutes, and admires a long-gone secretary who wrote everything in green ink. — *möglich*: Freetime noor [Option „"What were you reading?"“]
- `noor_x_judge_circle` [hobby] She goes to the Judge Circle on Monday evenings. — *möglich*: Freetime noor; Freetime sunny
- `noor_x_judging_track` [history] She is on the Auxiliary track for judging and refereeing. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"That brooch is a judge's gavel. So it's the judging track?"“ › wenn !c…]; Freetime noor [Option „"What did you think of Ms. Kirishima?"“]
- `noor_x_likes_roommate` [relation] She gets on absurdly well with her roommate, who unpacks by throwing. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“); Freetime noor; Freetime sunny
- `noor_x_mother_doubts` [family] Her mother asked why she would cross the sea to a card school and not play. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"That brooch is a judge's gavel. So it's the judging track?"“ › wenn !c…]
- `noor_x_reads_charter` [hobby] She reads the Academy Charter for pleasure, one article at a time, several times over. — **sicher**: `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“); *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“); Freetime noor [Option „"What are you reading?"“]
- `noor_x_reads_twice` [habit] She reads everything twice, to the end, before she reacts. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `noor_x_reports_twice` [habit] She reports every fault she finds, twice if need be: 'once is a complaint, twice is a record'. — *möglich*: Freetime noor [Option „"Good night, Noor."“]; Freetime noor
- `noor_x_roommate_sunny` [relation] Her roommate is Sunniva Aldane. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"Every bench in here is three deep in bags. Why is there half a meter f…]; Freetime sunny
- `noor_x_rooms_with_sunny` [relation] She shares a Rare Hall room with Sunny Aldane, who unpacks by throwing; they get on absurdly well. — *möglich*: Freetime noor; Freetime noor [Option „"Sunny appealed to a court that doesn't exist?"“]; Freetime sunny
- `noor_x_rules_when_asked` [habit] She gives rulings only when someone asks her for one. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"Conflicts. You could have carried that over to the table an hour ago."…]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"No. I found out on the stairs, along with everyone else."“]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"Would it matter? The whole room heard him say it."“]
- `noor_x_sunny_appeals` [relation] Sunny appeals Noor's rulings to a court of appeal that does not exist, by letter addressed to 'whoever'. — *möglich*: Freetime noor [Option „"Sunny appealed to a court that doesn't exist?"“]; Freetime sunny [wenn s.day === d]
- `noor_1` [trait] She knows the Academy Charter's nine articles by heart and runs a Thursday-evening reading group in the library that almost nobody attends. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); *möglich*: `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“); Freetime noor
- `noor_2` [trait] She plays a great deal — 'one cannot judge a game one has never properly lost' — but she wants to be a head judge, not a champion, and says so without apology. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"That brooch is a judge's gavel. So it's the judging track?"“ › wenn !c…]; Freetime noor [Option „"What did you think of Ms. Kirishima?"“]; Freetime noor [Option „"Who do you go to when you need a ruling?"“]
- `noor_3` [trait] She volunteers as a floor judge at the card shop's weekend events. — **offen**
- `noor_4` [trait] She prays five times a day and has worked out which campus rooms are quiet at each of them. — **offen**
- `noor_5` [trait] Her deck counts down to a fixed turn, and she always tells her opponent the number. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"Would you like a game? No stake."“ › wenn !flag_noor_played]; `meet_noor` (Tag 1, „Noor und Artikel sieben“); Freetime noor
- `noor_6` [trait] She came from an old sea city in the south by way of a great gray northern port, and learned two new languages and the comprehensive rules in the same two years. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"You read that book as if you already know it. When did you learn it?"“…]
- `noor_7` [trait] Her father is a port arbitrator; she grew up doing homework at the back of hearings. — **offen**
- `noor_8` [trait] She keeps a list of rulings she believes are unjust though correct, and intends to change them one day. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"There must be forty pencil tabs in that book. What earns a tab?"“ › we…]
- `noor_9` [trait] She has never broken a rule on purpose and privately wonders what kind of person that makes her. — **offen**
- `noor_10` [trait] She floor-judges Lucas Brennan's practice tables in the Trial Domes from her first week, and players there have started to call 'Judge!' and mean her. — **offen**
- `noor_11` [trait] Every call she makes on the floor goes into a judge's log in her neat hand, and she rereads the week on Sunday night. — **offen**
- `noor_x_article4_note` [event] She found that in its third year the Academy added Umbra House to the Charter notes as a place no student may enter or be called to; she reads it as a rule against dares. Nobody has amended it, scaffolding or not. — *möglich*: `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“)
- `noor_x_bonfire_two_hours` [event] She stayed at the Bonfire Mixer two hours instead of the one she had stated, and contests the gold medal Sunny gave her for it. — *möglich*: Freetime noor [wenn s.day === d]; Freetime sunny [wenn s.day === d]
- `noor_x_house_rules` [event] She found that two of Rare Hall's twelve framed house rules contradict each other: seven and eleven, about the courtyard door. — *möglich*: Freetime noor
- `noor_x_placement` [event] She went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); Freetime marit; Freetime noor; Freetime pippa [wenn (PL_GAME(s, "pippa", 3) || {}).opp !== "jessica"]
- `noor_x_placement_r1` [event] She beat Marit in her first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); Freetime noor
- `noor_x_quotes_notices` [event] On the ferry she quoted the gangway notice at two boys and became "the girl who quotes notices." — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"Every bench in here is three deep in bags. Why is there half a meter f…]
- `noor_x_signed_last` [event] At Orientation she read the whole Charter booklet, every page, while the hall waited, and signed last. — **sicher**: `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“)
- `noor_x_undated_line` [event] She noticed that Umbra House is struck through on the map in the Charter notes, and that it is the only change in the booklet without a date. — *möglich*: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) [wenn !!V(s, "ort_rh_wait")]
- `noor_x_article_four` [opinion] She thinks the Commons' laughter at supper is a better argument for the Charter's promise that every dorm is equal than the Charter itself. — *möglich*: Freetime noor [Option „"Is there a rule against joining the Commons for supper?"“]
- `noor_x_article7_exceptions` [opinion] She noticed that the Chancellor's "no exceptions" is contradicted by article seven, which has two. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“)
- `noor_x_declined_rulings` [opinion] At the bonfire she declined two rulings because the players were enjoying not knowing: 'Knowing when not to rule is also judging.' — *möglich*: Freetime noor [wenn s.day === d]; Freetime noor [wenn s.day === d › Option „"Why decline the two?"“]
- `noor_x_fair_notice` [opinion] She believes nobody should lose to a thing they were not told about. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"Why tell them at all? You'd win more if you didn't."“]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"Then why give it?"“]
- `noor_x_judge_view` [opinion] She believes a judge must say what a ruling meant, so that both players can live with it. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"That brooch is a judge's gavel. So it's the judging track?"“ › wenn !c…]
- `noor_want` [want, tief] A world where the rules protect the person who knows them least — and a head judge's lanyard, so that she is the one standing at the table when it matters. — **offen**
- `noor_x_kirishima_model` [want] She means to become the kind of judge Ms. Kirishima is: 'She reads to the end of the sentence.' — *möglich*: Freetime noor; Freetime noor [Option „"Who do you go to when you need a ruling?"“]
- `noor_fear` [fear, tief] That she uses correctness to avoid choosing, and that one day a rule she upheld will hurt someone beyond repair. — **offen**
- `noor_like_1` [like] Being asked for a ruling and having it respected — *möglich*: Freetime noor
- `noor_like_2` [like] Being called to a table as 'Judge' and seeing both players sit back — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"That brooch is a judge's gavel. So it's the judging track?"“ › wenn !c…]; Freetime noor [Option „"What are you reading?"“]
- `noor_like_3` [like] Precision, punctuality, kept promises — **offen**
- `noor_like_4` [like] Stated intentions — saying what one means by an invitation — *möglich*: Freetime noor [wenn s.day === d]
- `noor_like_5` [like] Curiosity about her faith or home that is not a debate — **offen**
- `noor_like_6` [like] People who admit a mistake plainly — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"I haven't read a line of it. I should probably say so now."“]
- `noor_like_7` [like] Tea, long walks, libraries — *möglich*: Freetime noor [wenn s.day === 6 && s.minutes < 1320]; Freetime noor [Option „"A library on a Saturday sounds perfect."“]; Freetime noor
- `noor_like_8` [like] Respect shown in public as well as private — **offen**
- `noor_like_9` [like] Rule-breakers who are honest about it (she will not admit this) — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"There must be forty pencil tabs in that book. What earns a tab?"“ › we…]
- `noor_x_honest_compass` [like] She likes an honest compass: it points the same way whoever is holding it. — **offen**
- `noor_x_likes_sea` [like] She likes the sea because it has no exceptions: the ruling is the same for everybody on the sand. — *möglich*: Freetime noor
- `noor_dislike_1` [dislike] Cheating, angle-shooting, 'it's only casual' — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"That brooch is a judge's gavel. So it's the judging track?"“ › wenn !c…]; Freetime noor [Option „"It's only casual play, Noor. Who cares about the rules?"“]; Freetime noor [Option „"What's the ruling you got wrong?"“ › Option „"It was only a casual gam…]
- `noor_dislike_2` [dislike] Being treated as exotic or as a rulebook with legs — *möglich*: Freetime noor [Option „"You're basically a walking rulebook, aren't you?"“]; Freetime noor [Option „"Who else is worth joining?"“ › Option „"You know the rules for everyth…]
- `noor_dislike_3` [dislike] Ambiguity about what a relationship is — **offen**
- `noor_dislike_4` [dislike] Being one of several — **offen**
- `noor_dislike_5` [dislike] Pressure about physical closeness — *möglich*: Freetime noor [wenn s.day === d › Option „Sit down right beside her on the jacket, shoulder to…]
- `noor_dislike_6` [dislike] Gossip — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"Did you hear about the boy who cried in Dome one? Everybody's talking …]; Freetime noor [Option „"So what's the gossip on Sunny and the Tower boy?"“ › wenn !!(s.flags |…]; Freetime noor [wenn s.day === d › Option „"One hour, then the library. Want me to remind you?"…]
- `noor_dislike_7` [dislike] Contempt for judges — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"Every bench in here is three deep in bags. Why is there half a meter f…]; Freetime noor [Option „"Judges just slow the game down, honestly."“]; Freetime noor [Option „"What were you reading?"“ › Option „"Council minutes? Do the judges her…]
- `noor_secret` [secret, tief] Noor is the second daughter of Karim Al-Sayed, a maritime arbitrator, and Dr Laila Hassan, a paediatrician; the family moved from an old sea city in the south to a great gray port in the north when she was eleven. She learned early that being the new girl in a headscarf meant people would decide what she was before she spoke, and that rules — real ones, written down, applying to everyone — were the one place that did not happen. Judging is not coldness for her; it is her idea of mercy: nobody should lose because they did not know. Wound: at fifteen she called a correct penalty on her closest friend in a school final and lost the friend; she has never been sure since whether she chose principle or hid behind it. Contradiction: the island's strictest proceduralist is its most genuinely forgiving person, and is drawn — to her own irritation — to people who color outside the lines (Saoirse, Marit, a certain wildcard). Her faith is sincere, unshowy and hers; she is not interested in debating it and is perfectly able to explain a boundary once, pleasantly. She is an adult making her own choices; her family are warm and would simply like to be told things before the rest of the port hears. Private joke: she gives her friends 'advisory opinions' on their love lives, numbered.
Her importance to the plot: she is the Charter expert, and the Charter has exactly nine articles (see the plot file; she quotes them verbatim). She can explain that a challenge must be made aloud, by name, before one who counts (1); that the challenger names the ante and the challenged answers with one of equal weight (2); that a formal challenge may NOT be refused, only deferred once, up to three days (3); the rule about place and invitation (4); the PROXY rule — one who is bound to a party may stand in that party's place (5), which would let one person take another's duel against the Visitor; that the result binds both and is paid at once (6); that what was taken without a game is owed and the debtor may not name the terms (7); that who plays outside the rules forfeits all antes held (8); and that where no one counts, nothing was played (9). She has always found the wording strange for a school document, as if translated from something much older; the founder's annotated first draft in the Archive bears that out: 'I do not believe in coincidences of nine. I believe the Founder copied his homework.' Once she has seen the match log of the first collapse, with its stake written in plain words ('memories'), she rules that what the Visitor won can be staked again and won back by any challenger, victim by victim, and that is how it works. She is appalled by the Visitor's duels on a level the others are not: they are RULES being used to do this. Her arc is from believing rules are safety to understanding rules are a tool, and choosing to wield them: she drafts the wording of every challenge to it so that it cannot be twisted (the form and stake of the final contest are OPEN). On duty as a judge she can also press '{H}' to state for the record who {H:he} is — which it will not do, because it never lies for the record.
Route: slow, formal, sincere. Courtship in the open, with intent stated; she will not be anyone's secret or anyone's experiment, and multiple routes at once is the fastest way to lose her.
Why the Auxiliary. She chose the judging and refereeing track over Competitive Play with her eyes open, and her mother still asks why she would cross the sea to a card school and not play. The answer she gives: she shall play, a great deal — one cannot judge a game one has never properly lost — but she intends to be a head judge, not a champion. The answer underneath: a judge is the one person at a table whose whole job is that nobody loses because they did not know. On the track she floor-judges Lucas Brennan's practice tables, watches Zeynep's ladder rulings, takes Ms Kirishima's Rules & Judging as the spine of her degree and attends the Judge Circle from its first meeting (Day 8); she means to top the Level-1 mock exam on Day 57 and to be the youngest certified floor judge the island has had. Anni Brandt, on the same track from the Spectral Tower, is her rival in exactly one thing: Anni judges the text and Noor judges the purpose, and both are usually right. The track's first ethic is also the hinge of her arc: a judge may not take a side. In Term 2, when she is asked to draft the wording of a challenge to the Visitor, she has to decide whether that is a judge's act or a player's — and whether, this once, she will stop being neutral on purpose. — **offen**
- `noor_deck` [deck] Plays Countdown (Doom Clock). — **sicher**: `placement_r2` (Tag 1, „Placement Runde 2“); *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“)

### Was Noor Al-Sayed über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn ship_knows_wildcard]; **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); +3
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
- `rowan_x_ferry_table` How his game at the ferry lounge table went (against Inya or Gideon, won or lost). — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Niederlage]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Niederlage]
- `rowan_x_built_table` He built a makeshift second table in the ferry lounge so that Gideon would finally play Inya. — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“)
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_deck` Plays Gather That Storm!. — **sicher** `placement_r2` (Tag 1, „Placement Runde 2“)
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — **sicher** `placement_r2` (Tag 1, „Placement Runde 2“)
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — **sicher** `placement_r2` (Tag 1, „Placement Runde 2“)
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"My hands were shaking the whole way through. I don't know if…]
- `rowan_want` To find out whether he is as good with real cards and real eyes on him as he is behind a screen. — `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"That brooch is a judge's gavel. So it's the judging track?"“…]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime noor
- `sunny_x_medal_table` She keeps a medal table of her roommate Noor's rare moments of rule-bending. — Freetime noor [wenn s.day === d]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("noor", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (61):
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Admitted it plainly“ [Option „"I haven't read a line of it. I should probably say so now."“]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Answered straight“ [Option „"No. I found out on the stairs, along with everyone else."“]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Said what he wanted“ [Option „"I'd rather not talk about the table at all, if that's allowed."“]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Asked for a ruling“ [Option „"What does 'winner stays' on that plate actually mean? Does he get to c…]
  - +3 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Fair loss“ [Option „"Would you like a game? No stake."“ › wenn !flag_noor_played › Sieg]
  - +3 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Played straight“ [Option „"Would you like a game? No stake."“ › wenn !flag_noor_played › Niederla…]
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [Sieg]
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [Niederlage]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Knew her deck“ [Option „"Why tell them at all? You'd win more if you didn't."“]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Knew her deck“ [Option „"Has anybody ever stopped it, knowing?"“]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Talked it through“
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Talked it through“
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Gave the exact answer“ [Option „"That brooch is a judge's gavel. So it's the judging track?"“ › wenn !c…]
  - -1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Called it only casual“ [Option „"That brooch is a judge's gavel. So it's the judging track?"“ › wenn !c…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Said it plainly“ [Option „"That brooch is a judge's gavel. So it's the judging track?"“ › wenn !c…]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Asked the hard half“ [Option „"There must be forty pencil tabs in that book. What earns a tab?"“ › we…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Honest about it“ [Option „"There must be forty pencil tabs in that book. What earns a tab?"“ › we…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Made her joke“ [Option „"You read that book as if you already know it. When did you learn it?"“…]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Heard how she speaks“ [Option „"You read that book as if you already know it. When did you learn it?"“…]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Saw past the order“ [Option „"You read that book as if you already know it. When did you learn it?"“…]
  - -1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Said nobody likes the referee“ [Option „"Every bench in here is three deep in bags. Why is there half a meter f…]
  - +3 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Sat in the half-meter“ [Option „"Every bench in here is three deep in bags. Why is there half a meter f…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Took her side“ [Option „"Every bench in here is three deep in bags. Why is there half a meter f…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Followed the argument“ [Option „"So the Chancellor got her own Charter wrong?"“]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Agreed to check her“ [Option „"What are the two exceptions?"“]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Listened to her“ [Sieg]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Played straight“ [Niederlage]
  - +1 `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“) „Did the arithmetic“ [Option „"The third year. That's nine years ago."“]
  - +1 `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“) „Came for the reading“ [Option „"Shall we start on Article One?"“]
  - +1 `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) „Shared the eyepiece“ [wenn !(s.flags || {})[k] › Option „Take your turn at the eyepiece with Noor and…]
  - +1 Freetime noor „Asked which rules“ [Option „"Which rules contradict?"“]
  - +1 Freetime noor „Remembered the assignment“ [Option „"I haven't read article seven yet."“ › wenn !!(s.flags || {})[k]]
  - +2 Freetime noor „Asked what she thought“ [Option „"What did you think of Ms. Kirishima?"“]
  - +2 Freetime noor „Called their game a good one“ [Option „"That was a good game, ours."“ › wenn !!NOOR_VS(s)]
  - -1 Freetime noor „Called her a walking rulebook“ [Option „"You're basically a walking rulebook, aren't you?"“]
  - +1 Freetime noor „Asked the right question“ [Option „"Is there a rule against joining the Commons for supper?"“]
  - +1 Freetime noor „Asked what she was reading“ [Option „"What are you reading?"“]
  - -1 Freetime noor „Said it's only casual“ [Option „"It's only casual play, Noor. Who cares about the rules?"“]
  - -2 Freetime noor „Was contemptuous of judges“ [Option „"Judges just slow the game down, honestly."“]
  - +1 Freetime noor „Promised to read article seven“ [Option „"I'll read it tonight."“ › wenn f.every(g => g(s))]
  - +1 Freetime noor „Asked about her teacher“ [Option „"Who do you go to when you need a ruling?"“]
  - -1 Freetime noor „Said nobody reads the rules“ [Option „"Nobody actually reads those, you know."“]
  - +2 Freetime noor „Asked for my favorite rule“ [Option „"Read me your favorite one."“]
  - +1 Freetime noor „Asked about the house rules“ [Option „"Do the other ones hold up?"“]
  - -1 Freetime noor „Fished for gossip“ [Option „"So what's the gossip on Sunny and the Tower boy?"“ › wenn !!(s.flags |…]
  - +2 Freetime noor „Joined the Judge Circle“ [Option „Sign the sheet.“ › wenn !(s.flags || {})[k]]
  - +1 Freetime noor „Asked about her mistake“ [Option „"What's the ruling you got wrong?"“]
  - -1 Freetime noor „Said it was only casual“ [Option „"What's the ruling you got wrong?"“ › Option „"It was only a casual gam…]
  - -1 Freetime noor „Called me a walking rulebook“ [Option „"Who else is worth joining?"“ › Option „"You know the rules for everyth…]
  - -1 Freetime noor „Crowded her“ [wenn s.day === d › Option „Sit down right beside her on the jacket, shoulder to…]
  - +1 Freetime noor „Asked why“ [wenn s.day === d › Option „"Why decline the two?"“]
  - +1 Freetime noor „Offered to keep the time“ [wenn s.day === d › Option „"One hour, then the library. Want me to remind you?"“]
  - -1 Freetime noor „Brought me gossip“ [wenn s.day === d › Option „"One hour, then the library. Want me to remind you?"…]
  - +1 Freetime noor „Liked the idea of the library“ [Option „"A library on a Saturday sounds perfect."“]
  - -1 Freetime noor „Wanted to bring company“ [Option „"A library on a Saturday sounds perfect."“ › Option „"Can I bring Natha…]
  - -1 Freetime noor „Asked what judges do“ [Option „"What were you reading?"“ › Option „"Council minutes? Do the judges her…]
  - +2 Freetime noor „Walked with her“ [Option „Walk a length with her.“]
  - -1 Freetime noor „Said I was allowed to stop her“ [Option „"Sunny's going to blow that whistle all afternoon."“ › Option „"You cou…]
  - +1 Freetime noor „Took the Judge Circle seriously“ [Option „"I'll bring my ruling I got wrong."“ › wenn !!(s.flags || {})[k]]
  - +1 Freetime noor „Asked her honestly“ [Option „"Do you ever bend a rule?"“]
  - +1 System 95-recipes.js „Asked for the recipe“

### Grundhaltungen (Wissenskatalog `relBase`)

- marit>noor +2 ab Tag 6 „friends“: Has decided the quiet judge is her 'stern confidante' and will not be told otherwise.
- noor>saoirse -2 ab Tag 14 „distrusts“: Has written her up twice for bare feet at a sanctioned table and likes her more than is proper.
- noor>teobalt +2 ab Tag 4 „friends“: A dependable ally in every rota and rules dispute. She has not noticed.
- noor>marit +2 ab Tag 6 „friends“: Gives Marit numbered advisory opinions and laughs at her more than she lets on.
- noor>hana +2 ab Tag 4 „protégé“: The teacher she means to become.
- noor>mika +1 ab Tag 13 „teammates“: Floor-judges the shop's weekend events with her.
- noor>sunny +1 ab Tag 1 „roommates“: Her roommate is on a different timetable and a different volume. They get on absurdly well.
- noor>eberhart +2 ab Tag 9 „friends“: He bows before a duel and accepts a ruling without a word. She finds his company restful, and notices that she finds it so.
- noor>mikoto +2 ab Tag 7 „friends“: He checks every call twice and thanks her for both. Patience is not difficult with someone so sincere.
- noor>anni -1 ab Tag 4 „rivals“: Miss Brandt is never wrong on the text and sometimes wrong on the purpose. They share the judging track and a running tally of who was righ…
- noor>lucas +2 ab Tag 4 „protégé“: Mr Brennan checks her calls without ever making her feel checked.
- noor>sebastian -2 ab Tag 12 „distrusts“: The vice-president once asked her to enter a late filing under an earlier date. She declined, in writing.
- noor>imara +2 ab Tag 8 „friends“: The treasurer is exact, kind and never rounds. Noor trusts her figures as she trusts the text.
- noor>tavita +2 ab Tag 14 „friends“: The head proctor asks before he acts and applies one rule to everybody. She considers him the council's conscience.
- noor>pilar +1 ab Tag 8 „colleagues“: Miss Estévez writes very well and not always accurately. Noor corrects the second part.
- noor>zeynep +2 ab Tag 12 „protégé“: The ladder registrar lets her check the ledger sums on Mondays. Noor has not found an error and keeps looking.
- sunny>noor +1 ab Tag 1 „roommates“: Keeps a medal table of Noor's rare moments of rule-bending.
- saoirse>noor +2 ab Tag 14 „friends“: Loves winding up the judge; breaks small rules in front of her on purpose.
- hana>noor +2 ab Tag 4 „mentor“: The best judging mind in the first year.
- mika>noor +1 ab Tag 13 „teammates“: Her favorite co-judge: never wrong and never loud.
- eberhart>noor +2 ab Tag 9 „friends“: Miss Al-Sayed rules correctly and greets correctly. They share a library table in silence.
- mikoto>noor +2 ab Tag 7 „friends“: She tells him exactly what the rule is, every time he asks, and has never sighed.
- anni>noor -1 ab Tag 4 „rivals“: The other judge of the year. Noor asks what a rule is for; Anni asks where it is written. They check each other's calls.
- lucas>noor +2 ab Tag 4 „mentor“: She will be a better judge than he is, and he has told her so. He supervises her floor shifts.
- sebastian>noor +1 ab Tag 12 „colleagues“: The first-year clerk knows the Charter better than he does and has twice returned his rulings with the clause marked.
- imara>noor +2 ab Tag 8 „friends“: A clerk whose register balances. They check each other's totals for pleasure.
- tavita>noor +2 ab Tag 14 „friends“: She tells him what a proctor may and may not do under the Charter, and he does precisely that.
- pilar>noor +1 ab Tag 8 „colleagues“: The clerk proof-reads every formal notice and has never let one adjective through.
- zeynep>noor +2 ab Tag 12 „mentor“: The first-year who reads the Charter for pleasure checks the ledger sums on Mondays and has not yet found an error. Nor made one.
- shirin>noor +2 ab Tag 8 „friends“: The first-year who returns a borrowed past paper with an erratum sheet.

Änderungen in Szenen:
- Haltung gideon→noor -1 (She ruled against him in front of the whole lounge.) — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“)
- Haltung inya→noor +1 (Her ruling got Inya the game she had waited for.) — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“)

### Flags rund um Noor Al-Sayed (gesetzt → gelesen)

- `chal_noor_no` ← `meet_noor` (Tag 1, „Noor und Artikel sieben“) → nirgends gelesen
- `fd_rev_noor` ← System 96-market.js → nirgends gelesen
- `flag_noor_played` ← `meet_noor` (Tag 1, „Noor und Artikel sieben“) → `meet_noor` (Tag 1, „Noor und Artikel sieben“), Freetime noor
- `noor_article_seven_homework` ← `meet_noor` (Tag 1, „Noor und Artikel sieben“) → Freetime noor
- `noor_ruled` ← `meet_noor` (Tag 1, „Noor und Artikel sieben“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_noor` (Tag 1, „Noor und Artikel sieben“), `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“)
- `pl2_noor` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → Logik in 47-placement-afternoon.js
- `rc_ask_noor` ← System 95-recipes.js → nirgends gelesen
- `rel_anni_noor` ← Freetime anni → nirgends gelesen
- `umb_noor_note` ← `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“) → Logik in 58-arc1-inside.js
- `umb_noor_read` ← `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“) → nirgends gelesen
- `umb_noor_year` ← `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“) → nirgends gelesen
- `umb_star_eye_noor` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
