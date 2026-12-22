---
id: row_b2
title: Die Veranda von Bungalow 2
day: 1
time: "11:00"
block: Insel (Commons)
strand: character
duty: optional
covers: [row_b2, chat_row_b2]
status: ok
---

# Die Veranda von Bungalow 2

## Kurzfassung
Auf der Bungalow-Reihe kommt Rowan an der Veranda von Bungalow 2 vorbei, einem kleinen Kriegsschauplatz aus Bannern, Megafon und Lavendel: Hedda malt ein Protestbanner gegen die Wurst (vor dem Abendessen: die im Eintopf vermutete; danach: es war keine drin, nur ein Brühwürfel, „a stock cube is how it STARTS“), Freya liegt mit dem Buch auf dem Gesicht quer über zwei Stühlen, Trixie unterhält sich mit Belinda. Rowan muss sich zu Heddas vierseitigem Flugblatt verhalten und kann danach mit allen dreien reden oder eine Partie vorschlagen.

## Festgelegt
- Hedda, Freya und Trixie wohnen zusammen in Bungalow 2 (`hedda_x_dorm`, `freya_x_dorm`, `trixie_x_dorm`, `hedda_3`); Rowan lernt sie hier spätestens kennen (`met_hedda`, `met_freya`, `met_trixie`). Die Szene merkt sich, wen er schon von der Fähre kennt (`b2_knew_hedda`, `b2_knew_freya`, `b2_knew_trixie`, `b2_saw_petition`), und die Begrüßungen nehmen darauf Bezug (Zeile 27, „civil to my bench“, Belinda erinnert sich an seinen Finger bei `trixie_held_belinda`).
- Kannte Trixie Belinda von der Fähre (`trixie_ferry_belinda`): Das Mädchen, in dessen Haar Belinda an Bord kam, ist ihre Mitbewohnerin Hedda – die geweint hat, als sie es erfuhr („It was the paint.“ – „It was not the paint.“).
- Freya: „I'm wicked by ten“ (`freya_said_wicked`, `freya_x_night_owl`); sie lädt für zehn Uhr abends auf die Veranda ein.
- Heddas Flugblatt (`hedda_2`): Der Witz „Is the sausage a witness, or a defendant?“ (`hedda_sausage_joke`, `hedda_dislike_4`) kostet deutlich Zuneigung und sperrt ihre Herausforderung für heute; alle vier Seiten lesen und an einem Punkt widersprechen (`hedda_leaflet_read`, `hedda_like_2`) bringt viel; vertagen geht auch.
- Gespräch (`chat_row_b2`): Die Petition hat seit dem Hafen 81 Namen, halb Rare Hall wollte nicht ohne Anwalt; Hedda zählt alles zweimal (`hedda_x_counts_twice`). Ohne Unterschrift kann Rowan hier als 82. unterschreiben (`hedda_signed`, `rowan_x_signed_pot_petition`). Das Megafon ist für ihre Größe da, nicht für die Lautstärke (`hedda_1`, `hedda_x_megaphone_size`).
- Freya erklärt „wicked by ten“: Um zehn sagt sie, was sie von jemandem hält und was sie daraus machen will. Nennt Rowan sie „sensible“, ist sie gekränkt (`freya_wicked_scoffed`).
- Trixies Vater hat 40 Bienenstöcke am Moorrand und ein Bienenhotel unter der Traufe (`trixie_5`); sie will eines unter das Bungalowdach bauen und hat erst ein Brett und braucht ein zweites, ungestrichenes (`trixie_x_needs_hive`).
- Von hier aus starten die Herausforderungen an Hedda, Freya und Trixie (vor den Placements).

## Ton
Turbulent und herzlich: drei sehr verschiedene Mitbewohnerinnen, die sich gegenseitig ins Wort fallen. Hedda gibt das Tempo vor, Freya bremst trocken unter dem Buch, Trixie sorgt für Wärme.

