---
id: meet_pippa
title: Pippa – Filmrollen, große Schwester, Springbrunnen
day: 1
time: 
block: Fähre und Insel vor den Placements
strand: character
duty: optional
thread: pippa-georgie
covers: [ferry_pippa, deck_pippa, chat_pippa, isle_pippa, chal_pippa]
status: ok
---

# Pippa – Filmrollen, große Schwester, Springbrunnen

## Kurzfassung
Nach der gemeinsamen Begegnung auf der Taurolle findet Rowan Pippa an Bord wieder beim Filmwechsel zwischen den Rettungsbootklampen; er kann den Objektivdeckel zurückgeben, Georgie zum Spiel bitten oder Pippa ausfragen: was sie auf der Rolle sucht, warum sie nie selbst auf einem Bild ist, ihre Goldfisch-Aufnahme, Georgie als „Schwester“, ihr Schleim-Deck. Auf der Insel liegt sie bäuchlings auf dem Rand des Quad-Brunnens und fotografiert Rowans Spiegelbild.

## Festgelegt
- Code-Szenen: `ferry_pippa` (beim ersten Mal → `ferry_pippa_georgie`; danach Filmwechsel „by feel“ in der Jacke, `pippa_4`), `chat_pippa` (Fragenmenü, auch später über Freetime-Hüllen), `deck_pippa`, `isle_pippa` (Quad-Brunnen; nach der Begrüßung am Vormittag), `chal_pippa` (Herausforderung bis 13:00). Bei späteren Besuchen an Bord zeigt Pippa Rowan einmal den Schatten der Reling auf den nassen Planken, „like music paper“ („In twenty minutes the sun's over the funnel and it's gone … you're implicated.“, `pippa_showed_shadow`, Pippa +1).
- Pippa Lund: Rare Hall (Zimmer mit Victoria, „a roommate with a parasol“, `pippa_x_rooms_with_victoria`), schwarze Jacke mit blauem Kragen, gelbe Fliege, ausgebeulte Taschen; Nordfenster („Nobody's ever done anything that kind for me on purpose“, `pippa_x_north_window`). Fotografiert „through a lens“, um Leute zu finden, die sie mögen wird.
- `chat_pippa`: Sie sucht das eine Bild, auf dem jemand „looks like themselves“ (`pippa_x_true_photo`); hat Baylee fotografiert, wie er allein eine Bank verschob, damit jemandes Tasche im Schatten steht (`baylee_2`); Leute, die sie nicht mag, nimmt sie gestochen scharf auf (`pippa_x_sharp_focus`). Sie ist auf keinem eigenen Bild („somebody has to be behind it“, `pippa_3`, `pippa_8`); Georgie bot an, sie zu fotografieren. Rowan kann ein Porträt von ihr einfordern (`pippa_owes_portrait`; „When I've got one loaded that doesn't matter“). Bestes Bild: Mann schlafend im Nachtbus mit lebendem Goldfisch im Beutel unter dem Mantel – nie abgezogen, zu privat (`pippa_x_goldfish_photo`); Wettbewerbsvorschlag kränkt sie (`chat_pippa_cold_x`). Seitdem ihre Regel: Wer ohne Fragen fotografiert wurde, sieht das Bild zuerst (`pippa_x_show_first`). Georgie: seit dem Hafen ihre selbsternannte große Schwester, Brötchen in den Taschen, „Tea is a drink“ (`pippa_2`, `pippa_georgie_sister`); drei kleine Brüder zu Hause (`pippa_6`, `pippa_said_brothers`); „Handy“ trifft sie (`chat_pippa_cold_2`). Haltung georgie→pippa +1 (Brötchen, nur an Bord).
- Deck: Slimes (Slimy Infestation: Cloudy, Fiery, Shadowy, Splashy, Sparky, Shiny; Slime Rancher; Alice, Stellan the cat, Barker; viel Cute Cheese; zwei Cute Camera – ihre erste gezogene Karte, `pippa_x_cute_camera`). „It's very relaxing to be underestimated“ (`pippa_x_likes_underestimated`). Beim Deck-Aufsagen fotografiert sie Rowans „face of somebody doing arithmetic“ für ihre Wand (`pippa_1`).
- Insel (`isle_pippa`): Rolle drei am ersten Tag; Fotos vom Spiegelbild im Brunnen und von „everybody looking at the Chancellor“ bei der Begrüßung; Rowan sah dabei auf seine Schuhe. Ohne Fährbegegnung: Rowan wurde vorgelesen, „after Rare had been marched off“, Pippa verpasste es. Hat Rowan sie fotografiert (`pippa_photographed`), denkt sie daran. Will nach Mama Odalys sehen („a woman with a ladle“).
- Herausforderung (`chal_pippa_done`): auf dem Brunnenrand; „I'm hopeless“; ein Foto von Tisch und Rowans Händen mitten im Spiel.

## Ton
Lebhaft, warm, voller Fotografen-Sprache und Selbstironie; kleine Pausen, die sie mit einem Grinsen überspielt, verraten Verletzlichkeit. Rowan bemerkt diese Pausen.

## Offene Fäden
- Pippas Porträt, von Rowan aufgenommen, „on a roll that doesn't matter“ (`pippa_owes_portrait`).
- Entwickelte Fotos in etwa einer Woche (Rowan an Reling/Tau, „arithmetic face“, Brunnen-Spiegelbild, Hände beim Spiel); Rowan sieht seins zuerst.
- Pippa als große Schwester Georgies; ihre drei Brüder zu Hause.
- Die Goldfisch-Aufnahme, die nie gedruckt wird.
- Pippa will das Commons-Abendessen bei Mama Odalys fotografieren.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~2689 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_pippa` — 33a-pippa-georgie.js:282 · ~152 Wörter
- `deck_pippa` — 32-deck-b.js:330 · ~245 Wörter
- `chat_pippa` — 33a-pippa-georgie.js:715 · ~1613 Wörter
- `isle_pippa` — 32-deck-b.js:1615 · ~520 Wörter
- `chal_pippa` — 46-isle-challenge.js:425 · ~159 Wörter

**Auslöser:**
- Platz `ferry_deck` (pippa) → `ferry_pippa`
- aufgerufen von `talkw_pippa_post_placement` in Freetime pippa
- aufgerufen von `talkw_pippa_evening1` in Freetime pippa
- aufgerufen von `talkw_pippa_day2` in Freetime pippa
- aufgerufen von `talkw_pippa_day2@main_street` in Freetime pippa
- aufgerufen von `talkw_pippa_day2@rare_lobby` in Freetime pippa
- aufgerufen von `talkw_pippa_classes` in Freetime pippa
- aufgerufen von `talkw_pippa_club_fair` in Freetime pippa
- aufgerufen von `talkw_pippa_bonfire` in Freetime pippa
- aufgerufen von `talkw_pippa_town` in Freetime pippa
- aufgerufen von `talkw_pippa_beach` in Freetime pippa
- aufgerufen von `talkw_pippa_week2` in Freetime pippa
- aufgerufen von `talkw_pippa_tod` in Freetime pippa
- aufgerufen von `talkw_eve_pippa_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_pippa_evening1` in Freetime eve
- aufgerufen von `talkw_eve_pippa_day2` in Freetime eve
- aufgerufen von `talkw_eve_pippa_classes` in Freetime eve
- aufgerufen von `talkw_eve_pippa_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_pippa_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_pippa_town` in Freetime eve
- aufgerufen von `talkw_eve_pippa_beach` in Freetime eve
- aufgerufen von `talkw_eve_pippa_week2` in Freetime eve
- aufgerufen von `talkw_eve_pippa_tod` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `flag_georgie_played` ← `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) [Option „Play her.“]
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `found_lenscap` ← `stern_wake` (Tag 1, „Am Kielwasser – Pippas Objektivdeckel“)
- `georgie_wants_game_now` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"I'd like that game now, if you would. Nothing riding on it."…]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [Option „"Would you like a game, Georgie? Nothing riding on it, just f…]
- `lenscap_returned` ← `pippa_lenscap` (Tag 1, „Pippa bekommt ihren Objektivdeckel zurück“) [Option „Give Pippa the lens cap you found.“]
- `met_pippa` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); +4
- `pg_met` ← `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“)
- `pippa_film` ← `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“)
- `pippa_photo_promised` ← `pippa_lenscap` (Tag 1, „Pippa bekommt ihren Objektivdeckel zurück“) [Option „Give Pippa the lens cap you found.“]
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
- `told_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"Nathan. What do you think the R stands for?"“]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"That's me, Nathan. Vance, R. Please don't announce it yet."“]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); +2
- `met_georgie` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“); `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“); `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); +2
- `pg_two_people` ← `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [Option „"Did you get that?" Ask Pippa, not her.“]
- weiß `pippa_2` („She has appointed herself Georgie Santa's big sister and checks she h…“) ← `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [Option „"Does she always tell people how old you are?"“]; Freetime pippa; Freetime pippa [Option „"How did Georgie do?"“ › wenn !f(s)]; Freetime pippa [Option „"Georgie won all three, didn't she?"“ › wenn KNOWS(s, k)]
- `pippa_photographed` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); Freetime pippa [Option „"Here. Give me the camera. You're in the light now."“ › wenn …]

