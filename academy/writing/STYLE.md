# Stilfibel der Kampagne „Pixel Academy“

> Pflichtlektüre für alle, die Spieltext schreiben (Story, Freetime, Nebenstränge), nach `README.md` und vor dem Briefing (`brief.js`).
> Ziel: Neue Szenen klingen wie die alten. Alle Regeln hier sind belegt: durch den Code (`academy/src/*.js`, Szenen-Id oder `datei:zeile`),
> die Bibel (`academy/pa-data.json`) oder Repo-Regeln (`CLAUDE.md`, Kopf von `05-helpers.js`). Vorrang bei Widersprüchen wie im README:
> `plot.CANON` > übrige Bibel > Code > diese Fibel.
>
> **Messbasis (Stand 8.12.2026):** 30 Referenzszenen (`ferry_prologue`, `lounge_first`, `ferry_nathan`, `chat_nathan`, `ferry_arrival`,
> `welcome_supper`, `first_night`, `placement_duel`, `or_hall`, `talk_*_day2`/`post_placement`, `tod_night`, `bf_light`, `bf_round`,
> `date_inya`, `nm_lanterns`, `mn_film`, `mn_dark_marit`, `ff_swim`, `umb_*`, `sf_lesson`, `tf_beach`, `freya_visit1`, `rl_start`,
> `row_mama`, `room_letter`) mit 720 Erzählzeilen, 1295 Sprechzeilen, 33 Gedanken, 99 Auswahlen. Zahlen unten stammen daraus,
> wenn nichts anderes steht. Lesen: `cd academy && node tools/dump.js <id>`.

## 0. Wie Text im Code aussieht

| Element | Form im Code | Anzeige |
|---|---|---|
| Erzählung | `{ text: "You take the gap between your roommates." }` | Textbox ohne Sprecher |
| Rede einer Figur | `{ say: "inya", text: "\"…Fine.\" A beat. \"That's better.\"" }` (Helfer `SAY`, `T`) | Porträt + Name/Alias |
| Rowans Rede | `{ say: "rowan", text: "\"…\"" }` (Helfer `ME`) | Rowan spricht |
| Gedanke | `{ think: "He wrote down when. Not what. When." }` (ohne Anführungszeichen) | Gedankenbox |
| Option | `{ text: "\"Who's your money on?\"", hint: "Keep it to yourself", steps: [ME("\"Who's your money on?\""), …] }` | Auswahl, Hinweis in `{…}` |
| Unbekannte Figur | Sprecher-`alias: "Girl with the bunny clip"`, im Text `[[inya|the girl with the bunny clip]]` | Beschreibung, bis `met_<id>` gilt |

Die Rede steht **im** Text in `\"…\"`; Begleitsätze stehen *nach* oder *zwischen* den Anführungszeichen in derselben Box.

## 1. Erzählstimme

**Person und Zeit.** Zweite Person, Präsens, für alles, was Rowan erlebt und tut (Bibel `rules.RULES`, NARRATION: „Second person,
present tense“; Prolog `intro.INTRO` und `ferry_prologue`, `10-10-ferry-deck.js:9`):

```
~ Salt on your lips. An engine thrumming somewhere under your shoes. You must have dozed off against the railing again.
```

Gewählte Handlungsoptionen werden in derselben Stimme ausgeführt: Option „Roll up your trousers and wade in beside her.“ →
„You wade in. It is warm, she is right.“ (`talk_freya_post_placement`).

**Distanz.** Ganz nah an Rowans Wahrnehmung, nie darüber hinaus (Bibel, IRON LAWS 1: „Rowan knows only what he perceives or is told“).
Figuren heißen so, wie Rowan sie kennt: vor `met_<id>` als Beschreibung (`[[gideon|a boy in white gloves]]`, Alias
„Boy in white gloves“), danach beim Vornamen, Lehrkräfte mit Titel + Nachname („Ms. Kirishima“, „Mr. Grieve“).

**Was der Erzähler über Rowan sagen darf.** Die Bibel (`cast.CAST.rowan.voice`): „The player writes every word Rowan says. The game
master only ever describes what others notice about him: he is dry, he observes before he speaks, and his hands give him away at a
table.“ Im Code heißt das:
- **Körper statt Gefühl:** Hände zittern, er wird rot, er lächelt an die Decke. „You put them on the table. They shake on the table.
  You put them in your lap. They shake in your lap.“ (`placement_duel`, `14-14-day1-commons.js:747`); „You read it twice. The second
  time, you have to stop partway and look at the ceiling fan for a moment.“ (`room_letter`).
- **Kleine Schlüsse aus Beobachtung** sind erlaubt, als Vermutung: „You suspect it is a record, and that nobody is timing it.“
  (`chat_nathan`, `31-deck-a.js:212`).
- **Nicht:** Meinungen, Entschlüsse oder Absichten, die der Spieler nicht gewählt hat.

**Länge der Erzählzeilen.** Median 134 Zeichen, 90 % unter 211: ein bis drei Sätze je Box. Kurze Hauptsätze, gern in Dreiergruppen
(„Three beds. Three trunks. One bare bulb that is, at last, switched off.“, `first_night`). Ein Satz kann allein eine Box tragen,
wenn er ein Umschlag ist: „Your hands begin to shake.“ (`14-14-day1-commons.js:745`).

**Gedanken (`think`).** Selten (etwa einer je Szene), kurz (Median 56 Zeichen), **Ich-Form, Präsens**, oft Fragmente; trocken,
selbstironisch, nie erklärend. In 230 von 261 eindeutigen Fällen in Ich-Form.
```
(think) Red jacket, gray collar. Competitive Play, and the bottom rung. Fine. I've started from lower.   (ferry_prologue)
(think) Day one. I'm still here. I didn't throw up.                                                     (first_night)
(think) He wrote down when. Not what. When.                                                             (umb_ghost_watch)
```

