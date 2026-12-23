# Schreibsystem der Kampagne „Pixel Academy“

Dieses Verzeichnis ist das Gedächtnis der Kampagne für alle, die Story- oder Freetime-Text schreiben (Menschen und Agenten).
Es soll drei Dinge sichern:

1. **Wissen wird geerbt.** Jede neue Szene kennt, was vorher passiert ist und was der Spieler entschieden hat. Nichts wird wiederholt, nichts widerspricht dem Früheren, niemand stellt sich zweimal vor.
2. **Der Ton bleibt gleich.** Neue Szenen klingen wie die alten.
3. **Figuren haben Tiefe.** Jede Klassenkameradin und jeder Klassenkamerad hat eine eigene Akte mit Stimme, Geheimnissen, Wissensständen und Freetime-Plan.

Der Code (`academy/src/*.js`) bleibt die Wahrheit über das, was im Spiel steht. Dieses Verzeichnis beschreibt ihn: Fakten über den Code erzeugt `sync.js`, die Deutung (Kurzfassung, Kanon, Ton) schreiben Menschen und Agenten von Hand.

## Aufbau

```
academy/writing/
  README.md        Regeln und Lesepflicht (diese Datei)
  STYLE.md         Ton und Prosa: Erzählstimme, Rowan, Humor, Rhythmus, Tonanker je Szenenart
  FREETIME.md      Regeln für Freetime-Gespräche (Phasen, Affection-Stufen, Wissenstore, Zeilenvorrat)
  MAIN_PLOT.md     Makroplot (von Hand) + Verlauf des Hauptplots (erzeugt aus den main-Karten)
  STRUCTURE.md     Makrostruktur: Akt → Tag → Block → Szene, mit Kurzfassung und Flags (erzeugt)
  SYSTEMS.md       Mechanik-Module ohne Erzählstrang (Jobs, Handel, Ladder …; erzeugt)
  OPEN.md          bekannte offene Punkte: Widersprüche, Gestalterfragen, Entscheidungen ohne Folge (von Hand)
  WEEKDAYS.md      Der Werktag (Mo–Fr): Aufwachen, Frühstück, freie Stunde, Abholen, Unterricht, Mittag in the Mess, Nachmittag; Endort-Regel (`endAt`)
  QUESTS.md        geplante Figuren-Quests und Skills der 37 Klassenkameraden, Bau-Reihenfolge und Abhängigkeiten (von Hand; Plan, noch nicht im Spiel)
  scenes/a<Akt>/d<Tag>/<id>.md     eine Szenenkarte je Erzähleinheit
  scenes/rahmen/<id>.md            tägliche Rahmenszenen (Schlafen, Abendessen …)
  characters/<id>/profile.md       Figurenakte (Klassenkameraden): Stimme, Geheimnisse, Haltung, Wissen, Affection
  characters/<id>/freetime.md      nur für Freetime-Arbeit: Orte, Gesprächsstufen, Zeilenvorrat, Abdeckung
academy/tools/writing/
  sync.js    erzeugt/aktualisiert alles Erzeugte; --check prüft (läuft in npm test)
  brief.js   Briefing: Lesestoff und Zustand für genau eine Szene
  state.js   Zustand einer Figur an Tag N (Kennenlernen, Affection-Spanne, sicheres/mögliches Wissen)
  open.js    liest OPEN.md (brief.js zeigt die Punkte zu Szene und Figuren, sync.js --check prüft die Kennzeichen)
```

**Vorrang bei Widersprüchen:** „Feste Fakten des Spielgestalters“ (unten) > `plot.CANON` der Bibel > übrige Bibel (`academy/pa-data.json`) > Code > Szenenkarten > Figurenakten. Wer einen Widerspruch findet, behebt ihn an der unteren Stelle oder fragt den Spielgestalter. Was nicht sofort behoben wird, kommt als Punkt in `OPEN.md` (Format im Kopf der Datei); wer einen Punkt erledigt, löscht ihn dort. Das Briefing zeigt die Punkte zu jeder Szene und Figur (Abschnitt 6).

## Begriffe

