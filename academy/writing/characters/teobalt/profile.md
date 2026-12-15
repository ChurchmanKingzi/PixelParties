---
id: teobalt
kind: profile
---

# Teobalt Fullington — Profil

> Grundlage: Bibel `cast.CAST.teobalt` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Teobalt ist der Mann mit dem Klemmbrett, der sich um Dinge kümmert, die nicht seine sind: die Ausladeordnung der Fähre, die Commons-Reihe (nicht sein Wohnheim, „I checked twice“), das Ausgangsbuch am Tor, den Holzstoß fürs Feuer. Listen sind für ihn keine Kontrolle, sondern Fürsorge und Beruhigung zugleich: „things go wrong in an *order*. If you know the order, you can stand in front of it.“ (`chat_teobalt`). Dahinter steht ein Ältester von sechs, der seit seinem zehnten Lebensjahr den Haushalt plant und nicht glaubt, selbst etwas brauchen zu dürfen. Sein schlimmster Zug ist das Verlieren: Er bestreitet jede Niederlage mit Verfahrensgründen, hört sich dabei zu, kann nicht aufhören und entschuldigt sich später lang und nummeriert. In Akt 1 verliebt er sich sichtbar für alle außer ihm selbst in Freddie Camara und lernt bei ihr, zu verlieren.