## 2. Dialog

**Form.** `"Rede." Begleitsatz. "Rede."` Begleitsätze sind kurz und sagen, *wie* (Tempo, Lautstärke, Blickrichtung) oder was die Figur
tut: „Flat. Sharp.“, „Not unkindly.“, „A beat.“, „Under her breath.“, „Without turning her head.“, „A long pause, for her.“
Kein „she said“ nach jeder Zeile; ein Sprechverb nur, wenn die Zeile in Erzählung eingebettet ist
(„Nathan's elbow arrives in your ribs a second too late to help. "You were SNORING," he whispers.“, `or_hall`).

**Länge und Rhythmus.** NPC-Zeilen: Median 84 Zeichen, 90 % unter 170. Viele Einwortzeilen und Fragmente; eine schlichte Antwort steht
allein (Bibel, PLAIN SPEECH: „[inya] "Fifty-five." is a complete line.“). Pingpong in kurzen Zeilen ist Hausrhythmus (`welcome_supper`):
```
RANA: "…Why."              ROWAN: "There's a seat."
RANA: "There's a hundred seats."   ROWAN: "Nineteen. I counted."
~ A very long pause. And then, very slightly, something moves in the corner of her mouth. It is not a smile. It is its cousin.
```

**Unterbrechungen und Zögern.** Gedankenstrich mit Leerzeichen für Abbruch („"Could be Ro—"“, „"I'm practically —"“ / „"Nope."“),
Auslassung immer als ein Zeichen `…` (1042 Belege; `...` nur einmal, s. Abschnitt 7), auch am Zeilenanfang für Zögern („"…I see it."“).

**Lautstärke und Betonung.** GROSSBUCHSTABEN für Lautstärke (Nathan, Hedda, Branden, Marit), `*kursiv*` für Betonung, `**fett**` fast nur
für Marits Ansagen. Die Sternchen zählen bei der Boxlänge nicht mit.

**Wie Figuren Rowan anreden** (aus den Referenzszenen; nicht wechseln): Nathan „Rowan!“, später „Wildcard“ (kein anderer Spitzname); Gideon „Mr. Vance“ (er redet alle mit Titel
an: „Miss Bell“, „Mr. Crowe“, „Professor Hale“; Spielgestalter 9.12.2026); Freya, Inya, Eberhart „Vance“; Fiona „Rowan Vance“ (sie benutzt Nachnamen: „Mr Counts“, „Miss Bell“ – Schreibweise s. Abschnitt 7);
Ms. Kirishima „Mr. Vance“; Jessica konstant „Mr. Vance“, „Rowan“ erst, wenn er sie darum bittet (`talk_jessica_name`, Flag `jessica_calls_rowan`, Helfer `JV(s)`; Spielgestalter 9.12.2026); Mama Odalys „mijo“; Ashton „old thing“; Tavita „bros“.

**Stimme je Figur.** Grundlage sind `voice` und die Akte (`characters/<id>/profile.md`). Jede Figur hat eine „RARE habit“, die laut Bibel
sparsam vorkommt, in den meisten Szenen gar nicht (Inya „Rude.“, Nathan „No offense“, Odalys „mijo“, Viktor „Mm.“,
Teobalt „Three things.“, Hedda greift zum Megafon). Bibel, VOICE: Signaturthema oder -spruch „at most ONCE in a scene“. **Auslegung des
Spielgestalters (8.12.2026):** In langen Szenen (Orientation-Rundgang, Placement-Nachmittag, Truth or Dare …) darf ein Tic wiederkehren,
wenn genug andere Zeilen dazwischen liegen (Richtwert: etwa 20 Boxen, die der Spieler tatsächlich sieht). Fassungen, die sich
ausschließen (verschiedene Optionen, Sieg/Niederlage, Ortsfassungen, Stufen), zählen nie gegeneinander.
An Tag 1 kennen sich die Figuren erst seit dem Morgen: Urteile über andere nur als erster Eindruck (`93-talk-g1.js`, Kopf).

**Textboxgrenze (hart).** Jede Box (Erzählung, Rede, Gedanke) passt in **4 Zeilen à 80 Zeichen mit Wortumbruch**; gemessen wird nach
Entfernen der `*`, jeder Zeilenumbruch `\n` beginnt eine neue Zeile (Referenz: 30-px-Text auf 1366×650 mit Porträt; `tools/check.js`
Zeile 30–33, `tools/boxlen.js`, `tools/splitbox.js`). Faustregel: höchstens ~300 Zeichen. `node tools/check.js <ids>` meldet Überlänge
als `LANG n Zeilen in <szene>` (Hinweis, kein Fehlercode); `node tools/splitbox.js -v` zeigt nur aktive Szenen, `--write` teilt an
Satzgrenzen. Optionstexte werden nicht gemessen, bleiben aber kurz (Abschnitt 3).

## 3. Antwortoptionen

**Form.** Gesprochene Optionen in Anführungszeichen, wortgleich als erste Zeile des Zweigs wiederholt (`ME(...)` bzw.
`{ say: "rowan", … }`). Handlungen ohne Anführungszeichen, als Imperativ mit Punkt: „Stay at the rail and watch the island come closer.“,
„Say nothing. Wait.“, „Put your hand on his shoulder.“ Gemischt ist erlaubt: „Feed her a line: "And the parrot is the real captain!"“.
Preise in Klammern: „Buy a skewer from Livvie. (2 Smug Coins)“ (`nm_lanterns`). Selten ein Prompt über der Auswahl
(„How do you introduce yourself?“, „Where do you sit?“, „Quick. Where?“).

**Länge und Anzahl.** Median 31 Zeichen, 90 % unter 61. Meist 2 oder 3 Optionen (42× zwei, 38× drei, 9× vier); mehr nur an Knoten
(`lounge_first` mit Bedingungen, Sitzplatzwahlen, Gesprächshüllen). Rowans Zeilen insgesamt: Median 34 Zeichen.

**Tonbreite.** Eine Auswahl bietet verschiedene Haltungen, nicht drei Varianten derselben. Muster (`talk_freya_post_placement`):
freundliche Frage („"How do you swim in it, if it's that warm?"“), neugierige Frage („"Where's home, then?"“), eine taktlose
(„"Ice queen of bungalow two, then."“ → „"No." Flat and immediate…“, −2), ein Necken, eine stumme Handlung. Fast jede Szene hat
- eine **Fehlgriff-Option** mit Folge: „"Nobody's hiding anything, Nathan. Don't be stupid."“ (`talk_nathan_day2`),
  „"Step aside. You're shaking. I'll handle him."“ (`lounge_first`, Inya −3), „"You're a lot, you know that?"“ (`mn_dark_marit`);
- eine **stille oder Rückzugsoption**: „Leave him to the board.“ (`talk_eberhart_day2`), „Keep walking.“ (`umb_rope`),
  „Stay out of it.“ (`mn_film`).

**Hinweise (`hint`).** Ein bis drei Wörter, großgeschrieben, ohne Punkt. Drei Sorten: Tonlage („Honest“, „Dry“, „Tease“, „Kind“,
„Cool“, „Cocky“, „Mild“, „Nudge“, „Loophole“, „Play along“), Wissensquelle („From the ferry“, „From the roll call“,
„You know them both“) oder Ziel („Side with Hedda“, „Keep his secret“, „Your roommates“). Mechanik-Hinweise („Trade“, „Gift“,
„Duel“, „Ranked“, „Card“) setzen die Hüllen selbst. Nur dort, wo der Ton nicht schon aus dem Wortlaut folgt (in den Referenzszenen
bei etwa jeder dritten Auswahl).

**Was Optionen nie tun:**
- Wissen voraussetzen, das Rowan nicht sicher hat (dann `when: (s) => KNOWS(s, "…")` oder Flag; README, Regel 2).
- Unbekannte beim Namen nennen (`[[id|Beschreibung]]` nutzen) oder eine zweite Vorstellung anbieten (`met_<id>`).
- Folgen verraten: Kein Hinweis nennt Zuneigung, Punkte oder Ausgang.
- Rowan Gefühle in langen Sätzen zuschreiben; die Option ist das, was er sagt oder tut, nicht was er empfindet.

**Was Rowan darüber hinaus sagen darf.** Im gewählten Zweig darf er ein, zwei kurze Nachsätze in derselben Haltung sprechen
(„"Hold on to it until we dock, and I'll owe you one."“, `ferry_nathan`). Ungewählt nur Reflexwörter: „"…Yeah."“, „"Sure."“,
„"…Night."“ (`first_night`), „"Noted."“ (`welcome_supper`). Rowans eigene Stimme: trocken, knapp, höflich, beobachtend
(„"Nineteen. I counted."“).

**Zuneigung.** `AFF(id, n, "why")` mit kurzem Grund aus Sicht der Figur („Asked her first“, „Called her ice queen“). Verteilung im Code:
+1 (1294×) und −1 (914×) sind die Regel, +2 häufig, ±3 selten, mehr praktisch nie. Freetime: meist +1, selten +2, Taktloses −1 bis −2
(`FREETIME.md`, Regel 5).

## 4. Humor und Stimmung

**Je Akt (Bibel `plot.ACTS[].mood`).** Geschrieben ist bisher nur Akt 1:
- **Akt 1, „Gray Collars“ (Tag 1–26):** „Sunlit, funny, a little salty. Arrival nerves, cheap food, warm people, first table duels with
  shaking hands.“ Dazu RULES 8: „THE FIRST ACT IS LIGHT. Before the events of Day 26 there is no dread, no foreshadowing of horror.“
- Akt 2 „The Morning After“: „The same sunny school with one note out of tune.“ Akt 3: „Wonder and fear in equal measure.“ Akt 4/5 sind
  offen. Wer dort schreibt, holt sich die Vorgabe aus der Bibel; der Grundton (Wärme, trockener Witz) bleibt.

**Humorlage.** Trocken, warm, nie gemein gegen Schwache. Die Pointe kommt durch Untertreibung, Wiederholung mit Dreh oder eine kleine
Korrektur hinterher, nicht durch Kalauer: „The third one is the fire.“, „It is not a smile. It is its cousin.“, „Nobody gets it all.
Nobody gets half.“ (`or_hall`). Tiere und Dinge reagieren trocken mit („A gull on the rail considers it and declines.“, `umb_rope`).
Laute Figuren (Nathan, Marit, Hedda) bekommen eine stille Kehrseite, die kurz durchscheint („Then, quick and ordinary, out of the side of
her mouth: "That was really kind, actually."“, `tod_night`).

### Tonanker je Szenenart

**Ankunft / erster Eindruck** – sinnlich, langsam, viel Raum, Rowan allein mit seinen Nerven (`ferry_prologue`, `ferry_arrival`):
```
~ An island. It is still far off, a gray smudge slowly deciding to become a cone, with a thin thread of smoke above it. Caldera Key. Pixel Academy.
~ The island has stopped being a picture. It has trees on it now.            (39-arrival.js:55)
(think) That's it. That's where I live now.
```

**Schulereignis** – präzise Erwachsene, Prozedur als Humor, Mitschüler mit Randbemerkungen (`placement_duel`, `or_hall`):
```
HANA: "It is not an examination. It is a measurement. Please be precise with your terminology and do not narrate your emotions."
ROX: "Sit." They sit. "Your legs are weak. Gym opens at seven." She sits down. It has taken forty seconds.      (50-orientation.js:742)
```

**Gemeinschaft / Mahlzeit** – viele Stimmen, je eine Zeile, Mama hält den Takt (`welcome_supper`):
```
~ Everyone sits. It takes four minutes, three arguments and one mild fire at the end of the table. A thin girl with a clipboard
  settles two of the arguments for a coin each. The third one is the fire.                                    (14-14-day1-commons.js:998)
ODALYS: "Nobody eats alone! Nobody skips breakfast! Quiet from ten! And if you are sad, you tell somebody!"
```

**Freetime-Smalltalk** – Lage zuerst, ein Tipp mit Uhrzeit, Persönliches nur als Option (`talk_eberhart_day2`, `FREETIME.md` Regel 6):
```
EBERHART: "The board has put me where the afternoon put me. Near the top of the bottom." He considers this. "It is a fair description."
EBERHART: "Orientation is at nine, in the Lecture Hall. It is a seven-minute walk. People will run it in four, and arrive out of breath,
          and be told the same things."
```

**Romantik / Flirt** – die Frau führt nach ihrem Profil, Necken über Rowans Verlegenheit, Einwilligung ausdrücklich, nichts explizit
(`freya_visit1`, `tod_night`, `date_inya`). Freyas Szenen sind leichtfüßig und flirty, kein Konsensdrama: auch was an ihrer Tür
schiefgeht, wird Komödie oder ein peinlicher Fehltritt, nie ein Tribunal (Spielgestalter 9.12.2026; `ff_door_fail`, `ff_dawn`):
```
FREYA: "And I want it on." She points her glass at you. "Somebody has come up my path, Hedda. I should like to watch him go red."
FREYA: "And so that nobody is surprised later: I flirt because it is fun, and I mean every word. I do not mean anything I have not said."
INYA: "Don't give me a way out. I hate a way out." She is already up on her knees in the sand.                  (42-truth-or-dare.js:673)
```

**Mysterium / Arc** – kurze Sätze, lange Pausen, Trauer statt Grusel, alles bleibt erklärbar (`umb_rope`, `umb_ghost_watch`, `umb_door`):
```
~ Dusk on the row. The sea has gone the color of pewter, and the porch lamps come on one by one down the boardwalk.   (57-arc1-rope.js:134)
VIKTOR: "Anyone here not afraid of heights," he says, to nobody, to the rope, "and bad at asking questions?"
TAVITA: "That's not a ghost." A sip. "Ghosts don't need matches."                                                  (58-arc1-inside.js:776)
VIKTOR: "I drew that." Very quietly. A pause. "I was nine. I sent it in a letter."                                 (59-arc1-door.js:420)
```

**Abend / Nacht** – gedämpft, gemütliche Stille, ein kleines Geständnis, der Witz wird sanft (`first_night`, `ff_swim`):
```
~ The row at night is a string of yellow windows. The surf breathes. The geckos chirp under the eaves.          (14-14-day1-commons.js:1433)
NATHAN: "The thing is, I'm scared all the time. Of everything. I just do it louder."
SUNNY: "Not in the dark. Not after drink. Not near me."                                                          (55-first-friday.js:647)
```

**Szenenschluss.** Die Szene endet an einem Punkt, an dem Rowan handeln kann, oft mit nächstem Termin oder offenem Abend: „The row is lit,
the night is young, and bungalow 7 will keep until you want it.“ (`welcome_supper`); „Supper is at six. Go and change your shirt.“
(`talk_freya_post_placement`). Abgänge brauchen ein Reaktionsfenster (Bibel, THE REACTION WINDOW): wer geht, *beginnt* zu gehen.

## 5. Wiederkehrende Mittel

- **Einstieg mit Uhrzeit und Ort**, ausgeschrieben: „A quarter to ten. The sand is still warm.“ (`tod_night`), „Six o'clock on the old
  customs yard“ (`nm_lanterns`), „Twenty to seven, and the cove behind the bungalow row is gray and glassy“ (`tf_beach`).
- **Zahlen in Wörtern** (Helfer `WORDS(n)`); Ziffern nur für Bungalow-, Zimmer- und Dome-Nummern und Anzeigen („bungalow 7“, „room 9“,
  „???: 99,980“). In 2048 Zeilen der Referenz haben nur 20 eine Ziffer.
- **Sinne, je einer pro Box:** Salz, Motorbrummen, Kaffee und warme Wolle, Brandung, Geckos, der Ventilator „on every fourth turn“,
  Boleros aus dem Radio. Wetter als Farbe des Himmels oder der Bucht (sparsam, s. Abschnitt 7).
- **Essen:** Mamas Eintopf, Kochbananen, Reis, Kakao, Zimtschnecken, Spieße. Essen ist Fürsorge (Odalys schiebt Livvie wortlos einen
  vierten Teller hin); bei Anni nie Witz, nie Zahlen (`05-helpers.js`, ANNI).
- **Kartenspiel:** Karten- und Decknamen **exakt** wie in `data/cards.json` bzw. Bibel („Fire Bomb“, „The Sacred Mirror“, Deck
  „Gather That Storm!“, Inyas „Hop & Pop“). Kartentypen und Seltenheiten großgeschrieben („three Heroes and their six starting
  Abilities“, „a Common“, „Storm Rare“). Duelle werden nie Zug für Zug erzählt (Bibel, DUELS); fremde Partien über das Bild des Decks:
  „{^freya} announced her deck before the first card … {^viktor} watches the snow pile up on his side“ (`47-placement-afternoon.js:652`).
  Danach eine kurze Reaktion: „Rana looks at the board for a very long time. It is, you realize, not a defeat. It is an autopsy.“
- **Running Gags** (sparsam; dieselbe Zählweise wie beim Tic oben): Nathans Lautstärke und sein EVIDENCE-Notizbuch; sein „friendly chainsaw“-Schnarchen;
  Tomis Wettbuch und „friend price“; Hedda zählt (Möwen, Motten, Schwimmer); Baylees „Yup.“; Mamas Löffel („TELL THE SPOON“); Viktors
  „Mm.“ und erfundene Kriminalfälle; Teobalts Rota; Fiona, die Nachnamen benutzt; Marits Ansage plus „ordinary voice“; Inyas Notizbuch.
- **Mechanik-Erklärungen** nur ausnahmsweise als Klammer-Erzählzeile („(Rally time: the clock moves forty minutes with each marble …)“,
  `97t-rally-teams.js:336`); sonst erklären Figuren in ihrer Stimme (Ms. Kirishima, Santángel, Imara).
- **Sparsam halten:** Vergleiche („as if“, „like a“, „the way …“). Bibel, NO SIMILES OF MANNER: „In a whole answer at most ONE comparison
  or metaphor of any kind“. Die Referenzszenen liegen bei etwa einem Vergleich auf zwölf Zeilen; mehr als einer je Box oder dasselbe
  Bild zweimal auf demselben Weg durch eine Szene ist zu viel.

**Wie Wiederholungen gezählt werden (Spielgestalter 8.12.2026).** Gezählt wird, was **ein Spieler auf einem Durchgang** tatsächlich
liest. Sich ausschließende Szenen und Dialogzweige (Optionen derselben Auswahl, Sieg/Niederlage, Fassungen je Stufe, Ort oder Partnerin,
Gespräche mit verschiedenen Figuren, von denen man nur eines führt) zählen **nicht** gegeneinander: Wenn fünf Zweige desselben Gesprächs
alle den Tee-Vergleich oder den Tic der Figur benutzen, ist das in Ordnung. Ein Fundstellen-Zählen mit `grep` ist darum nur ein erster
Hinweis; entscheidend ist, ob zwei Stellen auf demselben Weg liegen (`node tools/dump.js <id>` zeigt die Zweige eingerückt).

## 6. Harte Regeln (gebündelt)

1. **Amerikanische Schreibweise** in allen Kampagnentexten (color, gray, center, apologize, traveling, defense), außer in der Rede von
   Figuren, die **konsistent** einen britischen Dialekt sprechen: zurzeit Maisie, Tobias und Wilf (Spielgestalter 22.12.2026; README). Prüfen: `python3 academy/tools/us_spelling.py --dry` (`CLAUDE.md`; `05-helpers.js`,
   SCHREIBWEISE). Erzähltext über sie bleibt amerikanisch. Maisie und Tobias klingen **nie gleich** und teilen sich kein Merkmal
   (Spielgestalter 8.12.2026):
   - **Maisie:** breit, warm, ländlich-nördlich, redselig: „love“, „ta“, „aye“, „owt/nowt/summat“, „I were“, „me dad“, „champion“,
     „sound“, „an' all“, „mind“; Mundart-Apostrophe erlaubt („an'“).
   - **Tobias (Saltgate):** hart, städtisch, knapp: „you/we was“, „never“ für „didn't“, „ain't“, „them cards“, Subjekt weglassen;
     graft, grass, skint, mug, bent, dodgy, posh, mither, „dead easy“, cheers, „yeah?“, „son“ zu reichen Jungen. Jeder ganze Satz
     trägt mindestens ein, höchstens zwei Merkmale; ganze Wörter, keine Apostroph-Mundart. Einzelheiten: `characters/tobias/profile.md`.
   - **Wilf Kettering:** breites Yorkshire, gemächlich: „young'un“, „nowt“, „summat“, „I were“, „our Parsnip“, „and all“,
     „right good“. Er darf mit Maisie Wörter teilen, nie aber ihre Anreden („love“, „ta, love“) oder ihr Tempo.
   - **Inselmundart** (eigene, eigene Ausnahme; Spielgestalter 9.12.2026): Einheimische und Seeleute — Silas („island burr“), Captain
     Abel, Hob und Jory Penhallow (Cornwall), Finnian (irisch). Nur Satzbau und Wortwahl: Verneinung hinter dem Hilfsverb („I'll not“,
     „you'd not“), „have“ ohne „got“ („I've a right“, „I've three boats“), „the both of you“, „lad/lass“, „wee“, „folk“, „mark you“;
     Finnian „grand“, „jumper“, „Da/Mam“. Schreibweise bleibt **amerikanisch**. Nie Maisies („aye“, „love“ als Anrede, „owt“, „I were“,
     „, mind.“) oder Tobias' Merkmale. Umgekehrt tragen Maisie und Tobias nie den Insel-Satzbau („I'll not“, „it'll not“, „I've a …“,
     „the both of you“; Maisie: „I won't“, „I've got“; O-270).
   - Prüfen: `python3 academy/tools/dialect.py tobias`, `… maisie`, `… insel` (fremde Merkmale, amerikanische Wörter, Sätze ohne
     Merkmal). Akzente anderer Figuren (Freyas und Marits „northern lilt“, Catis Inselportugiesisch) zeigen sich in Wortwahl und
     Rhythmus, nicht in britischer Rechtschreibung.
