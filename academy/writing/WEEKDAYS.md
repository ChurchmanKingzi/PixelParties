# Der Wochentag: Aufwachen, Frühstück, freie Stunde, Unterricht, Mittagessen, Nachmittag

> Allgemeine Regel für **jeden Unterrichtstag (Montag bis Freitag)** der Kampagne. Sie gilt für alle, die Tagesszenen schreiben, und für den Code
> (`academy/src/46c-weekday.js`, geschlossenes Modul `STORY.weekday`). Beschlossen vom Spielgestalter am 14.12.2026.
> **Sondertage schlagen die Regel:** Wo ein Tag ein eigenes Ereignis hat (Orientation an Tag 2, das Date an Tag 5, Freshman Cup, Prüfungen,
> Rallye, Gründerfest …), gilt dessen Ablauf, und diese Datei nennt nur, welche Teile der Regel er übernimmt (Abschnitt 12).
> Wochenenden (Samstag, Sonntag) haben eigene Tage (Stadttag, Strandtag …) und fallen nicht unter diese Regel.

## 0. Ziel

Die Classmates (der Main-Cast) sollen **miteinander reden**, mehr Tiefe bekommen, und der Plot soll **gestrafft** werden. Der Vormittag ist darum
fast ganz Szene: Aufwachen, Frühstück, Unterricht, Mittagessen, Unterricht. Der Spieler trifft dabei laufend Entscheidungen, wird beiläufig an den
Stand der Dinge erinnert (nie stumpfes Exposition-Aufsagen) und ist ab dem frühen Nachmittag **frei**: Campus erkunden, Leute herausfordern,
Loot und Minigames. Die „freie Stunde“ vor dem Unterricht ist ein kleines Vorspiel dazu.

## 1. Zeitgerüst

| Zeit | Teil | Form |
|---|---|---|
| 07:00 | **Aufwachen** (`wake_<tag>`) | kleine Szene, innerer Monolog, oft Nathan und/oder Baylee |
| 07:10–07:45 | **Frühstück** in Bungalow 1 (`bf_<tag>`) | Pflicht, **richtige** Szene, viele Figuren, mindestens eine Wahl |
| 07:45–08:55 | **Freie Stunde** | frei laufen (nur Kerngebiet, Abschnitt 4), bis zu zwei Duelle |
| 08:55 | **Abholen** (`wd_pickup_<tag>`) | jemand holt Rowan ab, ohne Wahl (Woche 1) |
| 09:00–≈10:45 | **Unterricht 1** | Cutscene mit Wahlen und Minispielen |
| ≈11:00–12:15 | **Mittagessen in the Mess** | Cutscene mit **Platzwahl** (vier Tische) |
| 12:30–14:00 | **Unterricht 2** | wie Unterricht 1 |
| ab 14:00 | **Freier Nachmittag** | Absetzen am Unterrichtsort, Campus bis Spectral Point offen |

