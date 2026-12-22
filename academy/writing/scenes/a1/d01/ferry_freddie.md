---
id: ferry_freddie
title: Freddie und der Rochen im Kielwasser
day: 1
time: "08:00"
block: Fähre (Heck)
strand: character
duty: optional
covers: [ferry_freddie, deck_freddie, post_freddie, chat_freddie]
status: ok
---

# Freddie und der Rochen im Kielwasser

## Kurzfassung
Kopfüber über der Heckreling hängt Freddie Camara, Algen im nassen roten Haar, und will von Rowan wissen, ob das da unten ein Rochen ist – er ist es, und sie zeichnet ihn sofort in ihr wasserfestes Notizbuch. Sie studiert Game Design, will jedes Meerestier als Karte zeichnen und die Insel umschwimmen; Rowan kann mitmachen, das Handtuch halten, ein Spiel gegen ihr schönes, aber kaum spielbares Aquatic-Deck spielen und über Oktopusse, ihre Muräne, ihre fünf Brüder und Sunny reden.

## Festgelegt
- Aussehen (Kanon): nasses rotes Haar mit Algen, Taucherbrille auf der Stirn, goldener Blazer mit weißem, goldgesäumtem Kragen offen über Badeanzug, untere Hälfte eines Neoprenanzugs mit verknoteten Ärmeln, Handtuch an die Reling gebunden. Freddie weiß `rowan_x_no_jacket` („Jacketless!“).
- Winifred Camara, „Freddie. I answer to anything but Winifred.“ (`freddie_x_winifred`); 19 Jahre (`freddie_x_nineteen`, nur bei Nachfrage). Rowan lernt sie kennen (`met_freddie`). Game Design, erstes Jahr – „That's what the gold's for“ (`freddie_x_game_design`, `freddie_said_design`); sie will jedes Meerestier als Karte zeichnen; wasserfestes Notizbuch mit Gummieinband und dicker Bleistift (`freddie_x_notebook`).
- Hält Rowan ihren Blazer (`freddie_held_jacket`), zieht sie sich ungeniert den Neopren über („Five brothers, Rowan“), er wird rot; sie nennt ihn danach „Jacket man“ (wirkt in `isle_freddie` und Freetime). Fünf Brüder (`freddie_x_five_brothers`, `freddie_said_brothers`): drei ältere, zwei jüngere, ein Bad für sieben, „the sea was … all hers“ (`freddie_x_sea_her_own`).
- Sie will die Insel noch diese Woche umschwimmen, dann andersherum (`freddie_x_swim_island`): Rowan sagt zu (`freddie_swim_in`, „Slowly“), übernimmt das Handtuch oder fragt nach Erlaubnis – „I find it's best not to ask until afterwards“ (`freddie_x_asks_afterwards`).
- Spiel auf den nassen Planken (`flag_freddie_game`, wirkt in `chal_freddie`): Deck Aquatic um Silent Water Mizune („Best-looking boy in the whole game“). Gewinnt Rowan, schenkt sie ihm Aquatic Arrows (`freddie_gave_arrows`) – oder er lehnt ab (`freddie_gift_refused`); ihre Lösung für das Deck: „Bigger crabs.“ Sie hält Rowans Gathering Storm hoch: „It's a *Common*.“ (Freddie weiß Rowans Deck; ohne frühere Bemerkung erfährt sie `rowan_x_prize_deck`; setzt `rowan_commons_seen`).
- Deck-Lesung: Rowan bemerkt laut, dass Mizune die drei Aquatic Arrows wirken könnte und sie damit viel öfter gewänne; Freddie: „But if I *cast* it, it's *gone*“ – „They look gorgeous *in my hand*!“ (`freddie_x_aquatics_for_looks`). „Framed on a wall“ kränkt sie.
- `chat_freddie`: zuerst Oktopusse (drei Herzen, öffnen Gläser, verlassen jedes Becken; `freddie_x_octopus`); im Notizbuch eine Krabbe mit Hut. Erste fertige Karte: „Moray, the Eel With Opinions“, nicht verbrennbar, nicht einfrierbar (`freddie_x_moray`); „Fix her“ kränkt sie. Rechnen kann sie nicht, sie sucht jemanden in Gold, der gut mit Zahlen ist (`freddie_x_bad_at_sums`). Spectral Tower, eine Suite mit eigenem Bett – „I think they've muddled me with somebody. My portfolio was crabs.“ (`freddie_x_spectral_suite`, `chat_freddie_1`).
- Kennt Rowan Sunny: Freddie und Sunny wollten denselben Eimer und schwimmen morgen bei Tagesanbruch zwei Kilometer um die Wette (`freddie_x_races_sunny`, `chat_freddie_4`, wirkt in `meet_sunny`); Freddie will Sunny „for a *bit*“ glauben lassen, sie gewinne. Freddie schielt auf den Sprung vom Heck (`freddie_x_eyes_the_drop`) und merkt, dass Sunny sie beobachtet.
- Nathan (falls dabei): „She's got SEAWEED in her HAIR!“; Baylee: „Suits her.“ (Freddie +1 zu Baylee).

