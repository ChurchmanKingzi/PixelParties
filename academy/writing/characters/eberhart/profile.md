---
id: eberhart
kind: profile
---

# Eberhart von Düsterwald — Profil

> Grundlage: Bibel `cast.CAST.eberhart` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Eberhart ist der breite Junge mit der Narbe, der auf dem Vordeck fremde Koffer rechtwinklig stapelt, ohne dass ihn jemand darum gebeten hat. Pixel Parties ist für ihn eine Kampfkunst: Distanz, Takt, Nerven, und die Karten sind nur die Waffe. Er trainiert nach einem Plan an der Wand, sagt fast zu allem höflich nein und meint es nie unfreundlich; er hat nur nie gelernt, warm abzulehnen. Hinter der Disziplin steht ein Bruder, der begabt war und mit fünfundzwanzig fertig. Antrieb: morgen besser sein als heute und dabei in Ruhe gelassen werden. Beides gelingt nicht: Mikoto, die Katze und ab Tag 3 ein Gefühl, das nicht im Plan steht (siehe Geheimnisse, Hedda).

## Stimme
- **Knapp, förmlich, eben.** Er beantwortet, was gefragt wurde, und wartet dann. Volle Formen, keine Kurzformen („I do not“, „It is not my cat“). Unter Druck zeigt sich die Wortstellung seiner Muttersprache („Properly asked, it is a pleasure to give.“).
- **„One“ statt „you“ für allgemeine Regeln** („One does not change the draw because the opponent talks“, „If one stands correctly, one can hear the cards through it“). Höchstens einmal je Box.
- **Großzügig nur bei Technik.** Über Training, Haltung, einen guten Zug wird er genau und fast warm („Hands can be trained. Eyes mostly cannot.“; „Your third turn was honest. The fourth was afraid.“).
- **Trockener Witz, den man erst nach einem Moment bemerkt:** „I declined presence.“; „There is a rope swing.“; „It is not my cat.“ Die Formel „Flatly:“ vor der Pointe ist schon oft verwendet: in neuem Text nicht mehr.
- **Tic (Bibel: höchstens einmal je Szene, die meisten ohne):** die kurze, korrekte Verbeugung statt hallo, danke, auf Wiedersehen. Verbraucht in jeder Begrüßungsfassung der Freetime („A short, exact bow of the head“) und im Vorrat. Neue Szenen: nur, wenn die Verbeugung etwas ersetzt, was er nicht sagen kann.
- **Zählen und Messen:** Schritte (41 um das Fährdeck, 610 zu den Domes), Minuten (elf statt zehn), Wiederholungen (zehn Riffles, ein Abheben, zehn Riffles). Eine Zahl je Szene reicht.
- **Anrede für Rowan:** „Vance“ (Freetime, Vorrat, STYLE). In der Fähre nach der Vorstellung „Rowan“; das ist die Ausnahme. Er wechselt zu „Rowan“ erst bei **Friend**, einmal und mit Absicht, und bleibt dann dabei (Flag `eberhart_calls_rowan`, O-195): am Ende des Kampfes in „The Regimen“, wenn Rowan dort Friend ist, sonst im ersten Gespräch nach Erreichen von Friend (`q_eberhart_name`, nicht während die Quest läuft). Text nach dem Wechsel sagt „Rowan“ (wörtlich; die Anzeige setzt den Namen ein). Andere nennt er beim Nachnamen: „Yamaguchi“, „Aldane“, „Mann“, „Park“, „Miss Camara“, „Fullington“.
- **Er sagt NIE:** „Ebi“; „von“ ohne Formular; „fun“ als Grund; etwas über seinen Bruder vor Trusted; eine Klage über Mikoto vor Dritten; ein Kompliment, das nicht stimmt. Er trinkt nicht und wettet nicht.

## Dialogproben
- Begrüßung Stranger: "Vance." He finishes the set first: ten riffles, a cut, ten riffles. "Now. You wished to say something."
- Begrüßung Friendly: "You are up early. That is not a reproach. It is an observation, and a good one."
- Begrüßung Friend: "Rowan." A pause long enough to show it was chosen. "I have decided that it is shorter. Sit, if you are staying."
- Begrüßung Trusted (in Akt 1 nicht erreichbar): "I have been reading. Not the regimen. The other book. You may ask the title once."
- Ärger (jemand ahmt Mikotos Lachen nach): "You will stop. Now. And tomorrow, when you see him, you will say good morning, and you will mean it."
- Verlegenheit (Hedda, ab Tag 3): "I carried Miss Njord's crate to the kitchen. She had not asked. She said so, twice." He looks at his hands. "They did it before I had decided to."
- Freude: "Delgado watched my second turn and said nothing. Nothing at all, for forty seconds." It is, unmistakably, a good day. "That has not happened before."
- Über sein Deck: "Toras is not a mascot. He is the correct tool. Every weapon, each on its beat. If I lose, it is never the weapon."
- Über Karten allgemein: "A shuffle is footwork. If it is sloppy, the rest is already lost; one has only not noticed."
- Kritik an Rowan (Friendly, nach einem Duell): "You attacked on the fourth turn because you were afraid of the fifth. Next time, be afraid on the fifth. It is cheaper."
- Wenn Rowan von Konrad weiß (`eberhart_secret`, Trusted): "He could do anything. Everybody said so. That is the danger. If one can do anything, one does not have to do it today."
- Über die Katze (Friend, `eberhart_7` bekannt): "She sleeps on the regimen. On Thursday's line. It is not my cat. I have moved Thursday."

