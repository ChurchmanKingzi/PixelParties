# Hinweise für Agenten in diesem Repository

## Nicht ins Repository: Tests, Audits, Berichte, Dokumentation

Ins Git-Projekt gehört **nur, was zum Spiel selbst gehört** (Server, Client, `cards/`, `data/`, Bau-/Prüfskripte, `test/` für `npm test`, `bot/`, `skilltest/`, `deploy/`, `electron/`). **Niemals** committen: Niche-/Repro-Tests samt Harness (`docs/niche-tests/**`), alles unter `docs/`, Audit-Tabellen, Nacht-/Skilltest-Berichte, Markdown-Dokus/Briefs/Notizen (außer `CLAUDE.md`, `README.md`, `cards/effects/CARD_API.md` und dem Schreibsystem der Kampagne `academy/writing/**`), Berichtsdateien (`*.trail.json`, `*_report.csv`). Sie bleiben lokal beim Arbeitenden und sind per `.gitignore` ausgeschlossen — auch Subagenten und Worktrees halten sich daran (Ergebnisse in den Bericht, nicht ins Repo). Was für andere wichtig ist, gehört als Kommentar ins betroffene Kartenskript oder knapp in `cards/effects/CARD_API.md`.

## Werkzeug-Skripte (`scripts/`): Ordnerstruktur

Direkt in `scripts/` liegt nur `build.js` (Bundles) mit `vendor/`. Alles andere hat einen Ordner — neue Skripte kommen in den passenden:

* `checks/` — Wächter und Audits (`check-*.js`, `audit-*.js`) samt ihren Grundlinien (`*-baseline.json`, `n-player-allow.json`) und `globale-namen.js`.
* `codemods/` — Umschreib-Werkzeuge für Kartenskripte (`codemod-*.js`, `n-player-todo.js`, `add-requires-target.js`).
* `training/` — CPU-Training und -Auswertung (`train-*.js`, `retrain-all.js`, `ab-all.js`, `decision-channels.js`, Demo-Partien).
* `skilltest/` — Skill-Test-Lernen und -Auswertung (`skilltest-*.js`, `*-skilltest-legal.js`); End-to-End-Tests in `skilltest-e2e/`.
* `grafik/` — Kartenkunst, Kartengenerator-Sprites, Masken, Shop-Bretter, Cursor, Logo.
* `diagnose/` — `netbench.js`, `heapsnap-report.js`, `mail-test.js`.
* Themenordner wie bisher: `hart/`, `retro/`, `palette/`, `pixel-emoji/`, `title-pixel/`, `value/`, `booster/`, `music/`, `sfx/`, `i18n/`, `creature-animations/`, `hero-animations/` …

`test/scripts-verweise.test.js` prüft, dass jeder Verweis `scripts/<pfad>` (auch in Kommentaren und `CARD_API.md`) und jedes relative `require` in `scripts/` auf eine vorhandene Datei zeigt; nach einem Merge mit alten Pfaden nennt die Meldung den neuen Ort.

## Bugfixes: Fehlerbeschreibung für den Discord-Kanal (MoniaBot)

Der Bot postet nach jedem Deploy automatisch die Karten, deren Effekt-Skript (`cards/effects/*.js`) korrigiert wurde, in den Bugfix-Kanal.
**Wer einen Bug behebt, beschreibt ihn dafür in der Commit-Nachricht** – pro betroffener Karte (oder gemeinsamem Baustein `_…`) eine Zeile:

```
Bugfix-Note: <Kartenname oder _baustein> | <was genau schiefgelaufen ist, auf Englisch, ein bis zwei Sätze>
```

Beispiele:

```
Bugfix-Note: Fireball | Damage was dealt twice when the target had a shield.
Bugfix-Note: _alice-shared | Summons no longer stay on the board after their owner leaves.
```

* Schreibe es so, dass Spielerinnen und Spieler es verstehen (Auswirkung im Spiel, keine Code-Details); höchstens ca. 220 Zeichen.
* Bei einem Pull-Request mit mehreren Commits oder Squash-Merge müssen die Zeilen in der Nachricht stehen, die auf `main` landet.
* **Neue Karten, die noch nicht live sind:** Wer eine komplett neue Karte umsetzt und danach nachbessert (Troubleshooting vor dem Livegang), schreibt dafür **keine** `Bugfix-Note` – der Bot zeigt die Karte im Neue-Karten-Feed, nicht im Bugfix-Kanal (er ignoriert Karten, die seit dem zuletzt gemeldeten Stand neu in `data/cards.json` stehen, auch mit Note). Eine `Bugfix-Note` gehört nur zu Karten, die bereits live sind.
* **Balancing ist kein Bugfix:** Ändert sich der Eintrag einer Karte in `data/cards.json` (Effekttext, HP, Kosten …), zählt das als Balancing-Änderung
  und erscheint nur in den Patchnotes – auch wenn dabei das Skript angepasst wurde. Wurde dabei zusätzlich ein echter Fehler behoben
  (z. B. Skript passte nicht zum Kartentext), schreibe eine `Bugfix-Note` für diese Karte; dann erscheint sie auch im Bugfix-Kanal.
