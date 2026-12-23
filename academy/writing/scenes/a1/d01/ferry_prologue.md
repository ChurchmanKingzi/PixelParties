---
id: ferry_prologue
title: Prolog auf dem Vordeck – Nathan und Baylee
day: 1
time: "08:00"
block: Fähre (Deck)
strand: spine
duty: mandatory
thread: wildcard
covers: [ferry_prologue]
status: ok
---

# Prolog auf dem Vordeck – Nathan und Baylee

## Kurzfassung
Rowan wacht um acht Uhr an der Bugreling der Fähre auf, sieht Caldera Key auftauchen und erinnert sich an Laundromat, Online-Ladder, Wildcard-Sieg, Preisdeck und Uniformregeln. Nathan und Baylee sprechen ihn an; je nach Vorstellung erfahren sie (nur bei vollem Namen), dass er „Vance, R. — Wildcard“ von der Passagierliste ist. Nathan will wissen, wie gut Rowan wirklich ist, und fordert ihn heraus: das erste Duell der Kampagne (Tutorial), gespielt auf einer Kiste Rettungswesten, während Rowan sich nervös in Gedanken die Regeln und sein Deck zurechtlegt. Sieg und Niederlage geben Reaktionen und Ruf. Danach geht Rowan mit ihnen in die Lounge zum Kartentisch, macht mit ihnen einen Schiffsrundgang oder bleibt allein an der Reling.

