---
id: meet_eberhart
title: Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken
day: 1
time: 
block: Fähre und Insel vor den Placements
strand: character
duty: optional
covers: [ferry_eberhart, chat_eberhart, isle_eberhart, chal_eberhart]
status: ok
---

# Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken

## Kurzfassung
Auf dem Vordeck schichtet ein breiter Junge mit Narbe fremde Koffer rechtwinklig, ohne darum gebeten worden zu sein: Eberhart von Düsterwald, der nur auf Fragen antwortet. Rowan fragt nach Narbe, Training und Mikoto, und Eberhart lässt ihn vor Zeugen mischen. Auf der Insel trägt Eberhart allein die Koffer der Rare Hall hinein, um die Hallenkatze herum, und spielt vor den Placements genau eine Partie.

## Festgelegt
- Code-Szenen: `ferry_eberhart` (Kofferstapel an der vorderen Schottwand; geht direkt in `chat_eberhart` über), `chat_eberhart` (Fragenmenü, auch später über Freetime-Hüllen), `isle_eberhart` (Kies vor der Rare Hall; auch nach den Placements), `chal_eberhart` (Herausforderung bis 13:00).
- Eberhart von Düsterwald: Rare Hall 101 (Koffer mit weißer Schablone „E. v. DÜSTERWALD — RARE 101“, `eberhart_x_dorm`), rote Jacke (Competitive Play), Ärmel hochgeschoben; „not tall, but nearly as wide as he is high“, kurzes dunkles Haar, schwere Brauen, Goldmedaille am Hemd, alte gerade Narbe durch die linke Augenbraue. Stellt sich „Düsterwald. Eberhart.“ vor, mit knapper exakter Kopfverbeugung (`eberhart_habit`). Rückt alles fingerbreit gerade (`eberhart_x_squares_things`); trug Mikotos Koffer (`eberhart_5`).
- „If you have a question, ask it. I do not make conversation. This is not unfriendliness.“ (`eberhart_3`). Trainiert um fünf; das Deck der Fähre ist 41 Schritte rund, gemessen um sechs (`eberhart_1`, `eberhart_x_paces`).
- Rowan lernt ihn sicher kennen, wenn er ihn anspricht (`met_eberhart`; ohne Fährbegegnung auf der Insel: „Vance. You were read out on the Quad. The Wildcard.“). Eberhart weiß, dass Rowan keine Jacke hat; weiß das Schiff vom Wildcard: „In the lounge they are betting on you. I do not bet.“ (`eberhart_x_no_betting`).
- Abzweigungen an Bord: Frage nach dem „v“ → „For forms.“ (tabu, `eberhart_von_asked`, −1, `eberhart_dislike_5`); „cold since three … The lounge is full of people“ → beide meiden Menschenmengen (`eberhart_x_avoids_crowds`, `rowan_x_avoids_crowds`). „Do you train?“ – „Cards. Every night … never once on a table“ → Eberhart weiß von Rowans 4–5 Bildschirmstunden und dem ersten echten Tisch (`eberhart_knows_screen`): „The table is only a different floor.“
- Mit Nathan/Baylee: Nathan staunt; Baylee lobt den Knoten, Eberhart nickt ihm zu (Haltung gegenseitig +1).
- `chat_eberhart`: Narbe vom akademischen Fechten (Mensur): „It is the mark of having stood still.“ (`eberhart_4`); Rowans Liste dessen, wovor er nicht zurückweicht: „Cards.“ – „One thing is a list.“ Morgenprogramm: Laufen, Kraft, dann 40 Minuten mischen, abheben, geben (`eberhart_2`; „A sloppy shuffle is bad footwork“, `eberhart_dislike_3`); „It is not a game to me.“ (`eberhart_x_not_a_game`). „Show me. Shuffle.“: Rowan mischt, die Finger versagen, eine Karte dreht sich um → Eberhart weiß von den zitternden Händen, verordnet „ten minutes each day with somebody watching. Anybody. A gull.“ (`eberhart_saw_shuffle`); oder Rowan schiebt es auf und nennt eine Zeit (`eberhart_shuffle_owed`; „On the island. This week.“ bzw. „Tomorrow. After supper.“). Über Mikoto (nur nach Mikotos Gespräch): Der Koffer stand im Weg; danach las Eberhart „Yamaguchi, Rare 101“; den Spitznamen („Ebi“) will er nicht hören, erwartet aber, dass Mikoto weitermacht; er bleibt im Zimmer („One does not change the draw“, `eberhart_x_keeps_room`); „If a person mocks him for the laughing, you may tell me which person.“ (`eberhart_x_protects_mikoto`).
- Insel: Rowan hat inzwischen eine Jacke („That subject is closed.“). Eberhart trägt die Rare-Hall-Koffer allein hinein (der Pförtner hat ein schlechtes Knie); eine graue Katze schläft auf der dritten Stufe, sie gehört der Hall, „It is not mine.“ (`eberhart_7`). Zu den Domes sind es 610 Schritte; „The tables are good. The chairs are too low.“ (`eberhart_x_chairs_low`). Rat vor dem Duell: vorn sitzen, beide Füße auf dem Boden, mischen, bevor man den Gegner ansieht. Nach den Placements kommentiert er Rowans Ergebnis.
- Herausforderung (`chal_eberhart_done`): genau eine Partie auf der dritten Stufe, die Katze als Schiedsrichter; Rowans Mischen zählt als die zehn Minuten. Bei Niederlage: „Your hands shook until the fourth turn … Train from the fourth turn.“