* Ohne `Bugfix-Note` erscheint die Karte trotzdem (erkannt am geänderten Skript), nur ohne Erklärung.
* **Reine Anpassung an eine NEUE Karte ist kein Bugfix:** Wird ein bestehendes Skript (oder ein gemeinsamer Baustein, auch `_engine`) nur geändert, damit es zu einer neuen Karte passt (neuer Engine-Vertrag, Wechselwirkung, Zielfilter für die neue Karte), schreibe pro betroffener Karte/Baustein eine Zeile
  `Bugfix-Skip: <Kartenname oder _baustein>` (optional `| Grund`) in die Commit-Nachricht – **keine** `Bugfix-Note`. Der Bot meldet die Änderung dieses Commits dann nicht im Bugfix-Kanal. Dasselbe gilt für Nachbesserungen an einer neuen Karte, die für Spieler noch nicht
  freigegeben ist, auch wenn sie schon in `data/cards.json` steht.
  * **Ein `Bugfix-Skip` unterdrückt nur die Änderung seines eigenen Commits.** Ändert ein anderer Commit im selben Bot-Zeitraum dasselbe Skript (bzw. denselben Baustein) inhaltlich ohne eigenen Skip, wird das Ziel trotzdem gemeldet; auch eine `Bugfix-Note` eines anderen Commits bleibt davon unberührt
    (der Skip hat **keinen** Vorrang vor Notes anderer Commits). Nur innerhalb EINES Commits gewinnt der Skip: Trägt ein Commit Note und Skip für dasselbe Ziel, entfällt die Note dieses Commits. Eine Karte, die nur über einen Baustein betroffen ist, unterdrückt der Commit mit `Bugfix-Skip: <Karte>` oder `Bugfix-Skip: <baustein>`.
    Die Zeilen gehören in die Nachricht des Commits, der die Änderung enthält (bei Squash-Merge in die Squash-Nachricht); Skip-Zeilen in der Nachricht eines reinen Merge-Commits wirken nicht, weil er keine eigene Änderung trägt.
  * **Eine zu Unrecht geschriebene `Bugfix-Note` lässt sich nicht mehr durch einen späteren Skip zurücknehmen.** Das Ziel erscheint dann im Bugfix-Kanal (der Bot zeigt eine Karte mit Note auch ohne erkannte Skript-Änderung) — im Zweifel die Meldung dort löschen; vor dem Merge lässt sich der Commit-Text noch korrigieren.
    Einen Skip also nur in dem Commit schreiben, der selbst kein Bugfix ist — nie in dem Commit, der den echten Fehler behebt.

## Kampagne „Pixel Academy“ (`academy/`): Ordnerstruktur

Wo was liegt (Stand 14.12.2026). Neue Dateien kommen in den passenden Ordner; **nie** eine zweite Kopie derselben Daten anlegen.

* `academy/src/` — Quelle des Spiels. Unterordner nach Thema: `core/` (Welt, Helfer, Engine, Brücke zum Spiel), `story/` (erzählte Szenen), `systems/` (geschlossene Module, mehrteilige in `systems/ladder/`, `systems/rally/`, `systems/gifts/`), `talk/` (Freetime, Ambient, Gesprächsrouten), `town/` (Stadt, Orte, Jobs, Läden), `quests/` (Figuren-Quests), `ui/` (Fenster und Anzeigen), `sprites/`, `generated/` (von Werkzeugen erzeugt, nie von Hand ändern). `_head.html`/`_tail.html` bleiben direkt in `src/`.
  * Die **Ladereihenfolge hängt nur am Dateinamen** (Nummern-Präfix), nicht am Ordner; Dateinamen sind über alle Ordner eindeutig (Fehler sonst). Verschieben zwischen Ordnern ändert am Spiel nichts. Alles außer den Szenen wird flach nach `public/academy/` ausgeliefert (`<script src="name.js">` bleibt gleich).
  * Werkzeuge finden Dateien **nur über `academy/tools/lib.js`** (`files`, `support`, `all`, `find(src, name)`) bzw. `academy/tools/srcpath.py` (`find`, `scene_files`, `all_files`), nie über feste Pfade wie `src/<datei>`.
  * **Quests:** Rahmen und Figuren-Quests (`70-quests.js`, `71-q-*.js`) liegen in `src/quests/`.