**Entscheidungen des Spielers:**
- `ferry_pippa` Auswahl
  - „"Have you got a minute, between frames?"“ (nur wenn !chat_pippa_done)
  - „"Is Georgie up for that game yet?"“ (nur wenn !flag_georgie_played) → +georgie_game_asked; +georgie_wants_game_now
  - „Leave her to the light.“
- `deck_pippa` Auswahl
  - „"I've been wondering what a photographer plays. What's yours?"“ → Affection pippa +1 (Asked about her deck)
  - „Let the cards wait for now.“ → +deck_skipped_pippa
- `deck_pippa` Auswahl
  - „"There'll be a Cute Camera in there somewhere. For the deck, or for you?"“ → Rowan erfährt pippa_x_cute_camera („Her first-ever pulled card was a Cute Camera; she built the whole slime deck around it.“)
  - „"Why slimes, though?"“ → Rowan erfährt pippa_x_likes_underestimated („She plays slimes because nobody takes them seriously, and finds it relaxing to be underes…“)
- `chat_pippa` Auswahl [Option „Ask what she's hoping is on the roll.“ › wenn !chat_pippa_1]
  - „"You must know half the year by now. Could you introduce me around a bit?"“
  - „"Who have you found so far?"“ → Rowan erfährt baylee_2 („He fixes things around the Commons without being asked and gets embarrassed if thanked.“); Pippa-Foto „Baylee moving a whole bench by himself, so somebody else's …“; Affection pippa +1 (Asked who she liked)
  - „"It's also a good way never to be on the other side of one."“ → Rowan erfährt pippa_3 („She never appears in her own photographs.“); +pippa_said_behind; Affection pippa +2 (Saw how it works)
  - „"And the ones you don't like?"“ → Rowan erfährt pippa_x_sharp_focus („She photographs people she dislikes very sharply: perfect focus is the meanest thing she …“)
- `chat_pippa` Auswahl [Option „"You talk about Georgie like family."“ › wenn !chat_pippa_2 && ASHORE(s) && (pg_m…]
  - „"Georgie's lucky. Everybody needs someone that handy around."“ → +chat_pippa_cold_2
  - „"Since this morning is quick, for a sister."“ → Rowan erfährt pippa_6 („She has three younger brothers at home in Ambermouth and misses being needed.“)
  - „"Does she get a vote?"“ → Rowan erfährt pippa_6 („She has three younger brothers at home in Ambermouth and misses being needed.“)
- `chat_pippa` Auswahl [Option „"You talk about Georgie like family."“ › wenn !chat_pippa_2 && ASHORE(s) && (pg_m…]
  - „"They'll have lost every shoe by Friday."“
  - „"Being needed is a hard thing to leave at home."“ → Affection pippa +1 (Saw past the joke)
- `chat_pippa` Auswahl [Option „"'She's allowed to sit on the rope. I've told her.' You talk about her like famil…]
  - „"Georgie's lucky. Everybody needs someone that handy around."“ → +chat_pippa_cold_2
  - „"Since this morning is quick, for a sister."“ → Rowan erfährt pippa_6 („She has three younger brothers at home in Ambermouth and misses being needed.“)
  - „"Does she get a vote?"“ → Rowan erfährt pippa_6 („She has three younger brothers at home in Ambermouth and misses being needed.“)
- `chat_pippa` Auswahl [Option „"'She's allowed to sit on the rope. I've told her.' You talk about her like famil…]
  - „"They'll have lost every shoe by Friday."“
  - „"Being needed is a hard thing to leave at home."“ → Affection pippa +1 (Saw past the joke)
- `chat_pippa` Auswahl [Option „"All those frames on that roll, and not one of them is you. Is there a picture of…]
  - „"On the island, then. I'm holding you to it."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0) → Affection pippa +2 (Meant to come back); +pippa_owes_portrait
  - „"Another day, then. I'm holding you to it."“ (nur wenn !ABOARD(s)) → Affection pippa +2 (Meant to come back); +pippa_owes_portrait
  - „"Get Georgie to take it, then. She'd be really careful with the camera."“
  - „"You stopped, just then."“ → Affection pippa +2 (Noticed the pause)
  - „"A roll that doesn't matter. For the one picture of you."“ → Affection pippa +1 (Caught what she said)
- `chat_pippa` Auswahl [Option „"You can't delete a frame on film. Is there one you're glad you couldn't?"“ › wen…]
  - „"You should enter it in a competition. A picture like that could win something."“ → +chat_pippa_cold_x
  - „"Then why keep it?"“
  - „"You took mine without asking, too. What's the difference?"“ → Rowan erfährt pippa_x_show_first („She shows people their photographs before anybody else sees them, a rule she made herself.“); Affection pippa +1 (Asked the fair question)
- `chat_pippa` Auswahl
  - „Ask what she's hoping is on the roll.“ (nur wenn !chat_pippa_1) → Rowan erfährt pippa_x_true_photo („In every roll she hopes for one picture where somebody looks just like themselves.“); +chat_pippa_1
  - „"You talk about Georgie like family."“ (nur wenn !chat_pippa_2 && ASHORE(s) && (pg_met || KNOWS(s, "pippa_2"))) → Rowan erfährt pippa_2 („She has appointed herself Georgie Santa's big sister and checks she has eaten.“); +chat_pippa_2; +pippa_georgie_sister; +pippa_said_brothers; weiß von Beziehung pippa–georgie; +rel_pippa_georgie; Notiz pippa: „Has appointed herself Geo…
  - „"'She's allowed to sit on the rope. I've told her.' You talk about her like family."“ (nur wenn !chat_pippa_2 && ABOARD(s) && pg_met) → Rowan erfährt pippa_2 („She has appointed herself Georgie Santa's big sister and checks she has eaten.“); Haltung georgie→pippa +1 (Brought her a bread roll and declared herself her big sister); +chat_pippa_2; +pippa_georgie_sister; +pippa_said_brothers; weiß…
  - „"All those frames on that roll, and not one of them is you. Is there a picture of you anywhere?"“ (nur wenn !chat_pippa_3) → Rowan erfährt pippa_3 („She never appears in her own photographs.“); Rowan erfährt pippa_8 („She would like to be looked at, for once, the way she looks at other people.“); +chat_pippa_3; Notiz pippa: „Is in none of her own photographs: 'somebody has to be be…
  - „"You can't delete a frame on film. Is there one you're glad you couldn't?"“ (nur wenn !chat_pippa_x) → Rowan erfährt pippa_x_goldfish_photo („Her best photograph, never printed, is of a man asleep on a night bus guarding a goldfish…“); +chat_pippa_x; Notiz pippa: „Her best photograph is of a man asleep on a night bus with a goldfish in a bag. She has n…“
  - „Steer the talk to cards.“ (nur wenn !deck_known_pippa)
  - „"I'll let you get back to it. Thanks, Pippa."“
- `isle_pippa` Auswahl
  - „"You should be in one too! Here, give it to me, I'll take one of you."“
  - „"What did we look like?"“ → Rowan erfährt pippa_like_4 („Noticing small things and saying so“); Pippa-Foto „Rowan at the Chancellor's address, looking at his shoes“; Affection pippa +1 (Asked what she saw)
  - „"And who was looking at you?"“ → Rowan erfährt pippa_8 („She would like to be looked at, for once, the way she looks at other people.“); Affection pippa +2 (Asked about her)
  - „"Not one day here and you're already soaked."“ → Rowan erfährt pippa_like_7 („Golden hour, tide pools, anything with texture“)
- `isle_pippa` Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Pippa to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the fountain.“
- `isle_pippa` Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Pippa to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the shadow.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +pg_from_pippa — wenn !pg_met (`ferry_pippa`)
- Rowan erfährt pippa_4 („Her camera was her grandfather's and takes only film; she develops the prints herself, so…“) (`ferry_pippa`)
- +pippa_again_seen (`ferry_pippa`)
- pippa erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`deck_pippa`)
- Rowan erfährt pippa_1 („She photographs everything on her grandfather's old film camera; nothing can be seen unti…“) (`deck_pippa`)
- Pippa-Foto „Rowan reciting his deck: the face of somebody doing arithme…“ (`deck_pippa`)
- Affection pippa +2 (Knew her deck) (`deck_pippa`)
- kennt Deck von pippa (`deck_pippa`)
- +chat_pippa_done (`chat_pippa`)
- pippa erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn !met_pippa (`isle_pippa`)
- Pippa-Foto „Rowan in the fountain's reflection (roll three)“ — wenn !met_pippa (`isle_pippa`)
- Rowan erfährt pippa_x_self_appointed („She is the year's photographer, though nobody asked her to be, and she shoots on film.“), pippa_4 („Her camera was her grandfather's and takes only film; she develops the prints herself, so…“) — wenn !met_pippa (`isle_pippa`)
- Pippa-Foto „Rowan in the fountain's reflection (roll three)“ — wenn met_pippa (`isle_pippa`)
- Rowan erfährt pippa_like_2 („Someone taking her camera and photographing her“) — wenn pippa_photographed (`isle_pippa`)
- Pippa-Foto „Pippa in front of the island, trying not to pose (taken by …“ — wenn pippa_photographed (`isle_pippa`)
- lernt pippa kennen (Pippa Lund) (`isle_pippa`)
- Rowan erfährt pippa_x_dorm („She lives in Rare Hall.“), pippa_x_north_window („She has a north-facing window in Rare Hall, the kindest thing anyone has ever done for he…“), pippa_x_rooms_with_victoria („She shares her Rare Hall room with the girl with the parasol (Victoria), who has asked he…“) (`isle_pippa`)
- Pippa-Foto „The whole year looking at the Chancellor (a roll of everybo…“ (`isle_pippa`)
- Notiz pippa: „Has a north-facing room in Rare Hall and a roommate with a parasol. Photographed the whol…“ (`isle_pippa`)
- +isle_pippa_done (`isle_pippa`)
- Pippa-Foto „The fountain's shadow on the gravel, a hand's width further…“ (`isle_pippa`)
- Pippa-Foto „Rowan walking off across the Quad, from behind“ (`isle_pippa`)
- Pippa-Foto „Rowan's hands over the cards on the fountain rim, mid-game“ — Sieg (`chal_pippa`)
- Rowan erfährt pippa_habit („breaking off mid-sentence because she has seen a shot ('hang on — don't move')“) — Sieg (`chal_pippa`)
- Affection pippa +1 (Let her take the picture) — Sieg (`chal_pippa`)
- Notiz pippa: „Lost a game to you on the island, before the placements.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_pippa`)
- Pippa-Foto „Rowan's hands over the cards on the fountain rim, mid-game“ — Niederlage (`chal_pippa`)
- Rowan erfährt pippa_habit („breaking off mid-sentence because she has seen a shot ('hang on — don't move')“) — Niederlage (`chal_pippa`)
- Affection pippa +1 (Let her take the picture) — Niederlage (`chal_pippa`)
- Notiz pippa: „Beat you in a game on the island, before the placements.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_pippa`)
- +chal_pippa_done (`chal_pippa`)
- +chal_pippa_no (`chal_pippa`)

**Figuren (Anzahl Redezeilen):** pippa (90), georgie (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `pg_from_pippa` → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“)
- `georgie_wants_game_now` → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `georgie_game` (Tag 1, „Fährspiel gegen Georgie“)
- weiß `pippa_x_true_photo` („In every roll she hopes for one picture where somebody looks just lik…“) → Freetime pippa
- `pippa_owes_portrait` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime pippa
- weiß `pippa_x_north_window` („She has a north-facing window in Rare Hall, the kindest thing anyone …“) → Freetime pippa
- `isle_pippa_done` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
<!-- GEN:END -->