2. **Kartentypen großgeschrieben**, wenn die Spielkarten gemeint sind: Hero/Heroes, Creature(s), Spell(s), Artifact(s),
   Ability/Abilities, Potion(s), Attack(s); das Verb „attack“ klein; „sea creature“ klein (`CLAUDE.md`).
3. **Abgänge:** Wer in einer Szene geht, verschwindet von der Bühne; die Engine erkennt es am Erzähltext (`cmpDepartures` in
   `src/_head.html`: „skips off round the side“, „The door bangs behind Hedda“). Geht jemand mit Rowan mit: kein Abgang, bei Fehlerkennung
   `stay: true`; nicht erkannter Abgang: `{ exit: "id" }` danach. Prüfen: `node academy/tools/exits.js`.
4. **Minderjährige:** Alle Studierenden sind volljährig außer Georgie (14) und Branden (etwa 10). Flirt, Romanze, Sex nur zwischen
   Erwachsenen; die beiden sind davon ganz ausgenommen, auch von Andeutungen und von Kleidung wie `swim`, `sleep`, `underwear`, `evening`
   bei Georgie (`system.NO_SKIN`); nie Einsätze und nie Geld mit ihnen. Georgie (ein Mädchen, she/her) darf um einen Kartenpreis
   spielen, den sie selbst vorher festlegt; die Szene sagt ausdrücklich, warum das kein Einsatz ist (`DP_ANNOUNCE`, `49-card-gifts.js`).
   Branden spielt auch um einen Kartenpreis, obwohl er es offiziell nicht darf; er pfeift auf die Regel (Spielgestalter
   22.12.2026; `05-helpers.js`, ALTER, DOWNTIME-PREISE). Die Welt schützt
   sie sichtbar: Baylee bringt Branden vor Truth or Dare zum Tower („"Grown-ups." / "I'm practically —" / "Nope."“, `42-truth-or-dare.js:292`).