## Festgelegt
- Fähre „Second Chance“ (Kapitän Stroud über Lautsprecher): ab Festland 22:30 am Vorabend, beim Aufwachen neuneinhalb Stunden unterwegs; Anlegen 10:40, „Reef's in the way, so we go round the long side“. „Thirty-eight new heads aboard, I counted twice.“ Kaffee in der Lounge. Aufwachen um acht, nach dem Duell zeigt die Uhr über der Lounge-Tür Viertel nach acht.
- Rowan hat die Nacht auf einer Bank unter einem Rettungsboot verbracht und an der Reling gedöst; Kakao von seinem „last of your real money“ (im Socken stecken trotzdem noch ein paar Festland-Scheine, auf der Insel wertlos).
- Rowans Hintergrund (sicher): vor zwei Wochen noch im Laundromat von Aunt Dee, Online-Name „Best_Tarleinn“, Top Ten der Online-Ladder, Sieger des Wildcard Qualifier („the last open seat of the year“). Hat bis zu diesem Morgen nie gegen einen Menschen gespielt, der ihm gegenübersaß.
- **Tutorial-Duell gegen Nathan (Pflicht, auf jedem Pfad):** Nathan: „So how good ARE you?“ Rowan antwortet ehrlich, großspurig oder trocken. Gespielt wird an der Reling auf einer weißen Kiste mit der Aufschrift LIFE JACKETS, Baylee setzt sich in den Wind. **Ein Tisch ist das nicht:** Der erste echte Kartentisch bleibt der in der Lounge; Sätze wie „never sat at a real table“ stimmen danach weiter, „never played anyone in person“ nicht mehr (`ferry_nathan_played`).
- **Paulies Wire Hatchling:** Nathans kleiner Bruder hat ihm seine beste Karte als Glücksbringer in die Box gesteckt; Nathan hat versprochen, sie im ersten Spiel an Bord dabeizuhaben, und zeigt sie Rowan vorher. Sie steckt nur in diesem Duell im Deck (ersetzt eine Harpyformer Choir), danach liegt sie allein im Deckel seiner Deckbox.
- Duell `ferry_nathan` (fester Ablauf, `academy-tutorial.js`, Gedanken in `public/app-academy-tutorial.jsx`): keine Starthand-Rückfrage, Rowan beginnt, kein Skill. Bis zum Gathering Storm ist der Ablauf vorgegeben, danach wird frei zu Ende gespielt.
- **Sieg** (`ferry_nathan_won`, Ruf +6): Nathan ist begeistert, erzählt allen, dass er der Erste an Bord war, den Rowan je geschlagen hat; „Tell them I'm taking challenges“ (`ferry_nathan_boast`, Ruf +3). **Niederlage** (`ferry_nathan_lost`, Ruf +2): Nathan jubelt; „I want a rematch“ (`ferry_nathan_rematch`, Ruf +2). Beides hört das halbe Schiff: Tomi, Cas und Inya kommen darauf zurück, Nathan in `bed_duel` und `chal_nathan`. Zeilen nach einer Niederlage erwähnen den Spielverlauf nicht (man kann sofort aufgeben).
- Deck „Gather That Storm“: 74 Karten inkl. drei Heroes und sechs Start-Abilities, Preis des Qualifiers, per Kurier ins Laundromat, Karte für Karte wie registriert („down to the last Tea“); alles Commons im Preisdruck (kein Foil). Sonst besitzt Rowan keine Karten. Box in der Tasche seiner alten Regenjacke.
- Annahmebrief (kennt ihn auswendig, inkl. „Bungalow 7“), darin Startbeutel: 140 Smug Coins (jeder Student bekommt einen; Münzen mit grinsendem Gesicht), plus Uniformblatt: Jacke = Major (rot Competitive Play, gold Game Design, schwarz Auxiliary), Kragen = Rang/Wohnheim (weiß-gold Spectral, blau Rare, grau Commons); „Rank is where you start. It is not where you finish.“
- Rowan bekommt Jacke und Kragen erst auf der Insel; alle anderen bekamen sie vor einem Monat per Post. Er ist der einzige an Deck in Regenjacke (ohne Kragen).
- Rowan lernt sicher Nathan Whisper (War Counselors, Commons, „gray's the best color“, magenta Haarklammer, abgebrochener Schneidezahn) und Baylee (riesig, Strohhut, Commons, hält die Schultern eingezogen) kennen (`met_nathan`, `met_baylee`); Nathan und Baylee kennen sich seit dem Hafen.
- Nathan erzählt auf allen Pfaden: Lounge mit echtem Kartentisch, „Gideon something“ mit weißen Handschuhen hält ihn seit vor dem Morgengrauen, drei Siege in Folge; das grünhaarige Mädchen Inya wartet seit 20 Minuten, er spielt sie nicht; „a kid called Tomi“ nimmt Wetten an; hinten ein Mädchen mit drei echten Schatztruhen (Jessica); der Kapitän zeigt einem das Steuerrad.
- Auf allen drei Vorstellungs-Pfaden setzt die Szene `follow_nathan` und `follow_baylee`: Nathan und Baylee begleiten Rowan danach über das Schiff (Kommentarzeilen in vielen Fährszenen). Wählt Rowan zuletzt „an der Reling bleiben“, gehen die beiden („peel away“): Abgang beider und `follow_nathan`/`follow_baylee` werden wieder gelöscht – Rowan erkundet das Schiff allein.
- Vollständige Vorstellung („Rowan Vance … bungalow seven“, Option 1): Nathan und Baylee wissen, dass Rowan in Bungalow 7 wohnt (`rowan_x_bungalow7`), Nathan hat die Liste gelesen (`nathan_read_list`) und erkennt „Vance, R.“; Rowan bestätigt in jeder Unteroption, dass er der Wildcard ist (`told_wildcard`, `ship_knows_wildcard`). Bei „I'd like a cut“ erfährt Rowan, dass Tomi den Wettpool hält. Nathan kündigt an, es allen zu erzählen – er tut es.
- „Just Rowan“ (Option 2, `nathan_gave_tour`) oder „müde und neu“ (Option 3): Nathan kennt nur den Vornamen; das Wildcard-Geheimnis bleibt vorerst bei Rowan (spätere Aufdeckung in `lounge_first`, `meet_nathan` oder `ship_figures_it_out`).
- Abschluss: „Show me this card table“ führt direkt in `lounge_first`; sonst bleibt Rowan frei auf dem Vordeck (Lounge, Heck, Brücke jetzt bekannt).

## Ton
Ruhiger, sinnlicher Einstieg in zweiter Person mit leiser Selbstironie, dann bricht Nathan in Großbuchstaben herein; Baylee kontert trocken in Ein-Wort-Sätzen. Komik aus dem Kontrast laut/still, Rowan wirkt müde, wach und etwas fremd.

## Offene Fäden
- Die versprochene Revanche „on something that isn't a box“ (`ferry_nathan_rematch`): Bettduell in `ferry_docks`.
- Paulies Wire Hatchling im Deckel von Nathans Deckbox.
- Rowans Uniform (rote Jacke, grauer Kragen) wird erst auf der Insel ausgegeben.
- Der Wert der 140 Smug Coins („You do not know yet what that means“) und die wertlosen Festland-Scheine im Socken.
- Nathans Ankündigung, das Wildcard-Geheimnis allen zu erzählen (Option 1) bzw. die noch offene Aufdeckung (Optionen 2/3).
- Gideons Tisch, Inyas Warten und Tomis Wetten (Faden Lounge-Tisch); Jessicas drei Truhen; das Steuerrad des Kapitäns.
- Aunt Dee und das Laundromat als Rowans Herkunft.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~2457 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_prologue` — 10-10-ferry-deck.js:3 · ~2457 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_baylee` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn $placement_r3 === id]; `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“)
- `met_nathan` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn $placement_r3 === id]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; +1
- `told_wildcard` ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › Option …]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht ship_knows_wildcard › Option „"Vance. Rowan Vance."“]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton › wenn nicht told_wildcard || ship_knows_wildca…]

**Entscheidungen des Spielers:**
- „How do you introduce yourself?“
  - „"Rowan Vance. Yes, first-year, and I think I'm in the Commons as well, bungalow seven. I only got my housing two weeks …“
  - „"Rowan. Just Rowan for now. I'm in the Commons too, apparently. Have you had a look round the ship yet? Anything worth …“
  - „Shake his hand and say only that you are tired and new, and that you would rather listen for a while.“
- Auswahl [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons as well, bungalow s…]
  - „"Yes, that's me. I won the Wildcard Qualifier two weeks ago, the last open seat of the year. I still feel a bit strange…“
  - „"Yes. But I would honestly rather the whole boat didn't hear about it before I've even found the lounge."“
  - „"That's me. Does the betting pool pay out to the winner of the mystery? I'd like a cut."“
- Auswahl
  - „"Online? Good. In person? No idea. I've never done it."“ → nathan, baylee bezeugen rowan_x_plays_online („He knows most decks from playing against them online, never from acro…“)
  - „"Good enough."“
  - „"Ask me again after breakfast."“
- Auswahl [Sieg]
  - „"Tell them it was close."“ → Affection nathan +1 (Let him down easy)
  - „"Tell them I'm taking challenges."“ → +ferry_nathan_boast
  - „Square up your deck and say nothing.“
- Auswahl [Niederlage]
  - „"Good game. You earned that one."“ → Affection nathan +1 (Took it well)
  - „"I want a rematch. On something that isn't a box."“ → +ferry_nathan_rematch
  - „"Do you have to tell everybody?"“
- „What do you do?“
  - „"Show me this card table. I want to see how he plays."“
  - „"I'd like to have a look at the whole ship first. Come with me, if you want."“
  - „Stay at the rail and watch the island come closer.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt nathan_1 („He says whatever he is thinking, at full volume, and is honestly surprised when it lands …“)
- Rowan erfährt baylee_x_holds_small („He is the tallest first-year by a head and a half and holds his shoulders in so that peop…“)
- Rowan erfährt nathan_deck („Plays War Room (War Counselors).“), nathan_x_loves_gray („He has decided gray is the best color because it goes with everything.“)
- +met_nathan
- +deck_known_nathan
- Rowan erfährt baylee_x_dorm („He lives in Bungalow 7 in the Commons, with Nathan and Rowan.“)
- +met_baylee
- +flag_prologue_done
- nathan, baylee bezeugen rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
- +ferry_nathan_won — Sieg
- Affection nathan +2 (Gave him a real game) — Sieg
- +ferry_nathan_lost — Niederlage
- Affection nathan +1 (Gave him a real game) — Niederlage
- +ferry_nathan_played
- nathan, baylee bezeugen rowan_deck („Plays Gather That Storm!.“)
- Notiz nathan: „His little brother Paulie put his best card, a Wire Hatchling, in Nathan's deck box for l…“
- Rowan erfährt gideon_1 („He wears white gloves at all times except when shuffling.“)
- Rowan erfährt gideon_x_refuses_inya („On the ferry he held the lounge table from before dawn, won three in a row and would not …“), tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“)
- Rowan erfährt jessica_1 („She brought three caskets to the island and wears a different piece of jewelry every day.“)

**Figuren (Anzahl Redezeilen):** nathan (48), baylee (20)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `met_nathan` → `or_season_pull` (Tag 2, „Nathan holt Rowan zur Saisoneröffnung“), `or_season` (Tag 2, „Santángel eröffnet Season 1“), Freetime lucas, Freetime keoni, Logik in 58-arc1-inside.js, Logik in 94-town-b.js
- `met_baylee` → `pick_3` (Tag 3, „Nathan holt ab (Tag 3)“), `pick_4` (Tag 4, „Nathan holt ab (Tag 4)“), `pick_5` (Tag 5, „Abholen am Date-Tag (Tag 5)“), `end_3` (Tag 3, „Ende des Unterrichts, Tag 3 (Trial Domes)“), `end_4` (Tag 4, „Ende des Unterrichts, Tag 4 (Classroom 2B)“), `q_eberhart_dawn` (Tag 10–95, „The Regimen II – Halb fünf“)
- `flag_prologue_done` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), Logik in 00-world.js
- $aff_nathan → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `follow_nathan` → `deck_rail` (Tag 1, „An der Bugreling“), `deck_collars` (Tag 1, „Kragen zählen auf dem Vordeck“), `deck_lighthouse` (Tag 1, „Der Leuchtturm am Südkliff“), `deck_seasick` (Tag 1, „Seekrankheit spielen“), `lounge_plate` (Tag 1, „Die Messingplakette am Kartentisch“), `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“), +50
- `follow_baylee` → `deck_rail` (Tag 1, „An der Bugreling“), `deck_collars` (Tag 1, „Kragen zählen auf dem Vordeck“), `deck_lighthouse` (Tag 1, „Der Leuchtturm am Südkliff“), `deck_seasick` (Tag 1, „Seekrankheit spielen“), `lounge_plate` (Tag 1, „Die Messingplakette am Kartentisch“), `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“), +49
- `nathan_read_list` → `bridge_list` (Tag 1, „Die Passagierliste am Ruderhaus“), `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“)
- `told_wildcard` → `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `ship_knows_wildcard` → `bridge_list` (Tag 1, „Die Passagierliste am Ruderhaus“), `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), +7
- `ferry_nathan_won` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“)
- `ferry_nathan_boast` → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“)
- `ferry_nathan_lost` → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“)
- `ferry_nathan_rematch` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `ferry_nathan_played` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `placement_r3` (Tag 1, „Placement Runde 3“), `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), Logik in 14-14-day1-commons.js
<!-- GEN:END -->
