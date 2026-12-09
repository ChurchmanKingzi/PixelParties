---
id: meet_victoria
title: Victoria unter dem Sonnenschirm
day: 1
time: "08:00"
block: Fähre (Heck)
strand: character
duty: optional
covers: [ferry_victoria, deck_victoria, chat_victoria, isle_victoria, chal_victoria]
status: ok
---

# Victoria unter dem Sonnenschirm

## Kurzfassung
Unter der einzigen trockenen Markise am Heck sitzt Victoria Capulet mit Spitzenschirm und schaut auf das Kielwasser; sie beantwortet eine Sache nach der anderen, fragt, was zwischen Pier und Abendessen passiert, und erzählt von ihrer Schwester am Pier. Rowan kann still neben ihr sitzen, nach Kielwasser, Schwester, Bändern, Schirm, der Zitrone im Meer und ihrem Deck fragen und ein Spiel „after we dock“ ausmachen. Auf dem Quad sitzt sie auf einer Schattenbank mit einer Tageskarte, die ihre Zimmergenossin geschrieben hat; ein versprochenes Spiel löst sie dort ein.

## Festgelegt
- Aussehen (Kanon): Rüschenkleid, Spitzenschirm (auch unter der Markise), lange hellgoldene Korkenzieherlocken mit Bändern, weite himmelblaue Augen, die „on things rather than people“ ruhen. Spricht langsam und genau, beantwortet eine Sache nach der anderen (`victoria_x_one_thing`). Rowan lernt sie kennen (`met_victoria`), an Bord oder auf dem Quad.
- Eröffnung: schlicht (`victoria_plain`, Aff +3, ihr geübter Witz „since Tuesday“, `victoria_x_practices_jokes`), Schirm-Witz (`victoria_parasol`, sehr lange Pause, Aff +1) oder laut/schnell (`victoria_hurried`, Aff −1, `victoria_dislike_6`). Sitzplatz links; rechts lehnt der Schirm.
- Ihr Brief nennt Anlegen (zwanzig vor elf) und Abendessen, nicht was dazwischen liegt (`victoria_like_1`). Ehrliches „I don't know“ gefällt ihr; ein beruhigendes „It'll all be organized“ als Fakt verkauft, missfällt ihr (`victoria_dislike_7`: „I cannot plan by it“).
- Ihre Schwester Ophelia ist Zweitjährige und wartet am Pier (`victoria_said_sister`, `victoria_8`); Ophelia schreibt nichts, was nicht stimmt; wer unfreundlich ist, bei dem soll Victoria ihren Namen sagen (`victoria_x_ophelia_protects`); Ophelia sagt „Meaning what?“ aus Zuneigung (`ophelia_habit`). Victoria setzte die Akademie gegen die Familie durch, indem sie neun Tage kein Mittagessen aß (`victoria_x_refused_lunch`). „You won't have to manage on your own“ kränkt sie („I am managing on my own.“).
- Victoria weiß `rowan_x_no_jacket`, `rowan_x_bungalow7`. Sie wohnt in Rare Hall, Zimmer 203 („I have not seen the room. I have seen the number.“, `victoria_x_rare_hall`).
- Stilles Sitzen (`victoria_sat`): elf Minuten, Rowans Hände sind dabei ruhig – „You did not fill them. Thank you.“
- `chat_victoria`: Sie schaut auf die Stelle, wo das Kielwasser zum Meer wird: „It is not a line. It is a decision.“ (`victoria_x_watches_wake`); ein vorgetäuschtes „There, it just went“ durchschaut sie (Aff −1). Rowan erzählt ggf. vom Waschsalon (`rowan_x_laundromat_work`; ein einzelner Schuh in der Trommel). Vier Seefahrten, einmal etwas im Wasser: eine einzelne Zitrone, elf Minuten angeschaut, „the best thing I have seen at sea“ (`victoria_x_lemon`). Bänder: eine Farbe pro Wochentag, heute Montag; zweimal falsche Farbe, „I do not discuss the Thursday“ (`victoria_6`). Schirm „for the sun, and in case the sea tries anything“ (`victoria_x_parasol`).
- Deck: Pretty Things – Moonlight Butterfly, Cute Bird, Rainbow's Arrow, Angelfeather Arrow, Gems, Heal, Healing Melody, Golden Apple, Magic Ruby; nach Schönheit gewählt, „Each card is a small window“ (`victoria_like_3`). Rowan sagt laut, es habe keinen Motor und keinen Finisher; sie findet es „perfectly accurate“.
- Spiel: Fragt Rowan an Bord, sagt sie „After we dock. At a table.“ (`victoria_game_after_docks`, `victoria_dislike_3`: kein Spiel in der Menge).
- Insel (`isle_victoria`, Schattenbank am Rand des Quad): Tageskarte von ihrer Zimmergenossin „Miss Lund“ (Pippa; `victoria_5`, `victoria_x_roommate_pippa`): ROOM. BENCH (the one in the shade). LUNCH — I'll fetch you. BENCH again, if you like. 6:00 SUPPER. „P. writes tomorrow's tonight.“ Pippa fragte, was sie gern darauf hätte (Victoria +2 zu Pippa, wenn Rowan danach fragt).
- Herausforderung (`chal_victoria`, bis 13:00): Nur wenn auf der Fähre verabredet, spielt sie („BENCH again, if you like … I find that I should like.“) und legt dafür Schirm und Karte weg. Sonst: „It is not on the card … ask Miss Lund to put it on tomorrow's“ (`chal_victoria_no`, Rowan weiß `pippa_x_rooms_with_victoria`).

