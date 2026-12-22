---
id: meet_sunny
title: Sunny auf der Reling
day: 1
time: "08:00"
block: Fähre (Heck)
strand: character
duty: optional
covers: [ferry_sunny, deck_sunny, post_sunny, chat_sunny, isle_sunny, chal_sunny]
status: ok
---

# Sunny auf der Reling

## Kurzfassung
Auf der unteren Relingstange über dem Kielwasser sitzt Sunny Aldane barfuß, fängt einen halben Kartenstapel blind hinterm Rücken, macht Rowan ein Kompliment über seine Schultern und sagt nach drei Minuten „I like you. There, said it.“ Sie fordert ihn zu einem Spiel um zehn Liegestütze heraus; im Gespräch erzählt sie von Schulter, Schwimmkarriere, ehrlicher Direktheit, dem Morgenschwimmen und Freddie. Auf der Insel steht sie knöcheltief in der Bucht und zählt Freddies Tauchsekunden – spielen will sie nicht, solange jemand im Wasser ist.

## Festgelegt
- Aussehen (Kanon): groß, roter Blazer mit blauem Kragen offen über Badeanzug, Handtuch als Schal, helle Ringe von der Schwimmbrille, nasser Pferdeschwanz (ein Matrose hat ihr morgens einen Eimer Meerwasser über den Kopf gekippt, „Second time I asked“). Kartentricks blind (`sunny_x_card_tricks`). Abschluss-Ausruf „No dramas!“ (`sunny_habit`).
- Sunny Aldane, Sportstipendium, ab Montag Rettungsschwimmerin der Insel (`sunny_1`; Tag 1 ist ein Montag – „not on shift till Monday“ meint den nächsten). Sie schwimmt jeden Tag zwei Kilometer vor dem Frühstück (`sunny_2`, `sunny_said_two_k`). Rowan lernt sie kennen (`met_sunny`) auf der Fähre oder an der Bucht.
- Sunny weiß `rowan_x_wildcard` (wenn das Schiff es weiß) bzw. `rowan_x_no_jacket`. Sagt Rowan, er schwimme „Badly. Mostly sideways.“, weiß sie `rowan_x_swims_badly` (`sunny_rowan_sideways`, „Give me a week“).
- „I like you. There, said it.“ (`sunny_said_likes`, `sunny_3`) – sie sagt es sofort, wenn sie es beschließt, und ebenso sofort, wenn es aufhört. Antwort „I think I like you too“ gibt Aff +3.
- Spiel um zehn Liegestütze auf den Planken (`flag_sunny_game`, nur an Bord): Gewinnt Rowan, macht Sunny zehn (zählt „Nine — I'm lying, that was six“) und schenkt ihm „Slippery Pengu“, ihre Lieblingskarte, als Trophäe (`sunny_gave_pengu`) – oder Rowan lehnt ab (`sunny_gift_refused`). Verliert Rowan, macht er zehn und liegt lachend neben ihr und einer Möwe (Aff +4). Danach kennt Sunny Rowans Deck (Storm: „It doesn't slide. It just waits.“).
- Deck: Slip 'n Slide (Eis) – Pengu, Polar, Snobbit, Snowman, Skates, Spikeblock, Whoolmoth, Ingo wird pro Rutschen bezahlt; Rowan nennt die Schwäche (Rutschen erst im nächsten Zug, Papier-HP; Sunny weiß `rowan_x_reads_decks`). „Cute“ kränkt sie (`sunny_dislike_1`).
- `chat_sunny`: Butterfly, aufgewachsen in Coralhaven im heißen Norden (`sunny_6`); mit 17 Schulter kaputt, gerissenes Labrum, zwei Operationen (`sunny_x_shoulder`); Karten gelernt in Physio-Wartezimmern (`sunny_4`). 200 m Schmetterling, Zweite bei den nationalen Junioren um eine Handbreite (`sunny_x_second_nationals`); „Next time“ kränkt sie (es gibt keins, Aff −1). Hält „lifeguard“ nicht für „nice girl“. Sie findet Ashton gut aussehend („Great jaw. Knows it.“) und will es ihm bald sagen (`sunny_x_eyes_ashton`); Warten kann sie nicht (`sunny_x_hates_waiting`). Morgens um sechs ist das Wasser ruhig; sie lädt Rowan ein (`sunny_invited_swim`, `sunny_x_quiet_water`).
- Kennt Rowan Freddie: Sunny und Freddie lernten sich über einen Eimer kennen und schwimmen morgen bei Tagesanbruch um die Wette (`sunny_x_races_freddie`); Sunny will das erste Rennen „leihen“ – erzählt Rowan, Freddie plane dasselbe (`chat_freddie_4`), ist es vorbei damit (Sunny weiß `freddie_x_races_sunny`, Sunny +1 zu Freddie). Sunny hat bemerkt, dass Freddie den ganzen Morgen den Sprung vom Heck abmisst (`freddie_x_eyes_the_drop`, `sunny_x_watches_freddie`).
- Insel (`isle_sunny`, Strand der Commons-Bucht): Rare Hall hat ein 50-m-Becken, sie kam trotzdem ans Meer (`sunny_x_prefers_sea`); Bucht etwa 200 m von Spitze zu Spitze; Mama Odalys: „Wet feet stay off my step.“ „Blue collar, gray collar. The sea's not checking.“ Ihr Platz für sechs Uhr ist diese Bucht, „thirty steps“ von Rowans Bungalow. Sie zählt Freddies Zeit unter Wasser (310 Sekunden; ohne Sprung erfährt Rowan `freddie_x_long_breath`; nach Freddies Sprung vom Heck, `freddie_jumped`, nennt sie Rowan „you bad influence“). Nach den Placements kennt sie Rowans Ergebnis.
- Herausforderung (`chal_sunny`): immer abgelehnt – „I don't look away from somebody in the water.“ (`sunny_x_never_looks_away`, `chal_sunny_no`).
- Nathan (falls dabei) fragt, ob sie ihn retten könnte: „One arm.“; Baylee bräuchte „a plan. And a rope.“

