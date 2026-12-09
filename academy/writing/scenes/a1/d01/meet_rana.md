---
id: meet_rana
title: Rana auf der Eisentreppe
day: 1
time: "08:00"
block: Fähre (Brücke)
strand: character
duty: optional
covers: [ferry_rana, deck_rana, chat_rana, isle_rana, chal_rana]
status: ok
---

# Rana auf der Eisentreppe

## Kurzfassung
Oben an der Eisentreppe vor dem Steuerhaus sitzt eine Blonde mit zwei Zöpfen und roten Schleifen, sagt „No.“ bevor Rowan etwas fragt, und lässt ihn – wenn er nicht drängt – zwei Stufen tiefer sitzen; sie spricht Abels Witz-Pointe leise mit und sagt, sie sei selbst „a word on a list“ gewesen. Später an Bord oder auf der Insel: schweigend daneben sitzen, Collar-Nieten, Bungalow, Deck (über `answer_rana`); auf der Insel sitzt sie auf dem letzten Felsen der Bucht, nach den Placements redet sie knapp über „Repeating year“ und das Spiel gegen Rowan. Eine Herausforderung vor den Domes lehnt sie immer ab.

## Festgelegt
- Aussehen (Kanon): zwei lange blonde Zöpfe mit großen roten Schleifen, schwarzer Nagellack, abgekaut; grauer Collar mit winzigen Silbernieten in exakt gleichem Abstand. Sitzt so weit weg von allen wie möglich (`rana_x_sits_apart`).
- Name nur „Rana. That's all you get.“ – Nachname kommt hier nicht vor. Rowan lernt sie kennen (`met_rana`) auf jedem Fährpfad, spätestens auf der Insel („You're Vance. They read you out last.“).
- Drängt Rowan mit „everybody else is down there making friends“, ist sie verletzt (`rana_pressed`, Aff −2), die Szene bricht ab; bei Wiederkehr kann Rowan sich knapp entschuldigen (`rana_apologised`, „You said it straight. Most people make a speech.“). Geht Rowan auf ihr Geheiß, warnt sie vor der losen dritten Stufe (`rana_left_first`).
- Ohne Drängen/Weggehen: Abel erzählt im Steuerhaus Witz Nr. 4, Rana sagt „Only the once“ vor ihm (`rana_knew_joke`, Rowan weiß `rana_x_knows_abel_jokes`); „He does one every half-hour.“ Dann kennt sie Rowan als „Vance, R. Bottom of the list, in ink. No jacket.“ (Rana weiß `rowan_x_wildcard`, `rowan_x_no_jacket`) und will das Wort nicht sagen: „I've been a word on a list.“ – und bricht ab (`rana_list_word`, Rowan weiß `rana_x_word_on_list`, nicht welches Wort).
- `chat_rana` (an Bord): Sie beobachtet in Wahrheit ein Spiel zweier Jungen auf dem Vordeck, 30 Fuß tiefer, und liest es aus Kartenrücken und Ellbogen (`rana_x_reads_games`, `rana_3`: kaut Nägel bei fremden Spielen, nicht bei eigenen). Sie mag die Insel, weil sie „far away from everything“ ist (`rana_x_far_away`). Sie wohnt in Bungalow 3, Rowan in 7 („four doors off. Good.“; `rana_x_dorm`, Rana weiß `rowan_x_bungalow7`). Die Nieten hat sie selbst gesetzt: „Four millimeters apart. An awl, and the back of a spoon“, mittlere zuerst; „They said the collar had to be gray. Nobody said it had to be *plain*.“ Nach drei Themen: „That's enough. Don't push it.“ (`chat_rana_done`).
- An Land (Fassung von `chat_rana`): sie schneidet drei Karten nach der Eröffnung, die nicht kam („It was in there. It just didn't come when it was asked.“).
- Insel (`isle_rana`): letzter flacher schwarzer Felsen am Westende der Bucht, bleibt bei Flut trocken. Bungalow 3: eine Mitbewohnerin redet durch Wände (redete zehn Minuten über Kaninchen mit ihrem Laken), die andere hat statt auszupacken einen Stundenplan geschrieben; Rana hat ein Laken um ihr Bett gehängt (`rana_x_hung_sheet`; laut Katalog Inya und Livvie). Vor den Placements: „Domes are at half one. Don't be early.“ Kennt sie das Wort-Gespräch, sagt sie: „They said it. On the Quad, out loud …“.
- Nach den Placements: „'Repeating year.' She read it out like a seat number.“ (`rana_said_repeating`, Rowan weiß `rana_1`: einzige Zurückgestellte des Vorjahrs). Hat Rowan das Placement gegen sie gewonnen, fragt sie, wer ihm gesagt habe, den Locust drei Züge zu halten; sonst „don't tell me it was close“ – bei Lob der Liste erfährt sie, dass Rowans Hände zitterten (`rowan_x_hands_shake`).
- Herausforderung (`chal_rana`): lehnt vor den Placements grundsätzlich ab – „You play a game before your game, you take that one in with you.“ (`chal_rana_no`, `rana_x_no_game_before`).
- Läuft Nathan mit, lobt er ihre roten Schleifen; Baylee bremst ihn (Rana +1 zu Baylee).

## Ton
Stachelig, karg, mit sehr trockener Komik in Ranas Einwortsätzen; die Szene lebt vom Schweigen, das Rowan aushält. Rana trägt sie, jede Wärme kommt verspätet und wird sofort zurückgenommen.

## Offene Fäden
- Welches „Wort auf einer Liste“ Rana war (Zurückstellung) – bleibt hinter ihrer Abwehr.
- Das Laken in Bungalow 3, die Mitbewohnerinnen (Inya, Livvie).
- Rana liest fremde Spiele von oben – künftige Zuschau-Szenen.
- Spiel gegen Rana erst nach den Placements („Ask me another day“).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~2775 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_rana` — 37-bridge.js:357 · ~1143 Wörter
- `deck_rana` — 37-bridge.js:764 · ~16 Wörter
- `chat_rana` — 37-bridge.js:586 · ~943 Wörter
- `isle_rana` — 37-bridge.js:2249 · ~604 Wörter
- `chal_rana` — 46-isle-challenge.js:299 · ~69 Wörter

**Auslöser:**
- Platz `ferry_bridge` (rana) → `ferry_rana`
- aufgerufen von `talkw_rana_post_placement` in Freetime rana
- aufgerufen von `talkw_rana_evening1` in Freetime rana
- aufgerufen von `talkw_rana_day2` in Freetime rana
- aufgerufen von `talkw_rana_day2@duel_terraces` in Freetime rana
- aufgerufen von `talkw_rana_day2@cafeteria` in Freetime rana
- aufgerufen von `talkw_rana_day2@gym` in Freetime rana
- aufgerufen von `talkw_rana_classes` in Freetime rana
- aufgerufen von `talkw_rana_club_fair` in Freetime rana
- aufgerufen von `talkw_rana_bonfire` in Freetime rana
- aufgerufen von `talkw_rana_town` in Freetime rana
- aufgerufen von `talkw_rana_beach` in Freetime rana
- aufgerufen von `talkw_rana_week2` in Freetime rana
- aufgerufen von `talkw_rana_tod` in Freetime rana
- aufgerufen von `talkw_eve_rana_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_rana_evening1` in Freetime eve
- aufgerufen von `talkw_eve_rana_day2` in Freetime eve
- aufgerufen von `talkw_eve_rana_classes` in Freetime eve
- aufgerufen von `talkw_eve_rana_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_rana_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_rana_town` in Freetime eve
- aufgerufen von `talkw_eve_rana_beach` in Freetime eve
- aufgerufen von `talkw_eve_rana_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `deck_known_rana` ← `answer_rana` (Tag 1, „Rana nennt ihr Deck“)
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_rana` ← `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn !(met_rana)]; Freetime rana; +2
- `placement_done` ← `pl_final` (Tag 1, „Rangkarten“)
- `rana_said_repeating` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_rana_done › Option „Sit down on the curb, a few feet a…]