* `academy/data/decks/` — **einzige** Quelle fertiger Decklisten: `figures/` (Figuren mit eigener Liste), `magnus/`, `draft/` (Friday Night Draft), `rally/`, `singleton/` (Swap Night). Alle übrigen Figurendecks stehen in der Bibel (`pa-data.json`, `decks.DECKS`). `python3 academy/tools/decks.py academy/pa-data.json .` schreibt daraus `public/campaign/decks/academy_*.txt`, das Buddy-Regal und `academy-lines.json` (Duell-Sprüche aus `academy/data/duel-lines.json`) — dort nie von Hand ändern. Kartenprofile fürs Karten-Schenken (`addDeck`, `CG_DECKS`) müssen zur Deckdatei passen; `test/academy-decks.test.js` prüft alles.
* `academy/tools/` — Bau und Prüfung (`check.js`, `build-game.js`, `decks.py`, `knowledge.py`, `exits.js`, `pronouns.js`, `names.js`, `us_spelling.py`, `dialect.py`, `writing/`), daneben Grafik-Generatoren (Kleidung, Sprites, Karten: `*.py`, `town-sprites-*.js`, `mapgen/`). `export.js` entfällt (der frühere Export nach `public/campaign/scenes/academy/` war eine tote Kopie). Meldet ein Merge dort Konflikte (geändert/gelöscht), einfach `git rm -r public/campaign/scenes/academy` — der Ordner ist ignoriert.
* Bau-Kette (aus `academy/`): `node tools/check.js`, `python3 tools/knowledge.py`, `python3 tools/decks.py pa-data.json ..`, `node tools/build-game.js ..`, `node tools/writing/sync.js`, dann `npm test` im Wurzelverzeichnis.

## Kampagne „Pixel Academy“ (`academy/`): Schreibsystem

Wer Story-, Freetime- oder Figurentext der Kampagne schreibt oder ändert, arbeitet mit dem Schreibsystem `academy/writing/` (Einstieg: `academy/writing/README.md`). **Vor dem Schreiben** das Briefing ziehen und ganz lesen: `node academy/tools/writing/brief.js <karten-id>` (bzw. `--new …` / `--freetime <figur>`). **Danach** die Szenenkarte (`writing/scenes/…`) und die betroffenen Figurenakten (`writing/characters/<id>/profile.md`) von Hand nachziehen und `node academy/tools/writing/sync.js` laufen lassen. `npm test` (`test/academy-writing.test.js`) schlägt fehl, solange eine erzählte Szene keine Karte hat, ein erzeugter Block veraltet ist oder ein Handteil noch `TODO` enthält. Das gilt auch für reine Code-Änderungen an Szenen (Flags, Optionen): danach `sync.js`.

## Kampagne „Pixel Academy“ (`academy/`): amerikanische Schreibweise

Alle Kampagnentexte stehen in amerikanischer Schreibweise (color, apologize, center, gray …), außer in der Rede von Figuren mit ausdrücklich britischem Akzent: Maisie und Tobias. Die beiden sprechen deutlich verschiedene Mundarten (Maisie warm-ländlich: „love“, „aye“, „owt“, „I were“; Tobias hart-städtisch: „you was“, „never“ für „didn't“, „ain't“, „graft“, „skint“) und teilen sich kein Merkmal; jeder ganze Satz von Tobias trägt mindestens eines seiner Merkmale (`academy/writing/characters/tobias/profile.md`). Dritte, eigene Ausnahme ist die Inselmundart der Einheimischen und Seeleute (Silas, Abel, Hob, Jory, Finnian): nur Satzbau und Wortwahl („I'll not“, „I've a …“, „the both of you“), amerikanische Schreibweise, nie Maisies oder Tobias' Merkmale. Prüfen/nachziehen: `python3 academy/tools/us_spelling.py --dry` und `python3 academy/tools/dialect.py tobias` / `maisie` / `insel`.

Spielernamen: Rowans Vor- und Nachname wählt der Spieler. Texte schreiben „Rowan“ und „Vance“ wörtlich (die Anzeige ersetzt sie); Ableitungen (Initiale „R.“, Buchstabieren, Namensraten, Spitznamen) nie fest verdrahten, sondern `PNAME`/`LNAME`/`INIT`/`NAMEGUESS` aus `academy/src/05-helpers.js`. `npm test` prüft das (`node academy/tools/names.js`).

