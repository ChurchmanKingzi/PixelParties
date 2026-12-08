---
id: junho
kind: profile
---

# Park Jun-ho — Profil

> Grundlage: Bibel `cast.CAST.junho` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 18 J. · m · GD · rare R102 · Deck „Patch Notes (Creature toolbox; Garius trades placeholders for finished cards)“ · nicht romanceable

### Auftritte in erzählten Szenen (10)

- Tag 1 13:56 · `pl_r1_watch` (spine/optional, 3 Zeilen) — Während Rowan wartet, spielen an den anderen neunzehn Tischen noch alle Paarungen der Runde 1. Er kann jedem Tisch zusehen (plw1) und, sobald ein Spiel vorbei …
- Tag 1 · `meet_junho` (character/optional, 94 Zeilen) — Am Fenster der Lounge nennt Jun-ho Rowan „the edge case“: die Plakette „WINNER STAYS“ sei an diesem Morgen auf vier Arten gelesen worden, und er schreibt sie u…
- Tag 2 09:00 · `or_hall` (spine/mandatory, 7 Zeilen) — Rowan wählt einen Platz (bei den Commons, vorn an der Grube, am Gang bei Fiona oder hinten) und erlebt die Orientation in fünf Teilen:
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `pl_r2_watch`, `pl_r3_watch`, `or_tour_rare_tower_talks`, `mn_background`, `mn_film`, `umb_noor_note`

### Kennenlernen (`met_junho`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_junho` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“), `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“), `mn_background` (Tag 11, „Jun-ho, Mikoto, Fiona und Sammy im Publikum“), Freetime junho

