---
id: meet_rana
title: TODO
day: 1
time: "08:00"
block: 
strand: character
duty: optional
covers: [ferry_rana, deck_rana, chat_rana, isle_rana, chal_rana]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~2774 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_rana` — 37-bridge.js:357 · ~1143 Wörter
- `deck_rana` — 37-bridge.js:764 · ~16 Wörter
- `chat_rana` — 37-bridge.js:586 · ~943 Wörter
- `isle_rana` — 37-bridge.js:2241 · ~603 Wörter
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
- `deck_known_rana` ← `answer_rana` (Tag 1)
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `met_rana` ← `placement_call` (Tag 1); `supper_call` (Tag 1); `ferry_arrival` (Tag 1); Freetime rana
- `placement_done` ← `pl_final` (Tag 1)
- `rana_said_repeating` ← `pl_r1_opponents` (Tag 1) [Option „Sit down on the curb, a few feet away, and say nothing.“]

**Entscheidungen des Spielers:**
- `ferry_rana` Auswahl [Option „Sit down on the stair, two steps below her, and say nothing.“]
  - „"I'm too tired to think of three."“ → Affection rana +2 (Didn't push)
  - „"One, then. Is this step as cold as it feels?"“ → Affection rana +1 (Asked something small)
  - „Go on saying nothing. It is working so far.“ → Rowan erfährt rana_like_8 („Silence that is not pity“); Affection rana +3 (Said nothing at all)
- `ferry_rana` Auswahl [Option „"I'm Rowan. I don't mean to bother you. What's your name?"“]
  - „"Then I'll take a lower step. Different step entirely."“ → Affection rana +1 (Stayed anyway)
  - „"Fair enough. Is there anywhere else on this ship a person gets left alone?"“ → Affection rana +1 (Asked where to be alone)
  - „"All right. I'll go."“ → +rana_left_first; Affection rana +1 (Went when told)
- `ferry_rana` Auswahl [Option „"Why are you sitting all the way out here by yourself?"“]
  - „"Because it's the quietest place on the ship, and you found it before I did."“ → lernt rana kennen (Rana)
  - „"Because everybody else is down there making friends."“ → lernt rana kennen (Rana); Affection rana -2 (Pushed); +rana_pressed
  - „"You're right. It's none of my business. Sorry."“ → lernt rana kennen (Rana); Affection rana +1 (Backed off)
- `ferry_rana` Auswahl
  - „Sit down on the stair, two steps below her, and say nothing.“
  - „"I'm Rowan. I don't mean to bother you. What's your name?"“ → lernt rana kennen (Rana)
  - „"Why are you sitting all the way out here by yourself?"“
- `ferry_rana` Auswahl
  - „"You got there before he did."“
  - „"Is he always like that?"“
  - „Say nothing. Let her see that you heard.“ → Affection rana +1 (Noticed, and let it lie)
- `ferry_rana` Auswahl
  - „"Don't what?"“
  - „"Thanks for not saying it."“ → Affection rana +2 (Thanked her plainly)
  - „Nod, once, and leave it shut.“ → Affection rana +2 (Left it shut)
- `ferry_rana` Auswahl
  - „"I asked something that wasn't mine to ask. I'm sorry."“ → −rana_pressed; +rana_apologised; Affection rana +1 (Apologized without a speech)
  - „Leave her.“
- `ferry_rana` Auswahl
  - „"Do you play? I'm not asking for a game. I just don't know what anybody's running."“ (nur wenn !deck_known_rana)
  - „"Would it be all right if I sat here a while? I won't talk much."“ (nur wenn !chat_rana_done)
  - „"Just seeing whether the stair's still taken."“
  - „Leave her.“
- `deck_rana` Auswahl
  - „"Do you play? I'm not asking for a game. I just don't know what anybody's running."“
  - „Let the cards wait for now.“ → +deck_skipped_rana
- `chat_rana` Auswahl [Option „Sit with her for a while and say nothing.“ › wenn !chat_rana_1 && ASHORE(s)]
  - „"What are you looking for in those three?"“ → Affection rana +2 (Asked what she was looking for)
  - „Keep quiet.“ → Affection rana +2 (Stayed, and said nothing)
- `chat_rana` Auswahl [Option „Sit quietly, and find out what she is really looking at.“ › wenn !chat_rana_1 && …]
  - „"Who's winning?"“ → Rowan erfährt rana_x_reads_games („She can read a game from thirty feet away, off the backs of the cards and the way the pla…“); Affection rana +2 (Asked what she saw)
  - „Keep quiet and watch the same game.“ → Affection rana +2 (Stayed, and said nothing)
- `chat_rana` Auswahl [Option „"Everybody's still gawping at the island. You haven't looked at it once."“ › wenn…]
  - „"Further away from what?"“ → Rowan erfährt rana_x_far_away („She likes the island because it is far away from everything.“); Affection rana +1 (Asked the real question)
  - „"I still don't quite believe in it."“
- `chat_rana` Auswahl [Option „"Everybody else on this ship is looking at the island. You've got your back to it…]
  - „"What do you want from it, then?"“ → Rowan erfährt rana_x_far_away („She likes the island because it is far away from everything.“)
  - „"I keep looking because I don't quite believe in it yet."“
- `chat_rana` Auswahl [Option „"Those studs on your collar. Did you set them yourself?"“ › wenn !chat_rana_3]
  - „"Because they're dead level. Whoever did it measured."“ → Rowan erfährt rana_like_2 („Specific, technical praise of a build or a line“); Affection rana +3 (Praised the work, exactly)
  - „"Because I'd like to know whether it's allowed."“ (nur wenn !ABOARD(s)) → Affection rana +1 (Asked about the rule)
  - „"Because I'd like to know whether it's allowed."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0) → rana erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“); Affection rana +1 (Didn't flinch)
- `chat_rana` Auswahl
  - „Sit with her for a while and say nothing.“ (nur wenn !chat_rana_1 && ASHORE(s)) → +chat_rana_1; Notiz rana: „Will let you sit near her if you say nothing.“
  - „Sit quietly, and find out what she is really looking at.“ (nur wenn !chat_rana_1 && ABOARD(s)) → Rowan erfährt rana_3 („She bites her nails during other people's matches, not her own.“); +chat_rana_1; Notiz rana: „Will let you sit near her if you say nothing.“; Notiz rana: „Follows other people's games from a distance, and bites her nails over them.“
  - „"Everybody's still gawping at the island. You haven't looked at it once."“ (nur wenn !chat_rana_2 && ASHORE(s)) → rana erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“); Rowan erfährt rana_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Livvie.“); Affection rana +2 (Gave her something to say); +chat_rana_…
  - „"Everybody else on this ship is looking at the island. You've got your back to it."“ (nur wenn !chat_rana_2 && ABOARD(s)) → rana erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“); Rowan erfährt rana_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Livvie.“); Affection rana +2 (Gave her something to say); +chat_rana_…
  - „"Those studs on your collar. Did you set them yourself?"“ (nur wenn !chat_rana_3) → +chat_rana_3; Rowan erfährt rana_x_studded_collar („She set the silver studs on her gray collar herself, four millimeters apart, with an awl …“); Notiz rana: „Studded her gray collar herself, four millimeters apart, and will defend it by the rulebo…“
  - „"Do you play? I'm not asking for a game. I just don't know what anybody's running."“ (nur wenn !deck_known_rana)
  - „"I'll leave you to it."“
- `isle_rana` Auswahl
  - „"Does the sheet work?"“ → Affection rana +1 (Asked about the sheet)
  - „"You found the one place on the row where nobody can come up behind you."“ → Rowan erfährt rana_x_sits_apart („At the Commons table she sits with her back to the wall, and nobody dares take the seats …“)
  - „Sit down on the next rock along, and say nothing.“ → Affection rana +2 (Took the next rock)
- `isle_rana` Auswahl
  - „"Nobody. It was waiting for one thing. I didn't give it the thing."“ (nur wenn s.duels["placement_rana"] === "won") → Affection rana +2 (Talked about the line)
  - „"It wasn't close. Your list did what it was built to do."“ (nur wenn s.duels["placement_rana"] !== "won") → rana erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); Affection rana +2 (Praised the list, not her)
  - „"I'm not going to say anything about any of it."“ → Affection rana +1 (Said nothing about it)
- `isle_rana` Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Rana to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the rock.“
- `isle_rana` Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Rana to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her the sea.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt rana_x_sits_apart („At the Commons table she sits with her back to the wall, and nobody dares take the seats …“) (`ferry_rana`)
- Rowan erfährt rana_x_bitten_nails („Her black nail polish is chipped from biting.“) (`ferry_rana`)
- Rowan erfährt rana_x_knows_abel_jokes („She knows the ferry captain's jokes by heart, pauses included.“) (`ferry_rana`)
- +rana_knew_joke (`ferry_rana`)
- lernt rana kennen (Rana) (`ferry_rana`)
- rana erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“), rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) (`ferry_rana`)
- Rowan erfährt rana_x_word_on_list („She says she has been 'a word on a list' herself, and will not say which.“) (`ferry_rana`)
- +rana_list_word (`ferry_rana`)
- Notiz rana: „Sits apart on the bridge stair. Says she has been a word on a list, and stops there.“ (`ferry_rana`)
- Haltung rana→baylee +1 (Told Nathan to leave her be) — wenn follow_nathan && follow_baylee (`ferry_rana`)
- $ferry_talked += 1 (`ferry_rana`)
- +rana_came_back (`ferry_rana`)
- +chat_rana_done (`chat_rana`)
- rana erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn !met_rana && !placement_done (`isle_rana`)
- lernt rana kennen (Rana) (`isle_rana`)
- Rowan erfährt rana_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Livvie.“) (`isle_rana`)
- Rowan erfährt rana_x_hung_sheet („She has hung a sheet round her bed in Bungalow 3 to shut her roommates out.“) (`isle_rana`)
- +rana_said_repeating (`isle_rana`)
- Rowan erfährt rana_1 („She is the only student of last year's intake who was held back.“) (`isle_rana`)
- Rowan erfährt rana_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Livvie.“), rana_x_hung_sheet („She has hung a sheet round her bed in Bungalow 3 to shut her roommates out.“) (`isle_rana`)
- +isle_rana_done (`isle_rana`)
- Notiz rana: „Has hung a sheet round her bed in bungalow 3, and sits on the last rock of the cove.“ (`isle_rana`)
- Rowan erfährt rana_x_no_game_before („She will not play anybody before a placement: you take that game in with you.“), rana_habit („a muttered 'whatever' to close a subject she cares about“) (`chal_rana`)
- Notiz rana: „Won't play anybody before a placement: says you take that game in with you.“ (`chal_rana`)
- +chal_rana_no (`chal_rana`)

**Figuren (Anzahl Redezeilen):** rana (109), abel (2), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `rana_knew_joke` → `ferry_abel` (Tag 1)
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- weiß `rana_x_hung_sheet` („She has hung a sheet round her bed in Bungalow 3 to shut her roommate…“) → Freetime rana
- `rana_said_repeating` → `pl_r1_opponents` (Tag 1)
<!-- GEN:END -->