**Geschlossene Systeme** (Spielgestalter 8.12.2026: „Die Regel ‚System soll abgekapselt sein‘ soll für jedes in sich geschlossene System gelten“): Jedes in sich geschlossene System lebt in eigenen Dateien, beginnt mit einem Kopfblock „GESCHLOSSENES MODUL“ und bietet eine kleine Schnittstelle `STORY.<name>`. Story-Dateien müssen solche Module nicht lesen und benutzen nur die Schnittstelle; was ein Modul intern speichert (Flags, Vars), ist für andere Dateien höchstens lesbar und nur über die dokumentierten Namen. Neue Systeme genauso anlegen und hier eintragen:

* Ladder (geheime Stärke, NPC-Ranked, Herausforderungen, Schiedsrichter-Rotation): `50l-ladder.js`, `50l-ladder-lines.js` (Figurenzeilen), `50l-ladder-refs.js` (Schiedsrichter und ihre Zeilen), `99z-ladder-event.js` — `STORY.ladder.rank/line/my/board/booked`.
* Freyas Abende: `41-freya-evenings.js` — `STORY.freya.visits/nights/tier/slept/openSecret/friendsOnly/tonight`.
* Truth or Dare (Fionas Abend, Tag 3): `42-truth-or-dare.js` — `STORY.tod.day/invited/attended/skipped/tonight/route`; Routenwahl `STORY.romance` (`42b-romance-route.js`).
* Rallye: `97-rally.js`, `97a…97t` — `STORY.rally.done/live/rank/marbles/tokens`.
* Schlafenszeit (Heimweg, Nathan/Baylee, Tagesrückblick): `45b-bedtime.js` — Abende enden wie bisher mit `{ scene: "sleep" }`.
* Hook-Up Haunting (erstes Rätsel): `60-hookup-haunting.js` — `STORY.haunting.due/morning`.
* Abschied bei Zeitschwelle (Figur sagt tschüss und geht sichtbar weg, wenn ein Gespräch über ihre Zeit läuft): `92-farewell.js`, `92-farewell-lines.js` (Zeilen je Figur) — läuft von selbst; neue Figuren bekommen einen Eintrag in `92-farewell-lines.js`.
* Wetter: `weather.js` — `STORY.weather` (Sturm Tage vorher festlegen: `STORY.weather.book/unbook`).
* Nathans Beweisheft (Quest „The Evidence“: Zeilen sammeln, streichen, ordnen; zurückgegeben für Akt 2): `71-q-nathan-case.js` — `STORY.casebook.add/fix/cross/keep/order/returned`, `has/crossed/ordered/isReturned/cards/weak/strength/pages`.
* Figuren-Quests (Rahmen: Start bei 50 Zuneigung, eine zur Zeit, Warteschlange, Visitor-Sperre, KEIN Questlog oder sonstige Anzeige, Quest-Testhilfe im Entwicklermodus): `70-quests.js` — `STORY.quest.def/ready/active/running/done/stage/hosted/protects/blocked/list`, Schritte `QUEST.begin/stage/finish/fail`; Kalendertermine aus Story-Dateien über `window.ppDatesExtra`; Quests selbst in `71-q-<id>.js` (Bauregeln: `academy/writing/QUESTS.md`, „Bau einer Quest“).
* Name des Community-Sets und Mikotos vierte Spalte (Quest „Name a Set“; Chucks Aushang im Design Lab): `71-q-mikoto-set.js` — `STORY.setname.label/item/named/name/ask/self/bring/asked/col/count/total/full`, Werbetext `BLURB`; Anzeigestellen (Laden samt Werbetext, Release-Hinweis, Pockets, „Things you carry“, „Item found“, Booster im Spiel) nur über `PPCards.label`/`PPCards.packLabel` (`cards-ui.js`). Der Gegenstandsschlüssel bleibt „Community Pack“.
* Bay-Crossing-Tafel im Bootshaus (Quest „Forty Seconds“, Sunny): `71-q-sunny-board.js` — `STORY.crossing.lines/entry/write/read/fmt/words`.
* Inyas Kaninchen (Quest „Under the Bunk“: Apfelkiste unter dem Bett, Stall hinter Mamas Küche, Kräuterstellen auf der Wiese, Wildkaninchen in der Dämmerung, Mamas Bettwäsche-Runde): `71-q-inya-hutch.js` — `STORY.hutch.at/put/forage/herbs/use/picked/kind/round/roundText`.
* Pfarrgarten auf Church Hill (Sprite hinter dem Pfarrhaus, Stelle „The vicarage garden“, Topf und Blüte nach Sonnentagen; Quest „A Yellow Rose“): `71-q-ashton-garden.js` — `STORY.vicarage.GATE/pot/take/potted/open/taken/sun/bud/openDay/claim`.
* Tuttles Hof und das Kalb (Hühner, Pferch mit Lyta, Graben, Mühlenläden auf Mulligan Fields; Sperren der Sturmnacht; Treib-Rätsel aus Baylees Quest): `71-q-baylee-herd.js` — `STORY.herd.NIGHT/DO/FALL/HAY/LYTA/AFTER/setGate/play` (Schritte), `night/done/fell/hay/lyta/missing/torn/over/result/SPOT/GATES` (Abfragen).
* Six O'Clock Ding (Brandens Streich in der Quest „Under Sixteen“: vier Küchenwecker in der Rare Hall, Annis Werktagsrunde 17:00–17:45 als Fahrplan-Knobelei): `71-q-branden-ding.js` — `STORY.ding.arm/live/settle/result/last/roundOn/room/inside/armed/settled`.
* Eberharts Trainingsplan an der Hallenwand (Quest „The Regimen“: sein Blatt im Gymnasium, rückwirkend immer da; Abschrift mit Rowans Namen daneben, Bleistiftzeile nach genauer Kritik): `71-q-eberhart-plan.js` — `STORY.regimen.lines/pinned/amended/read/pin/amend`.
* Mondkalender (nur im Hintergrund, keine Anzeige): `moon.js` — `STORY.moon.phase/name/isFull/isNew/light/waxing/nextFull/nextNew/today/visible`.
* Buddy Decks (Regal im Campus Store, Kauf der Figurendecks): `buddy-decks.js` — `STORY.buddy.list/slots/stock/sold/open/buy`.
* Skills (ein ausgerüsteter Skill je Duell, Pockets › Skill): `skills.js` — `STORY.skills.grant/has/equipped/equip/duelFx/scout/list/open`; die Wirkungen rechnet der Server in `academy-skills.js` (Wurzelverzeichnis, `server.js` reicht `skillFx` durch).

