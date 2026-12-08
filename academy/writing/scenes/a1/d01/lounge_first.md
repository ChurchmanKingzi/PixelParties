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

**Code-Szenen** (1, zusammen ~1466 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lounge_first` — 33-lounge-a.js:2196 · ~1466 Wörter

**Auslöser:**
- aufgerufen von `ferry_prologue` in `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- aufgerufen von `ferry_gideon` in `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- aufgerufen von `ferry_inya` in `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `inya_waits_nerves` ← `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“)
- `met_gideon` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“); `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“); `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“); `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [Option „"Nobody asked you."“ › wenn !met_gideon]; +4
- `met_inya` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [Option „"Then I'll play her, the way you said."“ › wenn !table_resolv…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"I'm Rowan. I don't want to be anyone's hurdle. But I'd like …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"He says you have to beat me first. Fine. Sit down, I'll play…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"Let me talk to him. Maybe I can make him listen to a reasona…]; +15
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“)
- `stepped_past_inya` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"Step aside. I'll handle him."“]
- `table_resolved` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Niederlage]; `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“); +2
- `told_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"Nathan. What do you think the R stands for?"“]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"That's me, Nathan. Vance, R. Please don't announce it yet."“]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [Option „"That's fair. Rowan. Apparently I'm easy to work out."“]; +1
- hat gehört `nathan:rowan_x_wildcard` ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_x_wildcard` („He got in as the Wildcard: the last seat of the year, admitted at the…“) ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- „What do you do?“
  - „"Hold on. I'm not anybody's hurdle. If she wants a game with you, she's earned one by standing there for twenty minutes…“ (nur wenn (!defended_inya_publicly&&!stepped_past_inya))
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
- Rowan erfährt gideon_x_squares_deck („He squares his deck against the felt, once or twice, to close a subject.“), gideon_1 („He wears white gloves at all times except when shuffling.“)
- Rowan erfährt inya_x_grips_deckbox („When she is tense she clamps her deck box to her chest in both hands.“)
- Rowan und 8 Anwesende bezeugen gideon_x_table_rule („At a table he holds, he only plays people who have beaten somebody wo…“)
- Haltung inya→gideon -2 (Refused her a game for her gray collar in front of the salo…)
- Haltung tomi→gideon -1 (Turned a gray collar away from a public table)
- Haltung anni→gideon -1 (Declined a challenger on the color of her collar)
- 9 Anwesende bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“), rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“)
- Rowan und 4 Anwesende bezeugen nathan_1 („He says whatever he is thinking, at full volume, and is honestly surp…“)
- nathan, baylee bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“)
- +nathan_lounge_learned
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“)
- +lounge_seen
- +gideon_rule_stated
- +rowan_singled_out
- +told_wildcard
- +ship_knows_wildcard
- +met_gideon
- Rowan erfährt inya_x_be_asked („She hates being handled or spoken for; being asked first matters to her.“)
- $aff_gideon += 1
- +defended_inya_publicly
- $aff_inya += 2
- +inya_asked_back
- +met_inya
- Rowan erfährt gideon_4 („He asks a great many questions about other students and remembers every answer.“)
- +inya_engaged
- +inya_accepted_rowan
- +gideon_challenge_said
- +inya_yielded
- rowan, inya, tomi, anni bezeugen gideon_4 („He asks a great many questions about other students and remembers eve…“), gideon_x_watching_rowan („He has taken a particular interest in Rowan, the one name the office …“)
- +gideon_curious_aloud
- Rowan erfährt nathan_1 („He says whatever he is thinking, at full volume, and is honestly surprised when it lands …“)
- +lounge_silent
- $aff_inya += -3
- +stepped_past_inya
- +inya_shut_out

**Figuren (Anzahl Redezeilen):** gideon (18), inya (15), nathan (6), baylee (3), tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `lounge_seen` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“), `inya_rolls` (Tag 1, „Zimtschnecken mit Inya“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `nathan_lounge_learned` → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“)
- `rowan_singled_out` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_noor` (Tag 1, „Noor und Artikel sieben“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `inya_rolls` (Tag 1, „Zimtschnecken mit Inya“), `meet_anni` (Tag 1, „Anni und das rote Register“), +2
- `told_wildcard` → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `meet_sunny` (Tag 1, „Sunny auf der Reling“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“)
- `ship_knows_wildcard` → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_noor` (Tag 1, „Noor und Artikel sieben“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), +6
- `met_gideon` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_eloise` (Tag 1, „Eloise malt den Salon“), +3
- `met_inya` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), +8
- `inya_engaged` → Logik in 00-world.js
- `inya_accepted_rowan` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `gideon_challenge_said` → `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- `inya_yielded` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `gideon_curious_aloud` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- `stepped_past_inya` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- `inya_shut_out` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), Logik in 00-world.js
<!-- GEN:END -->