**Szenenkarte (Erzähleinheit).** Eine Karte deckt eine oder mehrere Code-Szenen ab (`covers:`), die zusammen *eine* Szene für den Spieler bilden. Das sind zum Beispiel alle Zuschau-Szenen einer Placement-Runde oder alle Tag-1-Gespräche mit einer Figur. Jede erzählte Code-Szene gehört zu genau einer Karte; `sync.js --check` prüft das.

**`strand`: wozu die Szene gehört.**

| Wert | Bedeutung | Beispiel |
|---|---|---|
| `main` | Hauptplot: die Mysterien und die Akt-Handlung (Bibel `plot.ACTS`, `MYSTERIES`, `CANON`) | Arc 1 „Keep Off“ (Umbra House, Viktor) |
| `spine` | Schuljahr: Pflichtereignisse des Kalenders, die alle erleben | Fähre, Placements, Orientation, Bonfire, Night Market |
| `side` | Nebenplot: eigene Stränge mit Anfang und Ende | Freyas Abende, Sammy & Fiona, Teobalt & Freddie, Romance-Route |
| `character` | Figurenszene: Kennenlernen, Gespräche, Begegnungen einer Figur | `meet_nathan` |
| `frame` | Rahmen: wiederkehrende Abläufe | Schlafen, Abendessen |

**`duty`: sieht der Spieler die Szene sicher?**

| Wert | Bedeutung | Wissen daraus |
|---|---|---|
| `mandatory` | Pflicht: läuft auf jedem Pfad (fest ausgelöst, nicht ablehnbar) | **sicher**, soweit ohne Bedingung |
| `branch` | Verzweigung: genau eine von mehreren Fassungen läuft (z. B. das Date mit der gewählten Partnerin) | möglich |
| `skippable` | wird angeboten, kann aber abgelehnt, verpasst oder übersprungen werden | möglich |
| `optional` | nur, wenn der Spieler sie aufsucht (Figur ansprechen, Ort besuchen) | möglich |

„Ohne Bedingung“ schließt den Aufruf ein: Wird eine Code-Szene innerhalb ihrer Karte nur über einen bedingten `{ scene: X }` erreicht (z. B. `dock_cases_lost` nur nach verlorenem Fährtisch), erbt sie dessen Bedingung (`tools/writing/extract.js`, `inheritCallPaths`).

„Sicheres Wissen“ (Pflichtkarte, Wirkung ohne Bedingung) darf jede spätere Szene voraussetzen. Alles andere muss im Code mit `KNOWS(s, "<fakt>")`, einem Flag oder `BONDV` abgefragt werden.

**`thread`** (freiwillig): Name eines Fadens, der mehrere Karten verbindet, z. B. `umbra`, `freya-nights`, `sammy-fiona`, `teobalt-freddie`, `romance`, `rally`, `placement`, `orientation`. `brief.js` legt bei einem Faden alle früheren Karten desselben Fadens vor.

**`day` / `time` / `block`:** Tag (`5`), Spanne für frei liegende Szenen (`7-20`) oder `rahmen`; Startzeit `HH:MM`; Block innerhalb des Tages (z. B. „Fähre“, „Ankunft“, „Placement-Nachmittag“, „Abend“). Die Datei liegt im Ordner ihres (ersten) Tages; `sync.js` verschiebt sie, wenn sich `day` ändert.

## Lesepflicht: erst das Briefing

Vor jedem Schreiben das Briefing ziehen und **ganz** lesen. Es nennt die Pflichtlektüre in der richtigen Reihenfolge und druckt Vorgeschichte, Akt-Regeln und den Zustand aller beteiligten Figuren:

```bash
node academy/tools/writing/brief.js <karten-id>                                             # bestehende Szene überarbeiten/erweitern
node academy/tools/writing/brief.js --new --day 14 --strand side --thread sammy-fiona --cast sammy,fiona   # neue Szene
node academy/tools/writing/brief.js --freetime nathan --day 10                              # Freetime einer Figur
```

