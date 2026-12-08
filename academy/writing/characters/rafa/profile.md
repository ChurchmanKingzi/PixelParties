---
id: rafa
kind: profile
---

# Rafael "Rafa" Okonjo — Profil

> Grundlage: Bibel `cast.CAST.rafa` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 19 J. · m · CM · rare R103 · Deck „Secret Recipe (Spices)“ · nicht romanceable

### Auftritte in erzählten Szenen (9)

- Tag 1 08:00 · `meet_rafa` (character/optional, 80 Zeilen) — Neben dem Gepäckkäfig steht Rafa Okonjo vor der Kombüsentür und schenkt aus dem größten Kessel des Schiffs Ingwer-Zitronen-Honig mit Pfeffer aus – aber nur an …
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 3 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Kurzauftritte (1–2 Zeilen): `pl_r1_watch`, `pl_r2_watch`, `pl_r3_watch`, `or_tour_rare_tower_talks`, `bf_figures`, `bf_dance`, `bf_shell`

### Kennenlernen (`met_rafa`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_rafa` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“), `bf_figures` (Tag 5, „Kurze Worte am Feuer“), Freetime rafa

### Was Rowan über Rafael "Rafa" Okonjo erfahren kann (56 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `rafa_habit` [habit] 'You eaten?' as a greeting — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“); Freetime rafa
- `rafa_x_anime` [hobby] He watches the cooking anime with a notebook and has really made the Delicious in Dungeon walking-mushroom skewers, with ordinary mushrooms. — *möglich*: Freetime bex [wenn !!s.vars && s.vars.bxr_who === id && s.vars.bxr_k === key]
- `rafa_x_cardamom_father` [family] He bought smoked black cardamom at the Night Market for his father's weekly call, so he can say he is learning 'smoke'. — *möglich*: Freetime rafa [Option „"What will you make with it?"“]
- `rafa_x_commons_rice` [skill] He made the rice for the first Commons supper: toast it in the fat first, then leave it alone. Even Hedda said it was good. — *möglich*: Freetime rafa
- `rafa_x_dorm` [history] He lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rafa_x_event_staff` [history] He is on the Auxiliary event-staff track and means to cater tournaments. — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"Black jacket. Auxiliary. And you spent the crossing in a galley."“ › w…]; Freetime rafa
- `rafa_x_forgets_to_eat` [habit] He forgets to eat while he feeds everybody else, and nobody asks him whether he has eaten. — *möglich*: Freetime rafa [Option „"You eaten?"“]; Freetime rafa [wenn s.day === d › Option „"Give me the tongs for ten minutes. Go and eat."“]; Freetime rafa [Option „Sit down and eat with him.“]
- `rafa_x_mama_apprentice` [relation] He washes up for Mama Odalys in the Commons kitchen; she teaches nothing until she has watched you wash for a week. — *möglich*: Freetime rafa [Option „"What's Mama teaching you?"“]; Freetime rafa
- `rafa_x_red_sauce` [skill] He makes a fierce red sauce that 'takes the paint off a boat'. — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Sieg]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Niederlage]; System 95-recipes.js [Option „"Then can I have one of yours?"“]
- `rafa_x_roommate_cas` [relation] He shares room 103 in Rare Hall with Cas, who commentates his ladling. — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"Black jacket. Auxiliary. And you spent the crossing in a galley."“ › w…]; Freetime rafa [Option „"Why cook here? You've got a whole dining room in Rare Hall."“]
- `rafa_x_salt_shell` [family] He keeps salt in a shell by the stove, the way his grandmother did. — **offen**
- `rafa_x_shares_food` [habit] He carries food about and offers it to everyone who walks past. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“)
- `rafa_1` [trait] He cooks for anyone who looks sad, and has an unsettling knack for knowing who that is. — *möglich*: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn rafa_fed_rowan]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"You let that whistling boy walk straight past. Why did I get a mug?"“ …]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); Freetime livvie [Option „"Did you eat anything?"“]; Freetime rafa [wenn s.day === d]
- `rafa_2` [trait] He lives in Rare Hall but works shifts in the Commons kitchen by choice. — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"You live in Rare Hall. What are you doing in our kitchen?"“]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"Does she know you're not one of hers?"“]; Freetime rafa
- `rafa_3` [trait] There is a forbidden hotplate and forty spice jars in his room. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“); Freetime cas [Option „"How's Rafa?"“ › wenn !!(s.flags || {})["met_" + id]]
- `rafa_4` [trait] He is always chewing something, and can tell you what it does for the digestion. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"What is that you're chewing?"“ › wenn !chat_rafa_2]
- `rafa_5` [trait] His deck is built on secret spices, and he says a good game and a good stew fail in the same ways. — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"Black jacket. Auxiliary. And you spent the crossing in a galley."“ › w…]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Sieg]
- `rafa_6` [trait] He was born in one great port city across the ocean and raised over his aunt's restaurant in another, hot and flat, on this side of it. — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"What is that you're chewing?"“ › wenn !chat_rafa_2]
- `rafa_7` [trait] His parents believe he is here to become 'someone' in the game; he picked the event-staff track because it is the only one with a kitchen in it, told his father it was 'tournament operations', and has one year to prove something they did not ask for. — **offen**
- `rafa_8` [trait] The Commons cook could not say his name for the first two weeks, and he does not know why. — **offen**
- `rafa_9` [trait] He keeps a notebook of what each person on the row actually eats. — **offen**
- `rafa_10` [trait] On the event-staff track he is hospitality: within a fortnight he has fed the Club Fair, the Judge Circle and a Friday draft, and players at his events play better after lunch. — **offen**
- `rafa_11` [trait] He plans a tournament menu by round: something light before round one, sugar at round seven, salt for the final, nothing that drips on a card. — *möglich*: Freetime rafa [Option „"What would you cook for a whole tournament?"“]
- `rafa_x_homesick` [trait] He misses home; for that, he says, you cook what your aunt cooked and eat it standing up. — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"What is that you're chewing?"“ › wenn !chat_rafa_2 › Option „"Is there…]; System 95-recipes.js [Option „"Will you show me how to make it?"“]; System 95-recipes.js [Option „"It's fine. Just put it in the book."“]
- `rafa_x_kitchen_holiday` [trait] Working in a kitchen feels like a holiday to him. — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"You look happier than anyone I've seen today."“]; Freetime rafa [Option „"Why cook here? You've got a whole dining room in Rare Hall."“]
- `rafa_x_no_swim` [trait] He does not swim: 'I cook near water. That's my relationship with water.' — *möglich*: Freetime rafa [Option „"Did you swim?"“]
- `rafa_x_banquet` [event] At the Bonfire Mixer he and Baylee laid out a banquet on three borrowed bungalow doors; Teobalt noted the doors down for rehanging and ate anyway, and Hedda was first in the line again. — *möglich*: `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `rafa_x_bonfire_grill` [event] At the Bonfire Mixer he worked Hedda's clean grill under her supervision, saying aloud every turn of the corn so she could hear that nothing went near a sausage. — *möglich*: `bf_shell` (Tag 5, „Die Muschel“) [Option „Slip off to the grill while he talks.“]
- `rafa_x_cooking_club` [event] There was no cooking club, so he started one at the Club Fair with a tray of cornbread; the sign-up sheet asks what you want to eat. — *möglich*: Freetime rafa; Freetime rafa [Option „"Put me on the sheet."“]
- `rafa_x_galley` [event] He talked his way into the ferry's galley and handed out hot ginger to whoever needed it. — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"How did you get into the galley?"“]
- `rafa_x_peeler` [event] In his second week Mama Odalys gave him his own peeler, RAFA scratched in the handle in her capitals. — *möglich*: Freetime rafa
- `rafa_x_placement` [event] He went 1–2 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); Freetime rafa; Freetime marit; Freetime sunny
- `rafa_x_placement_r1` [event] He lost to Sunny in his first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); Freetime rafa
- `rafa_x_placement_r2` [event] He lost to Jun-ho in his second placement game. — *möglich*: `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“); Freetime rafa
- `rafa_x_kitchens_not_arena` [opinion] He found the three campus kitchens on the map before the arena, and would rather nobody wrote home about it. — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"Black jacket. Auxiliary. And you spent the crossing in a galley."“ › w…]
- `rafa_want` [want, tief] A kitchen of his own, and the nerve to tell his father so. Until then, the catering of every tournament on the island will do. — **offen**
- `rafa_x_hedda_word` [want] Hedda wrote 'acceptable' next to his name on a leaflet about fish; he means to earn a better word from her, with fish she cannot argue with. — *möglich*: Freetime rafa [wenn !!(s.flags || {})["met_" + id]]; Freetime rafa [Option „"What would it take, a better word from Hedda?"“ › wenn !!(s.flags || {…]; System 95-recipes.js
- `rafa_fear` [fear, tief] Going home an engineer — and, without knowing why, losing his place at Mama's stove. — **offen**
- `rafa_like_1` [like] A clean plate — **offen**
- `rafa_like_2` [like] Being asked for the recipe — *möglich*: System 95-recipes.js [Option „"Then can I have one of yours?"“]; System 95-recipes.js [Option „"I'll keep my eyes open."“]; System 95-recipes.js
- `rafa_like_3` [like] Being put in charge of the food for an event — **offen**
- `rafa_like_4` [like] Help with prep, done properly — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"Give me a knife. I'll take half the hill."“]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“); Freetime rafa [Option „Char peppers with him.“]
- `rafa_like_5` [like] People who say what is actually wrong — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"What do I owe you?"“ › Option „"A little more. Just a little."“]
- `rafa_like_6` [like] Market mornings, ripe fruit, new spices — *möglich*: Freetime rafa
- `rafa_like_7` [like] Being asked what HE would like to eat — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"You let that whistling boy walk straight past. Why did I get a mug?"“ …]
- `rafa_like_8` [like] Anyone who gets Livvie or Wren to the table — **offen**
- `rafa_like_9` [like] A crew that has eaten before the doors open — **offen**
- `rafa_x_plantain` [like] His own favorite is very ripe fried plantain with a little salt, out of somebody else's pan. — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"You let that whistling boy walk straight past. Why did I get a mug?"“ …]
- `rafa_dislike_1` [dislike] Skipped meals — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"You let that whistling boy walk straight past. Why did I get a mug?"“ …]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“); Freetime rafa [Option „"Where's good to eat in town?"“ › Option „"I'll probably skip lunch. Th…]
- `rafa_dislike_2` [dislike] Food wasted — *möglich*: Freetime rafa [Option „Take a bite, find it too hot, and drop the rest in the bin.“ › wenn s.d…]
- `rafa_dislike_3` [dislike] 'It's just cooking' — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"Black jacket. Auxiliary. And you spent the crossing in a galley."“ › w…]; Freetime rafa [Option „"It's just cooking, Rafa. This is a card school."“]; Freetime rafa [Option „"What's good at Mama's this week?"“ › Option „"Honestly, I'm not fussy.…]
- `rafa_dislike_4` [dislike] People who eat without tasting — *möglich*: Freetime rafa [Option „"I skipped lunch, so I wolfed it. Didn't really taste it."“]; Freetime rafa [wenn s.day === d › Option „"What's good?"“ › Option „"Just give me whatever's q…]
- `rafa_dislike_5` [dislike] His father's weekly call — *möglich*: Freetime rafa [Option „"What will you make with it?"“]; Freetime rafa [Option „Sit down and eat with him.“ › Option „"You'd make a great engineer, you…]
- `rafa_dislike_6` [dislike] Being rushed at the stove — *möglich*: Freetime rafa [wenn s.day === d › Option „"Come on, Rafa, faster. There's a queue."“]
- `rafa_secret` [secret, tief] Rafael Okonjo was born in a sprawling port city across the ocean and grew up in a hot, flat oil town above Aunty Bisi's Kitchen, where he learned to cook standing on a crate. His father, a petroleum engineer, and his mother, a pharmacist, regard cooking as what one does until one has a profession; when Rafa turned out to be good at a card game with scholarships attached, they struck a bargain — one year at the Academy to become 'someone', and if not, an engineering degree. He agreed, because he could not think how to say that he already is someone and it is a cook. He is a decent Spice player; he uses the deck as he uses everything, to think about food. Wound: being told that the thing he loves is a hobby. Contradiction: he feeds everybody else's sorrow and has never once said aloud what he wants. He does not sit well in Rare Hall, whose ambition he finds thin; within a week he had walked down to the row, asked Mama Odalys for an apron, and been handed a peeler.
What he does not know: Mama Odalys had a son, Rafael — Rafa — who lived for a card game she did not understand and played a Spice deck, and who died at nineteen on a highway coming home from a tournament. On Day 4 a nineteen-year-old called Rafa walked into her kitchen with a Spice deck in his pocket and asked to help. She gave him the peeler without a word, did not use his name for a fortnight ('you, m'ijo, the tall one'), and has been teaching him everything she knows ever since, at a pitch of fierceness he takes for ordinary. Willas and Baylee have worked it out and have agreed, wordlessly, to say nothing. When he finds out — a photograph by the stove; the deck she plays twice a year — the question of his whole year changes shape. It is the best small story on the row and the GM should let it come slowly.
He is useful to half the cast: he cooks gluten-free for Livvie without making it a kindness, sends pots up to the infirmary, feeds Wren, and answered Hedda Njord's four-page denunciation of his jollof by cooking her a pot with no animal in it. She said it was 'acceptable'. He has been trying to make her say something better ever since, as a matter of professional pride.
After Day 27 he is one of the first to know something is wrong, by the only measure he trusts. '{H}' ate eleven of his empanadas — his, made under Mama's eye — and thanked him, and said 'I understand them now.' Nobody says that about food. Then nothing for days; then everything. 'He's not hungry, he's studying.' After the collapses begin he cooks for the ward though none of them eats, because someone ought to. He is in little danger himself: he has no quarrel with anyone, and the thing has found nothing in him to quarrel with.
Why the Auxiliary. The bargain was one year at the Academy; nobody said which major, and Rafa, reading the prospectus on the plane, found that the Auxiliary's event-staff track covers hospitality — feeding players, judges, crews and crowds through a tournament weekend. He told his father he was studying 'tournament operations'. It is the first lie he has told his family, and it is nearly true. A tournament runs on food more than anyone admits: nine rounds, the round-seven wall, judges who forget to eat, a crew that starts at five. Pilar Estévez has him on every crew list with a tablecloth in it. He caters the Judge Circle's mock exam, the Friday drafts at the Sleeve & Binder when Dex lets him, and Sammy's tournament if Rowan brings him in; the Harvest Table (Day 88) is his, and in Term 2 he wants the Interschool Cup hospitality. The track is, without his having planned it, the shape of what he wants — a kitchen of his own that feeds a room full of people doing something hard — and it gives him the words for his father at last: not 'I like to cook' but 'I run hospitality for events of four hundred.' — **offen**
- `rafa_deck` [deck] Plays Secret Recipe (Spices). — *möglich*: `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"Black jacket. Auxiliary. And you spent the crossing in a galley."“ › w…]