## Geheimnisse
- **Familie (tief, `eberhart_secret`, `eberhart_8`):** Schloss Düsterwald ist ein Konferenzhotel, der Vater verwaltet den Parkplatz „with great dignity“. Der ältere Bruder Konrad, der Begabte, trank sich aus der Universität und kam nach Hause. Seitdem führt Eberhart ein Tagesprotokoll. Bekannt sind nur Andeutungen: „For forms“ (`eberhart_von_asked`), „My father is proud on Sundays, before lunch“ (bonfire). Den Titel ohne Geld darf Rowan ab **Friend** erfahren, Konrad erst bei **Trusted**. Trusted ist in Akt 1 nicht erreichbar (höchstens 55 bis Tag 26).
- **Gedichte (`eberhart_9`):** liest nachts ein kleines, abgegriffenes Buch. Das ungenannte Buch auf der Einkaufsliste (`eberhart_x_town_list`). Ab **Friend** sieht Rowan das Buch, ab **Trusted** den Titel. Vorschlag: deutsche Romantik in einer zerlesenen Ausgabe, ohne Titelnennung in Akt 1.
- **Die Mensur-Narbe (`eberhart_4`):** kein Geheimnis, aber er erklärt sie nur als „mark of having stood still“. Mehr (Studentenkorps, ein einziger Hieb, nicht gezuckt) ab **Friend**.
- **Hook-Up Haunting, Stand 14.12.2026 (Spielgestalter, geht dem Folgenden vor):** In der Nacht von Tag 2 auf 3 verschwindet der Widerschein in der Rare Hall: der Geist besucht ihn (Rowan sieht nur Licht, nicht den Geist). Hedda ist ebenfalls schon besucht. Eberhart ist der **aktive Part** und wirbt um Hedda; sie findet es erst awkward, **stimmt aber bis Freitag (Tag 5) Date und Tanz zu, verdächtig schnell**; beide tanzen am Freitag zusammen. Ihr „Bei Heddas Nein zieht er sich zurück“ gilt weiter, bis das Ja kommt.
- **Hedda (Bibel `plot.ENTITIES.hookup_haunting`, ab Tag 3):** Er verliebt sich heftig in Hedda Njord (Commons, Bungalow 2) und zeigt es. Sie findet es unangenehm. Im Code eingeführt über Taten in der Freetime (`93-talk-g3.js`: Vorratszeilen ab Tag 3 mit `met_hedda` – Kiste zur Küche, Tor und Ende der Commons-Reihe, Petition ungelesen unterschrieben; week2: Hedda geht vorbei, er verliert beim Mischen den Faden, `eberhart_x_smitten_hedda`). Regeln: Ab Tag 3 ist es sichtbar, aber alltäglich erklärbar (Slow Burn, kein Zauber am Tag). Er versteht sich selbst nicht und behandelt es wie eine Verletzung im Training: „It is not in the regimen.“ Er wirbt förmlich und ungeschickt (trägt Kisten, unterschreibt ungelesen ihre Petitionen, verbeugt sich, steht am Ende der Commons-Reihe, wenn er ohnehin das Tor prüft). Sie ist vegan, laut und misstrauisch; seine Korrektheit hält sie für Pose. Bei Heddas Nein zieht er sich korrekt zurück und kommt am nächsten Tag doch wieder. Keine Bedrängung über ein höfliches Maß hinaus: Er hört auf, wenn sie es sagt, und leidet ordentlich.
- **Priya:** frühere Bibel-Neigung zu Priya ist gestrichen (ENTITIES: „removed“). Respekt bleibt (ein Nicken am Morgen), keine Romantik.

## Wünsche und Ängste
- **Will (Akt 1):** der Freshman Cup (angemeldet, Tag 16–18); der zweite Zug, „honest and slow“, soll schneller werden, ohne unehrlich zu werden; ein Fechtklub im Frühjahr, wenn jemand ordentlich fragt; die leere Turnhalle. Tiefer: morgen besser als heute, und in Ruhe gelassen werden (`eberhart_want`), ohne ausgeschlossen zu werden (`eberhart_like_3`).
- **Fürchtet:** wie Konrad zu werden: begabt, bewundert und mit fünfundzwanzig fertig (`eberhart_fear`). Alles, was nach Talent statt Arbeit aussieht, macht ihn misstrauisch, auch bei sich. Im Alltag: Unordnung, Clownerei am Tisch (Bibel `tilt`), Betrunkenheit. Ab Tag 3 neu: ein Gefühl, das er nicht trainieren kann.

## Stärken und Schwächen
- **Stärken:** Disziplin; ehrliche, genaue Kritik; beschützt Schwächere ohne Aufhebens (`eberhart_x_protects_mikoto`, `eberhart_dislike_4`); trägt fremde Lasten und geht, bevor man danken kann (`eberhart_5`); beobachtet Gegner, bevor er fordert (`eberhart_x_scouts_first`); verlässlich wie das Tor um zehn.
- **Schwächen:** ungesellig bis zur Unhöflichkeit; kann nicht warm ablehnen; wird starr gegen Gegner, die nicht ernst spielen; hält Talent für verdächtig und Pausen für Schwäche; schlecht in Lore („for the art department“); zeigt Zuneigung nur durch Taten, die man leicht übersieht (Münzen zurück, Stundenplan für Mikoto). Ab Tag 3 macht ihn die Sache mit Hedda unbeholfen, und er weiß es.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** höflich, knapp, prüfend. Bietet Information (Tor, Termine, wer spielenswert ist) und lehnt alles andere ab. Optionen: schweigend neben ihm trainieren (Bibel `eberhart_e1`); die Verbeugung erwidern (`eberhart_like_4`); um ein Spiel **ordentlich** bitten (ab Woche 2, `eberhart_x_ask_properly`).
- **Friendly (26–50):** Er kritisiert Rowans Spiel genau und ungefragt, was bei ihm Zuneigung ist. Er lässt Rowan um fünf in die Halle und um zehn ans Tor mitkommen. Neue Optionen: die Katzenfiktion mittragen (`eberhart_e2`); eine gute Tat nicht kommentieren; ihn zu einem Rückspiel ordentlich auffordern (`eberhart_like_7`).
- **Friend (51–75):** nennt ihn „Rowan“. Erzählt vom Titel ohne Geld, von der Mensur, zeigt das Buch, ohne es zu öffnen. Fragt um Rat bei Hedda, umständlich. Neue Optionen: ihm ehrlich sagen, dass Hedda nein meint; mit ihm den Fechtklub fürs Frühjahr planen; mit ihm vor dem Cup die Gegner studieren.
- **Trusted (76–100, nach Akt 1):** Konrad; der Titel des Buches; die Angst vor fünfundzwanzig. Er bittet Rowan, ihm zu sagen, wenn er „hart wird wie der Vater“ oder „leicht wie der Bruder“. Optionen: ehrliche Analyse vor seiner Herausforderung (Bibel `eberhart_e3`, Akt 2).