Zeit (Spielgestalter 10.12.2026): Kleine Aktionen kosten keine Zeit. Vom Spieler angestoßene Szenen (Ansprechen, Objekte, Ortsaktionen; `playTalk` in `academy/src/_tail.html`) sammeln ihre kleinen pauschalen Gesprächszeiten (unter 10 Minuten) und rechnen am Ende nach Länge ab: bis 4 Zeilen nichts, bis 9 höchstens 1, bis 15 höchstens 2 Minuten, längere Pfade die geschriebene Zeit. Pauschal ist ein Zeitschritt mit `talk: true` (Gesprächsbausteine) oder ein reiner Zeitschritt am Zweigende nach Rede/Gedanke/Wahl (`timeKind` in `academy/src/_head.html`); lässt eine Szene ausdrücklich Zeit vergehen (Zeit mitten im Ablauf, nach einer Erzählzeile, an einer Zeile oder an einer Wahl), kostet sie voll, auch 5 Minuten. Neue Gesprächsbausteine tragen ihre Pauschalzeit als `{ talk: true, time: N }`. Shop-Themen (`hint: "Shop"`) und Szenen mit `free: true` (Schwarzes Brett) kosten nichts, Türen auch nicht. Zeit kosten Wege zwischen Außenkarten, Duelle, Drafts, Gameplay, Cutscenes, Ereignisse und Zeitschritte ab 10 Minuten.

Harte Schnitte räumen die Bühne: Tagesende, `fx: "daybreak"`, Ortswechsel bei Schwarzblende und Zeitsprünge ab vier Stunden entfernen alle Figuren (`clearStage` in `academy/src/_tail.html`); wer danach spricht oder per `show` auftritt, steht wieder da.

Abgänge: Wer in einer Szene geht, verschwindet von der Bühne (Porträt weg) — die Engine erkennt das selbst am Erzähltext („Trixie skips off round the side“, „The door bangs behind Hedda“, „the porch empties of roommates: …“; `cmpDepartures` in `academy/src/_head.html`). Geht jemand mit Rowan mit („sets off for the Terraces“), kein Abgang; wird trotzdem einer erkannt: `stay: true` an die Zeile. Nicht erkannter Abgang: `{ exit: "id" }` danach. Prüfen: `node academy/tools/exits.js`.