## Ton
Sonnig, sprudelnd, körperlich und ganz ohne Scham; Freddie trägt die Szene mit Begeisterung für das Meer, Rowan ist der etwas verlegene, freundliche Gegenpart. Leichte Schatten nur in Andeutungen (wer hielt ihre Hand).

## Offene Fäden
- Freddies Sprung vom Heck beim Anlegen (`ferry_arrival`, `freddie_jumped`) – hier angedeutet.
- Insel umschwimmen (zwei Tage, Sandwiches); Wettschwimmen mit Sunny an Tag 2.
- Jemand „in gold who's good at sums“ für ihre Karten (Anknüpfung Teobalt & Freddie).
- Fortsetzung auf der Insel: `isle_freddie`, Herausforderung `chal_freddie` (eigene Karten).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~2828 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_freddie` — 36-stern-b.js:910 · ~1028 Wörter
- `deck_freddie` — 36-stern-b.js:1218 · ~305 Wörter
- `post_freddie` — 36-stern-b.js:1272 · ~516 Wörter
- `chat_freddie` — 36-stern-b.js:1070 · ~979 Wörter

**Auslöser:**
- Platz `ferry_stern` (freddie) → `ferry_freddie`
- aufgerufen von `talkw_freddie_post_placement` in Freetime freddie
- aufgerufen von `talkw_freddie_evening1` in Freetime freddie
- aufgerufen von `talkw_freddie_day2` in Freetime freddie
- aufgerufen von `talkw_freddie_day2@tide_pools` in Freetime freddie
- aufgerufen von `talkw_freddie_week2@campus_store` in Freetime freddie
- aufgerufen von `talkw_freddie_day2@spectral_terrace` in Freetime freddie
- aufgerufen von `talkw_freddie_classes` in Freetime freddie
- aufgerufen von `talkw_freddie_club_fair` in Freetime freddie
- aufgerufen von `talkw_freddie_bonfire` in Freetime freddie
- aufgerufen von `talkw_freddie_town` in Freetime freddie
- aufgerufen von `talkw_freddie_beach` in Freetime freddie
- aufgerufen von `talkw_freddie_week2` in Freetime freddie
- aufgerufen von `talkw_freddie_tod` in Freetime freddie
- aufgerufen von `talkw_eve_freddie_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_freddie_evening1` in Freetime eve
- aufgerufen von `talkw_eve_freddie_day2` in Freetime eve
- aufgerufen von `talkw_eve_freddie_classes` in Freetime eve
- aufgerufen von `talkw_eve_freddie_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_freddie_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_freddie_town` in Freetime eve
- aufgerufen von `talkw_eve_freddie_beach` in Freetime eve
- aufgerufen von `talkw_eve_freddie_week2` in Freetime eve
- aufgerufen von `talkw_eve_freddie_tod` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `freddie_held_jacket` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `met_freddie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `sunny_cove` (Tag 22–25, „Driftwood Cove: Baylee schwimmt, zweite Tauchstunde“); +9
- `rowan_commons_seen` ← `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"Could I look through one of those binders?"“ › Option „"Wher…]; `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) [Option „Play her.“]; `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"All right. Let's play."“ › wenn !flag_magnus_played]; +2
- `freddie_said_brothers` ← `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- `met_sunny` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done › wenn !met_sunny]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_sunny]; +5

**Entscheidungen des Spielers:**
- `ferry_freddie` Auswahl [wenn nicht met_freddie]
  - „"I can't see anything. I think that's the shadow of a cloud."“ → Affection freddie +2 (Looked where she pointed)
  - „"Should you be hanging off the stern like that?"“ → Rowan erfährt freddie_x_five_brothers („She has five brothers, and says nothing embarrasses her any more.“); +freddie_said_brothers; Affection freddie +1 (Asked straight)
  - „"I'm Rowan. I can hold your jacket, if you want to lean out a bit further."“ → Rowan erfährt freddie_x_five_brothers („She has five brothers, and says nothing embarrasses her any more.“); +freddie_said_brothers; +freddie_held_jacket; Affection freddie +3 (Helped without making it weird)
