---
id: row_b6
title: Die Veranda von Bungalow 6
day: 1
time: "11:20"
block: Insel (Commons)
strand: character
duty: optional
covers: [row_b6, chat_row_b6, row_b6_coat, row_b6_tea]
status: ok
---

# Die Veranda von Bungalow 6

## Kurzfassung
Auf der Veranda von Bungalow 6, gleich neben Rowans eigenem, halten drei Jungen sorgfältig Abstand voneinander: Sammy brütet im schwarzen Mantel am Rand des Schattens, Tobias sitzt auf der Stufe, Dmitri liegt in der Hängematte. Rowan kann Sammy nach dem Mantel fragen, Tobias nach Saltgate, Dmitri nach der Hängematte oder nur grüßen; danach bleibt er bei einem von ihnen oder fordert einen heraus.

## Festgelegt
- Sammy, Tobias und Dmitri wohnen in Bungalow 6 (`sammy_x_dorm`, `tobias_x_dorm`, `dmitri_x_dorm`), direkt neben Bungalow 7; wer noch fremd ist, stellt sich hier vor (`met_sammy`, `met_tobias`, `met_dmitri`). Kannte Rowan nicht alle, nennt er Bungalow 7 (`row_b6_names`): „We know. We can hear seven.“
- Rowan trägt inzwischen seinen neuen Blazer; Tobias erkennt ihn als neu an den Knitterfalten.
- Hat Sammy auf der Fähre über die beiden Banknachbarn gesprochen (`chat_sammy_ferry_3`), sind genau sie jetzt seine Mitbewohner; Sammy hat Tobias eine Pfefferminz angeboten, Dmitri wurde zweimal am Tag gefragt, ob er atmet.
- Einstieg: Sammys Mantel (die Talkumdose war schon am Hafen leer, `sammy_like_2`), Tobias' Saltgate (`tobias_x_from_saltgate`, `tobias_said_saltgate`: „Same sort of people … a compliment to the row“), Dmitris Hängematte statt Bett mit Einladung in die Nacht (`dmitri_like_1`; nach `dmitri_ferry_tea` „the tea is on me“).
- Gespräch (`chat_row_b6`, `row_b6_coat`, `row_b6_tea`): Sammy schwitzt im Mantel (`sammy_dislike_4`); drei Leute haben ihn gefragt, ob ihm unwohl ist. Tobias hat ihm einen Wasserkrug hingestellt (`tobias_2`). Sammy will „looked at, not looked past“ werden (`sammy_want`). Tobias richtet Rowans Kragen mit vernarbten Knöcheln (`tobias_x_scarred_knuckles`); er will seine sechzehnjährige Schwester aus Saltgate holen (`tobias_4`, `tobias_want`, `tobias_x_sister_sixteen`) und rät, niemandem die eigenen Gründe zu verraten (`tobias_x_keeps_reasons`). Dmitri schläft morgens, wacht nachts und sieht, wer wann heimkommt, ohne es weiterzusagen (`dmitri_1`, `dmitri_3`, `dmitri_habit`); er lädt nach Mitternacht zu Tee ein.
- Von hier starten die Herausforderungen an Sammy und Tobias; Dmitri lehnt tagsüber ab.

## Ton
Drei stille Jungen, drei Arten von Stolz: komisch durch Sammys Mantel, ernst durch Tobias' Schwester, schläfrig-trocken durch Dmitri. Langsames Tempo im Schatten, viel Ungesagtes.