5. **Intimität:** warm und sinnlich erlaubt, explizit nie: bei Sex Abblende mit einer Zeile, Einwilligung ausdrücklich, ein Nein wird sofort
   und freundlich angenommen (Bibel, INTIMACY; `41-freya-evenings.js:79`). Romanceable sind vorerst nur Inya, Marit, Fiona, Pippa (Truth or Dare, Tag 3) und Sunny als späte fünfte Option (Tag 20/21, nur ohne
   Route und ohne aktuelle Nächte mit Freya; `42c-sunny-route.js`).
6. **Akt-Grenzen:** `mustNotHint` des Akts ist hart (README, Regel 6). In Akt 1 u. a.: nichts über den Visitor, den Kometen als Bedrohung,
   die Sonde; kein bleibender Schaden an Figuren (kein Koma, keine Brüche, nichts mit Folgen) — Ohnmacht, Verstauchung, Schnitte und
   Besuche auf der Krankenstation sind erlaubt (Spielgestalter 9.12.2026; Ed und Viktor leben gefährlich); das Portal nie als Tatsache; nichts plainly
   Übernatürliches am Hook-Up Haunting bei Tag. Kein Vorzeichen, kein Abschied, keine besondere Zärtlichkeit um eine einzelne Figur vor
   Tag 26 (RULES 9, „THE ONE WHO GOES UP“). Host wird in der Nacht zu Tag 27 immer Rowans Romance-Partnerin (Route → Freya, sofern
   nicht beendet → höchste Affinität; `src/60v-visitor-host.js`, Bibel `plot.HOSTS._common.pick`); jede Romanze wird in Akt 1 als Romanze
   gespielt, ohne Hinweis darauf.