### Was Rafael "Rafa" Okonjo über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“); Freetime rafa
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“)
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_freddie_jump` He held Freddie's jacket and told her to go when she dived off the ferry. — **sicher** `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rowan_x_slept_on_deck` He spent the night of the crossing out on deck, asleep against the rail and on the bench under the lifeboat. — `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"Only the night. I had a bench under a lifeboat."“]
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"The island. Everybody on this ship has played on a real tabl…]
- `rowan_x_stage_fright` He dreads playing, or even walking, with a lot of people watching him. — `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"The island. Everybody on this ship has played on a real tabl…]
- `rowan_x_short_money` He arrived with almost no money: mainland notes in his sock that are worthless on the island. — `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"You let that whistling boy walk straight past. Why did I get…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [wenn rafa_knows_table && placement_won]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [wenn rafa_knows_table && placement_lost]; Freetime rafa
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_1` Raised by his aunt Dee above her laundromat in a rainy northern port town. — Freetime rafa [Option „Pick up a towel and dry.“]
- `mikoto_x_gull_pemberton` A gull took his sandwich on the ferry and has followed him ever since; he calls her Mrs. Pemberton. — Freetime rafa [wenn s.day === d]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("rafa", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (62):
  - +2 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Said what was wrong“ [Option „"A cocoa. Some time before midnight."“]
  - +1 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Asked, then took the mug“ [Option „"Is this official? You don't look like crew."“]
  - +1 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Asked how he did it“ [Option „"How did you get into the galley?"“]
  - +3 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Gave an honest review“ [Option „"What do I owe you?"“ › Option „"A little more. Just a little."“]
  - +2 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Meant the compliment“ [Option „"What do I owe you?"“ › Option „"No. Don't touch it."“]
  - +2 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Emptied the mug“ [Option „Drink the rest and say nothing.“]
  - +3 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Said what was really wrong“ [Option „"The island. Everybody on this ship has played on a real table. I haven…]
  - +1 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Teased him back“ [Option „"Does everyone get questioned with their ginger?"“]
  - +2 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Let himself be read“ [Option „"You let that whistling boy walk straight past. Why did I get a mug?"“ …]
  - +3 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Asked what he would eat“ [Option „"You let that whistling boy walk straight past. Why did I get a mug?"“ …]
  - +2 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Asked for the recipe“ [Option „"Black jacket. Auxiliary. And you spent the crossing in a galley."“ › w…]
  - +2 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Guessed where his head is“ [Option „"Black jacket. Auxiliary. And you spent the crossing in a galley."“ › w…]
  - -1 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Called cooking a hobby“ [Option „"Black jacket. Auxiliary. And you spent the crossing in a galley."“ › w…]
  - +3 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Helped with the prep“ [Option „"Give me a knife. I'll take half the hill."“]
  - +1 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Left a clean plate“ [Option „Eat the bread. All of it.“]
  - +1 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Saw that he was happy“ [Option „"You look happier than anyone I've seen today."“]
  - +1 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Played clean“ [Sieg]
  - +1 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Ate afterwards“ [Niederlage]
  - +1 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Chopped for his game“ [Option „Take a knife and help with the prep.“ › wenn { const k = w && w.stake; …]
  - +1 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Played clean“ [Sieg]
  - +1 `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) „Ate afterwards“ [Niederlage]
  - -2 Freetime rafa „Said it's just cooking“ [Option „"It's just cooking, Rafa. This is a card school."“]
  - +2 Freetime rafa „Helped with the peppers“ [Option „Char peppers with him.“]
  - +1 Freetime rafa „Asked why he cooks here“ [Option „"Why cook here? You've got a whole dining room in Rare Hall."“]
  - +2 Freetime rafa „Asked for the recipe“ [Option „"How do you make the rice?"“]
  - +2 Freetime rafa „Helped dry the pots“ [Option „Pick up a towel and dry.“]
  - +2 Freetime rafa „Asked whether he had eaten“ [Option „"You eaten?"“]
  - -1 Freetime rafa „Ate without tasting“ [Option „"I skipped lunch, so I wolfed it. Didn't really taste it."“]
  - +1 Freetime rafa „Asked whether he had eaten“ [Option „"You eaten?"“]
  - -1 Freetime rafa „Suggested frozen fish“ [Option „"Wouldn't frozen be easier? Then you could sleep in."“]
  - +2 Freetime rafa „Wanted to learn to pick a fish“ [Option „"Teach me how to pick one."“]
  - +1 Freetime rafa „Asked about my morning“ [Option „"Aren't you going to miss the board?"“]
  - +1 Freetime rafa „Asked about the knee“ [Option „"What's wrong with his knee?"“]
  - +2 Freetime rafa „Held the crate through the knee story“ [Option „Hold the crate steady while he counts the limes.“]
  - -1 Freetime rafa „Offered to haggle“ [Option „"Let me haggle for you. I'm good at it."“]
  - +2 Freetime rafa „Asked about my own roll“ [Option „"Is there a roll for you?"“]
  - -1 Freetime rafa „Told me to let somebody else wash up“ [Option „"You should rest. Let somebody else wash up tomorrow."“]
  - +1 Freetime rafa „Asked about the kitchen“ [Option „"How did the kitchen go tonight?"“]
  - +2 Freetime rafa „Asked what he would cook“ [Option „"What would you cook for a whole tournament?"“]
  - +1 Freetime rafa „Came back for the second bite“ [Option „Take a square.“ › wenn s.day === 3 && s.minutes >= 870 && s.minutes < 1…]
  - +1 Freetime rafa „Joined his cooking club“ [Option „"Put me on the sheet."“]
  - -1 Freetime rafa „Threw his food away“ [Option „Take a bite, find it too hot, and drop the rest in the bin.“ › wenn s.d…]
  - +1 Freetime rafa „Let him choose“ [wenn s.day === d › Option „"What's good?"“]
  - -1 Freetime rafa „Ate on the way“ [wenn s.day === d › Option „"What's good?"“ › Option „"Just give me whatever's q…]
  - -1 Freetime rafa „Rushed him at the grill“ [wenn s.day === d › Option „"Come on, Rafa, faster. There's a queue."“]
  - +2 Freetime rafa „Took the tongs so he could eat“ [wenn s.day === d › Option „"Give me the tongs for ten minutes. Go and eat."“]
  - +1 Freetime rafa „Wanted a skewer“ [wenn s.day === d › Option „"I missed it. Save me a skewer next time."“]
  - +1 Freetime rafa „Asked what it was for“ [Option „"What will you make with it?"“]
  - +1 Freetime rafa „Bought him something off the list“ [Option „"Let me buy you something that's not on a list."“]
  - -1 Freetime rafa „Said I'd skip lunch“ [Option „"Where's good to eat in town?"“ › Option „"I'll probably skip lunch. Th…]
  - -1 Freetime rafa „Wanted me to leave the table“ [Option „"Did you swim?"“ › Option „"Come on, just one dip. The food will be fin…]
  - -1 Freetime rafa „Drank it in one go“ [Option „"What's the pink stuff?"“ › Option „Drink it in one go.“]
  - +2 Freetime rafa „Made him sit and eat“ [Option „Sit down and eat with him.“]
  - -1 Freetime rafa „Said I'd make a good engineer“ [Option „Sit down and eat with him.“ › Option „"You'd make a great engineer, you…]
  - +1 Freetime rafa „Let him make a thing of it“ [Option „"You're making a thing of it."“]
  - -1 Freetime rafa „Said it's all just food“ [Option „"What's good at Mama's this week?"“ › Option „"Honestly, I'm not fussy.…]
  - +2 System 95-recipes.js „Asked him for his recipe“ [Option „"Then can I have one of yours?"“]
  - +2 System 95-recipes.js „Brought him his first recipe“ [wenn s.vars.rc_n === 1]
  - +1 System 95-recipes.js „A new recipe for his notebook“ [wenn s.vars.rc_n > 1]
  - +2 System 95-recipes.js „Cooked your aunt's fish pie with you“ [Option „"Will you show me how to make it?"“]
  - +1 System 95-recipes.js „Brought him an island recipe“
  - +1 System 95-recipes.js „Brought him Hedda's recipe“