Kartentypen werden in Kampagnentexten immer großgeschrieben, wenn die Spielkarten gemeint sind: Hero/Heroes, Creature(s), Spell(s), Artifact(s), Ability/Abilities, Potion(s), Attack(s) (als Kartentyp; das Verb „attack“ bleibt klein). Nicht gemeint sind z. B. der Held eines Films oder eine „sea creature“.

## Grafik-Regel: Jede Animation und jedes Highlight ist Pixelart

Alles, was neu gezeichnet oder animiert wird (Karten-Flüge, Effekte, Zielmarkierungen, Highlights, Symbole), muss **Pixelart** sein – kein weicher Look:

* **Emojis und Text-Symbole** (🔥 ✓ ★ → …) kommen aus der Pixel-Emoji-Schrift (`public/fonts/pp-pixel-emoji.woff2`), nicht aus der System-Schrift. Wer ein **neues** Emoji in Text, Titel, Beschriftung oder Kartenskript verwendet, baut sie neu: `node scripts/pixel-emoji/scan.js && node scripts/pixel-emoji/extract.js && python3 scripts/pixel-emoji/build_font.py`. `npm test` schlägt fehl, solange ein Zeichen fehlt.
* **Keine** Weichzeichner-Schatten und -Scheine (`box-shadow`/`drop-shadow` mit Unschärfe), **keine** Drehungen oder stufenlosen Skalierungen von Kartenbildern, **keine** Glyphen/Emojis als Symbole, **keine** weichen Verläufe oder Alpha-Überblendungen.
* Stattdessen: harte Rahmen aus gestapelten `box-shadow: 0 0 0 Npx …`-Ringen, feste Farbpalette, Dithering (2×2-/Bayer-Raster) statt Alpha, Symbole als kleine Sprites (SVG mit `shape-rendering: crispEdges` bzw. Canvas, `image-rendering: pixelated`, ganzzahlig vergrößert), Bewegung in ganzen Pixeln im Bildtakt (~30 Bilder/s, `steps()`), Blinken per `steps(1)` statt weichem Pulsieren.
* Vorlagen: `BrackleCatapultCard` und `.potion-target-marked-red` (Brackle), die `sky_dig`-/`ppSalve`-Animationen in `public/app-board.jsx`, der Pixelierer in `public/app-shared.jsx` (`data-pp-px="aus"` für Grafik, die schon Pixelart ist).
* **Ton-Regel: Jede signifikante Animation und Bewegung braucht einen begleitenden Sound** (Spielgestalter 4.12.2026) — Aufbruch, Flug/Lauf, Aufprall/Landung, Auflösen, jeweils an ihren Bildzeitpunkten. Klänge liegen in `public/sounds/*.ogg` (per `rate`/`volume` umfärben, vorher dort nachsehen); Zonen-Animationen tragen sie in `ZONE_ANIM_SFX` (`public/app-shared.jsx`) ein, eigene Leinwand-Module (z. B. `app-fx-83.jsx`) rufen `window.playSFX(name, { dedupe: 0, category: null, delay })` selbst auf. Bewusst stumm nur mit Begründung. Nach dem Bau Klangliste im Test-Brett prüfen (`window.playSFX` mitschreiben).

* **Pixelgröße: Jede Animation hat die Standard-Pixelgröße der Heroes.** Die Rasterzelle eines Effekts (Leinwand, Partikel, Hammerköpfe, Ringe …) entspricht dem Hero-Pixel: Breite des `.hero-idle-canvas` geteilt durch die Frame-Breite des Sheets, gemessen am Hero des Ziels in seiner Reihe (ohne Hero: `2,8125 × --board-scale × Plane-Zoom`; die Pixelgröße der Heroes ist bewusst bei jedem Hero gleich und hängt nur von Gerät und Reihe ab). Rasterzelle `S = max(2, round(Hero-Pixel))`; nicht stufenlos skalieren (das verwischt und verletzt die Palette). Wird ein Held in eine Effekt-Leinwand gemalt (Quetschen, Tod), dann mit einer Zelle je Sprite-Pixel, damit sein Raster identisch bleibt. Eine feste Zelle von 3 px (ältere Effekte, `ppFx30Maler`) ist auf kleinen Bildschirmen und dem Handy gröber als die Heroes und gilt nicht mehr als Vorbild.