**Entscheidungen des Spielers:**
- `ferry_rana` Auswahl [wenn nicht met_rana › Option „Sit down on the stair, two steps below her, and say nothing…]
  - „"I'm too tired to think of three."“ → Affection rana +2 (Didn't push)
  - „"One, then. Is this step as cold as it feels?"“ → Affection rana +1 (Asked something small)
  - „Go on saying nothing. It is working so far.“ → Rowan erfährt rana_like_8 („Silence that is not pity“); Affection rana +3 (Said nothing at all)
- `ferry_rana` Auswahl [wenn nicht met_rana › Option „"I'm Rowan. I don't mean to bother you. What's your name?"“]
  - „"Then I'll take a lower step. Different step entirely."“ → Affection rana +1 (Stayed anyway)
  - „"Fair enough. Is there anywhere else on this ship a person gets left alone?"“ → Affection rana +1 (Asked where to be alone)
  - „"All right. I'll go."“ → +rana_left_first; Affection rana +1 (Went when told)
- `ferry_rana` Auswahl [wenn nicht met_rana › Option „"Why are you sitting all the way out here by yourself?"“]
  - „"Because it's the quietest place on the ship, and you found it before I did."“ → lernt rana kennen (Rana)
  - „"Because everybody else is down there making friends."“ → lernt rana kennen (Rana); Affection rana -2 (Pushed); +rana_pressed
  - „"You're right. It's none of my business. Sorry."“ → lernt rana kennen (Rana); Affection rana +1 (Backed off)
- `ferry_rana` Auswahl [wenn nicht met_rana]
  - „Sit down on the stair, two steps below her, and say nothing.“
  - „"I'm Rowan. I don't mean to bother you. What's your name?"“ → lernt rana kennen (Rana)
  - „"Why are you sitting all the way out here by yourself?"“
- `ferry_rana` Auswahl [wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first]
  - „"You got there before he did."“
  - „"Is he always like that?"“
  - „Say nothing. Let her see that you heard.“ → Affection rana +1 (Noticed, and let it lie)
- `ferry_rana` Auswahl [wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first]
  - „"Don't what?"“
  - „"Thanks for not saying it."“ → Affection rana +2 (Thanked her plainly)
  - „Nod, once, and leave it shut.“ → Affection rana +2 (Left it shut)
- `ferry_rana` Auswahl [wenn met_rana › wenn nicht !rana_pressed]
  - „"I asked something that wasn't mine to ask. I'm sorry."“ → −rana_pressed; +rana_apologised; Affection rana +1 (Apologized without a speech)
  - „Leave her.“
- `ferry_rana` Auswahl [wenn met_rana › wenn !rana_pressed]
  - „"Do you play? I'm not asking for a game. I just don't know what anybody's running."“ (nur wenn !deck_known_rana)
  - „"Would it be all right if I sat here a while? I won't talk much."“ (nur wenn !chat_rana_done)
  - „"Just seeing whether the stair's still taken."“
  - „Leave her.“
- `deck_rana` Auswahl
  - „"Do you play? I'm not asking for a game. I just don't know what anybody's running."“
  - „Let the cards wait for now.“ → +deck_skipped_rana
- `chat_rana` Auswahl [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „Sit with her for a while a…]
  - „"What are you looking for in those three?"“ → Affection rana +2 (Asked what she was looking for)
  - „Keep quiet.“ → Affection rana +2 (Stayed, and said nothing)
- `chat_rana` Auswahl [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „Sit quietly, and find out …]
  - „"Who's winning?"“ → Rowan erfährt rana_x_reads_games („She can read a game from thirty feet away, off the backs of the cards and the way the pla…“); Affection rana +2 (Asked what she saw)
  - „Keep quiet and watch the same game.“ → Affection rana +2 (Stayed, and said nothing)
- `chat_rana` Auswahl [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Everybody's still gawping…]
  - „"Further away from what?"“ → Rowan erfährt rana_x_far_away („She likes the island because it is far away from everything.“); Affection rana +1 (Asked the real question)
  - „"I still don't quite believe in it."“
- `chat_rana` Auswahl [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Everybody else on this sh…]
  - „"What do you want from it, then?"“ → Rowan erfährt rana_x_far_away („She likes the island because it is far away from everything.“)
  - „"I keep looking because I don't quite believe in it yet."“
- `chat_rana` Auswahl [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Those studs on your colla…]
  - „"Because they're dead level. Whoever did it measured."“ → Rowan erfährt rana_like_2 („Specific, technical praise of a build or a line“); Affection rana +3 (Praised the work, exactly)
  - „"Because I'd like to know whether it's allowed."“ (nur wenn !ABOARD(s)) → Affection rana +1 (Asked about the rule)
  - „"Because I'd like to know whether it's allowed."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0) → rana erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“); Affection rana +1 (Didn't flinch)
- `chat_rana` Auswahl [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3]
  - „Sit with her for a while and say nothing.“ (nur wenn !chat_rana_1 && ASHORE(s)) → +chat_rana_1; Notiz rana: „Will let you sit near her if you say nothing.“
  - „Sit quietly, and find out what she is really looking at.“ (nur wenn !chat_rana_1 && ABOARD(s)) → Rowan erfährt rana_3 („She bites her nails during other people's matches, not her own.“); +chat_rana_1; Notiz rana: „Will let you sit near her if you say nothing.“; Notiz rana: „Follows other people's games from a distance, and bites her nails over them.“
  - „"Everybody's still gawping at the island. You haven't looked at it once."“ (nur wenn !chat_rana_2 && ASHORE(s)) → rana erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“); Rowan erfährt rana_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Livvie.“); Affection rana +2 (Gave her something to say); +chat_rana_…
  - „"Everybody else on this ship is looking at the island. You've got your back to it."“ (nur wenn !chat_rana_2 && ABOARD(s)) → rana erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“); Rowan erfährt rana_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Livvie.“); Affection rana +2 (Gave her something to say); +chat_rana_…
  - „"Those studs on your collar. Did you set them yourself?"“ (nur wenn !chat_rana_3) → +chat_rana_3; Rowan erfährt rana_x_studded_collar („She set the silver studs on her gray collar herself, four millimeters apart, with an awl …“); Notiz rana: „Studded her gray collar herself, four millimeters apart, and will defend it by the rulebo…“
  - „"Do you play? I'm not asking for a game. I just don't know what anybody's running."“ (nur wenn !deck_known_rana)
  - „"I'll leave you to it."“
