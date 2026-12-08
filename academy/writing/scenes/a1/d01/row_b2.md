---
id: row_b2
title: TODO
day: 1
time: "10:40"
block: 
strand: spine
duty: optional
covers: [row_b2, chat_row_b2]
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

**Code-Szenen** (2, zusammen ~2114 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `row_b2` — 37-bridge.js:1948 · ~729 Wörter
- `chat_row_b2` — 37-bridge.js:2072 · ~1385 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `hedda_signed` ← `meet_hedda` (Tag 1) [Option „Take the pen and sign it.“]; `meet_hedda` (Tag 1) [Option „"'Legibly.' Who decides what counts as legible?"“ › Option „"…]; `meet_hedda` (Tag 1) [Option „"Give me the pen. I've thought about it."“ › wenn !hedda_sign…]; `meet_hedda` (Tag 1) [Niederlage]
- `met_freya` ← `placement_r2` (Tag 1); `supper_call` (Tag 1); `meet_freya` (Tag 1); `tod_night` (Tag 3); +4
- `met_hedda` ← `placement_r2` (Tag 1); `placement_r3` (Tag 1); `supper_call` (Tag 1); `meet_hedda` (Tag 1); +5
- `met_trixie` ← `placement_r2` (Tag 1); `placement_r3` (Tag 1); `supper_call` (Tag 1); `meet_trixie` (Tag 1); +3
- `supper_done` ← `supper_call` (Tag 1)
- `trixie_ferry_belinda` ← `meet_trixie` (Tag 1)
- `trixie_held_belinda` ← `meet_trixie` (Tag 1) [Option „"Would she walk onto a stranger?"“ › wenn !chat_trixie_ferry_3]
- Szene `ferry_hedda` gesehen ← (Motor/Hülle oder nie gesetzt)
- `freya_book_told` ← `meet_freya` (Tag 1) [Option „"Neither. I was wondering what the book is."“]
- `freya_said_wicked` ← `meet_freya` (Tag 1)
- `hedda_signed_bet` ← `meet_hedda` (Tag 1) [Niederlage]

**Entscheidungen des Spielers:**
- `row_b2` Auswahl
  - „"Is the sausage a witness, or a defendant?"“ → Rowan erfährt hedda_2 („She eats nothing from an animal and regards people who do as morally lost, at least until…“), hedda_dislike_4 („Jokes about veganism“); Affection hedda -2 (Joked about veganism); +hedda_sausage_joke
  - „Take the leaflet and read it.“ → Rowan erfährt hedda_like_2 („Honest disagreement that stays in the room“); Affection hedda +4 (Read the leaflet); +hedda_leaflet_read
  - „"Maybe after dinner. I'd like to read it properly, and I don't want to rush it."“ (nur wenn !supper_done)
  - „"Tomorrow, in daylight. I'd like to read it properly, and I don't want to rush it."“ (nur wenn supper_done)
- `chat_row_b2` Auswahl [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"What's the ba…]
  - „"Make it eighty-two. Where's the pen?"“ → hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“); +hedda_signed; Affection hedda +2 (Signed on the porch)
  - „"Eighty-one's a real number. They'll have to read that."“
- `chat_row_b2` Auswahl [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"So the banner…]
  - „"Make it eighty-two. Where's the pen?"“ → hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“); +hedda_signed; Affection hedda +2 (Signed on the porch)
  - „"Eighty-one's a real number. They'll have to read that."“
- `chat_row_b2` Auswahl [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"'Ask what's i…]
  - „"Make it eighty-two. Where's the pen?"“ → hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“); +hedda_signed; Affection hedda +2 (Signed on the porch)
  - „"Eighty-one's a real number. They'll have to read that."“
- `chat_row_b2` Auswahl [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Option „"Why the megap…]
  - „"What size is the right size?"“
  - „"I heard you fine without it."“
- `chat_row_b2` Auswahl [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done]
  - „"What's the banner for, Hedda?"“ (nur wenn !chat_hedda_1 && !hedda_leaflet_read && !b2_saw_petition) → Rowan erfährt hedda_x_pot_petition („She is campaigning for every kitchen on the island to post what is in each dish: 'Ask wha…“); Rowan erfährt hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“), hedda_x_counts_twi…
  - „"So the banner is the leaflet, for the people who won't read four pages?"“ (nur wenn !chat_hedda_1 && hedda_leaflet_read && !b2_saw_petition) → Rowan erfährt hedda_x_pot_petition („She is campaigning for every kitchen on the island to post what is in each dish: 'Ask wha…“); Rowan erfährt hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“), hedda_x_counts_twi…
  - „"'Ask what's in the pot' again? I thought the board was doing that."“ (nur wenn !chat_hedda_1 && b2_saw_petition) → Rowan erfährt hedda_x_pot_petition („She is campaigning for every kitchen on the island to post what is in each dish: 'Ask wha…“); Rowan erfährt hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“), hedda_x_counts_twi…
  - „"Why the megaphone? You don't seem short of volume."“ (nur wenn !chat_hedda_2) → Rowan erfährt hedda_1 („She carries a megaphone and uses it at breakfast.“), hedda_x_megaphone_size („She is tiny, and uses the megaphone to be 'the right size' in a crowd.“); Affection hedda +1 (Took the megaphone seriously); +chat_hedda_2
  - „Back to the porch.“
- `chat_row_b2` Auswahl [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"You said 'wicked by te…]
  - „"Wicked? You? You seem far too sensible for that."“ → +freya_wicked_scoffed; Affection freya -1 (Called me sensible)
  - „"And before ten?"“
  - „"I'll need a run-up for that."“
- `chat_row_b2` Auswahl [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done]
  - „"Do you always lie on two chairs with a book on your face?"“ (nur wenn !chat_freya_1 && !b2_knew_freya) → Rowan erfährt freya_x_night_owl („She is no use to anybody before ten at night, and says she is 'wicked by ten'.“), freya_x_book_hide („She lies with a paperback over her face (a murder in her own language) and hears the whol…“); Affection freya +2 (Played al…
  - „"A bench this morning, two chairs now. Has the book moved at all?"“ (nur wenn !chat_freya_1 && b2_knew_freya) → Rowan erfährt freya_x_night_owl („She is no use to anybody before ten at night, and says she is 'wicked by ten'.“), freya_x_book_hide („She lies with a paperback over her face (a murder in her own language) and hears the whol…“); Affection freya +2 (Played al…
  - „"You said 'wicked by ten'. What does that mean, exactly?"“ (nur wenn !chat_freya_2 && freya_said_wicked) → Rowan erfährt freya_4 („She says what she likes about a person to their face, and what she would like to do about…“); +chat_freya_2
  - „Back to the porch.“
- `chat_row_b2` Auswahl [Option „Hold still for Trixie and Belinda.“ › wenn !chat_trixie_done › Option „"Do you ke…]
  - „"I'll keep an eye out for a plank."“
  - „"A hotel for the ones with no home. Does it fill up?"“
- `chat_row_b2` Auswahl [Option „Hold still for Trixie and Belinda.“ › wenn !chat_trixie_done]
  - „"What sort of bee is Belinda?"“ (nur wenn !chat_trixie_1 && !trixie_ferry_belinda) → Rowan erfährt trixie_x_belinda („She adopted Belinda, a stowaway honeybee who rode aboard the ferry on Hedda's hair, and i…“), trixie_like_1 („Being listened to all the way to the end of the sentence“); Affection trixie +2 (Greeted the bee); +chat_trixie_1
  - „"How is Belinda taking to dry land?"“ (nur wenn !chat_trixie_1 && trixie_ferry_belinda) → Affection trixie +2 (Asked after the bee); +chat_trixie_1
  - „"Do you keep bees at home?"“ (nur wenn !chat_trixie_2) → Rowan erfährt trixie_5 („Her family have kept bees on the edge of a high moor back home for four generations.“); Rowan erfährt trixie_x_needs_hive („Anywhere without a hive is too quiet for her.“), trixie_2 („There is a bee hotel under the eaves of her bungal…
  - „Back to the porch.“
- `chat_row_b2` Auswahl [Option „Ask the porch for a game.“ › wenn ids.some(id => CHAL_OPEN(id)(s))]
  - „Challenge Hedda to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Challenge Freya to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Challenge Trixie to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Not just now.“
- `chat_row_b2` Auswahl
  - „Stay with Hedda and her banner.“ (nur wenn !chat_hedda_done)
  - „Sit by Freya's chairs.“ (nur wenn !chat_freya_done)
  - „Hold still for Trixie and Belinda.“ (nur wenn !chat_trixie_done)
  - „Ask the porch for a game.“ (nur wenn ids.some(id => CHAL_OPEN(id)(s)))
  - „"I should get on. Thanks, all of you."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +row_b2_seen (`row_b2`)
- +b2_knew_hedda — wenn met_hedda (`row_b2`)
- +b2_saw_petition — wenn !!(s.scenesDone && s.scenesDone["ferry_hedda"]) (`row_b2`)
- +b2_knew_freya — wenn met_freya (`row_b2`)
- +b2_knew_trixie — wenn met_trixie (`row_b2`)
- Rowan erfährt hedda_3 („There are protest banners drying on the porch rail of her bungalow most days.“), hedda_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Trixie.“), freya_x_dorm („She lives in Bungalow 2 in the Commons, with Hedda and Trixie.“), trixie_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Hedda.“) (`row_b2`)
- Rowan erfährt hedda_2 („She eats nothing from an animal and regards people who do as morally lost, at least until…“) (`row_b2`)
- lernt hedda kennen (Hedda) (`row_b2`)
- lernt freya kennen (Freya Nordlicht) — wenn !b2_knew_freya && !supper_done (`row_b2`)
- Rowan erfährt freya_4 („She says what she likes about a person to their face, and what she would like to do about…“), freya_x_night_owl („She is no use to anybody before ten at night, and says she is 'wicked by ten'.“) — wenn !b2_knew_freya && !supper_done (`row_b2`)
- Rowan erfährt freya_4 („She says what she likes about a person to their face, and what she would like to do about…“), freya_x_night_owl („She is no use to anybody before ten at night, and says she is 'wicked by ten'.“) — wenn !b2_knew_freya && supper_done (`row_b2`)
- freya erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) — wenn !b2_knew_freya && supper_done (`row_b2`)
- lernt freya kennen (Freya Nordlicht) (`row_b2`)
- +freya_said_wicked (`row_b2`)
- trixie erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) — wenn !b2_knew_trixie && supper_done (`row_b2`)
- Rowan erfährt trixie_1 („She talks to insects, by name, and expects to be answered.“), trixie_dislike_1 („Swatting“) — wenn !b2_knew_trixie && supper_done (`row_b2`)
- Rowan erfährt trixie_1 („She talks to insects, by name, and expects to be answered.“), trixie_dislike_1 („Swatting“) — wenn !b2_knew_trixie && !supper_done (`row_b2`)
- lernt trixie kennen (Trixie) (`row_b2`)
- Rowan erfährt hedda_8 („She cries at injured animals, privately and furiously.“), trixie_x_belinda („She adopted Belinda, a stowaway honeybee who rode aboard the ferry on Hedda's hair, and i…“) — wenn trixie_ferry_belinda (`row_b2`)
- $ferry_talked += 1 (`row_b2`)
- +chat_row_b2_done (`chat_row_b2`)

**Figuren (Anzahl Redezeilen):** hedda (42), freya (22), trixie (15)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `b2_saw_petition` → Logik in 46-isle-challenge.js
- `freya_said_wicked` → `freya_evening` (Tag 2)
- `hedda_sausage_joke` → `meet_hedda` (Tag 1)
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- weiß `hedda_4` („She starts a new petition roughly every week and actually collects th…“) → Freetime teobalt
- `hedda_signed` → `ferry_arrival` (Tag 1), `meet_hedda` (Tag 1), `tod_night` (Tag 3), Freetime hedda, Logik in 37-bridge.js, Logik in 42-truth-or-dare.js, +1
- `chat_hedda_1` → Logik in 46-isle-challenge.js
- `chat_freya_2` → `freya_evening` (Tag 2)
- weiß `trixie_5` („Her family have kept bees on the edge of a high moor back home for fo…“) → Freetime trixie
- `chat_row_b2_done` → Logik in 00-world.js
<!-- GEN:END -->