## Ton
Knapp, förmlich, deutsch geprägte Satzstellung, ohne Smalltalk; trockene Komik aus Genauigkeit („They would not dare“). Unter der Strenge eine verlässliche Fürsorge, die Rowan erst nach und nach bemerkt.

## Offene Fäden
- Rowans tägliche „zehn Minuten mischen unter Blicken“ bzw. die versprochene Zeit (`eberhart_shuffle_owed`); Eberhart „hat mitgezählt“.
- Das tabuisierte „von“ und die „große“ Familie zu Hause.
- Eberhart und Mikoto in Zimmer 101 („Ebi“, Schutzversprechen).
- Die Rare-Hall-Katze, die „nicht seine“ ist.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~2206 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_eberhart` — 32-deck-b.js:1013 · ~715 Wörter
- `chat_eberhart` — 32-deck-b.js:1148 · ~744 Wörter
- `isle_eberhart` — 32-deck-b.js:1431 · ~580 Wörter
- `chal_eberhart` — 46-isle-challenge.js:546 · ~167 Wörter

**Auslöser:**
- Platz `ferry_deck` (eberhart) → `ferry_eberhart`
- aufgerufen von `talkw_eberhart_post_placement` in Freetime eberhart
- aufgerufen von `talkw_eberhart_evening1` in Freetime eberhart
- aufgerufen von `talkw_eberhart_day2` in Freetime eberhart
- aufgerufen von `talkw_eberhart_day2@gym` in Freetime eberhart
- aufgerufen von `talkw_eberhart_day2@main_gate` in Freetime eberhart
- aufgerufen von `talkw_eberhart_day2@rare_lobby` in Freetime eberhart
- aufgerufen von `talkw_eberhart_classes` in Freetime eberhart
- aufgerufen von `talkw_eberhart_club_fair` in Freetime eberhart
- aufgerufen von `talkw_eberhart_bonfire` in Freetime eberhart
- aufgerufen von `talkw_eberhart_town` in Freetime eberhart
- aufgerufen von `talkw_eberhart_beach` in Freetime eberhart
- aufgerufen von `talkw_eberhart_week2` in Freetime eberhart
- aufgerufen von `talkw_eve_eberhart_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_evening1` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_day2` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_classes` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_town` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_beach` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `chat_mikoto_offered` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto]
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_eberhart` ← Freetime eberhart [wenn !s.flags["met_" + id]]; Freetime eberhart [wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})["met_" + id]]; `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“) [wenn FIRST("inya")(s) && !MT(s, "eberhart")]
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `mikoto_said_ebi` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 ||…]
- `placement_done` ← `pl_final` (Tag 1, „Rangkarten“)
- `placement_lost` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) < 2]
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `ferry_eberhart` Auswahl [wenn nicht met_eberhart]
  - „Catch the case before it goes.“ → Affection eberhart +2 (Caught the case)
  - „"That one at the top is about to go."“ → Affection eberhart +1 (Gave a useful warning)
  - „"Are you crew? You don't look like crew."“
- `ferry_eberhart` Auswahl [wenn nicht met_eberhart]
  - „"What's the 'v' for, on your trunk?"“ → Rowan erfährt eberhart_dislike_5 („Questions about the 'von'“); Affection eberhart -1 (Asked about the 'von'); +eberhart_von_asked
  - „"It comes later, they tell me. I've been cold since three this morning."“ → eberhart erfährt von Rowan rowan_x_avoids_crowds („He stayed out in the cold on deck from three in the morning rather than sit in the crowde…“); Rowan erfährt eberhart_x_avoids_crowds („He avoids crowded rooms; on the ferry he stayed out of the full lounge to…
  - „"People keep telling me that."“
- `ferry_eberhart` Auswahl [wenn nicht met_eberhart]
  - „"Cards. Every night, for years. On a screen; never once on a table."“ → eberhart erfährt von Rowan rowan_x_first_table („He had never played on a physical table in front of people before the placements.“), rowan_x_screen_hours („For years he played four or five hours every night on a screen.“); Affection eberhart +2 (Trains every…
  - „"Does staying awake count?"“
  - „"Not the way you do, by the look of you."“
- `ferry_eberhart` Auswahl [wenn met_eberhart › wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offere…]
  - „"I have a question. You said to ask."“
  - „Nod, and leave him to his post.“
- `chat_eberhart` Auswahl [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_eberhart_3…]
  - „"Did it hurt?"“
  - „"Did you win?"“
  - „"That sounds insane."“
- `chat_eberhart` Auswahl [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_eberhart_3…]
  - „Take out your deck and shuffle.“ → eberhart erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); Affection eberhart +2 (Shuffled when asked); +eberhart_saw_shuffle; Notiz eberhart: „Saw your hands shake on the shuffle and called it a th…
  - „"You first."“ → Affection eberhart +1 (Named a time); +eberhart_shuffle_owed
  - „"Not with somebody watching."“
  - „"Forty minutes every morning? You must really love the game."“
- `chat_eberhart` Auswahl [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_eberhart_3…]
  - „"It rather suits you."“ (nur wenn mikoto_said_ebi) → Affection eberhart -1 (Liked the nickname)
  - „"He doesn't mean anything by it. Or by the laughing."“ → eberhart erfährt von Rowan mikoto_2 („He laughs when he is nervous, which is nearly always, and it is never at the right time.“); Affection eberhart +2 (Spoke up for Yamaguchi)
  - „"Will you ask for a different room?"“ → Rowan erfährt eberhart_x_keeps_room („He will not ask to move out of Rare Hall 101 away from Mikoto: 'One does not change the d…“)
- `chat_eberhart` Auswahl [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_eberhart_3)]
  - „"The scar. Is it rude to ask?"“ (nur wenn !chat_eberhart_1) → Rowan erfährt eberhart_4 („The scar through his left eyebrow is from academic fencing, and he considers it a mark of…“); Affection eberhart +2 (Asked directly); +chat_eberhart_1; Notiz eberhart: „The scar is from academic fencing. He calls it the mark of havi…
  - „Ask what his mornings look like.“ (nur wenn !chat_eberhart_2) → Rowan erfährt eberhart_2 („He bows before and after every duel and regards a sloppy shuffle as bad footwork.“), eberhart_dislike_3 („Sloppiness with cards“); Rowan erfährt eberhart_x_not_a_game („Cards are not a game to him but a discipline to train, like foo…
  - „"Mikoto, the boy with the gull. He says you carried his trunk up the gangway."“ (nur wenn chat_mikoto_offered && !chat_eberhart_3) → Rowan erfährt eberhart_x_rooms_with_mikoto („He shares Rare Hall 101 with Mikoto Yamaguchi.“), eberhart_5 („He carries other people's heavy things without being asked and leaves before he can be th…“); Rowan erfährt eberhart_6 („His roommate calls him by a cu…
  - „"That's all. Thank you."“
- `isle_eberhart` Auswahl [wenn nicht isle_eberhart_done]
  - „"You must be used to a big house. Somebody to carry things for you, at home?"“
  - „Take the other handle of the next one.“ → Rowan erfährt eberhart_x_squares_things („He cannot leave things crooked: he squares trunks and luggage to the finger's width and t…“); Affection eberhart +2 (Took the other handle)
  - „"Whose cat is that?"“ → Rowan erfährt eberhart_7 („He feeds the Rare Hall cat from his own plate and denies that the cat is his.“); Affection eberhart +1 (Noticed the cat)
  - „"Nobody asked you to do this, did they?"“
- `isle_eberhart` Auswahl [wenn nicht isle_eberhart_done]
  - „"On the ship you said to ask, if I had a question. I still have one."“ (nur wenn !(!eberhart_ferry_met || (chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_eberhart_3))))
  - „Challenge Eberhart to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the trunks.“
- `isle_eberhart` Auswahl [wenn isle_eberhart_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" …]
  - „Challenge Eberhart to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the door.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt eberhart_5 („He carries other people's heavy things without being asked and leaves before he can be th…“) — wenn nicht met_eberhart (`ferry_eberhart`)
- Rowan erfährt eberhart_x_squares_things („He cannot leave things crooked: he squares trunks and luggage to the finger's width and t…“) — wenn nicht met_eberhart (`ferry_eberhart`)
- Rowan erfährt eberhart_habit („a short, correct bow of the head in place of hello, thank you or goodbye“) — wenn nicht met_eberhart (`ferry_eberhart`)
- Rowan erfährt eberhart_x_dorm („He lives in Rare Hall.“) — wenn nicht met_eberhart (`ferry_eberhart`)
- lernt eberhart kennen (Eberhart von Düsterwald) — wenn nicht met_eberhart (`ferry_eberhart`)
- nathan bezeugen eberhart_5 („He carries other people's heavy things without being asked and leaves…“) — wenn nicht met_eberhart › wenn follow_nathan (`ferry_eberhart`)
- Haltung eberhart→baylee +1 (Baylee noticed his knot) — wenn nicht met_eberhart › wenn follow_nathan && follow_baylee (`ferry_eberhart`)
- Haltung baylee→eberhart +1 (Admired his knot and got a nod) — wenn nicht met_eberhart › wenn follow_nathan && follow_baylee (`ferry_eberhart`)
- $ferry_talked += 1 — wenn nicht met_eberhart (`ferry_eberhart`)
- Notiz eberhart: „Stacks other people's luggage square without being asked.“ — wenn nicht met_eberhart (`ferry_eberhart`)
- eberhart erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht met_eberhart › wenn ship_knows_wildcard (`ferry_eberhart`)
- Rowan erfährt eberhart_x_no_betting („He does not bet.“) — wenn nicht met_eberhart › wenn ship_knows_wildcard (`ferry_eberhart`)
- eberhart erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_eberhart › wenn ship_knows_wildcard (`ferry_eberhart`)
- eberhart erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_eberhart › wenn !ship_knows_wildcard (`ferry_eberhart`)
- Rowan erfährt eberhart_1 („He trains to a written regimen pinned square to his wall: five in the morning, every day.“), eberhart_x_paces („He measures distances in paces: the ferry deck is forty-one round, Rare Hall to the domes…“) — wenn nicht met_eberhart (`ferry_eberhart`)
- Rowan erfährt eberhart_3 („He says no to nearly every invitation, politely, and means nothing unfriendly by it.“) — wenn nicht met_eberhart (`ferry_eberhart`)
- +eberhart_ferry_met — wenn nicht met_eberhart (`ferry_eberhart`)
- +chat_eberhart_done — wenn chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_eberhart_3) (`chat_eberhart`)
- Rowan erfährt eberhart_5 („He carries other people's heavy things without being asked and leaves before he can be th…“) — wenn nicht isle_eberhart_done (`isle_eberhart`)
- eberhart erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht isle_eberhart_done › wenn !met_eberhart (`isle_eberhart`)
- Rowan erfährt eberhart_habit („a short, correct bow of the head in place of hello, thank you or goodbye“) — wenn nicht isle_eberhart_done › wenn !met_eberhart (`isle_eberhart`)
- Rowan erfährt eberhart_x_dorm („He lives in Rare Hall.“) — wenn nicht isle_eberhart_done › wenn !met_eberhart (`isle_eberhart`)
- lernt eberhart kennen (Eberhart von Düsterwald) — wenn nicht isle_eberhart_done (`isle_eberhart`)
- Rowan erfährt eberhart_x_paces („He measures distances in paces: the ferry deck is forty-one round, Rare Hall to the domes…“), eberhart_x_chairs_low („He thinks the chairs in the domes are too low, and told the floor judge so.“) — wenn nicht isle_eberhart_done (`isle_eberhart`)
- eberhart erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_eberhart_done › wenn placement_won (`isle_eberhart`)
- eberhart erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_eberhart_done › wenn placement_lost (`isle_eberhart`)
- Notiz eberhart: „Carried the Rare Hall trunks in by himself. Walks round the Hall's cat and says it is not…“ — wenn nicht isle_eberhart_done (`isle_eberhart`)
- +isle_eberhart_done — wenn nicht isle_eberhart_done (`isle_eberhart`)
- Rowan erfährt eberhart_7 („He feeds the Rare Hall cat from his own plate and denies that the cat is his.“) — wenn isle_eberhart_done (`isle_eberhart`)
- Rowan erfährt eberhart_like_6 („The cat“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_eberhart`)
- Affection eberhart +2 (A clean bout) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_eberhart`)
- Notiz eberhart: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_eberhart`)
- eberhart erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_eberhart`)
- Affection eberhart +1 (Stood to the end) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_eberhart`)
- Notiz eberhart: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_eberhart`)
- +chal_eberhart_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_eberhart`)
- Rowan erfährt eberhart_1 („He trains to a written regimen pinned square to his wall: five in the morning, every day.“) — wenn !!s.flags[P + "_done"] (`chal_eberhart`)
- +chal_eberhart_no — wenn !!s.flags[P + "_done"] (`chal_eberhart`)

**Figuren (Anzahl Redezeilen):** eberhart (88), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `eberhart_shuffle_owed` → Freetime eberhart
- weiß `eberhart_x_chairs_low` („He thinks the chairs in the domes are too low, and told the floor jud…“) → Freetime eberhart
- `isle_eberhart_done` → Freetime eberhart
<!-- GEN:END -->