## Wissenstore
- `eberhart_6` / `eberhart_dislike_1` (Spitzname „Ebi“) → **weiß es:** Rowan darf „Ebi“ einmal im Scherz sagen; Eberhart antwortet mit Schweigen und einer zu tiefen Verbeugung. **Nicht:** Er erwähnt Mikotos Namensgebung nie selbst.
- `eberhart_7` (Katze) → **weiß es:** Rowan trägt die Fiktion („your not-cat“), Eberhart dankt mit einem Nicken. **Nicht:** „There is a cat. It is not mine.“ Mehr kommt nicht.
- `eberhart_8` / Flag `eberhart_von_asked` → **weiß es / gefragt:** Er nennt den Titel ruhig und ohne Stolz („For forms.“) und wechselt nicht das Thema. **Nicht:** Fragen nach dem „von“ sind ihm unangenehm (`eberhart_dislike_5`), die Antwort bleibt ein Satz.
- `eberhart_x_harder_regimen` / `eberhart_x_second_turn` → **weiß es:** Er spricht mit Rowan wie mit einem Trainingspartner, nennt Uhrzeiten, bittet um Kritik (`eberhart_like_2`). **Nicht:** „I train.“
- Hedda (`eberhart_x_smitten_hedda`, k66) → **weiß es:** Er gibt es zu, steif, und bittet um Diskretion. **Nicht:** Rowan sieht nur die Taten (Kisten, Tor, Verbeugungen in Richtung Bungalow 2). Eberhart erklärt nichts.

## Kontinuität
- **Fähre (`meet_eberhart`: `ferry_eberhart`, `chat_eberhart`, `chal_eberhart`):**
  - stapelt fremde Koffer rechtwinklig, „Thumbs outside the handle“.
  - „For forms“ (`eberhart_von_asked`); „Do you train?“; 41 Schritte ums Deck.
  - Narbe: „mark of having stood still“.
  - Shuffle-Szene: „The hands know it. They are only not used to eyes … A gull. It has eyes.“ (`eberhart_saw_shuffle`, `eberhart_shuffle_owed`).
- **Insel (`isle_eberhart`):** 610 Schritte zu den Domes; Mikoto „Ebi“; „One does not change the draw because the opponent talks“; „you may tell me which person“ (wer Mikoto verspottet).
- **Placements:** 3–0: Park (R1), Miss Camara, die summte (R2, „not unpleasant“), Aldane (R3, „very nearly reached the wall first“). Die Stühle sind zu niedrig; der Floor Judge schrieb es auf.
- **Freetime Woche 1:**
  - evening1: prüft das Tor um zehn; Mikotos Kreidelinie, „I step over it with care“; „I sleep at a quarter past ten“ (nach der Torprüfung um zehn).
  - day2: „Near the top of the bottom“; heute niemand gefordert, nur beobachtet; „ask properly after the first week“.
  - classes: Delgado (Präsentation „should have been sixty“), Santángel ruft nach Rang auf, Ashdown/Lore schlecht.
  - club_fair: kein Fechtklub, „I declined presence“, Frühjahr.
  - bonfire: „correct no“, ggf. neun Uhr, elf Minuten (`talk_eberhart_nine`, `bf_shell`); Mikotos Bericht zweimal gehört; „My father is proud on Sundays, before lunch.“
  - town: leere Turnhalle, schwerer Sack zwei Stunden; Liste mit Schuhcreme, schwarzen Hüllen, ungenanntem Buch.
  - beach: Schwimmen um sechs, ein Kilometer zur Boje; „There is a rope swing.“