7. **Keine Erfindungen ohne Not:** keine namenlosen First-Years (RULES 7), keine neuen Mysterien oder Omen (RULES 2), kein zweites
   Kennenlernen, kein Wiedererzählen (README).
   **Keine erfundenen Randfiguren** (Spielgestalter 9.12.2026): Wer in einer Szene handelt oder gemeint ist, ist eine schon benannte
   Figur (kein „ein Erstsemester“, „ein Fischer“, „der Bauträger“). Braucht eine Szene jemand Neues, wird eine neue Hintergrundfigur
   angelegt: Name, feste Präsenz auf dem Campus oder in der Stadt, Deck und Dialoge (Geheimnisse und tiefe Szenen nicht nötig).
   Erstsemester werden auch so nie erfunden; die gibt es nur im Main-Cast.
   **Jedes Duell braucht eine Daseinsberechtigung** (Spielgestalter 9.12.2026): einen Grund in der Geschichte, warum genau hier
   gespielt wird (Prüfung, Einsatz, Wette mit Folgen, Probe, Ritual) und was am Ergebnis hängt. Ohne Grund kein Duell, keine Sonderregel
   nur der Abwechslung wegen. Story-Duelle, in denen der Spieler eine andere Figur spielt (`playAs`), vorher 10-mal CPU gegen CPU
   testen; gewinnt die gespielte Seite 0 von 10, ist das Matchup zu schwer.
   **Gameplay in längeren Szenen** (Spielgestalter 9.12.2026): Neben Duellen sind kleine Entscheidungsräume (mehr zu tun, als in
   die Zeit passt, mit Folgen am nächsten Tag) und Logik-Puzzles auf der Karte erwünscht; kein hartes Scheitern, sondern andere Folgen.
   **Suchen ist Knobeln, nicht Abholen** (Spielgestalter 10.12.2026): Muss etwas gefunden werden, gibt es keine „geh zu Punkt X“-
   Hinweise. Spuren kommen bruchstückhaft, teils übertrieben oder widersprüchlich, von benannten Figuren; erst ihre Verbindung ergibt
   Ort, Zeit und Bedingung, die der Spieler als Vermutung ansagt. Falsche Vermutungen kosten Zeit, nie die Quest.
   **Neue Dinge und Orte gibt es rückwirkend** (Spielgestalter 10.12.2026): Erfindet eine Szene oder Quest einen Gegenstand, ein Buch,
   eine Einrichtung oder einen Ort, wird er behandelt, als hätte es ihn immer gegeben: schon vorher erwähnt (Erzähltext, Freetime,
   Ambient), für andere Szenen, Quests und Dialoge nutzbar und als Sprite an seinem Platz sichtbar (Pixelart, Palette). Beim Bau zuerst
   Sprite, Platz und frühere Erwähnungen anlegen, dann die Szene, die ihn braucht.
