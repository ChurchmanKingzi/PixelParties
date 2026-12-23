---
id: fiona
kind: profile
---

# Fiona Blackwood — Profil

> Grundlage: Bibel `cast.CAST.fiona` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Fiona Blackwood ist die Tochter eines Bestattungshauses aus Hollowcliff, die aus einem Witz gegen die Touristen eine Rüstung gemacht hat: schwarze Spitze, Gruftstimme, gesetzte Pausen. Die Rolle hält die Leute auf höflichem Abstand, und genau das will sie. Darunter ist sie warm, praktisch, trocken witzig, eine ausgezeichnete Strickerin und seit der Fähre heimwehkrank (`tod_night`). Sie spielt ihr Deck ohne Gnade und lässt alle in dem Glauben, sie sei schwächer, als sie ist. Was sie antreibt, ist eine einzige Frage: Mag irgendwer das Mädchen unter der Spitze, und bleibt er dann (`fiona_want`)? Ihre Angst ist, dass die Rolle alles ist, was man von ihr will, und eines Tages alles, was übrig ist (`fiona_fear`).

## Stimme
- **Gruftstimme ohne Zusammenziehungen.** Sie sagt „I do not“, „It is“, „I shall“; eine Kurzform ist schon ein kleiner Ausrutscher. Beleg: „The sea does not care for atmosphere.“ (`ferry_fiona`). Auch die Erzählung des Spiels behandelt eine Kurzform als Riss (Ausnahme mit Bruch: `amb_fiona`, siehe Kontinuität).
- **„One“ statt „you“, Regeln statt Gefühle.** Beleg: „One plans ahead, or one burns.“ (`ferry_fiona`); „One does not light a candle to be seen lighting it.“ (`talk_fiona_evening1`). Gefühle kleidet sie in Hausordnung, Protokoll oder Familienbrauch („That is what rule one is for.“).
- **Tod als Handwerk, nicht als Grusel.** Sarg, Grabstelle, Grabstein, Trauerfeier, Formulare – wie ein Bäcker vom Brot. Beleg: „Death is a casserole on the doorstep and a great many forms.“ (`chat_fiona_ferry`).
- **Komplimente als Drohung verpackt.** Sie lobt nur auf Umwegen. Beleg: „It will make a lovely skull, eventually. That was a compliment.“ (`row_b4`).
- **Anrede:** Rowan immer mit vollem Namen, „Rowan Vance“, wie von einem Grabstein abgelesen. Wenn sie verstimmt ist, sagt sie kalt „Mr. Vance“ (`bf_ghost`). Alle anderen heißen „Mr. …“ oder „Miss …“ mit Nachnamen (`fiona_x_surnames`; in neuen Texten US-üblich „Mr.“ mit Punkt). Ausnahmen haben sich ihren Vornamen verdient: ihre Mitbewohnerinnen Maisie und Leona, und Sammy ab dem Moment in `sf_lesson`, in dem sie ihn zum ersten Mal so nennt.
- **Echte Stimme:** hell, schnell, nördlich, eine Oktave höher. Sie sagt „flip“ statt eines Fluchs und „Mom“ statt „my mother“ (`ferry_fiona`, `tod_night`). Diese Stimme kommt nur ungewollt (Lachen, Schreck) oder, sehr spät, als Geschenk. Danach räuspert sie sich und legt die Stimme „zurück, wo sie sie aufbewahrt“.
- **Tick (selten, laut Bibel höchstens einmal je Szene, meist gar nicht):** eine ruhige Bemerkung über die Sterblichkeit als Smalltalk.
- **Sagt NIE:** „creepy“ oder „spooky“ über sich selbst (das sind die Wörter der anderen; Rowans „Spooked“ zerlegt sie in `talk_fiona_tod`), „witch“ (`fiona_dislike_6`), „I'm fine“, etwas Bitteres über ihre Mutter oder ein Wort über ihr eigenes Aussehen. Sie bittet nie um Mitleid. Sie flucht nie in der Gruftstimme.
- **Erzählerregel:** Die Formeln „placed like a candle“ und „a candle on every syllable“ sind verbraucht (über ein Dutzend Mal im Code). Die Pause nicht mehr benennen, sondern zeigen: was in ihr geschieht (die Flamme, Sammy, die See).

## Dialogproben
- Begrüßung, Stranger: „Rowan Vance. You are standing in my shade. You may keep it. I have more.“
- Begrüßung, Friendly: „Rowan Vance. Sit. The step is warm, which is the only thing wrong with it.“
- Begrüßung, Friend: „There you are.“ A beat; the low voice comes back a little late. „That came out wrong. It came out glad.“
- Begrüßung, Trusted (echte Stimme, kurz): „Hi.“ She hears it, and lets it stand. „…Good evening, Rowan Vance. Both of those were meant.“
- Ärger: „Mr. Vance. Rule two protects people who refuse. It has never protected people who mock. For those I keep no rules at all.“
- Verlegenheit, nach dem Lachen: „That was the wind.“ A pause. „It was not the wind. Say nothing, and I will knit you something.“
- Freude: „Fog. Real fog, off the water, by nine.“ The voice nearly goes. „I could kiss the weather.“
- Über ihr Deck: „They call it Cycling Demons. I call it the wheel. Nothing on it stays down for long.“ (`fiona_x_wheel_dead`, bisher offen)
- Übers Spielen: „I discard the Creature because it will come back larger. Everybody thinks it is a sacrifice. It is a holiday.“
- Bitte um ein hartes Spiel: „Play me properly, Rowan Vance. If you go easy, I will know, and I will be very polite to you for the rest of the year.“
- Wenn Rowan von der Kerze weiß (`tod_fiona_secret`): „My mother wrote. Three pages on the weather and one line on the candle. She changed it at six.“
- Wenn Rowan nach dem Handwerk fragt (`fiona_x_did_flowers` bekannt): „Lilies for the old, freesias for the young, and nothing that drops pollen on a good suit. I was nine. I was very strict.“

## Geheimnisse
- **Die Rolle ist gespielt** (`fiona_x_real_voice`, `fiona_x_lace_costume`). Das wird schon in Akt 1 halb öffentlich: Der Rutscher in der Stimme kommt in `tod_night` (Pflicht), das Lachen bei vielen Gelegenheiten. Wer es weiß, ist nicht der Punkt. Der Punkt ist, ob man sie damit aufzieht (−) oder es übergeht (+).
- **Heimweh** (`fiona_x_homesick`, tief): In `tod_night` vor dem ganzen Kreis gesagt, unter Regel eins. Danach erwähnt sie es nur gegenüber Leuten, die dabei waren, nie vor anderen, und nie mit dem Wort „homesick“. Sie redet dann über die Kerze oder einen Brief ihrer Mutter.
- **Sie ist viel stärker, als ihr Rang sagt** (`fiona_4`): Das merkt man nur am Tisch. Ab Woche 2 darf ein Ranked-Spiel es zeigen (Bibel `fiona_e1`).
- **Die Blumen:** Sie ahnt seit `tod_night`, dass Tobias davon weiß (sie sieht zum Felsen). Sie wartet, dass er es selbst sagt. Sie stellt ihn nicht bloß.
- **Princess oder Vessel** (Flag `fiona_blackport_vessel`, `chat_fiona_ferry`): „Ask me again at the end of term.“ Das bleibt offen. In Akt 1 darf sie nur in Richtung der Prinzessin antworten. Bilder vom Geleert- und Gefülltwerden („filled with somebody else“) bleiben in Akt 1 tabu, weil die Figur ein möglicher Wirt des Besuchers ist (Bibel `guest`, Akt 1 `mustNotHint`, „nobody may be singled out“).
- **Die Geschichte des Heroes Fiona kennt sie auswendig** (`fiona_x_hero_story`, Bibel `CANON.fionaHero`: Lilly, Sids Bande, der Magier Arthor, „The White Eye“, Gehirnwäsche, Fake-Tochter, Ritual, Empty Vessel). In Akt 1 darf sie Sids Bande und den Stein nennen und „I know this one. By heart.“ sagen, mehr nicht; Lore-Stunde 1 (`lore1_frame`): sie wird still und sehr ruhig, nicht laut. Kein Wort über Gehirnwäsche, Ritual oder Leerwerden.
- **Akt 2 und später, in Akt 1 nicht andeuten:** alles ab Tag 27 (`fiona_e4`), der Krankensaal und Camille (ab Tag 41), das Ungeschminkt-Sein (`fiona_e5`).

