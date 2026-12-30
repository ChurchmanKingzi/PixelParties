---
id: georgie
kind: profile
---

# Georgie Santa — Profil

> Grundlage: Bibel `cast.CAST.georgie` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Georgie ist vierzehn, weit weg von zu Hause und wird als Kind geschrieben: klug auf eine einzige, blendende Weise und in allem anderen gewöhnlich. Am Kartentisch ist sie die stärkste Spielerin des Jahrgangs und spricht knapp und exakt; daneben ist sie scheu, leise und entschuldigt sich für fast alles. Verbissen ist sie nicht: Sie spielt nie, um jemanden zu zermalmen, sie kann nur nicht schlechter spielen, als sie sieht. Sie gewinnt, weil das eben passiert, wenn sie sich hinsetzt, und es ist ihr oft selbst unangenehm; das „Sorry.“ meint sie ernst. Sie fürchtet, die Leute seien nur wegen der Ergebnisse nett zu ihr. Ihr Bogen ist klein und wichtig: lernen, dass man sie behalten würde, auch wenn sie nie wieder gewinnt.

**Schutzregel (bindend):** kein Flirt, keine Sexualisierung, keine freizügige Kleidung, keine Einsätze (Satzung: unter sechzehn kein Pfand, `georgie_x_no_stakes`). Um einen **Preis** darf sie spielen (Spielgestalter 9.12.2026), aber nur mit ausdrücklicher Begründung im Text: Sie legt ihn selbst vorher fest und kann nichts verlieren, und sie erklärt den Unterschied genau („It isn't a stake … A prize is different.“, `DP_ANNOUNCE` in `src/systems/gifts/49-card-gifts.js`; ausführlich nur vor dem ersten Spiel, danach „Still not a stake“). Georgie ist ein **Mädchen** (she/her). Rowan ist für sie ein älterer Mitschüler, bestenfalls ein großer Bruder auf Zeit; Szenen mit ihr bleiben hell und kindgerecht.

## Stimme
- **Zwei Register.** Weg vom Tisch: sehr leise, zögernd, Sätze, die abbrechen („Is this seat — I can sit somewhere else. It's fine.“). Am Tisch und sobald es um Regeln geht: das Zögern verschwindet, kurze exakte Spielsprache ohne ein einziges „um“ („Whether you may respond to a response. You may. It resolves last in, first out.“, `talk_georgie_classes`). Den Wechsel immer sichtbar machen, oft mitten in einer Antwort.
- **Zusammenziehungen erlaubt** (Kindersprache, anders als Victoria): „it's“, „I'd“, „doesn't“. Keine Kraftwörter, kein Slang, kein Sarkasmus.
- **„Not cross; only exact.“** Wenn sie widerspricht, dann sachlich wie eine Regelauskunft („I'm fourteen. Small fry is for fish.“, „It isn't lonely. It's quiet.“). Der Erzähltext darf die Formel benutzen, aber nicht in jeder Szene.
- **Sie denkt laut über Wörter nach** (Verben, „halfway“, „good game“) und probiert sie leise aus, „the way she tries verbs“.
- **Ember spricht nicht selbst**, aber sie spricht für sie und über sie: „She's a fire type.“, „She's only polite to people she knows.“ Ember ist „she“ (Spielgestalter 10.12.2026). Privater Witz (Bibel, ab Friend): sie bewertet Puddings mit Embers Stimme auf einer Zehnerskala.
- **Tic (RARE, höchstens einmal je Szene, meist gar nicht):** „Sorry.“ nach einem Sieg, oft an den Rücken des Gegners.
- **Anrede:** „Rowan“ (beim ersten Mal „Rowan Vance“, aus dem Vorlesen auf dem Quad). Andere: „Jessica“, „Pippa“, „Branden“, „Thandi“/„Miss Thandi“, „Ms. Kirishima“, „Coach Delgado“, „Professor Ashdown“; die Kapitänin nur „the captain“.
- **Sie sagt nie:** etwas Prahlerisches ohne sofortige Einschränkung („That wasn't boasting.“), „I'm the best“, Schimpfwörter, etwas Gemeines über Gegner; sie fragt nie zuerst nach Hilfe, eher um Erlaubnis.

## Dialogproben
- Stranger, Begrüßung: "Oh. Hello. It isn't my bench. Ember's only keeping it warm."
- Friendly, Begrüßung: "Hello, Rowan." She moves Ember along by exactly one Ember. "There's room now."
- Friend, Begrüßung: "You came! I mean — hello. I saved the chair. The librarian says it's allowed if it's for a person."
- Trusted, Begrüßung: "I was hoping it'd be you. Can I tell you something that isn't about cards? It's only a little bit about cards."
- Ärger: "I'm not little. I'm fourteen. Those are different things, and one of them is a number."
- Verlegenheit: "Sorry. That came out too loud. Ember doesn't mind loud. I mind it for both of us."
- Freude: "Somebody asked me how, today. Not how old. How." She says it like a prize.
- Am Tisch: "Your turn three was wrong. Not bad. Wrong. Do you want to know why, or do you want it to stay a secret?"
- Über ihr Deck: "The eggs aren't slow. They're waiting. That's different. Ask any dragon."
- Wenn Rowan `georgie_8` kennt: "It's in the box with the others. That means it's safe. It doesn't mean I don't like it."
- Wenn Rowan `georgie_6` kennt (Donnerstag): "It's Thursday. If the ship's near a mast, there's a telegram by afternoon. I'm not waiting. I'm just near the mail window." (Spielgestalter 10.12.2026: Der Vater meldet sich nur per Funktelegramm über Catis Postschalter, nie per Telefon.)
- Wenn Rowan `georgie_5` kennt (nur Trusted): "If I stopped winning, would you still sit here? You don't have to say. I'd know anyway, from the chair."

## Geheimnisse
- **Mutter starb, als Georgie sieben war** (Bibel). Weiß auf der Insel vermutlich nur die Verwaltung; Pippa ahnt es. Nur Trusted, nur von ihr selbst, nie als Druckmittel oder Szene der Rührung; ein Satz, dann zurück zu etwas Kleinem.
- **Der Vater am Funk** (`georgie_6`): Fernfähren-Ingenieur im Norden, schickt donnerstags ein Funktelegramm an Catis Postschalter, wenn das Schiff nahe einem Mast ist (nie Telefon; Rowan lernt es auch im Ausflug der Quest „Ember's Wing“) (week2, ab Friend: `BONDV("georgie", 2)`; Bibel „once she is a Friend“). Er brachte ihr das Spiel über die Funkverbindung bei; es ist ihre gemeinsame Sprache. Dazu `georgie_x_anime` (eine Folge je Anruf, Drachen zählen doppelt; bisher nur über Bex gelernt) und `georgie_x_dad_says`.
- **Siege = Anrufe** (`georgie_5`, offen). Das tiefste Geheimnis, das sie selbst nicht als solches erkennt. Erst Trusted und dann nur als Frage, die sie stellt, nicht als Erklärung. Niemand „löst“ es in Akt 1.
- **Die Kiste mit geschenkten Karten** (`georgie_8`, offen). Sie spielt sie nie, damit sie nicht verloren gehen. Rowans Dragonegg-Fall (unten, Kontinuität) macht das brisant.
- **Noch nie eine Geburtstagsfeier mit Gleichaltrigen** (`georgie_7`, offen). Pippa und Jessica wissen es; Georgie selbst sagt es nicht. Ab Tag 25 sichtbar (Kalender `bday_georgie`, Tag 32).
- **Akt-2-Stoff (nicht in Akt 1):** ihre Beobachtung über „{H}“ (ab Tag 35), Albträume, der Besucher, Battle-Team-Reserve (Tryouts Tag 33/34). Kein Vorzeichen vor Tag 27.

## Wünsche und Ängste
- **Wunsch (Bibel):** so gut sein, dass ihr Vater stolz ist, und, ohne es zu wissen, Freunde haben, denen das egal ist. Belegte Kleinformen: „You didn't ask me anything about being good.“ (`talk_georgie_town`, +2), „Nobody asks how. They only ask how old I am.“
- **Neu (Vorschlag) `georgie_x_one_comet`:** einmal einen Kometen sehen (Astronomy Club, „There's a comet in the spring … I'll be fifteen.“); passt als stilles Langziel neben dem Vater.
- **Angst (Bibel):** verlieren und herausfinden, dass Verlieren genügte, damit die Leute aufhören, nett zu sein (`georgie_fear`; week2: „I think about that. I didn't know other people thought about it too.“).
- **Kleinere Ängste:** das Hineingehen, nicht das Duell; angestarrt werden; nach Dunkelheit allein zurückgehen; Erwachsene, die streiten; als Maskottchen hochgehalten werden.

## Stärken und Schwächen
- **Stärken:** liest Decks an den ersten Zügen ab; erklärt Spielzüge glasklar, wenn man fragt; höflich, ehrlich, genau; nimmt Zusagen ernst (Uhrzeiten, „twenty past“); beobachtet scharf.
- **Schwächen:** kann nicht um das Salz bitten; meldet sich nicht im Unterricht („It's very high, up there, a hand.“); im Fernunterricht drei Einheiten zurück, vor allem Sprachen (Vergangenheitsformen); nimmt Höflichkeiten wörtlich und Witze manchmal ernst.
- **Am Tisch (Kanon):** Placements 3–0 gegen Magnus, Gideon, Branden (Rang 107); Woche 2 Rang 64; Gauntlet der Rallye gegen Ashton gewonnen (`rl_finale`). Deck „Hatchery“ = Structure Deck: The Hatchery, Karte für Karte (Spielgestalter 30.12.2026): Elana, Rubin in der Mitte, Maho; Icy/Flaming/Shimmering Dragonegg, White Dragoneer (lässt das Ei im eigenen Zug schlüpfen, holt ein anderes; darum kommen ihre Drachen so früh), Green/Red Dragoneer, Black-Thorn und Blue-Ice Dragon, Grunge Harpyformer, Chain Lightning, Laser Volley, neun Destruction Magic, Alchemy mit Potions. Dass es ein Structure Deck ist, sagt bisher niemand im Text. Freshman Cup: Standardausgang Georgie siegt (Kalender), aber **ungeschrieben**; nichts als erzählt voraussetzen.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** höflich, leise, fragt um Erlaubnis; redet über Lage und Uhrzeiten (Board, Clubs, wer wo ist). Gute Optionen: still dabeisitzen, nach einem Spielzug fragen, ihr eine Alternative zum „sorry“ geben. Fehlgriffe: Alter/Größe necken (−1), Maskottchen/Ruhm (−1), Ember ohne Fragen anfassen (−1), „genius“ (−1).
- **Friendly (26–50):** sie hält ihm einen Platz frei, fragt ihn Verben ab. Neue Optionen: sich von ihr ein verlorenes Spiel erklären lassen (Ereignis `georgie_e2`), sie nach Dunkelheit zum Spectral-Eingang begleiten (zählt zu `georgie_e2`), ihr bei Sprachen helfen ohne vorzusagen.
- **Friend (51–75):** sie erzählt vom Vater (Donnerstag, `georgie_6`); Ember bewertet seine Züge (Bibel `georgie_e2`), die Pudding-Skala, kleine eigene Witze. Sie fragt ihn um Rat, was man zu Pippas Geburtstag schenkt (Tag 28) und ob ihre Karte „babyish“ ist. Option: ihr ein Ernstspiel als Geschenk anbieten (Kalender Tag 32).
- **Trusted (76–100):** sie sagt Dinge zuerst, auch Unangenehme; fragt, ob er bliebe, wenn sie verlöre. Rowan ist für sie „one of the people“ (Akt 2: `georgie_e3`). Keine Vertraulichkeit, die ein Erwachsener nicht auch sehen dürfte.

## Wissenstore
- `georgie_6` → weiß er es: Donnerstage bedeuten etwas; er fragt danach, ob das Schiff nahe einem Mast war (Option „Did the ship find a mast?“). Weiß er es nicht: „Thursday“ ist nur ein Tag.
- `georgie_8` → weiß er es: er versteht, warum sie sein Geschenk nie spielt, und verlangt es nicht. Weiß er es nicht: sie sagt nur „It's somewhere safe.“
- `georgie_7` → weiß er es (über Pippa/Jessica): er kann Pippa ab Tag 25 bei der Planung helfen. Weiß er es nicht: der Kalender sagt es ab Tag 25 ohnehin, aber ohne das Gewicht.
- `georgie_x_tell_me` → weiß er es: er sagt ihr ehrlich, was sie verpasst hat, auch das Schöne. Weiß er es nicht: „You didn't miss much“ bleibt ein Fehlgriff.
- `georgie_x_minds_walking_in` / `georgie_x_counts_steps` → weiß er es: vor dem Cup (Tag 19) Option „Want me to count with you? Fourteen, wasn't it?“ Weiß er es nicht: sie zählt allein.

## Kontinuität
- **Sicher erzählt:** Ember (`ferry_arrival`); Schritte zählen, bisher nur Hotels, Spectral (`ferry_docks`); das Board klappert ihren Namen zuerst, der ganze Quad dreht sich um, sie tritt hinter Jessica (`or_board`, Tag 2).
- **Möglich (Fähre, `ferry_pippa_georgie`, `meet_georgie`, `georgie_game`):** Taurolle, acht Riffles („seven is for fifty-two cards“), zwei U16-Titel, Feder von den Stufen ihres ersten großen Finales (Vater konnte nicht kommen), „Luck is variance. I don't wear variance.“, Turm-Suite mit fünf Türen, Fernunterricht, Pudding, Käsesandwiches, Branden („after the crossing“), Inya und der Saft, „the walking in“.
- **Feste Details:** Rang 107 (provisorisch, Tag 2), 64 auf dem ersten gedruckten Blatt (Tag 8); Bettzeit acht Uhr im Turm, Thandis grünes Buch (Einträge in Bleistift, „Café, with J. Montclair“); Mittag in der Bibliothek, Ember hat dort einen eigenen Stuhl; grüne Drachen-Hüllen vom Sleeve & Binder (eine Packung für Ember); Strohhut von Jessica (Tag 6), Strand mit Pippa (Tag 7); Astronomy Club mittwochs, Thandi kommt mit; Fionas Wachssiegel-Brief (ToD-Ausladung) aufbewahrt.
- **Akt-1-Termine:** Tag 9 Top Deck „ones to watch“; Tag 19/20 Freshman Cup (ungeschrieben); Tag 22 Study Groups (in der Probability-Gruppe mit Noor und Teobalt korrigiert sie den Antwortschlüssel); Tag 24 Sternwarte (`umb_star_fig`: zählt Sterne, „Four hundred and six“, grüner Satellit, Noor korrigiert; Pippa bringt sie den Turmweg hinunter); Tag 28 Pippas Geburtstag (handgemachte Karte, Angst, sie sei kindisch); Tag 32 ihr Geburtstag.
- **Entscheidungs-Flags, auf die Text reagieren MUSS:**
  - `beat_georgie` / Niederlage auf der Fähre (Revanche „Turn five is the good one“, `georgie_game_later`).
  - `georgie_gave_egg` und vor allem `gideon_has_georgie_egg`: Rowan hat ihre Lieblingskarte, die erste, die sie je verschenkt hat, bei Gideon als Einsatz verloren. Im Smalltalk (`93-talk-g4.js`) einmal: Gideon hat es ihr gezeigt; kein Vorwurf, „It's all right. Cards get lost. That's why I have the box.“ und „nice or sad … both“ (AFF −2, „Lost my egg“). Hat Rowan das Ei noch: „Is the egg still in your box? … Eggs like the dark.“ Offen: Rowan sagt es ihr vorher selbst (dann −1 statt −2).
  - `georgie_bench_promise` mit `pl_georgie_bench` (gehalten, +2 je Runde) bzw. `rowan_x_missed_georgie_bench` (nicht da gewesen; von ihr nie wieder erwähnt).
  - `georgie_rope_message` (Botschaft an Inya „the rope is free“), `chat_georgie_cold_1` (Rowans Verkaufsvorschlag im Feder-Gespräch kränkte sie).
- **Ungelesene Flags (Anknüpfung):** `chal_georgie_no`, `deck_remark_georgie`, `deck_skipped_georgie`, `georgie_game_asked`, `georgie_rope_message`, `pippa_georgie_sister`, `rel_branden_georgie`, `rel_georgie_inya`, `rel_pippa_georgie`, `rl_tm_georgie`.
- **Quest „Name a Set“ (Mikoto):** Lieblingskarte Shimmering Dragonegg; kein eigener Name, Ember würde Feuer darin wollen (`georgie_x_set_egg`).
- **Quest „Ember's Wing“ (71-q-georgie.js, Szenen `q_georgie_*`, Tag 8–96):** Embers linker Flügel riss am Ansatz, als er in der schweren, selbstschließenden Turmtür hängen blieb (Ember hing an Georgies Tasche an diesem Flügel); Georgie bat niemanden (`georgie_x_q_ember_torn`). Während Stufe 1 trägt sie Ember unter der zugeknöpften Strickjacke, die Hand flach darauf („She's resting.“). Auf „Would you like help?“ und Warten sagt sie selbst „Yes. Please.“ (`georgie_x_q_said_yes`); „Give her here“ gehorcht sie sofort und nimmt Ember zurück („No. Sorry.“). Rowan trug sie bei Thandi aus (Ember unterschrieb „E.“); in der Maison Topdeck Faden aus Tinkas grüner Reihe (Embers genaues Grün gibt es nicht; „Nearly is all right.“), Rowan zeichnete den Stichweg mit Kreide, Georgie nähte (`georgie_x_q_green`). Danach sitzt Ember wieder auf der Tischkante, der Saum ist grün. Am Donnerstag beantwortete sie das Telegramm des Vaters selbst und zahlte mit dem Geld der nächsten Woche MY FRIEND FIXED HER STOP: erstes Mal „friend“ (`georgie_x_q_friend`). Rowan hat ihre Zeichnung „FOR MY FRIEND“ (`georgie_x_q_drawing`). Satz von ihr: „You held the door.“ Verfallen oder den Ausflug zweimal verpasst: Thandi nähte Ember mit schwarzem Garn, nachdem sie gefragt hatte. Termine: Ausflug Di, Mi oder Fr um zwei, Telegramm donnerstags um Viertel vor fünf (bis halb fünf ist sie Pippas „Uhr“ in der Dunkelkammer).
- **Quest „The File“ (Gideon):** „Your turn three is usually wrong“ aus Rowans öffentlichen Replays (vierzig angesehen); nur wenn Rowan nie gegen sie gewonnen hat: „And you've never beaten me.“ Sie darf niemanden ins Terrassenbuch eintragen (erst ab sechzehn) und hat die Regel zweimal nach einer Lücke gelesen.

## Beziehungen
- **Pippa:** selbsternannte große Schwester seit der Taurolle (Brötchen, Sonnencreme, „allowed to win at the beach“); plant Georgies Geburtstag seit Wochen. Georgie macht Pippa die Karte zum 28. und hält sie für zu kindisch.
- **Jessica:** Suite nebenan; bürstet ihr morgens die Haare, steckt die Feder gerade, prüft Hausaufgaben, sagt ihr immer, wo sie ist („In case.“). „A lady is never in a hurry“ hat Georgie übernommen, ohne es zu verstehen.
- **Branden:** sie glaubt, er möge ihre Drachen; sie freut sich ehrlich über seinen Aufstieg (89). Dass er sie „Nemesis“ nennt, versteht sie als Kompliment an die Drachen.
- **Gideon:** höflich, „it feels like being laughed at“; „climbing like damp“ nimmt sie als Kompliment. Hat er ihr Ei, wird das Verhältnis kompliziert (s. Kontinuität).
- **Thandi, Anni:** Aufsicht im Turm (grünes Buch, Tür um zehn). **Noor:** korrigiert sie beim Sternezählen, sie mag das. **Victoria:** Stille beim Essen; Georgie findet sie „restful“.
- **Ashton:** brachte ihr die Krawatte bei, ist albern und höflich zu Ember; Rallye-Gauntlet gegen sie verloren.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 14 J. · **weiblich (she/her)** · CP · spectral S1 · Deck „Hatchery (Drago: dragons and eggs)“ · nicht romanceable

### Auftritte in erzählten Szenen (31)

- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 6 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 15:24 · `pl_r3_opponents` (spine/optional, 8 Zeilen) — Nach Runde 3 warten alle auf die Karten. Rowans letzter Gegner kommentiert das Spiel, Rana und Nathan nennen ihre Bilanzen, Inya kommt auf ihn zu. Nach den Ran…
- Tag 1 · `meet_georgie` (character/optional, 123 Zeilen) — Nach der Begegnung auf der Taurolle kann Rowan Georgie wieder besuchen, mit ihr spielen, ihr Drachen-Eier-Deck erraten und sie nach Feder, Händen, Turm-Suite, …
- Tag 1 · `meet_pippa` (character/optional, 5 Zeilen) — Nach der gemeinsamen Begegnung auf der Taurolle findet Rowan Pippa an Bord wieder beim Filmwechsel zwischen den Rettungsbootklampen; er kann den Objektivdeckel…
- Tag 1 · `ferry_pippa_georgie` (character/optional, 30 Zeilen) — Auf dem Vordeck sitzt ein kleines Mädchen mit Plüschdrachen und Deckbox auf einer Taurolle, umkreist von einer Fotografin: Rowan lernt Georgie Santa und Pippa …
- Tag 1 · `georgie_game` (character/skippable, 10 Zeilen) — Auf einem windgeschützten Stück Deck spielt Rowan ohne Einsatz gegen Georgie; mit den Karten in der Hand ist sie ruhig und sicher und liest sein Deck an den dr…
- Tag 2 12:30 · `or_lunch_tables` (spine/branch, 3 Zeilen) — Je nach Tischwahl erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan geht es um Tavita und Eds Umbra-Plan. Bei den Bungalows legt Hedda eine Petition gegen…
- Tag 2 · `rl_teammates` (spine/optional, 4 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 4 11:15 · `lunch_4_tables` (frame/branch, 5 Zeilen) — Bei Nathan und Baylee wird die Feuerregel geprüft: Hat Rowan am Vortag „alles“ versprochen, fordert Nathan es ein. Bei der Kandidatin aus Truth or Dare (oder o…
- Tag 8–75 14:00 · `q_georgie_start` (side/skippable, 4 Zeilen) — Auf der Spectral Terrace spielt Georgie eine Übungspartie gegen sich selbst und bietet Rowan die andere Seite an. Mitten im Spiel merkt Rowan, dass die Tischka…
- Tag 8–75 · `q_georgie_ask` (side/skippable, 21 Zeilen) — Rowan setzt drei Spuren zusammen: Jessica hat durch die Wand Weinen gehört, auf einem von Pippas Abzügen hängt Embers Flügel schief, und Georgie versteckt Embe…
- Tag 10–89 14:00 · `q_georgie_out` (side/skippable, 23 Zeilen) — Rowan trägt Georgie bei Thandi im grünen Buch aus; Ember unterschreibt mit „E.“. In der Maison Topdeck hält Rowan Garnrollen aus Tinkas grüner Reihe an Embers …
- Tag 11–96 16:45 · `q_georgie_wire` (side/skippable, 14 Zeilen) — Am Donnerstag kommt das Funktelegramm des Vaters an Catis Schalter: NOTHING ABOUT EMBER LAST WEEK, HOW IS SHE. Georgie schreibt die Antwort selbst, zählt die W…
- Tag 18 15:30 · `pippa_darkroom` (side/optional, 17 Zeilen) — Donnerstag, Pippas zwei Stunden in der Dunkelkammer des Fotoklubs (Schrank hinter der Pinnwand der Student Lounge). Georgie ist „die Uhr“ und sagt Belichtung, …
- Tag 20 14:00 · `cup_f8_a` (main/optional, 3 Zeilen) — Türen um 14:00, Rowan wartet im Tunnel, wo der Lärm am schlimmsten ist; Viertelfinale auf der Arena-Bühne (Duell = Spiel 1, Spiel 2 erzählt). Zuschauer wählen …
- Tag 20 16:40 · `cup_f8_c` (main/optional, 4 Zeilen) — Finale: Spiel 1 in Zug sechs verloren, weil Rowan den Counter hielt; Spiel 2 gewonnen; das Duell ist Spiel 3. Preisverleihung um 17:30. Gideon zerbricht im Gan…
- Tag 21–22 19:10 · `pippa_tower_walk` (side/optional, 9 Zeilen) — Pippa und Rowan bringen Georgie vor acht zum Spectral Tower. Unterwegs fragt Georgie ein Verb ab, an der Tür trägt Pippa sie selbst in Thandis grünes Buch ein,…
- Kurzauftritte (1–2 Zeilen): `ferry_docks`, `pl_r1_watch`, `pl_r2_opponents`, `pl_r2_watch`, `pl_r3_watch`, `rl_finale`, `or_tour_rare_tower_talks`, `pippa_golden_hour`, `q_mikoto_asks`, `cup_practice`, `cup_watch`, `cup_r2`, `cup_r4`, `umb_star_fig`

### Kennenlernen (`met_georgie`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_georgie` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `pippa_golden_hour` (Tag 4, „Golden Hour mit Pippa“), `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“), `pippa_darkroom` (Tag 18, „Die Dunkelkammer“), `pippa_tower_walk` (Tag 21–22, „Georgie heimbringen“), `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“), `cup_watch` (Tag 19, „Cup von außen“), `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“), `cup_f8_c` (Tag 20, „Finale und Preis“), Freetime georgie, `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)

### Was Rowan über Georgie Santa erfahren kann (80 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `georgie_habit` [habit] 'sorry' after winning — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht (chat_branden_1 || !branden_said_champion) && (chat_branden_2 || !FM…]; `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) [Option „Play her.“ › Niederlage]; `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „georgie_said_after“ › wenn met_branden&&!chat_georgie_4 › Option „"Has …]; `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [über isle_georgie › wenn nicht isle_georgie_done › wenn CHAL_PRE(s) && !!s.flag…]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; +14
- `georgie_x_anime` [hobby] She watches anime with her father while he is away on his long trips: the same episode, him on the ship, and his Thursday telegram says one line about it; anything with a dragon in it counts double. — *möglich*: Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"] === i › wenn nicht …]; Freetime bex [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k] › wenn nicht !!s.va…]
- `georgie_x_apologizes` [tic] She apologizes for almost everything, not only for winning. — *möglich*: `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [Option „"I do three and hope."“]; `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"I'll leave you in peace, Georgie. Thank you."“]
- `georgie_x_asks_permission` [habit] She asks permission for the smallest things, even to sit on a coil of rope. — *möglich*: `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa › Option „"It's the ship's rope. I think that makes it…]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn pg_from_pippa]; `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“)
- `georgie_x_astronomy` [hobby] She signed up for the Astronomy Club (clear Wednesday nights); Thandi will sign her out for it and come too. She has never seen a comet. — *möglich*: Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_x_beach_with_pippa` [relation] On Beach Day she went to the cove with Pippa, who put sun cream on her nose and told her it is allowed to win at the beach. — *möglich*: Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime georgie [wenn !(s.day === 7 && s.minutes < from) › wenn nicht !!s.flags[seen] && !!s.fla…]; Freetime anni [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_x_blushes` [tic] She goes red at the smallest thing. — *möglich*: `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [Option „"I do three and hope."“]
- `georgie_x_counts_steps` [tic] She counts her steps under her breath when she is nervous. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done › Option „"Mine's still to come. I'm trying not to…]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn georgie_bench_promise && !pl_georgie_bench]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [Option „"How was the walking in?"“ › wenn KNOWS(s, "georgie_x_minds_walking_in"…]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [Option „"You look like somebody who's just been let out of somewhere."“ › wenn …]; +1
- `georgie_x_dad_says` [family] Her dad talks her games through with her; he too says the White Dragoneers are why her dragons come so early. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht s.duels["ferry_georgie"]!=="won"]
- `georgie_x_dorm` [history] She lives in the Spectral Tower. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done]
- `georgie_x_eight_riffles` [habit] She always does eight riffles: seven is for fifty-two cards, and her deck has more. — *möglich*: `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“)
- `georgie_x_feather_story` [history] She picked up her dark-purple feather on the steps of the hall where she played her first big final, because nobody else wanted it. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „Ask about the feather in her hair.“ › wenn !chat_georgie_1]
- `georgie_x_fourteen` [body] She is fourteen, the youngest first-year. — *möglich*: `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn pg_from_pippa]
- `georgie_x_goes_still` [tic] When she is noticed she goes very still, like a small animal that has learned that moving gets you seen. — *möglich*: `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa]
- `georgie_x_hands_before` [tic] Her hands shake before a game, never during it. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"Your hands went dead still the second you had the cards. Mine don't. H…]
- `georgie_x_hides_behind_jessica` [relation] When the board clattered her name first, Georgie stepped behind Jessica; Jessica was honored to be the thing to hide behind. — *möglich*: `or_board` (Tag 2, „Die Ladder-Tafel klappert zum ersten Mal“) [wenn nicht s.minutes >= HM("07:50")]; `or_board` (Tag 2, „Die Ladder-Tafel klappert zum ersten Mal“) [wenn s.minutes >= HM("07:50") › wenn !!s.flags["met_" + id]]; Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_x_inya_regional` [relation] She played Inya at a regional once; Inya did not go easy on her and bought her a juice afterwards. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „Ask whether she knows Inya.“ › wenn met_inya&&!chat_georgie_5]
- `georgie_x_met_pippa` [relation] She met Pippa only at the harbor; Pippa asked to take her picture and simply stayed. — *möglich*: `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [Option „"Does she always tell people how old you are?"“]
- `georgie_x_never_gave_card` [history] Before Rowan she had never given anybody a card. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht s.duels["ferry_georgie"]!=="won" › Option „"Georgie, that's your fav…]
- `georgie_x_only_hotels` [history] Before the island she had only ever traveled to hotels. — *möglich*: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(met_georgie)]
- `georgie_x_q_friend` [about_rowan, tief] Answering her father's telegram herself at Cati's window, she paid next week's money for five more words: MY FRIEND FIXED HER STOP. It was the first time she called anyone her friend. — *möglich*: `q_georgie_wire` (Tag 11–96, „Ember's Wing IV – Fünfzehn Wörter“)
- `georgie_x_q_said_yes` [about_rowan, tief] When Rowan asked whether she would like help with Ember, and then waited instead of reaching for her, she said yes herself. 'Yes. Please.' — *möglich*: `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) [wenn nicht !!(s.flags || {})[k] › wenn nicht CLUES(s) === 0 || (!KNOWS_WING(s) …]
- `georgie_x_star_ceiling` [family] At home she had a whole ceiling of glow-in-the-dark stars. — **offen**
- `georgie_x_table` [skill] At a table her shyness vanishes; she plays in short, exact game language. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht plw1_georgie-magnus]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht plw2_georgie-gideon]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht plw3_georgie-branden]; `pippa_darkroom` (Tag 18, „Die Dunkelkammer“) [Option „"Can I do the next one?"“]
- `georgie_x_tower_suite` [history] She has a suite in the Tower with five doors, one of them a cupboard. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done]; `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"White and gold on your collar. That's the tower, isn't it?"“ › wenn !c…]
- `georgie_x_u16_champion` [skill] She has won the under-sixteen national title twice. — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht (chat_branden_1 || !branden_said_champion) && (chat_branden_2 || !FM…]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [Option „"Fourteen, and on this ship. You must be very good."“]
- `georgie_x_was_youngest` [history] She used to be the youngest everywhere she played. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „georgie_said_after“ › wenn met_branden&&!chat_georgie_4 › Option „"What…]
- `georgie_1` [trait] She won her first national junior title at eleven. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „Ask about the feather in her hair.“ › wenn !chat_georgie_1]
- `georgie_2` [trait] Her dragon plush is called Ember and sits on the table edge at every match. — *möglich*: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(met_georgie)]; `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done › Option „"Where does the dragon sit, while you pl…]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“); `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"White and gold on your collar. That's the tower, isn't it?"“ › wenn !c…]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the middle of …]; +6
- `georgie_3` [trait] She eats lunch in the library because the cafeteria is too loud. — *möglich*: `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“); Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_4` [trait] She does her ordinary school lessons by correspondence in the evenings and is behind in languages. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „Ask about her workbook.“ › wenn !chat_georgie_3]; Freetime georgie [wenn nicht !s.flags["met_" + id] › wenn at(id, s) === k]; Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_5` [trait] She is not trying to crush anyone: she cannot play worse than she sees, and how easily she wins embarrasses her. — **offen**
- `georgie_6` [trait] Her father is a long-haul ferry engineer on the northern routes; she counts the days between his telegrams. — *möglich*: `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“); Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_7` [trait] She has never had a birthday party with people her own age. — **offen**
- `georgie_8` [trait] She keeps every card anyone has ever given her in a separate box and never plays them, so they cannot be lost. — **offen**
- `georgie_9` [trait] Branden Sunflower has asked her for a game at every nationals since he was eight and has never beaten her; she always says sorry afterwards and has no idea that he minds. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht !pg_met › wenn met_branden && !chat_georgie_4 && !georgie_said_after]; `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „georgie_said_after“ › wenn met_branden&&!chat_georgie_4]
- `georgie_10` [trait] Talking to a camera is easy for her: it is people's eyes that make her freeze, and the little red light does not look back. — **offen**
- `georgie_11` [trait] Bex Calloway spent weeks trying to get her on the Top Deck, with arguments good and bad and a great deal of pudding, and she said yes mainly to make it stop. — **offen**
- `georgie_x_bedtime` [trait] Her bedtime in Spectral Tower is eight o'clock, and the junior warden enforces it. — *möglich*: `pippa_tower_walk` (Tag 21–22, „Georgie heimbringen“); Freetime thandi [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen] › Option „"What's…]; Freetime thandi [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen]]
- `georgie_x_expects_to_win` [trait] She expects to win ('it's just what happens') and worries that saying so sounds like boasting. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done › Option „"You could go round once. Nobody's stopp…]
- `georgie_x_hates_waiting` [trait] She finds waiting before a match the worst part, and counts her steps going in. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [über isle_georgie › wenn nicht isle_georgie_done › wenn CHAL_PRE(s) && !!s.flag…]
- `georgie_x_no_stakes` [trait] She is not allowed to bet: under sixteen, no stakes. A prize she sets herself and cannot lose is allowed, and she explains the difference exactly. — *möglich*: `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [Option „"Would you like a game, Georgie? Nothing riding on it, just for fun."“]
- `georgie_x_sharp_with_cards` [trait] With cards in her hands her shyness drops away and she turns clipped, exact and certain. — *möglich*: `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“); `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [Option „"Did you get that?" Ask Pippa, not her.“]
- `georgie_x_social_hard` [trait] The 'hello bits' are harder for her than any game, and she practices them. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht !pg_met › Option „"I was only saying hello."“ › wenn !georgie_hello_…]; `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"Your hands went dead still the second you had the cards. Mine don't. H…]
- `georgie_x_fiona_letter` [event] Fiona told her by wax-sealed letter, very nicely, that she could not come to Truth or Dare; Georgie has kept the letter. — *möglich*: `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); Freetime georgie [wenn !s.flags[seen] && !!s.flags["met_" + id]]; Freetime thandi [wenn !!s.flags["met_" + id] && !s.flags[seen]]
- `georgie_x_gave_egg` [event] After Rowan beat her on the ferry she gave him her favorite card, a Shimmering Dragonegg. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht s.duels["ferry_georgie"]!=="won"]
- `georgie_x_placement` [event] She went 3–0 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_final` (Tag 1, „Rangkarten“) [wenn PW(s) === 3]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); Freetime pippa [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; +2
- `georgie_x_placement_r1` [event] She beat Magnus in her first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- `georgie_x_placement_r2` [event] She beat Gideon in her second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `georgie_x_q_drawing` [event] She drew Ember for Rowan in green pencil, mended wing and all, and wrote underneath in capitals: NOTHING WRONG WITH HER. — *möglich*: `q_georgie_wire` (Tag 11–96, „Ember's Wing IV – Fünfzehn Wörter“)
- `georgie_x_q_ember_torn` [event] Ember's left wing tore at the seam where it joins her back when it caught in the Spectral Tower's heavy self-closing door; Ember was riding on Georgie's bag by that wing. Georgie asked nobody for help. — *möglich*: `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) [wenn nicht !!(s.flags || {})[k] › wenn nicht CLUES(s) === 0 || (!KNOWS_WING(s) …]
- `georgie_x_q_green` [event] Ember's wing was mended at Maison Topdeck with green thread from Tinka's wall: Rowan chalked the stitch path, Georgie sewed it. Tinka gave the thread for free. — *möglich*: `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“)
- `georgie_x_week1` [event] On the first printed sheet she was sixty-four. — *möglich*: Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_x_bottle_odds` [opinion] She worked out that a bottle spun on sand does not land evenly, so a game of Truth or Dare may look random without being a fair draw. — *möglich*: `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) [Option „"It felt fair. It picked who it picked."“]; `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) [Option „"You'd have spotted the favorite in two spins."“]
- `georgie_x_next_year` [opinion] She says Branden is very good and that she is looking forward to playing him next year. — **offen**
- `georgie_x_set_egg` [opinion] Favorite card: Shimmering Dragonegg, 'what you play when you have nothing. Then you have something.' She had no name; Ember would want a fire in it. — *möglich*: `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“)
- `georgie_x_tell_me` [opinion] She would rather be told what she missed than be told she missed nothing. — *möglich*: Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_x_thinks_branden_dragons` [opinion] She thinks Branden keeps asking her for games because he likes her dragons. — **offen**
- `georgie_want` [want, tief] To be good enough that her father is proud, and — she does not know this yet — to have friends who do not care if she is. — **offen**
- `georgie_fear` [fear, tief] Losing, and finding out that losing was all it took for people to stop being kind. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht s.duels["ferry_georgie"]!=="won"]
- `georgie_x_minds_walking_in` [fear] Before a duel she minds the walking in, not the game. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done]
- `georgie_like_1` [like] Being talked to normally, not as a celebrity or a baby — *möglich*: `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [Option „"Fourteen, and on this ship. You must be very good."“]; Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_like_2` [like] Help with language homework — *möglich*: `pippa_tower_walk` (Tag 21–22, „Georgie heimbringen“) [Option „"'Swam' on its own. 'Swum' needs a 'have' in front of it."“]; Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_like_3` [like] Quiet places — **offen**
- `georgie_like_4` [like] People who are polite to Ember — *möglich*: `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) [wenn nicht !!(s.flags || {})[k] › wenn nicht CLUES(s) === 0 || (!KNOWS_WING(s) …]
- `georgie_like_5` [like] Being asked to explain a line of play — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“); `pippa_darkroom` (Tag 18, „Die Dunkelkammer“) [Option „"Georgie, how does she know which ones are good?"“]; Freetime georgie [wenn !(s.day === 7 && s.minutes < from) › wenn nicht !!s.flags[seen] && !!s.fla…]
- `georgie_like_6` [like] Pudding — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „Ask about her workbook.“ › wenn !chat_georgie_3 › Option „"And when it …]
- `georgie_like_7` [like] Dragons, facts about dragons, drawings of dragons — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „Ask about her workbook.“ › wenn !chat_georgie_3 › Option „"And when it …]; Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime thandi [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen] › wenn s.minutes …]
- `georgie_like_8` [like] The little red light on a camera (once she has tried it) — **offen**
- `georgie_x_after_handshake` [like] Her favorite part of a tournament is after the last handshake, when everyone shares sandwiches. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"You've done all this before. Halls, finals. What's the best part of a …]; `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) [Option „Ask her what she's eating.“]
- `georgie_x_cheese_sandwiches` [like] Cheese sandwiches; egg goes warm, and never tuna in a hall. — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"You've done all this before. Halls, finals. What's the best part of a …]
- `georgie_dislike_1` [dislike] Being teased about her age or size — *möglich*: Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime georgie [wenn !(s.day === 7 && s.minutes < from) › wenn nicht !!s.flags[seen] && !!s.fla…]
- `georgie_dislike_2` [dislike] Loud rooms and crowds — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „Ask whether she knows Inya.“ › wenn met_inya&&!chat_georgie_5 › Option …]; Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_dislike_3` [dislike] Being used as a mascot — *möglich*: Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_dislike_4` [dislike] Adults arguing — **offen**
- `georgie_dislike_5` [dislike] Being left to walk back alone after dark — **offen**
- `georgie_dislike_6` [dislike] Anyone handling Ember without asking — *möglich*: `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"White and gold on your collar. That's the tower, isn't it?"“ › wenn !c…]; `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) [wenn nicht !!(s.flags || {})[k] › wenn nicht CLUES(s) === 0 || (!KNOWS_WING(s) …]; Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_x_stared_at` [dislike] She hates being stared at; when the board clattered her name first on day 2, the whole Quad turned round to look. — *möglich*: `or_board` (Tag 2, „Die Ladder-Tafel klappert zum ersten Mal“) [wenn nicht s.minutes >= HM("07:50")]; Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `georgie_secret` [secret, tief] Georgie is a child and is written as one: she is fourteen, far from home, clever in one narrow blinding way and ordinary in every other. She is never flirted with, never sexualized, never put in revealing clothes, and the cast closes ranks around her (Pippa as self-appointed big sister, Jessica from the suite next door, who tries to brush her hair flat every morning and pins her feather straight, Lilia as distant protector, Hana as the teacher who was once this child, Ashton as an unexpectedly decent older-brother figure, Mama Odalys with biscuits). Her mother died when she was seven; her father, loving and mostly at sea, taught her the game by ship's radio telegram, one move to a message, and it became the language they share. She is not hungry to win and never plays to crush anyone: the game is the language she shares with her father, and she cannot play it worse than she sees it any more than she could speak it badly. She wins because that is simply what happens when she sits down, it often embarrasses her, and the 'sorry' is meant. Her wound is the belief that she is a card-playing machine people are kind to on account of the results. Her contradiction: she will dismantle a twenty-two-year-old without blinking and then cannot ask for the salt. Private joke: she rates the cafeteria puddings out of ten in Ember's voice.
The dark turn is hard on her. She is observant in the way prodigies are, and by Day 35 she has noticed from a single casual game that '{H:full} is playing like {H:he} can see my hand, but {H:he} isn't cheating — {H:he}'s just already there.' {H=pippa?She tells nobody: Pippa was the one she told things to.|She tells Pippa, who thinks she is being modest.} Once the collapses begin she has nightmares and stops going out after dark; the adults and older students arrange, without telling her, that she is never alone. The Visitor finds her interesting ('small, and very clear'), plays her casually, sometimes LOSES to her, pays its small stakes at once and is quietly proud of her. A school by-law bars students under sixteen from any stake, the Visitor knows the by-laws and obeys them as it obeys everything, and it would itself refuse — lawfully — if anyone tried to push her into an ante duel. In most runs that keeps her safe. In a Pippa run it does not (author, 9.12.2026; HOSTS.pippa.victims): she challenges it herself under the Charter, which is older than the by-laws, to get her sister back. The cast, and Rowan if he has earned her trust, still make sure she is never alone with it. Around Day 33 she may sign herself up for the Battle Team's reserve slot, with Pippa walking her to the arena. Her arc is small and important: she learns that people would keep her if she never won again, and when it counts she contributes the one thing she really has — she can read the Visitor's lines and call them, for someone else to play.
THE TOP DECK (author, 16.12.2026): from week two Bex Calloway wants her on the stream and asks for weeks, starting with the worst possible word ('mascot') and working up through pudding, dragon-shaped microphone covers and better arguments. Georgie says yes in week three mainly so that it will stop, and finds on air that she can talk: it was never the voices or the numbers, it was people's eyes, and a camera has none. Calling a game into a lens, with Ember beside her and Bex not looking at her, she is fluent, exact and quietly funny. It is the first thing that is hers and not a result, and she asks, very quietly, whether she can come back. — **offen**
- `georgie_deck` [deck] Plays Hatchery (Drago: dragons and eggs). — *möglich*: `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“) [wenn nicht !f(s) › wenn nicht !f(s)]; `cup_f8_c` (Tag 20, „Finale und Preis“) [wenn nicht !f(s) › wenn nicht !f(s)]