- `isle_rana` Auswahl [wenn nicht isle_rana_done › wenn nicht placement_done]
  - „"Does the sheet work?"“ → Affection rana +1 (Asked about the sheet)
  - „"You found the one place on the row where nobody can come up behind you."“ → Rowan erfährt rana_x_sits_apart („At the Commons table she sits with her back to the wall, and nobody dares take the seats …“)
  - „Sit down on the next rock along, and say nothing.“ → Affection rana +2 (Took the next rock)
- `isle_rana` Auswahl [wenn nicht isle_rana_done › wenn placement_done]
  - „"Nobody. It was waiting for one thing. I didn't give it the thing."“ (nur wenn s.duels["placement_rana"] === "won") → Affection rana +2 (Talked about the line)
  - „"It wasn't close. Your list did what it was built to do."“ (nur wenn s.duels["placement_rana"] !== "won") → rana erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); Affection rana +2 (Praised the list, not her)
  - „"I'm not going to say anything about any of it."“ → Affection rana +1 (Said nothing about it)
- `isle_rana` Auswahl [wenn nicht isle_rana_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_…]
  - „Challenge Rana to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the rock.“
- `isle_rana` Auswahl [wenn isle_rana_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id…]
  - „Challenge Rana to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her the sea.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt rana_x_sits_apart („At the Commons table she sits with her back to the wall, and nobody dares take the seats …“) — wenn nicht met_rana (`ferry_rana`)