## Wünsche und Ängste
- Wunsch, groß: gesehen werden und dass einer bleibt. Wunsch, klein: einer, der „good morning“ sagt und nichts damit meint. Den hat sie bekommen: Sammy (`sf_friends`).
- Wunsch, alltäglich: Nebel, Regen, ein trüber Tag. Sie zählt die Sonnentage hier wie Verluste. Dazu die mundlose Maske bei Maison Topdeck (80 SC), ein Brief von zu Hause, ein harter Gegner.
- Angst, groß: dass die Spitze alles ist, was man will (`fiona_fear`). „Nobody has ever once asked after the princess.“
- Angst, klein: Sonnenbrand, vor Leuten laut zu lachen, Teil einer „Sammlung“ zu werden (Bibel `flirt`). Und dass das Heimweh zu sehen ist.
- Was sie nicht fürchtet: Tote, Trauer, Dunkelheit, Stille. Darum kommen die anderen zu ihr, wenn etwas wirklich schiefgeht (`fiona_8`, bisher offen).

## Stärken und Schwächen
- **Stärken:**
  - Sie bleibt ruhig, wo andere zerfallen.
  - Sie ist eine geborene Gastgeberin mit klaren Regeln (Regel zwei: Ablehnungen werden geachtet).
  - Sie ist freundlich mit Grenzen: Branden bekommt ein Nein mit Würde, Georgie einen sehr guten Brief.
  - Sie hört scharf, lehrt geduldig (Sammy) und spielt das Deck ohne Gnade.
  - Ihr Witz ist knapp und genau getroffen.
- **Schwächen:**
  - Stolz auf die Rolle.
  - Sie will das Tempo immer selbst bestimmen.
  - Bewunderer weist sie kalt ab („They do not speak. They orbit.“).
  - Hilfe nimmt sie schlecht an; „Nobody has ever defended me from somebody else“ (`sf_defend`) trifft sie mehr, als sie zeigt.
  - Bei Leonas verschlossenem Koffer redet sie sich auf „none of my business“ hinaus.
  - Am Tisch kippt sie, wenn man sie zum Lachen bringt (Bibel `duel.tilt`).

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Sie prüft ihn: eine düstere Bemerkung, dann ein Blick, ob er glotzt, schmeichelt oder flieht. Sie bietet Schatten an, einen Satz über die Sterblichkeit, eine Einladung auf schwarz gerändertem Papier.
  - Gute Optionen: trocken antworten, nach dem Handwerk ohne Scheu fragen, sie nicht anstarren.
  - Fehlgriffe (je −1/−2): lächeln lassen wollen, Hexenwitze, ihre Stimme nachmachen, das Kostüm loben.
- **Friendly (26–50):** Sie zieht ihn in ihre Rituale, als „the public“ oder „the control“. Sie sagt ihm, wo man sie findet: die Bibliothek nach sechs, Astronomie an klaren Mittwochen. Er darf Dinge halten: Wolle, Streichhölzer, den Schirm.
  - Themen: Hollowcliff, die Mutter, das Handwerk ganz praktisch, ihr Deck.
  - Neue Optionen: ein ernstes Ranked-Spiel ohne Schonung (Bibel `fiona_e1`, `fiona_like_2`), nach dem Brief von zu Hause fragen.
- **Friend (51–75):** Die Stimme rutscht in Bruchstücken, ihr Lachen darf bleiben. Sie strickt neben ihm, fragt nach Tante Dee und erzählt vom Heimweh, ohne das Wort zu sagen. Sie redet über Sammys Fortschritte und die Blumen.
  - Bibel `fiona_e2`: nachts auf der Veranda von Bungalow 4, nach der Familie fragen, sie einmal richtig zum Lachen bringen, die Stimme nicht erwähnen.
  - Neue Optionen: ihr bei einem echten Problem im Bungalow praktisch helfen (`fiona_like_7`), über den Tod reden, ohne zu zucken (`fiona_like_5`).
- **Trusted (76–100):** Sie spricht ganze Sätze in der eigenen Stimme, bewusst. Sie beantwortet die Frage „Princess oder Vessel“ (nur Richtung Prinzessin, siehe oben) und schenkt ihm etwas Gestricktes, schwarz.
  - **Mit Route** (`romance_fiona` aus `42b-romance-route.js`): Bibel `fiona_e3` – an einem Tag ohne Rolle (Stricken) fragt sie leise und eben, was er genau will. Gute Antwort: gerade, und er umwirbt niemanden sonst.
  - **Ohne Route:** dieselbe Nähe als Freundschaft. Sie flirtet nicht weiter, wird nie eifersüchtig, hält sich an „rule two“.
  - Die Bibel-Stufen nach Tag 26 bleiben gesperrt.

## Wissenstore
- **`fiona_x_lace_costume` / `fiona_x_did_flowers` (nur `chat_fiona_ferry`):**
  - Weiß er es: Sie redet Fachsprache mit ihm (Blumen, Formulare, Aufbahrung) und testet nicht mehr.
  - Weiß er es nicht: Sie hält ihn für einen, der die Spitze für echt hält, und lenkt mit „Is it creepy? That is what people ask.“ ab. Er bekommt nur allgemeine Optionen.
- **Flag `fiona_blackport_vessel` (Frage „Which one is closer to you?“):**
  - Gesetzt: Ab Trusted (frühestens Woche 3) beantwortet sie die Frage ungefragt: „It is not the end of term. I find I know anyway. The princess. She, at least, gets to keep her own voice.“ Danach greift die Sperre für das Vessel-Motiv aus „Geheimnisse“.
  - Nicht gesetzt: Das Thema kommt nur über Ashtons Frage in `tod_night`, und sie schweigt dazu „for a while“ (`talk_fiona_tod`).
- **`fiona_x_teaches_sammy` / `fiona_x_never_defended` (`sf_lesson` / `sf_defend`):**
  - Weiß er es: Sie berichtet nüchtern von Sammys Fortschritten wie eine Lehrerin, mit verborgenem Stolz.
  - Weiß er es nicht: „Mr. Counts is a project. Projects are not discussed until they are finished.“
- **`tobias_x_knows_flowers` (`tod_night`, gezeugt für Rowan und Fiona):**
  - Weiß er es (Normalfall): „Mr. Crowe passed. A pass is an answer with its coat on.“ Sie wartet, dass Tobias es selbst sagt; neu (Vorschlag) `fiona_x_waits_for_flowers`.
  - Weiß er es nicht (Altstand): Sie sucht noch „somebody who owns secateurs“.
- **Umgekehrt `fiona_knows_laundromat` (sie weiß von Tante Dee):**
  - Gesetzt: Sie ruft das gemeinsame Bild „children of clean linen“ auf und fragt nach Tante Dees Licht.
  - Nicht gesetzt: „And your people, Rowan Vance? What do they do?“ – einmal, danach ist es bekannt.

## Kontinuität
- **Nicht wiederholen (schon gesagt):**
  - „lovely skull“ (`row_b4`, Altfassung in `14-14-day1-commons.js`).
  - „Things that are thrown away come back“ (`talk_fiona_post_placement`).
  - „One does not light a candle to be seen lighting it …“ ist schon ZWEIMAL wörtlich gesagt: `talk_fiona_evening1` und `sf_lesson`.
  - „It was a cough“ (`sf_lesson`, `date_dance_fiona`).
  - Die Postkarte „Arrived. Sunny. Regrettable.“ (`row_b4` und ungeprüft `talk_fiona_post_placement`).
  - „Endings are a family matter“ (`bf_ghost`, `talk_fiona_bonfire`).
  - „Literature lied to me“ (`tod_night`, `talk_fiona_tod`).
  - „children of clean linen“ (`chat_fiona_ferry`, `tod_night`, `sf_friends`).
  - „You did not hear that“ (`ferry_fiona`, `talk_fiona_beach`, `tod_night`): als Running Gag höchstens noch einmal, und dann gebrochen.
  - „Somebody should thank the beans“: gegated, erledigt.
- **Running Gags:**
  - Maisie setzt ihre Vorhänge in Brand.
  - Sammy zehn Schritte hinter ihr, später „Beside“.
  - Schirm gegen die Sonne.
  - Brief statt Absage („I shall write you a very good letter“).
  - Regel eins und Regel zwei als Lebensregeln.
- **Feste Details:**
  - Herkunft und Familie:
    - Sie ist 19.
    - Blackwood & Daughters, Funeral Directors, Hollowcliff; die dritte Generation Frauen.
    - Die Großmutter „laid out half the town“.
    - Seit sie neun ist, macht sie die Blumen im Bestattungshaus.
    - Familiengeschichten: der Leichenwagen, der nur für die Tante ansprang; Tänze nach Begräbnissen.
    - Die Mutter trägt graue Wolle und vernünftige Schuhe.
    - Von der Mutter: die Silbersarg-Nadel am grauen Kragen.
    - Im Fenster zu Hause brennt eine Kerze, gewechselt um sechs und zur Schlafenszeit.
  - Wohnen und Alltag:
    - Bungalow 4 mit Maisie und Leona, drei Türen von 7 entfernt.
    - Spitze vor dem Fenster, Kerze im Marmeladenglas.
    - Sie trägt eine silberne Taschenuhr und hat die Reden von Chancellor und Ratsvorsitz gestoppt: je neun Minuten.
    - Astronomie-Club an klaren Mittwochen im alten Observatorium (Tage 3, 10, 17, 24).
    - Der Strickkreis hat sie abgelehnt.
  - Karten und Spiele:
    - Deck: The Wheel (Cycling Demons).
    - Placement 2–1: Sieg gegen Sammy, Niederlage gegen Branden.
    - Woche 1: vierzehn Plätze aufgestiegen.
    - Grabkarte: Harpyformer Choir.
  - Bonfire und Date:
    - Geistergeschichte am Tag 5 um 21:40, mit Glocke.
    - Das Date am Tag 5 führt über den Klippenpfad zum Mulligan Point Light.