* **Vorgebackene Stylesheets:** Im Normalmodus lädt das Spiel `public/style.hart.css` / `style-skilltest.hart.css` — `style.css` mit schon angewandtem `pixel-hart.js` (spart ~100 ms Umwandlung je Spielstart, mehr auf dem Handy). Wer `style.css`, `style-skilltest.css`, `pixel-hart.js` oder die Palette ändert, backt neu: `node scripts/build.js` und danach `node scripts/hart/build-css.js` (braucht Playwright). `npm test` schlägt sonst fehl (`test/hart-css.test.js`); bis dahin liefert der Server die ungebackene Quelle aus (nie falsch, nur langsamer). Das Skript prüft die Fassung Regel für Regel gegen die Laufzeit-Pipeline.

## Farb-Regel: Alle Oberflächenfarben stammen aus der 256-Farben-Palette

Das Spiel hat eine feste Palette (`data/palette.json`, 8 Bit = höchstens 256 Farben). Ihre **Zentralfarben** sind die Farben der Karten-Elemente (Rahmen, Symbole, Ecken in `public/cardgen/sprites.png` und die Konstanten in `public/card-render.js`); dazu kommen Schattierungen davon und die Hauptfarben der Oberfläche. Kartenmotive, -rahmen und -symbole gehören dem Kartengestalter und werden **nicht** angefasst — sie sind die Quelle der Palette, nicht ihr Ziel.

* Jede **neue Farbe** in CSS/JSX/HTML (`#rrggbb`, `rgb()`, `hsl()` …) muss eine Palettenfarbe sein. `node scripts/palette/anwenden.js` setzt alle Farb-Literale auf die nächste Palettenfarbe (Lab-Abstand, Alpha bleibt); `npm test` schlägt fehl (`test/palette.test.js`), solange eine fremde Farbe im Quelltext steht. Am einfachsten: gleich eine Farbe aus `data/palette.json` nehmen.
* Farben, die erst **zur Laufzeit** entstehen (Spielerfarbe, Zufallspartikel, `hsl(${hue})`, Farben aus Kartenskripten), rastet `public/palette.js` ein (Stile, Canvas, SVG-Attribute). Die **Spielerfarbe** wird beim Speichern serverseitig auf die nächste Palettenfarbe gesetzt (`palette.js` im Wurzelverzeichnis, `snapHex`) und im Farbfeld des Profils live eingerastet.
* Die Palette selbst ändert man nur bewusst: `python3 scripts/palette/build_palette.py` (Gewichte der Oberfläche: `data/palette-ui-gewichte.json`), danach `node scripts/palette/anwenden.js` und `python3 scripts/pixel-emoji/build_font.py` (die Emoji-Schrift nutzt dieselben 256 Farben).
* **Feste Farben des Spielgestalters** stehen in `data/palette-fest.json` (z. B. die Farben der Gold-Münze). Sie kommen **exakt** in die Palette (`build_palette.py`, nie auf Nachbarfarben gerastet) und werden dort, wofür sie gedacht sind, unverändert verwendet — Gold im Spiel (Münze, Goldzahl, Gold-Zahlen im Duell) nutzt genau diese fünf Farben. Gibt der Gestalter ein Icon oder Farben vor, werden sie dort eingetragen und das Icon pixelgenau übernommen (die 🪙-Münze der Emoji-Schrift ist sein 12×12-Sprite).

* **Titelbild und Login-Kulisse sind vorgebackene Pixelart** (Raster 3 px, Bayer-Mischdither, Palette): `public/title.png`, `electron/assets/title.png` und `data/animated_screen/layers2/*.png` sind Ergebnisse von `python3 scripts/title-pixel/bake.py` — **nie von Hand ändern, zur Laufzeit wird nichts pixelisiert**. Die Originale liegen unter `scripts/title-pixel/originals/` (nicht ausgeliefert; das Skript liest nur von dort). Neue Grafik: Original dort ersetzen und neu backen.
* Nach **jeder Änderung an `data/palette.json`** (oder an Originalen/Skript) neu backen: `python3 scripts/title-pixel/bake.py` (wenige Sekunden); `npm test` schlägt sonst fehl (`test/title-pixel.test.js`, Stand-Hash in `scripts/title-pixel/stand.json`). Gebackene Bilder nie mit Glättung zeichnen (`image-rendering: pixelated`, `imageSmoothingEnabled = false`).

## Offene Baustellen (für andere Instanzen; erledigte Einträge löschen)