| Aufgabe | Pflichtlektüre (Briefing stellt sie zusammen) |
|---|---|
| Hauptplot-Szene (`main`) | README, STYLE, **ganzes** MAIN_PLOT.md, alle früheren `main`-Karten (im Briefing), Karten ±1 Tag, Akten aller Beteiligten, Code der zwei Szenen davor |
| Schuljahr-, Neben- oder Figurenszene | README, STYLE, MAIN_PLOT.md bis zum Tag, Karten ±1 Tag, alle früheren Karten desselben `thread`, frühere Szenen mit denselben Figuren, Akten der Beteiligten, Code der zwei Szenen davor |
| Freetime einer Figur | README, STYLE, FREETIME.md, `profile.md` + `freetime.md` der Figur, ihr Freetime-Code, MAIN_PLOT.md bis zum Tag |
| Mechanik (Jobs, Handel …) | Kopfkommentar der Datei (SYSTEMS.md), Akte der beteiligten Figur |

Wer eine Figur **nicht** schreibt, muss ihre Akte nicht lesen. Wer **keine** Freetime schreibt, liest keine `freetime.md`.

## Regeln gegen Drift

1. **Kein zweites Kennenlernen.** Steht in der Akte oder im Briefing „kennt Rowan: sicher“, stellt sich die Figur nicht mehr vor und wird nicht neu eingeführt. Bei „vielleicht“ braucht die Szene zwei Fassungen (`met_<id>`).
2. **Kein Wiedererzählen.** Was Rowan **sicher** weiß, wird nicht erklärt, sondern vorausgesetzt („wie sie neulich sagte …“) oder weitergeführt. Mögliches Wissen nur hinter `KNOWS`.
3. **Entscheidungen haben Folgen.** Unter „Liest“ in der Karte und unter „Festgelegt“ der früheren Karten steht, was der Spieler entschieden haben kann. Eine Szene, die eine Figur betrifft, prüft die Flags dieser Figur aus früheren Szenen und reagiert darauf: mindestens eine Zeile, besser eine eigene Fassung. Ignorieren ist ein Fehler.
4. **Nichts Neues erfinden, wo Offenes wartet.** Neue Fakten über eine Figur zuerst aus den „offenen“ Fakten ihrer Akte nehmen (noch nirgends erzählt). Erst wenn nichts passt, neu erfinden und sofort eintragen (Wissenskatalog + Akte).
5. **Ton übernehmen, nicht beschreiben.** Vor dem Schreiben die Tonvorlage aus dem Briefing (Code der Szenen davor) lesen und Rhythmus, Satzlänge und Humorlage übernehmen; STYLE.md gilt immer.
6. **Akt-Grenzen.** `mustNotHint` des Akts (im Briefing) ist hart. Was dort steht, wird nicht angedeutet.
7. **Figuren klingen wie in ihrer Akte.** Stimme und Dialogproben in `profile.md`, Grundlage `voice`/`lines` der Bibel. Wer eine Zeile schreibt, die so in keiner Probe klingen könnte, prüft sie noch einmal.

8. **Namensmarken.** `[[id|Beschreibung]]` zeigt den Namen, sobald Rowan die Figur kennt (`met_<id>`), sonst die Beschreibung. Die Beschreibung muss zur Bibel passen (`look`) und darf nicht so tun, als wäre die Figur fremd, wenn Rowan sie sicher kennt.
9. **Dates und Verabredungen** sind die heikelsten Stellen: Vor dem Schreiben mit `node academy/tools/writing/state.js <figur> --day N` alles prüfen, was Rowan bis dahin über die Partnerin weiß (Fähre, Truth or Dare, Freetime), und nichts davon als neu erzählen oder erfragen.

## Feste Fakten des Spielgestalters

Diese Angaben sind entschieden (Spielgestalter 8. und 9.12.2026) und gelten vor jedem anderen Text:

