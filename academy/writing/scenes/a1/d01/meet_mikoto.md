---
id: meet_mikoto
title: TODO
day: 1
time: "08:00"
block: 
strand: character
duty: optional
covers: [ferry_mikoto, deck_mikoto, post_mikoto, chat_mikoto, isle_mikoto, chal_mikoto]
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

**Code-Szenen** (6, zusammen ~4147 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_mikoto` — 32-deck-b.js:373 · ~1270 Wörter
- `deck_mikoto` — 32-deck-b.js:777 · ~250 Wörter
- `post_mikoto` — 32-deck-b.js:816 · ~420 Wörter
- `chat_mikoto` — 32-deck-b.js:545 · ~1351 Wörter
- `isle_mikoto` — 32-deck-b.js:1682 · ~665 Wörter
- `chal_mikoto` — 46-isle-challenge.js:561 · ~191 Wörter

**Auslöser:**
- Platz `ferry_deck` (mikoto) → `ferry_mikoto`
- aufgerufen von `talkw_mikoto_post_placement` in Freetime mikoto
- aufgerufen von `talkw_mikoto_evening1` in Freetime mikoto
- aufgerufen von `talkw_mikoto_day2` in Freetime mikoto
- aufgerufen von `talkw_mikoto_day2@design_lab` in Freetime mikoto
- aufgerufen von `talkw_mikoto_day2@main_gate` in Freetime mikoto
- aufgerufen von `talkw_mikoto_day2@rare_lobby` in Freetime mikoto
- aufgerufen von `talkw_mikoto_classes` in Freetime mikoto
- aufgerufen von `talkw_mikoto_club_fair` in Freetime mikoto
- aufgerufen von `talkw_mikoto_bonfire` in Freetime mikoto
- aufgerufen von `talkw_mikoto_town` in Freetime mikoto
- aufgerufen von `talkw_mikoto_beach` in Freetime mikoto
- aufgerufen von `talkw_mikoto_week2` in Freetime mikoto
- aufgerufen von `talkw_eve_mikoto_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_evening1` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_day2` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_classes` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_town` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_beach` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `met_mikoto` ← `ferry_arrival` (Tag 1); `mn_background` (Tag 11); Freetime mikoto
- `mikoto_rowrow` ← Freetime mikoto [Option „"So. Have you thought of a name for me yet?"“ › wenn f.every(…]
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1); `ship_figures_it_out` (Tag 1); `lounge_first` (Tag 1)
- `met_eberhart` ← `meet_eberhart` (Tag 1); Freetime eberhart; `rl_teammates` (Tag 2) [wenn FIRST("inya")(s) && !MT(s, "eberhart")]
- `placement_done` ← `pl_final` (Tag 1)

**Entscheidungen des Spielers:**
- `ferry_mikoto` Auswahl
  - „"It's a little bit funny. I'm Rowan. And the gull won that one fair and square."“ → Affection mikoto +1 (Laughed with him)
  - „"Don't apologize to the gull. I'm Rowan. Are you all right?"“ → Affection mikoto +1 (Asked if he was all right)
  - „"I'm Rowan. What was in it?"“
- `ferry_mikoto` Auswahl
  - „"How many of them have happened so far?"“
  - „"Number fourteen. How long is this list?"“
  - „"Am I on it?"“ → Affection mikoto +1 (Stayed after the laugh)
- `ferry_mikoto` Auswahl
  - „"Sure. Row-Row is fine."“ → Affection mikoto +3 (Allowed the nickname); +mikoto_rowrow
  - „"What happens if I say no?"“ → Affection mikoto +2 (Let him say it); +mikoto_rowrow; +mikoto_asked_no
  - „"I'd rather keep it as Rowan, for now. Try me again once we know each other."“ → Affection mikoto +1 (Said it kindly)
- `ferry_mikoto` Auswahl
  - „Go below and find him another lunch. (3 Smug Coins)“ (nur wenn ((s.coins||0)>=3)) → Affection mikoto +3 (Bought him lunch); +mikoto_sandwich
  - „"They'll feed us on the island. You'll last."“
- `ferry_mikoto` Auswahl
  - „"Sure, let's play. I'd like that."“ (nur wenn !flag_mikoto_game) → +flag_mikoto_game
  - „"Can I stand here a while? You're easier to talk to than most of this ship."“ (nur wenn !chat_mikoto_done)
  - „"Not just now. Maybe a game on the island, once I've got my bearings."“ (nur wenn !flag_mikoto_game)
  - „Leave him to his gull.“ (nur wenn flag_mikoto_game)
- `deck_mikoto` Auswahl
  - „"Would you mind telling me what you play, Mikoto? I'll understand if you'd rather not."“ → Affection mikoto +2 (Asked gently)
  - „Let the cards wait for now.“ → +deck_skipped_mikoto
- `deck_mikoto` Auswahl
  - „"Why skeletons? You don't seem the type."“ → Rowan erfährt mikoto_x_why_skeletons („He plays skeletons because they are the only ones on the table who look after each other.“)
  - „"You said 'all right' twice. Who told you it wasn't?"“
- `post_mikoto` Auswahl
  - „"You didn't laugh once while you were playing. Did you notice?"“ → Rowan erfährt mikoto_x_calm_at_table („He does not laugh while he plays: a card table is the one place where he knows where all …“)
  - „"Say it again, and leave the 'sorry' out this time."“
- `post_mikoto` Auswahl
  - „"It was. You were one turn away from it."“
  - „"You don't have to be sorry about a good plan."“
- `post_mikoto` Auswahl
  - „"I'd like him. Thank you, Mikoto."“ → +mikoto_gave_dog
  - „"Keep him. Your skeletons need him more than my storm does."“ → +mikoto_gift_refused
- `chat_mikoto` Auswahl [Option „"The tall one who walked off with your trunk. Did you ever get to thank him?"“ › …]
  - „"I've met him. I don't think that was anger. I think that's how he's built."“ (nur wenn met_eberhart) → Haltung mikoto→eberhart +1 (Rowan convinced him Eberhart was not angry); Affection mikoto +2 (Said Ebi wasn't angry)
  - „"'No' to the thank-you, or 'no' to the name?"“ → Haltung mikoto→eberhart +1 (Rowan pointed out that Eberhart had bowed); Affection mikoto +1 (Worked it out with him)
  - „"Why 'Ebi'?"“
- `chat_mikoto` Auswahl [Option „"You checked where we're allowed to stand. Do you check everything?"“ › wenn !cha…]
  - „"Don't worry about the handbook. Half of it will probably change by next week anyway."“ → +mikoto_rules_snub
  - „"Eleven pages leaves a lot of room."“
  - „"You like them that much? Rules."“ → Rowan erfährt mikoto_like_1 („Being told clearly what the rules of a situation are“); Affection mikoto +1 (Took it seriously)
  - „"What would you add, if they let you?"“ → Rowan erfährt mikoto_dislike_5 („Changes of plan without warning“); Affection mikoto +1 (Asked what he'd want)
- `chat_mikoto` Auswahl [Option „"Does everybody get a nickname, or only me and the gull?"“ › wenn !chat_mikoto_2 …]
  - „"Where do they come from?"“
  - „"And when somebody says no?"“
- `chat_mikoto` Auswahl [Option „"Does everybody get a nickname, or only me and the gull?"“ › wenn !chat_mikoto_2 …]
  - „"I'll think of one. A good one takes me a while."“ → Affection mikoto +2 (Promised him a nickname); +mikoto_owed_nickname
  - „"Mikoto suits you as it is."“ → Affection mikoto +1 (Liked his real name)
  - „"Can I see the page? I want to know what everybody else got."“ → Rowan erfährt mikoto_dislike_4 („Having his lists read out“); +mikoto_no_nickname; Affection mikoto -1 (Asked to read his notebook)
- `chat_mikoto` Auswahl [Option „Ask what's at the top of his list now.“ › wenn !chat_mikoto_3 && (FMET("mikoto")(…]
  - „"Number one's on mine as well. I've never played on a real table."“ → mikoto erfährt von Rowan rowan_x_first_table („He had never played on a physical table in front of people before the placements.“), rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); Affection mikoto +3 (Admitted he w…
  - „"Has number three happened before?"“ → Rowan erfährt mikoto_9 („He would like, very much, to be someone other people are not embarrassed to sit with.“); Affection mikoto +2 (Still standing there)
  - „"And what's at the very bottom?"“
- `chat_mikoto` Auswahl [Option „"All those lines are for what goes wrong. Do you keep a list of anything else?"“ …]
  - „"Hot milk tea! My aunt used to make that when I was little and couldn't sleep."“ → +mikoto_nice_list_snub; Affection mikoto -1 (Said hot milk was for little kids)
  - „"What was the last thing you put on it?"“
  - „"That's a good list."“
- `chat_mikoto` Auswahl
  - „"The tall one who walked off with your trunk. Did you ever get to thank him?"“ (nur wenn !chat_mikoto_r && FMET("mikoto")(s) && !isle_mikoto_done) → Rowan erfährt eberhart_x_rooms_with_mikoto („He shares Rare Hall 101 with Mikoto Yamaguchi.“), mikoto_x_dorm („He lives in Rare Hall.“); Rowan erfährt eberhart_5 („He carries other people's heavy things without being asked and leaves before he can be th…“); R…
  - „"You checked where we're allowed to stand. Do you check everything?"“ (nur wenn !chat_mikoto_1 && FMET("mikoto")(s)) → Rowan erfährt mikoto_x_mother_rules („His mother chose the Academy for him, thinking a place with a lot of rules would suit him…“); +chat_mikoto_1; Notiz mikoto: „His mother thought a place full of rules would suit him. The handbook turned out to be el…“
  - „"Does everybody get a nickname, or only me and the gull?"“ (nur wenn !chat_mikoto_2 && FMET("mikoto")(s)) → Rowan erfährt mikoto_1 („He gives everyone a cutesy nickname and cannot be talked out of any of them.“); Rowan erfährt mikoto_x_why_nicknames („He gives nicknames because a name he made himself is one he cannot get wrong.“); Rowan erfährt mikoto_like_2 („Nick…
  - „Ask what's at the top of his list now.“ (nur wenn !chat_mikoto_3 && (FMET("mikoto")(s) || isle_mikoto_done)) → Rowan erfährt mikoto_x_fears_real_table („Top of his list of what could go wrong: his first duel on a real table, with people round…“); +chat_mikoto_3; Notiz mikoto: „The list is in order of likelihood. His first duel on a real table is at the top.“
  - „"All those lines are for what goes wrong. Do you keep a list of anything else?"“ (nur wenn chat_mikoto_3 && !chat_mikoto_x) → Rowan erfährt mikoto_x_nice_list („He keeps a 'nice list' of things that went well, in ink.“); Rowan erfährt mikoto_like_6 („Sweet things, hot milk tea“); +chat_mikoto_x; Notiz mikoto: „Keeps two lists: what could go wrong, and nice things. Nobody had asked a…
  - „Steer the talk to cards.“ (nur wenn !deck_known_mikoto)
  - „"I'll go and see more of the ship. Good talking to you, Mikoto."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)
  - „"I'll let you get on. Good talking to you, Mikoto."“ (nur wenn !ABOARD(s))
- `isle_mikoto` Auswahl
  - „"A line he doesn't know about isn't much of a rule."“ → Affection mikoto +1 (Thought it through with him)
  - „"Don't overthink it. It's only a room, you'll both settle in."“
  - „"He carried your trunk before you could ask. I'd say the room's going to be all right."“ → Haltung mikoto→eberhart +1 (Eberhart carried his trunk a second time); Rowan erfährt mikoto_x_nice_list („He keeps a 'nice list' of things that went well, in ink.“); Affection mikoto +2 (Made the room sound safe)
  - „"What did you say back to him?"“ (nur wenn mikoto_said_ebi) → Rowan erfährt eberhart_6 („His roommate calls him by a cutesy nickname, and he has asked him to stop every day since…“)
- `isle_mikoto` Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Mikoto to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the notebook.“
- `isle_mikoto` Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Mikoto to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the step.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt mikoto_x_apologizes („He apologizes constantly: to people, to a gull, to his own stomach.“) (`ferry_mikoto`)
- Rowan erfährt mikoto_2 („He laughs when he is nervous, which is nearly always, and it is never at the right time.“) (`ferry_mikoto`)
- Rowan erfährt mikoto_3 („He keeps lists of everything that might go wrong today, and ticks off the ones that did n…“) (`ferry_mikoto`)
- lernt mikoto kennen (Mikoto Yamaguchi) (`ferry_mikoto`)
- nathan bezeugen mikoto_x_apologizes („He apologizes constantly: to people, to a gull, to his own stomach.“) — wenn follow_nathan (`ferry_mikoto`)
- baylee bezeugen mikoto_x_apologizes („He apologizes constantly: to people, to a gull, to his own stomach.“) — wenn follow_nathan && follow_baylee (`ferry_mikoto`)
- Haltung mikoto→baylee +1 (Said he would have apologized to the gull too) — wenn follow_nathan && follow_baylee (`ferry_mikoto`)
- $ferry_talked += 1 (`ferry_mikoto`)
- Notiz mikoto: „Laughs when he is frightened. Keeps a numbered list of everything that might go wrong tod…“ (`ferry_mikoto`)
- mikoto erfährt von Rowan eberhart_5 („He carries other people's heavy things without being asked and leaves before he can be th…“) (`ferry_mikoto`)
- Haltung mikoto→eberhart +1 (Carried his trunk up the gangway and set it straight) (`ferry_mikoto`)
- Rowan erfährt mikoto_x_gull_pemberton („A gull took his sandwich on the ferry and has followed him ever since; he calls her Mrs. …“) (`ferry_mikoto`)
- Rowan erfährt mikoto_like_1 („Being told clearly what the rules of a situation are“) (`ferry_mikoto`)
- mikoto erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn ship_knows_wildcard (`ferry_mikoto`)
- Rowan erfährt mikoto_1 („He gives everyone a cutesy nickname and cannot be talked out of any of them.“), mikoto_habit („a cutesy nickname for whoever he is talking to, coined on the spot and never abandoned“) — wenn ship_knows_wildcard (`ferry_mikoto`)
- Rowan erfährt mikoto_1 („He gives everyone a cutesy nickname and cannot be talked out of any of them.“), mikoto_habit („a cutesy nickname for whoever he is talking to, coined on the spot and never abandoned“) — wenn !ship_knows_wildcard (`ferry_mikoto`)
- +chat_mikoto_offered (`ferry_mikoto`)
- mikoto erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`deck_mikoto`)
- Affection mikoto +3 (Knew his deck) (`deck_mikoto`)
- kennt Deck von mikoto (`deck_mikoto`)
- kennt Deck von mikoto (`post_mikoto`)
- mikoto erfährt von Rowan rowan_deck („Plays Gather That Storm!.“) (`post_mikoto`)
- Affection mikoto +1 (Talked it through) (`post_mikoto`)
- +chat_mikoto_done (`chat_mikoto`)
- Rowan erfährt eberhart_5 („He carries other people's heavy things without being asked and leaves before he can be th…“) (`isle_mikoto`)
- mikoto erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn !met_mikoto (`isle_mikoto`)
- Rowan erfährt mikoto_2 („He laughs when he is nervous, which is nearly always, and it is never at the right time.“), mikoto_3 („He keeps lists of everything that might go wrong today, and ticks off the ones that did n…“) — wenn !met_mikoto (`isle_mikoto`)
- lernt mikoto kennen (Mikoto Yamaguchi) (`isle_mikoto`)
- Rowan erfährt eberhart_x_rooms_with_mikoto („He shares Rare Hall 101 with Mikoto Yamaguchi.“), mikoto_x_dorm („He lives in Rare Hall.“), eberhart_1 („He trains to a written regimen pinned square to his wall: five in the morning, every day.“) (`isle_mikoto`)
- Rowan erfährt mikoto_x_private_line („He has decided there is a line down the middle of Rare Hall 101, for Eberhart's sake; Ebe…“) (`isle_mikoto`)
- Rowan erfährt mikoto_x_fears_real_table („Top of his list of what could go wrong: his first duel on a real table, with people round…“) (`isle_mikoto`)
- Notiz mikoto: „Has drawn a private line down the middle of Rare Hall 101, because his roommate rises at …“ (`isle_mikoto`)
- weiß von Beziehung mikoto–eberhart (`isle_mikoto`)
- +rel_mikoto_eberhart (`isle_mikoto`)
- +isle_mikoto_done (`isle_mikoto`)
- Rowan erfährt mikoto_2 („He laughs when he is nervous, which is nearly always, and it is never at the right time.“), mikoto_8 („He is cleverer at the game than anyone who has heard him giggle would guess.“), mikoto_x_nice_list („He keeps a 'nice list' of things that went well, in ink.“) — Sieg (`chal_mikoto`)
- Affection mikoto +2 (Practiced with him) — Sieg (`chal_mikoto`)
- Notiz mikoto: „Lost a game to you on the island, before the placements.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_mikoto`)
- Rowan erfährt mikoto_2 („He laughs when he is nervous, which is nearly always, and it is never at the right time.“), mikoto_8 („He is cleverer at the game than anyone who has heard him giggle would guess.“), mikoto_x_nice_list („He keeps a 'nice list' of things that went well, in ink.“) — Niederlage (`chal_mikoto`)
- Affection mikoto +2 (Practiced with him) — Niederlage (`chal_mikoto`)
- Notiz mikoto: „Beat you in a game on the island, before the placements.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_mikoto`)
- +chal_mikoto_done (`chal_mikoto`)
- +chal_mikoto_no (`chal_mikoto`)

**Figuren (Anzahl Redezeilen):** mikoto (140), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- weiß `mikoto_x_gull_pemberton` („A gull took his sandwich on the ferry and has followed him ever since…“) → Freetime mikoto
- `mikoto_rowrow` → Freetime mikoto, Logik in 93-talk-g3.js
- `mikoto_sandwich` → Freetime mikoto
- `chat_mikoto_offered` → `meet_eberhart` (Tag 1)
- `mikoto_said_ebi` → `meet_eberhart` (Tag 1)
- `mikoto_owed_nickname` → Freetime mikoto
- weiß `mikoto_x_fears_real_table` („Top of his list of what could go wrong: his first duel on a real tabl…“) → Freetime mikoto
- weiß `mikoto_x_nice_list` („He keeps a 'nice list' of things that went well, in ink.“) → Freetime mikoto
- weiß `mikoto_x_private_line` („He has decided there is a line down the middle of Rare Hall 101, for …“) → Freetime mikoto
<!-- GEN:END -->