* **Foils werden von einer anderen Instanz komplett neu geschrieben. Wichtig zu beachten!** Der heutige Stand ist nur ein Zwischenstand der Performance-Arbeit (3.11.2026), kein Zielentwurf:
  * Sparkle-Funken und Foil-Staub laufen schon als EINE Canvas je Foil-Karte (`public/app-fx-35.jsx`, `window.PpFx35Foil`, Anbindung in `FoilOverlay` in `public/app-shared.jsx`; Rückfall auf die alten DOM-Funken bei `window.__ppFx35Alt`; greift nur in der Großansicht, mit aktiver Pixel-Pipeline, nicht im Retro-Modus und nicht im Handy-Profil). Rahmen-Ringe (`foilRahmen3/4`), Schimmer (`foilShimmerKlein`, `foilDiamondShimmerKlein`, `foilSchimmerWeg`), Gold-Schiller, `hand-bloom-pulse` und `pp-portraet-puls` laufen noch per CSS (zusammen ~150 ms Style/Paint je 4 s im Leerlauf).
  * **Dauer-Animationen kosten Hauptfaden-Zeit.** Jede laufende CSS-Animation löst im Takt einen Style-Neuaufbau aus; `pixel-anim.js` zwingt gebackene Animationen mit Skalierung per `scrollMarginTop` auf den Hauptfaden (der Compositor würde bilinear skalieren → Mischfarben, Palettenverstoß). Vor dem Foil-Umbau waren Foil/Sparkle ~85 % der Paint-Kosten im Leerlauf, die Hand-/Brett-Motes ~80 % der Style-Kosten (jetzt Canvas, `app-fx-34.jsx`). Darum: Dauerlauf-Optik als Canvas (eine Ebene je Karte/Schicht, 30-Hz-Takt `ppTaktRaf`, nur bei Bildwechsel zeichnen, nur wenn sichtbar via IntersectionObserver, Leinwand einmal anlegen und im Leerlauf aufwärmen), nicht als dutzende animierte Elemente.
  * **Kein Layout lesen im Takt, keine breiten `:has()`-/Nachfahren-Selektoren unter `body`/`.screen-full`.** Eine Regel `body:has(.x) .screen-full *` hatte jedes eingefügte Element mit Klasse zum Auslöser eines Style-Neuaufbaus des ganzen Baums gemacht (10–50 ms); sie hängt jetzt an `body[data-rotate-gate]`.
  * **Messung 3.11.2026 (Tutorial 7, Desktop-Leerlauf, CPU 6× gedrosselt, 8 s):** Die gesamte Paint-/Style-Last des Bretts (≈ 900 ms Paint + ≈ 900 ms UpdateLayoutTree, rund 22 % des Hauptfadens) kommt von den neun laufenden CSS-Animationen `foilRahmen3/4`, `foilShimmerKlein`, `foilDiamondShimmerKlein`, `foilSchimmerWeg`, `ppGoldSchiller(Icon)`, `hand-bloom-pulse` und `pp-portraet-puls`. Pausiert man genau diese, fallen Paint und Style auf 0; alle Canvas-Ebenen (Held-Sprites, Motes, Foil-Funken) zusammen ausgeblendet ändern daran nichts. Der Foil-Umbau ist also der größte verbleibende Hebel für das Onboarding auf schwachen Geräten — Dauer-Optik als Canvas, nicht als CSS-Animation.
  * **Handy-Profil nicht aufweichen:** `battle-lite` (`style.css`, `@media (pointer: coarse) and (max-height: 600px)`) schaltet Motes/Foil-Ebenen dort ab bzw. reduziert sie; der Leerlauf kostet dort nur ~25 ms/s. Foils dürfen das nicht wieder teurer machen.
  * **Messen als Verteilung (Median, p90, p99, MAX), auch direkt nach dem Laden** — einzelne 12–20-ms-Ausreißer (erstes Zeichnen in eine frisch eingehängte sichtbare Leinwand, erzwungenes Layout) sind genau die Ruckler, die sich summieren. Messvorlagen: CDP-Trace `devtools.timeline` (`UpdateLayoutTree`, `Paint`, `Layerize`), Leerlauf-Summe je 4 s auf dem Tutorial-7-Brett; Richtwert nach den Umbauten: Style ~68 ms, Paint ~60 ms, Layerize ~31 ms je 4 s, 17 laufende Animationen.
  * Die Konstanten in `app-fx-35.jsx` (`PP_FX35_MAX_BILDER`, `PP_FX35_MAX_DAUER`, Schwelle 400 px²) spiegeln die von `pixel-anim.js` (`globalMaxBilder`, `ditherMin`, `globalMaxDauer`); bei Änderungen dort mitziehen. Das Aussehen der bisherigen Foils (Funken-/Staub-Takt, Farben, Dichte) ist der Vergleichsmaßstab für den Neuentwurf; die Canvas-Fassung in `app-fx-35.jsx` kann als Vorlage dienen oder ersetzt werden.