- **Woche 2:** „Seven bouts. Five won. Two I learned from.“; 4:30-Regime; Freshman Cup angemeldet; Mikotos Stundenplan mit „Mikoto: seven“; elf Münzen zurückgelegt.
- **Feste Details:** rote CP-Jacke, Ärmel hochgeschoben, blauer Kragen kantig, goldene Medaille, polierte Schuhe, Eisenhantel. Zimmer R101 mit Mikoto. Plan an der Wand, rechtwinklig angepinnt.
- **Flags, auf die künftiger Text reagieren MUSS:** `talk_eberhart_nine` (Bonfire-Zusage), `q_eberhart_fday` (Quest „The Regimen“ bestanden: Rowan ist sein Trainingspartner, Abschrift an der Wand), `q_eberhart_lapsed` (dreimal verpasst: er erwähnt den Plan nicht mehr), `eberhart_shuffle_owed` / `talk_eberhart_shuffled` (Rowan schuldet ihm zehn Minuten Mischen unter seinen Augen; die Freetime mahnt es an. Ist es eingelöst, nie wieder fordern, höchstens einmal anerkennen), `mikoto_rowrow` / `mikoto_no_nickname` (wie Mikoto Rowan nennt; Eberhart kommentiert es nie), `eberhart_calls_rowan` (er sagt „Rowan“ statt „Vance“; jede neue Eberhart-Zeile mit Anrede muss es abfragen).
- **Ungelesene Flags als Anknüpfung:** `chal_eberhart_no` (Rowan hat die Fährforderung abgelehnt: ab Woche 2 „You declined on the ferry. Correctly.“), `eberhart_knows_screen` (er weiß, dass Rowan jahrelang am Bildschirm spielte: „That is training. The table is only a different floor.“ → Friendly-Zeile, die Rowans Bildschirmjahre als Training behandelt), `eberhart_von_asked`, `rel_mikoto_eberhart`.
- **Widersprüche, nicht weiterführen:** Größe (Bibel „short and thickset“, Fähre „not tall“) gegen Mikotos „a very tall person“ / „The tall one“ (`meet_mikoto`, `isle_mikoto`). Lesart: Für Mikoto ist jeder groß, der breit steht; in neuem Text nie „tall“. Schlafenszeit „nine“ gegen Torprüfung „ten“: Lesart: Er prüft das Tor um zehn vor zehn auf dem Weg zurück und liegt um zehn; „nine“ nicht wiederholen. Regime: Bibel fünf Uhr, ab Woche 2 halb fünf, Schwimmen um sechs, Halle vor sieben belegt.
- **Hedda ab Tag 3 (Freetime):** „I carried Miss Njord's crate to the kitchen. She had not asked. She said so, twice.“; „I check the gate at ten. Then the end of the Commons row … It is not in the regimen.“; ab Tag 5 die ungelesen unterschriebene Petition. week2: „I lost count.“ A pause. „I do not lose count.“ Beim Picket (Tag 22) ist noch nichts geschrieben.
- **Quest „The Regimen“ (eigene, `71-q-eberhart.js`, ab 50 Zuneigung, Start nachmittags in der Halle, Tag 9–60):**
  - Er hat Rowan viermal spielen sehen, ohne dass Rowan ihn bemerkte („One is not meant to.“): „In the second hour you play like a man who would like to sit down.“ Getipptes Blatt THE REGIMEN mit Rowans Nachname und Initiale; sieben Morgen um fünf in der Halle, Ruhetage stehen als REST darauf. Das Blatt behält ER und schreibt jeden Morgen ein Wort mit Bleistift (STOOD, WON, IN TIME, LATE, FELL; zuletzt BOUT); am Ende bekommt Rowan es (Gegenstand „Eberhart's Regimen“).
  - Halle um fünf: Schlüssel von Delgado für fünf bis sechs, schriftlich erbeten („She gave it to me without looking up.“, `eberhart_x_gym_key`); ab sechs gehört sie dem Battle Team (sein Satz aus Woche 2 „Before seven the gym is the Battle Team's“ war „not exact“; er berichtigt ihn selbst), er gibt den Schlüssel ab und geht zur See. Danach wieder sein Regime (halb fünf Treppe, sechs See). Klopft an einem Plan-Morgen Sunny (Morgen nach dem Date), schreibt er selbst REST ein und sagt am nächsten Morgen nur: „At six I saw you at the pool, with Miss Aldane.“
  - Gewichte: eine Zusatz-Action auf seiner Seite in jeder Runde („In earnest, nobody will have it. Then it will feel light.“, `eberhart_x_weights`); sechs Trainingsmorgen mit eigenem Ziel, Morgen III mit getauschten Decks. Ergebnisse brechen die Serie nie, nur ein verpasster Morgen („A MORNING MISSED, THE SHEET BEGINS AGAIN AT I.“); höchstens drei Blätter („I do not write a fourth.“), danach still vorbei (`q_eberhart_lapsed`: „A regimen that has been begun three times is a wish.“).
  - Der Kampf am siebten Morgen: Tisch statt Matte, richtige Verbeugung aus der Hüfte; danach „Tell me what I did wrong. Exactly.“ (`eberhart_x_asked_criticism`). Hat Rowan seine Hände beobachtet (`q_eberhart_watched`), kann Rowan sagen, dass seine zweite Action immer auf Toras geht; dann schreibt er eine Bleistiftzeile unter seinen eigenen Plan an der Wand (`STORY.regimen.amended`). Var `q_eberhart_crit` (exact|deck|vague|fun|none).
  - Danach hängt eine Abschrift seines Plans mit Rowans Namen neben seinem an der Hallenwand („It is there so that the wall knows.“, `eberhart_x_copy_pinned`, `STORY.regimen.pinned`); Gespräch „About the wall in the gym…“ (`eberhart_x_training_partner`). Künftiger Text darf Rowan als seinen Trainingspartner behandeln, wenn `q_eberhart_fday` gesetzt ist.
  - Der Plan an der Wand ist rückwirkend immer da (Stelle „Eberhart's regimen“ in der Halle; `71-q-eberhart-plan.js`). Die Quest sagt „Vance“, bis er gewechselt hat (`VN` in 71-q-eberhart.js); der Wechsel liegt am Ende des Kampfes, wenn Rowan dort Friend ist (O-195).
- **Quest „Name a Set“ (Mikoto):** Lieblingskarte Shield of Death; der Name soll wahr sein und kurz genug, um ihn vor dem Hinsetzen zu sagen (`eberhart_x_set_shield`). Echo nach dem Release (`q_mikoto_echo_eberhart`).

## Beziehungen
- **Mikoto:** Er hat ihn nicht gewählt und würde nie umziehen. Er tritt mit Sorgfalt über die Kreidelinie, legt Münzen zurück, schreibt ihm einen Stundenplan und will den Namen jedes Spötters. Er sagt nie ein freundliches Wort über ihn, nur freundliche Taten.
- **Hedda:** siehe Geheimnisse. Ab Tag 3 sichtbar, für sie unangenehm. Er nennt sie „Miss Njord“ und kann ihren Vornamen nicht aussprechen, ohne stehen zu bleiben.
- **Sunny (Aldane):** will ein Rückspiel; kommt zweimal an die Hallentür, um ihm den Strand anzukündigen. Er respektiert ihr Training und findet ihr Spiel zu schnell.
- **Freddie (Miss Camara):** summte am Tisch; er hat seither darüber nachgedacht. Kein Interesse, nur Verwunderung.
- **Lilia Mann:** oben auf der Ladder, spielt am Wochenende um Geld; er findet das bedauerlich und ihren Namen dort oben „also a kind of discipline“.
- **Coach Delgado (Rox):** gab ihm das härtere Programm ungefragt; er dankt, indem er es erfüllt.
- **Teobalt, Baylee, Noor, Willas:** Menschen, die ohne Gerede etwas tun; seine bevorzugte Gesellschaft.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 20 J. · **männlich (he/him)** · CP · rare R101 · Deck „Iron Parade (Fighting, Toras)“ · nicht romanceable

### Auftritte in erzählten Szenen (18)

- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 4 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 · `meet_eberhart` (character/optional, 88 Zeilen) — Auf dem Vordeck schichtet ein breiter Junge mit Narbe fremde Koffer rechtwinklig, ohne darum gebeten worden zu sein: Eberhart von Düsterwald, der nur auf Frage…
- Tag 9–60 14:00 · `q_eberhart_start` (side/skippable, 17 Zeilen) — Nachmittags in der Halle räumt Eberhart die Hantelscheiben nach Größe ein. Er hat Rowan viermal spielen sehen, ohne dass Rowan es merkte („One is not meant to.…
- Tag 10–95 05:00 · `q_eberhart_mornings` (side/skippable, 71 Zeilen) — Um Punkt fünf schließt Eberhart die Halle auf (Schlüssel an einer Schnur), macht eine Lichtreihe an, legt die Matte rechtwinklig zu den Dielen. Zehn Minuten Mi…
- Tag 17–95 05:00 · `q_eberhart_bout` (side/skippable, 18 Zeilen) — Am siebten Morgen brennen alle Lichter, statt der Matte stehen Tisch und zwei Stühle. Eberhart in der roten Jacke, zugeknöpft: „No weights today.“ Er verbeugt …
- Tag 19 09:00 · `cup_r1` (main/optional, 4 Zeilen) — Einchecken bei Lucas und Anni am Richtertisch, Pilars Armbinden und Tomis Wettbuch (eine Wette, 5/10/20 SC; Georgie hat keine Linie). Dann Spielerbesprechung u…
- Tag 19 11:50 · `cup_r2` (main/optional, 4 Zeilen) — Runde 2 nach Bilanz. Gideon spielt Ed an Tisch eins herablassend weg; danach Baylees neun Wörter am Geländer, die Scouts oder Gideons Tisch. Mittagessen mit Ta…
- Tag 19 13:20 · `cup_r3` (main/optional, 4 Zeilen) — Rowans dritte Runde, dann die Szene des Tages an einem anderen Tisch: Rana, die das Jahr wiederholt, hat gegen Freya Matchball, und ihre Hände stocken. Ein Bli…
- Tag 19 14:10 · `cup_r4` (main/optional, 4 Zeilen) — Letzte Runde, die Bubble: Kann Rowan noch in die Top 8, ist das sein Spiel. Um drei liest Zeynep die Ergebnisse von unten nach oben vor; die Setzkarte.
- Kurzauftritte (1–2 Zeilen): `pl_r1_watch`, `pl_r3_watch`, `or_tour_rare_tower_talks`, `rl_teammates`, `bf_figures`, `q_mikoto_asks`, `mn_bex`, `cup_watch`, `q_mikoto_release`

### Kennenlernen (`met_eberhart`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_eberhart` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“), `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“), `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“), `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“), `cup_watch` (Tag 19, „Cup von außen“), Freetime eberhart, `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)

### Was Rowan über Eberhart von Düsterwald erfahren kann (68 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `eberhart_habit` [habit] a short, correct bow of the head in place of hello, thank you or goodbye — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht isle_eberhart_done › wenn !met_eberhart]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime eberhart [wenn !s.flags["met_" + id]]; +2
- `eberhart_x_anime` [hobby] He has seen exactly one anime, Fate/Zero, because his roommate insisted, and considers Saber's code the only sensible thing in it. — *möglich*: `mn_bex` (Tag 11, „Neben Bex am Projektor“) [Option „Trade lines about the film, fast.“ › wenn !!s.vars && s.vars.bxr_who ==…]; Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"] === i › wenn nicht …]; Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k] › wenn nicht !!s.va…]
- `eberhart_x_ask_properly` [plan] He would not play ranked in the first days; asked properly after the first week, he agreed to a game on the Terraces. — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_bad_at_lore` [skill] He is bad at Lore & History: he told Prof. Ashdown that the story on a card is for the art department. — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_bonfire_nine` [plan] He agreed to come down to the Bonfire Mixer for ten minutes at nine, when nobody would make a fuss. — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_checks_gate` [habit] He checks the main gate himself at ten, because nobody else does. — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_coins_back` [relation] He found eleven coins in his cup from Mikoto and quietly put them all back. — *möglich*: Freetime mikoto [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_dawn_swim` [habit] He swims a kilometer out to the buoy and back at six in the morning, before anybody else is on the beach. — *möglich*: System 71-q-eberhart-plan.js [wenn ((cur(s) || {}).day || 1) >= 8]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_dorm` [history] He lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht isle_eberhart_done › wenn !met_eberhart]
- `eberhart_x_fences` [hobby] He fences, and asked for a fencing club; there is none on the island. — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_fencing_club_spring` [plan] He might start a fencing club in the spring, if somebody asked properly. — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_harder_regimen` [history] Coach Delgado gave him a harder regimen without his asking; he does it, and now rises at half past four. — *möglich*: `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“); Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_keeps_room` [relation] He will not ask to move out of Rare Hall 101 away from Mikoto: 'One does not change the draw because the opponent talks.' — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]
- `eberhart_x_listened_twice` [relation] He listened to Mikoto's whole account of the Bonfire Mixer, twice, at eleven at night. — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_paces` [habit] He measures distances in paces: the ferry deck is a hundred and twelve round, Rare Hall to the domes six hundred and ten. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht isle_eberhart_done]
- `eberhart_x_protects_mikoto` [relation] He wants to be told the name of anyone who mocks Mikoto for his laughing. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]
- `eberhart_x_regimen_wall` [habit] A typed copy of his regimen hangs on the gym wall between the hoop and the scoreboard, with a drawing pin in each corner, perfectly level. — *möglich*: System 71-q-eberhart-plan.js
- `eberhart_x_rooms_with_mikoto` [relation] He shares Rare Hall 101 with Mikoto Yamaguchi. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime mikoto [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_scouts_first` [habit] Before he challenges anyone, he watches their games and writes down what he sees. — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_second_action` [skill] With an extra Action, his first goes where the board needs it and the second goes on Toras, every turn, like a rule. — *möglich*: `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) [wenn f.every(g => g(s))]
- `eberhart_x_second_turn` [skill] He is working on his second turn, which Coach Delgado calls honest and slow. — *möglich*: `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) [Option „"Your second Action. It always goes on Toras."“ › wenn !!(s.flags || {}…]; `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) [Option „Bow, and say nothing.“]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_shuffle_drill` [habit] He drills his shuffle for ten minutes every day: ten riffles, a cut, ten riffles. — *möglich*: System 71-q-eberhart-plan.js; `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“); Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_smitten_hedda` [relation] Since the first week he has taken to carrying Hedda Njord's crates, signing her petitions unread and walking past the end of the Commons row when he checks the gate; when she goes by he loses count of his shuffle. He explains none of it. — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_squares_things` [habit] He cannot leave things crooked: he squares trunks and luggage to the finger's width and ties down loose corners. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht isle_eberhart_done › Option „Take the other handle of the next one.“]; Freetime mikoto [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_timetable_for_mikoto` [relation] He made Mikoto a timetable copied from his own, with the five o'clock crossed out and 'Mikoto: seven' written in. — *möglich*: Freetime mikoto [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_town_list` [habit] He never goes to town without a list: shoe polish, black sleeves, and a book he will not name. — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_1` [trait] He trains to a written regimen pinned square to his wall: five in the morning, every day. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [über isle_eberhart › wenn nicht isle_eberhart_done › Option „Challenge Eberhart…]; System 71-q-eberhart-plan.js; Freetime eberhart [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn at(id, s) …]; +1
- `eberhart_2` [trait] He bows before and after every duel and regards a sloppy shuffle as bad footwork. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_freddie]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime junho [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; +1
- `eberhart_3` [trait] He says no to nearly every invitation, politely, and means nothing unfriendly by it. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_4` [trait] The scar through his left eyebrow is from academic fencing, and he considers it a mark of having stood still. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]
- `eberhart_5` [trait] He carries other people's heavy things without being asked and leaves before he can be thanked. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht isle_eberhart_done]
- `eberhart_6` [trait] His roommate calls him by a cutesy nickname, and he has asked him to stop every day since the first. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done › Option „"What did you say back to him?"“ › wenn m…]; Freetime mikoto [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_7` [trait] He feeds the Rare Hall cat from his own plate and denies that the cat is his. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht isle_eberhart_done › Option „"Whose cat is that?"“]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn isle_eberhart_done]
- `eberhart_8` [trait] He is the youngest son of a family with a title, a ruined house and nothing else, and he will not use the 'von' unless a form requires it. — **offen**
- `eberhart_9` [trait] He reads poetry at night, in a small worn book, and does not wish this known. — **offen**
- `eberhart_x_avoids_crowds` [trait] He avoids crowded rooms; on the ferry he stayed out of the full lounge too. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart › Option „"It comes later, they tell me. I've been cold…]
- `eberhart_x_dry_humor` [trait] He makes very dry jokes, and it takes a moment to notice them. — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_no_betting` [trait] He does not bet. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart › wenn ship_knows_wildcard]
- `eberhart_x_asked_criticism` [event] After the formal bout on the last of your seven mornings he bowed and asked you to tell him exactly what he had done wrong: 'Not kindly. Exactly.' — *möglich*: `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“)
- `eberhart_x_copy_pinned` [event] He pinned a copy of his own regimen with your name on it beside his on the gym wall: 'One does not finish a regimen. One continues it.' — *möglich*: System 71-q-eberhart-plan.js [wenn { s = cur(s); return !!V(s, "regimen_pinned"); }]; `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“)
- `eberhart_x_eleven_minutes` [event] He came down to the Bonfire Mixer at nine, as he had promised, said ten minutes, and left after eleven. — *möglich*: `bf_shell` (Tag 5, „Die Muschel“) [wenn !!(s.flags || {})[k]]
- `eberhart_x_gym_key` [event] For your seven mornings he asked Coach Delgado in writing for the gym key from five to six; at six the Battle Team takes the gym. 'She gave it to me without looking up.' — *möglich*: `q_eberhart_start` (Tag 9–60, „The Regimen I – Das Blatt“)
- `eberhart_x_placement` [event] He went 3–0 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime junho [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime sunny [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_placement_r1` [event] He beat Jun-ho in his first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id]]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_placement_r2` [event] He beat Freddie in his second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_freddie]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_training_partner` [event] When somebody from the Battle Team asked him who Vance on the gym wall was, he said: the second sheet. — **offen**
- `eberhart_x_chairs_low` [opinion] He thinks the chairs in the domes are too low, and told the floor judge so. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht isle_eberhart_done]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime sunny [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_x_not_a_game` [opinion] Cards are not a game to him but a discipline to train, like footwork. — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]; `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) [Option „"Loosen up. Have a bit of fun with it."“]
- `eberhart_x_set_shield` [opinion] Favorite card: Shield of Death. In one sentence: the set name should be true, and short enough to say before one sits down. — *möglich*: `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“)
- `eberhart_x_weights` [opinion] He trains 'with weights': against more than one will meet in earnest, so that the real thing feels light. On the regimen he wrote for you, that meant an extra Action every turn on his side. — *möglich*: `q_eberhart_start` (Tag 9–60, „The Regimen I – Das Blatt“)
- `eberhart_want` [want, tief] To be better tomorrow than today, and to be let alone to do it. — **offen**
- `eberhart_fear` [fear, tief] Becoming his brother: gifted, admired and finished at twenty-five. — **offen**
- `eberhart_like_1` [like] Training partners who arrive on time and do not chatter — *möglich*: `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) [wenn RESETS(s) === 0]
- `eberhart_like_2` [like] Exact criticism of his play — *möglich*: `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) [Option „"Your second Action. It always goes on Toras."“ › wenn !!(s.flags || {}…]; `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) [Option „"Toras carries everything. One freeze and you're done."“]
- `eberhart_like_3` [like] Being left alone without being left out — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_like_4` [like] Courtesy: a bow returned — *möglich*: `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) [Option „Bow back.“]
- `eberhart_like_5` [like] Anyone who trains seriously at anything — *möglich*: `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) [Option „Start shuffling before he says to.“]
- `eberhart_like_6` [like] The cat — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [über isle_eberhart › wenn nicht isle_eberhart_done › Option „Challenge Eberhart…]
- `eberhart_like_7` [like] A rematch requested properly — **offen**
- `eberhart_x_empty_gym` [like] He is happiest with the gym to himself, as on the first town Saturday. — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_dislike_1` [dislike] Nicknames — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_dislike_2` [dislike] Being pressed to 'come along, it'll be fun' — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_dislike_3` [dislike] Sloppiness with cards — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_dislike_4` [dislike] Mockery of anyone weaker — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_dislike_5` [dislike] Questions about the 'von' — *möglich*: `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart › Option „"What's the 'v' for, on your trunk?"“]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_dislike_6` [dislike] Drunkenness, his own family's above all — *möglich*: Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `eberhart_secret` [secret, tief] Eberhart is the third son of an old landed family whose name is older than its roof: Schloss Düsterwald is a conference hotel now, and his father manages its car park with great dignity. He grew up among portraits of men with swords and no money, and took from it one usable thing — that what you are is what you have trained yourself to be. An older brother, Konrad, the gifted one, drank himself out of university and came home; Eberhart, sixteen, concluded that talent is nothing and discipline is everything, and has kept a daily log ever since. He fenced Mensur with a student corps at eighteen (the scar: one cut, taken without flinching, which was the point), found Pixel Parties in the corps house, and understood it at once as a martial art: a contest of nerve, distance and timing in which the cards are only the weapon. Toras, master of all weapons, is not a mascot to him; it is the correct tool.
He is not unfriendly. He is unsocial: company costs him effort he would rather spend on training, small talk is a language he does not speak, and he has never learned to refuse warmly, so he refuses briefly. He wants to be left in peace and, to his steady bewilderment, is not: his roommate Mikoto has attached himself like a burr ('Ebi'); the Rare Hall cat sleeps on his regimen; a girl in ribbons has decided he is a knight because he once carried her parasol stand up two flights without a word; Freya Nordlicht treats his composure as a personal challenge. Contradiction: the man who wants only solitude cannot see a heavy box, a frightened first-year or a stray animal without doing something about it. He reads old romantic poets at night. He respects Priya Raman — the dawn range, the stillness before release — as the one person on the island who trains the way he does, and would no more say so than miss a session.
After the first collapse he draws the soldier's conclusion: there is an opponent, it fights by rules, therefore it can be fought. He studies its games as one studies a fencer, and within weeks he believes he sees an opening. He does not. Not in the default order, but he is exactly the kind to issue a formal challenge out of principle, correctly worded, with a bow. If North Crown's captain is on the island he will have found the one other person who thinks as he does, which helps or makes it worse. — **offen**
- `eberhart_deck` [deck] Plays Iron Parade (Fighting, Toras). — *möglich*: `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]

### Was Eberhart von Düsterwald über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart › wenn ship_knows_wildcard]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht isle_eberhart_done › wenn !met_eberhart]; +1
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart › wenn ship_knows_wildcard]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart › wenn !ship_knows_wildcard]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_avoids_crowds` He stayed out in the cold on deck from three in the morning rather than sit in the crowded ferry lounge. — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart › Option „"It comes later, they tell me. I've…]
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart › Option „"Cards. Every night, for years. On …]
- `rowan_x_screen_hours` For years he played four or five hours every night on a screen. — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart › Option „"Cards. Every night, for years. On …]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offere…]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [über isle_eberhart › wenn nicht isle_eberhart_done › Option „Challeng…]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `mikoto_2` He laughs when he is nervous, which is nearly always, and it is never at the right time. — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offere…]
- `mikoto_x_apologizes` He apologizes constantly: to people, to a gull, to his own stomach. — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offere…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht isle_eberhart_done › wenn placement_won]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht isle_eberhart_done › wenn placement_lost]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `rowan_deck` Plays Gather That Storm!. — `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]
- `mikoto_x_two_clubs` He signed six sheets at the Club Fair and kept two: the Design Guild and, unexpectedly, the gardening club. — Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `nathan_x_shell_story` At the Bonfire Mixer his shell story about his brothers and a canoe went on so long that Mama took the shell … — Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("eberhart", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (80):
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Caught the case“ [wenn nicht met_eberhart › Option „Catch the case before it goes.“]
  - +1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Gave a useful warning“ [wenn nicht met_eberhart › Option „"That one at the top is about to go."“]
  - -1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Asked about the 'von'“ [wenn nicht met_eberhart › Option „"What's the 'v' for, on your trunk?"“]
  - +1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Also avoids the lounge“ [wenn nicht met_eberhart › Option „"It comes later, they tell me. I've been cold…]
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Trains every night“ [wenn nicht met_eberhart › Option „"Cards. Every night, for years. On a screen; …]
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Asked directly“ [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Shuffled when asked“ [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]
  - +1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Named a time“ [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]
  - -1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Liked the nickname“ [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Spoke up for Yamaguchi“ [wenn nicht chat_eberhart_1 && chat_eberhart_2 && (!chat_mikoto_offered || chat_…]
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Took the other handle“ [wenn nicht isle_eberhart_done › Option „Take the other handle of the next one.“]
  - +1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Noticed the cat“ [wenn nicht isle_eberhart_done › Option „"Whose cat is that?"“]
  - +2 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „A clean bout“ [über isle_eberhart › wenn nicht isle_eberhart_done › Option „Challenge Eberhart…]
  - +1 `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) „Stood to the end“ [über isle_eberhart › wenn nicht isle_eberhart_done › Option „Challenge Eberhart…]
  - +1 `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) „Asked one exact question“
  - +1 `q_eberhart_start` (Tag 9–60, „The Regimen I – Das Blatt“) „Took the criticism“ [Option „"…That's fair."“]
  - +1 `q_eberhart_start` (Tag 9–60, „The Regimen I – Das Blatt“) „Asked why“ [Option „"Why are you doing this for me?"“]
  - +1 `q_eberhart_start` (Tag 9–60, „The Regimen I – Das Blatt“) „Said yes to five“ [Option „"Five. I'll be there."“]
  - +1 `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) „Came at five“ [wenn !(s.flags || {})[k]]
  - +1 `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) „Came at five“ [wenn !(s.flags || {})[k]]
  - +1 `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) „Asked why the weapons“ [Option „"Why do I get the weapons?"“]
  - +1 `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) „Came at five“ [wenn !(s.flags || {})[k]]
  - +1 `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) „Came at five“ [wenn !(s.flags || {})[k]]
  - +1 `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) „Began without being told“ [Option „Start shuffling before he says to.“]
  - +1 `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) „Came at five“ [wenn !(s.flags || {})[k]]
  - +1 `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) „Came at five“ [wenn !(s.flags || {})[k]]
  - +1 `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) „Returned the bow“ [Option „Bow back.“]
  - +3 `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) „Exact criticism“ [Option „"Your second Action. It always goes on Toras."“ › wenn !!(s.flags || {}…]
  - +2 `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) „Named the weak point“ [Option „"Toras carries everything. One freeze and you're done."“]
  - -1 `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) „Was vague when I asked“ [Option „"Honestly? You were great."“]
  - -2 `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) „Told me to have fun“ [Option „"Loosen up. Have a bit of fun with it."“]
  - +3 `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) „Seven mornings“
  - +1 `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) „Came at five“ [wenn !(s.flags || {})[k]]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „You gloated after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 System 50l-ladder.js „You took a ranked loss like a rival“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „Turned down their ranked challenge“ [Option „"Not today."“]
  - -1 Freetime eberhart „Gave him a nickname“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime eberhart „Said he would come at five“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime eberhart „Kept his word about the shuffle“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime eberhart „Asked him a question about the game“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime eberhart „Asked about his roommate“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime eberhart „Walked with him without talking“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime eberhart „Gave him room to make a joke“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -2 Freetime eberhart „Asked about the 'von'“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime eberhart „Kept his word about the shuffle“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime eberhart „Offered to go easy on me“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime eberhart „Pressed me to come along“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime eberhart „Told me to take a break“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime eberhart „Asked why I train“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime eberhart „Held the bag for me“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime eberhart „Walked a length with me between the tour rooms“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime eberhart „Suggested I skip the tour“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime eberhart „Asked about the tour“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime eberhart „Asked about the gate“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime eberhart „Told me to leave the gate to the porter“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime eberhart „Offered to check the gate with me“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime eberhart „Asked about my roommate“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime eberhart „Walked me to the gate at ten“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime eberhart „Called me Ebi“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime eberhart „Laughed at Mikoto“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime eberhart „Asked what he was bad at“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - … und 10 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- willas>eberhart +2 ab Tag 1 „friends“: Called him a wardrobe with a haircut. The lad didn't blink. Willas likes him.
