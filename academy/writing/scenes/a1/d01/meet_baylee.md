---
id: meet_baylee
title: TODO
day: 1
time: "08:00"
block: 
strand: character
duty: optional
covers: [ferry_baylee, bungalow_baylee, deck_baylee, mutter_baylee, post_baylee, chat_baylee, chal_baylee]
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

**Code-Szenen** (7, zusammen ~2299 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_baylee` — 31-deck-a.js:358 · ~881 Wörter
- `bungalow_baylee` — 46-isle-challenge.js:781 · ~115 Wörter
- `deck_baylee` — 31-deck-a.js:684 · ~58 Wörter
- `mutter_baylee` — 31-deck-a.js:712 · ~105 Wörter
- `post_baylee` — 31-deck-a.js:729 · ~332 Wörter
- `chat_baylee` — 31-deck-a.js:524 · ~681 Wörter
- `chal_baylee` — 46-isle-challenge.js:837 · ~127 Wörter

**Auslöser:**
- Platz `ferry_deck` (baylee) → `ferry_baylee`
- aufgerufen von `talkw_baylee_post_placement` in Freetime baylee
- aufgerufen von `talkw_baylee_evening1` in Freetime baylee
- aufgerufen von `talkw_baylee_day2` in Freetime baylee
- aufgerufen von `talkw_baylee_day2@greenhouse` in Freetime baylee
- aufgerufen von `talkw_baylee_day2@quad` in Freetime baylee
- aufgerufen von `talkw_baylee_day2@cafeteria` in Freetime baylee
- aufgerufen von `talkw_baylee_day2@gym` in Freetime baylee
- aufgerufen von `talkw_baylee_day2@commons_kitchen` in Freetime baylee
- aufgerufen von `talkw_baylee_day2@commons_room` in Freetime baylee
- aufgerufen von `talkw_baylee_classes` in Freetime baylee
- aufgerufen von `talkw_baylee_club_fair` in Freetime baylee
- aufgerufen von `talkw_baylee_bonfire` in Freetime baylee
- aufgerufen von `talkw_baylee_town` in Freetime baylee
- aufgerufen von `talkw_baylee_beach` in Freetime baylee
- aufgerufen von `talkw_baylee_week2` in Freetime baylee
- aufgerufen von `talkw_baylee_tod` in Freetime baylee
- aufgerufen von `talkw_eve_baylee_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_baylee_evening1` in Freetime eve
- aufgerufen von `talkw_eve_baylee_day2` in Freetime eve
- aufgerufen von `talkw_eve_baylee_classes` in Freetime eve
- aufgerufen von `talkw_eve_baylee_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_baylee_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_baylee_town` in Freetime eve
- aufgerufen von `talkw_eve_baylee_beach` in Freetime eve
- … und 2 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_baylee` ← `ferry_prologue` (Tag 1); `placement_r3` (Tag 1); `tod_invite` (Tag 3)

**Entscheidungen des Spielers:**
- `ferry_baylee` Auswahl [Option „"He's found a new audience. Is he always like this?"“]
  - „"He did say hello first. That has to count for something."“ → Rowan erfährt baylee_x_folks_wait („Most people wait to see whether he is friendly before they speak to him; Nathan didn't wa…“)
  - „"I've known him one morning, and I already know there's a plate."“
- `ferry_baylee` Auswahl [Option „"You're holding that rail as if it might leave without you."“]
  - „"Then I'd keep the hand exactly where it is."“
  - „"The rail's sound. I slept against it half the night."“ → baylee erfährt von Rowan rowan_x_slept_on_deck („He spent the night of the crossing out on deck, asleep against the rail and on the bench …“)
- `ferry_baylee` Auswahl
  - „"He's found a new audience. Is he always like this?"“ → Rowan erfährt baylee_x_met_nathan_bus („He met Nathan at the harbor; Nathan sat next to him on the bus and told him his whole fam…“); Affection baylee +1 (Asked about Nathan)
  - „"You're holding that rail as if it might leave without you."“ → Rowan erfährt baylee_5 („He cannot swim and has never seen the ocean before the ferry.“); +baylee_cant_swim; Notiz baylee: „Cannot swim. Had never seen the sea before this crossing.“; Affection baylee +2 (Noticed the rail)
- `ferry_baylee` Auswahl
  - „"How does a cow tell you she's upset?"“ → Affection baylee +2 (Asked about the cows)
  - „"People are harder. I'm a bit nervous about today, to be honest. First real table, first real people."“ → baylee erfährt von Rowan rowan_x_first_table („He had never played on a physical table in front of people before the placements.“); Rowan erfährt baylee_x_looks_calm („He gets nervous too, but learned to look calm, because a big fellow on a small ship gets …“…
  - „"And Nathan? Where does he come, next to a cow?"“ → Rowan erfährt baylee_x_nathan_heifer („He compares Nathan to a loud heifer he once had that walked into the same fence every mor…“); Affection baylee +1 (Let him say it his way)
- `ferry_baylee` Auswahl
  - „"How is the crossing treating you?"“
  - „"Mind if I stand here a while? There are things I never asked you."“ (nur wenn !chat_baylee_done)
  - „"Do you fancy that game now?"“ (nur wenn baylee_game_offered&&!flag_baylee_game) → +flag_baylee_game
  - „"Nothing. Just seeing how you were."“
- `bungalow_baylee` Auswahl
  - „"Can I ask you a few things, Baylee?"“ (nur wenn !chat_baylee_done)
  - „"Do you want to talk about your deck?"“ (nur wenn !deck_known_baylee)
  - „"Is it all right, sharing with Nathan? He's a lot."“ (nur wenn !baylee_room_feel) → Rowan erfährt baylee_x_on_nathan („He thinks Nathan is a good one who just does not know where the volume knob is: 'He talks…“); +baylee_room_feel
  - „Challenge Baylee to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „"Carry on. I'll leave you in peace."“
- `deck_baylee` Auswahl
  - „"What do you run, Baylee? Only if you feel like saying."“ (nur wenn !baylee_said_deck) → Rowan erfährt baylee_deck („Plays Big Stomp! (Gigantisaurs).“); +baylee_said_deck
  - „"Big Stomp. You said it's not good. I don't think that's true."“ (nur wenn baylee_said_deck) → Affection baylee +1 (Stood up for his deck)
  - „Let the cards wait for now.“ → +deck_skipped_baylee
- `post_baylee` Auswahl
  - „"You noticed."“
  - „"I was hoping the cards would cover it."“
- `post_baylee` Auswahl [wenn s.duels["ferry_baylee"]==="won"]
  - „"Thanks, Baylee. I'll let this one out."“ → +baylee_gave_chimera
  - „"Keep it. It's the best animal you've got."“ → +baylee_gift_refused
- `chat_baylee` Auswahl [Option „"How long have you been playing, Baylee?"“ › wenn !chat_baylee_1]
  - „"There are apps that read card text out loud, you know. Might save you some time."“
  - „"I don't think anyone who reads every line is slow."“ → Affection baylee +2 (Respected how he reads)
  - „"I skim. I've lost games to a word I skipped."“ → baylee erfährt von Rowan rowan_x_skims („He skims card text, and has lost games to a word he skipped ('may').“); Affection baylee +1 (Owned up to skimming)
- `chat_baylee` Auswahl [Option „"It's a long way from a dairy farm to a card academy. What brought you?"“ › wenn …]
  - „"I hope it does matter."“ → Affection baylee +1 (Wished him well)
  - „"That's a lot to carry onto a boat."“ → baylee erfährt von Rowan rowan_x_aunt_postcards („His aunt is expecting postcards from the island.“); Affection baylee +2 (Understood the weight)
  - „"Huh. Well, good luck with it."“
- `chat_baylee` Auswahl [Option „"You stand with your shoulders pulled in. I noticed it first thing this morning."…]
  - „"Does it work? Do they get past?"“
  - „"You don't have to do it round me."“
  - „"Honestly, at your size I'd stand however I liked."“ → +baylee_barn_door
- `chat_baylee` Auswahl [Option „"What's a morning like, on the farm?"“ › wenn !chat_baylee_x]
  - „"Do you miss it?"“ → Affection baylee +1 (Asked about the mornings)
  - „"Half four. So you were up before the ship was."“ → baylee erfährt von Rowan rowan_x_slept_on_deck („He spent the night of the crossing out on deck, asleep against the rail and on the bench …“); Rowan erfährt baylee_x_tucked_bag („At dawn on the ferry he tucked the sleeping Rowan's sliding bag back under his a…
- `chat_baylee` Auswahl
  - „"How long have you been playing, Baylee?"“ (nur wenn !chat_baylee_1) → Rowan erfährt baylee_3 („He found the game at nineteen, from a starter deck left on a feed-store counter.“); Rowan erfährt baylee_like_2 („Help with reading card text carefully (he is slow, not dim)“); Rowan erfährt baylee_4 („He knows the real dinosaur behin…
  - „"It's a long way from a dairy farm to a card academy. What brought you?"“ (nur wenn !chat_baylee_2) → Rowan erfährt baylee_x_farm_money („His father put farm money by for the Academy, to go on something that mattered.“); Rowan erfährt baylee_want („To make the farm money mean something.“); +chat_baylee_2; Notiz baylee: „His father put the farm money by for so…
  - „"You stand with your shoulders pulled in. I noticed it first thing this morning."“ (nur wenn !chat_baylee_3) → Rowan erfährt baylee_x_holds_small („He is the tallest first-year by a head and a half and holds his shoulders in so that peop…“); +chat_baylee_3; Notiz baylee: „Stands with his shoulders pulled in so that people can get past, and has forgotten he doe…“
  - „"What's a morning like, on the farm?"“ (nur wenn !chat_baylee_x) → Rowan erfährt baylee_1 („He gets up at half past four every morning because he never learned how not to.“); Rowan erfährt baylee_like_4 („Early breakfasts“); +chat_baylee_x; Notiz baylee: „Wakes at half past four every day. The good bit of a farm morning is b…
  - „Steer the talk to cards.“ (nur wenn !deck_known_baylee)
  - „"I'll leave you in peace, Baylee."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- baylee erfährt von Rowan rowan_x_hometown („He comes from a rainy northern port town.“) (`ferry_baylee`)
- Rowan erfährt baylee_x_dairy_farm („He comes from a dairy farm with some corn, 'north of everything'.“) (`ferry_baylee`)
- Rowan erfährt baylee_x_cows_easier („He finds cows easier to talk to than people: they tell you when they are upset.“) (`ferry_baylee`)
- Notiz baylee: „From a dairy farm. Says cows are easier to talk to.“ (`ferry_baylee`)
- +baylee_from_farm (`ferry_baylee`)
- Rowan erfährt baylee_deck („Plays Big Stomp! (Gigantisaurs).“) (`ferry_baylee`)
- +baylee_said_deck (`ferry_baylee`)
- +baylee_game_offered (`ferry_baylee`)
- +flag_baylee_chat (`ferry_baylee`)
- Rowan erfährt baylee_x_likes_sky („He is too tall for low ceilings and would rather be outside, under more sky.“) (`ferry_baylee`)
- +baylee_room_talked (`bungalow_baylee`)
- baylee erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`mutter_baylee`)
- baylee erfährt von Rowan rowan_x_plays_online („He knows most decks from playing against them online, never from across a real table.“) (`mutter_baylee`)
- Rowan erfährt baylee_x_slow_player („He plays cards slowly and says so himself: 'Slow.'“) (`mutter_baylee`)
- Affection baylee +1 (Knew the deck) (`mutter_baylee`)
- kennt Deck von baylee (`mutter_baylee`)
- kennt Deck von baylee (`post_baylee`)
- baylee erfährt von Rowan rowan_deck („Plays Gather That Storm!.“) (`post_baylee`)
- baylee erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) (`post_baylee`)
- Affection baylee +1 (Talked it through) (`post_baylee`)
- Rowan erfährt baylee_x_dairy_farm („He comes from a dairy farm with some corn, 'north of everything'.“) (`chat_baylee`)
- +baylee_from_farm (`chat_baylee`)
- Notiz baylee: „From a dairy farm, north of everything.“ (`chat_baylee`)
- +chat_baylee_done — wenn chat_baylee_1&&chat_baylee_2&&chat_baylee_3&&chat_baylee_x (`chat_baylee`)
- Rowan erfährt baylee_x_slow_player („He plays cards slowly and says so himself: 'Slow.'“) — Sieg (`chal_baylee`)
- Affection baylee +1 (Quick one, casual) — Sieg (`chal_baylee`)
- Notiz baylee: „Played you a quick, casual game in bungalow 7 before the placements.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_baylee`)
- Rowan erfährt baylee_x_slow_player („He plays cards slowly and says so himself: 'Slow.'“) — Niederlage (`chal_baylee`)
- Affection baylee +1 (Took it easy) — Niederlage (`chal_baylee`)
- Notiz baylee: „Played you a quick, casual game in bungalow 7 before the placements.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_baylee`)
- +chal_baylee_done (`chal_baylee`)
- +chal_baylee_no (`chal_baylee`)

**Figuren (Anzahl Redezeilen):** baylee (105)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `baylee_5` („He cannot swim and has never seen the ocean before the ferry.“) → Freetime baylee, Freetime sunny
- `baylee_cant_swim` → Freetime baylee, Freetime sunny
- weiß `baylee_x_dairy_farm` („He comes from a dairy farm with some corn, 'north of everything'.“) → Freetime baylee
- weiß `baylee_3` („He found the game at nineteen, from a starter deck left on a feed-sto…“) → Freetime baylee
- weiß `baylee_1` („He gets up at half past four every morning because he never learned h…“) → Freetime baylee
<!-- GEN:END -->