## Stimme
- **Höflich, korrekt, knapp im Satzbau, lang nur beim Entschuldigen.** Vollständige Sätze, kaum Kurzformen in der Anfangszeit (Fähre: „That is, I'm afraid, not an order.“), ab der Freetime lockerer mit „I'm“, „it's“ („Bossy is telling people what to do. I'm writing down what they've already done.“). Keine Slangwörter, keine Flüche.
- **Er denkt in Posten.** „Item:“ leitet Fakten ein („Item: none of it is dangerous. Item: all of it is somebody's. Item: the row works.“, `talk_teobalt_post_placement`); Zahlen sind genau und klein (212 Schritte, 190 Schritte, neun Minuten zu lang, „Twenty-four sixes. Not twenty-six sixes.“). Höchstens eine Zahl- oder Messpointe pro Box.
- **Tic, sparsam:** „Three things.“ / laut nummerieren (Bibel: einmal je Szene, die meisten Szenen ohne). Bereits verbraucht in `teobalt_list`, `chal_teobalt`, `talk_teobalt_classes`, `talk_teobalt_day2` (Option), `umb_teobalt_list`, Vorrat. Neue Szenen: lieber ohne, oder nur in der Entschuldigung.
- **Trockene Verfahrenswitze, über die er sich freut, wenn jemand sie versteht:** „Lines are cheap. Keeping them is the whole point of having them.“; „Fires don't look after themselves. It's the one thing they're famous for.“
- **Gefühle als Buchführung:** Er „lässt eine Zeile frei“ für Unbenanntes („I do not yet know what the feeling is called. I have left a line for it.“), verschiebt Dinge zwischen Farben, schreibt etwas „in the wrong color“. Narrativ zeigt sich Getroffensein daran, dass er **nichts** aufschreibt („He writes nothing down, which is how you know it landed.“).
- **Beim Verlieren:** sofort, kurz, gereizt, Verfahren statt Person („It doesn't count. The table wobbles. My side.“; Sonne „Eleven degrees“; Seil „Four centimeters“). Er hört sich selbst („I am not insufferable. I am appealing.“ und wird rot). Später die Entschuldigung in nummerierten Punkten, aufrichtig.
- **Anrede für Rowan:** „Rowan“ als Regel; „Mr. Vance“ nur als förmlicher Auftakt (erste Freetime-Zeilen, „Mr. Vance. I'm not here. Officially I'm taking the air.“). „Vance“ allein nur als Namensaufruf vom Zettel (Rota am Bonfire, Abhaken am Tor nach dem Night Market); sonst nicht übernehmen. Andere nennt er „Mr./Miss + Nachname“ (Miss Njord, Mr. Abernathy, Miss Al-Sayed, Mr. Halvorsen, Mr. Whisper, Miss Aldane), Jun-ho, Eloise und Cas beim Vornamen; Freddie bis `tf_choice` „Miss Camara“, danach „Freddie“, und es kostet ihn jedes Mal noch etwas.
- **Er sagt NIE:** „it's only a game“ (er hasst es), „whatever“, „bossy“ über sich, eine Bitte um Hilfe für sich selbst (vor Trusted), etwas Abfälliges über die Commons. Er droht nicht, meldet niemanden und macht sich nicht über Schwächere lustig.
- **Erzählstimme um ihn:** Stift hinterm Ohr, Klick, das Klemmbrett „level, like a tray“, „A very small, very pleased pause“. Letzteres ist schon oft verwendet (Fähre, Insel, Liste): nicht mehr wörtlich wiederholen.

## Dialogproben
- Begrüßung Stranger: "Rowan. I have ninety seconds before the council sits. I'd like to spend them on something that isn't a form."
- Begrüßung Friendly: "Ah. Teal." A tick, very small. "I mean hello. The two are getting difficult to tell apart."
- Begrüßung Friend: "Sit down a minute. Mama's rule, not mine; I've adopted it. Tell me one thing that went right today. I'm collecting them."
- Begrüßung Trusted: "I haven't written anything down for four minutes. I wanted you to know. It's deliberate."
- Ärger (direkt nach einer Niederlage): "It doesn't count. The lamp over table six flickers on the left, and I was seated on the left." A breath. "I can hear myself. I'd like to leave before the next sentence."
- Verlegenheit: "That was — I've thanked you three times now. Please disregard two of them. They were drafts."
- Freude: "Violet." He turns the page round so you can see it. "The Commons boiler. Violet. I may have it framed."
- Über das Deck: "Order of Tusca doesn't really win. It closes the other person's options, one clause at a time, in order. People call it boring. I call it a finished agenda."
- Entschuldigung (Stunden später): "Three parts. One: you won. Two: the clock was fine. Three is the part I can't number, which is that I'm sorry."
- Über Freddie (ab `tf_together`): "She says 'well swum' before I've got my cap off. I'm still at the stage of saying it after. It's a stage. Stages end."
- Wenn Rowan von der Mutter weiß (Trusted, `teobalt_x_mother_ms`): "You won't put it anywhere. I know. It's only that I've never said it out loud on this side of the water."
- Wenn Teobalt vom Licht im Waschsalon weiß (`rowan_x_laundromat_light`, `bf_round`): "Somebody keeps a light on for you. Good. I've wondered who does that, for people who do it for others."

## Geheimnisse
- **Familie (tief):** Kleine Bergstadt, Ältester von sechs; die Mutter hat Multiple Sklerose, er ist seit zehn der „Projektleiter“ der Familie. Mit fünfzehn hatte sie an einem Tag einen Schub, an dem er „everything under control“ hatte; seitdem traut er keinem Plan ganz und macht nur mehr davon. Auf der Insel weiß es niemand außer Rowan nach der Quest. Gebaut (Quest „The Thing That Can't Be Scheduled“, 15.12.2026): `teobalt_x_mother_ms`, `teobalt_x_relapse_fifteen` erfährt Rowan in `q_teobalt_teal` ab 76 Zuneigung, sonst in `q_teobalt_return` auf Nachfrage; vorher nur „She has a condition. It's managed.“
- **Die Farben sind Geschwister (privater Witz):** Die Rota-Farben sind nach den Temperamenten seiner Geschwister benannt; Orange ist sein Bruder Luc. **Teal ist kein Temperament** (Spielgestalter 10.12.2026): Es ist seine Schwester Teal, die zweite der sechs, ein Jahr jünger als er, mit sieben an einer Hirnhautentzündung gestorben („ill on a Tuesday and gone on the Thursday“; Festlegung beim Bau der Quest, OPEN O-282). Sie stand immer schon mit Schuhen an der Tür. Er benutzt die Farbe in Gedenken an sie, für Sorgen und für Leute, die tun, was sie gesagt haben; daher „Nobody ever notices the teal“ (`37-bridge.js`). Rowan erfährt es in `q_teobalt_teal` (`teobalt_x_q_teal_sister`, tief; `teobalt_x_orange_luc`). Die übrigen Geschwisterfarben bleiben offen.
- **„Things I could not fix“ (`teobalt_8`):** private Liste, länger als er zugibt; liegt als letzte Seite im Ordner IN CASE (`q_teobalt_folder`), er blättert schnell weiter. Nach der Quest steht dort auch Rowans Handschrift. Nicht mit der öffentlichen Liste unerklärter Dinge (`teobalt_x_unexplained_list`) verwechseln.
- **Er bittet nie um Hilfe für sich (`teobalt_7`):** Rowan kann es ab **Friend** bemerken („his lists have everybody's name on them but one“). In `q_teobalt_call` gibt er seine Liste zum ersten Mal ab (an Rowan ganz oder halb).
- **Freddie** ist kein Geheimnis, nur für ihn selbst eines; alle anderen (Baylee, Marit, Nathan, Jun-ho) sehen es.
- **Gesperrt in Akt 1:** Ereignisprotokoll, Oktavias Vertuschung, Marrow, das Leck an Bex (Bibel-Arc ab Akt 2). Höchstens: Er bewundert Octavias Effizienz (ab Tag 12) und mag keine Geheimnisse der Leitung vor den Studierenden (`teobalt_dislike_4`).

## Wünsche und Ängste
- **Will:** dass Dinge funktionieren und die Leute in seiner Obhut in Ordnung sind (`teobalt_want`); konkret in Akt 1: ein angemessener Boiler für die Commons, eine Liste der Reihe von jemandem, der sie mag, die Wahl zum Erstsemestersprecher (`teobalt_2`), Freddies Zeiten. Heimlich: einmal etwas verlieren, ohne sich danach schämen zu müssen.
- **Mag zusätzlich zur Bibel:** wenn jemand eine Zeile „ACTUALLY HERE“ verdient; wenn ihm jemand sagt, er solle sich setzen, und es meint; Revanchen mit schriftlichen Bedingungen.
- **Fürchtet:** das, um das man nicht herumplanen kann (`teobalt_fear`); Versprechen, die nicht gehalten werden; den Moment, in dem er sich beim Verlieren zuhört.
- **Kann nicht:** sich setzen, ohne Minuten zu zählen („Four minutes. I'll sit four minutes.“).

## Stärken und Schwächen
- **Stark:** verlässlich, gründlich, bemerkt, wer fehlt (144 Namen auf der Tafel, 41 aus und 41 zurück); diskret (meldet nichts von der Commons-Liste); ehrlich gegen sich selbst, wenn die Stunde um ist; Organisationstalent, das andere tatsächlich entlastet (Club Fair, Tor, Feuer).
- **Schwach:** schlechter Verlierer, schnell gekränkt („bossy“, „very you“); übernimmt ungefragt fremde Klemmbretter (Pilar bekommt Tabs); kann nicht delegieren, nicht ruhen; sieht seine eigenen Gefühle als Letzter. Im Spiel: Unordnung und schnelles, chaotisches Spiel bringen ihn in Zeitnot (Bibel `duel.tilt`).
- **Im Duell:** Tuscan-Kontrolle, gewinnt „on turn fifteen with everything accounted for“, blufft nie, spielt die Uhr (Taschenuhr offen auf dem Filz).

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** höflich, sachlich, ein Termin mit Uhrzeit, ein Tipp („usually“). Rowan ist für ihn ein Posten mit Gesicht. Angebote: Lage, Zeiten, Kalender. Optionen: nach dem Deck fragen, eine Revanche mit Bedingungen vorschlagen, in eine Rota eintragen lassen.
- **Friendly (26–50):** erkennt ihn, nennt ihn teal, berichtet Fortschritte der Listen (Boiler, Tuba, Raumdokument). Erzählt kleine Geschichten über Jun-ho, Pilar, Hedda. Neue Optionen: bei einem seiner Freiwilligentage helfen (Bibel `teobalt_e1`, „You are teal“; erzählt in `rep_leaflets`, Tag 9–10 am Uhrturm, Flag `teobalt_e1_done`; Reparatursamstag noch ohne Szene), nach dem Stand seiner Wahl fragen, ihm die Stoppuhr halten.
- **Friend (51–75):** sucht Rowan aktiv, neckt trocken zurück, gibt Alltägliches preis (Geschwister, Luc, die Bergstadt, das Kalenderführen). Er gesteht Niederlagen schon in der Woche, nicht erst am Tag danach. Neue Optionen: ihm ungefragt etwas abnehmen (Essen in den Ratssaal bringen, eine Rota-Lücke füllen; Bibel `teobalt_e2`), bemerken, dass sein Name auf keiner Liste steht (`teobalt_7`), nach zu Hause fragen.
- **Trusted (76–100):** lässt das Klemmbrett liegen. Erzählt von der Mutter und dem Tag mit fünfzehn, zeigt die Liste „things I could not fix“. Bittet Rowan zum ersten Mal um etwas Eigenes (klein: ihn zu stoppen, wenn er nach einer Niederlage anfängt). Optionen: das Versprechen, ihn beim nächsten Verlieren zu stoppen; Trost ohne Lösung („Don't fix it. Just sit.“).

## Wissenstore
- `teobalt_5` (Ältester von sechs, Rota mit zehn) → **weiß es:** er spricht von „the five“ und dem Bad wie von bekannter Sache, fragt nach Rowans Haushalt zurück (Tante Dee, wenn `rowan_x_aunt_dee`). **Weiß es nicht:** „a large household“, mehr nicht; erst die Frage „How did you get like this?“ öffnet es.
- `teobalt_9` / `teobalt_10` (schlechter Verlierer, entschuldigt sich lang) → **weiß es:** Er kann selbst darüber witzeln („You know the procedure. Give me an hour.“). **Weiß es nicht:** Rowan erlebt den Ausbruch frisch; Teobalt erklärt ihn nicht, er geht.
- `teobalt_x_fond_of_freddie` bzw. Flag `tf_together` → **weiß es / zusammen:** „Freddie“ mit Mühe, Zeiten, Bahnen, „well swum“. **Nicht:** Er erwähnt sie höchstens als „the swimmer from the Spectral end“ und wechselt das Thema.
- `teobalt_x_unexplained_list` / `teobalt_x_no_umbra_file` → **weiß es:** Er gibt Nachträge (Öl für die Schlösser, Initialen im Haushalt), stets nüchtern. **Nicht:** Umbra House kommt nicht vor; er redet über den Boiler.
- `teobalt_x_mother_ms` (neu, tief, Trusted) → **weiß es:** keine Schonung, keine Wiederholung; kleine Verweise („Sunday is the call home. It goes better if I've made a list first.“). **Nicht:** niemals andeuten.

## Kontinuität
**Erlebt, nie neu erzählen** (sicher bzw. auf dem jeweiligen Pfad):
- Fähre (`meet_teobalt`, Tag 1): Rowan war der 14. Gefragte; 38 Passagiere, „very nearly seven hours of human life. On a pier.“; Kapitän: „it comes off in the order it comes off“. Liste mit drei Punkten, Kopie für Rowan (Gegenstand „Teobalt's unloading list“). Farben: teal Sorgen, orange gewöhnlich, violett gelöst, grau unentschieden; Rowan war grau, dann orange; „Start with the pier“ (PIER-Seite). Deck: Order of Tusca, Hatusbal verbietet das Mischen; Rowan konnte die Liste auswendig (`rowan_x_reads_decks`). Ziel: „For things to work.“
- Tacker (`teobalt_stapler`): türkis, schabloniert, hinter einem Seesack „with a sock“, 10 Smug Coins aus dem Umschlag FINDER'S FEES; jetzt mit Delle („It's a record.“).
- Tuba: Schild TUBA, jetzt in der Pförtnerloge mit Etikett PENDING; Besitzer unbekannt (`teobalt_tuba_quest`, offen).
- Insel: Rare Hall bis Wegkreuz 212 Schritte, Quad-Diagonale 190; Sonnenstreit „Eleven degrees“ nach verlorenem Inselduell (`chal_teobalt`).
- Placements: 2–1; schlug Cas auf Zeit (lobte dessen Kommentar), Noor (auf eine Formalie, die sie selbst nannte) oder Fiona (auf Geduld); verlor Runde 3 gegen Jun-ho („The table wobbles. My side.“, „I am not insufferable. I am appealing.“). Am Morgen mit Münze geprüft: eben. 14 Notizen von Jun-ho, alle richtig; Entschuldigung 19 Minuten, von Jun-ho gestoppt.
- Raumdokument mit Jun-ho: Jun-ho hat es geschrieben (nur Überschriften), Teobalt gab es mit elf nummerierten Kommentaren zurück, Jun-ho übernahm neun; v3 vor dem Abendessen Tag 1, v4 am Abend, v7 an Tag 2 mit Abschnitt „Sounds“ (er klickt, Jun-ho summt). Bibel: „version nine“ etwa ab Woche 2.
- Commons-Liste AS FOUND · PERMITTED? · BY WHOM (Plakate B2, Maisies Kabel B4, Tomis Binder B5, Laken B3); meldet nichts. Rowan ist teal (`talk_teobalt_row` / `teobalt_x_teal`), auf der Hand am Tag 6 TEAL, im Rare-Hall-Buch „ACTUALLY HERE“.
- Club Fair: Pilars Klemmbrett „for one minute“, bis fünf, Heddas Megafon mit Quittung, Tabs. Judge Circle „for the minutes“.
- Bonfire (Tag 5): FIRE ROTA; vier Minuten gesessen; Feuer „within four minutes“ pünktlich; tanzte mit Freddie (`teobalt_x_danced_freddie`).
- Town (Tag 6): Ausgangsbuch mit dem Pförtner (schlechtes Knie), elf Hände beschrieben, Eloise beide; Hesper, der Schreibwarenladen, „told by three separate people“.
- Beach (Tag 7): Sonnencreme-Rota, Rowan erster Unterzeichner; Miss Aldane pfeift ihn an Land an.
- Geburtstag Tag 9 (Dienstag): Kuchen in Klemmbrettform im Ratssaal, elf Minuten geplant, vierzehn gebraucht.
- Woche 2: Zimmerinspektion Tag 14 („corners … under the beds“); „Down twice … I'm practicing saying it plainly.“
- Teobalt & Freddie (`tf_*`, Faden `teobalt-freddie`): goldene Spalte (Gold = Farbe ihrer Jacke), Plan mit leerem Anhang B, Morgenstrand 06:40, Bahnen aus Seil, „06:40. FREDDIE + TEOBALT. EVERY DAY. NO END DATE.“ oder ihr Zettel „IF YOU ARE GOING TO TIME ME YOU CAN JOLLY WELL GET IN“, Rennen und „well swum“-Regel (gestritten wird nach dem Frühstück).
- Umbra: Dach dreimal gepeilt, „Level, level, level.“; Häuser nach Seltenheit benannt; als Delegierter: keine Akte für Umbra House, LOCKS AND PAINT seit neun Jahren, RESTORATION WORKS „to be met by the Founder, personally“, Initialen des Kanzlerbüros.

- Quest „The Thing That Can't Be Scheduled“ (`q_teobalt_*`, Faden `quest-teobalt`, Modul `71-q-teobalt-rota.js`): Rowan brachte ihm Essen in den Ratssaal und fragte nach zu Hause (`teobalt_e2_done`); drei Termine in teal (Stühle, Boiler, Protokolle); er prüfte Rowans Boilerzeile („it's how I sleep“); Rowan fand den Doppeltermin Freddie (Bucht/Campus Store) und sagte es ihm, tauschte still oder ließ es laufen (`q_teobalt_err`); nummerierte Entschuldigung an der Tür; „Why teal?“ im Rare-Aufenthaltsraum; der Ordner IN CASE; der Anruf (Mutter, Schub), Rowan übernahm drei Tage die Liste ganz (`q_teobalt_trust` full, „I'm not going to call to check“) oder halb (Anrufe am Postschalter); das Rohr in Bungalow 2, die Ratssitzung als sein Vertreter; Rückkehr Freitagabend, „sit down and eat“, Rückseite in Rowans Schrift, Andenken „Teobalt's Duty Roster“ (VANCE: OFF DUTY, PERMANENTLY; „still on call“). Rowan steht auf dem Aushang in Mamas Küche und im Ratssaal (`STORY.rota`).

**Entscheidungs-Flags, auf die künftiger Text reagieren MUSS:**
- `tf_helped` / `tf_talk` / `tf_discouraged` (Anhang B, Rat), `tf_stayed` / `tf_left_towel` / `tf_freddie_knows_towel`, `tf_sums` (Krabbenkarte offen), `tf_appointment` / `tf_told_her` / `tf_open`, `tf_together`, `tf_slow_way`, `tf_race_done`: Ab Woche 2 jede Freetime-Zeile zu Freddie danach staffeln. Rowan, der Anhang B mitgeschrieben hat, ist für ihn Mitautor.
- Quest: `q_teobalt_err` (tell | swap | ran), `q_teobalt_trust` (full | half), `q_teobalt_funded` (Rat: valve_felt | valve | none), `q_teobalt_fix` (Rohr repariert von), `q_teobalt_ms` (Mutter schon erzählt), fertig: `STORY.quest.done(s, "teobalt")`. Nach der Quest nie wieder eine Prüfzeile unter Rowans Boilerwert; ein „off duty“-Witz ist erlaubt, Mitleid nicht.
- `talk_teobalt_bday` (Geburtstag gewünscht oder nicht), `teobalt_thursday` (Spiel versprochen; es findet nirgends statt, siehe unten), `teobalt_teal_noticed`, `talk_teobalt_row`.
- Affection-Fehlgriffe: „bossy“ (−2), „very you“, „It's easy to drop out“, „We'll see“ zum Donnerstag: Er vergisst so etwas nicht, trägt es aber nicht nach; eine spätere Zeile darf es trocken aufgreifen.

**Bisher von niemandem gelesen (Anknüpfungspunkte):**
- `teobalt_thursday`: Das Donnerstagsspiel (Tag 4) wird versprochen, aber nie gespielt. Nachholen als Revanche „properly, with conditions written down“ (`teobalt_like_8`).
- `chal_teobalt_no`: „Ask me next week; I shall have one [column].“ Ab Tag 8 einlösen.
- `t8_hesper_teobalt`: Hesper lässt ausrichten „Tell him the nibs.“ Teobalt sollte darauf reagieren.
- `teobalt_tuba_quest`: Wem gehört die Tuba? Auflösung offen (nicht erfinden, ohne den Wissenskatalog zu ergänzen).
- `rel_teobalt_freddie`, `deck_skipped_teobalt`, `talk_teobalt_row`, `umb_teobalt_list` (nur Logik).
- **Wahl (`rep_ballot` Do Tag 11, `rep_result` Fr Tag 12 ab acht):** Plakat „FULLINGTON · 1. THE COMMONS BOILER · 2. THE SECOND LAUNDRY MACHINE · 3. THE GYM CLOCK · 4. ASK ME.“ (`teobalt_2`); 24 zu 13; „I'd like it minuted that I said thank you. Twice.“ Vorrat: vorher „I suspect Pilar. I filled in a second form to say I was surprised.“, danach die Entschuldigung an Gideon, „eleven lines, one per vote“. Pilar sagt an Tag 3 nicht mehr „first-year rep“.

## Beziehungen
- **Jun-ho:** Zimmer R102, das Raumdokument ist ihre Sprache; Jun-ho darf ihm Fehler sagen, die er von anderen übelnimmt. Jun-ho hat die Gold-Spalte als „Column G?“ kommentiert (`tf_advice`, Weg `tf_silent`) und das Wort „insufferable“ dokumentiert.
- **Freddie:** Siehe Kontinuität. Sie ist die Erste, die sich freut, dass jemand ihre Zeiten aufschreibt, und die Lehrerin im Verlieren. Er wärmt ihr Handtuch im Mantel.
- **Cas:** Placement-Gegner, Teobalt lobte ihn danach; Cas hat Teobalts Geburtstag „dem Brunnen“ erzählt. Teobalt teilt ihm Marshmallows „in die Hand“ zu.
- **Pilar, Hedda, Maisie, Eloise, Marit, Noor:** Pilar gibt ihm Klemmbretter, er gibt sie mit Tabs zurück; Heddas Ränder liniert er; Maisies Kabel steht auf der Liste, aber „well insulated“; Eloise schreibt auf Hände wie er; Marits Fensterladen hat er ungefragt repariert; mit Noor teilt er Regeltreue (Judge Circle).
- **Hesper (Port Mulligan):** Schreibwarenladen, kennt ihn vom Postamt und von seinen Leihscheinen; er hat den Laden noch nicht betreten („I'm trying not to think about it.“).
- **Ab Tag 10–13 (Bibel):** Gideon (Rivale, Wahl), Octavia, Imara, Tavita (Mentoren im Rat), Odalys (Reparatursamstage). Vor diesen Tagen nicht als bestehend voraussetzen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **männlich (he/him)** · GD · rare R102 · Deck „Order of Tusca (Tuscans, control)“ · nicht romanceable

### Auftritte in erzählten Szenen (39)

- Tag 1 08:00 · `meet_teobalt` (character/optional, 114 Zeilen) — Vor der Steuerhaustür fragt ein Junge mit Klemmbrett Rowan, in welcher Reihenfolge das Gepäck von Bord geht; er stellt sich als Teobalt Fullington vor, hat ein…
- Tag 1 08:00 · `teobalt_stapler` (character/optional, 11 Zeilen) — Unterszene von `meet_teobalt`: Rowan gibt Teobalt den schweren türkisfarbenen Tacker zurück, den er in der Lounge hinter einem Seesack gefunden hat. Teobalt, d…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 15 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 15:24 · `pl_r3_watch` (spine/optional, 4 Zeilen) — Zuschau- und Danach-Szenen für alle Tische der Runde 3 (viele alternative Paarungen je nach Ast).
- Tag 2–3 19:00 · `tf_notice` (side/optional, 23 Zeilen) — Nach dem Abendessen kniet Teobalt an den Stelzen von Bungalow 4 und listet, was auf der Bungalow-Reihe nicht ganz regelkonform ist. Am rechten Rand seiner List…
- Tag 4–5 12:00 · `tf_advice` (side/optional, 26 Zeilen) — Mittags auf dem Quad bittet Teobalt Rowan um vier Minuten für ein „logistisches Problem“: Er hat gemerkt, dass er Freddie mag, und einen Plan für ein zufällige…
- Tag 4–7 14:00 · `umb_teobalt_roof` (main/optional, 3 Zeilen) — Teobalt peilt den Dachfirst von Umbra House mit dem Bleistift auf Armlänge, dreimal, und findet ihn waagerecht. Kennt Rowan seine Theorie noch nicht, erklärt e…
- Tag 5–7 06:30 · `tf_beach` (side/optional, 19 Zeilen) — Um zwanzig vor sieben sitzt Teobalt mit Ausrüstung an der Wasserkante, während Freddie zur Boje und zurück schwimmt. Je nach Rowans Rat bleibt er und stoppt ih…
- Tag 5 18:00 · `bf_wood` (spine/skippable, 3 Zeilen) — Um sechs ist das Ostende der Bucht eine Baustelle: Der Holzstoß wächst, Baylee schleppt Kisten, Teobalt verteilt Holz nach seiner FIRE ROTA, Hedda schrubbt ihr…
- Tag 6 21:40 · `nm_figures` (character/optional, 3 Zeilen) — Nach dem Markt stehen zwei Figuren am Haupttor: Teobalt mit dem Ausgangsbuch (21:40–22:00), der die Rückkehrer zählt, und – nur nach dem Fußweg – Tavita mit de…
- Tag 7–9 20:30 · `tf_choice` (side/optional, 18 Zeilen) — An der Bonfire Pit sitzt Teobalt am Rand des Lichts und sieht über das Feuer zu Freddie. Er hat erkannt, dass sein Gold die Farbe ihrer Jacke ist, und nennt zw…
- Tag 9–10 12:00 · `rep_leaflets` (side/optional, 12 Zeilen) — Mittags am Uhrturm verteilt Teobalt seine Wahl-Flugblätter (FULLINGTON · 1. THE COMMONS BOILER …) und bietet Rowan Flugblatt und Helferliste an. Hilft Rowan ei…
- Tag 10–26 06:30 · `tf_coda` (side/optional, 11 Zeilen) — Ein Morgen in der Bucht, nachdem Teobalt und Freddie zusammengefunden haben: Entweder schwimmt Teobalt schon in Freddies Seilbahnen und sie stoppen sich gegens…
- Tag 12–26 06:30 · `tf_race` (side/optional, 7 Zeilen) — Rowan ist Schiedsrichter bei einem Wettschwimmen über eine Bahn. Freddie gewinnt haushoch, Teobalt bestreitet das Ergebnis und stapft im nassen Mantel davon. E…
- Tag 12–23 12:00 · `umb_teobalt_list` (main/optional, 13 Zeilen) — Teobalt ist neuerdings Delegierter und hat eine Box mit Akten bekommen. Im Council Chamber oder am Brunnen erzählt er Rowan drei Dinge: der Boiler der Commons …
- Tag 15–25 18:00 · `q_teobalt_start` (side/skippable, 8 Zeilen) — Nach dem Abendessen bei Mama steht ein Teller unter einem Tuch für „the boy from up the hill with the clipboard“. Mama bittet niemanden („Food is not a favor. …
- Tag 16–33 07:50 · `q_teobalt_tasks` (side/skippable, 7 Zeilen) — Drei kleine Termine mit Uhrzeit, je eine kurze Szene: zwanzig Stühle um 07:50 in Monia Hall (pünktlich bis 07:55; später hat ein Erstsemester schon angefangen)…
- Tag 19–40 nach dem dritten Termin · `q_teobalt_error` (side/skippable, 20 Zeilen) — Am Morgen nach dem dritten Termin hängt die neue Woche. Teobalt bittet einmal, sie anzusehen („Especially if anything's wrong.“). Im Aushang steht Freddie (CAM…
- Tag 22–43 ab 18:00 · `q_teobalt_teal` (side/skippable, 9 Zeilen) — Abends im Rare-Aufenthaltsraum fragt Rowan, warum ausgerechnet teal. Die Farben sind seine Geschwister (privater Witz, ein Temperament je Kind, seit er zehn wa…
- Tag 23–42 beim Ansprechen · `q_teobalt_folder` (side/skippable, 6 Zeilen) — Teobalt zeigt Rowan einen grauen Ringordner, IN CASE auf dem Rücken: Schlüssel, Zuständigkeiten, Telefonnummern, die Reihenfolge der Dinge, das Budget. „In cas…
- Tag 30–44 19:00 · `q_teobalt_call` (side/skippable, 15 Zeilen) — Dienstagabend holt Freddie Rowan (ohne Freddie: Jun-ho): Teobalt hatte einen Anruf und sitzt im Ratssaal. Die Mutter hatte einen Schub, der Vater schafft die v…
- Tag 31–46 15:30; 17:00 · `q_teobalt_council` (side/skippable, 12 Zeilen) — Donnerstagsrat: Octavia leitet, Imara mit dem Kassenbuch, Tavita liest die Zettelliste, Pilar führt das Protokoll (alle vier sichtbar), Noor (nicht im Rat) auf…
- Tag 33–49 20:15 · `q_teobalt_return` (side/skippable, 16 Zeilen) — Freitagabend kommt Teobalt mit dem Abendboot, die Tasche noch auf der Schulter, grau im Gesicht, und will sofort den Ordner. Rowan sagt ihm, er soll sich setze…
- Kurzauftritte (1–2 Zeilen): `pl_r1_watch`, `or_umbra`, `or_lunch_tables`, `or_tour_rare_tower_talks`, `rl_teammates`, `umb_fence_teobalt`, `lunch_5_tables`, `bf_figures`, `bf_light`, `bf_crowd`, `bf_dance`, `bf_duels`, `nm_cart_out`, `nm_last_cart`, `rep_result`, `sunfred_count`

### Kennenlernen (`met_teobalt`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_teobalt` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“), `tf_coda` (Tag 10–26, „Bahnen in der Bucht“), `bf_figures` (Tag 5, „Kurze Worte am Feuer“), `umb_fence_teobalt` (Tag 4–7, „Teobalt am Tor von Umbra House“), Freetime teobalt

### Was Rowan über Teobalt Fullington erfahren kann (91 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `teobalt_habit` [habit] numbering his points aloud ('Three things.') — *möglich*: `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [über ferry_teobalt › wenn nicht met_teobalt › Option „"May I see the list? I'd …]; `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“); `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [über isle_teobalt › wenn nicht isle_teobalt_done › wenn CHAL_PRE(s) && !!s.flag…]; Freetime teobalt [wenn at("teobalt", s) === "lib"]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; +2
- `teobalt_x_anime` [hobby] He knows the episode order of whatever anime his five younger siblings were watching, and nothing he ever picked himself. — *möglich*: Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- `teobalt_x_bungalow_list` [plan] He means to list the Commons bungalows: everything that goes on down there, and how much of it the rules know about. — *möglich*: `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done › Option „"I've hardly unpacked. Ask me in a week.…]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done › Option „"A workbench on an extension cord, for a…]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done › Option „"Why would Rare Hall want to know what g…]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“); Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `teobalt_x_bungalow_roofs` [plan] He wants to list the Commons bungalows' roofs, because a thing nobody has listed is a thing nobody will mend. — **offen**
- `teobalt_x_clipboard` [habit] He carries a clipboard. — *möglich*: `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“); `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together › wenn TF(s) === 0 && !met_teobalt]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [über isle_teobalt › wenn nicht isle_teobalt_done › wenn CHAL_PRE(s) && !!s.flag…]
- `teobalt_x_coincidence_plan` [plan] He drew up a written plan for an 'accidental' meeting with Freddie; its Appendix B, what to do if she speaks first, was blank. — *möglich*: `tf_advice` (Tag 4–5, „Plan für einen Zufall“)
- `teobalt_x_color_code` [habit] He color-codes his lists: teal for worries, orange for ordinary, violet for solved, gray for undecided. — *möglich*: `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [über ferry_teobalt › wenn nicht met_teobalt › Option „"May I see the list? I'd …]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“); Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `teobalt_x_dorm` [history] He lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn !met_teobalt]; `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together › wenn !met_teobalt]
- `teobalt_x_fond_of_freddie` [relation] He has fallen for Freddie, visibly to everyone before himself. — *möglich*: `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“); `tf_advice` (Tag 4–5, „Plan für einen Zufall“); `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“); `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together]
- `teobalt_x_game_thursday` [plan] He has promised Rowan a game on Thursday. — *möglich*: `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]
- `teobalt_x_gold_column` [relation] He keeps a column in gold ink about Freddie's swims, her times and her facts; he says it is for safety. — *möglich*: `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“); `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together]; `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn tf_together]
- `teobalt_x_inspection_panel` [plan] He sits on the room-inspection panel for the Commons on the fourteenth: corners, and under the beds. — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `teobalt_x_judge_circle_minutes` [plan] He is thinking of joining the Judge Circle, 'for the minutes'. — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime noor [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `teobalt_x_looks_after_commons` [plan] He means to look after the Commons row although it is not his dorm; he checked twice that this was no reason not to. — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `teobalt_x_measures` [habit] He counts, paces and times things: the Quad is a hundred and ninety paces corner to corner, and Orientation ran nine minutes over. — **sicher**: `or_hall` (Tag 2, „Orientation in der Monia Hall“); *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `teobalt_x_mother_ms` [history, tief] His mother has multiple sclerosis; he has managed the family calendar around it since he was a boy. — *möglich*: `q_teobalt_teal` (Tag 22–43, „The Thing That Can't Be Scheduled IV – Wer teal ist“) [wenn nicht AFFN(s, ID) < 76]; `q_teobalt_return` (Tag 33–49, „The Thing That Can't Be Scheduled X – Setz dich. Iss.“) [wenn nicht !!(s.flags || {})[k]]
- `teobalt_x_orange_luc` [habit] The colors of his rota are his brothers and sisters; orange is his brother Luc, who has a history. — *möglich*: `q_teobalt_teal` (Tag 22–43, „The Thing That Can't Be Scheduled IV – Wer teal ist“)
- `teobalt_x_paces` [habit] He paces out distances and writes them down: Rare Hall to the middle of the Quad is 212 paces. — *möglich*: `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]
- `teobalt_x_pen_click` [tic] He clicks his pen and stows it behind his ear; Jun-ho has listed the clicking under "Sounds". — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})["met_" + id]]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime teobalt [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]; Freetime teobalt [wenn !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn !(s.flags …]
- `teobalt_x_pocket_watch` [habit] He plays with a pocket watch open on the felt and plays the clock. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"What's the book saying?"“]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime cas [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `teobalt_x_pool_lanes` [skill] He swims adequately in a pool with lanes, but not in the sea: it has no lanes. — *möglich*: `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“); `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together]
- `teobalt_x_q_checks` [habit] He checks other people's work: twenty minutes after Rowan read the Commons boiler, he read it again and wrote the same value under Rowan's line. — *möglich*: `q_teobalt_tasks` (Tag 16–33, „The Thing That Can't Be Scheduled II – Teal bekommt Termine“)
- `teobalt_x_q_crayon_calendar` [history] At ten he ran his family's calendar in crayon, a color for each of the six children, with a bathroom rota in ten-minute blocks; his brother Luc runs it now. — *möglich*: `q_teobalt_start` (Tag 15–25, „The Thing That Can't Be Scheduled I – Ein Teller für den Ratssaal“)
- `teobalt_x_q_in_case` [habit] He keeps a gray binder labeled IN CASE with keys, responsibilities, telephone numbers and the order of things, in case he is hit by a bus; at the back is a sheet titled 'things I could not fix'. — *möglich*: `q_teobalt_folder` (Tag 23–42, „The Thing That Can't Be Scheduled V – Der Ordner“) [Option „"What's the last page?"“]
- `teobalt_x_q_rota_teal` [habit] He gives people who turn up times on his duty rota, in teal; his rota hangs on Mama's kitchen wall and on the board in the council chamber. — *möglich*: `q_teobalt_start` (Tag 15–25, „The Thing That Can't Be Scheduled I – Ein Teller für den Ratssaal“)
- `teobalt_x_q_teal_sister` [history, tief] Teal was his sister, the second of the six children and a year younger than him. She died of meningitis at seven. He uses her color for worries and for people who turn up. — *möglich*: `q_teobalt_teal` (Tag 22–43, „The Thing That Can't Be Scheduled IV – Wer teal ist“)
- `teobalt_x_roommate_junho` [relation] He shares a room in Rare Hall with Park Jun-ho, and sent Jun-ho's room document back with eleven numbered comments; Jun-ho took nine of them. — *möglich*: `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]; `tf_advice` (Tag 4–5, „Plan für einen Zufall“) [wenn tf_silent && !rel_junho_teobalt]
- `teobalt_x_rotas` [habit] He draws up rotas for everything: lunch for people who forget it, the bonfire firewood, the sun cream on the beach. — *möglich*: `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“); `bf_wood` (Tag 5, „Holz für das Feuer“); Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime teobalt [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]; +1
- `teobalt_x_says_miss_camara` [tic] He finds it hard to call Freddie by her first name out loud, and says 'Miss Camara'. — *möglich*: `tf_advice` (Tag 4–5, „Plan für einen Zufall“) [Option „"Who?"“]
- `teobalt_x_sign_out_book` [habit] On town Saturdays he keeps the sign-out book at the gate with the porter and writes the last-cart and gate times on first-years' hands. — *möglich*: `nm_cart_out` (Tag 6, „Der Karren nach Port Mulligan“) [wenn s.minutes < HM(12, 1)]; `nm_last_cart` (Tag 6, „Der letzte Karren um halb zehn“) [Option „Get on the last cart.“]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime eloise [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `teobalt_x_spares` [habit] He brings a spare of everything that can fail, down to a second stopwatch. — *möglich*: `tf_advice` (Tag 4–5, „Plan für einen Zufall“) [Option „"Give me a pen. Let's write Appendix B."“]; `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [wenn tf_helped]
- `teobalt_x_teal` [habit] He color-codes the people on his lists, and Rowan is teal. — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `teobalt_x_unexplained_list` [habit] He keeps a list of everything nobody at the Academy has explained yet; at the top, that no noticeboard says what changed. — *möglich*: `umb_teobalt_roof` (Tag 4–7, „Level, level, level“); `umb_teobalt_list` (Tag 12–23, „Keine Akte für Umbra House“); Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `teobalt_x_warm_towel` [relation] He keeps a towel warm inside his buttoned coat for Freddie. — *möglich*: `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [wenn !tf_helped && !tf_talk › Option „Let him go.“]; `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [Option „"Did you bring her a towel as well, Teobalt?"“]
- `teobalt_x_wood_count` [plan] His list for the Friday bonfire: three cords of driftwood, one plank and forty-one logs, because Mama's rule is that everybody carries one, and a spare budgeted for Eberhart. — *möglich*: `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“)
- `teobalt_1` [trait] He has a color-coded rota for the Rare common room and it works. — *möglich*: Freetime teobalt
- `teobalt_2` [trait] He ran for first-year representative in week two and campaigned with a repair list. — **sicher**: `rep_ballot` (Tag 11, „Wahl des First-Year-Rep“); *möglich*: `rep_leaflets` (Tag 9–10, „Flugblätter am Uhrturm“) [wenn nicht !V(s, "rep_lf") › wenn nicht V(s, "rep_lf") === "pencil"]
- `teobalt_3` [trait] He organizes volunteer repair days for the Commons bungalows, which are not even his dorm. — **offen**
- `teobalt_4` [trait] He designs board states on graph paper and plays a deck that wins by patiently running things properly. — **offen**
- `teobalt_5` [trait] He is the eldest of six and ran the household calendar from the age of ten. — *möglich*: `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]; `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [Option „"Teobalt, tell her about the bathroom rota."“ › wenn chat_teobalt_2 && …]; `q_teobalt_start` (Tag 15–25, „The Thing That Can't Be Scheduled I – Ein Teller für den Ratssaal“)
- `teobalt_6` [trait] He cannot leave a crooked picture alone and has been thrown out of the faculty wing for it. — **offen**
- `teobalt_7` [trait] He has never asked anyone for help with anything of his own. — *möglich*: `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“)
- `teobalt_8` [trait] He keeps a private list titled 'things I could not fix' and it is longer than he lets on. — *möglich*: `q_teobalt_folder` (Tag 23–42, „The Thing That Can't Be Scheduled V – Der Ordner“) [Option „"What's the last page?"“]
- `teobalt_9` [trait] He is a truly bad loser: whenever he loses anything, he finds procedural reasons why it was unfair or does not count, and sulks. — *möglich*: `tf_race` (Tag 12–26, „Teobalt verliert ein Rennen“); Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `teobalt_10` [trait] He knows it is his worst trait and cannot stop it in the moment; afterwards he always comes back, sheepish, and apologizes at great length. — *möglich*: `tf_race` (Tag 12–26, „Teobalt verliert ein Rennen“)
- `teobalt_11` [trait] Freddie, who grew up losing at everything to five brothers, is teaching him to lose: loudly, at once, and then breakfast. — *möglich*: `tf_race` (Tag 12–26, „Teobalt verliert ein Rennen“)
- `teobalt_x_avoids_crowded_water` [trait] He puts off going into the sea until the beach is less crowded, glancing toward the tide pools. — *möglich*: Freetime teobalt [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]
- `teobalt_x_lost_stapler` [trait] He is still looking for his stapler; his town list says 'A STAPLER (MINE, IF FOUND)'. — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `teobalt_x_mended_shutter` [trait] He mended Marit's shutter without being asked. — *möglich*: `tf_advice` (Tag 4–5, „Plan für einen Zufall“)
- `teobalt_x_no_color_hope` [trait] He has no ink color for hope; he has never needed one. — *möglich*: `tf_advice` (Tag 4–5, „Plan für einen Zufall“) [Option „"Give me a pen. Let's write Appendix B."“]
- `teobalt_x_birthday` [event] His birthday is on day 9, a Tuesday; the council made him a cake shaped like a clipboard. — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime cati [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen] › wenn s.day <= 9…]; Freetime imara [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen] › wenn s.day <= 9…]; Freetime pilar [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen] › wenn s.day <= 9…]
- `teobalt_x_bungalow_irregulars` [event] His list of the Commons row is mostly things the rules do not know about: Hedda's posters with no council stamp, Maisie's workbench on an unapproved extension cord, a card binder doing business on a step, a bedsheet hung from the rafters of bungalow three. He reports none of it; he writes it down so that the first list of the Commons is made by somebody who likes the place. — *möglich*: `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“); Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `teobalt_x_danced_freddie` [event] At the Bonfire Mixer Freddie asked him to dance. He wrote it on the rota first, danced like a man folding a map, and by the third chorus had stopped counting out loud. — *möglich*: `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `teobalt_x_measured_umbra` [event] He measured Umbra House's roofline with a pencil at arm's length, three ways: level. — *möglich*: `umb_teobalt_roof` (Tag 4–7, „Level, level, level“)
- `teobalt_x_no_umbra_file` [event] As a council delegate he found that the council keeps a file on every building except Umbra House, while the grounds budget pays every year for 'ridge property: locks and paint', and this year's restoration works are to be met by the Founder personally. — *möglich*: `umb_teobalt_list` (Tag 12–23, „Keine Akte für Umbra House“)
- `teobalt_x_placement` [event] He went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime junho [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `teobalt_x_placement_r1` [event] He beat Cas in his first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `teobalt_x_q_called_home` [event, tief] His mother had a relapse and his father could not manage the four younger children alone; he went home on the Wednesday ferry for three days and left his list with Rowan. — *möglich*: `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“); `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“) [wenn nicht s.minutes >= MIN(12) › wenn nicht s.minutes >= MIN(11)]; `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“) [wenn nicht s.minutes >= MIN(12) › wenn s.minutes >= MIN(11)]; `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“) [wenn s.minutes >= MIN(12)]
- `teobalt_x_q_didnt_ring` [event] Coming back on the Friday boat, he stood next to the ship's telephone and did not use it. — *möglich*: `q_teobalt_return` (Tag 33–49, „The Thing That Can't Be Scheduled X – Setz dich. Iss.“)
- `teobalt_x_q_error_found` [event] Rowan found a real error in his rota (Freddie booked at the bay and the Campus Store at the same time). Nobody, he says, finds errors in his rota; they just don't turn up. — *möglich*: `q_teobalt_error` (Tag 19–40, „The Thing That Can't Be Scheduled III – Der Fehler im Plan“)
- `teobalt_x_q_off_duty` [event] When he came back he read Rowan's back page in his folder and gave Rowan a strip of his rota: off duty, permanently. Still on call. — *möglich*: `q_teobalt_return` (Tag 33–49, „The Thing That Can't Be Scheduled X – Setz dich. Iss.“)
- `teobalt_x_ran_club_fair` [event] Pilar handed him the council events clipboard for 'one minute' at the Club Fair; he ran the fair until five and confiscated a megaphone, with a receipt. — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime pilar [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen] › wenn f.every(g …]
- `teobalt_x_signed_hedda` [event] He signed Hedda's petition only after telling her that her margins were uneven and ruling her new ones. — *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat…]
- `teobalt_x_stapler` [event] He lost a stapler stenciled with his name on the ferry and drew up a list of suspects. — *möglich*: `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [über ferry_teobalt › wenn nicht met_teobalt › Option „"May I see the list? I'd …]; `teobalt_stapler` (Tag 1, „Teobalts Tacker kommt zurück“)
- `teobalt_x_tuba` [event] An unclaimed tuba in the ferry's luggage cage worried him; he meant to carry it up himself. — *möglich*: `teobalt_stapler` (Tag 1, „Teobalts Tacker kommt zurück“) [wenn !chat_teobalt_1 && teobalt_list_told]; `teobalt_stapler` (Tag 1, „Teobalts Tacker kommt zurück“) [wenn !chat_teobalt_1 && !teobalt_list_told]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]
- `teobalt_x_unloading_order` [event] He asked the captain three times about the unloading order, the third time with a diagram. — *möglich*: `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“) [wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && has_snapper && abel_…]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht met_teobalt]
- `teobalt_x_wood_list` [event] He taped a four-color list to Mama's door at six the morning before the Mixer: WOOD AT SIX, with a column for volunteers and one for people who think they are. — **sicher**: `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“)
- `teobalt_x_bonfire_on_time` [opinion] He was moved that the Commons bonfire ran to schedule within four minutes without a rota. — *möglich*: `bf_light` (Tag 5, „Mama Odalys zündet das Feuer an“) [wenn s.minutes <= HM(18, 50)]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime junho [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `teobalt_x_rarity_houses` [opinion] He noticed that the houses are named up the rarity table, Commons, Rare, Spectral, Umbra, that the top one was closed, and that nobody has said for whom it is being reopened. — *möglich*: `or_umbra` (Tag 2, „Der Blick auf Umbra House am Ende der Quad-Runde“) [wenn !!V(s, "ort_rh_wait")]; `umb_teobalt_roof` (Tag 4–7, „Level, level, level“) [wenn !f(s)]
- `teobalt_x_why_lists` [opinion] He makes lists because things go wrong in an order, and if you know the order you can stand in front of it. — *möglich*: `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]
- `teobalt_want` [want, tief] For things to work, and for the people in his care to be all right. — *möglich*: `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]; `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn tf_together › Option „"You look happy, Teobalt."“]
- `teobalt_fear` [fear, tief] The thing that cannot be scheduled around. — *möglich*: `tf_advice` (Tag 4–5, „Plan für einen Zufall“) [Option „"I'd leave it, Teobalt. It might not go the way the plan says."“]
- `teobalt_x_q_how_i_sleep` [fear, tief] He checks everyone and himself, and says it isn't personal: it's how he sleeps. — *möglich*: `q_teobalt_tasks` (Tag 16–33, „The Thing That Can't Be Scheduled II – Teal bekommt Termine“)
- `teobalt_x_relapse_fifteen` [fear, tief] When he was fifteen his mother had a relapse on a morning when he had everything under control; he has not trusted a plan since, he only makes more of them. — *möglich*: `q_teobalt_teal` (Tag 22–43, „The Thing That Can't Be Scheduled IV – Wer teal ist“) [wenn nicht AFFN(s, ID) < 76]; `q_teobalt_return` (Tag 33–49, „The Thing That Can't Be Scheduled X – Setz dich. Iss.“) [wenn nicht !!(s.flags || {})[k]]
- `teobalt_like_1` [like] Punctuality and people who do what they signed up for — **offen**
- `teobalt_like_2` [like] Being asked to organize something difficult — **offen**
- `teobalt_like_3` [like] Volunteers — **offen**
- `teobalt_like_4` [like] Accurate information, even unwelcome — **offen**
- `teobalt_like_5` [like] Stationery — *möglich*: `lounge_benches` (Tag 1, „Unter den Lounge-Bänken – Teobalts Hefter“); Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `teobalt_like_6` [like] Anyone who helps the Commons — **offen**
- `teobalt_like_7` [like] Being told to sit down and eat by someone who means it — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `teobalt_like_8` [like] A rematch arranged properly, with the conditions written down — **offen**
- `teobalt_dislike_1` [dislike] Chaos for its own sake — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `teobalt_dislike_2` [dislike] Promises not kept — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `teobalt_dislike_3` [dislike] Being called bossy — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `teobalt_dislike_4` [dislike] Secrets kept from the student body by people in charge — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `teobalt_dislike_5` [dislike] Gideon's smirk — **offen**
- `teobalt_dislike_6` [dislike] Waste of volunteers' time — *möglich*: Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `teobalt_dislike_7` [dislike] Losing, and anybody who says 'it's only a game' straight afterwards — **offen**
- `teobalt_secret` [secret, tief] Teobalt is from a small hill town in the mountains, eldest of six in a loud, loving, permanently overstretched family; his mother has multiple sclerosis and he has been the family's project manager since he was ten. Organizing is how he loves people and how he keeps panic at arm's length: if there is a list, there is a future. Wound: when he was fifteen his mother had a relapse on a day he had 'everything under control', and he has never trusted a plan fully since — he just makes more of them. Contradiction: a natural leader who does not believe he is allowed to need anything. Over the first weeks he falls, visibly to everyone but himself, for Freddie Camara (Winifred), who swims everywhere and shouts her facts in capitals: she is the first person who has ever been delighted to have her times written down. Private joke: his rota colors are named after his siblings' temperaments; orange is his brother Luc. Teal is not a temperament: it is his sister Teal, the second of the six, who died young (how and when OPEN). He uses the color in her memory, for worries and for the people who do what they said they would, and almost nobody notices it; he tells it to very few people (his quest).
He wins the first-year rep election over Gideon Pryce by eleven votes, joins Octavia Sterling's council and admires her efficiency until he notices who she dines with. When the school calls the first collapse a seizure he believes it — institutions are supposed to tell the truth. By the third, he has a private incident log (dates, places, who found them, what the official notice said) that is the best timeline anyone has; it is evidence. Curfew logistics, buddy systems, a sign-out sheet for the Commons: all his. His crisis comes when he realizes Octavia is suppressing what the council knows on Marrow's advice: he has to choose between the minutes and the truth, and the first time in his life he breaks procedure — leaks the log to Bex — is his arc. He is not a fighter; he is the reason forty other people are where they need to be on the night it matters.
WORST TRAIT (author, 8.12.2026): Teobalt is a really bad loser, and he knows it. A loss feels like the plan failing, which is the day his mother relapsed under 'everything under control', so he argues with the evidence: the excuses are always procedural (the light, the clock, the order of play, the table, a rule nobody else noticed), never personal, and he gets offended quickly. He hears himself doing it and cannot stop. An hour or a day later he comes back, sheepish, and apologizes at great length, in numbered parts; the apology is entirely sincere, and so was the sulk. FREDDIE helps him over the campaign: she grew up losing to five brothers at everything and loses loudly, cheerfully, and at once ('FACT: I LOST! It was BRILLIANT!'). Stages: (1) Day ~12 on, the cove: she beats him in a race between the lanes, he disputes the rope, she disputes his dispute at volume four, and he apologizes on the steps of bungalow 4 an hour later; she makes it a rule — whoever loses says 'well swum' first and argues after breakfast. (2) He loses something small in public and gets as far as 'well swum' before the excuses, and the excuses come out shorter. (3) He loses something that matters (a council vote, a Freshman Cup game, a ladder place he needed) and catches himself mid-excuse, in front of people. (4) Late, he loses something real and shakes the winner's hand first, and then goes to find Freddie. Never fully cured: he only gets faster at the apology. — **offen**
- `teobalt_deck` [deck] Plays Order of Tusca (Tuscans, control). — **offen**

### Was Teobalt Fullington über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done › wenn !met_teobalt]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})["met_" + id]]; +2
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht met_teobalt]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn nicht !met_teobalt › wenn !isle_teobalt_done]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn !met_teobalt]; +2
- `junho_x_room_doc` Before meeting his roommate he drafted a shared document for their room, headings only. — `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [wenn nicht isle_junho_done]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_te…]
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_te…]
- `rowan_x_stage_fright` He dreads playing, or even walking, with a lot of people watching him. — `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_te…]
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“)
- `rowan_x_plays_online` He knows most decks from playing against them online, never from across a real table. — `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [Option „"I've sat across from it. On a screen, a good many times."“]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done › wenn placement_won]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done › wenn placement_done && !placement_won]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]
- `maisie_1` She has a workbench of projector parts on her bungalow porch, running off an extension cord nobody approved. — `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done › Option „"A workbench on an extension c…]
- `rowan_x_covered_branden` He backed up Branden's lifebuoy 'exercise' in front of the captain: eleven seconds, he said. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]
- `rowan_x_photographed_pippa` He took Pippa's own photograph with her camera as the island arrived. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]
- `rowan_x_wood_volunteer` He put his name down for hauling wood to the Bonfire Mixer at six. — `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) [Option „"Put my name down for the wood."“]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_q_turns_up` He turns up when he says he will; Teobalt has given him times on the rota. — `q_teobalt_start` (Tag 15–25, „The Thing That Can't Be Scheduled I – Ein Teller für den Ratssaal“)
- `rowan_x_q_told_error` He told Teobalt about an error in his rota instead of letting it run. — `q_teobalt_error` (Tag 19–40, „The Thing That Can't Be Scheduled III – Der Fehler im Plan“)
- `rowan_x_q_knows_teal` He knows why Teobalt colors him teal. — `q_teobalt_teal` (Tag 22–43, „The Thing That Can't Be Scheduled IV – Wer teal ist“)
- `rowan_x_q_took_list` He took over Teobalt's list for the three days Teobalt was at home. — `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“)
- `rowan_x_q_off_duty` Teobalt has written him off duty, permanently, on a strip of the rota; he is still on call. — `q_teobalt_return` (Tag 33–49, „The Thing That Can't Be Scheduled X – Setz dich. Iss.“)
- `eloise_x_writes_on_hand` She writes what she must not forget on her hands, in paint. — Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]
- `junho_x_rota_joke` He signed Teobalt's sun-cream rota in the wrong column on purpose, as a joke: his first, he says. — Freetime junho [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) ›…]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("teobalt", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (78):
  - +1 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Apologized for not knowing“ [wenn nicht met_teobalt › Option „"No, I'm sorry. I came aboard late, and I don'…]
  - +1 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Saw the difficulty“ [wenn nicht met_teobalt › Option „"Does it come off in an order?"“]
  - +1 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Asked why it matters“ [wenn nicht met_teobalt › Option „"Why does it matter which bag comes off first?…]
  - +1 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Asked to be listed in full“ [wenn nicht met_teobalt › Option „"One duffel, and whatever nerves weigh."“]
  - +2 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Noticed the teal“ [wenn met_teobalt › wenn has_unloading_list && !teobalt_teal_noticed]
  - +3 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Wanted the list“ [über ferry_teobalt › wenn nicht met_teobalt › Option „"May I see the list? I'd …]
  - +4 `teobalt_stapler` (Tag 1, „Teobalts Tacker kommt zurück“) „Returned his stapler“
  - +2 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Took the list seriously“ [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]
  - +1 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Asked why“ [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]
  - +2 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Took his aim seriously“ [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]
  - +3 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Understood cycles“ [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]
  - +3 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Gave him a method“ [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]
  - +2 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Asked his own color“ [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]
  - +1 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Asked for a game“ [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 &&…]
  - +2 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Read his deck“ [Option „"A clipboard, four colors of ink, a list for everything. You'd play som…]
  - +1 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Asked about his deck“ [Option „"What do you play, Teobalt? I'd guess it involves procedure."“]
  - +1 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Knew his deck“
  - +1 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Asked about the comments“ [wenn nicht isle_teobalt_done › Option „"Eleven. Is that a declaration of war?"“]
  - +2 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Asked for the number“ [wenn nicht isle_teobalt_done › Option „"How many of the eleven did he take?"“]
  - +2 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Saw the resemblance“ [wenn nicht isle_teobalt_done › Option „"It sounds as if they've given you a roo…]
  - +1 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Gave him a first entry“ [wenn nicht isle_teobalt_done › Option „"A workbench on an extension cord, for a…]
  - +1 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Played to time“ [über isle_teobalt › wenn nicht isle_teobalt_done › wenn CHAL_PRE(s) && !!s.flag…]
  - +1 `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) „Played to time“ [über isle_teobalt › wenn nicht isle_teobalt_done › wenn CHAL_PRE(s) && !!s.flag…]
  - +1 `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) „Sat at his table“
  - +2 `tf_advice` (Tag 4–5, „Plan für einen Zufall“) „Wrote Appendix B“ [Option „"Give me a pen. Let's write Appendix B."“]
  - +1 `tf_advice` (Tag 4–5, „Plan für einen Zufall“) „Told me plainly“ [Option „"Throw the plan away. Just talk to her."“]
  - +1 `tf_advice` (Tag 4–5, „Plan für einen Zufall“) „Did not flatter me“ [Option „"I'd leave it, Teobalt. It might not go the way the plan says."“]
  - +1 `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) „Asked me to stay“ [wenn !tf_helped && !tf_talk › Option „"Stay. She's nearly in."“]
  - +1 `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) „Mentioned the rota“ [Option „"Teobalt, tell her about the bathroom rota."“ › wenn chat_teobalt_2 && …]
  - +1 `bf_wood` (Tag 5, „Holz für das Feuer“) „Carried his log without being asked“ [Option „Carry a log down from the stack by the boardwalk.“]
  - -1 `bf_wood` (Tag 5, „Holz für das Feuer“) „Sat on the woodpile“ [Option „Sit on the woodpile and watch the others carry.“]
  - +2 `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) „Gave me a design“ [Option „"Ask her to teach you. Lanes and all. You time her, she times you."“]
  - +1 `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) „Spoke for me“ [Option „"Wait here." Go round the fire to Freddie.“]
  - +1 `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) „Left it to me“ [Option „"That's yours to decide, Teobalt. Not mine."“]
  - +1 `rep_leaflets` (Tag 9–10, „Flugblätter am Uhrturm“) „Caught my typo before anyone else did“ [wenn nicht !V(s, "rep_lf") › wenn nicht V(s, "rep_lf") === "pencil" › Option „"…]
  - +2 `rep_leaflets` (Tag 9–10, „Flugblätter am Uhrturm“) „Turned up and handed out leaflets“ [wenn nicht !V(s, "rep_lf") › wenn nicht V(s, "rep_lf") === "pencil"]
  - +1 `umb_teobalt_list` (Tag 12–23, „Keine Akte für Umbra House“) „Asked the useful question“ [Option „"Who signs that line?"“]
  - +3 `q_teobalt_start` (Tag 15–25, „The Thing That Can't Be Scheduled I – Ein Teller für den Ratssaal“) „Brought him supper unasked, and asked about home“
  - +1 `q_teobalt_tasks` (Tag 16–33, „The Thing That Can't Be Scheduled II – Teal bekommt Termine“) „Didn't mind being checked“ [Option „"Then check. I'll keep getting it right."“]
  - +3 `q_teobalt_error` (Tag 19–40, „The Thing That Can't Be Scheduled III – Der Fehler im Plan“) „Told him about the error in his rota“
  - +1 `q_teobalt_error` (Tag 19–40, „The Thing That Can't Be Scheduled III – Der Fehler im Plan“) „Fixed his rota quietly“
  - +3 `q_teobalt_teal` (Tag 22–43, „The Thing That Can't Be Scheduled IV – Wer teal ist“) „Asked why teal“
  - +2 `q_teobalt_folder` (Tag 23–42, „The Thing That Can't Be Scheduled V – Der Ordner“) „Looked at the folder with him“ [Option „"What's the last page?"“]
  - +4 `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“) „Took his list“
  - +2 `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“) „Took half his list“ [wenn nicht s.minutes >= MIN(12) › wenn nicht s.minutes >= MIN(11)]
  - +2 `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“) „Took half his list“ [wenn nicht s.minutes >= MIN(12) › wenn s.minutes >= MIN(11)]
  - +5 `q_teobalt_return` (Tag 33–49, „The Thing That Can't Be Scheduled X – Setz dich. Iss.“) „Ran his list for three days“
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „You gloated after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 System 50l-ladder.js „You took a ranked loss like a rival“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -2 Freetime teobalt „Called him bossy“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime teobalt „Asked why he would not report it“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime teobalt „Stood up for Maisie's bench“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime teobalt „Asked about his own bungalow“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +2 Freetime teobalt „Offered to help with the list“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime teobalt „Saw what he meant to do“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime teobalt „Remembered the Thursday game“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime teobalt „Told him to rest, and meant it“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - -1 Freetime teobalt „Wavered on a promise“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime teobalt „Asked about the tuba“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +2 Freetime teobalt „Signed into my new column“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - -1 Freetime teobalt „Suggested I leave the book to the porter“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime teobalt „Asked about his list“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - -1 Freetime teobalt „Said nobody reads rules text“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - -1 Freetime teobalt „Planned to drop out“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime teobalt „Appreciated the tabs“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - -1 Freetime teobalt „Ribbed me about the clipboard“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +2 Freetime teobalt „Told him to sit down, and meant it“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
  - -1 Freetime teobalt „Said the fire could look after itself“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
  - -1 Freetime teobalt „Asked for chaos“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
  - … und 8 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- livvie>teobalt +1 ab Tag 6 „teammates“: Design-class project partners; his schedules keep her afloat.
- teobalt>gideon -1 ab Tag 10 „rivals“: The one opponent whose courtesy he does not trust.
- teobalt>livvie +1 ab Tag 6 „teammates“: Reliable, brilliant, and plainly overstretched. He has put her on a rota without telling her.
- teobalt>octavia +2 ab Tag 12 „protégé“: The council president he admires for getting things done.
- teobalt>odalys +2 ab Tag 13 „friends“: Organizes repair Saturdays for her bungalows though it is not his dorm.
- teobalt>felix +2 ab Tag 5 „friends“: The second-year upstairs whose paints he once alphabetized without being asked. He was distressed by them.
- teobalt>junho +1 ab Tag 1 „roommates“: Rare Hall 102. The best-run room on the island: a shared sheet on the door headed ROOM — PATCH NOTES, now on version nine. Beat him in the …
- teobalt>eberhart +2 ab Tag 4 „friends“: Never volunteers, always turns up, lifts what nobody else can. Teobalt has him down as 'reliable — do not chat'.
- teobalt>hedda +1 ab Tag 10 „teammates“: Forty signatures a week, every week. He has had to give her a clipboard quota.
- teobalt>anni +2 ab Tag 10 „friends“: The most reliable volunteer on the list, and the only one who fills in the form correctly.
- teobalt>sebastian -1 ab Tag 12 „rivals“: The vice-president refuses nobody and approves nothing. Teobalt has started keeping a list of what 'not this term' has cost.
- teobalt>imara +2 ab Tag 12 „protégé“: The treasurer showed him how the council's money actually moves. He writes down everything she says.
- teobalt>tavita +2 ab Tag 13 „protégé“: The head proctor is what Teobalt thinks an officer should be. He has copied the 'first one's free' rule into his own notes.
- teobalt>pilar +2 ab Tag 3 „friends“: Her events are chaos until the minute they begin. He has learned not to ask and to bring spare pens.
- teobalt>freddie +3 ab Tag 4 „crush“: He times her swims, keeps a column on her in four colors of ink and calls it logistics. Everybody can see it before he can. She is also, wi…
- noor>teobalt +2 ab Tag 4 „friends“: A dependable ally in every rota and rules dispute. She has not noticed.
- freddie>teobalt +2 ab Tag 5 „friends“: The first person delighted to write her facts down and time her properly; she teaches him to swim in rope lanes at 06:40 and to lose. With …
- gideon>teobalt -1 ab Tag 10 „rivals“: Lost the first-year rep election to him by eleven votes and shook his hand flawlessly.
- octavia>teobalt +2 ab Tag 12 „mentor“: The most useful first-year representative she has had.
- felix>teobalt +2 ab Tag 5 „friends“: Draws Teobalt as a different animal every week and leaves it in the rota folder.
- odalys>teobalt +2 ab Tag 13 „friends“: The clipboard boy from up the hill who fixes her boiler. She feeds him by force.
- eberhart>teobalt +2 ab Tag 4 „friends“: Fullington next door keeps a rota and does not make conversation while handing it over.
- hedda>teobalt +1 ab Tag 10 „teammates“: The only person who can turn her petitions into something the council has to read.
- junho>teobalt +1 ab Tag 1 „roommates“: Teobalt accepts feedback in writing and returns it numbered. Jun-ho has never been so content. Jun-ho beat him in the placements and was to…
- anni>teobalt +2 ab Tag 10 „friends“: A man with a rota and a clean collar: she attends every volunteer day and regards him with what she has classified, correctly, as professio…
- sebastian>teobalt -1 ab Tag 12 „rivals“: A first-year delegate with a clipboard who answers procedure with numbers. Sebastian was amused in September and is not amused now.
- imara>teobalt +2 ab Tag 12 „mentor“: Teaches him to read a budget, and has told him things about the accounts that the president has not.
- tavita>teobalt +2 ab Tag 13 „mentor“: His deputy in all but name: the first-year who turns up to every inspection with a repair list instead of a complaint.
- pilar>teobalt +2 ab Tag 3 „friends“: He held her clipboard at the club fair on his third day on the island and has run her sign-up sheets ever since.
- keoni>teobalt +2 ab Tag 6 „friends“: Has a rota for the row's fuse checks. Keoni signs it without reading it.

Änderungen in Szenen:
- Haltung junho→teobalt +1 (Heard his roommate works on paper) — `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [wenn nicht (chat_junho_1 || !(FMET("junho")(s) || isle_junh…]
- Haltung junho→teobalt +2 (Answered his room document with eleven numbered comments) — `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [wenn nicht isle_junho_done]
- Haltung teobalt→junho +1 (Took his eleven comments well) — `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]
- Haltung freddie→teobalt +1 (Times her swims properly) — `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- Haltung freddie→teobalt +1 (Wrote her sea facts down) — `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- Haltung freddie→teobalt +1 (Kept a towel warm for her in his coat) — `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [Option „"Did you bring her a towel as well, Teobalt?"“]
- Haltung freddie→teobalt +1 (Left her a warm towel with her times) — `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [wenn !tf_helped && !tf_talk › wenn tf_left_towel › Option „…]
- Haltung freddie→teobalt +2 (Asked her to teach him to swim, every day) — `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Ask her to teach you. Lanes and all. You time her,…]
- Haltung teobalt→freddie +2 (Said yes to lanes and no end date) — `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Ask her to teach you. Lanes and all. You time her,…]
- Haltung freddie→teobalt +2 (Learned he keeps a gold column about her) — `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]
- Haltung teobalt→freddie +2 (She wrote in his format: lanes, tomorrow) — `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]
- Haltung teobalt→freddie +2 (She counted his mornings and told him to get in) — `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together]
- Haltung freddie→teobalt +2 (He sat on the beach nine mornings timing her) — `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together]
- Haltung freddie→teobalt +1 (He came back and apologized in four numbered items) — `tf_race` (Tag 12–26, „Teobalt verliert ein Rennen“)
- Haltung cas→teobalt +1 (Teobalt praised his commentary after beating him) — `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→teobalt +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]