- baylee>eberhart +2 ab Tag 12 „friends“: Quiet foreign fella. Good lifter. They nod.
- teobalt>eberhart +2 ab Tag 4 „friends“: Never volunteers, always turns up, lifts what nobody else can. Teobalt has him down as 'reliable — do not chat'.
- noor>eberhart +2 ab Tag 9 „friends“: He bows before a duel and accepts a ruling without a word. She finds his company restful, and notices that she finds it so.
- freddie>eberhart -1 ab Tag 1 „rivals“: Beat her in the second placement round. She hummed across the table; he found it 'not unpleasant'. She has drawn him as a lobster and means…
- priya>eberhart +2 ab Tag 6 „friends“: The first-year who is at the gym before her. He never talks. She approves.
- rox>eberhart +2 ab Tag 3 „mentor“: Finally, a card player who does the laps. She is trying to teach him that a team is not an interruption.
- isolde>eberhart -1 ab Tag 68 „rivals“: A scar from the Mensur and a correct bow, on this island of all places. She gave him both matches and enjoyed them.
- victoria>eberhart +2 ab Tag 7 „friends“: He carried her parasol stand up two flights and bowed. By her code that makes him a gentleman; she says good afternoon to him at the same h…
- eberhart>mikoto +1 ab Tag 1 „roommates“: Rare Hall 101. Yamaguchi talks, giggles and calls him 'Ebi'. He has asked him to stop daily. He would also break the arm of anyone who mock…
- eberhart>victoria +2 ab Tag 7 „friends“: The young lady with the parasol requires that heavy things be carried and that nobody talk. He can do both.
- eberhart>priya +2 ab Tag 6 „friends“: She trains at dawn and wastes nothing. They exchange one nod each morning at the range.
- eberhart>rox +2 ab Tag 3 „protégé“: The coach gave him a harder regimen without being asked. He is grateful and has shown it by completing it.
- eberhart>noor +2 ab Tag 9 „friends“: Miss Al-Sayed rules correctly and greets correctly. They share a library table in silence.
- eberhart>baylee +2 ab Tag 12 „friends“: The big farm boy also rises early and also does not talk. They have carried a great many boxes together.
- eberhart>willas +2 ab Tag 1 „friends“: Tann insulted his shuffle on the dock and then carried half his trunk. He has decided this is how the man says welcome.
- eberhart>isolde -1 ab Tag 68 „rivals“: The captain of North Crown fences saber and plays as she fences. He requested a bout and a duel in the same sentence.
- eberhart>teobalt +2 ab Tag 4 „friends“: Fullington next door keeps a rota and does not make conversation while handing it over.
- mikoto>eberhart +1 ab Tag 1 „roommates“: Ebi is safe. Mikoto worked that out in two days and has not crossed the middle of the room before six since.