Der Unterricht hat zwei Stunden je Tag (Bibel `curriculum.TIMETABLE`: *Morning* und *Midday*); das Mittagessen liegt **zwischen** ihnen. Die zweite
Stunde beginnt darum um **12:30** (die Bibel nannte 11:30; die Texte der Figuren, die „half past eleven“ sagten, sind angepasst). Ab 14:00 gehört
der Tag dem Spieler („everything after two is one's own“, Bibel).

**Kanonische Namen:** Die Cafeteria heißt **the Mess** (Bibel: „The Mess (Central Cafeteria)“, Ort `cafeteria`). Nie „cafeteria“ im Spieltext.
Das Frühstück der Commons ist bei **Mama Odalys** (Bungalow 1, „Mama's“); wer nicht bei Mama isst, isst in the Mess.

## 2. Aufwachen (07:00)

* Der Übergang vom Abend zum Morgen ist **keine Blende mit Tageszahl**, sondern drei Stufen: (1) `bedtime` (Heimweg, Rückblick, Licht aus; schon vorhanden),
  (2) **Nachtstück** `night_rest` (schwarzer Schirm, ruhiges Schlafen, ein Traumsplitter oder ein innerer Gedanke zum Tag davor, zwei bis fünf Boxen),
  (3) erst dann die Titelkarte „DAY N“ (`fx: "daybreak"`) und die **Aufwachszene**.
* Die Aufwachszene ist **immer** eine kleine Szene (sechs bis zwölf Boxen): innerer Monolog (Gedanken in Ich-Form), Bezug auf gestern *oder* heute,
  gern **Nathan und/oder Baylee anwesend**, sodass der Monolog ein Gespräch wird. Rowan macht sich fertig (waschen, Hemd, Tasche), dann geht es zum
  Frühstück. Sie endet mit dem Weg zu Mamas Bungalow (`goto commons_kitchen`).
* Post (`STORY.post`), Wetter (`STORY.weather.wake`) und die Spuknacht-Folgen (`haunt_morning`) laufen **innerhalb** der Aufwachszene, nicht davor.
* Besondere Morgen (Teobalt und Freddie am Strand, `STORY.earlyWake`) behalten ihren frühen Wecker; Aufwachen vor 06:30 entfällt der Frühstückszwang
  nicht, das Frühstück rückt nur nach hinten.

## 3. Frühstück (07:10–07:45)

* **Pflicht** (Mamas Regel: „Nobody skips breakfast“), jeden Unterrichtstag, und eine **richtige Szene** wie das Abendessen an Tag 1: Mama Odalys im
  Mittelpunkt, der Tisch voller Stimmen. **Hier bekommt Odalys ihre Screentime.**
* **Besetzung:** alle Commons *in der Regel*; Ausnahmen sind erwünscht und erklärt (Baylee hat schon gegessen, weil er um halb fünf aufsteht, und hat
  zu tun; Viktor ist weg; Dmitri kommt zu spät; Rana nimmt den Teller mit). Besucher aus anderen Häusern, die sowieso gern bei den Commons sind
  (Freddie, Eloise, später weitere), kommen **hin und wieder** dazu.
* **Inhalt:** (a) neueste Ereignisse der letzten Tage, vor allem **gestern**; (b) Anstehendes heute und in naher Zukunft; (c) **Beziehungen** zwischen
  den Anwesenden und anderen (Verwandtschaft, Freundschaft, Feindschaft, Rivalität, Schwärmerei; romantisch, aber nicht nur); (d) Herausforderungen,
  persönliche Ziele, Wetten, Vorsätze. Der Spieler wird dabei beiläufig erinnert, **worum es gerade geht**, ohne dass alles aufgesagt wird.
* **Entscheidungen:** mindestens **eine**, gern mehrere (Wahl der Haltung, des Sitzplatzes, einer Frage, einer Wette). Folgen setzen Flags oder
  Zuneigung; spätere Szenen lesen sie.
* **Wiederholung ist verboten:** jedes Frühstück hat seinen eigenen Aufhänger („Thema des Tages“) und mindestens zwei Figuren in Nebenrollen, die
  gestern nicht im Vordergrund standen. Mamas Löffel, Nathans Lautstärke, Baylees „Yup.“ sind sparsame Konstanten, keine Pointen des Tages.
* Ende: Rowan hat bei Mama gegessen, und es ist **etwa Viertel vor acht**; die Szene lässt ihn vor Bungalow 1 oder auf der Reihe stehen
  (`goto commons_beach`) und sagt in einer Zeile, was jetzt bleibt („eine gute Stunde bis zur Glocke“).

## 4. Die freie Stunde (07:45–08:55)

* **Begehbar** (Kerngebiet): the Commons, South Walk, der Quad, der Rare-Hall-Bereich am Haupttor (Karte `gate`), die Great Arena (`campus_west`) und die
  Gebiete direkt dazwischen. **Nicht** begehbar: Spectral Point, Pool/Spa/Gym (`campus_sw`), die Werkstätten (`campus_east`), die Stadt, alles
  Weitere. Der Spieler sagt dazu einen Satz („Not before class“). Das Gelände verlassen ist nie möglich. Später sind Ausnahmen denkbar
  (Registry `STORY.weekday.freeHourOpen`).
* **Figuren:** Jeder Tag stellt die Figuren **anders** auf (Ortsplan je Wochentag, Abschnitt 8) und gibt ihnen in genau diesem Zeitfenster **eigene,
  einmalige Zeilen** (Gesprächsstufen `talk_<id>_<stufe>` mit Tagesschlüssel). Diese Stunde ist die Stunde der kleinen Begegnungen; sie braucht
  keine Pflichtszene.
* **Duelle:** bis zu **zwei** (jedes kostet die üblichen 30 Minuten). **Ab 08:30 lehnt jeder ab** („Class in half an hour. Ask me later.“). Ein
  Duell, das um 08:30 beginnt, **endet um 08:55** (die Uhr stoppt dort), statt 30 Minuten zu kosten. Keine Zeitaktion bringt die Uhr in der freien
  Stunde über 08:55 hinaus (`window.ppTimeClamp`).
* **Abholen um 08:55, egal wo Rowan steht** (innerhalb des Kerngebiets). Wer abholt, ist die Figur, die **situativ am besten passt**
  (Abschnitt 5).

## 5. Abholen (08:55)

* **Woche 1: Unterricht ist Pflicht.** Die Abholfigur nimmt Rowan **ohne Wahl** mit (Nathan „schleift“ ihn; eine Szene von sechs bis zehn Boxen, kein
  Dialogbaum). Tag 2 bis 4: **Nathan** (die engste Bezugsperson). Tag 5: **das Mädchen, mit dem Rowan ein Date hat**
  (`STORY.romance.route`), sonst wieder Nathan. Ab Woche 2 entscheidet die Story Tag für Tag (Eintrag in der Registry).
* **Ab Woche 2: Schwänzen ist möglich** (`STORY.weekday.mayCut`, ab Tag 8). Dann holt niemand ab, sondern Rowan bekommt um 08:55 einen inneren
  Monolog: „[Fach] is about to start. Should I go…?“ mit zwei Antworten. **Jede Einheit fragt neu:** Unterricht 1, das Mittagessen und Unterricht 2 sind
  getrennte Entscheidungen; wer die erste schwänzt, schwänzt die zweite nicht automatisch. Das Mittagessen fragt kurz vor seinem Beginn
  („Classes are almost over. Should I join the others in the Mess?“). Schwänzen hat Folgen (gezählte Fehlstunden, Aussagen der Figuren). **Wer
  schwänzt, hat einen fast leeren Campus** mit eigenen Dingen zu tun und zu erkunden (Brainstorming für Woche 2 steht aus; Haken im Modul:
  `STORY.weekday.cutTime`).

## 6. Unterricht (zwei Einheiten)

* **Form:** Eine Stunde läuft **komplett in Cutscenes mit Wahlen** und in **Minispielen**. Jede Stunde hat Lehrkraft, Raum, einen kleinen
  Stoffaufhänger aus der Bibel (`curriculum.COURSES[…].weeks`) und mindestens eine Wahl mit Folgen. Eine Stunde dauert 90 bis 105 Spielminuten.
* **Stand:** Für Tag 3 bis 5 sind die Stunden **Stubs** (kurze Szenen mit einer Wahl, Platz für die echte Stunde), bis sie der Reihe nach entworfen
  werden (eine zur Zeit, mit Mechanik). Schon geschriebene Stunden bleiben und werden nur eingehängt: Lore & History (Tag 3: `umb_rollcall`),
  Card Design Basics (Tag 5: `umb_design_class`).
* **Lore & History, Stunde 1 (Tag 3):** Plan und Regeln stehen in `README.md` („Unterricht, Lore & History“). Rahmen: `umb_rollcall` (Namensaufruf) → Ashdowns Einführung (Spiel, Liga, Academy) → die Monia-Geschichte als Visual Novel (Teil 2, folgt) → Glocke 10:30.
* **Stundenplan Woche 1** (Bibel `curriculum.TIMETABLE`):

| Tag | Unterricht 1 (09:00) | Unterricht 2 (12:30) |
|---|---|---|
| 3 Mi | Lore & History, Prof. Ashdown, Lecture Hall | Table Practicum, Coach Rox Delgado, Trial Domes |
| 4 Do | Tempo & Resource, Prof. Santángel, Lecture Hall | Rules & Judging, Ms. Kirishima, Classroom 2B |
| 5 Fr | Card Design Basics, Mr. Kaboom, Design Lab | Table Practicum, Coach Rox Delgado, Trial Domes |

* **Anwesende:** die Mitschülerinnen und Mitschüler *im Raum*, je nach Platzwahl der Stunde. Wer fehlt, fehlt aus einem Grund (Viktor schwänzt und
  das wird später gezählt).

## 7. Mittagessen (11:00–12:15, the Mess)

* Eine **in sich gekapselte Cutscene mit Platzwahl** (wie die Campus-Tour, `or_lunch`): jeden Tag **vier Plätze**, einer von jeder Sorte:
  1. **Nathan und Baylee** (immer),
  2. der **aktive Love Interest**, sofern es einen gibt (sonst ersetzt ein zweiter Commons-Tisch ihn),
  3. ein **wechselnder anderer Commons-Bungalow** (Tag 3: B2/B3, Tag 4: B4/B5/B6 …; nie zweimal in Folge derselbe),
  4. ein **Grüppchen aus Rare Hall und/oder Spectral Tower**.
* Das Mittagessen darf **jedes Mal etwas anderes sein**: Comedy, subtiles Foreshadowing, Charakterinteraktion, kleine Geheimnisse über Orte
  oder Figuren, Revue des Unterrichts, das Anteasern oder **Auslösen** einer Mini-Quest. Jede Tischszene hat mindestens eine Wahl und ein Detail,
  das der Spieler nur an *diesem* Tisch erfährt (damit sich die Wahl lohnt).
* Es wird Zeit gebucht (Tisch 45–60 Minuten); danach geht es **ohne Pause** zu Unterricht 2.

## 8. Der freie Nachmittag (ab 14:00) und der Abend

* Wenn die Cutscene der letzten Einheit endet, steht Rowan **auf der Karte am Unterrichtsort** (Lecture Hall, Classroom 2B, Trial Domes, Design Lab …;
  Regel „Endort“, Abschnitt 10). Die Classmates strömen um ihn herum aus dem Raum oder davon; je nach Lage **bleiben einzelne bei ihm** und sprechen ihn an
  (am Date-Tag das Date).
* **Offen** ist an Wochentagen **nur der Campus bis einschließlich Spectral Point** (`STORY.weekday.CAMPUS`). **Stadt und Weg dorthin sind an
  Wochentagen zu**, außer in der Rallye und bei Ausnahmen, die Sondertage oder Aufträge eintragen (`STORY.weekday.townOpen`: z. B. Friday Night Draft
  ab 18:00). Am Wochenende gilt das alte Staffelsystem (`zoneRule`).
* **Jede Figur braucht jeden Nachmittag einen eigenen Ablaufplan und frische Dialoge.**
  * Bewusst *nicht* jeden Tag neu: Figuren mit klarer Funktion (Zeynep am Stempeltisch, Camille in der Krankenstation, Kanzlerin Vicar im Büro). Sie dürfen
    fast jeden Tag am selben Ort stehen und Ähnliches sagen.
  * Alle anderen **wechseln den Ort von Tag zu Tag** (Plan in `academy/src/91-ambient.js`, später mit Wochentag-Schlüssel) und bekommen **frische Zeilen**:
    sie beziehen sich auf aktuelle Ereignisse, stellen Fragen, gratulieren, wenn Rowan mit jemandem zusammenkommt, kommentieren Duelle von heute.
  * Ziel: Die freie Phase soll sich **lebendig** anfühlen.
* **Tagespläne und laufende Figuren (gebaut, `academy/src/91s-schedule.js`, `STORY.sched`):** Pro Figur und Tag trägt man Abschnitte ein
  (`STORY.sched.set("inya", 4, [{ from: "14:30", to: "16:00", lid: "quad", spot: ["campus_core", 33, 30], walk: STORY.sched.loop([[28,29],[36,29],[36,33],[28,33]], { jog: true }) }])`).
  Der Abschnitt ist zugleich Aufenthaltsort und Gesprächsschlüssel: Er geht dem Bestandsplan vor, und die Figur spricht dort zuerst die einmalige
  Tages-Szene `sd_<figur>_<tag>_<slot>` (Slot = Beginn ohne Doppelpunkt, z. B. `sd_inya_4_1430`; ohne eigenen `slot` wird er so gebildet), danach wieder
  ihre Stufen-Szene. `walk` lässt die Figur laufen (`loop` im Kreis, `ping` hin und zurück, `once` einmal; `{ jog: true }` joggt; Engine `strollTick`,
  nur auf der Karte, auf der Rowan steht; sie hält an, solange er spricht oder ein Menü offen ist).
  Prüfen: `node academy/tools/sched.js --check` (Überlappungen, Orte, Unterrichtszeit, fehlende Tages-Szenen), `node academy/tools/sched.js <figur> 1-5`
  (wo steht die Figur wann; `*` = Tagesplan).

## 9. Tagesende

Wie bisher: Abendessen bei Mama (Abendregel `91-ambient.js`), freie Abende, Schlafen (`go_to_bed` → `sleep`). Die Nacht endet mit dem Nachtstück
(Abschnitt 2).

## 10. Allgemeine Regel: Eine Cutscene endet dort, wohin sie Rowan kanonisch gebracht hat

> Spielgestalter 14.12.2026: Am Ende einer Cutscene steht Rowan **immer** genau dort, wohin ihn die Cutscene kanonisch gebracht hat. Nach der
> Saoirse-Szene steht er z. B. direkt auf der Veranda von Bungalow 7; bisher blieb er dort, wo er vor der Szene war.

* **Neue Szenen** setzen den Endort mit `{ goto: "<ort>", travel: 0 }` als vorletzten Schritt **oder** mit dem Szeneneintrag `endAt: "<ort>"` (auch als
  Funktion `(s) => ort`; die Engine bucht dann am Ende `goto` ohne Zeit). Wer nach der Szene dort steht, wo sie stattfand, schreibt sie **nur** mit
  `endAt`, damit der Ort an einer Stelle steht und der Test ihn findet.
* **Der Ort ist der Ort der Geschichte (`lid`)** (`commons_beach` = Veranda/Reihe vor Bungalow 7, `lecture_hall`, `trial_dome`, `great_arena` …);
  die Karte setzt Rowan dann auf dessen Platz (`CMAP.goPlace`). Feinere Plätze: `{ mapTo: [karte, x, y] }`.
* Szenen, die an ihrem Auslöseort enden sollen, sagen das ausdrücklich: `endAt: "@stay"`.
* Prüfen: `node academy/tools/endloc.js` listet Szenen mit Hintergrund, aber ohne Endort (Altbestand wird nach und nach nachgezogen; neue Szenen müssen
  sauber sein).

## 11. Umsetzung (für Autorinnen und Autoren)

| Datei | Inhalt |
|---|---|
| `academy/src/46c-weekday.js` | **Geschlossenes Modul** `STORY.weekday`: Zeitgerüst, Registry, Gebietsregel, Zeitdeckel, Abholen, Orchestrierung, Schwänz-Haken |
| `academy/src/46d-wake.js` | Nachtstücke (`night_rest`) und Aufwachszenen (`wake_<tag>`) |
| `academy/src/46e-breakfast.js` | Frühstücke Tag 3–5 (Tag 2: `46-day2-breakfast.js`) |
| `academy/src/46f-classes.js` | Abholszenen und Unterrichts-Stubs |
| `academy/src/46g-lunch.js` | Mittagessen mit Platzwahl und Tischszenen |
| `academy/src/91s-schedule.js` | **Geschlossenes Modul** `STORY.sched`: Tagespläne je Figur und Abschnitt, laufende Figuren, Tages-Dialoge `sd_*` (Prüfung `academy/tools/sched.js`) |

Schnittstelle (Kurzfassung; Einzelheiten im Kopf von `46c-weekday.js`): `STORY.weekday.day(n, { wake, breakfast, pickup, classes: [{ scene, subject, room }, …],
lunch, end })` trägt einen Tag ein; Tage **ohne Eintrag** laufen unverändert (alter Morgen, kein Abholen), bis sie geschrieben sind. Flags je Tag:
`wd<tag>_breakfast`, `wd<tag>_c1`, `wd<tag>_lunch`, `wd<tag>_c2`.

## 12. Stand je Tag (Woche 1)

| Tag | Wochentag | Sonderfall | Stand |
|---|---|---|---|
| 1 | Mo | Ankunft | eigener Ablauf (Fähre, Placements, Abendessen) |
| 2 | Di | **Orientation**: Tafel, Saisoneröffnung, Orientation, Tour, Rallye | Aufwachen + Frühstück nach Regel, freie Stunde zwischen Frühstück und Tafel entfällt (Mamas Gang zum Quad), Mittag = Tour-Mittag (`or_lunch`) |
| 3 | Mi | Club Fair 14:30 (Stub), Truth or Dare 21:45 | alle Teile; Unterricht 1 = `umb_rollcall`, 2 = Table Practicum (Stub); Fionas Einladung läuft in der freien Stunde |
| 4 | Do | Mixer-Einladung, Saoirse-Herausforderung nachmittags | alle Teile (Stubs) |
| 5 | Fr | **Date und Mixer**: Abholen und Abholung nach dem Unterricht durch das Date | alle Teile; nach Unterricht 2 spricht das Date Rowan an, die Date-Szenen sind Stubs |
| 6, 7 | Sa, So | Wochenende | nicht Teil dieser Regel |
| ab 8 | | Woche 2: Schwänzen möglich | Registry-Einträge fehlen noch; Haken im Modul sind vorbereitet |

## 13. Offen

* Unterrichtsstunden **echt entwerfen** (eine zur Zeit, mit Mechaniken; Stubs ersetzen).
* Ortspläne und frische Zeilen der freien Stunde und der Nachmittage für **alle** Figuren (jeder Wochentag, jeder Tag).
* Tagespläne (`STORY.sched`) und Tages-Dialoge für die übrigen Abschnitte: Tag 2 abends ist geschrieben (`91u-plans-d2.js`, `93-talk-sd2*.js`); offen: Tag 3 (Morgen, Abend), Tag 4, Tag 5; Abschnitte nach dem Club Fair, Truth or Dare und der Geister-Szene erst, wenn diese Szenen stehen.
* Schwänzen: Inhalt des leeren Campus (Woche 2).
* Frühstücke, Mittage und Wachszenen ab Tag 6/8.
