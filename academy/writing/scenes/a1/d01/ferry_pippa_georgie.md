---
id: ferry_pippa_georgie
title: Pippa und Georgie auf der Taurolle
day: 1
time: 
block: Fähre (Deck)
strand: character
duty: optional
thread: pippa-georgie
covers: [ferry_pippa_georgie]
status: ok
---

# Pippa und Georgie auf der Taurolle

## Kurzfassung
Auf dem Vordeck sitzt ein kleines Mädchen mit Plüschdrachen und Deckbox auf einer Taurolle, umkreist von einer Fotografin: Rowan lernt Georgie Santa und Pippa Lund gemeinsam kennen. Je nachdem, wen er zuerst anspricht, beginnt die Szene bei Georgie oder bei Pippas Schnappschuss von ihm; danach mischt Georgie für Pippas Kamera, verwandelt sich mit Karten in der Hand, und Pippa fragt nach Rowans Nachnamen für die Bildunterschrift. Am Ende kann Rowan Georgie um ein Spiel bitten.

## Festgelegt
- Gemeinsame Erstbegegnung, aufgerufen aus `ferry_pippa` (Flag `pg_from_pippa`) oder `ferry_georgie`; setzt `pg_met`, Rowan kennt danach sicher beide (`met_pippa`, `met_georgie`). Zählt als zwei Fährgespräche.
- Georgie Santa: vierzehn (`georgie_x_fourteen`), rote Jacke mindestens eine Nummer zu groß (Ärmel zweimal umgeschlagen), dunkellila Feder im wilden schwarzen Haar, grüner Plüschdrache am Rucksack (an einem Flügel hängend), Deckbox in beiden Händen. Wird still wie ein kleines Tier (`georgie_x_goes_still`), errötet (`georgie_x_blushes`), entschuldigt sich (`georgie_x_apologizes`), fragt um Erlaubnis – hat einen Matrosen gefragt, ob sie auf dem Tau sitzen darf (`georgie_x_asks_permission`). Ggf. erschrickt sie bei Rowans „as if it were full of eggs“ (`georgie_egg_slip`; Hinweis auf ihr Eier-Deck) oder hat Rowan nachts auf der Bank unter dem Rettungsboot gesehen und ist leise vorbeigegangen (`rowan_x_slept_on_deck`).
- Pippa Lund: alte schwere Filmkamera, Sommersprossen, gelbe Fliege, erdbeer-orange Haare, die am Scheitel abstehen; graue Socke als Objektivschutz (statt des verlorenen Deckels). „Pippa Lund. I'm the photographer. Nobody asked me to be; I just got here first.“ (`pippa_x_photographer`). Fotografiert alle 38 vor dem Anlegen, auf Film: „one go at every second, and no deleting“ (`pippa_x_all_faces`, `pippa_4`, `pippa_7`, `pippa_film`); die Kamera war ihr Großvater (verbeultes Messing an den Ecken, Riemen mit Angelschnur geflickt, Lichtleck in einer Ecke: „I say it gives them character.“); „I'll develop it in a week. You'll hate it. It'll be perfect.“ Sie hat Nathan und Baylee schon auf der Treppe fotografiert.
- Fotos (Kanon für Pippas Rollen): Georgie auf der Taurolle, „look at the volcano like it owes you money“; Rowan mit der Hand flach auf der Tasche (nur Pippa-zuerst-Pfad; Pippa weiß `rowan_x_checks_pocket`); Georgies mischende Hände, acht Riffles, Ember am Ellbogen, ohne Gesicht; „Frame thirty-four. Rowan, rope, pocket.“; ggf. „Two people on a rope, neither of them sure they're allowed“ (`pg_sat`).
- Pippa kennt Georgie erst seit dem Hafen und ist „einfach geblieben“ (`georgie_x_met_pippa`, `pg_harbour`; `pippa_2`). Georgie hat zweimal die Unter-Sechzehn gewonnen (`georgie_x_u16_champion`, `georgie_said_titles`): „People usually stop talking normally after that part.“
- Georgie mit Karten ist „two people“ (`georgie_x_sharp_with_cards`, `pg_two_people`): knapp, sicher; „Eight riffles. Seven is for fifty-two cards; mine has more.“ (`georgie_x_eight_riffles`). Georgie und Pippa wissen, dass Rowan ständig an seine Tasche fasst. Rowan kann zugeben, nie selbst für ein echtes Spiel gemischt zu haben (`georgie_knows_online`, `rowan_x_first_table`) oder „three and hope“ sagen („It's a bit of a crime“).
- Wildcard: Weiß das Schiff es schon, spricht Pippa es an („It's gone round the whole foredeck. With gestures.“). Sonst fragt sie „Rowan what, though?“: „Vance“ → Pippa und Georgie wissen es (`told_wildcard`, `pg_wild`), Pippa ist diskret („I take pictures, I don't develop them out loud“, `pippa_x_discreet`); „Just Rowan“ → Caption „Rowan, no jacket, no surname“. Bei `pg_wild` flüstert Georgie: „The Wildcard is the last seat. It's the hardest one to get.“ (ihr „impressed face“).
- Hat Rowan den Objektivdeckel gefunden, folgt `pippa_lenscap`. Bittet Rowan Georgie um ein Spiel („Not for anything. I'm not allowed to play for anything.“, `georgie_x_no_stakes`), folgt `georgie_game`.
- Mit Nathan: „she's got a DRAGON on her bag!“; Baylee: „It's a plush. Bring it down a bit, Nathan.“

## Ton
Zart und leise komisch; Pippa quirlig, plappernd und plötzlich ernst, Georgie fast unhörbar, bis sie Karten hält und schneidend präzise wird. Viele Bild- und Lichtmetaphern.

## Offene Fäden
- Pippas Film: Fotos von Rowan werden in etwa einer Woche entwickelt.
- Pippa als selbsternannte große Schwester Georgies (seit dem Hafen).
- Georgies „zwei Personen“ (scheu vs. scharf am Tisch).
- Georgie spielt nicht um Einsätze (beißt sich mit dem Tischpreis in `chal_georgie`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1825 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_pippa_georgie` — 33a-pippa-georgie.js:8 · ~1825 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `found_lenscap` ← `stern_wake` (Tag 1, „Am Kielwasser – Pippas Objektivdeckel“) [wenn nicht !(!found_lenscap)]
- `lenscap_returned` ← `pippa_lenscap` (Tag 1, „Pippa bekommt ihren Objektivdeckel zurück“) [Option „Give Pippa the lens cap you found.“]
- `pg_from_pippa` ← (Motor/Hülle oder nie gesetzt)
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht pg_from_pippa]
  - „"It's the ship's rope. I think that makes it anybody's. I'm Rowan."“ → Rowan erfährt georgie_x_asks_permission („She asks permission for the smallest things, even to sit on a coil of rope.“)
  - „"I wasn't looking at the rope. You're holding that deck box as if it were full of eggs. I'm Rowan."“ → +georgie_egg_slip
  - „"Sit wherever you like. I spent the night on a bench, I don't own anything on this ship. I'm Rowan."“ → georgie erfährt von Rowan rowan_x_slept_on_deck („He spent the night of the crossing out on deck, asleep against the rail and on the bench …“); Affection georgie +1 (Said thank you)
- Auswahl [wenn pg_from_pippa]
  - „"What shot? Nobody told me I was being photographed."“
  - „"Do I get to see it, at least?"“ → Rowan erfährt pippa_4 („Her camera was her grandfather's and takes only film; she develops the prints herself, so…“)
  - „Hold the pose a moment longer, in case she needs another.“ → Affection pippa +1 (Held still for her)
- Auswahl
  - „"Fourteen, and on this ship. You must be very good."“ → Rowan erfährt georgie_x_u16_champion („She has won the under-sixteen national title twice.“), georgie_like_1 („Being talked to normally, not as a celebrity or a baby“); +georgie_said_titles; Affection georgie +1 (Didn't go strange)
  - „"Does she always tell people how old you are?"“ → Rowan erfährt georgie_x_met_pippa („She met Pippa only at the harbor; Pippa asked to take her picture and simply stayed.“); Rowan erfährt pippa_2 („She has appointed herself Georgie Santa's big sister and checks she has eaten.“); +pg_harbour; Affection georgi…
  - „Sit down on the other end of the rope.“ → Pippa-Foto „Two people on a rope, neither of them sure they're allowed:…“; +pg_sat; Affection georgie +2 (Sat down too)
- Auswahl
  - „"I've never shuffled for a real game in my life. Online, the computer does it."“ → georgie, pippa bezeugen rowan_x_first_table („He had never played on a physical table in front of people before the…“); +georgie_knows_online; Affection georgie +2 (Told her something true)
  - „"I do three and hope."“ → Rowan erfährt georgie_x_blushes („She goes red at the smallest thing.“); Rowan erfährt georgie_x_apologizes („She apologizes for almost everything, not only for winning.“); Affection georgie +1 (Let her be right)
  - „"Did you get that?" Ask Pippa, not her.“ → Pippa-Foto „Georgie's hands shuffling, eight riffles, Ember at her elbo…“; Rowan erfährt georgie_x_sharp_with_cards („With cards in her hands her shyness drops away and she turns clipped, exact and certain.“); +pg_two_people; Affection pippa +2 (Asked about t…
- Auswahl [wenn nicht ship_knows_wildcard]
  - „"Vance. Rowan Vance."“ → pippa, georgie bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“); Rowan erfährt pippa_x_discreet („She keeps what she notices to herself: "I take pictures, I don't develop them out loud."“); +told_wildcard; +…
  - „"Just Rowan will do for a caption."“ → pippa, georgie bezeugen rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“)
- Auswahl
  - „"Would you like a game, Georgie? Nothing riding on it, just for fun."“ → Rowan erfährt georgie_x_no_stakes („She is not allowed to bet: under sixteen, no stakes. A prize she sets herself and cannot …“); +georgie_game_asked; +georgie_wants_game_now; Affection georgie +2 (Asked for a game)
  - „"It was good to meet you both. I'll leave you to the volcano."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Pippa-Foto „Georgie on the rope coil, feather to the light, looking at …“ — wenn nicht pg_from_pippa
- Rowan erfährt georgie_x_goes_still („When she is noticed she goes very still, like a small animal that has learned that moving…“) — wenn nicht pg_from_pippa
- Rowan erfährt georgie_x_blushes („She goes red at the smallest thing.“) — wenn nicht pg_from_pippa
- Rowan erfährt georgie_x_apologizes („She apologizes for almost everything, not only for winning.“) — wenn nicht pg_from_pippa
- lernt georgie kennen (Georgie Santa) — wenn nicht pg_from_pippa
- Rowan erfährt pippa_x_photographer („She has appointed herself the photographer of the year: nobody asked, she just got there …“) — wenn nicht pg_from_pippa
- lernt pippa kennen (Pippa Lund) — wenn nicht pg_from_pippa
- Rowan erfährt georgie_x_fourteen („She is fourteen, the youngest first-year.“), georgie_x_asks_permission („She asks permission for the smallest things, even to sit on a coil of rope.“) — wenn nicht pg_from_pippa
- Pippa-Foto „Georgie on the rope coil, feather to the light, looking at …“ — wenn pg_from_pippa
- pippa erfährt von Rowan rowan_x_checks_pocket („He keeps touching the deck in his pocket, as if checking it is still there.“) — wenn pg_from_pippa
- Pippa-Foto „Rowan looking at the island, hand flat on his pocket“ — wenn pg_from_pippa
- Rowan erfährt pippa_x_photographer („She has appointed herself the photographer of the year: nobody asked, she just got there …“) — wenn pg_from_pippa
- lernt pippa kennen (Pippa Lund) — wenn pg_from_pippa
- Rowan erfährt georgie_x_fourteen („She is fourteen, the youngest first-year.“), georgie_x_asks_permission („She asks permission for the smallest things, even to sit on a coil of rope.“) — wenn pg_from_pippa
- lernt georgie kennen (Georgie Santa) — wenn pg_from_pippa
- +pg_met
- −pg_from_pippa
- $ferry_talked += 2
- Notiz georgie: „Very small, very shy. Holds her deck box in both hands.“
- Notiz pippa: „The photographer. Has been photographing Georgie on the rope coil.“
- weiß von Beziehung pippa–georgie
- +rel_pippa_georgie
- Pippa-Foto „Nathan and Baylee on the stairs, one pointing at a gull and…“ — wenn follow_nathan&&follow_baylee
- Rowan erfährt georgie_2 („Her dragon plush is called Ember and sits on the table edge at every match.“), georgie_x_sharp_with_cards („With cards in her hands her shyness drops away and she turns clipped, exact and certain.“)
- Pippa-Foto „Georgie's hands shuffling, eight riffles, Ember at her elbo…“
- Rowan erfährt georgie_x_eight_riffles („She always does eight riffles: seven is for fifty-two cards, and her deck has more.“)
- georgie, pippa bezeugen rowan_x_checks_pocket („He keeps touching the deck in his pocket, as if checking it is still …“)
- Pippa-Foto „Frame thirty-four: Rowan, rope, pocket“
- Rowan erfährt pippa_x_all_faces („She meant to photograph all thirty-eight first-years on film before the ferry docked.“), pippa_4 („Her camera was her grandfather's and takes only film; she develops the prints herself, so…“), pippa_7 („She dates her negatives and never deletes a frame, even the bad ones.“)
- +pippa_film
- Notiz pippa: „Shoots on film, on her grandfather's old camera: one go at every second, no deleting.“
- +pg_wild — wenn ship_knows_wildcard
- pippa, georgie bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“) — wenn ship_knows_wildcard
- Rowan erfährt pippa_8 („She would like to be looked at, for once, the way she looks at other people.“) — wenn ship_knows_wildcard
- Pippa-Foto „A gull going over the foredeck, low“

**Figuren (Anzahl Redezeilen):** pippa (37), georgie (30), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `georgie_egg_slip` → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- weiß `pippa_4` („Her camera was her grandfather's and takes only film; she develops th…“) → `date_pippa` (Tag 5, „Das Date mit Pippa“)
- `pg_met` → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `georgie_said_titles` → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- weiß `pippa_2` („She has appointed herself Georgie Santa's big sister and checks she h…“) → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“)
- weiß `georgie_2` („Her dragon plush is called Ember and sits on the table edge at every …“) → `q_georgie_start` (Tag 8–75, „Ember's Wing I – „She's resting.““)
- `georgie_knows_online` → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- `pg_two_people` → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“)
- `told_wildcard` → `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“), `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `georgie_wants_game_now` → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `georgie_game` (Tag 1, „Fährspiel gegen Georgie“)
<!-- GEN:END -->