### Grundhaltungen (Wissenskatalog `relBase`)

- willas>rafa -1 ab Tag 12 „rivals“: A first-year from RARE HALL telling him about rice. In Mama's kitchen. They cook side by side like two cats.
- baylee>rafa +2 ab Tag 5 „friends“: The cook from up the hill. Good worker. Makes a proper breakfast.
- livvie>rafa +2 ab Tag 7 „friends“: He feeds her without it being charity — he says it is practice. She pays him in mending.
- nathan>rafa +2 ab Tag 5 „friends“: The food guy. Nathan told him the empanadas needed salt and he fixed it. Legend.
- wren>rafa +2 ab Tag 20 „friends“: Food appears. She worked out who it was in the third week and drew him a wren on the lid.
- camille>rafa +2 ab Tag 24 „friends“: He feeds her staff of one. She has cried over his soup, once, and he pretended not to see.
- odalys>rafa +2 ab Tag 4 „mentor“: The tall one from Rare Hall who walked in and asked for an apron. She is teaching him everything she knows, fiercely.
- hedda>rafa -1 ab Tag 6 „rivals“: She called his jollof a crime. He cooked her a pot with nothing in it that ever breathed. She said it was acceptable, and has been back for…
- rafa>cas +1 ab Tag 1 „roommates“: Cas describes his cooking aloud as it happens. Rafa has started plating for the commentary.
- rafa>hedda +2 ab Tag 6 „friends“: Loudest critic he has ever had. He reads her leaflets to the end and keeps trying to earn a better word than 'acceptable'.
- rafa>odalys +2 ab Tag 4 „protégé“: Mama gave him a peeler on Day 4 and has been teaching him everything since, at a pitch of fierceness he takes for ordinary.
- rafa>livvie +2 ab Tag 7 „friends“: He cooks for her in the separate pan and calls it testing a recipe.
- rafa>baylee +2 ab Tag 5 „friends“: Half past four in Mama's kitchen: Baylee lifts, Rafa chops, nobody talks.
- rafa>camille +2 ab Tag 24 „friends“: He carries pots up to the infirmary and cooks for the ward even when none of them eats.
- rafa>willas -1 ab Tag 12 „rivals“: Tann claims to make the best rice in the Commons. He is wrong, and it is settled every Sunday.
- rafa>nathan +2 ab Tag 5 „friends“: Best eater on the row: finishes everything, says what was wrong with it.
- rafa>wren +2 ab Tag 20 „friends“: He leaves a covered bowl in the design lab every evening and collects the empty one in the morning.
- rafa>pilar +1 ab Tag 6 „colleagues“: She puts him on every crew list with a tablecloth in it and has stopped asking for a budget, because he always comes in under it.
- cas>rafa +1 ab Tag 1 „roommates“: Rare Hall 103. His roommate fries things at eleven at night on an illegal hotplate, and Cas commentates every one.
- linnea>rafa +2 ab Tag 0 „friends“: She brings Rafa river trout for the Academy kitchen in exchange for honest opinions of his sauces.

Änderungen in Szenen:
- Haltung cas→rafa +1 (Said he did not mind the commentary) — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"And he doesn't mind? The describing?"“]
- Haltung rafa→nathan +1 (Gave him an honest note on the ginger) — `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [wenn follow_nathan]
- Haltung rafa→odalys +1 (She took his onions seriously) — `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“)
- Haltung hedda→rafa +1 (Brought her a tray and asked what she eats first) — Freetime hedda
- Haltung bex→rafa +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung rafa→hedda +2 (Cooked her own recipe exactly as written) — System 95-recipes.js

### Flags rund um Rafael "Rafa" Okonjo (gesetzt → gelesen)

- `chal_rafa_no` ← `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) → nirgends gelesen
- `fd_rev_rafa` ← System 96-market.js → nirgends gelesen
- `rafa_chopped_together` ← `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) → `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“), Freetime rafa
- `rafa_fed_rowan` ← `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), Freetime rafa
- `rafa_knows_table` ← `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) → `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“)
- `rafa_wants_plantain` ← `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) → `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“)
- `rel_rafa_cas` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) → nirgends gelesen
- `wager_isle_rafa_won` ← `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