- **Entscheidungs-Flags, die spätere Texte lesen sollten:**
  - Romanze:
    - `romance_fiona`, `mixer_date_fiona`, `romance_declined_fiona` (nirgends gelesen; Fiona versprach beim Nein „a very good letter“).
    - `date_kiss_fiona`, `date_fiona_laugh` (nur im Date gelesen).
    - `tod_named_fiona` (ungelesen), `tod_kissed_fiona` (nur in `talk_fiona_tod`).
  - Abend und Feuer:
    - `bf_danced_fiona` (ungelesen).
    - `bf_spoiled` (Rowan wollte das Ende verraten).
  - Fähre und Wette:
    - `fiona_blackport_vessel` (ungelesen).
    - `wager_isle_fiona_won` / `fiona_burial_card` (ungelesen; Rowans Grabkarte fehlt noch, „Then think. Slowly.“).
    - `chal_fiona_no`.
  - Sammy-Strang:
    - `sf_lesson_kind`.
    - `sf_defend_rowan` / `sf_defend_room` / `sf_defend_hushed`.
- **Ungelesene Flags laut GEN-Block:**
  - `bf_danced_fiona`, `chal_fiona_no`, `date_kiss_fiona`, `fiona_blackport_vessel`, `fiona_burial_card`, `wager_isle_fiona_won`, `tod_named_fiona`.
  - `rel_fiona_leona`, `rel_maisie_fiona`, `rel_sammy_fiona`.
- **Brüche im Bestand:**
  - Der Code mischt „Mr Counts“ (Szenen) und „Mr. Counts“ (Freetime).
