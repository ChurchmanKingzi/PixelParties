---
id: meet_baylee
title: Baylee – Gespräche an der Reling und im Bungalow
day: 1
time: 
block: Fähre und Insel vor den Placements
strand: character
duty: optional
covers: [ferry_baylee, bungalow_baylee, deck_baylee, mutter_baylee, post_baylee, chat_baylee, chal_baylee]
status: ok
---

# Baylee – Gespräche an der Reling und im Bungalow

## Kurzfassung
Rowan stellt sich zu Baylee an die Reling: lange, gemütliche Pausen, Fragen nach Nathan, nach dem Meer oder den Kühen, Baylees Dinosaurier-Deck, auf Wunsch ein lockeres Spiel an Bord. Auf der Insel trifft er ihn im gemeinsamen Bungalow 7 wieder, kann ihn vor den Placements herausfordern und in Kennenlerngesprächen Farm, Lesen, Haltung und Morgen erfragen.

## Festgelegt
- Code-Szenen: `ferry_baylee` (Vordeck; in der Lounge nur „More sky.“ – er steht gebückt unter der Decke, `baylee_x_likes_sky`), `bungalow_baylee` (Bungalow 7, vor 13:30), `chal_baylee` (Herausforderung im Bungalow bis 13:00), `deck_baylee`/`mutter_baylee`, `post_baylee` (nach dem Fährspiel), `chat_baylee` (Fragenmenü). `chat_baylee`, `deck_baylee`, `post_baylee` laufen auch später über Baylees Freetime-Hüllen (nach den Placements, Abend 1, Tag 2, Kurse, Club Fair, Bonfire, Stadt, Strand, Woche 2, Truth or Dare).
- Auf jedem Pfad von `ferry_baylee` (Erstgespräch): Rowan sagt, er komme vom Festland, „A town with one bus“ (Baylee weiß: rainy northern port town, `rowan_x_hometown`). Baylee stammt von einer Milchfarm mit etwas Mais, „North of everything“ (`baylee_from_farm`); „Cows are easier to talk to. They tell you when they're upset.“ Er spielt Big Stomp (Dinosaurier/Gigantisaurs, `baylee_deck`): „Not good. Fun, though.“ Er bietet ein Spiel „later“ an (`baylee_game_offered`). Rowan murmelt dabei Baylees Deckplan herunter (`mutter_baylee`): Heroes Güldefaber, Kit, Alex; Summoning Magic stapeln, bis ein Hero einen Gigantisaurus ruft; vier Chimeras; „Slow. Honest.“ → Baylee weiß, dass Rowan Decks auswendig analysiert und nur online kennt (`rowan_x_reads_decks`, `rowan_x_plays_online`); Baylee: „Folks think I'm asleep, those first turns. I'm not asleep.“
- Abzweigung Nathan („Is he always like this?“): Baylee lernte Nathan am Hafen kennen, Nathan saß im Bus neben ihm und erzählte seine ganze Familie (`baylee_x_met_nathan_bus`); „either a problem or the best thing that happened to me this year … Still working that out.“ Ggf. „Most folks wait and see if I'm friendly. He didn't wait.“ (`baylee_x_folks_wait`) oder „Wait for the dog.“ (Nathans Hundegeschichte nach der Plakette).
- Abzweigung Reling: Baylee war nie auf dem Meer und kann nicht schwimmen; der Viehteich zu Hause ist hüfttief (`baylee_5`, `baylee_cant_swim`). Optional weiß Baylee, dass Rowan an Deck geschlafen hat (`rowan_x_slept_on_deck`).
- Zweite Wahl: Kuh-Signale (Ohren zurück, Schwanz, abseits mit dem Gesicht zum Zaun; „Folks do the same.“); oder Rowan gesteht Nervosität vor dem ersten echten Tisch heute (`told_baylee_nerves`, Baylee weiß `rowan_x_first_table`; Baylee: „Me too“, „Big fella, small ship … You learn to look calm“, „Tables are just tables, though. They hold things up.“); oder Nathan als laute Färse, die jeden Morgen in denselben Zaun lief (`baylee_x_nathan_heifer`).
- Fährspiel (`flag_baylee_game`, nur nach Angebot): „Quick one. Casual.“ Gewinnt Rowan, hat er Alex/den Chimera-Rufer getötet, bevor die Chimera kam; Baylee hat fünf Gigantisaur Chimeras (Deck braucht vier) und schenkt Rowan eine (`baylee_gave_chimera`, Karte „Gigantisaur Chimera“) oder Rowan lehnt ab (`baylee_gift_refused`). Verliert Rowan: Chimera in Zug sechs, „Lucky. Sorry.“ In beiden Fällen bemerkt Baylee, dass Rowans Hände die ersten Züge zitterten (`rowan_x_hands_shake`) und kennt Rowans Deck.
- Bungalow 7 (Insel, Tag 1): Baylee sitzt auf dem tiefblauen Bett, vier Dinge auf seiner Truhe, Turnierplakat an der Wand: „It's a good room.“ Über Nathan: „He talks. I listen. It evens out … He just doesn't know where the volume knob is.“ (`baylee_x_on_nathan`).
- Herausforderung im Bungalow (`chal_baylee_done`, einmal; danach „Save some for the dome“): Spiel auf der Bettdecke mit Tischpreis; „You'll do fine in there.“ Nach 13:00: „Half one. Go on.“
- `chat_baylee`-Wissen: spielt seit einem Jahr, Starterdeck lag auf dem Tresen des Futtermittelladens (`baylee_3`); liest langsam, Finger unter der Zeile, „slow, not dim“ (`baylee_like_2`); hat alle Dinosaurierbücher der Kreisbücherei gelesen, die Karten liegen manchmal falsch (`baylee_4`). Rowan kann gestehen, dass er überfliegt und an „may“ verloren hat (`rowan_x_skims`). Der Vater legte Farmgeld für etwas, „that mattered“ zurück (`baylee_x_farm_money`, `baylee_want`); ggf. erfährt Baylee, dass Rowans Tante Postkarten erwartet („Send them.“, `rowan_x_aunt_postcards`). Schultern eingezogen, damit Leute vorbeikommen (`baylee_x_holds_small`; bei „stand however I liked“ `baylee_barn_door`). Steht jeden Morgen um halb fünf auf (`baylee_1`), Frühstück ist das Beste (`baylee_like_4`); ggf.: Er lief nachts das Deck ab und schob dem schlafenden Rowan auf der Bank unter dem Rettungsboot die rutschende Tasche zurück (`baylee_x_tucked_bag`).
- Rowan kennt Baylee sicher schon aus `ferry_prologue`; hier wird er nicht neu vorgestellt.