8. **Lilia Mann** ist Woche 1–3 nicht auf der Insel (Turnier im Ausland, dann Eröffnungstour der Pro League; zurück Sonntagnacht Tag 21)
   und tritt erst bei ihrer Pflicht-Rekrutierung Tag 22–24 auf (`55e-captains-choice.js`, größter Auftritt von Akt 1): vorher Gesprächsstoff
   ja, Zeilen, Gesicht in der Menge, Platz im Publikum nein; höchstens ein leerer Stuhl („L. MANN“, `or_hall`). Von Rowan hört sie durch
   Saoirse (Bibel `saoirse.rowanFan`). Ab der Aufnahme (`team_pick`) ist Rowan im Battle Team.
9. **Downtime-Preise:** Jedes gewertete freiwillige Duell geht um einen greifbaren Preis (Tischpreis, Münzen, Karte, Pack, Gefallen);
   Einsätze klein und charaktertypisch (höchstens etwa zwanzig Münzen), Rowan zahlt nie, was er nicht hat; Geschenke von Figuren an Rowan
   sind Commons (`05-helpers.js`, DOWNTIME-PREISE, Belohnungen).
10. **Kartenstatus:** Ob eine Karte „forbidden“/gebannt ist, spielt keine Rolle; niemand bezieht sich darauf, weder im Text noch in Notizen
    (`05-helpers.js`, KARTENSTATUS).