- **Tag 3, `tod_night` (Ausbau 9.12.2026):** Greift in der Vorstellungsrunde den Club-Fair-Nachmittag auf (`sf_shadow_went`: „ominous weather … It was not“; `_teased`: „a very good pole“; `_told`: „paused very creditably … on the record“). Wünscht sich Maisies Dunkel-Toaster („Then it will feel at home among my curtains.“); Maisie hat ihn versprochen.
- **Woche 2–3, Zweier-Begegnung mit Maisie (`mf_toaster_bench` / `mf_toaster_gift`, Veranda Bungalow 4, 21:00):** „I am consulting. Maisie builds. I specify.“ (nicht getoastet, solange jemand zusieht; Klingel „as at the end of a service“; schwarz); „Bread should be allowed to brown in private, Rowan Vance.“ Bei der Übergabe deckt sie die Veranda wie einen Tisch für eine, bläst ihre Kerze aus; der Toast ist schwarz und golden: „One side for the living. One for the dead.“ Sie lacht echt, als der Toaster funkt, und gibt Maisie die feuerfesten Ärmel („my grandmother's recipe. For the sake of my curtains.“). Die Ärmel sind damit übergeben, nicht mehr in Arbeit.
- Harpyformer Choir (`fiona_burial_card`): „face up. It is no use singing face down.“ Nach dem Mixer: Kuss → lachte im Schlaf („it was the bell“); Route: „an understanding“; abgelehnt: „an honest no is the best kind … merely less fun“.
- **Fiona-Route nach dem Mixer:** Night Market (Tag 6: Kerze „guaranteed for nine hours“, eine Runde an Rowans Arm), Movie Night (Tag 11, Karte `mn_fiona`: Handschuh als Platzhalter, Noten für Filmtode, „The parrot was adequate“; `mn_fiona_asked`, `mn_fiona_hand`, `mn_fiona_film`), First Friday (Tag 12: Absage auf schwarz gerändertem Papier).
- **Maisie auf Fionas Route (Ausbau 9.12.2026, engste Person der Partnerin; Akt 1 nur Alltag und Komik):** `mixer_ask_fiona` (Ja: „I shall tell Maisie … She is unbearable when she is right.“); `date_fiona` (Rosennadel an Maisie geprobt: „Maisie was the rehearsal. She fidgets. You do not.“); `date_after_fiona` (Maisie wartet unter der Verandalampe, „It was not flickering.“; mit `date_fiona_laugh` „Go to sleep, Maisie.“); `talk_fiona_week2` (Sicherungskasten); Toaster mit zwei Schlitzen („It means I like toast, Maisie.“); **`fiona_porch_supper`** (Tag 18–23, 19:30, Veranda Bungalow 4, nur Route): Abendessen für zwei mit Maisie als „the staff“, Tischtuchfransen fangen Feuer und sind sofort aus („My curtains would disagree. Both of them.“); Maisie fragte, wofür Rowan sei – „company“ – „that is what a kettle is for“; „One cannot be ominous in a house where somebody is always mending the kettle.“ (`fiona_x_porch_supper`). Vorrat-Zeilen dazu in `P_FIONA` (Kessel „in a minor key“, Ärmel im Bett, Einladung, „Guests: satisfactory“).

## Beziehungen
- **Maisie:** Lärm, Funken, Güte. Fiona hat ihr feuerfeste Ärmel gestrickt (übergeben mit dem Dunkel-Toaster, `mf_toaster_gift`) und droht, sie „noch zu Lebzeiten“ heimzusuchen. Wenn Maisie etwas kaputtgeht, kommt sie zu Fiona. Engste Person auf Fionas Route: probt an ihr, erzählt ihr alles, lässt sie das Verandaessen „bedienen“.
- **Leona:** Fiona sieht die unbewohnte Ecke und den immer verschlossenen Koffer und hat beschlossen, dass es sie nichts angeht. Sie verteidigt das notfalls auch gegen Rowan (−1 „Pried at my roommate“ in `tod_night`). Nie deuten oder verraten.
- **Sammy:** Vom Mond zum Schüler zum Freund (Strang `sf_*`). Sie nennt ihn ab `sf_lesson` „Sammy“ und strickt ihm einen Schal. Sein „good morning“ ist ihr erfüllter Wunsch. Keine Romanze von ihrer Seite.
- **Dmitri (ab Tag 9):** Echt nachtaktiv, echt hohläugig, und er spielt nichts. Um ein Uhr nachts strickt sie auf der Veranda, damit er Gesellschaft hat. Das ist ruhige Freundschaft, keine Konkurrenz zu Rowan.
- **Tobias (ab Tag 6):** Blumen ohne Worte. Sie mag ihn, würde ihn mehr mögen, wenn er redete, und respektiert seinen Pass.
- **Gideon (ab Tag 10, verdeckt):** Er ist unhöflich zu allen in ihrer Nähe und hat nie direkt mit ihr gesprochen. „They are usually wearing white.“ (`talk_fiona_day2`).
- **Marit (ab Tag 5):** Rivalinnen im Auftreten. Fiona hält sie für „all footlights“ und geht trotzdem zu jeder Probe.
- **Nathan:** Er hat sie am ersten Tag gefragt, ob sie krank sei oder „doing it on purpose“. Er findet sie urkomisch, sie traut ihm nicht – lacht aber über seinen Bauchklatscher (`talk_fiona_beach`).
- **Später, mit Bibel-Startdatum:** Pippa ab Tag 8, Selene ab Tag 12, Oru ab Tag 20 (zweiter Nachtmarkt). Camille erst ab Tag 41, in Akt 1 nicht.
- **Kleine Bindungen:** Branden und Baylee (Brief und Babysitting, `tod_invite`), Georgie (der Absagebrief), Trixie (der perfekte Schrei).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **weiblich (she/her)** · CP · commons B4 · Deck „The Wheel (Cycling Demons)“ · romanceable

### Auftritte in erzählten Szenen (45)

- Tag 1 08:00 · `meet_fiona` (character/optional, 66 Zeilen) — Am Heckende des Backbord-Laufgangs sitzt ein Mädchen in schwarzer Spitze unter einem Sonnenschirm und versucht, im Wind eine kleine Sturmlaterne anzuzünden; si…
- Tag 1 11:20 · `row_b4` (character/optional, 25 Zeilen) — Auf der Veranda von Bungalow 4 lötet Maisie an den Eingeweiden eines Projektors, Fiona sitzt mit Kerze und Sonnenschirm im tiefen Schatten, und Leona sitzt so …
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 8 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:29 · `placement_r2` (spine/mandatory, 3 Zeilen) — Zweite Runde am selben Feature-Tisch. Je nach Ergebnis gegen Rana spielt Rowan gegen eine von neun festgelegten Gegnerinnen bzw. Gegnern; danach ist er mit 0, …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 4 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 18:00 · `supper_call` (spine/mandatory, 3 Zeilen) — Um sechs ruft Mama Odalys die Commons zum ersten Abendessen. Alle stellen sich mit Bungalow, Namen und „one true thing“ vor, Freddie kommt aus dem Tower dazu, …
- Tag 2 09:00 · `or_hall` (spine/mandatory, 5 Zeilen) — Rowan wählt einen Platz (bei den Commons, vorn an der Grube, am Gang bei Fiona oder hinten) und erlebt die Orientation in fünf Teilen:
- Tag 2 11:00 · `or_tour_stations` (spine/mandatory, 3 Zeilen) — Am Brunnen teilen sich die drei Häuser auf; die Commons bekommen Tavita Leota, der jeden Namen aufruft („Seventeen of eighteen“, Hale fehlt). Die Quad-Runde en…
- Tag 3 07:00 · `tod_invite` (side/branch, 21 Zeilen) — Fiona verteilt unter dem schwarzen Schirm schwarz geränderte Einladungen auf der Bungalow-Reihe, aber nur an ausgesuchte Leute (sie geht an manchen Veranden vo…
- Tag 3 07:10 · `bf_3` (frame/mandatory, 4 Zeilen) — Der Morgen nach der Rallye: Mama Odalys füttert fast alle Commons, die Rallye-Tafel hängt an der Schranktür, Tomi und Nathan rechnen ab, Freddie kommt als Besu…
- Tag 3 14:30 · `sf_shadow` (side/skippable, 5 Zeilen) — Auf der Club Fair schreitet Fiona durch die Stände, und Sammy folgt ihr zehn Schritte dahinter und ahmt jede Pause nach. Er versteckt sich neben Rowan hinter d…
- Tag 3 18:00 · `tod_invite_found` (side/branch, 4 Zeilen) — Wer Fionas Runde an Bungalow 7 verpasst hat, wird von ihr aufgespürt, wo er gerade ist: Sie hält ihm die schwarz geränderte Einladung hin, sichtlich verstimmt,…
- Tag 3 21:45 · `tod_night` (side/mandatory, 107 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Tag 4 07:10 · `bf_4` (frame/mandatory, 5 Zeilen) — Der Morgen nach Fionas Feuer: Wer dabei war, ist leise; wer nicht dabei war (Nathan, Trixie), bohrt, und alle Anwesenden antworten mit Regel eins. Mama bringt …
- Tag 4 11:15 · `lunch_4_tables` (frame/branch, 7 Zeilen) — Bei Nathan und Baylee wird die Feuerregel geprüft: Hat Rowan am Vortag „alles“ versprochen, fordert Nathan es ein. Bei der Kandidatin aus Truth or Dare (oder o…
- Tag 4–5 12:00 · `mixer_ask` (side/branch, 14 Zeilen) — Die Kandidatin aus Truth or Dare sucht Rowan selbst auf und fragt ihn, ob er mit ihr zum Bonfire Mixer am Freitag geht. Sagt er ja, ist die Route für Akt 1 fes…
- Tag 5 11:15 · `lunch_5_tables` (frame/branch, 4 Zeilen) — Bei Nathan und Baylee geht es um die Hausaufgabe (eine Karte fragen, warum man sie liebt) und um Baylees Unbehagen am Wasser. Bei der Partnerin des Mixers (ode…
- Tag 5 18:50 · `date_fiona` (side/branch, 21 Zeilen) — Fiona erscheint pünktlich zur Dämmerung, steckt Rowan eine getrocknete Rose an den Kragen und kündigt „a long plan“ an. Am Feuer tanzt sie mit ihm einen langsa…
- Tag 5 21:40 · `bf_ghost` (spine/skippable, 3 Zeilen) — Um zwanzig vor zehn nimmt Mama Nathan die Muschel mitten in der Ziege ab, weil Fiona aufgestanden ist. Fiona erzählt mit dem Feuer im Rücken eine Geschichte vo…
- Tag 6–8 19:30 · `sf_lesson` (side/optional, 35 Zeilen) — Auf der Veranda von Bungalow 4 gibt Fiona Sammy Unterricht im Unheimlichsein, und Rowan wird als „member of the public“ dazugeholt. Pause, Kerze, Mantel, und z…
- Tag 9–14 21:00 · `mf_toaster_bench` (side/optional, 6 Zeilen) — Abends auf der Veranda von Bungalow 4 baut Maisie den Toaster, den sie Fiona am Truth-or-Dare-Feuer versprochen hat: einer, der nur im Dunkeln toastet. Fiona „…
- Tag 11 19:30 · `mn_fiona` (character/branch, 16 Zeilen) — Nur auf der Fiona-Route: Fiona hält Rowan auf dem hintersten Sofa mit einem schwarzen Handschuh den Platz frei. Im Dunkeln benotet sie Filmtode, bis ein Seebeg…
- Tag 12 07:45 · `sf_defend` (side/optional, 8 Zeilen) — Vor dem Ladder Board auf dem Quad spottet Gideon Pryce über „the cove's witch“ und ihren „apprentice“. Je nachdem, ob Rowan einschreitet, Sammy Raum lässt oder…
- Tag 15–22 21:00 · `mf_toaster_gift` (side/optional, 4 Zeilen) — Maisie übergibt Fiona den fertigen Toaster. Er funkt, Rowan hält die Feuerdecke, und Fiona schenkt Maisie dafür feuerfeste Ärmelschoner.
- Tag 16–18 21:00 · `sf_friends` (side/optional, 24 Zeilen) — Spätabends auf den Stufen von Bungalow 4 strickt Fiona bei Kerzenlicht einen langen schwarzen Schal, und Sammy hält die Wolle. Die beiden vollenden einander di…
- Tag 18–23 19:30 · `fiona_porch_supper` (side/optional, 9 Zeilen) — Auf Fionas Route lädt sie Rowan zum Abendessen auf die Veranda von Bungalow 4 ein; Maisie ist „the staff“, mit Geschirrtuch über dem Arm und Mamas Eintopf. Ein…
- Tag 20 14:00 · `cup_f8_a` (main/optional, 3 Zeilen) — Türen um 14:00, Rowan wartet im Tunnel, wo der Lärm am schlimmsten ist; Viertelfinale auf der Arena-Bühne (Duell = Spiel 1, Spiel 2 erzählt). Zuschauer wählen …
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `pl_r1_watch`, `pl_r2_watch`, `day2_morning`, `day2_walk`, `or_lunch_tables`, `or_tour_commons_talks`, `rl_teammates`, `lore1_frame`, `bf_5`, `pick_5`, `end_5`, `bf_dance`, `nm_band`, `mn_background`, `cup_watch`, `cup_r4`, `umb_ghost_watch`

### Kennenlernen (`met_fiona`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“). Ab dann stellt sich Fiona Blackwood **nie wieder vor**.
- Möglich auch in: `placement_r2` (Tag 1, „Placement Runde 2“), `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“), `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“), `tod_invite_found` (Tag 3, „Fiona findet Rowan doch noch“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“), `cup_watch` (Tag 19, „Cup von außen“), `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“), Freetime fiona

### Was Rowan über Fiona Blackwood erfahren kann (79 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `fiona_habit` [habit] a calm remark about mortality offered as small talk — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $place…]; `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona › Option „Crouch and cup your hands round the lantern.“]; `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_fiona]; `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“); +6
- `fiona_x_anime` [hobby] She watches horror anime for the deaths and grades them on accuracy; the family business has notes. — *möglich*: Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"] === i › wenn nicht …]; Freetime bex [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k] › wenn nicht !!s.va…]
- `fiona_x_asked_to_stop` [history] People usually ask her to drop the manner; nobody had ever asked to learn it before Sammy. — *möglich*: `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Stay here. I'll have a word with her."“]
- `fiona_x_aunt_hearse` [family] Her family once had a hearse that would only start for her aunt. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `fiona_x_blackport_cards` [history] She shares her name with the Fiona cards, the Princess of Blackport and the Empty Vessel, and has been asked which she is since she was fourteen. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- `fiona_x_clubs` [hobby] She joined the astronomy club, which meets on clear Wednesdays, 'for the dark'. — *möglich*: Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_x_coffin_pin` [family] The small silver coffin pinned to her collar was a gift from her mother. — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › Option „"That is a very good pin, Fiona. Where did it come …]
- `fiona_x_did_flowers` [history] From the age of nine she helped in the family funeral home: the flowers, and sitting with mourners who came too early. — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]
- `fiona_x_dorm` [history] She lives in Bungalow 4 in the Commons, with Maisie and Leona. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen]; `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Is who looking?"“]; Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; +2
- `fiona_x_first_crossing` [history] The ferry crossing was the first time she ever left the mainland. — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona › Option „"It's broad daylight. What's the candle for?"“]
- `fiona_x_ghost_light` [hobby] She knows why theaters leave a ghost light burning on the empty stage, and prefers the version with ghosts. — **sicher**: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“)
- `fiona_x_hero_story` [history] She knows the whole story of the Hero Fiona by heart, and went still and level when Professor Ashdown named the heist in Lore & History. — *möglich*: `lore1_frame` (Tag 3, „Lore & History, Stunde 1 – Überblick: Spiel, Liga, Academy, Pixel Planet“)
- `fiona_x_mother_stationery` [family] Her mother sends her the funeral home's black-edged stationery by the ream. — *möglich*: `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“) [wenn fiona_funeral_home]
- `fiona_x_never_defended` [history, tief] People defend her from herself, but nobody had ever defended her from somebody else until Sammy did. — *möglich*: `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [wenn nicht sf_defend_hushed]
- `fiona_x_nineteen` [body] She is nineteen. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `fiona_x_postcard_home` [family] On her first day she sent her mother a postcard: 'Arrived. Sunny. Regrettable. The pin has been admired.' — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › Option „"Have you written to your mother yet, Fiona? About …]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_x_princess_name` [history] At fourteen her school called her Princess after the Hero Fiona of Blackport; she chose to be the possessed Ascended version, and the lace dates from that week. — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Ashton's question, then. Princess, or Empty Vessel?"“]
- `fiona_x_rain_poems` [hobby] She reads a book of very old, upsetting poems about rain, and keeps the worst one for its rhymes. — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "f…]
- `fiona_x_sammy_good_morning` [relation] Sammy says good morning to her every day and means nothing by it, which is exactly what she had wished for. — *möglich*: `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- `fiona_x_says_grace` [habit] She says grace at Mama's table, because somebody has to thank the beans. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_x_scarf_for_sammy` [relation] She is knitting Sammy a black scarf for a winter the island will never have. — *möglich*: `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- `fiona_x_surnames` [habit] She calls people by their surnames; Pippa thinks it is her way of liking them. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `fiona_x_teaches_sammy` [relation] She gives Sammy lessons in being ominous on her porch, and pretends to find it a great nuisance. — *möglich*: `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- `fiona_x_times_speeches` [habit] She times every speech out of habit: services run long, and in her family you learn to keep a watch. — *möglich*: Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_x_voice_act` [tic] Her low, eerie voice is put on; for a second at a time it slips into an ordinary one. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_fiona_seen › Option „"Is it hot, in all that lace?"“]; `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) [Option „Ask Fiona what her family's firm does.“]
- `fiona_x_window_candle` [family] In her family a candle burns in the front window while one of them is away; her mother keeps one for her, so she keeps one here to answer it. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `fiona_1` [trait] She dresses in black lace, speaks in a deliberately deep voice and does her best to be eerie. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $place…]; `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_fiona]; `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); +3
- `fiona_2` [trait] Several boys in the year are plainly smitten with her, and she is more irritated than flattered. — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_3` [trait] She has hung black lace over the bungalow window and keeps a candle on the sill. — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [über chat_row_b4 › wenn !(chat_maisie_done && chat_fiona_done && chat_leona_don…]; `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_4` [trait] Her deck throws its own demons away and brings them back, and it is far stronger than her rank suggests. — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $place…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) === "fiona" && R2W(s)]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) === "fiona" && !R2W(s)]; `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“) [wenn nicht !f(s) › wenn nicht !f(s)]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_5` [trait] Her family are undertakers in Hollowcliff, and she talks about death the way a baker talks about bread. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › Option „"That is a very good pin, Fiona. Where did it come …]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !fiona_ferry_candle && fiona_funeral_home]; `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) [Option „Ask Fiona what her family's firm does.“]; +1
- `fiona_6` [trait] When she laughs properly her voice goes up an octave, and she clears her throat and pretends it did not. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona › Option „"A little. Mostly of the matches."“]; `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); `mn_fiona` (Tag 11, „Neben Fiona im Kino“) [wenn nicht !!mn_fiona_film]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_7` [trait] She knits, extremely well, and everything she makes is black. — *möglich*: `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“); Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_8` [trait] She is the one people in the bungalow go to when something has actually died or actually gone wrong. — **offen**
- `fiona_9` [trait] She would like to meet one person who is neither frightened of the act nor in love with it. — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]; `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- `fiona_x_hides_jokes` [trait] She makes deadpan jokes and asks people not to tell the others that she does. — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [über chat_row_b4 › wenn !(chat_maisie_done && chat_fiona_done && chat_leona_don…]
- `fiona_x_homesick` [trait, tief] She has been homesick since the ferry and misses her mother, and finds that mortifying. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `fiona_x_manner_distance` [trait] She keeps up the eerie manner to hold people at a civil distance, and finds it draws admirers like moths instead. — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]
- `fiona_x_real_voice` [trait, tief] Her real voice is light, quick and an octave higher; the low, slow one is put on, and she hates it when it slips. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $place…]; `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_fiona]; `mn_fiona` (Tag 11, „Neben Fiona im Kino“) [Option „"What would you have done for him?"“]
- `fiona_x_room_stays_quiet` [trait, tief] When she walks into a room it goes quiet and stays quiet, and nobody comes over. — *möglich*: `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- `fiona_x_shortbread` [trait] She brought shortbread, earplugs and a spare candle to share with roommates she had never met. — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]; `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [wenn nicht sf_defend_hushed › wenn sf_defend_room]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_x_black_cards` [event] She brought a stack of black-edged cards to breakfast and passed seven of them down the table to people she had chosen (Hedda, Leona, Maisie, Tobias, Inya, Freya, Sammy); she says they are letters, not bills. Nathan asked for one and was refused; the rest she means to carry out on the row. — **sicher**: `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“)
- `fiona_x_ghost_story` [event] At the Bonfire Mixer she told a proper ghost story from home, with a bell in it and a fair ending. — *möglich*: `bf_ghost` (Tag 5, „Fionas Geistergeschichte“); Freetime trixie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime leona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime ed [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]; +3
- `fiona_x_knitting_circle` [event] The knitting circle declined her because black 'is not a color'; she has written them a letter. — *möglich*: Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_x_placement` [event] She went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime sammy [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]
- `fiona_x_placement_r1` [event] She beat Sammy in her first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_fiona_seen]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_sammy_seen › wenn !s.flags["met_" + id]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_sammy_seen › wenn met_sammy]
- `fiona_x_placement_r2` [event] She lost to Branden in her second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) !== "fiona"]
- `fiona_x_porch_flowers` [event] Somebody keeps leaving unsigned flowers from the Tower planters on her porch, and she means to find out who. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“) [Option „"'The darkest secrets of everyone on this island.' That's ambitious."“]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_x_porch_supper` [event] She gave Rowan supper on the porch of bungalow 4, with Maisie as 'the staff', a tea towel over one arm; a candle caught the tablecloth fringe and Maisie had it out at once. — *möglich*: `fiona_porch_supper` (Tag 18–23, „Abendessen auf der Veranda“)
- `fiona_x_timed_chancellor` [event] She timed the Chancellor's welcome and the council president's speech with a silver pocket watch: nine minutes each, and neither mentioned death. — *möglich*: `or_hall` (Tag 2, „Orientation in der Monia Hall“) [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k]; `or_hall` (Tag 2, „Orientation in der Monia Hall“) [wenn s.vars.or_seat === k]
- `fiona_x_week1_rise` [event] On the first weekly sheet she moved up fourteen places, 'from the back pew to the front'. — *möglich*: Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_x_burial_card` [opinion] The card she would like to be buried with is a Harpyformer Choir, because somebody ought to sing. — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]
- `fiona_x_candle_philosophy` [opinion] She says one lights a candle not to be seen lighting it, but because it is going to be dark. — *möglich*: `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_x_lace_costume` [opinion] She says the lace is entirely a costume; her mother, the undertaker, wears gray wool and sensible shoes. — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]
- `fiona_x_ring_theory` [opinion] She thinks Professor Santángel turns his finalist's ring when he talks about the second currency because he lost something to it. — *möglich*: `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) [über lt4_love › wenn !ASK(s)]
- `fiona_x_sammy_shadow` [opinion] She calls Sammy 'a well-meaning shadow' and doesn't mind him; he stands too straight to be ominous. — *möglich*: Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_x_wheel_dead` [opinion] She calls her deck the wheel because nothing on it stays dead. — **offen**
- `fiona_want` [want, tief] To be seen under the lace by someone who then stays. — **offen**
- `fiona_fear` [fear, tief] That the act is all anyone will ever want of her — and that one day it will be all there is. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]
- `fiona_like_1` [like] Being unfazed by — and unfazed in return — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona › Option „"No. Should I be?"“]
- `fiona_like_2` [like] A hard game against someone who does not hold back — **offen**
- `fiona_like_3` [like] Dry humor, deadpan matched — *möglich*: `mn_fiona` (Tag 11, „Neben Fiona im Kino“); Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_like_4` [like] Rain, fog, candlelight, wool — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "f…]; Freetime fiona [wenn s.day % 2 === 1]; Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_like_5` [like] People who ask about the family trade without squeamishness — *möglich*: `mn_fiona` (Tag 11, „Neben Fiona im Kino“) [Option „"What would you have done for him?"“]
- `fiona_like_6` [like] Being caught laughing and not teased for it — *möglich*: `date_fiona` (Tag 5, „Das Date mit Fiona“) [Option „Say nothing about it.“]; `mn_fiona` (Tag 11, „Neben Fiona im Kino“) [wenn nicht !!mn_fiona_film › Option „Say nothing about it.“]
- `fiona_like_7` [like] Practical kindness to her roommates — *möglich*: `fiona_porch_supper` (Tag 18–23, „Abendessen auf der Veranda“) [Option „Pull out the third chair for Maisie.“]
- `fiona_like_8` [like] Dead flowers, sincerely given — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_x_loves_loophole` [like] She respects a good loophole; her mother, she says, would offer its finder a job. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Pick up the bottle and kiss that.“]
- `fiona_x_mouthless_mask` [like] In Maison Topdeck's window there is a mask with no mouth (eighty SC) that she looked at for twenty minutes. — *möglich*: Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_x_old_manners` [like] She approves of old-fashioned manners, such as a kiss on the hand, correctly done. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Cross the circle and kiss the back of Fiona's hand.“…]
- `fiona_dislike_1` [dislike] Being adored for the costume — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_dislike_2` [dislike] Boys who stare and do not speak — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_dislike_3` [dislike] Squeamishness about death — *möglich*: `mn_fiona` (Tag 11, „Neben Fiona im Kino“) [Option „"It's only a film, Fiona."“]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_dislike_4` [dislike] Being told to smile — *möglich*: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the middle of …]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_dislike_5` [dislike] Sunburn — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn met_fiona › Option „"This side's got the better shade."“ › wenn chat_fiona…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_fiona_seen › Option „"Is it hot, in all that lace?"“]; Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime leona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_dislike_6` [dislike] Jokes about witches — *möglich*: Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_dislike_7` [dislike] Anyone doing her voice — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › wenn $t…]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `fiona_secret` [secret, tief] Fiona is the daughter of Blackwood & Daughters, Funeral Directors, of Hollowcliff, the third generation of women in the trade. She grew up in a house where death was the family business, discussed over tea, and she is in consequence the calmest person on the island about the things that frighten everyone else. The gothic manner began at fourteen as a joke on the tourists who came to Hollowcliff for exactly that; she discovered that people keep a respectful distance from a girl who talks like a crypt, liked the distance, and kept it. It is an act she enjoys and a filter she relies on. Beneath it she is warm, practical, funny and a knitter. Her real voice is light and northern, and she guards it like a secret. What she did not expect is that the look would make her the object of half the first-year boys: Sammy Counts worships from the edge of the firelight, and somebody leaves stolen flowers on her porch. It irritates her: they are in love with the lace. Contradiction: the girl who performs dread is the least morbid person in the Commons, and the one her roommates come to when a real grief arrives. She is also, quietly, one of the strongest players in the year — Cycling Demons is a serious deck and she plays it without mercy — and has let everyone go on underestimating her.
She likes Dmitri Volkov, the insomniac two doors down: genuinely nocturnal, genuinely hollow-eyed, and not trying to be anything. She keeps him company on the porch at night with her knitting.
{H=fiona?IN A FIONA RUN (the Visitor wears her from Day 27, HOSTS.fiona) nobody says the plain thing first: the copy keeps the crypt voice perfectly and never drops it, and volunteers on the ward, correctly. Her route's last steps rest until she is back (fiona_e4/e5, HOSTS._common.standing). Her route is about dropping the voice for someone, and it begins with being beaten — or beating him — at the table.|After Day 27 she is the first student to say the plain thing aloud: 'That isn't eerie. Eerie is a costume. That is wrong.' The thing in bungalow 7 is curious about her — 'You pretend to be what I am. Why would anyone choose it?' — and she, who has sat with the dead since she was six, is not afraid of it in the way the others are, which makes her either very useful or in great danger. On the ward she volunteers without being asked: she knows how to sit with someone who is not there and talk to them properly. Her route is about dropping the voice for someone, and it begins with being beaten — or beating him — at the table.} — **offen**
- `fiona_deck` [deck] Plays The Wheel (Cycling Demons). — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $place…]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“) [wenn nicht !f(s) › wenn nicht !f(s)]