### Was Rowan über Park Jun-ho erfahren kann (55 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `junho_habit` [habit] announcing a small change in his own behavior as a numbered 'patch' — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“); Freetime junho
- `junho_x_anime` [hobby] He watches the anime about making anime and keeps a list of small improvements for each episode. — *möglich*: Freetime bex [wenn !!s.vars && s.vars.bxr_who === id && s.vars.bxr_k === key]
- `junho_x_bad_volleyball` [skill] He is terrible at volleyball, and stayed to the end anyway. — *möglich*: Freetime junho [Option „"Want to play? Four centimeters and all."“]
- `junho_x_board_ambition` [plan] Asked whether he worked for the ladder board, he said 'not yet', and does not know why. — *möglich*: Freetime junho [wenn s.day === d]
- `junho_x_board_index` [plan] He is drafting a surname index for the ladder board. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“); Freetime junho [Option „"How's the index?"“]; Freetime junho; Freetime junho [Option „"Can I see the index?"“]; Freetime junho [wenn s.day === d]
- `junho_x_dorm` [history] He lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `junho_x_eloise_banner` [relation] He watched Eloise paint the theater banner and admits that her crooked letters work. — *möglich*: Freetime junho [Option „"You like the way she paints."“]
- `junho_x_eloise_no_notes` [relation, tief] He looked at Eloise's painting for a long time and, for once, had no notes. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"A painter down the bench says a boy put the lids back on all her jars.…]; `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"Eloise says a boy on the ferry put the lids back on all her jars."“ › …]
- `junho_x_five_versions` [habit] He keeps five boxed versions of his deck: the current one, and four old ones to see how far it has come. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“)
- `junho_x_game_design` [history] He studies Game Design. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“); Freetime junho
- `junho_x_never_bottom` [history] He has never been at the bottom of a list, and thinks it sounds restful. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"I'll be easy to find. Start at the bottom."“]
- `junho_x_notes_games` [habit] He notes every turn of a game on his tablet and goes over it afterward. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“); `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn s.vars.or_seat === k › Option „"Do you note everything?"“]
- `junho_x_rare_hall` [history] He lives in Rare Hall, room 102. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“)
- `junho_x_roommate_teobalt` [relation] His roommate is Teobalt Fullington. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"Room one-oh-two. Do you know who you're sharing with?"“ › wenn !chat_j…]; `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“)
- `junho_x_rooms_with_teobalt` [relation] He shares a room in Rare Hall with Teobalt Fullington. — *möglich*: `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); Freetime teobalt; Freetime teobalt [Option „"How's the room document?"“ › wenn !!(s.flags || {})[k]]; Freetime junho [Option „"You beat your own roommate. How's the room?"“]
- `junho_x_tidied_brushes` [relation] He tidied Eloise's brushes by size in Card Design without asking; she put them back. — *möglich*: Freetime eloise [wenn s.day === d]
- `junho_x_unopened_booster` [habit] He bought two hundred labels and one booster in town, and will not open the booster until he knows what he is testing. — *möglich*: Freetime junho [Option „"Did you buy anything?"“]
- `junho_1` [trait] He rebalances the common-room cube every week and posts the changes. — **offen**
- `junho_2` [trait] His sleeves are color-coded by what the card does, and he will explain the system. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"Five identical boxes. How do you tell them apart?"“ › wenn !chat_junho…]
- `junho_3` [trait] He and his roommate keep a shared sheet on the door headed ROOM — PATCH NOTES. — *möglich*: `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); Freetime teobalt [Option „"How's the room document?"“ › wenn !!(s.flags || {})[k]]; Freetime junho [Option „"You beat your own roommate. How's the room?"“]
- `junho_4` [trait] He announces changes to his own behavior as numbered patches, sincerely. — *möglich*: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn junho_v5]; Freetime junho; Freetime junho [Option „"Next time, stay past the logs."“]
- `junho_5` [trait] He cannot leave a thing that is ninety-nine per cent right alone. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"I've been called worse today. What are you doing to it?"“]; `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“); Freetime junho; Freetime felix
- `junho_6` [trait] He is from a huge capital city, where his mother runs a cram school and his report cards were read aloud at dinner. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „Ask about his notes.“ › wenn !chat_junho_2 && (FMET("junho")(s) || isle…]
- `junho_7` [trait] He has redrawn the same card of his own forty times and has never submitted it. — **offen**
- `junho_8` [trait] He gives people feedback because he believes it is the kindest thing one person can do for another. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „Ask about his notes.“ › wenn !chat_junho_2 && (FMET("junho")(s) || isle…]; `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Sieg]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“); Freetime teobalt; Freetime junho; +2
- `junho_9` [trait] He does not know how to tell whether someone likes him as he is, and would like to. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"Room one-oh-two. Do you know who you're sharing with?"“ › wenn !chat_j…]
- `junho_x_rota_joke` [trait] He signed Teobalt's sun-cream rota in the wrong column on purpose, as a joke: his first, he says. — *möglich*: Freetime junho
- `junho_x_capped_jars` [event] On the ferry he quietly put the lids back on all of Eloise's paint jars. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"A painter down the bench says a boy put the lids back on all her jars.…]; `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"Eloise says a boy on the ferry put the lids back on all her jars."“ › …]; `meet_eloise` (Tag 1, „Eloise malt den Salon“) [wenn met_junho]; Freetime eloise [wenn !!(s.flags || {})[k]]
- `junho_x_counted_logs` [event] He went to the Bonfire Mixer, counted the logs (fourteen) and left; he has a patch scheduled: 'stay past the logs'. — *möglich*: Freetime junho; Freetime junho [Option „"Next time, stay past the logs."“]
- `junho_x_design_guild` [event] He joined the Design Guild at the Club Fair and redid their sign-up sheet. — *möglich*: Freetime junho
- `junho_x_ladder_minutes` [event] He timed the Ladder explanations on Orientation morning: twenty-six minutes in three pieces. The board explains it in one look, if you already understand it. — *möglich*: `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn s.vars.or_seat === k › Option „"If you already understand it."“]; `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn s.vars.or_seat === k › Option „"You counted the dark?"“]
- `junho_x_napkin_redesign` [event] In Card Design, Chuck redesigned Jun-ho's first card on a napkin in front of everybody; he said 'thank you, that's correct' and did not speak until lunch. — *möglich*: Freetime mikoto [wenn s.day === d]; Freetime junho [wenn s.day === d]; Freetime junho [Option „"What did the napkin change?"“ › wenn s.day === d]
- `junho_x_placement` [event] He went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); Freetime teobalt; Freetime junho; Freetime rafa
- `junho_x_placement_r1` [event] He lost to Eberhart in his first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); Freetime junho
- `junho_x_placement_r2` [event] He beat Rafa in his second placement game. — *möglich*: `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“); Freetime junho
- `junho_x_rewrote_plate` [event] On the ferry he rewrote the card table's "winner stays" plate, unasked. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“)
- `junho_x_room_doc` [event] Before meeting his roommate he drafted a shared document for their room, headings only. — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"Room one-oh-two. Do you know who you're sharing with?"“ › wenn !chat_j…]; `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“)
- `junho_x_legible_unkind` [opinion] He is beginning to think a perfectly legible ladder board might be an unkind one. — *möglich*: Freetime junho [Option „"You'd be good at running the board."“]
- `junho_want` [want, tief] To make one card he can call finished — and to be liked in his current version. — **offen**
- `junho_fear` [fear, tief] That 'good enough' is something other people are allowed to be and he is not. — **offen**
- `junho_like_1` [like] Being asked for feedback — **offen**
- `junho_like_2` [like] Being given feedback, specific and kind — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"'Whoever has waited longest.' Who decides that? Nobody queues at a car…]; Freetime junho [Option „"You watch everybody. What did you think of my games?"“]
- `junho_like_3` [like] Clean systems, labeled boxes — *möglich*: Freetime junho [Option „"Did you buy anything?"“]
- `junho_like_4` [like] Someone saying 'this is finished' and meaning it — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"It's good. I'd call that finished."“]; Freetime junho [Option „"Then leave it there."“]
- `junho_like_5` [like] Design talk at length — **offen**
- `junho_like_6` [like] Being told plainly when he has hurt someone — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „Ask about his notes.“ › wenn !chat_junho_2 && (FMET("junho")(s) || isle…]
- `junho_like_7` [like] Barley tea, sharp pencils — **offen**
- `junho_dislike_1` [dislike] Sloppy templating — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"Want a hand? I'll label the rest for you."“]
- `junho_dislike_2` [dislike] 'It's fine, leave it' — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"Room one-oh-two. Do you know who you're sharing with?"“ › wenn !chat_j…]; Freetime junho [Option „"It's fine, leave it. Nobody needs an index."“]
- `junho_dislike_3` [dislike] Sarcasm he has to decode — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „Ask about his notes.“ › wenn !chat_junho_2 && (FMET("junho")(s) || isle…]; Freetime junho [Option „"Oh, great. A board review in the dark. Just what I needed."“]; Freetime junho [Option „"You'd be good at running the board."“ › Option „"You sound like my aun…]
- `junho_dislike_4` [dislike] Being called a robot — *möglich*: Freetime junho [Option „"Do you ever switch off? You're like a robot."“]; Freetime junho [Option „"You made a joke."“ › Option „"See? You're not such a robot after all."“]
- `junho_dislike_5` [dislike] Unlabeled things — *möglich*: `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"Five identical boxes. How do you tell them apart?"“ › wenn !chat_junho…]
- `junho_dislike_6` [dislike] His mother's Sunday call — *möglich*: Freetime junho [Option „"Who's climbing, by the sheet?"“ › Option „"Send your mom the sheet. Sh…]
- `junho_secret` [secret, tief] Park Jun-ho is the only son of Park Min-seo, who owns and runs a cram school in the busiest tutoring district of a huge capital city, and of a father who signs the checks. He was raised on the principle that love is attention to error: a score of ninety-nine produced a calm, thorough conversation about the one. He has taken the lesson to heart with total sincerity. He believes that telling someone how they might be better is the highest form of regard, applies it first and most mercilessly to himself, and is honestly puzzled when a friend to whom he has given three thoughtful notes on their laugh stops sitting with him. The 'patch notes' are not a joke. They are how he tries: 'v1.4 — will ask before giving feedback. v1.5 — will wait for the answer.' Wound: he has never been told that something he made was finished. Contradiction: a boy who would rebalance a friendship has the steadiest loyalty in the year — he simply expresses it as a changelog. He is a seriously good designer, the most rigorous in the first year, with an instinct for where a card is unfair that even Chuck respects, and a private folder containing forty versions of one card of his own that he cannot bring himself to hand in. Chuck's maxim — 'not balanced: FAIR' — is the first thing anyone has said to him that he cannot patch, and it has been bothering him since week one.
He rooms with Teobalt Fullington in what is either the best-run room on the island or a small bureaucracy. He idolizes Wren Ishikawa, studies Octavia Sterling's Hell Circles as scripture, and cannot stop looking at Eloise Lafayette's canvases, which break every rule he owns and are obviously right. Maisie Voltage brings him broken things to be precise about.
Plot use: he reads rules text the way Noor reads the Charter. Shown one of the unprinted Cosmic Depths cards he will say, at once and with distress, that the card is 'not balanced against anything — it isn't costed in our numbers at all; it's as if it were designed for a different game and translated'. Asked by the thing {H=@near?on the steps of|in} bungalow 7 to improve it, he tried, and it thanked him gravely for 'the patch'. After the first collapse he does what he always does with something broken: he starts a document. It is titled 'Known Issues' and it is one of the clearest records of the term. — **offen**
- `junho_deck` [deck] Plays Patch Notes (Creature toolbox; Garius trades placeholders for finished cards). — **offen**

### Was Park Jun-ho über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“)
- `rowan_x_ferry_table` How his game at the ferry lounge table went (against Inya or Gideon, won or lost). — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Niederlage]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Niederlage]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_checks_pocket` He keeps touching the deck in his pocket, as if checking it is still there. — `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"Go on."“]
- `teobalt_x_clipboard` He carries a clipboard. — `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"Room one-oh-two. Do you know who you're sharing with?"“ › we…]
- `teobalt_x_gold_column` He keeps a column in gold ink about Freddie's swims, her times and her facts; he says it is for safety. — `tf_advice` (Tag 4–5, „Plan für einen Zufall“) [wenn tf_silent]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime junho
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — Freetime junho [Option „"You watch everybody. What did you think of my games?"“]
- `eloise_x_theater_banner` She painted the theater club's banner at the Club Fair instead of joining anything; her letters are not level. — Freetime junho
- `teobalt_x_bonfire_on_time` He was moved that the Commons bonfire ran to schedule within four minutes without a rota. — Freetime junho [wenn s.day === d]
- `mikoto_x_skeleton_sleeves` He bought sleeves with skeletons on them in town and asked three times whether they were tournament-legal. — Freetime junho

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("junho", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (58):
  - +1 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Counted with him“ [Option „"Four ways? I only counted two."“ › wenn rowan_singled_out]
  - +3 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Gave a specific note“ [Option „"'Whoever has waited longest.' Who decides that? Nobody queues at a car…]
  - +1 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Read it properly“ [Option „"It's clear. I'd have known where I stood."“]
  - +2 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Said 'finished'“ [Option „"It's good. I'd call that finished."“]
  - +2 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Took the note“ [Option „"Go on."“ › Option „"It was useful. I just thought nobody had noticed."“]
  - +2 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Told him which line“ [Option „"Go on."“ › Option „"The part where you counted. Eight."“]
  - +1 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Was told plainly“ [Option „"Not today. I've had enough notes for one morning."“]
  - +3 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Found the fault“ [Option „"Five identical boxes. How do you tell them apart?"“ › wenn !chat_junho…]
  - +1 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Liked the system“ [Option „"Five identical boxes. How do you tell them apart?"“ › wenn !chat_junho…]
  - +2 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Asked the real question“ [Option „Ask about his notes.“ › wenn !chat_junho_2 && (FMET("junho")(s) || isle…]
  - +3 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Gave him a note“ [Option „Ask about his notes.“ › wenn !chat_junho_2 && (FMET("junho")(s) || isle…]
  - +1 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Promised to say“ [Option „Ask about his notes.“ › wenn !chat_junho_2 && (FMET("junho")(s) || isle…]
  - +2 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Asked for the headings“ [Option „"Room one-oh-two. Do you know who you're sharing with?"“ › wenn !chat_j…]
  - +2 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Brought good news“ [Option „"Room one-oh-two. Do you know who you're sharing with?"“ › wenn !chat_j…]
  - +1 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Thought of version zero“ [Option „"Room one-oh-two. Do you know who you're sharing with?"“ › wenn !chat_j…]
  - +2 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Argued with the design“ [Option „"Maybe making you look is the point."“]
  - +2 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Let him see under the joke“ [Option „"I'll be easy to find. Start at the bottom."“]
  - +1 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Saved the boxes“ [Option „"Your boxes are six inches from a fountain."“]
  - +1 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Beat the current version“ [Sieg]
  - +1 `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) „Took a note well“ [Niederlage]
  - +1 `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) „Noticed the same thing he did“ [wenn s.vars.or_seat === k › Option „"So did I."“]
  - +1 `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) „Finished his thought better than he had“ [wenn s.vars.or_seat === k › Option „"If you already understand it."“]
  - -2 Freetime junho „Called him a robot“ [Option „"Do you ever switch off? You're like a robot."“]
  - +1 Freetime junho „Asked after the index“ [Option „"How's the index?"“]
  - +2 Freetime junho „Asked him for feedback“ [Option „"You watch everybody. What did you think of my games?"“]
  - +1 Freetime junho „Asked about the room“ [Option „"You beat your own roommate. How's the room?"“]
  - +2 Freetime junho „Told him it was finished“ [Option „"Then leave it there."“]
  - +1 Freetime junho „Gave him a design principle“ [Option „"What does half asleep need?"“]
  - -1 Freetime junho „Used sarcasm on him“ [Option „"Oh, great. A board review in the dark. Just what I needed."“]
  - +1 Freetime junho „Looked at the index properly“ [Option „"Can I see the index?"“]
  - -1 Freetime junho „Said it's fine, leave it“ [Option „"It's fine, leave it. Nobody needs an index."“]
  - -1 Freetime junho „Said it was perfect already“ [Option „"Cute is a compliment, Jun-ho."“ › Option „"Honestly, it's perfect alre…]
  - -1 Freetime junho „Said sleeves are sleeves“ [Option „"Just grab whatever's cheapest. Sleeves are sleeves."“]
  - +2 Freetime junho „Held the stack level for me“ [Option „Hold one stack level while he measures the other.“]
  - +1 Freetime junho „Asked about the sleeves“ [Option „"Which ones are you getting?"“]
  - +1 Freetime junho „Asked about the undecided box“ [Option „"What goes in 'undecided'?"“]
  - -1 Freetime junho „Stacked my row“ [Option „Stack the boxes for him so they're out of the way.“]
  - +2 Freetime junho „Carried a box for me“ [Option „Carry a box in for him.“]
  - +2 Freetime junho „Played a game with the button“ [Option „"Play one with me, button and all."“]
  - +1 Freetime junho „Asked about the quorum“ [Option „"Who's the quorum?"“]
  - -1 Freetime junho „Said to throw them out“ [Option „"Just throw out the broken ones."“]
  - -1 Freetime junho „Told me to stop planning“ [Option „"It's nearly ten. Stop planning and relax."“]
  - +2 Freetime junho „Asked for my patch report“ [Option „"Patch report for today?"“]
  - +1 Freetime junho „Asked about the timetable“ [Option „"Which version of the timetable is right?"“]
  - +1 Freetime junho „Asked about the napkin“ [Option „"What did the napkin change?"“ › wenn s.day === d]
  - +1 Freetime junho „Explained presence“ [Option „"Presence just means staying."“ › wenn s.day === d]
  - +1 Freetime junho „Encouraged the patch“ [Option „"Thanking people first is a good patch."“]
  - -1 Freetime junho „Teased me about the painter“ [Option „"You like the way she paints."“ › Option „"You talk about her banner a …]
  - +1 Freetime junho „Asked what else he would join“ [Option „"Which club would you join, if not design?"“]
  - -1 Freetime junho „Said good enough would do“ [Option „"What does the Design Guild actually do?"“ › Option „"Just bring someth…]
  - +1 Freetime junho „Told him to stay past the logs“ [Option „"Next time, stay past the logs."“]
  - +1 Freetime junho „Gave him a good note“ [Option „"Leave the charm alone."“]
  - +2 Freetime junho „Got him to play, flaw and all“ [Option „"Want to play? Four centimeters and all."“]
  - -1 Freetime junho „Said I wasn't such a robot“ [Option „"You made a joke."“ › Option „"See? You're not such a robot after all."“]
  - +2 Freetime junho „Tested his good morning“ [Option „"Go on, then. Say it."“]
  - -1 Freetime junho „Said people can hear the punctuation“ [Option „"Go on, then. Say it."“ › Option „"Maybe a bit less full stop. People c…]
  - -1 Freetime junho „Made a joke I couldn't decode“ [Option „"You'd be good at running the board."“ › Option „"You sound like my aun…]
  - -1 Freetime junho „Brought up my mother“ [Option „"Who's climbing, by the sheet?"“ › Option „"Send your mom the sheet. Sh…]

### Grundhaltungen (Wissenskatalog `relBase`)

- chuck>junho +2 ab Tag 4 „mentor“: The boy can find the unfair card on any table in ten seconds. Chuck is trying to teach him that fair is not the same as even.
- livvie>junho -1 ab Tag 5 „rivals“: He corrects her costs and is usually right. She would like to beat him in the Design Contest by exactly one place.
- teobalt>junho +1 ab Tag 1 „roommates“: Rare Hall 102. The best-run room on the island: a shared sheet on the door headed ROOM — PATCH NOTES, now on version nine. Beat him in the …
- octavia>junho +2 ab Tag 15 „mentor“: A first-year who read her design properly. She gave him forty minutes, which is unheard of.
- wren>junho +2 ab Tag 6 „mentor“: The most rigorous first-year she has seen. She is trying to get him to hand something in.
- felix>junho +2 ab Tag 8 „friends“: Sends back sketches with numbered corrections. Felix draws the corrections as little Creatures in the margin.
- ashdown>junho +2 ab Tag 10 „friends“: The one student who asked what the pieces meant before asking what they did.
- maisie>junho +2 ab Tag 8 „friends“: Brings him broken things to be precise about, and built him a stylus holder he did not ask for.
- eloise>junho +2 ab Tag 6 „friends“: The neat one tells her what time it is and puts the lids back on. She has painted him once, very straight.
- junho>teobalt +1 ab Tag 1 „roommates“: Teobalt accepts feedback in writing and returns it numbered. Jun-ho has never been so content. Jun-ho beat him in the placements and was to…
- junho>maisie +2 ab Tag 8 „friends“: Her tolerances are appalling and everything she makes works. He has started a document about it.
- junho>eloise +2 ab Tag 6 „friends“: Her canvases break every rule he owns and are obviously right. He tidies her brushes and has no patch for it.
- junho>wren +2 ab Tag 6 „protégé“: The designer he came here to learn from. She told him one of his cards was 'correct and dead', and he has thought about it every day.
- junho>octavia +2 ab Tag 15 „protégé“: He has diagrammed Hell Circles card by card and asked her three questions she had to think about.
- junho>livvie -1 ab Tag 5 „rivals“: Her receipt-back sketches are unbalanced and better than his finished cards. He has told her both halves of that.
- junho>chuck +2 ab Tag 4 „protégé“: 'Not balanced — fair.' It is the first note anyone has given him that he cannot implement.
- junho>ashdown +2 ab Tag 10 „friends“: He asked her what the relics in her deck had been before they were cards. She answered for an hour, and he took notes without a single corr…
- junho>felix +2 ab Tag 8 „friends“: Felix illustrates his prototypes and ignores every note on color.
- junho>tariq +2 ab Tag 6 „protégé“: Tariq can find any card's first draft in under a minute. Jun-ho has asked him how the system works and received a forty-minute answer.
- tariq>junho +2 ab Tag 6 „mentor“: A first-year who reads the errata files for pleasure. Tariq sets him puzzles from the rejected-design boxes.

Änderungen in Szenen:
- Haltung junho→teobalt +1 (Heard his roommate works on paper) — `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"Room one-oh-two. Do you know who you're sharing wi…]
- Haltung junho→teobalt +2 (Answered his room document with eleven numbered comments) — `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“)
- Haltung teobalt→junho +1 (Corrected his room document, mostly rightly) — `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“)
- Haltung bex→junho +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→junho +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→junho +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→junho +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→junho +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→junho +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→junho +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]

### Flags rund um Park Jun-ho (gesetzt → gelesen)

- `chal_junho_no` ← `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) → nirgends gelesen
- `junho_v5` ← `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“), Freetime junho
- `rel_junho_teobalt` ← `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“), `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“), `tf_advice` (Tag 4–5, „Plan für einen Zufall“) → `tf_advice` (Tag 4–5, „Plan für einen Zufall“), Freetime teobalt

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