- `ferry_freddie` Auswahl [wenn nicht met_freddie]
  - „"Every single thing? There must be thousands."“ → Rowan erfährt freddie_x_nineteen („She is nineteen.“); Affection freddie +1 (Did the sums)
  - „"What does the ray do, as a card?"“ → Affection freddie +3 (Asked what the ray does)
  - „"Why cards? You could just study the sea."“ → Affection freddie +2 (Asked why cards)
- `ferry_freddie` Auswahl [wenn nicht met_freddie]
  - „"I'm in. Slowly."“ → +freddie_swim_in; Affection freddie +2 (Said yes to the swim)
  - „"I'll hold the towel."“ → Affection freddie +1 (Took the towel job)
  - „"Has anybody told you that you're allowed to?"“ → Rowan erfährt freddie_x_asks_afterwards („She never asks permission first: best not to ask until afterwards, and then it's just a s…“)
- `ferry_freddie` Auswahl [wenn nicht met_freddie]
  - „"Do you play as well, or only draw? I'd take a game."“ → +freddie_go_game
  - „Stay at the rail a while. The wake is worth looking at.“
  - „"I'll leave you to the ray."“
- `ferry_freddie` Auswahl [wenn met_freddie]
  - „"Fancy a game, Freddie?"“ (nur wenn !flag_freddie_game) → +freddie_go_game
  - „Lean on the rail next to her for a bit.“ (nur wenn !chat_freddie_done)
  - „Wave and let her look for the shark.“
- `deck_freddie` Auswahl
  - „"Diving goggles on your forehead, algae in your hair, wet from head to foot. I'm guessing the deck is the sea. Aquatic?"“ → Affection freddie +3 (Read her from her gear)
  - „"What do you play, Freddie?"“
  - „Let the cards wait for now.“ → +deck_skipped_freddie
- `deck_freddie` Auswahl
  - „"Honestly, they'd look great framed on a wall."“ → Affection freddie -1 (Wanted them on a wall)
  - „"…That's — fair. They do."“
  - „"You're going to lose a lot of games that way."“
- `post_freddie` Auswahl [wenn nicht s.duels["ferry_freddie"] !== "won"]
  - „"Is it 'cast the card'?"“
  - „"Go on. I want to hear it."“
- `post_freddie` Auswahl [wenn s.duels["ferry_freddie"] !== "won"]
  - „"It isn't. You had a lot of draw and I had nowhere to hide."“
  - „"Don't tell anyone how you did it. They'll want an aquarium too."“
- `post_freddie` Auswahl
  - „"Yours are better to look at."“
  - „"Mine are built to win. Yours are built to be looked at. Both work."“
- `post_freddie` Auswahl [wenn s.duels["ferry_freddie"] === "won"]
  - „"You know my Heroes can cast that one."“ → +freddie_gave_arrows
  - „"Keep your fish. Your deck needs all the looking at it can get."“ → +freddie_gift_refused
- `chat_freddie` Auswahl [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_freddie_done ›…]
  - „"Can I see the notebook?"“ → Affection freddie +3 (Looked through the notebook)
  - „"Octopuses. Sure. Anyway."“
  - „"Leave the tank for where?"“ → Affection freddie +2 (Asked about the octopus)
- `chat_freddie` Auswahl [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_freddie_done ›…]
  - „"That would break the game."“ → Affection freddie +2 (Took the eel seriously)
  - „"You should show her to a proper designer. They could fix her into something printable."“ → Affection freddie -1 (Wanted my eel fixed)
  - „"What are her opinions?"“ → Affection freddie +3 (Admired her card)
- `chat_freddie` Auswahl [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_freddie_done ›…]
  - „"That explains the towel."“
  - „"And who held your hand?"“ → Affection freddie +3 (Asked who looked after her)
- `chat_freddie` Auswahl [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_freddie_done ›…]
  - „"She says she's seen your breaststroke."“ (nur wenn chat_sunny_4)
  - „"Racing where? Nobody's seen the island yet."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)
  - „"Racing where?"“ (nur wenn !ABOARD(s))
  - „"She looks fast."“