## Ton
Langsam, warm, voller Pausen („a comfortable pause, deep and slow, with a gull in it“); Baylee in kurzen, bäuerlichen Ein- bis Fünfwortsätzen mit Tier- und Wettervergleichen, trockener Humor ohne Lächeln. Rowan wird neben ihm ruhiger.

## Offene Fäden
- „Wait for the dog“ – Nathans Hundegeschichte nach der Plakette.
- Baylee kann nicht schwimmen (wichtig für Strand, Boote, Wasser).
- „Ask me which [dinosaurs the cards get wrong], some time. It takes a while.“
- Rowans Postkarten an die Tante („Send them.“).
- Gigantisaur Chimera als Geschenk (bei Fährsieg).
- Baylees Versuch, die Schultern nicht mehr einzuziehen („I'll work up to it.“).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (7, zusammen ~2295 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_baylee` — 31-deck-a.js:359 · ~880 Wörter
- `bungalow_baylee` — 46-isle-challenge.js:781 · ~115 Wörter
- `deck_baylee` — 31-deck-a.js:686 · ~58 Wörter
- `mutter_baylee` — 31-deck-a.js:714 · ~105 Wörter
- `post_baylee` — 31-deck-a.js:731 · ~332 Wörter
- `chat_baylee` — 31-deck-a.js:526 · ~678 Wörter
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
- nichts

**Entscheidungen des Spielers:**
- `ferry_baylee` Auswahl [wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge" › Option „"He's foun…]
  - „"He did say hello first. That has to count for something."“ → Rowan erfährt baylee_x_folks_wait („Most people wait to see whether he is friendly before they speak to him; Nathan didn't wa…“)
  - „"I've known him one morning, and I already know there's a plate."“
- `ferry_baylee` Auswahl [wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge" › Option „"You're ho…]
  - „"Then I'd keep the hand exactly where it is."“
  - „"The rail's sound. I slept against it half the night."“ → baylee erfährt von Rowan rowan_x_slept_on_deck („He spent the night of the crossing out on deck, asleep against the rail and on the bench …“)
- `ferry_baylee` Auswahl [wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge"]
  - „"He's found a new audience. Is he always like this?"“ → Rowan erfährt baylee_x_met_nathan_bus („He met Nathan at the harbor; Nathan sat next to him on the bus and told him his whole fam…“); Affection baylee +1 (Asked about Nathan)
  - „"You're holding that rail as if it might leave without you."“ → Rowan erfährt baylee_5 („He cannot swim and has never seen the ocean before the ferry.“); +baylee_cant_swim; Notiz baylee: „Cannot swim. Had never seen the sea before this crossing.“; Affection baylee +2 (Noticed the rail)
- `ferry_baylee` Auswahl [wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge"]
  - „"How does a cow tell you she's upset?"“ → Affection baylee +2 (Asked about the cows)
  - „"People are harder. I'm a bit nervous about today, to be honest. First real table, first real people."“ → baylee erfährt von Rowan rowan_x_first_table („He had never played on a physical table in front of people before the placements.“); Rowan erfährt baylee_x_looks_calm („He gets nervous too, but learned to look calm, because a big fellow on a small ship gets …“…
  - „"And Nathan? Where does he come, next to a cow?"“ → Rowan erfährt baylee_x_nathan_heifer („He compares Nathan to a loud heifer he once had that walked into the same fence every mor…“); Affection baylee +1 (Let him say it his way)
- `ferry_baylee` Auswahl [wenn flag_baylee_chat]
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
- baylee erfährt von Rowan rowan_x_hometown („He comes from a rainy northern port town.“) — wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge" (`ferry_baylee`)
- Rowan erfährt baylee_x_dairy_farm („He comes from a dairy farm with some corn, 'north of everything'.“) — wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge" (`ferry_baylee`)
- Rowan erfährt baylee_x_cows_easier („He finds cows easier to talk to than people: they tell you when they are upset.“) — wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge" (`ferry_baylee`)
- Notiz baylee: „From a dairy farm. Says cows are easier to talk to.“ — wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge" (`ferry_baylee`)
- +baylee_from_farm — wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge" (`ferry_baylee`)
- Rowan erfährt baylee_deck („Plays Big Stomp! (Gigantisaurs).“) — wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge" (`ferry_baylee`)
- +baylee_said_deck — wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge" (`ferry_baylee`)
- +baylee_game_offered — wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge" (`ferry_baylee`)
- +flag_baylee_chat — wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge" (`ferry_baylee`)
- Rowan erfährt baylee_x_likes_sky („He is too tall for low ceilings and would rather be outside, under more sky.“) — wenn nicht flag_baylee_chat › wenn s.location==="ferry_lounge" (`ferry_baylee`)
- +baylee_room_talked — wenn nicht baylee_room_talked (`bungalow_baylee`)
- baylee erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`mutter_baylee`)
- baylee erfährt von Rowan rowan_x_plays_online („He knows most decks from playing against them online, never from across a real table.“) (`mutter_baylee`)
- Rowan erfährt baylee_x_slow_player („He plays cards slowly and says so himself: 'Slow.'“) (`mutter_baylee`)
- Affection baylee +1 (Knew the deck) (`mutter_baylee`)
- kennt Deck von baylee (`mutter_baylee`)
- kennt Deck von baylee (`post_baylee`)
- baylee erfährt von Rowan rowan_deck („Plays Gather That Storm!.“) (`post_baylee`)
- baylee erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) (`post_baylee`)
- Affection baylee +1 (Talked it through) (`post_baylee`)
- Rowan erfährt baylee_x_dairy_farm („He comes from a dairy farm with some corn, 'north of everything'.“) — wenn nicht baylee_from_farm (`chat_baylee`)
- +baylee_from_farm — wenn nicht baylee_from_farm (`chat_baylee`)
- Notiz baylee: „From a dairy farm, north of everything.“ — wenn nicht baylee_from_farm (`chat_baylee`)
- +chat_baylee_done — wenn chat_baylee_1&&chat_baylee_2&&chat_baylee_3&&chat_baylee_x (`chat_baylee`)
- Rowan erfährt baylee_x_slow_player („He plays cards slowly and says so himself: 'Slow.'“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_baylee`)
- Affection baylee +1 (Quick one, casual) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_baylee`)
- Notiz baylee: „Played you a quick, casual game in bungalow 7 before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_baylee`)
- Affection baylee +1 (Took it easy) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_baylee`)
- +chal_baylee_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_baylee`)
- +chal_baylee_no — wenn !!s.flags[P + "_done"] (`chal_baylee`)

**Figuren (Anzahl Redezeilen):** baylee (105)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `baylee_5` („He cannot swim and has never seen the ocean before the ferry.“) → Freetime baylee, Freetime sunny
- `baylee_cant_swim` → Freetime baylee, Freetime sunny
- weiß `baylee_x_dairy_farm` („He comes from a dairy farm with some corn, 'north of everything'.“) → Freetime baylee
- weiß `baylee_3` („He found the game at nineteen, from a starter deck left on a feed-sto…“) → Freetime baylee
- weiß `baylee_1` („He gets up at half past four every morning because he never learned h…“) → Freetime baylee
<!-- GEN:END -->