- **Commons:** Die Bungalowreihe hat **acht** Dächer (Bungalow 1–8; 8 ist die Waschküche, ein Bungalow 9 existiert nicht). In den Commons wohnen **18** Studierende. Gäste (z. B. Freddie aus dem Spectral Tower) können beim Essen dazukommen; dann stimmt in diesem Moment eine andere Kopfzahl.
- **Placements:** zwei Domes mit je **zehn** Tischen, **zwei** Stühle je Tisch (20 Tische, 40 Stühle). Die 38 First-Years spielen an 19 Tischen; **ein Tisch bleibt frei** (neben Rowans Tisch spielen 18 andere; Spielgestalter 9.12.2026).
- **Hook-Up Haunting (Spielgestalter 14.12.2026):** Der Geist ist **nie zu sehen**, nur sein Widerschein (rosa Farbe auf Wänden, Sand, Glas, Gras). In der Nacht von Tag 2 auf 3 kommt er aus Westen (der Text nennt **nur die Richtung**, nie Heddas Bungalow oder irgendein Haus: nichts darf auf Hedda zeigen), zieht im Bogen an Bungalow 7 vorbei, nach Nordosten zum Hauptcampus und **verschwindet tatsächlich in der Rare Hall: er besucht Eberhart** und bemerkt Rowan kaum. Hedda hat er schon besucht und **verliebt gemacht** (Saat); beim Frühstück an Tag 3 ist sie nur eine Spur stiller, ihre Revoluzzer-Schärfe leicht gedämpft (kein auffälliges Erröten, keine Fingerzeige), ausdrücklich nur vage und geheimnisvoll. Rowan hält das Licht für eine Lampe (einmal im Monolog gesagt); das Kichern klingt hell und mühelos, nie atemlos (der Geist wird nicht müde); die Nacht läuft mit dem Stück „spectral“ (TODO: eigenes „Mystery beginnt“-Stück). Niemand am Tisch weiß, wovon Rowan spricht (Frage `haunt_ask`). Der Strang entfaltet sich nach und nach: die künstlich gesäte „Liebe“ wächst langsam; Hedda ist irritiert und spürt, für sie sehr unangenehm, Wärme im Herzen. **Eberhart ist der aktive Part und wirbt um sie**; sie findet es zuerst awkward, **stimmt aber bis Freitag (Tag 5) einem Date und einem Tanz auf dem Mixer zu: verdächtig schnell** (manche am Tisch finden das auch). **Hedda und Eberhart tanzen am Freitag zusammen.** Die Szenen dazu (Werben an Tag 3–4, Zusage, Tanz) sind noch zu schreiben, sie bauen auf `haunt_ask` auf.
- **Spielstätten:** genau **zwei Domes** und die **Great Arena**; die beiden weiteren Kuppeln hinter den Domes sind die **Practice Halls** der höheren Jahrgänge (offene Tische, keine Buchung, kein Turnierbetrieb; Spielgestalter 18.12.2026); einen Dome 3 gibt es nicht (der Vorfall in Akt 2, bisher „Trial Dome 3“, liegt in Dome 2).
- **Fähre:** nur **mittwochs und samstags** (die Anreise am Montag, Tag 1, ist die Sonderfahrt der Akademie; einzige weitere Ausnahme: die Extrafahrt, mit der Kapitän Stroud in Teobalts Quest freitags abends nur ihn zurückholt). Zwei Überfahrten: Die Sonderfahrt an Tag 1 kommt über Nacht vom großen Hafen im Norden; die normale Mittwochs- und Samstagsfähre fährt zum nächsten Festlandhafen, **50 Minuten**. Der **Arzt** kommt **donnerstags** mit seinem eigenen Boot; die übrige Woche ist Camille auf der Krankenstation allein.
- **Anhörungen** (Spielgestalter 18.12.2026) folgen der Anhörungsordnung aus Victorias Quest („Artikel vier“: schriftliche Fragen auf Antrag der Zeugin, eine Stimme zur Zeit, ein Begleiter mit zwei eigenen Fragen bis zum Vortag 17:00, Ms. Kirishima führt Protokoll und liest vor); das gilt für alle Anhörungen, auch die Probezeit-Anhörungen an Tag 99. Notenregel wie die Bibel: zwei F → Anhörung → Probezeit.
- **Turnierregel der Insel** (Spielgestalter 18.12.2026, Noors Urteil): „A card given up to an instruction that did not apply goes back where it was, if nothing has been done with it since.“ Gilt nur in der Kampagne, nicht in der Spiel-Engine.
- **Ausgangssperre ab Tag 67** (Bibel: alle Studierenden ab Einbruch der Nacht in ihren Wohnheimen) bleibt Kanon (Spielgestalter 18.12.2026); Abend-Quests enden davor.
- **Prof. Ashdown** trägt **keine Brille** (Spielgestalter 18.12.2026). Brillen im Kollegium haben Dr. Blum (sitzt ihm im Haar) und **Prof. Helical** (Drahtgestell, an einem Scharnier geflickt; Spielgestalter 22.12.2026).
- **Pippa** hat **nur** ihre analoge Filmkamera (kein Display, kein Handy-Foto) und fotografiert **sich selbst nie**. Das ist eine ihrer wichtigsten Eigenschaften.
- **Rowans Bett** ist ab dem Auspacken (`room_unpack`) fest: `ROWAN_BED(s)` in `src/05-helpers.js` gibt `"window"` (Fensterbett rechts, teal, Meerblick) oder `"wall"` (Wandbett links neben Baylee, unter dem Poster, brick-red). Jeder Text über Rowans Bett, den Platz an seinem Bett oder den Blick von dort prüft das. Nathan hat jeweils das andere, Baylee das mittlere.
- **Romanceable in Akt 1:** Inya, Marit, Fiona und Pippa (Route aus Truth or Dare, Tag 3, und Mixer, Tag 5; `42b-romance-route.js`), dazu **Sunny** als späte fünfte Option: Sie fragt um den Freshman Cup (Tag 20/21) „Where do I stand“, und die Romanze gibt es nur, wenn Rowan dann niemanden datet und nicht mehr mit Freya schläft (letzte Nacht mindestens sieben Tage her; `42c-sunny-route.js`). Sunny ist nie Kandidatin in Truth or Dare. Freya bleibt casual (Spielgestalter 9.12.2026).
- **Freya:** Ihre Szenen sind leichtfüßig und flirty, kein Konsensdrama (Spielgestalter 9.12.2026). Kein Verbrechens- oder Konsensvokabular, kein moralisches Tribunal; ihre Regel („never the first time when I am drunk“) ist ihr Stolz und ein Insider, Fehlgriffe an ihrer Tür sind peinliche soziale Fehltritte mit Folgen, keine Anklage.
- **Viktor** ist Prof. Aleksander Hales einziger Sohn (Commons, Bungalow 5), nicht der Bruder eines Verschwundenen.
- **Spielernamen:** Rowans Vor- und Nachname wählt der Spieler. „Rowan“ und „Vance“ wörtlich schreiben (die Anzeige ersetzt sie); **nie** Ableitungen fest verdrahten (Initiale, Buchstabieren, Namensraten, Spitznamen aus dem Namen) — dafür `PNAME`/`LNAME`/`INIT`/`NAMEGUESS` (`src/05-helpers.js`). Prüfen: `node academy/tools/names.js` (läuft in `npm test`).
- **Geschlecht** jeder Figur steht in der Bibel (`cast.CAST.<id>.sex`) und oben in der Figurenakte bzw. im Briefing (Abschnitt 4). Georgie ist ein **Mädchen** (she/her).
- **Verletzungen** sind auch in Akt 1 erlaubt, solange nichts bleibt: Ohnmacht, Verstauchung, Schnitt, Sonnenbrand, ein Besuch auf der Krankenstation. Verboten sind Koma, Brüche und alles mit Folgeschäden. Ed und Viktor sind ständig in Gefahr, sich ernsthaft zu verletzen.
- **Georgie** darf um Preise spielen, aber nie um Einsätze (unter sechzehn kein Pfand); die Szene begründet das ausdrücklich (sie legt den Preis selbst vorher fest und kann nichts verlieren, `DP_ANNOUNCE` in `src/49-card-gifts.js`). **Branden** darf ebenfalls um Preise spielen (Spielgestalter 22.12.2026): Offiziell sanktioniert ist das nicht, er pfeift einfach auf die Regeln, und die Szene darf das zeigen. Rowan setzt auch gegen ihn nichts, und es geht nie um Geld.
- **Tomi** spielt keine Duelle, nur beim **Friday Night Draft**: dort draftet er für den Wiederverkauf (schnappt sich Rares statt ein starkes Deck zu bauen) und spielt das Ergebnis.
- **Zeit in der anderen Welt** läuft genauso schnell wie hier (keine Zeitdiskrepanz; die gab es nur in einer alten Kanonversion). Chucks „eleven weeks“ ist seine Deckgeschichte; er war Jahre drüben.
- **Chucks Geburtsname ist BELL** (Spielgestalter 14.12.2026), nicht Kowalczyk. Inya hat bei ihrer Einschreibung („Inya Bell“) bewusst den „echten“ Namen ihres Großvaters gewählt (nicht den ihrer Mutter). Der Name Bell für Chuck wird in Akt 1 **vor der Cup-Liste (Tag 19)** nirgends genannt, in Stunden schon gar nicht; öffentliche Hinweise (Plakette, Wissenstafeln) nennen den Geburtsnamen nicht.
- **Karten rund um Chuck** (Spielgestalter 14.12.2026): „Chuck, the Crazy Veteran“ ist ohne sein Zutun entstanden (PR-Aktion der Marketingabteilung, während er auf See war). Daher bestätigt er seitdem **jede neue Karte persönlich** und passt sie „an die Welt an“; das Spiel zeigt ja eine Welt, in der er Jahre gelebt hat. Die Ascended-Form „Chuck, the Storyteller“ und die Hero-Karte „Card Game Player Inya“ hat er Jahre später selbst *für Inya* gemacht. Darum ist er bei Welt und Lore auffällig beschützend.
- **Das Spiel ist höchstens 30 Jahre alt** (Spielgestalter 14.12.2026): Die Kaboom-Alpha-Version („Kaboom-Druck“) ist die erste Iteration von vor 30 Jahren, das erste organisierte Turnier ebenfalls etwa 30 Jahre her. Nichts am Spiel, an Karten oder Spielenden reicht weiter zurück (Old Tamsin hat das Spiel nie gespielt: „younger than my knees“). Am 22.12.2026 bestätigt und in der Stadt durchgezogen: Ältere Kartengeschichten handeln von **gewöhnlichen Karten** (Constances Turniersieg vor 65 Jahren und das erste Island Open vor 50 Jahren, das Tamsin gewann, waren Rummy; Tamsins Flaschenpost-Partie ebenso; Seeleute ließen Bray früher Pennies da, Karten erst seit knapp 30 Jahren). Die Academy selbst hat erst zwölf Jahrgänge hinter sich, Klassenfotos reichen also nicht weiter zurück. Chucks Kette: Schiffbruch mit 24 (vor ca. 50 Jahren), Rückkehr vor ca. 45, Alpha vor 30.
- **Pixel Planet** (Spielgestalter 14.12.2026) ist der Name der Welt hinter dem Portal, wohin es Chuck verschlagen hat; er steht so in der offiziellen Lore, Professor Ashdown darf ihn nennen. Der Planet ist **quadratisch**, wie ein gigantischer Pixel. In Akt 1 gilt alles über Pixel Planet für die Studierenden als reine Erzählung. Die Monia-Geschichte (Stunde 1 Lore) ist dort wirklich so passiert, das hat vorerst keine Folgen.
- **Kaboom Pro League** (Spielgestalter 14.12.2026): Spieltag ist **Samstagabend**; die Liga wird gestreamt, und der Abend soll als **große Szene mit Watchparty** laufen. Dort sieht der Spieler Lilia zum ersten Mal spielen.
- **Lilia-Regel gelockert** (Spielgestalter 14.12.2026): Bis zur Rekrutierung (Tag 22–24) darf sie nie **auftreten** (nicht vor Ort, keine Zeile, keine aktive Rolle). Sie **über einen Bildschirm** zu beobachten, über den man nicht mit ihr interagieren kann (Pro-League-Stream, Watchparty), ist erlaubt, und selbst das soll für die Erstis eine große Sache sein. Die Bibel (`cast.lilia.presence`) ist entsprechend ergänzt.
- **Der große Hörsaal heißt „Monia Hall“** (Spielgestalter 14.12.2026; Ort-Id bleibt `lecture_hall`, früher „Kowalczyk Lecture Hall“). Monia ist die größte Heldin der Geschichte und so etwas wie das Maskottchen und der Star des Spiels. Außerdem hat sie Chuck in der anderen Welt das Leben gerettet; das wird erst **viel** später erzählt (nicht in Akt 1 erklären; die Plakette trägt nur den Namen und darunter „Thank you.“ als stillen Hinweis).
- **Die Ladder** der Academy gibt es ab Tag 2 (Ranked-Liste). Ein Lore-Thema „Geburt der Ladder“ entfällt; wichtig sind richtige **Academy-Turniere**.
- **Unterricht, Lore & History (Spielgestalter 14.12.2026):** Jedes Fach bekommt eigenes Gameplay. Lore & History ist ein „Spiel im Spiel“: Man spielt die Geschichte eines Heroes oder einer Episode aus Pixel Parties. **Stunde 1** gibt nur einen groben **Überblick** (`lore1_frame`): Professor Ashdown erzählt Entstehung des Spiels, Liga und Academy und schneidet dann vier Story-Beads **bewusst vage** an: „The Cuteness Wars high above the clouds“, „The heist that confronted the greatest thieves in the world with a cruel mage's schemes and traps“, „The awakening of *something* in the deepest parts of the oceans“ und „The scientific genius that started the greatest Hero's journey of all“ (das ist die Reise von **Monia**, „the coolest girl Pixel Planet has ever seen“). Mitschüler kommentieren (Marit: Cuteness Wars klingt nach ihrem Cute-Deck; Tobias: Heist; **Fiona: kennt die Geschichte des Heroes Fiona auswendig und reagiert still und tief (nicht laut) auf den Heist; Backstory siehe Bibel `CANON.fionaHero`**; Freddie: die Tiefsee; Maisie: das Genie). **Cute-Wesen leben von Liebe und Bewunderung** (Antwort auf Heddas Frage): Sie sind so niedlich, um möglichst viele „adoring fans“ zu gewinnen, von deren Adoration sie leben; der „Krieg“ der Niedlichkeit ist der ewige Popularitätswettkampf, wer am niedlichsten und daher am mächtigsten ist. Die Stunde endet mit einem Ausblick: **ab Stunde 2** wird RICHTIG gespielt, in Cutscenes aus Sicht der Heroes (Porträts = animierte Idle-Sprites von Heroes und Creatures; Effekte und Eingaben/QTEs nur auf Anforderung). Ebene 3 trägt Ashdown sachlich und ohne Begeisterung vor, weil Mr. Kaboom es so verlangt hat. Chucks Geburtsname (Bell) fällt dabei nie.
- **Movie Night** ist jeden zweiten **Donnerstag**. Fällt sie auf Cas' Geburtstag (Tag 25), sucht Cas den Film aus, und der Abend wird sein großes Fest.
- **Study Groups und Judge Circle** sind beide freiwillig; dass sie sich zeitlich überschneiden, ist gewollt (Rowan wählt).
- **Dialekte sind erlaubt** (Spielgestalter 22.12.2026). Britisches Englisch ist genau dann erlaubt, wenn die Figur **konsistent** einen entsprechenden Dialekt spricht; ein einzelner Britizismus im Mund einer sonst amerikanisch sprechenden Figur bleibt ein Fehler. Durchgehend britisch sprechen zurzeit Maisie, Tobias und **Wilf** (breites Yorkshire: „young'un“, „nowt“, „summat“, „I were“, „our Parsnip“). Maisie und Tobias klingen hörbar verschieden: Maisie warm-ländlich („love“, „aye“, „owt“, „I were“), Tobias hart-städtisch aus Saltgate („you was“, „never“ für „didn't“, „ain't“, „graft“, „skint“, „mither“), in **jedem** ganzen Satz mindestens ein Merkmal. Dazu kommt als dritte, eigene Ausnahme die **Inselmundart** der Einheimischen und Seeleute (Silas, Abel, Hob, Jory, Finnian): Satzbau und Wortwahl („I'll not“, „you'd not“, „I've a …“, „the both of you“, „lad“, „wee“, „folk“; Finnian irisch „grand“, „Da“), Schreibweise amerikanisch, **nie** Maisies oder Tobias' Merkmale („aye“, „love“ als Anrede, „owt“, „ain't“ …); Prüfen: `python3 academy/tools/dialect.py insel`. Alle anderen Figuren sprechen amerikanisch, solange keine eigene, durchgehaltene Mundart für sie festgelegt ist (Akzente über Wortwahl und Rhythmus). Neue Mundart: in der Bibel (`voice`) festhalten, in **allen** Zeilen der Figur durchziehen, bei britischer Schreibweise in `BRIT` (`tools/us_spelling.py`) eintragen. Spezifikation: `characters/tobias/profile.md` (Stimme) und `characters/maisie/profile.md`; Prüfen: `python3 academy/tools/dialect.py tobias`.