## Offene Fäden
- Dmitris Mitternachtstee (und eine Partie nach Mitternacht).
- Tobias' Schwester in Saltgate – er will nicht mehr darüber reden.
- Sammys nächste Stufe: „who is that“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~1794 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `row_b6` — 38-rows.js:1915 · ~753 Wörter
- `chat_row_b6` — 38-rows.js:2037 · ~841 Wörter
- `row_b6_coat` — 38-rows.js:2196 · ~140 Wörter
- `row_b6_tea` — 38-rows.js:2226 · ~60 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `dmitri_ferry_met` ← `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri]
- `dmitri_ferry_tea` ← `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn !(chat_dmitri_ferry_1 && chat_dmitri_ferry_2 && chat_dmitri_ferr…]
- `met_dmitri` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; +3
- `met_sammy` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy]; +7
- `met_tobias` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn $placement_r2 === id]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +4
- `sammy_ferry_met` ← `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy]
- `tobias_ferry_met` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias]
- `tobias_said_saltgate` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn !(chat_tobias_ferry_1 && chat_tobias_ferry_2) || (chat_sammy_fer…]; Freetime tobias [wenn nicht !!s.flags[k] › Option „"Where are you from, Tobias?"“ › we…]

**Entscheidungen des Spielers:**
- `row_b6` Auswahl [wenn !row_b6_seen]
  - „"That is quite a coat, Sammy. Isn't it hot in that?"“ (nur wenn !chat_sammy_ferry_2) → Affection sammy +3 (Asked about the coat)
  - „"Twenty-nine in the shade, Sammy. How's the talc holding out?"“ (nur wenn chat_sammy_ferry_2) → Rowan erfährt sammy_like_2 („Someone remembering something he said“); Affection sammy +3 (Remembered the talc)
  - „"Where are you from, Tobias? I can't place the accent."“ (nur wenn !tobias_said_saltgate) → Rowan erfährt tobias_x_from_saltgate („He comes from Saltgate, a wet brick mill town nobody has heard of.“); +tobias_said_saltgate; Affection tobias +3 (Plain question)
  - „"Is the row anything like Saltgate, Tobias?"“ (nur wenn tobias_said_saltgate) → Affection tobias +3 (Remembered Saltgate)
  - „"Why are you in the hammock, Dmitri, and not in a bed?"“ → Rowan erfährt dmitri_like_1 („Company after midnight“); Affection dmitri +3 (Curious)
  - „Nod to all three, and keep it short.“
- `chat_row_b6` Auswahl [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "tobias", "d…]
  - „"I'm looking at you."“
  - „"What was the plan?"“
- `chat_row_b6` Auswahl [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "tobias", "d…]
  - „"Do you keep that coat on all the time?"“ (nur wenn !chat_sammy_1 && !chat_sammy_ferry_2)
  - „"You said the coat stays on outdoors. Is that still the rule, now you've felt the sun?"“ (nur wenn !chat_sammy_1 && chat_sammy_ferry_2)
  - „"What brings you here, Sammy?"“ (nur wenn !chat_sammy_2) → Rowan erfährt sammy_want („To be someone people are glad to see — and to stage one night so good that the island tal…“); Affection sammy +3 (Looked at him); +chat_sammy_2
  - „Back to the porch.“
- `chat_row_b6` Auswahl [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "tobias", "d…]
  - „"And the ones with no money? Do they get hidden too?"“ → Rowan erfährt tobias_x_scarred_knuckles („He has scarred knuckles and surprisingly careful hands.“)
  - „"You don't seem worried about blending in."“
- `chat_row_b6` Auswahl [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "tobias", "d…]
  - „"That's a good reason."“
  - „"How old is she?"“ → Rowan erfährt tobias_x_sister_sixteen („His sister is sixteen, still in Saltgate, and sharper than he is.“)
- `chat_row_b6` Auswahl [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "tobias", "d…]
  - „"Is the new jacket really that obvious?"“ (nur wenn !chat_tobias_1) → tobias erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“); Affection tobias +2 (Asked his opinion); +chat_tobias_1
  - „"What do you make of the Academy so far?"“ (nur wenn !chat_tobias_2) → Rowan erfährt tobias_4 („He calls the Academy 'a club for fat cats' and says so in class.“), tobias_want („Enough to get his sister out and set up — and to take it from people who will not feel th…“), tobias_x_from_saltgate („He comes from Saltgate, a wet bri…
  - „Back to the porch.“
- `chat_row_b6` Auswahl [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "tobias", "d…]
  - „"So if I come home late, you'll know."“ → Rowan erfährt dmitri_habit („giving the time of night at which something happened, to the minute“)
  - „"Doesn't anybody sit up with you?"“ → Rowan erfährt dmitri_like_7 („Someone sitting up with HIM for once“)
- `chat_row_b6` Auswahl [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "tobias", "d…]
  - „"Do you ever actually sleep, Dmitri?"“ (nur wenn !chat_dmitri_1) → Rowan erfährt dmitri_2 („He sleeps through most morning lectures with his eyes open.“); Rowan erfährt dmitri_1 („He sits on his bungalow porch every night with a blanket and a thermos, and seems never t…“), dmitri_3 („He knows who came home when, with whom, a…
  - „"What kind of tea is in the thermos?"“ (nur wenn !chat_dmitri_2 && !chat_dmitri_ferry_1) → Rowan erfährt dmitri_5 („He makes tea in a steel thermos strong enough to stand a spoon in, and shares it with any…“)
  - „"Is the tea any better on dry land?"“ (nur wenn !chat_dmitri_2 && chat_dmitri_ferry_1) → Rowan erfährt dmitri_5 („He makes tea in a steel thermos strong enough to stand a spoon in, and shares it with any…“)
  - „Back to the porch.“
- `chat_row_b6` Auswahl [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "tobias", "d…]
  - „Challenge Sammy to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Challenge Tobias to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Challenge Dmitri to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Not just now.“
- `chat_row_b6` Auswahl [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "tobias", "d…]
  - „Stay by Sammy at the edge of the shade.“ (nur wenn !chat_sammy_done) → Rowan erfährt sammy_dislike_4 („Heat, admitted to“)
  - „Lean on the rail by Tobias.“ (nur wenn !chat_tobias_done)
  - „Sit by Dmitri's hammock.“ (nur wenn !chat_dmitri_done)
  - „Ask the porch for a game.“ (nur wenn ids.some(id => CHAL_OPEN(id)(s)))
  - „"I should get on. Good to see you all."“
- `row_b6_coat` Auswahl
  - „"It's a start. Unwell means they looked."“
  - „"Sammy. Drink some water."“ → Rowan erfährt sammy_dislike_4 („Heat, admitted to“); Rowan erfährt tobias_2 („He is unfailingly decent to anyone poor, small or picked on, and has never taken so much …“); Haltung sammy→tobias +1 (Put out a jug of water for him)
- `row_b6_tea` Auswahl
  - „"After midnight. I'll bring my own mug."“
  - „"I'm usually asleep by then."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +row_b6_seen — wenn !row_b6_seen (`row_b6`)
- +tobias_said_saltgate — wenn !row_b6_seen › wenn met_tobias && !tobias_ferry_met (`row_b6`)
- +row_b6_names — wenn !row_b6_seen › wenn !met_sammy || !met_tobias || !met_dmitri (`row_b6`)
- Rowan erfährt sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“), sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“) — wenn !row_b6_seen › wenn nicht !met_sammy (`row_b6`)
- Rowan erfährt sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“), sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“) — wenn !row_b6_seen › wenn !met_sammy (`row_b6`)
- lernt sammy kennen (Sammy Counts) — wenn !row_b6_seen › wenn !met_sammy (`row_b6`)
- tobias erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn !row_b6_seen › wenn nicht !met_tobias › wenn !tobias_ferry_met (`row_b6`)
- Rowan erfährt tobias_1 („He has a way of looking a room over that makes people check their pockets.“), tobias_habit („pricing an object aloud as he looks at it“) — wenn !row_b6_seen › wenn nicht !met_tobias (`row_b6`)
- Rowan erfährt tobias_1 („He has a way of looking a room over that makes people check their pockets.“), tobias_habit („pricing an object aloud as he looks at it“) — wenn !row_b6_seen › wenn !met_tobias (`row_b6`)
- tobias erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn !row_b6_seen › wenn !met_tobias (`row_b6`)
- lernt tobias kennen (Tobias) — wenn !row_b6_seen › wenn !met_tobias (`row_b6`)
- Rowan erfährt dmitri_like_3 („People who do not ask him to be lively before noon“) — wenn !row_b6_seen › wenn !met_dmitri (`row_b6`)
- lernt dmitri kennen (Dmitri) — wenn !row_b6_seen › wenn !met_dmitri (`row_b6`)
- Rowan erfährt sammy_x_dorm („He lives in Bungalow 6 in the Commons, with Tobias and Dmitri.“), tobias_x_dorm („He lives in Bungalow 6 in the Commons, with Sammy and Dmitri.“), dmitri_x_dorm („He lives in Bungalow 6 in the Commons, with Sammy and Tobias.“) — wenn !row_b6_seen (`row_b6`)
- sammy, tobias, dmitri bezeugen rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) — wenn !row_b6_seen › wenn row_b6_names (`row_b6`)
- Haltung tobias→sammy +1 (Offered him a mint) — wenn !row_b6_seen › wenn chat_sammy_ferry_3 (`row_b6`)
- $ferry_talked += 1 — wenn !row_b6_seen (`row_b6`)
- +chat_row_b6_done — wenn nicht !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "tobias", "dmitri"].some(i… (`chat_row_b6`)
- Rowan erfährt sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“) (`row_b6_coat`)
- Affection sammy +2 (Asked about the coat) (`row_b6_coat`)
- +chat_sammy_1 (`row_b6_coat`)
- Rowan erfährt dmitri_like_1 („Company after midnight“) (`row_b6_tea`)
- Affection dmitri +3 (Asked about the tea) (`row_b6_tea`)
- +chat_dmitri_2 (`row_b6_tea`)

**Figuren (Anzahl Redezeilen):** tobias (29), dmitri (25), sammy (24)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tobias_said_saltgate` → Freetime tobias, Logik in 42-truth-or-dare.js, Logik in 93-talk-g2.js
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `chat_row_b6_done` → Logik in 00-world.js
- weiß `dmitri_3` („He knows who came home when, with whom, and in what state, and repeat…“) → Freetime dmitri
<!-- GEN:END -->