## Ton
Still, langsam, genau; Komik entsteht aus Victorias wörtlicher Logik und den langen Pausen, nie auf ihre Kosten. Victoria trägt die Szene, Rowan wird belohnt, wenn er Tempo und Schweigen aushält.

## Offene Fäden
- Ophelia (Zweitjährige) als Beschützerin; „Meaning what?“.
- Victorias Tageskarten von Pippa; ein Spiel „on tomorrow's card“, falls abgelehnt.
- Der Donnerstag mit der falschen Bandfarbe.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~3743 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_victoria` — 35-stern-a.js:926 · ~1085 Wörter
- `deck_victoria` — 35-stern-a.js:1335 · ~393 Wörter
- `chat_victoria` — 35-stern-a.js:1080 · ~1494 Wörter
- `isle_victoria` — 35-stern-a.js:1767 · ~541 Wörter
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
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_victoria` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn !(met_victoria)]; Freetime victoria [wenn !s.flags["met_" + id]]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})["met_" + id]]; Freetime victoria [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) ›…]; +2
- `placement_done` ← `pl_final` (Tag 1, „Rangkarten“)
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `ferry_victoria` Auswahl [wenn nicht met_victoria › Option „"Hey, you, in the lace! What's the story with the paras…]
  - „"I'm sorry. That was too much at once. What is the parasol for?"“ → Rowan erfährt victoria_x_parasol („She carries a lace parasol for the sun, and in case the sea tries anything.“); +victoria_parasol; Notiz victoria: „The parasol is for the sun, and in case the sea tries anything.“
  - „"I'm sorry. I'm Rowan. May I sit down?"“ → +victoria_knows_name
- `ferry_victoria` Auswahl [wenn nicht met_victoria]
  - „"Excuse me. I'm Rowan. Is it all right if I sit with you for a moment? I won't talk much."“ → Rowan erfährt victoria_x_practices_jokes („She practices jokes, because she has been told that she does not make them.“); Affection victoria +3 (Asked her plainly); +victoria_plain; +victoria_knows_name
  - „"Is that for the sun, or in case the sea tries anything?"“ → Rowan erfährt victoria_x_parasol („She carries a lace parasol for the sun, and in case the sea tries anything.“); Affection victoria +1 (Waited for her answer); +victoria_parasol; Notiz victoria: „The parasol is for the sun, and in case the sea tries anything…
  - „"Hey, you, in the lace! What's the story with the parasol? Does it come with the dress, or is it an upgrade?"“ → Rowan erfährt victoria_dislike_6 („Being hurried“); Affection victoria -1 (Hurried her); +victoria_hurried
- `ferry_victoria` Auswahl [wenn nicht met_victoria]
  - „"No. Mine doesn't say either."“ → Affection victoria +2 (Said he did not know)
  - „"I'd guess somebody meets us and tells us where to go. But that's a guess."“ → Affection victoria +1 (Labeled his guess)
  - „"It'll all be organized. Don't worry about it."“ → Rowan erfährt victoria_dislike_7 („Anyone lying to her 'to be kind'“); Affection victoria -1 (Called a guess a fact)
- `ferry_victoria` Auswahl [wenn nicht met_victoria]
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
- `chat_victoria` Auswahl [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && chat_victoria…]
  - „"Has it decided yet?"“
  - „Look where she is looking.“ → Affection victoria +1 (Looked where she looked)
  - „"There! I think it just did. Did you see?"“ → Rowan erfährt victoria_dislike_7 („Anyone lying to her 'to be kind'“); Affection victoria -1 (Said it had decided); +chat_victoria_cold_1
- `chat_victoria` Auswahl [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && chat_victoria…]
  - „"A screen, mostly. Card games. Other people's hands, for hours."“
  - „"A dryer door. I worked in a laundromat."“ → victoria erfährt von Rowan rowan_x_laundromat_work („He folds sheets at his Aunt Dee's laundromat.“)
- `chat_victoria` Auswahl [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && chat_victoria…]
  - „"Has it decided yet?"“
  - „"There, I think it just went. Did you see it?"“ → Rowan erfährt victoria_dislike_7 („Anyone lying to her 'to be kind'“); Affection victoria -1 (Said it had decided); +chat_victoria_cold_1
  - „"I'm looking at it too. All I can see is foam."“ → Affection victoria +1 (Looked where she looked)
- `chat_victoria` Auswahl [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && chat_victoria…]
  - „"A screen, mostly. Card games. Other people's hands, for hours."“
  - „"A dryer door. I worked in a laundromat."“ → victoria erfährt von Rowan rowan_x_laundromat_work („He folds sheets at his Aunt Dee's laundromat.“)
- `chat_victoria` Auswahl [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && chat_victoria…]
  - „"I hope not too."“
  - „"Was it her idea, you coming here?"“ → Rowan erfährt victoria_x_refused_lunch („She was not meant to come to the Academy, and refused luncheon for nine days until she wa…“); Rowan erfährt victoria_habit („referring to what 'a lady' does or does not do, as a rule she is consulting rather than a…“);…
  - „"It's good she's here, then. You won't have to manage on your own."“ → Affection victoria -1 (Thought I could not manage); +chat_victoria_cold_2
- `chat_victoria` Auswahl [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && chat_victoria…]
  - „"What happens if it's the wrong color?"“
  - „"That's a good system. I never know what day it is."“ → Affection victoria +1 (Took her system seriously)
- `chat_victoria` Auswahl [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && chat_victoria…]
  - „"Has the island tried anything?"“
  - „"There are roofs here, you know."“
- `chat_victoria` Auswahl [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && chat_victoria…]
  - „"Has the sea tried anything?"“
  - „"And the awning isn't enough?"“
- `chat_victoria` Auswahl [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && chat_victoria…]
  - „"Did you find out?"“
  - „"Somebody on a yacht had to drink their gin without it."“ → Affection victoria +1 (Gave her a second lemon)
- `chat_victoria` Auswahl [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && chat_victoria…]
  - „"What are you looking at? If it's all right to ask."“ (nur wenn !chat_victoria_1 && ASHORE(s)) → +victoria_said_something; +chat_victoria_1; Notiz victoria: „Watches the place where one thing becomes the next: 'a decision, not a line.'“
  - „"What are you looking at, out there? If it's all right to ask."“ (nur wenn !chat_victoria_1 && ABOARD(s)) → Rowan erfährt victoria_x_watches_wake („She watches the place where the wake becomes the sea: "a decision, not a line."“); +victoria_said_something; +chat_victoria_1; Notiz victoria: „Watches the place where the wake becomes the sea: 'a decision, not a line.'“
  - „Ask about her sister.“ (nur wenn !chat_victoria_2 && victoria_said_sister) → Rowan erfährt victoria_x_ophelia_protects („Her sister Ophelia has told her to say her name if anybody is unkind.“); Rowan erfährt ophelia_habit („'Meaning what?' when she suspects a joke has gone past her“); +chat_victoria_2; Notiz victoria: „Her sister Ophe…
  - „"The ribbons. Are they chosen, or do they just match?"“ (nur wenn !chat_victoria_3) → Rowan erfährt victoria_6 („Her ribbons are a different color for each day of the week, and a wrong one upsets her wh…“); Affection victoria +2 (Noticed the ribbons); +chat_victoria_3; Notiz victoria: „Wears a different ribbon color for each day of the week; t…
  - „"The parasol. Do you ever put it down?"“ (nur wenn !chat_victoria_4 && !victoria_parasol && ASHORE(s)) → Rowan erfährt victoria_x_parasol („She carries a lace parasol for the sun, and in case the sea tries anything.“); +chat_victoria_4; Notiz victoria: „The parasol is for the sun, and in case anything tries anything.“
  - „"The parasol. You're already under an awning."“ (nur wenn !chat_victoria_4 && !victoria_parasol && ABOARD(s)) → Rowan erfährt victoria_x_parasol („She carries a lace parasol for the sun, and in case the sea tries anything.“); +chat_victoria_4; Notiz victoria: „The parasol is for the sun, and in case the sea tries anything.“
  - „"The thing in the water that had no business there. What was it?"“ (nur wenn !chat_victoria_x && victoria_said_something) → Rowan erfährt victoria_x_lemon („The best thing she has seen at sea was a lemon floating alone, far from any tree.“); Affection victoria +2 (Heard about the lemon); +chat_victoria_x; Notiz victoria: „The best thing she has seen at sea is a lemon floating alon…
  - „"Do you play, Victoria? Or did you come for something else?"“ (nur wenn !deck_known_victoria)
  - „"I'll let you look. Thank you, Victoria."“
- `isle_victoria` Auswahl [wenn nicht isle_victoria_done]
  - „"Did you choose the bench, or did she?"“ → Rowan erfährt victoria_10 („She has never been asked what she wants, only what she needs.“); Haltung victoria→pippa +2 (Asked what she would like on her card); Affection victoria +2 (Asked what she chose); Notiz victoria: „Her roommate writes her day on a car…
  - „"What happens when the card runs out?"“ → Rowan erfährt victoria_fear („A day with no card by the door — being left somewhere without knowing what comes next.“); Affection victoria +1 (Asked the right worry); Notiz victoria: „Her roommate writes her day on a card. The best line on it is the one that …
  - „"Is it as good as the bench on the ferry?"“ (nur wenn isle_victoria_knew) → Affection victoria +1 (Remembered her bench)
- `isle_victoria` Auswahl [wenn nicht isle_victoria_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["c…]
  - „Challenge Victoria to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the bench.“
- `isle_victoria` Auswahl [wenn isle_victoria_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" …]
  - „Challenge Victoria to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the bench.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt victoria kennen (Victoria Capulet) — wenn nicht met_victoria (`ferry_victoria`)
- +victoria_knows_name — wenn nicht met_victoria (`ferry_victoria`)
- Rowan erfährt victoria_like_1 („Being told plans in advance, with times“) — wenn nicht met_victoria (`ferry_victoria`)
- Rowan erfährt victoria_8 („Her older sister is a second-year here and is never far away, though the two are rarely s…“) — wenn nicht met_victoria (`ferry_victoria`)
- +victoria_said_sister — wenn nicht met_victoria (`ferry_victoria`)
- victoria erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“), rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) — wenn nicht met_victoria (`ferry_victoria`)
- Rowan erfährt victoria_x_rare_hall („She lives in Rare Hall, room 203.“) — wenn nicht met_victoria (`ferry_victoria`)
- Rowan erfährt victoria_x_one_thing („She speaks slowly and exactly, and answers one thing at a time.“) — wenn nicht met_victoria (`ferry_victoria`)
- $ferry_talked += 1 — wenn nicht met_victoria (`ferry_victoria`)
- Notiz victoria: „Speaks slowly and exactly, and answers one thing at a time. Rare Hall, room 203.“ — wenn nicht met_victoria (`ferry_victoria`)
- +chat_victoria_offered — wenn nicht met_victoria (`ferry_victoria`)
- kennt Deck von victoria (`deck_victoria`)
- Rowan erfährt victoria_like_3 („Beautiful card art, discussed seriously“) (`deck_victoria`)
- Notiz victoria: „Loves card art: each card is a small window.“ (`deck_victoria`)
- +chat_victoria_done — wenn chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && chat_victoria_3 && chat_victoria_x && (… (`chat_victoria`)
- +isle_victoria_knew — wenn nicht isle_victoria_done › wenn met_victoria (`isle_victoria`)
- Rowan erfährt victoria_x_one_thing („She speaks slowly and exactly, and answers one thing at a time.“) — wenn nicht isle_victoria_done › wenn !met_victoria (`isle_victoria`)
- lernt victoria kennen (Victoria Capulet) — wenn nicht isle_victoria_done (`isle_victoria`)
- Rowan erfährt victoria_5 („Her roommate writes the day's times on a card by the door, and Victoria follows it to the…“), victoria_x_roommate_pippa („Her roommate is Pippa Lund, who writes her day on a card.“) — wenn nicht isle_victoria_done (`isle_victoria`)
- +isle_victoria_done — wenn nicht isle_victoria_done (`isle_victoria`)
- Rowan erfährt victoria_5 („Her roommate writes the day's times on a card by the door, and Victoria follows it to the…“) — wenn nicht !!s.flags[P + "_done"] › wenn victoria_game_after_docks › wenn nicht s.minutes > 780 (`chal_victoria`)
- Rowan erfährt victoria_like_3 („Beautiful card art, discussed seriously“) — wenn nicht !!s.flags[P + "_done"] › wenn victoria_game_after_docks › wenn nicht s.minutes > 780 › wenn nicht … (`chal_victoria`)
- Affection victoria +2 (Kept his promise) — wenn nicht !!s.flags[P + "_done"] › wenn victoria_game_after_docks › wenn nicht s.minutes > 780 › wenn nicht … (`chal_victoria`)
- Notiz victoria: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn victoria_game_after_docks › wenn nicht s.minutes > 780 › wenn nicht … (`chal_victoria`)
- Notiz victoria: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn victoria_game_after_docks › wenn nicht s.minutes > 780 › wenn nicht … (`chal_victoria`)
- +chal_victoria_done — wenn nicht !!s.flags[P + "_done"] › wenn victoria_game_after_docks › wenn nicht s.minutes > 780 › wenn nicht … (`chal_victoria`)
- Rowan erfährt victoria_5 („Her roommate writes the day's times on a card by the door, and Victoria follows it to the…“), pippa_x_rooms_with_victoria („She shares her Rare Hall room with the girl with the parasol (Victoria), who has asked he…“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht victoria_game_after_docks (`chal_victoria`)
- Notiz victoria: „Would play you if it were written on her card; it was not on today's.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht victoria_game_after_docks (`chal_victoria`)
- +chal_victoria_no — wenn nicht !!s.flags[P + "_done"] › wenn nicht victoria_game_after_docks (`chal_victoria`)
- Rowan erfährt victoria_habit („referring to what 'a lady' does or does not do, as a rule she is consulting rather than a…“) — wenn !!s.flags[P + "_done"] (`chal_victoria`)
- +chal_victoria_no — wenn !!s.flags[P + "_done"] (`chal_victoria`)

**Figuren (Anzahl Redezeilen):** victoria (132), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `victoria_8` („Her older sister is a second-year here and is never far away, though …“) → Freetime victoria
- `victoria_said_sister` → Freetime victoria
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `victoria_game_after_docks` → Freetime victoria
- weiß `victoria_x_ophelia_protects` („Her sister Ophelia has told her to say her name if anybody is unkind.“) → Freetime victoria
<!-- GEN:END -->