- Rowan erfährt rana_x_bitten_nails („Her black nail polish is chipped from biting.“) — wenn nicht met_rana (`ferry_rana`)
- Rowan erfährt rana_x_knows_abel_jokes („She knows the ferry captain's jokes by heart, pauses included.“) — wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first (`ferry_rana`)
- +rana_knew_joke — wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first (`ferry_rana`)
- lernt rana kennen (Rana) — wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first (`ferry_rana`)
- rana erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“), rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first (`ferry_rana`)
- Rowan erfährt rana_x_word_on_list („She says she has been 'a word on a list' herself, and will not say which.“) — wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first (`ferry_rana`)
- +rana_list_word — wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first (`ferry_rana`)
- Notiz rana: „Sits apart on the bridge stair. Says she has been a word on a list, and stops there.“ — wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first (`ferry_rana`)
- Haltung rana→baylee +1 (Told Nathan to leave her be) — wenn nicht met_rana › wenn follow_nathan && follow_baylee (`ferry_rana`)
- $ferry_talked += 1 — wenn nicht met_rana (`ferry_rana`)
- +rana_came_back — wenn met_rana › wenn !rana_pressed (`ferry_rana`)
- +chat_rana_done — wenn chat_rana_1 && chat_rana_2 && chat_rana_3 (`chat_rana`)
- rana erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht isle_rana_done › wenn !met_rana && !placement_done (`isle_rana`)
- lernt rana kennen (Rana) — wenn nicht isle_rana_done (`isle_rana`)
- Rowan erfährt rana_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Livvie.“) — wenn nicht isle_rana_done › wenn nicht placement_done (`isle_rana`)
- Rowan erfährt rana_x_hung_sheet („She has hung a sheet round her bed in Bungalow 3 to shut her roommates out.“) — wenn nicht isle_rana_done › wenn nicht placement_done (`isle_rana`)
- +rana_said_repeating — wenn nicht isle_rana_done › wenn placement_done (`isle_rana`)
- Rowan erfährt rana_1 („She is the only student of last year's intake who was held back.“) — wenn nicht isle_rana_done › wenn placement_done (`isle_rana`)
- Rowan erfährt rana_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Livvie.“), rana_x_hung_sheet („She has hung a sheet round her bed in Bungalow 3 to shut her roommates out.“) — wenn nicht isle_rana_done › wenn placement_done (`isle_rana`)
- +isle_rana_done — wenn nicht isle_rana_done (`isle_rana`)
- Notiz rana: „Has hung a sheet round her bed in bungalow 3, and sits on the last rock of the cove.“ — wenn nicht isle_rana_done (`isle_rana`)
- Rowan erfährt rana_x_no_game_before („She will not play anybody before a placement: you take that game in with you.“), rana_habit („a muttered 'whatever' to close a subject she cares about“) — wenn nicht !!s.flags[P + "_done"] (`chal_rana`)
- Notiz rana: „Won't play anybody before a placement: says you take that game in with you.“ — wenn nicht !!s.flags[P + "_done"] (`chal_rana`)
- +chal_rana_no — wenn nicht !!s.flags[P + "_done"] (`chal_rana`)
- +chal_rana_no — wenn !!s.flags[P + "_done"] (`chal_rana`)

**Figuren (Anzahl Redezeilen):** rana (109), abel (2), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `rana_knew_joke` → `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- weiß `rana_x_hung_sheet` („She has hung a sheet round her bed in Bungalow 3 to shut her roommate…“) → Freetime rana
- `rana_said_repeating` → `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
<!-- GEN:END -->