### Was Georgie Santa über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done › wenn !met_georgie]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht ship_knows_wildcard › Option „"Vance. Rowan Vance."“]; +1
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht ship_knows_wildcard › Option „"Just Rowan will do for a ca…]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- `rowan_x_plays_online` He knows most decks from playing against them online, never from across a real table. — `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- `rowan_deck` Plays Gather That Storm!. — `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“); `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) [Option „Play her.“]; `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“) [wenn nicht !f(s) › wenn nicht !f(s)]; `cup_f8_c` (Tag 20, „Finale und Preis“) [wenn nicht !f(s) › wenn nicht !f(s)]
- `rowan_x_slept_on_deck` He spent the night of the crossing out on deck, asleep against the rail and on the bench under the lifeboat. — `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa › Option „"Sit wherever you like. I spent th…]
- `rowan_x_checks_pocket` He keeps touching the deck in his pocket, as if checking it is still there. — `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“)
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [Option „"I've never shuffled for a real game in my life. Online, the …]; `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"Your hands went dead still the second you had the cards. Min…]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) [Option „Play her.“]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"Your hands went dead still the second you had the cards. Min…]
- `rowan_x_commons` He is housed in the Commons, the gray-collar dorm on the beach. — `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"White and gold on your collar. That's the tower, isn't it?"“…]
- `rowan_x_covered_branden` He backed up Branden's lifebuoy 'exercise' in front of the captain: eleven seconds, he said. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]
- `rowan_x_photographed_pippa` He took Pippa's own photograph with her camera as the island arrived. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]
- `rowan_x_georgie_bench` He kept his promise and sat at the side of the bench while Georgie played her placements. — `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht plw1_georgie-magnus › wenn georgie_bench_promise && !pl_ge…]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn plw1_georgie-magnus › wenn georgie_bench_promise && !pl_georgie_…]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht plw2_georgie-gideon › wenn georgie_bench_promise && !pl_ge…]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn plw2_georgie-gideon › wenn georgie_bench_promise && !pl_georgie_…]; +3
- `rowan_x_missed_georgie_bench` He promised Georgie to sit at the side of the bench during her placements, and wasn't there. — `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn georgie_bench_promise && !pl_georgie_bench]
- `rowan_x_cup_final` Rowan reached the final of the Freshman Cup. — `cup_f8_b` (Tag 20, „Halbfinale“) [wenn nicht !f(s) › wenn DU(s, "cup_sf")]
- `rowan_x_cup_won` Rowan won the Freshman Cup; his name is to be painted on the arena wall. — `cup_f8_c` (Tag 20, „Finale und Preis“) [wenn CHAMP(s) === "rowan"]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("georgie", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (113):
  - +3 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Noticed Ember“ [Option „"That dragon of yours. Is the deck dragons?"“ › wenn georgie_ember]
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Guessed by accident“ [Option „"You went very quiet when I said 'eggs'. Was I close?"“ › wenn georgie_…]
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Asked gently“ [Option „"Would it be all right if I asked what you play? You can say no."“]
  - +1 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Knew the order of her deck“
  - +1 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Talked it through“
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Admitted it too“ [wenn nicht isle_georgie_done › Option „"Mine's still to come. I'm trying not to…]
  - -1 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Said it didn't count“ [wenn nicht isle_georgie_done › Option „"Just have fun with it. It's only a plac…]
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Offered to sit in“ [wenn nicht isle_georgie_done › Option „"Would it help to have a friendly face o…]
  - +1 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Asked after the dragon“ [wenn nicht isle_georgie_done › Option „"Where does the dragon sit, while you pl…]
  - +1 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Thought she might run“ [wenn nicht isle_georgie_done › Option „"You could go round once. Nobody's stopp…]
  - +1 `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) „Said thank you“ [wenn nicht pg_from_pippa › Option „"Sit wherever you like. I spent the night on…]
  - +1 `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) „Didn't go strange“ [Option „"Fourteen, and on this ship. You must be very good."“]
  - +1 `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) „Asked me, not her“ [Option „"Does she always tell people how old you are?"“]
  - +2 `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) „Sat down too“ [Option „Sit down on the other end of the rope.“]
  - +2 `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) „Told her something true“ [Option „"I've never shuffled for a real game in my life. Online, the computer d…]
  - +1 `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) „Let her be right“ [Option „"I do three and hope."“]
  - +2 `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) „Asked for a game“ [Option „"Would you like a game, Georgie? Nothing riding on it, just for fun."“]
  - +4 `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) „Beat her fairly“ [Option „Play her.“ › Sieg]
  - +3 `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) „Played well“ [Option „Play her.“ › Niederlage]
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Asked about the feather“ [Option „Ask about the feather in her hair.“ › wenn !chat_georgie_1 › wenn !chat…]
  - +3 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Trusted her with it“ [Option „"Your hands went dead still the second you had the cards. Mine don't. H…]
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Made her laugh“ [Option „"White and gold on your collar. That's the tower, isn't it?"“ › wenn !c…]
  - +1 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Said the true thing“ [Option „"White and gold on your collar. That's the tower, isn't it?"“ › wenn !c…]
  - -1 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Called her a genius“ [Option „Ask about her workbook.“ › wenn !chat_georgie_3 › Option „"You'll catch…]
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Offered to be bad at verbs with her“ [Option „Ask about her workbook.“ › wenn !chat_georgie_3 › Option „"Mine was wor…]
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Took pudding seriously“ [Option „Ask about her workbook.“ › wenn !chat_georgie_3 › Option „"And when it …]
  - -1 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Asked about the trophies“ [Option „"You've done all this before. Halls, finals. What's the best part of a …]
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Liked the sandwich part too“ [Option „"You've done all this before. Halls, finals. What's the best part of a …]
  - +1 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Said the kind thing“ [Option „georgie_said_after“ › wenn met_branden&&!chat_georgie_4 › Option „"What…]
  - +1 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Thought she'd be welcome“ [Option „Ask whether she knows Inya.“ › wenn met_inya&&!chat_georgie_5 › Option …]
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Carried her message“ [Option „Ask whether she knows Inya.“ › wenn met_inya&&!chat_georgie_5 › Option …]
  - +1 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Thought she'd be welcome“ [Option „Ask whether she knows Inya.“ › wenn met_inya&&!chat_georgie_5 › Option …]
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Carried her message“ [Option „Ask whether she knows Inya.“ › wenn met_inya&&!chat_georgie_5 › Option …]
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Played her properly“ [über isle_georgie › wenn nicht isle_georgie_done › wenn CHAL_PRE(s) && !!s.flag…]
  - +2 `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) „Played her before the dome“ [über isle_georgie › wenn nicht isle_georgie_done › wenn CHAL_PRE(s) && !!s.flag…]
  - +2 `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) „Kept his word about the bench“ [wenn nicht plw1_georgie-magnus › wenn georgie_bench_promise && !pl_georgie_bench]
  - +2 `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) „Kept his word about the bench“ [wenn plw1_georgie-magnus › wenn georgie_bench_promise && !pl_georgie_bench]
  - +2 `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) „Kept his word about the bench“ [wenn nicht plw2_georgie-gideon › wenn georgie_bench_promise && !pl_georgie_bench]
  - +2 `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) „Kept his word about the bench“ [wenn plw2_georgie-gideon › wenn georgie_bench_promise && !pl_georgie_bench]
  - +2 `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) „Kept his word about the bench“ [wenn nicht plw3_georgie-branden › wenn georgie_bench_promise && !pl_georgie_ben…]
  - +2 `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) „Kept his word about the bench“ [wenn plw3_georgie-branden › wenn georgie_bench_promise && !pl_georgie_bench]
  - +1 `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) „Asked the right question“ [Option „"How was the walking in?"“ › wenn KNOWS(s, "georgie_x_minds_walking_in"…]
  - +1 `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) „Noticed without making a fuss“ [Option „"You look like somebody who's just been let out of somewhere."“ › wenn …]
  - +1 `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) „Told her she needn't ask“ [Option „"You don't need to ask. Sit wherever you like."“]
  - +1 `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) „Talked sandwiches“ [Option „Ask her what she's eating.“]
  - +1 `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) „Answered her question seriously“ [Option „"It felt fair. It picked who it picked."“]
  - +1 `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) „Believed she'd have solved it“ [Option „"You'd have spotted the favorite in two spins."“]
  - -1 `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) „Told me Jessica heard me crying“ [wenn nicht !!(s.flags || {})[k] › wenn nicht CLUES(s) === 0 || (!KNOWS_WING(s) …]
  - +3 `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) „Asked if I wanted help, and waited“ [wenn nicht !!(s.flags || {})[k] › wenn nicht CLUES(s) === 0 || (!KNOWS_WING(s) …]
  - -1 `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) „Took Ember without asking“ [wenn nicht !!(s.flags || {})[k] › wenn nicht CLUES(s) === 0 || (!KNOWS_WING(s) …]
  - +1 `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) „Asked about her card“
  - +1 `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“) „Found the nearest green for Ember“ [wenn YARN(s) === "bottle"]
  - +1 `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“) „Mended Ember's wing with me“ [wenn nicht !ST.last(s, "sew") › wenn nicht GR(s) === "clean" › wenn nicht GR(s)…]
  - +1 `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“) „Mended Ember's wing with me“ [wenn nicht !ST.last(s, "sew") › wenn nicht GR(s) === "clean" › wenn nicht GR(s)…]
  - +1 `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“) „Mended Ember's wing with me“ [wenn !ST.last(s, "sew")]
  - +2 `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“) „Mended Ember's wing with me“ [wenn nicht !ST.last(s, "sew") › wenn nicht GR(s) === "clean" › wenn GR(s) === "…]
  - +2 `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“) „Mended Ember's wing with me, cleanly“ [wenn nicht !ST.last(s, "sew") › wenn GR(s) === "clean"]
  - +1 `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“) „Took the late minutes on himself“ [wenn LATE_BY(s) > 0 › Option „"That's my fault. I said the time. Put my name ne…]
  - -1 `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“) „Didn't come to the lobby“ [wenn nicht !!(s.flags || {})[k]]
  - +4 `q_georgie_wire` (Tag 11–96, „Ember's Wing IV – Fünfzehn Wörter“) „Held the door; came to the window“
  - +2 `q_georgie_wire` (Tag 11–96, „Ember's Wing IV – Fünfzehn Wörter“) „Helped mend Ember“
  - +1 `pippa_darkroom` (Tag 18, „Die Dunkelkammer“) „Counted with me“ [Option „"Can I do the next one?"“]
  - +1 `pippa_darkroom` (Tag 18, „Die Dunkelkammer“) „Asked me, not her“ [Option „"Georgie, how does she know which ones are good?"“]
  - +1 `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“) „A real match on the stage“ [wenn nicht !f(s) › wenn nicht !f(s) › Sieg]
  - +1 `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“) „A real match on the stage“ [wenn nicht !f(s) › wenn nicht !f(s) › Niederlage]
  - +1 `cup_f8_c` (Tag 20, „Finale und Preis“) „A real match on the stage“ [wenn nicht !f(s) › wenn nicht !f(s) › Sieg]
  - +1 `cup_f8_c` (Tag 20, „Finale und Preis“) „A real match on the stage“ [wenn nicht !f(s) › wenn nicht !f(s) › Niederlage]
  - +1 `pippa_tower_walk` (Tag 21–22, „Georgie heimbringen“) „Explained it like a rule“ [Option „"'Swam' on its own. 'Swum' needs a 'have' in front of it."“]
  - +1 `pippa_tower_walk` (Tag 21–22, „Georgie heimbringen“) „Let me find it myself“ [Option „"What does the book say exactly?"“]
  - -1 `pippa_tower_walk` (Tag 21–22, „Georgie heimbringen“) „Called me a champion instead“ [Option „"Champions don't need verbs, Georgie."“]
  - … und 43 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- inya>georgie -1 ab Tag 0 „rivals“: Lost to her at a national junior event two years ago and has wanted the rematch ever since; likes her anyway.
- lilia>georgie +2 ab Tag 12 „mentor“: Watches over her from a distance and wonders what she will be in five years.
- ashton>georgie +2 ab Tag 4 „friends“: Taught her to tie the uniform cravat and scares off anyone who teases her.
- jessica>georgie +2 ab Tag 2 „friends“: The fourteen-year-old next door, whom she looks after with complete seriousness.
- georgie>inya +2 ab Tag 0 „friends“: One of the few older students who talks to her like a person and plays her like an equal.
- georgie>lilia +2 ab Tag 12 „protégé“: The captain says hello to her by name. Georgie writes down the days it happens.
- georgie>ashton +2 ab Tag 4 „friends“: He is silly, and he is polite to Ember.
- georgie>jessica +2 ab Tag 2 „friends“: Jessica, in the suite next door, tries to brush her hair flat every morning, pins her feather straight and checks her homework.
- georgie>pippa +4 ab Tag 6 „best friends“: Her self-appointed big sister, and the first friend she has had who is not an opponent.
- georgie>gideon -2 ab Tag 1 „distrusts“: He is polite and it feels like being laughed at. She beat him in the placements and said sorry.
- georgie>hana +2 ab Tag 5 „protégé“: The teacher who understands without being told.
- georgie>victoria +2 ab Tag 8 „friends“: Victoria never says anything she does not mean. Georgie finds that restful.
- georgie>magnus +2 ab Tag 3 „friends“: He asked for a rematch nicely and told her exactly where she had been lucky. She was not lucky, but it was nice of him.
- georgie>mikoto +2 ab Tag 6 „friends“: He is scared all the time and still asks for a rematch. Ember likes him.
- georgie>trixie +2 ab Tag 9 „friends“: Trixie showed her a queen and said she could hold a drone because they don't sting. She did.
- georgie>anni +2 ab Tag 2 „friends“: Anni says good night properly and looks under the bed if asked.
- georgie>thandi +2 ab Tag 1 „protégé“: Miss Thandi keeps the green book. She asks whether Georgie has eaten and then checks. Georgie pretends to mind.
- georgie>baraka +2 ab Tag 3 „friends“: He showed her how to float and did not say 'for your age' once.
- georgie>branden +2 ab Tag 0 „friends“: He asks her for a game at every nationals and has never won one. She thinks he likes the dragons, and is looking forward to having him in h…
- georgie>bex 0 ab Tag 10 „neutral“: Bex asks her to be on the stream every few days and brings pudding. Georgie says no and keeps the pudding. After the first stream (week thr…
- pippa>georgie +4 ab Tag 6 „best friends“: Her adopted little sister; Pippa checks she has eaten.
- gideon>georgie -1 ab Tag 1 „rivals“: A child beat him and apologized. He has not got over either half.
- bex>georgie 0 ab Tag 10 „neutral“: From week two she wants her on the Top Deck as a caster and asks every few days, usually carrying pudding. She has never pointed a lens at …
- hana>georgie +2 ab Tag 5 „mentor“: She was this child once and intends this one to have a softer landing.
- victoria>georgie +2 ab Tag 8 „friends“: Georgie also eats where it is quiet, and does not mind silence.
- magnus>georgie -1 ab Tag 3 „rivals“: A fourteen-year-old took him apart in week one and said sorry. It is not in the forty-one, and it should be.
- mikoto>georgie +2 ab Tag 6 „friends“: The only person in the school he is not afraid of losing to, because everybody does.
- trixie>georgie +2 ab Tag 9 „friends“: Georgie's dragon and Trixie's bees have been formally introduced.
- anni>georgie +2 ab Tag 2 „friends“: She checks on the door of suite 1 every night at ten and has never missed one.
- thandi>georgie +2 ab Tag 1 „mentor“: Her charge: fourteen, signed for by the hour, and never once talked down to.
- baraka>georgie +2 ab Tag 3 „friends“: He taught her to float on her back in the shallow end and never once mentioned how old she is.
- branden>georgie -1 ab Tag 0 „rivals“: His nemesis, he says. He has asked her for a game at every nationals and never won; next year he has to play in her category. She has not n…

Änderungen in Szenen:
- Haltung viktor→georgie +1 (Heard she picked up a feather everyone else had passed by) — `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „"The feather in your hatband. Is that from somewher…]
- Haltung georgie→pippa +1 (Apologized to Ember at once) — `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"White and gold on your collar. That's the tower, i…]
- Haltung georgie→pippa +1 (Brought her a bread roll and declared herself her big sister) — `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“) [wenn nicht chat_pippa_1&&chat_pippa_2&&chat_pippa_3&&chat_p…]
- Haltung georgie→fiona +1 (Not-invited her very nicely, by sealed letter) — Freetime georgie [wenn !s.flags[seen] && !!s.flags["met_" + id]]
- Haltung bex→georgie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→georgie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→georgie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→georgie +1 (Caught one of her references) — Freetime bex [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn…]
- Haltung bex→georgie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→georgie +1 (Caught one of her references) — Freetime bex [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn…]
- Haltung bex→georgie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→georgie +1 (Caught one of her references) — Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k]…]
- Haltung bex→georgie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]

### Flags rund um Georgie Santa (gesetzt → gelesen)

- `beat_georgie` ← `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) → `table_vouch` (Tag 1, „Rowan bürgt für Inya“)
- `branden_asked_georgie` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `chal_georgie_no` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → nirgends gelesen
- `deck_remark_georgie` ← `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) → nirgends gelesen
- `deck_skipped_georgie` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → nirgends gelesen
- `flag_georgie_played` ← `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `georgie_game` (Tag 1, „Fährspiel gegen Georgie“)
- `georgie_again_played` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- `georgie_bench_promise` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“), `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“), `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“), +2
- `georgie_egg_asked` ← Freetime georgie → Logik in 93-talk-g4.js
- `georgie_egg_gideon` ← Freetime georgie → Logik in 93-talk-g4.js
- `georgie_egg_slip` ← `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- `georgie_ember` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- `georgie_game_asked` ← `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“), `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → nirgends gelesen
- `georgie_game_later` ← `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- `georgie_gave_egg` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), Logik in 93-talk-g4.js
- `georgie_hello_pippa` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- `georgie_knows_online` ← `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- `georgie_rope_message` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → nirgends gelesen
- `georgie_said_after` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“), `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- `georgie_said_titles` ← `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- `georgie_thinks_dragons` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `georgie_wants_game_now` ← `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“), `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `georgie_game` (Tag 1, „Fährspiel gegen Georgie“)
- `georgie_winning_push` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- `gideon_has_georgie_egg` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) → Freetime gideon, Logik in 93-talk-g4.js
- `pippa_georgie_sister` ← `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“) → nirgends gelesen
- `pl2_georgie` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), Logik in 47-placement-afternoon.js
- `pl_georgie_bench` ← `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“), `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“), `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) → `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“), `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“), `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“), `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“), +1
- `q_georgie_away` ← `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) → Logik in 71-q-georgie.js
- `q_georgie_cried` ← `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) → Logik in 71-q-georgie.js
- `q_georgie_grab` ← `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) → Logik in 71-q-georgie.js
- `q_georgie_lapsed` ← `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“) → Logik in 71-q-georgie.js
- `q_georgie_late_back` ← `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“) → nirgends gelesen
- `q_georgie_revealed` ← `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) → Logik in 71-q-georgie.js
- `q_georgie_seen2` ← `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) → Logik in 71-q-georgie.js
- `q_georgie_tele` ← `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) → Logik in 71-q-georgie.js
- `q_georgie_tsorry` ← `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“) → Logik in 71-q-georgie.js
- `q_georgie_went` ← `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“) → Logik in 71-q-georgie.js
- `q_georgie_with` ← `q_georgie_wire` (Tag 11–96, „Ember's Wing IV – Fünfzehn Wörter“) → Logik in 71-q-georgie.js
- `q_georgie_yes` ← `q_georgie_ask` (Tag 8–75, „Ember's Wing II – Die Tür“) → Logik in 71-q-georgie.js
- `rel_branden_georgie` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“), `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) → nirgends gelesen
- `rel_georgie_inya` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → nirgends gelesen
- `rel_pippa_georgie` ← `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“), `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“) → nirgends gelesen
- `rl_tm_georgie` ← `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