11. **Figurenvorgaben des Autors** (`05-helpers.js`): Viktors Fälle immer erfunden, höchstens einer je Szene, nie in der Nähe seines
    Geheimnisses (keine Höhlen, keine verschwundenen Väter); Leonas Krimis mit echten Autorennamen, Knox ohne die fünfte Regel; Annis
    Essen nie als Witz; Gideons Schwarm zeigt sich nur darin, dass er Fiona nie ansieht; Branden gewinnt nie gegen Georgie.
12. **Wissen markieren:** jede Enthüllung mit `LEARN`/`TELL`/`WITNESS`, Kränkungen zwischen Figuren mit `FEEL` (`05-helpers.js`,
    NEUE SZENEN SCHREIBEN).
13. **Spielernamen:** Vor- und Nachname wählt der Spieler. „Rowan“/„Vance“ wörtlich schreiben (die Anzeige ersetzt sie, auch ROWAN,
    „Row-Row“, „Vance, R.“). Nie Initialen, Buchstabieren, Namensraten oder Spitznamen aus dem Namen fest verdrahten; dafür
    `PNAME`/`LNAME`/`INIT`/`NAMEGUESS` (`05-helpers.js`) in Text-Funktionen. Antwort-Optionen sind feste Strings: dort keine Ableitung.
    Prüfen: `node academy/tools/names.js`.
14. **Geld (Spielgestalter 10.12.2026):** Smug Coins (SC) gelten **nur auf der Insel** (Academy und Port Mulligan): „Mainland money is
    wallpaper out here“ (Tomi), und umgekehrt sind SC draußen Spielgeld. Geld auf dem Festland heißt generisch **„Bucks“** („forty Bucks“,
    „eight hundred Bucks for the rent“), nie SC, Dollar oder eine reale Währung. Wer Geld nach Hause schickt oder von dort bekommt, muss es
    umtauschen; das ist mühsam und kostet (Umtauschregel: Bibel bzw. `docs`-Planung, sobald entschieden). Ausnahme: Dex' Hauptbuch der
    Erstdruck-Verkäufe nennt Sammlerpreise der Welt draußen; dort ebenfalls „Bucks“ statt „dollars“.

## 7. Typische Drift-Fehler (belegt) und wie man sie vermeidet

1. **Gedanken in der Du-Form.** Rund 30 `think`-Zeilen sind Erzählung im falschen Kasten: „You are not sure you have ever been that brave.“
   (`31-deck-a.js:249`), „Four Smug Coins on your not existing.“ (`31-deck-a.js:55`), „You decide to hear it as goodbye.“
   (`31-deck-a.js:1317`), „You find you've put a hand up to your own collar…“ (`58-arc1-inside.js:476`). **Regel:** `think` = Ich-Form;
   was in der Du-Form steht, ist eine Erzählzeile (`text`).
2. **Sprecherbox, die mit Erzählung beginnt.** 452 Sprechzeilen fangen nicht mit der Rede an, gehäuft in `41-freya-evenings.js`:
   `FREYA: Freya laughs, loud and delighted, in the dark. "Traitor…"` (Zeile 192), `TRIXIE: The door bangs behind Hedda. Trixie hops off…`
   (Zeile 211) und der Eierwecker auf dem Fensterbrett als Freya-Zeile (Zeile 277). Das zeigt ein Porträt zu einer Handlung, die nicht die Figur
   betrifft. **Regel:** Sprecherbox beginnt mit `"`; reine Handlung oder Geräusch als eigene Erzählzeile davor. Ausnahme, sparsam:
   ein knapper Zuschreiber wie „From the window: "FREYA."“.