- `chat_freddie` Auswahl [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_freddie_done]
  - „"Every creature in the sea. Which one do you draw first?"“ (nur wenn freddie_said_design && !chat_freddie_2) → Rowan erfährt freddie_x_octopus („She will explain the anatomy of an octopus to anyone in range.“); Rowan erfährt freddie_x_notebook („She carries a waterproof notebook and draws every creature she meets in about six lines.“), freddie_x_five_brothers („She ha…
  - „"Show me one of the cards. A finished one."“ (nur wenn freddie_said_design && !chat_freddie_3) → Rowan erfährt freddie_x_moray („Her first finished card is Moray, the Eel With Opinions.“); +freddie_said_brothers; Rowan erfährt freddie_x_bad_at_sums („She cannot balance a card, and plans to feed fish to somebody good at sums until they hel…“); +chat_fredd…
  - „"Five brothers. Where do you come in?"“ (nur wenn freddie_said_brothers && !chat_freddie_1) → Rowan erfährt freddie_x_five_brothers („She has five brothers, and says nothing embarrasses her any more.“); Rowan erfährt freddie_x_sea_her_own („At home the sea was the one place that was all hers; she was the one who could swim.“); Rowan erfährt freddie_x_…
  - „Ask whether she has met Sunny.“ (nur wenn met_sunny && !chat_freddie_4) → Rowan erfährt freddie_x_races_sunny („She is racing Sunny at dawn and means to let Sunny think she is winning for a bit.“); Rowan erfährt freddie_x_eyes_the_drop („She has been eyeing the drop off the ferry's stern as if she means to jump.“), sunny_x_watches_…
  - „Steer the talk to cards.“ (nur wenn !deck_known_freddie)
  - „"I'll let you get back to the sea."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- freddie erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_freddie (`ferry_freddie`)
- Rowan erfährt freddie_x_winifred („Her full name is Winifred Camara, and she answers to anything but Winifred.“) — wenn nicht met_freddie (`ferry_freddie`)
- lernt freddie kennen (Freddie Camara) — wenn nicht met_freddie (`ferry_freddie`)
- nathan, baylee bezeugen freddie_x_winifred („Her full name is Winifred Camara, and she answers to anything but Win…“) — wenn nicht met_freddie › wenn follow_nathan (`ferry_freddie`)
- Haltung freddie→baylee +1 (Said the seaweed suits her) — wenn nicht met_freddie › wenn follow_nathan && follow_baylee (`ferry_freddie`)
- Rowan erfährt freddie_x_notebook („She carries a waterproof notebook and draws every creature she meets in about six lines.“) — wenn nicht met_freddie (`ferry_freddie`)
- Rowan erfährt freddie_x_game_design („She studies Game Design and means to draw every creature in the sea as a card.“) — wenn nicht met_freddie (`ferry_freddie`)
- nathan, baylee bezeugen freddie_x_game_design („She studies Game Design and means to draw every creature in the sea a…“) — wenn nicht met_freddie › wenn follow_nathan (`ferry_freddie`)
- +freddie_said_design — wenn nicht met_freddie (`ferry_freddie`)
- Notiz freddie: „Game Design student. Means to draw every creature in the sea as a card.“ — wenn nicht met_freddie (`ferry_freddie`)
- Rowan erfährt freddie_x_swim_island („She means to swim round the whole island in her first week, and then round the other way.“) — wenn nicht met_freddie (`ferry_freddie`)
- $ferry_talked += 1 — wenn nicht met_freddie (`ferry_freddie`)
- −freddie_go_game (`ferry_freddie`)
- Affection freddie +2 (Good game) — Sieg (`ferry_freddie`)
- Affection freddie +2 (Played a proper game) — Niederlage (`ferry_freddie`)
- +flag_freddie_game (`ferry_freddie`)
- freddie erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`deck_freddie`)
- Rowan erfährt freddie_x_aquatics_for_looks („She can cast her Aquatic Spells and hardly ever does, because they look gorgeous in her h…“) (`deck_freddie`)
- kennt Deck von freddie (`deck_freddie`)
- kennt Deck von freddie (`post_freddie`)
- freddie erfährt von Rowan rowan_deck („Plays Gather That Storm!.“) (`post_freddie`)
- freddie erfährt von Rowan rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and un…“) — wenn !rowan_commons_seen (`post_freddie`)
- +rowan_commons_seen (`post_freddie`)
- +deck_remark_freddie (`post_freddie`)
- Affection freddie +1 (Talked it through) (`post_freddie`)
- +chat_freddie_done — wenn !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_freddie_done (`chat_freddie`)

**Figuren (Anzahl Redezeilen):** freddie (87), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `freddie_held_jacket` → `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“), Logik in 71-q-freddie.js, Logik in 93-talk-g2.js, Logik in 93-talk-sd2-d.js, Logik in 93-talk-sd3-b.js
- `freddie_swim_in` → `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `flag_freddie_game` → `chal_freddie` (Tag 1, „Duell mit Freddie im Flachwasser“)
- `rowan_commons_seen` → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `georgie_game` (Tag 1, „Fährspiel gegen Georgie“), `meet_magnus` (Tag 1, „Magnus, Nummer sechs“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“)
- `chat_freddie_2` → Freetime freddie
- `chat_freddie_1` → `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“), `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- `chat_freddie_4` → `meet_sunny` (Tag 1, „Sunny auf der Reling“)
<!-- GEN:END -->