Änderungen in Szenen:
- Haltung mikoto→eberhart +1 (Carried his trunk up the gangway and set it straight) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto]
- Haltung mikoto→eberhart +1 (Rowan convinced him Eberhart was not angry) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_m…]
- Haltung mikoto→eberhart +1 (Rowan pointed out that Eberhart had bowed) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_m…]
- Haltung eberhart→baylee +1 (Baylee noticed his knot) — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart › wenn follow_nathan && follow_bayl…]
- Haltung baylee→eberhart +1 (Admired his knot and got a nod) — `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart › wenn follow_nathan && follow_bayl…]
- Haltung mikoto→eberhart +1 (Eberhart carried his trunk a second time) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done › Option „"He carried your trun…]
- Haltung bex→eberhart +1 (Caught one of her references) — `mn_bex` (Tag 11, „Neben Bex am Projektor“) [Option „Trade lines about the film, fast.“ › wenn me(s) && …]
- Haltung mikoto→eberhart +1 (Eberhart quietly put back the eleven coins) — Freetime mikoto [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id…]
- Haltung mikoto→eberhart +1 (Eberhart made him his own timetable) — Freetime mikoto [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k]…]
- Haltung bex→eberhart +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]

### Flags rund um Eberhart von Düsterwald (gesetzt → gelesen)

- `chal_eberhart_no` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → nirgends gelesen
- `eberhart_calls_rowan` ← `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) → Freetime eberhart, Logik in 55h-freshman-cup.js, Logik in 71-q-eberhart.js, Logik in 93-talk-g3.js
- `eberhart_ferry_met` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“)
- `eberhart_knows_screen` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → nirgends gelesen
- `eberhart_saw_shuffle` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“)
- `eberhart_shuffle_owed` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), Freetime eberhart, Logik in 71-q-eberhart.js
- `eberhart_von_asked` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → nirgends gelesen
- `pl2_eberhart` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), Freetime eberhart, Logik in 47-placement-afternoon.js
- `q_eberhart_a1` ← `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) → nirgends gelesen
- `q_eberhart_a2` ← `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) → nirgends gelesen
- `q_eberhart_a3` ← `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) → nirgends gelesen
- `q_eberhart_a4` ← `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) → nirgends gelesen
- `q_eberhart_a5` ← `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) → nirgends gelesen
- `q_eberhart_a6` ← `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) → nirgends gelesen
- `q_eberhart_a7` ← `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) → nirgends gelesen
- `q_eberhart_bowed` ← `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“) → nirgends gelesen
- `q_eberhart_key_told` ← `q_eberhart_start` (Tag 9–60, „The Regimen I – Das Blatt“) → nirgends gelesen
- `q_eberhart_watch` ← `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) → Logik in 71-q-eberhart.js
- `q_eberhart_watched` ← `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) → `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“), Logik in 71-q-eberhart.js
- `q_mikoto_echo_eberhart` ← `q_mikoto_release` (Tag 86–210, „Name a Set VI – Set name: M. Yamaguchi“) → nirgends gelesen
- `rel_mikoto_eberhart` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