### Flags rund um Teobalt Fullington (gesetzt → gelesen)

- `chal_teobalt_no` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) → nirgends gelesen
- `deck_skipped_teobalt` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) → nirgends gelesen
- `q_teobalt_after` ← `q_teobalt_return` (Tag 33–49, „The Thing That Can't Be Scheduled X – Setz dich. Iss.“) → Logik in 71-q-teobalt.js
- `q_teobalt_budget` ← `q_teobalt_folder` (Tag 23–42, „The Thing That Can't Be Scheduled V – Der Ordner“) → `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“)
- `q_teobalt_burst` ← `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“) → nirgends gelesen
- `q_teobalt_called` ← `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“) → Logik in 71-q-teobalt.js
- `q_teobalt_checked` ← `q_teobalt_tasks` (Tag 16–33, „The Thing That Can't Be Scheduled II – Teal bekommt Termine“) → Logik in 71-q-teobalt.js
- `q_teobalt_closed` ← `q_teobalt_start` (Tag 15–25, „The Thing That Can't Be Scheduled I – Ein Teller für den Ratssaal“) → Logik in 71-q-teobalt.js
- `q_teobalt_counted` ← `q_teobalt_days` (Tag 31–47, „The Thing That Can't Be Scheduled VII – Die Liste“) → nirgends gelesen
- `q_teobalt_cover_read` ← `q_teobalt_start` (Tag 15–25, „The Thing That Can't Be Scheduled I – Ein Teller für den Ratssaal“), `q_teobalt_folder` (Tag 23–42, „The Thing That Can't Be Scheduled V – Der Ordner“), `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“) → nirgends gelesen
- `q_teobalt_excuse` ← `q_teobalt_return` (Tag 33–49, „The Thing That Can't Be Scheduled X – Setz dich. Iss.“) → nirgends gelesen
- `q_teobalt_f_keys` ← `q_teobalt_folder` (Tag 23–42, „The Thing That Can't Be Scheduled V – Der Ordner“) → nirgends gelesen
- `q_teobalt_f_order` ← `q_teobalt_folder` (Tag 23–42, „The Thing That Can't Be Scheduled V – Der Ordner“) → nirgends gelesen
- `q_teobalt_fit` ← `q_teobalt_days` (Tag 31–47, „The Thing That Can't Be Scheduled VII – Die Liste“) → Logik in 71-q-teobalt.js
- `q_teobalt_folder` ← `q_teobalt_folder` (Tag 23–42, „The Thing That Can't Be Scheduled V – Der Ordner“) → Logik in 71-q-teobalt.js
- `q_teobalt_fred` ← `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“) → Logik in 71-q-teobalt.js
- `q_teobalt_h_baylee` ← `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“) → `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“)
- `q_teobalt_h_maisie` ← `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“) → `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“)
- `q_teobalt_h_silas` ← `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“) → `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“)
- `q_teobalt_h_tobias` ← `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“) → `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“)
- `q_teobalt_lamp` ← `q_teobalt_days` (Tag 31–47, „The Thing That Can't Be Scheduled VII – Die Liste“) → nirgends gelesen
- `q_teobalt_ms` ← `q_teobalt_teal` (Tag 22–43, „The Thing That Can't Be Scheduled IV – Wer teal ist“) → `q_teobalt_return` (Tag 33–49, „The Thing That Can't Be Scheduled X – Setz dich. Iss.“)
- `q_teobalt_pipe_paid` ← `q_teobalt_council` (Tag 31–46, „The Thing That Can't Be Scheduled IX – Für ihn im Rat; die Anrufe“) → nirgends gelesen
- `q_teobalt_ran_q` ← `q_teobalt_error` (Tag 19–40, „The Thing That Can't Be Scheduled III – Der Fehler im Plan“) → Logik in 71-q-teobalt.js
- `q_teobalt_ran_said` ← `q_teobalt_error` (Tag 19–40, „The Thing That Can't Be Scheduled III – Der Fehler im Plan“) → nirgends gelesen
- `q_teobalt_returned` ← `q_teobalt_return` (Tag 33–49, „The Thing That Can't Be Scheduled X – Setz dich. Iss.“) → Logik in 71-q-teobalt.js
- `q_teobalt_rota_hint` ← `q_teobalt_error` (Tag 19–40, „The Thing That Can't Be Scheduled III – Der Fehler im Plan“) → Logik in 71-q-teobalt.js
- `q_teobalt_swap_q` ← `q_teobalt_error` (Tag 19–40, „The Thing That Can't Be Scheduled III – Der Fehler im Plan“) → Logik in 71-q-teobalt.js
- `q_teobalt_t3_got` ← `q_teobalt_tasks` (Tag 16–33, „The Thing That Can't Be Scheduled II – Teal bekommt Termine“) → `q_teobalt_tasks` (Tag 16–33, „The Thing That Can't Be Scheduled II – Teal bekommt Termine“)
- `q_teobalt_teal` ← `q_teobalt_teal` (Tag 22–43, „The Thing That Can't Be Scheduled IV – Wer teal ist“) → Logik in 71-q-teobalt.js
- `q_teobalt_told` ← `q_teobalt_error` (Tag 19–40, „The Thing That Can't Be Scheduled III – Der Fehler im Plan“) → `q_teobalt_error` (Tag 19–40, „The Thing That Can't Be Scheduled III – Der Fehler im Plan“), Logik in 71-q-teobalt.js
- `q_teobalt_took` ← `q_teobalt_start` (Tag 15–25, „The Thing That Can't Be Scheduled I – Ein Teller für den Ratssaal“) → Logik in 71-q-teobalt.js
- `q_teobalt_valve` ← `q_teobalt_days` (Tag 31–47, „The Thing That Can't Be Scheduled VII – Die Liste“) → Logik in 71-q-teobalt.js
- `q_teobalt_w0` ← `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“) → nirgends gelesen
- `q_teobalt_w1` ← `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“) → nirgends gelesen
- `q_teobalt_w2` ← `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“) → nirgends gelesen
- `rel_junho_teobalt` ← `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“), `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“), `tf_advice` (Tag 4–5, „Plan für einen Zufall“) → `tf_advice` (Tag 4–5, „Plan für einen Zufall“), Freetime teobalt
- `rel_teobalt_freddie` ← `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“), `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) → nirgends gelesen
- `t8_hesper_teobalt` ← System 94-town-a.js → nirgends gelesen
- `teobalt_list_told` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) → `teobalt_stapler` (Tag 1, „Teobalts Tacker kommt zurück“)
- `teobalt_said_organizing` ← Freetime teobalt → Freetime teobalt
- `teobalt_teal_noticed` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) → `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“), Logik in 93-talk-g3.js
- `teobalt_thursday` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) → `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“), Freetime teobalt
- `teobalt_tuba_quest` ← `teobalt_stapler` (Tag 1, „Teobalts Tacker kommt zurück“) → `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“), Freetime teobalt
- `umb_teobalt_list` ← `umb_teobalt_list` (Tag 12–23, „Keine Akte für Umbra House“) → Logik in 58-arc1-inside.js

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