## Nach dem Schreiben (Pflicht)

1. **Szenenkarte schreiben/ergänzen.** Neue Szene: Karte anlegen (oder `sync.js` legt sie mit TODOs an) und **alle** Handabschnitte füllen. Bei Änderungen „Festgelegt“ nachziehen.
2. **Wissen eintragen.** Neues Wissen im Code mit `LEARN`/`TELL`/`WITNESS` markieren und im Wissenskatalog eintragen (`academy/data/knowledge/*.json`, dann `python3 academy/tools/knowledge.py`).
3. **Akten nachziehen.** Neue Fakten, Running Gags, Zusagen, Konflikte in den Abschnitt „Kontinuität“ bzw. „Wissenstore“ der betroffenen `profile.md`.
4. **Prüfen:** `node academy/tools/writing/sync.js`, dann `npm test` bzw. mindestens `node academy/tools/writing/sync.js --check`, `node academy/tools/check.js <ids>`, `python3 academy/tools/knowledge_check.py`, `node academy/tools/exits.js`, `python3 academy/tools/us_spelling.py --dry`.

`npm test` schlägt fehl, solange eine erzählte Code-Szene keine Karte hat, ein erzeugter Block veraltet ist oder irgendwo noch `TODO` im Handteil steht.

## Format einer Szenenkarte