## Offene Fäden
- Freyas Einladung: Veranda Bungalow 2, ab zehn Uhr abends.
- Heddas Flugblatt (vertagt auf nach dem Abendessen bzw. morgen) und das Wurst-Thema beim Abendeintopf.
- Trixies Bienenhotel braucht ein zweites Brett.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~2219 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `row_b2` — 37-bridge.js:1948 · ~826 Wörter
- `chat_row_b2` — 37-bridge.js:2080 · ~1393 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `hedda_signed` ← `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › Option „Take the pen and sign it.“]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › Option „"'Legibly.' Who decides what counts as…]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn met_hedda › Option „"Give me the pen. I've thought about it."“ ›…]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › w…]
- `met_freya` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn $placement_r2 === id]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [wenn nicht met_freya]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +4
- `met_hedda` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda]; +10
- `met_trixie` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_trixie` (Tag 1, „Trixie und die Biene Belinda an der Reling“) [wenn nicht met_trixie]; +8
- `supper_done` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `trixie_ferry_belinda` ← `meet_trixie` (Tag 1, „Trixie und die Biene Belinda an der Reling“) [wenn nicht met_trixie]
- `trixie_held_belinda` ← `meet_trixie` (Tag 1, „Trixie und die Biene Belinda an der Reling“) [über ferry_trixie › wenn nicht met_trixie › wenn nicht chat_trixie_fe…]
- Szene `ferry_freya` gesehen ← (Motor/Hülle oder nie gesetzt)
- Szene `ferry_hedda` gesehen ← (Motor/Hülle oder nie gesetzt)
- Szene `ferry_trixie` gesehen ← (Motor/Hülle oder nie gesetzt)
- `freya_book_told` ← `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [wenn nicht met_freya › Option „"Neither. I was wondering what the boo…]
- `freya_said_wicked` ← `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [wenn nicht met_freya]
- `hedda_signed_bet` ← `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › w…]

**Entscheidungen des Spielers:**
- `row_b2` Auswahl [wenn !row_b2_seen]
  - „"Is the sausage a witness, or a defendant?"“ → Rowan erfährt hedda_2 („She eats nothing from an animal and regards people who do as morally lost, at least until…“), hedda_dislike_4 („Jokes about veganism“); Affection hedda -2 (Joked about veganism); +hedda_sausage_joke
  - „Take the leaflet and read it.“ → Rowan erfährt hedda_like_2 („Honest disagreement that stays in the room“); Affection hedda +4 (Read the leaflet); +hedda_leaflet_read
  - „"Maybe after dinner. I'd like to read it properly, and I don't want to rush it."“ (nur wenn !supper_done)
  - „"Tomorrow, in daylight. I'd like to read it properly, and I don't want to rush it."“ (nur wenn supper_done)
- `chat_row_b2` Auswahl [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda", "freya", …]
  - „"Make it eighty-two. Where's the pen?"“ → hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“); +hedda_signed; Affection hedda +2 (Signed on the porch)
  - „"Eighty-one's a real number. They'll have to read that."“
- `chat_row_b2` Auswahl [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda", "freya", …]
  - „"Make it eighty-two. Where's the pen?"“ → hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“); +hedda_signed; Affection hedda +2 (Signed on the porch)
  - „"Eighty-one's a real number. They'll have to read that."“
- `chat_row_b2` Auswahl [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda", "freya", …]
  - „"Make it eighty-two. Where's the pen?"“ → hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“); +hedda_signed; Affection hedda +2 (Signed on the porch)
  - „"Eighty-one's a real number. They'll have to read that."“
- `chat_row_b2` Auswahl [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda", "freya", …]
  - „"What size is the right size?"“
  - „"I heard you fine without it."“
- `chat_row_b2` Auswahl [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda", "freya", …]
  - „"What's the banner for, Hedda?"“ (nur wenn !chat_hedda_1 && !hedda_leaflet_read && !b2_saw_petition) → Rowan erfährt hedda_x_pot_petition („She is campaigning for every kitchen on the island to post what is in each dish: 'Ask wha…“); Rowan erfährt hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“), hedda_x_counts_twi…
  - „"So the banner is the leaflet, for the people who won't read four pages?"“ (nur wenn !chat_hedda_1 && hedda_leaflet_read && !b2_saw_petition) → Rowan erfährt hedda_x_pot_petition („She is campaigning for every kitchen on the island to post what is in each dish: 'Ask wha…“); Rowan erfährt hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“), hedda_x_counts_twi…
  - „"'Ask what's in the pot' again? I thought the board was doing that."“ (nur wenn !chat_hedda_1 && b2_saw_petition) → Rowan erfährt hedda_x_pot_petition („She is campaigning for every kitchen on the island to post what is in each dish: 'Ask wha…“); Rowan erfährt hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“), hedda_x_counts_twi…
  - „"Why the megaphone? You don't seem short of volume."“ (nur wenn !chat_hedda_2) → Rowan erfährt hedda_1 („She carries a megaphone and uses it at breakfast.“), hedda_x_megaphone_size („She is tiny, and uses the megaphone to be 'the right size' in a crowd.“); Affection hedda +1 (Took the megaphone seriously); +chat_hedda_2
  - „Back to the porch.“
- `chat_row_b2` Auswahl [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda", "freya", …]
  - „"Wicked? You? You seem far too sensible for that."“ → +freya_wicked_scoffed; Affection freya -1 (Called me sensible)
  - „"And before ten?"“
  - „"I'll need a run-up for that."“
- `chat_row_b2` Auswahl [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda", "freya", …]
  - „"Do you always lie on two chairs with a book on your face?"“ (nur wenn !chat_freya_1 && !b2_ferry_freya) → Rowan erfährt freya_x_night_owl („She is no fun to anybody before ten at night, and says she is 'wicked by ten'.“), freya_x_book_hide („She lies with a paperback over her face (a murder in her own language) and hears the whol…“); Affection freya +2 (Played al…
  - „"A bench this morning, two chairs now. Has the book moved at all?"“ (nur wenn !chat_freya_1 && b2_ferry_freya) → Rowan erfährt freya_x_night_owl („She is no fun to anybody before ten at night, and says she is 'wicked by ten'.“), freya_x_book_hide („She lies with a paperback over her face (a murder in her own language) and hears the whol…“); Affection freya +2 (Played al…
  - „"You said 'wicked by ten'. What does that mean, exactly?"“ (nur wenn !chat_freya_2 && freya_said_wicked) → Rowan erfährt freya_4 („She says what she likes about a person to their face, and what she would like to do about…“); +chat_freya_2
  - „Back to the porch.“
- `chat_row_b2` Auswahl [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda", "freya", …]
  - „"I'll keep an eye out for a plank."“
  - „"A hotel for the ones with no home. Does it fill up?"“
- `chat_row_b2` Auswahl [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda", "freya", …]
  - „"What sort of bee is Belinda?"“ (nur wenn !chat_trixie_1 && !trixie_ferry_belinda) → Rowan erfährt trixie_x_belinda („She adopted Belinda, a stowaway honeybee who rode aboard the ferry on Hedda's hair, and i…“), trixie_like_1 („Being listened to all the way to the end of the sentence“); Affection trixie +2 (Greeted the bee); +chat_trixie_1
  - „"How is Belinda taking to dry land?"“ (nur wenn !chat_trixie_1 && trixie_ferry_belinda) → Affection trixie +2 (Asked after the bee); +chat_trixie_1
  - „"Do you keep bees at home?"“ (nur wenn !chat_trixie_2) → Rowan erfährt trixie_5 („Her family have kept bees on the edge of a high moor back home for four generations.“); Rowan erfährt trixie_x_needs_hive („Anywhere without a hive is too quiet for her.“); Affection trixie +2 (Asked about home); +chat_trixie_2
  - „Back to the porch.“
- `chat_row_b2` Auswahl [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda", "freya", …]
  - „Challenge Hedda to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Challenge Freya to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Challenge Trixie to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Not just now.“
- `chat_row_b2` Auswahl [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda", "freya", …]
  - „Stay with Hedda and her banner.“ (nur wenn !chat_hedda_done)
  - „Sit by Freya's chairs.“ (nur wenn !chat_freya_done)
  - „Hold still for Trixie and Belinda.“ (nur wenn !chat_trixie_done)
  - „Ask the porch for a game.“ (nur wenn ids.some(id => CHAL_OPEN(id)(s)))
  - „"I should get on. Thanks, all of you."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +row_b2_seen — wenn !row_b2_seen (`row_b2`)
- +b2_knew_hedda — wenn !row_b2_seen › wenn met_hedda (`row_b2`)
- +b2_saw_petition — wenn !row_b2_seen › wenn !!(s.scenesDone && s.scenesDone["ferry_hedda"]) (`row_b2`)
- +b2_knew_freya — wenn !row_b2_seen › wenn met_freya (`row_b2`)
- +b2_knew_trixie — wenn !row_b2_seen › wenn met_trixie (`row_b2`)
- +b2_ferry_freya — wenn !row_b2_seen › wenn !!(s.scenesDone && s.scenesDone["ferry_freya"]) (`row_b2`)
- +b2_ferry_trixie — wenn !row_b2_seen › wenn !!(s.scenesDone && s.scenesDone["ferry_trixie"]) (`row_b2`)
- Rowan erfährt hedda_3 („There are protest banners drying on the porch rail of her bungalow most days.“), hedda_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Trixie.“), freya_x_dorm („She lives in Bungalow 2 in the Commons, with Hedda and Trixie.“), trixie_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Hedda.“) — wenn !row_b2_seen (`row_b2`)
- Rowan erfährt hedda_2 („She eats nothing from an animal and regards people who do as morally lost, at least until…“) — wenn !row_b2_seen (`row_b2`)
- lernt hedda kennen (Hedda) — wenn !row_b2_seen (`row_b2`)
- lernt freya kennen (Freya Nordlicht) — wenn !row_b2_seen › wenn !b2_knew_freya && !supper_done (`row_b2`)
- Rowan erfährt freya_4 („She says what she likes about a person to their face, and what she would like to do about…“), freya_x_night_owl („She is no fun to anybody before ten at night, and says she is 'wicked by ten'.“) — wenn !row_b2_seen › wenn !b2_knew_freya && !supper_done (`row_b2`)
- Rowan erfährt freya_4 („She says what she likes about a person to their face, and what she would like to do about…“), freya_x_night_owl („She is no fun to anybody before ten at night, and says she is 'wicked by ten'.“) — wenn !row_b2_seen › wenn !b2_knew_freya && supper_done (`row_b2`)
- freya erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) — wenn !row_b2_seen › wenn !b2_knew_freya && supper_done (`row_b2`)
- lernt freya kennen (Freya Nordlicht) — wenn !row_b2_seen (`row_b2`)
- +freya_said_wicked — wenn !row_b2_seen (`row_b2`)
- trixie erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) — wenn !row_b2_seen › wenn !b2_knew_trixie && supper_done (`row_b2`)
- Rowan erfährt trixie_1 („She talks to insects, by name, and expects to be answered.“), trixie_dislike_1 („Swatting“) — wenn !row_b2_seen › wenn !b2_knew_trixie && supper_done (`row_b2`)
- Rowan erfährt trixie_1 („She talks to insects, by name, and expects to be answered.“), trixie_dislike_1 („Swatting“) — wenn !row_b2_seen › wenn !b2_knew_trixie && !supper_done (`row_b2`)
- lernt trixie kennen (Trixie) — wenn !row_b2_seen (`row_b2`)
- Rowan erfährt hedda_8 („She cries at injured animals, privately and furiously.“), trixie_x_belinda („She adopted Belinda, a stowaway honeybee who rode aboard the ferry on Hedda's hair, and i…“) — wenn !row_b2_seen › wenn trixie_ferry_belinda (`row_b2`)
- $ferry_talked += 1 — wenn !row_b2_seen (`row_b2`)
- +chat_row_b2_done — wenn chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda", "freya", "trixie"].some(id => CHAL_… (`chat_row_b2`)

**Figuren (Anzahl Redezeilen):** hedda (43), freya (23), trixie (16)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `b2_saw_petition` → Logik in 46-isle-challenge.js
- `freya_said_wicked` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `hedda_sausage_joke` → `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- weiß `hedda_4` („She starts a new petition roughly every week and actually collects th…“) → Freetime teobalt
- `hedda_signed` → `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime hedda, Logik in 37-bridge.js, Logik in 42-truth-or-dare.js, +1
- `chat_hedda_1` → Logik in 46-isle-challenge.js
- `chat_freya_2` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- weiß `trixie_5` („Her family have kept bees on the edge of a high moor back home for fo…“) → Freetime trixie
- `chat_row_b2_done` → Logik in 00-world.js
<!-- GEN:END -->