## Ton
Laut, schnell, sonnig und völlig unverstellt; Sunny trägt die Szene mit Tempo und Komplimenten, darunter kurze, sachliche Schatten (Schulter, die Handbreite Rückstand). Rowan darf rot werden.

## Offene Fäden
- Morgenschwimmen um sechs in der Bucht (Einladung).
- Wettschwimmen mit Freddie bei Tagesanbruch an Tag 2; Sunny als Rettungsschwimmerin ab dem nächsten Montag.
- Sunny will Ashton sagen, dass sie ihn mag.
- Revanche „on dry land … Twenty push-ups“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (6, zusammen ~3466 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_sunny` — 36-stern-b.js:9 · ~999 Wörter
- `deck_sunny` — 36-stern-b.js:360 · ~284 Wörter
- `post_sunny` — 36-stern-b.js:408 · ~357 Wörter
- `chat_sunny` — 36-stern-b.js:184 · ~1141 Wörter
- `isle_sunny` — 36-stern-b.js:1581 · ~587 Wörter
- `chal_sunny` — 46-isle-challenge.js:375 · ~98 Wörter

**Auslöser:**
- Platz `ferry_stern` (sunny) → `ferry_sunny`
- aufgerufen von `talkw_sunny_post_placement` in Freetime sunny
- aufgerufen von `talkw_sunny_evening1` in Freetime sunny
- aufgerufen von `talkw_sunny_day2` in Freetime sunny
- aufgerufen von `talkw_sunny_day2@rare_lobby` in Freetime sunny
- aufgerufen von `talkw_sunny_classes` in Freetime sunny
- aufgerufen von `talkw_sunny_club_fair` in Freetime sunny
- aufgerufen von `talkw_sunny_bonfire` in Freetime sunny
- aufgerufen von `talkw_sunny_town` in Freetime sunny
- aufgerufen von `talkw_sunny_beach` in Freetime sunny
- aufgerufen von `talkw_sunny_week2` in Freetime sunny
- aufgerufen von `talkw_eve_sunny_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_sunny_evening1` in Freetime eve
- aufgerufen von `talkw_eve_sunny_day2` in Freetime eve
- aufgerufen von `talkw_eve_sunny_classes` in Freetime eve
- aufgerufen von `talkw_eve_sunny_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_sunny_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_sunny_town` in Freetime eve
- aufgerufen von `talkw_eve_sunny_beach` in Freetime eve
- aufgerufen von `talkw_eve_sunny_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_sunny` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_sunny]; Freetime sunny; Freetime sunny [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]; +3
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `told_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › Option …]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht ship_knows_wildcard › Option „"Vance. Rowan Vance."“]; +1
- `deck_known_sunny` ← `cup_practice` (Tag 16, „Practice Night“) [Option „Wave Sunny over.“ › wenn f.every(g => g(s))]
- `met_ashton` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht isle_ashton_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +9
- `met_freddie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; +10
- `freddie_jumped` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `placement_done` ← `pl_final` (Tag 1, „Rangkarten“)
- `placement_lost` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) < 2]
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `ferry_sunny` Auswahl [wenn nicht met_sunny]
  - „"Thank you, I think. Nobody has ever complimented me before breakfast."“ → Affection sunny +2 (Took the compliment)
  - „"How did you catch all of those without looking?"“ → Affection sunny +1 (Watched the trick)
  - „"Your hair is wet. It hasn't rained."“ → Affection sunny +1 (Noticed the hair)
- `ferry_sunny` Auswahl [wenn nicht met_sunny]
  - „"Well enough that you won't have to fish me out."“ → Affection sunny +1 (Made her list)
  - „"Badly. Mostly sideways."“ → sunny erfährt von Rowan rowan_x_swims_badly („He swims badly, 'mostly sideways'.“); +sunny_rowan_sideways; Rowan erfährt sunny_like_4 („People who try something they are bad at“); Affection sunny +2 (Admitted he's bad at it)
  - „"Is that the lifeguard asking, or you?"“ → Affection sunny +1 (Asked which Sunny)
- `ferry_sunny` Auswahl [wenn nicht met_sunny]
  - „"You've known me for about three minutes."“ → Affection sunny +2 (Asked straight back)
  - „"I think I like you too. I'm just slower at it."“ → Affection sunny +3 (Said it back)
  - „"Race you where, exactly?"“ → Affection sunny +2 (Played along)
  - „Go red and say nothing.“ → Affection sunny +1 (Blushed)
- `ferry_sunny` Auswahl [wenn nicht met_sunny]
  - „"You're on. Ten push-ups for the loser."“ → +sunny_go_game
  - „"Hang on. I'd like to know who I'm losing to first."“
  - „"Not on a wet deck, I'll slip. Find me on land and I'll take your challenge."“
- `ferry_sunny` Auswahl [wenn met_sunny]
  - „"Go on, then. Ten push-ups for the loser."“ (nur wenn !flag_sunny_game) → +sunny_go_game
  - „"Have you got a minute? I'm not done being curious."“ (nur wenn !chat_sunny_done)
  - „Wave and move on.“
- `deck_sunny` Auswahl
  - „"Towel, goggle marks, wet ponytail. Water, then? Deepsea Idols, sharks, something from the deep end?"“ → Affection sunny +2 (Close enough)
  - „"What do you play? I'm guessing it's something with a lot of splash."“
  - „Let the cards wait for now.“ → +deck_skipped_sunny
- `deck_sunny` Auswahl
  - „"It's only a weakness if the other side has the patience to pick them off."“
  - „"I love it. It's a really cute deck."“ → Rowan erfährt sunny_dislike_1 („Being called 'just' the lifeguard or the fun one“); Affection sunny -1 (Called my deck cute)
  - „"Sorry. I read a lot of decklists. It just comes out."“
- `post_sunny` Auswahl [wenn nicht s.duels["ferry_sunny"] !== "won"]
  - „"You're not annoyed?"“
  - „"Rematch on dry land?"“
- `post_sunny` Auswahl [wenn nicht s.duels["ferry_sunny"] !== "won"]
  - „"Thanks. He's going to hate my deck."“ → +sunny_gave_pengu
  - „"Keep him. He's your favorite."“ → +sunny_gift_refused
- `post_sunny` Auswahl [wenn s.duels["ferry_sunny"] !== "won"]
  - „"Is that cards, or swimming?"“
  - „"My arms have chosen. Everything hurts."“
- `chat_sunny` Auswahl [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && !chat_sunn…]
  - „"What happened?"“
  - „"I won't ask."“
- `chat_sunny` Auswahl [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && !chat_sunn…]
  - „"Does it get better?"“
  - „"Second in the country sounds all right to me."“
  - „"Next time, then. You'll get that hand back."“ → Affection sunny -1 (Said next time); +chat_sunny_cold_2
- `chat_sunny` Auswahl [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && !chat_sunn…]
  - „"That's — efficient."“
  - „"Doesn't that get you into trouble?"“
- `chat_sunny` Auswahl [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && !chat_sunn…]
  - „"Doesn't it get dull?"“
  - „"That sounds like the only quiet you get all day."“
- `chat_sunny` Auswahl [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && !chat_sunn…]
  - „"You'd throw a race?"“
  - „"She told me she's letting *you* think you'll win."“ (nur wenn chat_freddie_4) → sunny erfährt von Rowan freddie_x_races_sunny („She is racing Sunny at dawn and means to let Sunny think she is winning for a bit.“); Haltung sunny→freddie +1 (Liked that Freddie is scheming to beat her)
  - „"Racing where? Nobody's seen the island yet."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)
  - „"Racing where?"“ (nur wenn !ABOARD(s))
- `chat_sunny` Auswahl [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && !chat_sunn…]
  - „"Sports scholarship. How does a swimmer end up at a card school?"“ (nur wenn !chat_sunny_1) → Rowan erfährt sunny_6 („She grew up in Coralhaven, a reef town in the hot north, and was national-junior level in…“); Rowan erfährt sunny_x_shoulder („Her shoulder went at seventeen: a torn labrum, two surgeries, and her times never came ba…“); Rowan erfährt …
  - „"You said you got fast. How fast is fast?"“ (nur wenn chat_sunny_1 && !chat_sunny_2) → Rowan erfährt sunny_x_second_nationals („She came second in the 200 meters butterfly at national juniors, by a hand's breadth, and…“); Rowan erfährt sunny_1 („She is on a sports scholarship and lifeguards at the campus pool every afternoon.“), sunny_dislike_1…
  - „"'I like you. There, said it.' Do you say that to everyone?"“ (nur wenn sunny_said_likes && !chat_sunny_3) → Rowan erfährt sunny_3 („She tells people she likes them the moment she decides it — and tells them just as plainl…“); Rowan erfährt sunny_x_eyes_ashton („She likes the look of Ashton ('great jaw, knows it') and means to tell him so by lunch.“); Rowan erfährt …
  - „"Two kilometers before breakfast. Why?"“ (nur wenn sunny_said_two_k && !chat_sunny_x) → Rowan erfährt sunny_x_quiet_water („She swims at six because the water is quiet then: just her and the line on the bottom of …“); Rowan erfährt sunny_like_6 („Early mornings, cold water, big breakfasts“); Affection sunny +2 (Asked about the early swim); +chat…
  - „"Have you met Freddie? Red hair, goggles, a certain amount of seaweed?"“ (nur wenn met_freddie && !chat_sunny_4) → Rowan erfährt sunny_x_races_freddie („She is racing Freddie at dawn, and means to lend her the first race and take every one af…“); Rowan erfährt freddie_x_eyes_the_drop („She has been eyeing the drop off the ferry's stern as if she means to jump.“), sunny_x_…
  - „Steer the talk to cards.“ (nur wenn !deck_known_sunny)
  - „"I'd better see the rest of the ship."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)
  - „"I'd better get going."“ (nur wenn !ABOARD(s))
- `isle_sunny` Auswahl [wenn nicht isle_sunny_done]
  - „"Why here, if you've got fifty meters of your own?"“
  - „"Are you allowed down here? This is the Commons."“
  - „"Is this where six o'clock happens?"“ (nur wenn sunny_invited_swim) → Affection sunny +2 (Remembered six o'clock)
- `isle_sunny` Auswahl [wenn nicht isle_sunny_done]
  - „Stand in the water for a minute.“ → Affection sunny +1 (Got his feet wet)
  - „Challenge Sunny to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „"I'll leave you to the counting."“
- `isle_sunny` Auswahl [wenn isle_sunny_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + i…]
  - „Challenge Sunny to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the counting.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt sunny_x_card_tricks („She can flip half a deck into the air and catch every card behind her back without lookin…“) — wenn nicht met_sunny (`ferry_sunny`)
- sunny erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht met_sunny › wenn ship_knows_wildcard (`ferry_sunny`)
- sunny erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_sunny › wenn !ship_knows_wildcard (`ferry_sunny`)
- Rowan erfährt sunny_1 („She is on a sports scholarship and lifeguards at the campus pool every afternoon.“) — wenn nicht met_sunny (`ferry_sunny`)
- nathan, baylee bezeugen sunny_1 („She is on a sports scholarship and lifeguards at the campus pool ever…“) — wenn nicht met_sunny › wenn follow_nathan (`ferry_sunny`)
- lernt sunny kennen (Sunny Aldane) — wenn nicht met_sunny (`ferry_sunny`)
- Notiz sunny: „Lifeguard on a sports scholarship. Says what she thinks the moment she thinks it.“ — wenn nicht met_sunny (`ferry_sunny`)
- Rowan erfährt sunny_2 („She swims two kilometers before breakfast and thinks everyone should.“) — wenn nicht met_sunny (`ferry_sunny`)
- nathan, baylee bezeugen sunny_2 („She swims two kilometers before breakfast and thinks everyone should.“) — wenn nicht met_sunny › wenn follow_nathan (`ferry_sunny`)
- +sunny_said_two_k — wenn nicht met_sunny (`ferry_sunny`)
- Rowan erfährt sunny_3 („She tells people she likes them the moment she decides it — and tells them just as plainl…“) — wenn nicht met_sunny (`ferry_sunny`)
- +sunny_said_likes — wenn nicht met_sunny (`ferry_sunny`)
- Rowan erfährt sunny_like_8 („Being raced“) — wenn nicht met_sunny (`ferry_sunny`)
- $ferry_talked += 1 — wenn nicht met_sunny (`ferry_sunny`)
- −sunny_go_game (`ferry_sunny`)
- Rowan erfährt sunny_habit („'No dramas' to wave off a problem“) — Sieg (`ferry_sunny`)
- Affection sunny +3 (Took the loss well) — Sieg (`ferry_sunny`)
- Affection sunny +4 (Did the push-ups) — Niederlage (`ferry_sunny`)
- +flag_sunny_game (`ferry_sunny`)
- sunny erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`deck_sunny`)
- kennt Deck von sunny (`deck_sunny`)
- kennt Deck von sunny (`post_sunny`)
- sunny erfährt von Rowan rowan_deck („Plays Gather That Storm!.“) (`post_sunny`)
- Affection sunny +1 (Talked it through) (`post_sunny`)
- +chat_sunny_done — wenn !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && !chat_sunny_done (`chat_sunny`)
- sunny erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht isle_sunny_done › wenn !met_sunny (`isle_sunny`)
- Rowan erfährt sunny_1 („She is on a sports scholarship and lifeguards at the campus pool every afternoon.“) — wenn nicht isle_sunny_done › wenn !met_sunny (`isle_sunny`)
- lernt sunny kennen (Sunny Aldane) — wenn nicht isle_sunny_done › wenn !met_sunny (`isle_sunny`)
- Notiz sunny: „Lifeguard on a sports scholarship. Says what she thinks the moment she thinks it.“ — wenn nicht isle_sunny_done › wenn !met_sunny (`isle_sunny`)
- Rowan erfährt sunny_x_prefers_sea („She would rather swim in the sea than in Rare Hall's fifty-meter pool, because the sea ha…“) — wenn nicht isle_sunny_done (`isle_sunny`)
- Rowan erfährt sunny_x_watches_freddie („She keeps a lifeguard's eye on Freddie and counts how long she stays under.“) — wenn nicht isle_sunny_done (`isle_sunny`)
- Rowan erfährt freddie_x_long_breath („She can float face down for about six minutes at a time, and stays under longer to keep S…“) — wenn nicht isle_sunny_done › wenn !freddie_jumped (`isle_sunny`)
- sunny erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_sunny_done › wenn placement_won (`isle_sunny`)
- sunny erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_sunny_done › wenn placement_lost (`isle_sunny`)
- +isle_sunny_done — wenn nicht isle_sunny_done (`isle_sunny`)

**Figuren (Anzahl Redezeilen):** sunny (120), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `sunny_x_card_tricks` („She can flip half a deck into the air and catch every card behind her…“) → `meet_magnus` (Tag 1, „Magnus, Nummer sechs“)
- weiß `sunny_3` („She tells people she likes them the moment she decides it — and tells…“) → Freetime noor
- `sunny_said_likes` → `sunny_stand` (Tag 20, „Where do I stand“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `flag_sunny_game` → Freetime sunny
- weiß `sunny_x_shoulder` („Her shoulder went at seventeen: a torn labrum, two surgeries, and her…“) → `sunny_hold` (Tag 23–25, „Zu viel“), `q_sunny_start` (Tag 9–66, „Forty Seconds I – Nass beim Frühstück“)
- `sunny_invited_swim` → Freetime sunny
- `chat_sunny_4` → `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)
- weiß `sunny_x_prefers_sea` („She would rather swim in the sea than in Rare Hall's fifty-meter pool…“) → Freetime sunny
<!-- GEN:END -->