```markdown
---
id: umb_rope
title: Viktor sucht jemanden, der ein Seil hält
day: 7-20
time: "18:30"
block: Abend
strand: main
duty: skippable
thread: umbra
covers: [umb_rope]
status: ok
---

# Viktor sucht jemanden, der ein Seil hält

## Kurzfassung
Ein bis drei Sätze, was passiert – aus Rowans Sicht, mit den wichtigsten Abzweigungen.

## Festgelegt
- Jede Tatsache, die ab hier Kanon ist (Namen, Zahlen, Orte, wer was gesehen hat).
- Jede Folge einer Entscheidung, in Prosa: „Sagt Rowan zu (umb_rope_yes), gilt er für Viktor als jemand, der keine Fragen stellt.“
- Wer was jetzt weiß (auch NPC über NPC).

## Ton
Ein bis zwei Sätze: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- Was die Szene anstößt und später aufgegriffen werden muss (oder „keine“).

<!-- GEN:BEGIN … -->
… erzeugt: Code-Szenen mit Fundstelle, Auslöser, gelesene Flags/Wissen samt Herkunft, Entscheidungen mit Folgen,
Wirkungen, Figuren, und welche späteren Szenen lesen, was hier entsteht.
<!-- GEN:END -->
```

Sprache: Kartentext, Titel und Akten auf Deutsch; Zitate aus dem Spiel wörtlich auf Englisch. Spieltext selbst bleibt amerikanisches Englisch (`CLAUDE.md`).

## Werkzeuge im Überblick

| Befehl | Zweck |
|---|---|
| `node academy/tools/writing/brief.js …` | Briefing (siehe oben) |
| `node academy/tools/writing/state.js <figur> --day N` | Zustand einer Figur an Tag N |
| `node academy/tools/writing/sync.js [--check]` | Karten, Struktur, Akten aktualisieren / prüfen |
| `python3 academy/tools/dialect.py tobias\|maisie\|insel` | Mundart der britischen Figuren und der Inselmundart prüfen |
| `node academy/tools/names.js` | fest verdrahtete Ableitungen des Spielernamens finden |
| `node academy/tools/dump.js <szene…>` | Code-Szene als lesbares Drehbuch |
| `node academy/tools/flags.js <szene…>` | welche Flags eine Szene setzt/liest und wer sie sonst nutzt |
| `python3 academy/tools/knowledge_report.py --char <id> [--day N] [--open]` | Wissenskatalog einer Figur |
| `node academy/tools/talkplaces.js <tag> --all` | wo Figuren an einem Tag stehen |
