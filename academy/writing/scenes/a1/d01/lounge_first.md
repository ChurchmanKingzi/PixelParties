---
id: lounge_first
title: Die Lounge und der Tisch mit dem Messingrand
day: 1
time: 
block: Fähre (Lounge)
strand: spine
duty: optional
thread: ferry-table
covers: [lounge_first]
status: ok
---

# Die Lounge und der Tisch mit dem Messingrand

## Kurzfassung
Rowan steigt zum ersten Mal in die Lounge hinab und gerät mitten in den Streit am einzigen echten Kartentisch: Gideon verweigert der grauen Kragenträgerin Inya ein Spiel und benennt vor dem ganzen Saal den „Wildcard“ ohne Jacke als Hürde, die sie erst schlagen muss. Rowan kann Inya verteidigen, sich mit ihr oder Gideon direkt anlegen, nachfragen, schweigen, Inya bevormunden oder wieder gehen; zwei Kurzfassungen laufen, wenn der Tisch schon entschieden ist oder Rowan Inya vorher seine Nervosität gestanden hat.

## Festgelegt
- Läuft beim ersten Betreten der Lounge (frühestens kurz nach 08:00, wenn Rowan im Prolog „Show me this card table“ wählt), oder vorgeschaltet, wenn Rowan Gideon/Inya anspricht, bevor er die Lounge gesehen hat.
- Ort: langer, sonniger Salon, blaue Polsterbänke, Duffelbags auf allen Sitzen, Kaffee-Urne und Schild für Kaffee und Zimtschnecken an der Galley-Luke. In der Mitte auf grünem Teppich der einzige echte Kartentisch des Schiffs: grüner Filz, erhöhter Messingrand, Messingplakette („winner stays“), Ring blauer Hocker.
- Gideon: blass, weiß-goldener gestärkter Kragen, quadriert sein Deck zweimal am Filz; weiße Baumwollhandschuhe liegen gefaltet daneben. Hinter ihm vier gleiche Lederkoffer mit Messingecken und Karte: „THE STAKES AT THIS TABLE: THE LOSER CARRIES THE WINNER'S LUGGAGE UP THE HILL.“
- Inya: klein, mintgrünes Haar in zwei tiefen Zöpfen mit Hasenspange, übergroßer Hoodie, grauer Kragen, Deckbox mit Hasenanhänger zitternd in beiden Händen; steht seit zwanzig Minuten am Tisch. Hat an diesem Morgen „a deckhand, a boy with a pretzel, a girl who fell asleep“ geschlagen.
- Gideons Regel (öffentlich, bezeugt von Rowan, Inya, Tomi, Anni, Magnus, Junho, Eloise, Noor, Livvie): er spielt nur gegen Leute, die jemanden von Rang geschlagen haben. Inya, Tomi und Anni nehmen ihm die Abweisung des grauen Kragens übel.
- Gideon outet Rowan vor dem Saal: „Vance, R. — Wildcard“, einziger Erstklässler ohne Kragen/Jacke. Ab hier weiß das ganze Schiff, wer der Wildcard ist (`ship_knows_wildcard`, `told_wildcard`, `rowan_singled_out`); Gideon setzt die Bedingung: Inya muss Rowan schlagen, dann spielt er sie um das Gepäck.
- Ist Nathan mit Rowan herabgekommen (`follow_nathan`), ruft er „THAT'S HIM“ (wusste es schon) oder erfährt es erst hier („I was giving the mystery a TOUR!“, `nathan_lounge_learned`); Baylee bestätigt trocken, wenn er dabei ist.
- Tomi (gelbes Bandana, Binder, Bleistift hinterm Ohr) eröffnet eine Wette: zehn Smug Coins, ob der Wildcard sich setzt (Rowan erfährt, dass Tomi auf alles Wetten annimmt).
- Entscheidungen (Menü kehrt zurück, bis Rowan spielt oder geht):
  - Inya verteidigen („I'm not anybody's hurdle“): Gideon stellt sich vor (`met_gideon`), Inya: „I didn't ask you to speak for me“ (Rowan lernt: sie will gefragt werden); `defended_inya_publicly`, Gideon +1.
  - Danach Inya fragen, ob es falsch war: Inya +2, `inya_asked_back`. Nach dem Namen fragen: „Inya. Bell.“ (`met_inya`).
  - Inya spielen (falls sie will): Inya willigt ein „because I want to see if you're any good“; `inya_engaged`, `inya_accepted_rowan`, Inya +2 → `table_rowan_vs_inya`. Gideon verspricht, sich beide Namen zu merken.
  - Gideon selbst herausfordern (nur nach Verteidigung): `gideon_challenge_said`, Inya tritt zurück, verlangt aber ein echtes Spiel, falls Rowan verliert (`inya_yielded`) → `table_challenge_gideon`.
  - Fragen, worum es wirklich geht: Gideon gibt zu, der Wildcard interessiert ihn („The Academy has not let one in for six years“); Rowan, Inya, Tomi, Anni hören, dass Gideon sich für Rowan besonders interessiert und über alle Fragen stellt; `gideon_curious_aloud`, Gideon +1.
  - Schweigen: `lounge_silent`; Nathan drängt ihn, Baylee bremst.
  - „Step aside. You're shaking. I'll handle him.“: Inya schneidet Rowan („you'll never speak for me again“), dreht ihm den Rücken zu; Inya −3, `stepped_past_inya`, `inya_shut_out`, Szene endet ohne Spiel.
  - Gehen: keine Flags; der Tisch läuft ohne ihn weiter.
- Kurzfassung „Tisch schon entschieden“ (`table_resolved`): leerer werdender Salon, nur `lounge_seen`.
- Kurzfassung nach Nervositäts-Geständnis (`inya_waits_nerves`): Gideon sitzt allein, Inya wartet weiter und nickt Rowan zu wie jemandem, der ihr Geheimnis bewahrt hat; kein Outing, keine Wahl.
- Rowan ist seit der Nacht an Bord („nine hours“) und hatte gehofft, unbemerkt zu bleiben.

## Ton
Schnelle Bühnenszene vor Publikum: Gideons gedrechselte Kälte gegen Inyas scharfe, zitternde Wut, das Raunen der Bänke als Chor; trockene Komik von Nathan und Tomi. Rowan steht plötzlich im Licht, das er meiden wollte.

## Offene Fäden
- Das Tischduell (Faden `ferry-table`): `table_rowan_vs_inya`, `table_challenge_gideon`, `table_vouch`, `table_settle`, sonst `inya_finds_rowan` (09:30) bzw. `table_default` (10:05).
- `inya_shut_out`: Inya ist verletzt; Versöhnung (`inya_forgave`) bleibt offen.
- Gideons Interesse am Wildcard (`gideon_x_watching_rowan`) zieht sich durchs ganze Jahr.
- Das Schiff weiß jetzt, wer der Wildcard ist; spätere Tag-1-Begegnungen setzen das voraus.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1470 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lounge_first` — 33-lounge-a.js:2204 · ~1470 Wörter

**Auslöser:**
- aufgerufen von `ferry_prologue` in `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- aufgerufen von `ferry_gideon` in `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- aufgerufen von `ferry_inya` in `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `inya_waits_nerves` ← `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“) [Option „"I can't. I haven't played anyone on a real table yet, and I'…]
- `met_gideon` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_talked › wenn nicht met_gideon]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved)]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved)]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn nicht isle_gideon_done]; +18
- `met_inya` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › Option „"Then I'll play her, the way you said."“ ›…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn table_resolved]; +12
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“)
- `stepped_past_inya` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]
- `table_resolved` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; +3
- `told_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › Option …]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht ship_knows_wildcard › Option „"Vance. Rowan Vance."“]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton › wenn nicht told_wildcard || ship_knows_wildca…]
- hat gehört `nathan:rowan_x_wildcard` ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_x_wildcard` („He got in as the Wildcard: the last seat of the year, admitted at the…“) ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- „What do you do?“ [wenn nicht inya_waits_nerves]
  - „"Hold on. I'm not anybody's hurdle. If she wants a game with you, she's earned one by standing there since breakfast."“ (nur wenn (!defended_inya_publicly&&!stepped_past_inya))
  - „"Was I wrong to say it? I'd rather ask you than guess."“ (nur wenn (defended_inya_publicly&&!inya_asked_back))
  - „"At least tell me your name. I'd like to know who I stood up for."“ (nur wenn (defended_inya_publicly&&!met_inya))
  - „"All right. If she's willing, I'll play her. That's easy enough."“ (nur wenn !stepped_past_inya)
  - „"Gideon. I'll play you myself. She's waited long enough."“ (nur wenn (defended_inya_publicly&&!stepped_past_inya))
  - „"What is this really about? You don't care what color her collar is, do you?"“ (nur wenn !gideon_curious_aloud)
  - „Say nothing and stay by the stairs, watching how it goes.“ (nur wenn !lounge_silent)
  - „"Step aside. You're shaking. I'll handle him."“ (nur wenn (!defended_inya_publicly&&!stepped_past_inya))
  - „Leave them to it, and go back up the stairs.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +lounge_seen — wenn table_resolved
- Rowan erfährt gideon_x_squares_deck („He squares his deck against the felt, once or twice, to close a subject.“), gideon_1 („He wears white gloves at all times except when shuffling.“) — wenn nicht inya_waits_nerves
- Rowan erfährt inya_x_grips_deckbox („When she is tense she clamps her deck box to her chest in both hands.“) — wenn nicht inya_waits_nerves
- Rowan und 8 Anwesende bezeugen gideon_x_table_rule („At a table he holds, he only plays people who have beaten somebody wo…“) — wenn nicht inya_waits_nerves
- Haltung inya→gideon -2 (Refused her a game for her gray collar in front of the salo…) — wenn nicht inya_waits_nerves
- Haltung tomi→gideon -1 (Turned a gray collar away from a public table) — wenn nicht inya_waits_nerves
- Haltung anni→gideon -1 (Declined a challenger on the color of her collar) — wenn nicht inya_waits_nerves
- 9 Anwesende bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“), rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht inya_waits_nerves
- Rowan und 4 Anwesende bezeugen nathan_1 („He says whatever he is thinking, at full volume, and is honestly surp…“) — wenn nicht inya_waits_nerves › wenn nicht !(follow_nathan) › wenn nicht !ship_knows_wildcard && !HEARD(s, "na…
- nathan, baylee bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“) — wenn nicht inya_waits_nerves › wenn nicht !(follow_nathan) › wenn !ship_knows_wildcard && !HEARD(s, "nathan",…
- Rowan und 4 Anwesende bezeugen nathan_1 („He says whatever he is thinking, at full volume, and is honestly surp…“) — wenn nicht inya_waits_nerves › wenn nicht !(follow_nathan) › wenn !ship_knows_wildcard && !HEARD(s, "nathan",…
- +nathan_lounge_learned — wenn nicht inya_waits_nerves › wenn nicht !(follow_nathan) › wenn !ship_knows_wildcard && !HEARD(s, "nathan",…
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) — wenn nicht inya_waits_nerves
- +lounge_seen — wenn nicht inya_waits_nerves
- +gideon_rule_stated — wenn nicht inya_waits_nerves
- +rowan_singled_out — wenn nicht inya_waits_nerves
- +told_wildcard — wenn nicht inya_waits_nerves
- +ship_knows_wildcard — wenn nicht inya_waits_nerves
- +lounge_seen — wenn inya_waits_nerves
- +gideon_rule_stated — wenn inya_waits_nerves

**Figuren (Anzahl Redezeilen):** gideon (18), inya (15), nathan (6), baylee (3), tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `lounge_seen` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“), `inya_rolls` (Tag 1, „Zimtschnecken mit Inya“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `nathan_lounge_learned` → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“)
- `gideon_rule_stated` → `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“)
- `rowan_singled_out` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_anni` (Tag 1, „Anni und das rote Register“), `inya_rolls` (Tag 1, „Zimtschnecken mit Inya“), `meet_noor` (Tag 1, „Noor und Artikel sieben“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), +2
- `told_wildcard` → `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `ship_knows_wildcard` → `bridge_list` (Tag 1, „Die Passagierliste am Ruderhaus“), `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“), +6
- `met_gideon` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `meet_eloise` (Tag 1, „Eloise malt den Salon“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), +3
- `met_inya` → `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), +10
- `inya_engaged` → Logik in 00-world.js
- `inya_accepted_rowan` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `gideon_challenge_said` → `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- `inya_yielded` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `gideon_curious_aloud` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- `stepped_past_inya` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- `inya_shut_out` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), Logik in 00-world.js, Logik in 55g-victims-weave2.js, Logik in 55i-inya-pippa.js, +1
<!-- GEN:END -->
