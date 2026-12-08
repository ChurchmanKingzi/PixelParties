---
id: meet_victoria
title: TODO
day: 1
time: "08:00"
block: 
strand: character
duty: optional
covers: [ferry_victoria, deck_victoria, chat_victoria, isle_victoria, chal_victoria]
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

**Code-Szenen** (5, zusammen ~3743 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_victoria` — 35-stern-a.js:926 · ~1085 Wörter
- `deck_victoria` — 35-stern-a.js:1335 · ~393 Wörter
- `chat_victoria` — 35-stern-a.js:1080 · ~1494 Wörter
- `isle_victoria` — 35-stern-a.js:1771 · ~541 Wörter
- `chal_victoria` — 46-isle-challenge.js:522 · ~230 Wörter

**Auslöser:**
- Platz `ferry_stern` (victoria) → `ferry_victoria`
- aufgerufen von `talkw_victoria_post_placement` in Freetime victoria
- aufgerufen von `talkw_victoria_evening1` in Freetime victoria
- aufgerufen von `talkw_victoria_day2` in Freetime victoria
- aufgerufen von `talkw_victoria_day2@cafeteria` in Freetime victoria
- aufgerufen von `talkw_victoria_day2@boutique` in Freetime victoria
- aufgerufen von `talkw_victoria_classes` in Freetime victoria
- aufgerufen von `talkw_victoria_club_fair` in Freetime victoria
- aufgerufen von `talkw_victoria_bonfire` in Freetime victoria
- aufgerufen von `talkw_victoria_town` in Freetime victoria
- aufgerufen von `talkw_victoria_beach` in Freetime victoria
- aufgerufen von `talkw_victoria_week2` in Freetime victoria
- aufgerufen von `talkw_eve_victoria_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_victoria_evening1` in Freetime eve
- aufgerufen von `talkw_eve_victoria_day2` in Freetime eve
- aufgerufen von `talkw_eve_victoria_classes` in Freetime eve
- aufgerufen von `talkw_eve_victoria_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_victoria_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_victoria_town` in Freetime eve
- aufgerufen von `talkw_eve_victoria_beach` in Freetime eve
- aufgerufen von `talkw_eve_victoria_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `met_victoria` ← `ferry_arrival` (Tag 1); Freetime victoria; `rl_start` (Tag 2) [wenn KN(s, id) === n]
- `placement_done` ← `pl_final` (Tag 1)
- `placement_won` ← `placement_r3` (Tag 1) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `ferry_victoria` Auswahl [Option „"Hey, you, in the lace! What's the story with the parasol? Does it come with the …]
  - „"I'm sorry. That was too much at once. What is the parasol for?"“ → Rowan erfährt victoria_x_parasol („She carries a lace parasol for the sun, and in case the sea tries anything.“); +victoria_parasol; Notiz victoria: „The parasol is for the sun, and in case the sea tries anything.“
  - „"I'm sorry. I'm Rowan. May I sit down?"“ → +victoria_knows_name
- `ferry_victoria` Auswahl
  - „"Excuse me. I'm Rowan. Is it all right if I sit with you for a moment? I won't talk much."“ → Rowan erfährt victoria_x_practices_jokes („She practices jokes, because she has been told that she does not make them.“); Affection victoria +3 (Asked her plainly); +victoria_plain; +victoria_knows_name
  - „"Is that for the sun, or in case the sea tries anything?"“ → Rowan erfährt victoria_x_parasol („She carries a lace parasol for the sun, and in case the sea tries anything.“); Affection victoria +1 (Waited for her answer); +victoria_parasol; Notiz victoria: „The parasol is for the sun, and in case the sea tries anything…
  - „"Hey, you, in the lace! What's the story with the parasol? Does it come with the dress, or is it an upgrade?"“ → Rowan erfährt victoria_dislike_6 („Being hurried“); Affection victoria -1 (Hurried her); +victoria_hurried
- `ferry_victoria` Auswahl
  - „"No. Mine doesn't say either."“ → Affection victoria +2 (Said he did not know)
  - „"I'd guess somebody meets us and tells us where to go. But that's a guess."“ → Affection victoria +1 (Labeled his guess)
  - „"It'll all be organized. Don't worry about it."“ → Rowan erfährt victoria_dislike_7 („Anyone lying to her 'to be kind'“); Affection victoria -1 (Called a guess a fact)
- `ferry_victoria` Auswahl
  - „"Does a number help?"“
  - „"The second floor. Then you might get a view of something."“ → Rowan erfährt victoria_10 („She has never been asked what she wants, only what she needs.“); Affection victoria +1 (Gave her something to want)
- `ferry_victoria` Auswahl
  - „"May I ask you something? One thing at a time."“ (nur wenn !chat_victoria_done)
  - „Sit beside her, watch the wake, and say nothing at all.“ (nur wenn !victoria_sat) → Rowan erfährt victoria_like_4 („Quiet, benches, fountains, soft cloth“); Affection victoria +2 (Sat without talking); +victoria_sat
  - „"Would you play a game with me at some point? I'd like to see how you play."“ (nur wenn !victoria_game_after_docks) → Rowan erfährt victoria_dislike_3 („Noise, crowds, flickering light“); +victoria_game_after_docks
  - „Let her be.“
- `deck_victoria` Auswahl
  - „"The ribbons, the lace, the parasol. Is the deck pretty things? Birds and butterflies and healers?"“ → Affection victoria +3 (Understood her deck)
  - „"Which cards do you play, Victoria? I'd like to hear how you choose."“
  - „Let the cards wait for now.“ → +deck_skipped_victoria
- `deck_victoria` Auswahl
  - „"The Golden Apple is the best card in it. Borrowing a Hero is a real play."“ → Affection victoria +1 (Was kind about the Apple)
  - „"And the Moonlight Butterfly? I'd have cut it. I suspect that's the wrong thing to say."“ → Affection victoria +1 (Asked about the picture)
- `chat_victoria` Auswahl [Option „"What are you looking at? If it's all right to ask."“ › wenn !chat_victoria_1 && …]
  - „"Has it decided yet?"“
  - „Look where she is looking.“ → Affection victoria +1 (Looked where she looked)
  - „"There! I think it just did. Did you see?"“ → Rowan erfährt victoria_dislike_7 („Anyone lying to her 'to be kind'“); Affection victoria -1 (Said it had decided); +chat_victoria_cold_1
- `chat_victoria` Auswahl [Option „"What are you looking at? If it's all right to ask."“ › wenn !chat_victoria_1 && …]
  - „"A screen, mostly. Card games. Other people's hands, for hours."“
  - „"A dryer door. I worked in a laundromat."“ → victoria erfährt von Rowan rowan_x_laundromat_work („He folds sheets at his Aunt Dee's laundromat.“)
- `chat_victoria` Auswahl [Option „"What are you looking at, out there? If it's all right to ask."“ › wenn !chat_vic…]
  - „"Has it decided yet?"“
  - „"There, I think it just went. Did you see it?"“ → Rowan erfährt victoria_dislike_7 („Anyone lying to her 'to be kind'“); Affection victoria -1 (Said it had decided); +chat_victoria_cold_1
  - „"I'm looking at it too. All I can see is foam."“ → Affection victoria +1 (Looked where she looked)
- `chat_victoria` Auswahl [Option „"What are you looking at, out there? If it's all right to ask."“ › wenn !chat_vic…]
  - „"A screen, mostly. Card games. Other people's hands, for hours."“
  - „"A dryer door. I worked in a laundromat."“ → victoria erfährt von Rowan rowan_x_laundromat_work („He folds sheets at his Aunt Dee's laundromat.“)
- `chat_victoria` Auswahl [Option „Ask about her sister.“ › wenn !chat_victoria_2 && victoria_said_sister]
  - „"I hope not too."“
  - „"Was it her idea, you coming here?"“ → Rowan erfährt victoria_x_refused_lunch („She was not meant to come to the Academy, and refused luncheon for nine days until she wa…“); Rowan erfährt victoria_habit („referring to what 'a lady' does or does not do, as a rule she is consulting rather than a…“);…
  - „"It's good she's here, then. You won't have to manage on your own."“ → Affection victoria -1 (Thought I could not manage); +chat_victoria_cold_2
- `chat_victoria` Auswahl [Option „"The ribbons. Are they chosen, or do they just match?"“ › wenn !chat_victoria_3]
  - „"What happens if it's the wrong color?"“
  - „"That's a good system. I never know what day it is."“ → Affection victoria +1 (Took her system seriously)
- `chat_victoria` Auswahl [Option „"The parasol. Do you ever put it down?"“ › wenn !chat_victoria_4 && !victoria_par…]
  - „"Has the island tried anything?"“
  - „"There are roofs here, you know."“
- `chat_victoria` Auswahl [Option „"The parasol. You're already under an awning."“ › wenn !chat_victoria_4 && !victo…]
  - „"Has the sea tried anything?"“
  - „"And the awning isn't enough?"“
- `chat_victoria` Auswahl [Option „"The thing in the water that had no business there. What was it?"“ › wenn !chat_v…]
  - „"Did you find out?"“
  - „"Somebody on a yacht had to drink their gin without it."“ → Affection victoria +1 (Gave her a second lemon)
- `chat_victoria` Auswahl
  - „"What are you looking at? If it's all right to ask."“ (nur wenn !chat_victoria_1 && ASHORE(s)) → +victoria_said_something; +chat_victoria_1; Notiz victoria: „Watches the place where one thing becomes the next: 'a decision, not a line.'“
  - „"What are you looking at, out there? If it's all right to ask."“ (nur wenn !chat_victoria_1 && ABOARD(s)) → Rowan erfährt victoria_x_watches_wake („She watches the place where the wake becomes the sea: "a decision, not a line."“); +victoria_said_something; +chat_victoria_1; Notiz victoria: „Watches the place where the wake becomes the sea: 'a decision, not a line.'“
  - „Ask about her sister.“ (nur wenn !chat_victoria_2 && victoria_said_sister) → Rowan erfährt victoria_x_ophelia_protects („Her sister Ophelia has told her to say her name if anybody is unkind.“); Rowan erfährt ophelia_habit („'Meaning what?' when she suspects a joke has gone past her“); +chat_victoria_2; Notiz victoria: „Her sister Ophe…
  - „"The ribbons. Are they chosen, or do they just match?"“ (nur wenn !chat_victoria_3) → Rowan erfährt victoria_6 („Her ribbons are a different color for each day of the week, and a wrong one upsets her wh…“); Affection victoria +2 (Noticed the ribbons); +chat_victoria_3; Notiz victoria: „Wears a different ribbon color for each day of the week; t…
  - „"The parasol. Do you ever put it down?"“ (nur wenn !chat_victoria_4 && !victoria_parasol && ASHORE(s)) → Rowan erfährt victoria_x_parasol („She carries a lace parasol for the sun, and in case the sea tries anything.“); +chat_victoria_4; Notiz victoria: „The parasol is for the sun, and in case anything tries anything.“
  - „"The parasol. You're already under an awning."“ (nur wenn !chat_victoria_4 && !victoria_parasol && ABOARD(s)) → Rowan erfährt victoria_x_parasol („She carries a lace parasol for the sun, and in case the sea tries anything.“); +chat_victoria_4; Notiz victoria: „The parasol is for the sun, and in case the sea tries anything.“
  - „"The thing in the water that had no business there. What was it?"“ (nur wenn !chat_victoria_x && victoria_said_something) → Rowan erfährt victoria_x_lemon („The best thing she has seen at sea was a lemon floating alone, far from any tree.“); Affection victoria +2 (Heard about the lemon); +chat_victoria_x; Notiz victoria: „The best thing she has seen at sea is a lemon floating alon…
  - „"Do you play, Victoria? Or did you come for something else?"“ (nur wenn !deck_known_victoria)
  - „"I'll let you look. Thank you, Victoria."“
- `isle_victoria` Auswahl
  - „"Did you choose the bench, or did she?"“ → Rowan erfährt victoria_10 („She has never been asked what she wants, only what she needs.“); Haltung victoria→pippa +2 (Asked what she would like on her card); Affection victoria +2 (Asked what she chose); Notiz victoria: „Her room-mate writes her day on a ca…
  - „"What happens when the card runs out?"“ → Rowan erfährt victoria_fear („A day with no card by the door — being left somewhere without knowing what comes next.“); Affection victoria +1 (Asked the right worry); Notiz victoria: „Her room-mate writes her day on a card. The best line on it is the one that…
  - „"Is it as good as the bench on the ferry?"“ (nur wenn isle_victoria_knew) → Affection victoria +1 (Remembered her bench)
- `isle_victoria` Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Victoria to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the bench.“
- `isle_victoria` Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Victoria to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the bench.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt victoria kennen (Victoria Capulet) (`ferry_victoria`)
- +victoria_knows_name (`ferry_victoria`)
- Rowan erfährt victoria_like_1 („Being told plans in advance, with times“) (`ferry_victoria`)
- Rowan erfährt victoria_8 („Her older sister is a second-year here and is never far away, though the two are rarely s…“) (`ferry_victoria`)
- +victoria_said_sister (`ferry_victoria`)
- victoria erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“), rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) (`ferry_victoria`)
- Rowan erfährt victoria_x_rare_hall („She lives in Rare Hall, room 203.“) (`ferry_victoria`)
- Rowan erfährt victoria_x_one_thing („She speaks slowly and exactly, and answers one thing at a time.“) (`ferry_victoria`)
- $ferry_talked += 1 (`ferry_victoria`)
- Notiz victoria: „Speaks slowly and exactly, and answers one thing at a time. Rare Hall, room 203.“ (`ferry_victoria`)
- +chat_victoria_offered (`ferry_victoria`)
- kennt Deck von victoria (`deck_victoria`)
- Rowan erfährt victoria_like_3 („Beautiful card art, discussed seriously“) (`deck_victoria`)
- Notiz victoria: „Loves card art: each card is a small window.“ (`deck_victoria`)
- +chat_victoria_done (`chat_victoria`)
- +isle_victoria_knew — wenn met_victoria (`isle_victoria`)
- Rowan erfährt victoria_x_one_thing („She speaks slowly and exactly, and answers one thing at a time.“) — wenn !met_victoria (`isle_victoria`)
- lernt victoria kennen (Victoria Capulet) (`isle_victoria`)
- Rowan erfährt victoria_5 („Her roommate writes the day's times on a card by the door, and Victoria follows it to the…“), victoria_x_roommate_pippa („Her roommate is Pippa Lund, who writes her day on a card.“) (`isle_victoria`)
- +isle_victoria_done (`isle_victoria`)
- Rowan erfährt victoria_5 („Her roommate writes the day's times on a card by the door, and Victoria follows it to the…“) (`chal_victoria`)
- Rowan erfährt victoria_like_3 („Beautiful card art, discussed seriously“) — Sieg (`chal_victoria`)
- Affection victoria +2 (Kept his promise) — Sieg (`chal_victoria`)
- Notiz victoria: „Lost a game to you on the island, before the placements.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_victoria`)
- Affection victoria +2 (Kept his promise) — Niederlage (`chal_victoria`)
- Notiz victoria: „Beat you in a game on the island, before the placements.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_victoria`)
- +chal_victoria_done (`chal_victoria`)
- Rowan erfährt victoria_5 („Her roommate writes the day's times on a card by the door, and Victoria follows it to the…“), pippa_x_rooms_with_victoria („She shares her Rare Hall room with the girl with the parasol (Victoria), who has asked he…“) (`chal_victoria`)
- Notiz victoria: „Would play you if it were written on her card; it was not on today's.“ (`chal_victoria`)
- +chal_victoria_no (`chal_victoria`)
- Rowan erfährt victoria_habit („referring to what 'a lady' does or does not do, as a rule she is consulting rather than a…“) (`chal_victoria`)

**Figuren (Anzahl Redezeilen):** victoria (132), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `victoria_8` („Her older sister is a second-year here and is never far away, though …“) → Freetime victoria
- `victoria_said_sister` → Freetime victoria
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- `victoria_game_after_docks` → Freetime victoria
- weiß `victoria_x_ophelia_protects` („Her sister Ophelia has told her to say her name if anybody is unkind.“) → Freetime victoria
<!-- GEN:END -->