3. **Vergleichsdichte.** Referenz etwa 8 Vergleiche auf 100 Zeilen, aber `freya_visit1` und `rl_start` je 17, `ferry_arrival` 33
   („like somebody getting the washing in ahead of rain“, „like somebody checking the captain's arithmetic“, „like a waiter with a
   difficult cake“ in einem Abschnitt). Dateien über 12: `52b-mixer-dance.js`, `56-arc1-closed.js`, `93-talk-g6.js`. **Regel:** höchstens
   ein Vergleich je Box, nicht in jeder; lieber zeigen, was die Figur tut (Bibel, NO SIMILES OF MANNER).
4. **Abgegriffene Bilder.** „the color of a bruise“ viermal (`52-bonfire.js:120`, `58-arc1-inside.js:884`, `93-talk-g2.js:3834`,
   `93-talk-g6.js:884`), „the color of weak tea“ fünfmal, „a noise like a kettle“ sechsmal, Inyas „Flat as a table.“ sechsmal
   (`52b-mixer-dance.js:90`, `97t-rally-teams.js:260`, `93-talk-g1.js:3366/3398/3478`, `96-jobs_b.js:448`). Diese Zählung ist roh: ein
   Teil der Fundstellen liegt in sich ausschließenden Zweigen und ist damit unbedenklich (siehe „Wie Wiederholungen gezählt werden“).
   **Regel:** vor dem Schreiben `grep -rn "<bild>" academy/src`; ein Bild, das ein Spieler auf einem Durchgang schon mehrfach liest
   (verschiedene Szenen, die alle laufen können), ist verbraucht. Ein Inya-Tic wie „Flat as a table.“ gehört zur Figur und darf
   wiederkehren, nur nicht dicht hintereinander.
5. **Rowan spricht ungefragt mit Inhalt.** „"Bad sleep. And you?"“ (`44-teobalt-freddie.js:282`) und „"I think the plan is: five marbles,
   as fast as we can."“ (`97t-rally-teams.js:330`) legen ihm Haltung in den Mund, ohne Option. **Regel:** ungefragt nur Reflexwörter;
   alles mit Meinung oder Information wird eine Auswahl (notfalls mit nur zwei Optionen).
6. **Tic dicht hintereinander.** Ein Tic darf in einer Szene wiederkehren, wenn genug dazwischen liegt (etwa 20 gesehene Boxen) oder die
   Stellen in sich ausschließenden Zweigen stehen. Inya „I'll know“ in `date_inya` (`52b-mixer-dance.js:90` im Zweig, `:119` gut 25
   Zeilen später) ist damit in Ordnung. **Regel:** nicht zweimal in kurzem Abstand auf demselben Weg.
7. **Schreibweise, die `us_spelling.py` nicht fängt.** „Mr Vance“ (`33-lounge-a.js:1605`), „Mrs Fuentes“ (`14-14-day1-commons.js:110`),
   „Mr Counts“ (`42-truth-or-dare.js`, `43-sammy-fiona.js`): 53 Belege ohne Punkt gegen 475 mit. „liquorice“ (`41-freya-evenings.js:226`;
   amerikanisch „licorice“), „towards“ 48× gegen „toward“ 183×. Einmal `...` statt `…` (`58-arc1-inside.js:796`). **Regel:** „Mr.“, „Mrs.“,
   „Ms.“ mit Punkt, „toward“, „licorice“, immer `…`. „round“ statt „around“ ist dagegen Hausstil (auch im Beispiel aus `CLAUDE.md`).
8. **Rede mit Sprechverb in Rowans Box.** „"The captain's going to betray the cook," you whisper.“ (`54-movie-night.js:559`) mischt Rowans
   Rede und Erzählung. **Regel:** Rowans Box enthält nur seine Rede; „you whisper“ gehört in eine Erzählzeile davor.
9. **Überlange Box.** Aktiv derzeit eine (`50l-ladder.js:468`, geschlossenes Ladder-Modul). **Regel:** vor dem Commit
   `node tools/splitbox.js -v`.

### Checkliste „Klingt meine Szene richtig?“

1. Erzählung in der Du-Form, Präsens; Gedanken in der Ich-Form, kurz, etwa einer je Szene.
2. Jede Box ≤ 4 × 80 Zeichen; die meisten Erzählboxen ein bis drei Sätze, NPC-Zeilen meist unter 170 Zeichen.
3. Die Szene beginnt mit Uhrzeit/Ort und einem Sinneseindruck und endet dort, wo Rowan handeln kann.
4. Jede Sprecherbox beginnt mit `"`; Handlungen anderer stehen in eigenen Erzählzeilen.
5. Rowan sagt nur, was der Spieler gewählt hat, plus kurze Nachsätze in derselben Haltung oder Reflexwörter.
6. Jede Auswahl: meist 2–3 Optionen, verschiedene Haltungen, eine stille oder Rückzugsoption, wo sinnvoll ein Fehlgriff mit Folge.
7. Jede Figur klingt wie ihre `voice`; Signatur-Tic sparsam, nie zweimal kurz hintereinander auf demselben Weg; Anrede an Rowan wie gewohnt.
8. Höchstens ein Vergleich je Box, kein Bild, das der Spieler auf diesem Weg schon gelesen hat (Zweige zählen nicht gegeneinander); Pointe durch Untertreibung, nicht durch Kalauer.
9. Unbekannte als `[[id|Beschreibung]]`/Alias; keine zweite Vorstellung; kein Wiedererzählen; Neues mit `LEARN`/`TELL`/`FEEL`.
10. Akt-Stimmung und `mustNotHint` eingehalten; Akt 1 ohne Grusel, ohne Vorzeichen.
11. Georgie und Branden außerhalb von Flirt und Einsätzen; nichts Explizites; Kartennamen exakt, Kartentypen groß.
12. Laufen lassen: `node tools/check.js <ids>`, `node tools/splitbox.js -v`, `node tools/exits.js <ids>`,
    `python3 tools/us_spelling.py --dry` (im Ordner `academy/`).