### Was Fiona Blackwood über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan Vance. Seven. I'm — happy to be here."“]; `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn row_b4_names]; +1
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]
- `rowan_deck` Plays Gather That Storm!. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]; `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“) [wenn nicht !f(s) › wenn nicht !f(s)]
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_fiona_seen › wenn !s.flags["met_" + id]]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan. I fold sheets. Aunt Dee's laundromat."“]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["m…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; +2
- `rowan_x_photographed_pippa` He took Pippa's own photograph with her camera as the island arrived. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn TOD_FS(s) && freya_open_secret]
- `rowan_x_freya_porch` He spends evenings on Freya's porch. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !TOD_FS(s) && !TOD_FN(s) && freya_kissed]
- `rowan_x_declined_freya` He turned Freya down, kindly, and they stayed friends. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !TOD_FS(s) && (freya_declined || freya_friends)]
- `rowan_x_fiona_candle` On the ferry he kept Fiona's candle alight for her in a high wind. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn fiona_ferry_candle]
- `rowan_x_tod_thought_freya` At Fiona's Truth or Dare he said Freya was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_pippa` At Fiona's Truth or Dare he said Pippa was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Pippa."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_fiona` At Fiona's Truth or Dare he said Fiona was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Fiona."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_ashton` At Fiona's Truth or Dare he named Ashton, dryly, as the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Ashton. Somebody ought to."“ › wenn TOD_…]
- `rowan_x_tod_thought_marit` At Fiona's Truth or Dare he said Marit was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Marit."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_inya` At Fiona's Truth or Dare he said Inya was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Inya."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_kiss_freya` On a dare at Fiona's bonfire he kissed Freya. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_kissed_freya` He has kissed Freya. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 …]
- `rowan_x_tod_kiss_pippa` On a dare at Fiona's bonfire he kissed Pippa on the cheek. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Kiss Pippa on the cheek.“ › wenn TOD_AFF(s…]
- `rowan_x_tod_kiss_marit` On a dare at Fiona's bonfire he kissed Marit on the cheek. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Marit, across the fire, if she'll let …]
- `rowan_x_tod_kiss_inya` At Fiona's Truth or Dare he asked Inya, on Freya's dare, and she kissed him: 'Now it's not a dare, it's a dec… — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Inya, across the fire, if she wants to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]
- `rowan_x_tod_kiss_fiona_hand` On a dare at Fiona's bonfire he kissed the back of Fiona's hand. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Cross the circle and kiss the back of Fion…]
- `rowan_x_tod_kiss_bottle` Dared to kiss somebody at Fiona's bonfire, he kissed the bottle instead. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Pick up the bottle and kiss that.“]
- `rowan_x_tod_worst_loss` On Inya's dare at Fiona's fire he told the whole circle his worst ranked loss, move by move. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_na…]
- `rowan_x_fixed_dryer` He once broke a dryer at his aunt's laundromat, then fixed it himself (the belt). — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]
- `rowan_x_threw_mouse` He once threw a computer mouse at a wall after a bad ranked game. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A mouse. I threw it at a wall after a ba…]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"No. Not with everyone watching."“]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `sammy_x_imitates_fiona` He copies Fiona's walk, her pauses and her manner, and takes notes on them. — `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Go over and say hello. In the other voice."“]; `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"You've been doing her walk at the tomatoes for five minutes.…]; `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Stay here. I'll have a word with her."“]
- `sammy_x_admires_fiona` He admires Fiona's whole way of being and wants to know how she does it; he insists it is not a crush. — `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Stay here. I'll have a word with her."“]; `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_fiona_seen › Option „"That's Sammy. He'll follow you a…]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_movie_night` He came to the first Movie Night in the Student Lounge. — `mn_film` (Tag 11, „Der Piratenfilm“) [wenn SEAT(s) === id]
- `rowan_x_ff_door` After Freya's First Friday he let a very drunk Freya pull him to her door, past her own rule; Hedda and her f… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]
- `sammy_x_follows_fiona` He joins every club Fiona joins, about a minute after her, and believes she hasn't noticed. — Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100 (Romanze: `system.ROMANCE_STAGES`). Im Code: `AFFV("fiona", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (106):
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $place…]
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $place…]
  - +2 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Sheltered the flame“ [wenn nicht met_fiona › Option „Crouch and cup your hands round the lantern.“]
  - +1 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Asked instead of staring“ [wenn nicht met_fiona › Option „"It's broad daylight. What's the candle for?"“]
  - +1 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Didn't back away“ [wenn nicht met_fiona › Option „"You could move out of the wind."“]
  - +2 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Heard nothing“ [wenn nicht met_fiona › Option „"Hear what?"“]
  - +1 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Liked the wrong voice“ [wenn nicht met_fiona › Option „"It was a nice voice."“]
  - +2 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Tact“ [wenn nicht met_fiona › Option „Look at the horizon and say nothing.“]
  - +2 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Not frightened“ [wenn nicht met_fiona › Option „"No. Should I be?"“]
  - +2 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Nearly made her laugh“ [wenn nicht met_fiona › Option „"A little. Mostly of the matches."“]
  - +1 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Honest about being tired“ [wenn nicht met_fiona › Option „"I'm too tired to be frightened of anyone."“]
  - +2 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Asked about the lace“ [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]
  - +2 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Asked without flinching“ [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]
  - +2 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Said the risky thing“ [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]
  - +2 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Matched her deadpan“ [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]
  - +1 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Asked where she'll live“ [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]
  - +2 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Knew the card“ [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]
  - +1 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Asked about the name“ [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]
  - +2 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Asked the real question“ [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]
  - +3 `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) „Asked about the pin“ [wenn !row_b4_seen › Option „"That is a very good pin, Fiona. Where did it come …]
  - +3 `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) „Remembered her mother“ [wenn !row_b4_seen › Option „"Have you written to your mother yet, Fiona? About …]
  - +3 `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) „Answered honestly“ [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "f…]
  - +2 `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) „Matched her deadpan“ [über chat_row_b4 › wenn !(chat_maisie_done && chat_fiona_done && chat_leona_don…]
  - +1 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Beat her in the shade“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]
  - +2 `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) „Played to the end“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]
  - +1 `or_hall` (Tag 2, „Orientation in der Monia Hall“) „Asked about her bet“ [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k › Option „"Who bets …]
  - +1 `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) „Asked properly“ [Option „Ask Fiona what her family's firm does.“]
  - +1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Asked about the ghost light“ [Option „Ask Fiona why the ghosts need light.“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Said it, didn't stare“ [Option „"Truth."“ › Option „"Fiona."“ › wenn TOD_AFF(s, id) >= 20]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Kissed my hand properly“ [Option „"Dare."“ › Option „Cross the circle and kiss the back of Fiona's hand.“…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Found the loophole“ [Option „"Dare."“ › Option „Pick up the bottle and kiss that.“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked the right card“ [Option „"Ashton's question, then. Princess, or Empty Vessel?"“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked about the candle“ [Option „"The lantern on the ferry. Why bring a candle to sea at all?"“ › wenn !…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked about the candle“ [Option „"The candle on your porch rail. Why does it never go out?"“ › wenn row_…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Said nothing, kindly“ [Option „Push your own jam jar an inch toward hers, and say nothing.“]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Thanked me plainly“ [Option „"Thank you. That was the best one tonight."“]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Kept lit for, too“ [Option „"My aunt leaves the laundromat light on when I'm out. Same thing, I thi…]
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Teased the voice“ [Option „"So you do say 'Mom'."“ › wenn fiona_slip]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „A good dare“ [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn $tod_…]
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Wanted my voice done“ [Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › wenn $t…]
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Pried at my roommate“ [Option „Toward Leona.“ › wenn !tod_asked_leona && !tod_dared_leona › wenn nicht…]
  - +1 `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) „Spoke plainly for him“ [Option „"Stay here. I'll have a word with her."“]
  - +2 `mixer_ask` (Tag 4–5, „Einladung zum Bonfire Mixer“) „Said yes to Friday“ [über mixer_ask › wenn R.candidate(s) === id › Option „"I'd like that. Very much…]
  - +1 `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) „Was gentle about the circle“ [wenn !!tod_attended › Option „Quietly pass her the sugar. "Anytime you want the…]
  - -2 `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) „Repeated her secret over breakfast“ [wenn !!tod_attended › Option „"So you miss home. Anyone else ever told you that…]
  - +1 `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) „Shared his breakfast without making a thing of it“ [wenn !!tod_attended › Option „Say nothing. Put a bit of cheese from your own pl…]
  - +1 `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) „Liked her ledger“ [über lt4_love › wenn ASK(s) === id › Option „"Two columns, then. That's already…]
  - +1 `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) „Chose her ledger“ [über lt4_love › wenn !ASK(s) › Option „Pick Fiona's two-column ledger.“]
  - +1 `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) „Took her smoke instruction seriously“ [über lt5_love › wenn ROUTE(s) === id › Option „"My shirt will survive smoke."“]
  - +1 `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) „Said it plainly“ [über lt5_love › wenn ROUTE(s) === id › Option „"I'm looking forward to it. Real…]
  - -2 `bf_ghost` (Tag 5, „Fionas Geistergeschichte“) „Tried to spoil my ending“ [Option „Lean over and whisper the ending to Sammy before she gets there.“]
  - +1 `date_fiona` (Tag 5, „Das Date mit Fiona“) „Said yes to the long plan“ [Option „"I'm yours until you say otherwise."“]
  - +3 `date_fiona` (Tag 5, „Das Date mit Fiona“) „Caught my laugh and kept it“ [Option „Say nothing about it.“]
  - +2 `date_fiona` (Tag 5, „Das Date mit Fiona“) „Made me laugh twice“ [Option „"Do that again."“]
  - +2 `date_fiona` (Tag 5, „Das Date mit Fiona“) „Asked about the trade, properly“ [Option „"Tell me about the family business. Properly."“]
  - +1 `date_fiona` (Tag 5, „Das Date mit Fiona“) „Asked about the story“ [Option „"Was the ghost story true?"“]
  - +2 `date_fiona` (Tag 5, „Das Date mit Fiona“) „Under the light“ [Option „Kiss her.“]
  - +2 `date_fiona` (Tag 5, „Das Date mit Fiona“) „Gave me his jacket“ [Option „Give her your jacket.“]
  - +1 `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) „One turn, correctly done“ [Option „Ask Fiona.“ › wenn f.every(g => g(s))]
  - +1 `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“) „Honest for his sake“ [Option „"I lost track somewhere around 'and'."“]
  - +2 `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“) „Let the laugh go by“ [Option „Say nothing about it.“]
  - +1 `nm_band` (Tag 6, „Blaskapelle und Ringwerfen“) „Offered his arm, correctly“ [wenn !!(STORY.romance && STORY.romance.route(s) === id) › Option „Offer her you…]
  - +1 `mf_toaster_bench` (Tag 9–14, „Maisie baut den Dunkel-Toaster“) „Asked the client, not the builder“ [Option „"Why does it matter if somebody's watching?"“]
  - +2 `mn_fiona` (Tag 11, „Neben Fiona im Kino“) „Asked how I would have done it“ [Option „"What would you have done for him?"“]
  - +2 `mn_fiona` (Tag 11, „Neben Fiona im Kino“) „Held out his hand and waited“ [Option „Say nothing. Lay your hand on the sofa, palm up, where the glove was.“]
  - -1 `mn_fiona` (Tag 11, „Neben Fiona im Kino“) „Told me it was only a film“ [Option „"It's only a film, Fiona."“]
  - +1 `mn_fiona` (Tag 11, „Neben Fiona im Kino“) „Let the parrot pass“ [wenn nicht !!mn_fiona_film › Option „Say nothing about it.“]
  - +1 `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) „Spoke up“ [wenn nicht sf_defend_hushed › wenn sf_defend_rowan]
  - +1 `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“) „Held the wool, quietly“ [Option „Say nothing, and hold the wool.“]
  - +2 `fiona_porch_supper` (Tag 18–23, „Abendessen auf der Veranda“) „Gave my roommate a chair“ [Option „Pull out the third chair for Maisie.“]
  - … und 36 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- marit>fiona -1 ab Tag 5 „rivals“: 'The Raven' has presence without projection, which Marit considers cheating. She has written her a part.
- nathan>fiona +2 ab Tag 1 „friends“: The spooky one! Nathan thinks she is hilarious and has told her so, loudly, in the kitchen.
- pippa>fiona +2 ab Tag 8 „friends“: Best contrast on the island, and the only real laugh she has caught on film goes up an octave. Pippa has told nobody.
- camille>fiona +2 ab Tag 41 „friends“: {H=fiona?'Fiona' volunteers on the ward and sits with the Assimilated very correctly; Camille is grateful, and never quite leaves her alone…
- selene>fiona +2 ab Tag 12 „friends“: A performer who needs somewhere to stop performing. Selene keeps the small pool free on Tuesdays.
- oru>fiona +2 ab Tag 20 „friends“: A girl who has sat with the dead and is not afraid of them. Oru gave her a reading for nothing, which she does not do.
- sammy>fiona +2 ab Tag 5 „admirer“: He admires her as the real thing he is imitating and has asked her to teach him. Over the first weeks it becomes a friendship.
- leona>fiona +1 ab Tag 1 „roommates“: Fiona misses very little and repeats nothing. Leona is careful around her and grateful for it.
- maisie>fiona +1 ab Tag 1 „roommates“: Bungalow 4. Maisie has set fire to Fiona's lace curtain twice and rewired her candle sconce as an apology.
- fiona>maisie +1 ab Tag 1 „roommates“: Maisie is noise, sparks and kindness. Fiona knits her fireproof sleeves.
- fiona>leona +1 ab Tag 1 „roommates“: Bungalow 4. Fiona has noticed that the quiet one's corner looks unoccupied and that her suitcase is always locked, and has decided it is no…
- fiona>sammy +2 ab Tag 5 „friends“: The boy in the coat is sweet under the act. She wishes he would drop it and say good morning.
- fiona>dmitri +2 ab Tag 9 „friends“: Truly nocturnal, truly hollow-eyed, and not trying. She takes her knitting to the porch at one in the morning to keep him company.
- fiona>tobias +2 ab Tag 6 „friends“: He leaves flowers on the porch and then has nothing to say. She would like him better if he said it.
- fiona>gideon -2 ab Tag 10 „distrusts“: The boy in white gloves is rude to everyone near her and has never spoken to her directly. She finds it tiresome.
- fiona>marit -1 ab Tag 5 „rivals“: Two stage managers of their own entrances. Fiona thinks Marit is all footlights; she also goes to every rehearsal.
- fiona>oru +2 ab Tag 20 „friends“: She went to the night market intending to out-eerie the fortune teller, and came away feeling about nine years old.
- fiona>camille +2 ab Tag 41 „friends“: {H=fiona?Volunteers on the ward without being asked and sits with the Assimilated, very correctly.|After the first collapse she volunteers …
- fiona>pippa +2 ab Tag 8 „friends“: Pippa photographs her without the usual nonsense, and once caught her laughing and deleted nothing but promised silence.
- fiona>selene +2 ab Tag 12 „friends“: The spa attendant asked her straight off what she sounds like when she is not working. Nobody else has.
- fiona>nathan -2 ab Tag 1 „distrusts“: He asked her on the first day whether she was ill or 'doing it on purpose'.
- tobias>fiona +2 ab Tag 6 „friends“: She talks about death the way the boxing coach did: plainly. He respects that more than he can say.
- dmitri>fiona +2 ab Tag 9 „friends“: The girl from bungalow 4 knits in the dark and talks about funerals like recipes. Good company. He has not noticed anything else.

Änderungen in Szenen:
- Haltung fiona→baylee +1 (Agreed to mind Branden for her evening) — `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“)
- Haltung marit→fiona +1 (Saved her an entrance) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung fiona→sammy +1 (Asked her the right question) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Sammy's had his hand up all night. Let him ask."“]
- Haltung fiona→marit +1 (Filled the silence after her secret kindly) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Give her a small nod. Let her fill it.“]
- Haltung fiona→leona +1 (Moved a candle closer after her secret) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung sammy→fiona +1 (Heard her secret and liked her the more for it) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung fiona→sammy +1 (Stayed behind to help with the candles) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung fiona→sammy +1 (Said he admires her, kindly meant) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dare…]
- Haltung fiona→sammy +1 (Spoke to the circle in his own voice) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dare…]
- Haltung fiona→maisie +1 (Refused to do her voice) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_da…]
- Haltung fiona→marit +1 (Commentated a round with nobody the joke) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dare…]
- Haltung fiona→pippa +1 (Described her kindly, as a photograph) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Pippa.“ › wenn !tod_asked_pippa && !tod_dare…]
- Haltung fiona→sammy +1 (Wants to learn her manner, not have her drop it) — `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Stay here. I'll have a word with her."“]
- Haltung sammy→fiona +1 (Called his pause creditable) — `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Stay here. I'll have a word with her."“]
- Haltung fiona→sammy +1 (Prefers her own voice to the card) — `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- Haltung sammy→fiona +1 (Called him Sammy for the first time) — `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- Haltung fiona→gideon -1 (Called her a witch and Sammy her apprentice) — `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“)
- Haltung sammy→fiona +1 (Defended his coat before the whole Quad) — `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“)
- Haltung fiona→sammy +2 (Defended her to Gideon in his own voice) — `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [wenn nicht sf_defend_hushed]
- Haltung fiona→sammy +1 (Stood beside her when Gideon started) — `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [wenn sf_defend_hushed]
- Haltung fiona→maisie +1 (Kept her promise from the fire) — `mf_toaster_gift` (Tag 15–22, „Die Übergabe des Toasters“)
- Haltung maisie→fiona +1 (Knitted her fireproof sleeves) — `mf_toaster_gift` (Tag 15–22, „Die Übergabe des Toasters“)
- Haltung fiona→rowan -1 (Repeated what was said at the fire) — `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) [wenn !!tod_attended › Option „"So you miss home. Anyone els…]
- Haltung fiona→sammy +1 (He thanked her for beating him, and she rather liked it) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_fiona_seen]
- Haltung sammy→fiona +1 (She told him he stands too straight to be ominous) — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn !(s.relLog || []).some(r => r[0] === "sammy" && r[1] =…]
- Haltung fiona→branden +1 (He beat her loudly, which she respected) — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) !== "fiona"]
- Haltung fiona→rowan +1 (The light left on for him) — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- Haltung fiona→trixie +1 (Shrieked at exactly the right moment of her ghost story) — Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id]…]
- Haltung georgie→fiona +1 (Not-invited her very nicely, by sealed letter) — Freetime georgie [wenn !s.flags[seen] && !!s.flags["met_" + id]]
- Haltung bex→fiona +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- … +14

### Flags rund um Fiona Blackwood (gesetzt → gelesen)

- `bf4_fiona_blurted` ← `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) → `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“)
- `bf4_fiona_kind` ← `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) → nirgends gelesen
- `bf4_fiona_silent` ← `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) → nirgends gelesen
- `bf_danced_fiona` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) → nirgends gelesen
- `chal_fiona_no` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) → nirgends gelesen
- `date_fiona_laugh` ← `date_fiona` (Tag 5, „Das Date mit Fiona“) → `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), `date_fiona` (Tag 5, „Das Date mit Fiona“)
- `date_fiona_met` ← `date_fiona` (Tag 5, „Das Date mit Fiona“) → `date_fiona` (Tag 5, „Das Date mit Fiona“)
- `date_kiss_fiona` ← `date_fiona` (Tag 5, „Das Date mit Fiona“) → `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), `fiona_porch_supper` (Tag 18–23, „Abendessen auf der Veranda“), `mn_fiona` (Tag 11, „Neben Fiona im Kino“)
- `fiona_blackport` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), `lore1_frame` (Tag 3, „Lore & History, Stunde 1 – Überblick: Spiel, Liga, Academy, Pixel Planet“)
- `fiona_blackport_vessel` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) → nirgends gelesen
- `fiona_burial_card` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) → Freetime fiona
- `fiona_ferry_candle` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) → `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“), `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“), `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), +2
- `fiona_ferry_met` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“)
- `fiona_funeral_home` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“), `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `date_fiona` (Tag 5, „Das Date mit Fiona“)
- `fiona_knows_laundromat` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- `fiona_said_story_time` ← Freetime fiona → Freetime fiona
- `fiona_slip` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“), `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“)
- `lt4_ledger_fiona` ← `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) → nirgends gelesen
- `mn_fiona_asked` ← `mn_fiona` (Tag 11, „Neben Fiona im Kino“) → nirgends gelesen
- `mn_fiona_film` ← `mn_fiona` (Tag 11, „Neben Fiona im Kino“) → `mn_fiona` (Tag 11, „Neben Fiona im Kino“)
- `mn_fiona_hand` ← `mn_fiona` (Tag 11, „Neben Fiona im Kino“) → nirgends gelesen
- `pl2_fiona` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → `placement_r2` (Tag 1, „Placement Runde 2“), `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), Logik in 47-placement-afternoon.js
- `rel_fiona_leona` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `rel_maisie_fiona` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_sammy_fiona` ← `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“), +1 → nirgends gelesen
- `tod_fiona_secret` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), `date_fiona` (Tag 5, „Das Date mit Fiona“), Freetime freya, Freetime hedda, +4
- `tod_kissed_fiona` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `date_fiona` (Tag 5, „Das Date mit Fiona“), Freetime fiona
- `tod_named_fiona` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `tod_sammy_asked_fiona` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), Freetime sammy
- `wager_isle_fiona_won` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
