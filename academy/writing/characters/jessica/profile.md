---
id: jessica
kind: profile
---

# Jessica Montclair — Profil

> Grundlage: Bibel `cast.CAST.jessica` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Jessica ist die Dame aus altem Geld, die jeden Morgen beschließt, wer sie heute ist, und dafür ein Schmuckstück auswählt. Hinter der vollendeten Haltung steht eine Frau, die heimlich rechnet: Das Montclair-Vermögen ist weg, die drei Schatullen sind ihr Studiengeld und ihr Fluchtfonds, und ab Tag 13 bringt sie das erste Stück ins Pfandhaus von Port Mulligan. Sie liest ein Brett besser als die Hälfte des CP-Jahrgangs und versteckt es, weil Zeigen nie sicher war; ihr eigentlicher Ehrgeiz ist, eine Montclair zurück ans Kommentatorenpult zu bringen und diesmal ernst genommen zu werden. Sie will gewählt werden von jemandem, der dafür den Raum durchqueren musste, und nie wieder vom Geld eines Mannes abhängen.

**Akt-1-Rahmen:** `romanceLater`, jetzt nicht romanceable; ihr Schwarm ist Teobalt (zeigt sich darin, dass sie kleine Komitees findet und ihn mit ungewöhnlicher Aufmerksamkeit nach seiner Meinung fragt). Rowans Einladungen sind in Akt 1 Ausflüge und Höflichkeiten, keine Dates. Affection-Spanne bis Tag 21: 0–66, Trusted ist in Akt 1 nicht erreichbar.

## Stimme
- **Lange, geschliffene Sätze ohne Hast**, leicht ausländisch geschult; sie lässt eine Stille stehen, bis der andere sie füllt. Belege: „Supper in the Tower is served at seven by a man named Aldous, who pours your water as if it were a confession.“; „It is going to be a beautiful evening. I have decided so, and I am rarely contradicted by evenings.“
- **Unmut ist Abkühlung, nie Lautstärke.** Der Erzähltext markiert ihn mit Temperatur („one degree cooler“, „quite cold at the edges“, „something is quietly repriced“). Sie flucht nie und hebt nie die Stimme. Ihr schärfstes Mittel ist ein neutral wiederholtes Wort („Precious.“, „How candid.“).
- **„One does / one does not“** als Regel aus der Erziehung („One does not ask what gifts cost. One asks who gave them.“). Unterschied zu Victoria: Jessica spielt den Kodex und weiß, dass sie ihn spielt; Victoria lebt ihn wörtlich.
- **Schmuck mit Namen** wird vorgestellt wie Personen: Agathe (Jet-Brosche, vier Beerdigungen), Clémence (Emaillevogel, schläft in der Oper), die Schwalbe der Großmutter („Swallows come back“). Neue Stücke nur mit Namen und einem Satz Geschichte.
- **Tic (RARE, höchstens einmal je Szene, meist gar nicht):** „How lovely“, das drei Dinge heißen kann (aufrichtig, amüsiert, eisig). Wenn benutzt, verrät der Erzähltext, welche Bedeutung gemeint ist.
- **Anrede (Spielgestalter 9.12.2026, fest):** Jessica sagt **konstant „Mr. Vance“**, auf jeder Stufe, auch als Friend; das zeigt ihre elitäre Erziehung, ist aber keine Kälte („It is not a coldness. … It is a railing.“). Auf der Fähre fragt sie gleich nach dem Nachnamen („That is what your friends call you, I expect. And the rest of it?“, `ferry_jessica`); wer sie erst beim Einlaufen trifft, bleibt bis zum Quad ohne Anrede. **„Rowan“ erst nach seiner Bitte** in `talk_jessica_name` (Option „"Jessica. Please, call me Rowan."“ in ihrer Gesprächshülle, ab Tag 10 und Stufe Friend): Flag `jessica_calls_rowan`, Helfer `JV(s)` in `05-helpers.js` („Mr. Vance“ bzw. „Rowan“). Am ersten späteren Tag rutscht ihr einmal „Mr. —“ heraus. Jede neue Zeile, die ab Tag 10 laufen kann, nimmt `JV(s)`; nie „Rowan“ ohne das Flag, nie ein angekündigtes „I shall call you Rowan now“ von ihr aus (sie bietet es nicht an, sie gibt nach). Ausnahme: die förmliche Ranked-Forderung „Jessica Montclair challenges Rowan Vance“ (Regelformel mit vollem Namen). Andere: „Miss Solberg“, „Mr. Beaumont-Lyle“, „Master Sunflower“, „Miss Brandt“, „Ms. Laurent“, „Miss Calloway“; nur Georgie, Victoria (unter vier Augen „Victoria“) und Pippa beim Vornamen.
- **Gesten statt Worte:** Hand auf der kleinsten Schatulle; ein Stück Schmuck berühren, bevor sie davon erzählt; die gravierte Karte mit dem Plan vorzeigen statt ihn aufzusagen; den Kopf um einen Grad neigen, wenn etwas sie wirklich freut. Sie zappelt nie und eilt nie; wenn sie doch einmal eilt, ist das ein Ereignis und gehört erzählt.
- **Humor:** trocken, aus Untertreibung („Marginally.“, „With what, a parade?“); sie macht sehr kleine Witze (`jessica_x_practices_jokes`) und prüft danach, ob sie gelandet sind. Vom Üben redet sie nicht (das ist Victorias Zug).
- **Sie sagt nie:** über Geld klagen, Preise nennen, „I need“, Schimpfwörter; nie etwas Abfälliges über Georgie, Victoria oder Personal.

## Dialogproben
- Stranger, Begrüßung: "Mr. Vance. You may stand there; the light is better for you than for me, which I find generous of it."
- Friendly, Begrüßung: "Mr. Vance. You are four minutes early. I shall pretend not to have noticed, and you will pretend not to have hurried."
- Friend, Begrüßung (vor der Bitte): "Mr. Vance. You came on purpose. I can always tell; people who come on purpose stop a step sooner."
- Friend, Begrüßung (nur mit `jessica_calls_rowan`): "Rowan. Good. I have been saving a remark about Mr. Prospero's graph, and it is no use to me unheard."
- Wenn Rowan sie um den Vornamen bittet (`talk_jessica_name`): "In my family one does not use a first name. One gives it, seldom, and one does not ask for it back." … "…Rowan. There. It is said, and it stays said."
- Ärger: "You have decided what I can afford, Mr. Vance. I had thought that was my department."
- Verlegenheit: "I laughed. Out loud, on a terrace. Please forget it; I have a reputation for being decorative to keep up."
- Freude: "Ms. Laurent asked me to call a turn before it happened. I called it. The room went quiet in the correct way."
- Über Karten: "Everyone watches the Hero. I watch who is holding the gold. Gold is never in a hurry, and it always arrives."
- Über ihr Deck: "Dowry is a patient deck. It looks like jewelry until the turn it becomes the bill."
- Über Victoria: "Miss Capulet does not need managing. She needs a time, a place, and somebody who turns up. So do I, as it happens."
- Wenn Rowan sie in Hafennähe gesehen hat (`jessica_x_seen_near_pawn`, neu, Vorschlag): "I was looking at clocks, Mr. Vance. Port Mulligan has a great many clocks, and none of them agree."
- Wenn Rowan `jessica_x_third_casket` kennt: "The third one is the only one I would carry out of a fire. It does not sparkle. That is how you know."
- Wenn Rowan ihr eine selbstgemachte Kleinigkeit gibt (`jessica_like_2`): "How lovely. No: truly. You have made a thing, and given it, and not mentioned what it cost. I am quite undone. Briefly."

## Geheimnisse
- **Der Ruin** (Bibel `jessica_secret`): Vater Armand verlor Haus, Weinberg und Namen an ein zusammengebrochenes Privatkreditgeschäft vor achtzehn Monaten; noch nicht öffentlich, weil die Gläubiger alte Freunde sind. Mutter am See im Ausland, erwartet eine reiche Heirat. In Akt 1 wird nichts davon ausgesprochen.
- **Die Schatullen:** zwei mit Eugénies Schmuck (persönlich vererbt, unpfändbar, Studiengeld und Fluchtfonds), die dritte ohne Schmuck: Eugénies Turnierdeck und Scorebücher (Eugénie kommentierte die allererste Kaboom-Alpha-Ausstellung und wurde als „decorative“ vom Pult gelacht). In Akt 1 nur `jessica_x_third_casket` („something of her grandmother's that is not jewelry“).
- **Das Pfandhaus** (`jessica_10`, offen): erstes Stück am Tag 13 (Second Draw Pawn & Loan), schwächste Geschichte zuerst, trotzdem betrauert. Tobias folgte ihr und schweigt (relBase ab Tag 14). Darf in Akt 1 höchstens als Begegnung in der Nähe des Ladens auftauchen (Sa. 13, 20), ohne Erklärung; Rowan bekommt eine Ausrede, keine Beichte. Die Aufdeckung (`jessica_e3`) ist Akt 2 (ab Tag 47).
- **Kochstunden bei Mama Odalys** donnerstags ab Tag 11 (`jessica_7`, offen, nicht öffentlich). Erlaubt in Akt 1: Rowan sieht sie zufällig in der Commons-Küche; sie bittet um Diskretion mit vollendeter Würde und Mehl am Ärmel.
- **Das Notizbuch** (Bibel): bewertet Annäherungen von Männern auf zehn, in einer Fremdsprache; Rowans erster Eintrag ist ein Fragezeichen. Ab Friend darf sie es erwähnen, nie zeigen.
- **Der Brett-Verstand:** Sie verliert „gracefully“ und viel seltener, als ihr Rang sagt (`jessica_5`, week2); neun Plätze in Woche 1, niemandem gesagt außer Rowan.

## Wünsche und Ängste
- **Wunsch (Bibel):** für sich selbst gewählt werden, von jemandem, der den Raum durchquert hat; nie wieder vom Geld eines Mannes abhängen.
- **Beruflicher Wunsch:** die zweite Stimme am Pult, die man sich gemerkt hat („the one people notice they had been listening to“, `jessica_x_be_listened_to`); Rivalität mit Cas um den zweiten Stuhl (Bibel-Bond).
- **Kleiner Wunsch:** einmal überrascht werden (`jessica_9`); selbst eingeladen werden, statt immer zu planen (`jessica_x_rarely_invited`).
- **Angst (Bibel):** genau das zu werden, was die Mutter plant: ein Schmuckstück, verkauft, um eine Schuld zu decken (`jessica_fear`, offen; in Akt 1 nur als Unterton bei Geldangeboten).

## Stärken und Schwächen
- **Stärken:** Haltung und Zeitgefühl; Organisation (Ausflüge auf gravierten Karten); Sprachen (vier), Finanzteil vor dem Frühstück; liest Spiele einen Zug früher als Cas („the call a turn early in half the words“); praktische Fürsorge für Georgie und Victoria; Geige auf Konzertniveau (Bach am Bonfire).
- **Schwächen:** kann nicht kochen; nimmt Hilfe nur, wenn sie als Höflichkeit verpackt ist; zeigt ihren Verstand ungern; Mitleid und Geldangebote beenden das Gespräch; „Respectable“ als Fessel, die sie mitträgt.
- **Am Tisch:** Dowry (Gold & Artifacts, Teocuilatl); Placements 2–1 (Sieg über Ashton, Niederlage meist gegen Branden), Rang 117, dann neun Plätze hinauf.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** gnädig, amüsiert, prüfend; sie öffnet Türen („Name a day and a time“) und beobachtet, wer hindurchgeht. Gute Optionen: ein bestimmtes Schmuckstück ansprechen, ihre Meinung erfragen, Georgie zuerst nennen. Fehlgriffe: „must be nice“ (−1), Preis fragen (−1), Mitleid (−1), Geld (−1), ihr etwas aus der Hand nehmen (−1), „posh“ bestätigen (−1).
- **Friendly (26–50):** sie erwartet eine richtige Einladung (Bibel `jessica_e1`): Tag, Uhrzeit, Plan, und sei es bescheiden. Neue Optionen: Ausflug mit Uhrzeit vorschlagen (Hafenmauer, Strand, Obstgarten), sie nach dem Pult fragen, ihre Ladderbewegung ernst nehmen.
- **Friend (51–66 in Akt 1):** weiter „Mr. Vance“; ab Tag 10 kann Rowan sie bitten, ihn beim Vornamen zu nennen (`talk_jessica_name`), erst danach „Rowan“. Sie erzählt Schmuckgeschichten ungefragt, erwähnt Eugénie, die Kommentatorin (nicht die Schulden), lässt ihn ihre Spielanalysen hören. Option: ein Ausflug, der nichts kostet (Vorgriff `jessica_e2`), pünktlich. Kein Pfandhaus-Gespräch.
- **Trusted:** in Akt 1 unerreichbar; nichts schreiben.

## Wissenstore
- `jessica_like_1` (sicher seit `tod_night`) → jede Einladungsoption muss Tag und Uhrzeit nennen, sonst „Casual offers I only ever forget.“
- `jessica_x_third_casket` → weiß er es: er fragt nie, was darin ist; sie rechnet es ihm an (+1, „Did not ask“). Weiß er es nicht: die Schatullen bleiben Schmuck.
- `jessica_5` / `jessica_x_week1_rise` → weiß er es: er darf ihr ernsthafte Brettfragen stellen, sie antwortet genauer als nötig. Weiß er es nicht: „I lose gracefully“ bleibt Fassade.
- `jessica_x_seen_near_pawn` (neu, Vorschlag; nur Tag 13+) → weiß er es: kein Kommentar ist die einzige gute Option; jede Frage kostet −1, jedes Angebot −2. Weiß er es nicht: nichts.
- `tod_ashton_betrayed` (Flag) → Rowan hat Ashton beim Truth or Dare bloßgestellt; Jessica bleibt eine Stufe kühler, bis er es anspricht.
- `jessica_calls_rowan` (Flag, `talk_jessica_name`) → sie sagt „Rowan“ (`JV(s)`); ohne das Flag „Mr. Vance“. Damit weiß Rowan auch `jessica_x_first_names` (Vornamen werden in ihrer Familie gegeben, selten, und nie zurückgenommen). Der Moment ist erzählt: kein zweites Angebot, kein Zurücknehmen.

## Kontinuität
- **Sicher erzählt:** drei Schatullen, täglich anderer Schmuck (`ferry_prologue`, `ferry_docks`); Spectral Tower; Deck Dowry (`placement_r2`); Agathe und Einladungsregel (`tod_night`).
- **Fähre (`meet_jessica`, optional):** Liegestuhl am Heck, Schatullen nie im Gepäckkäfig; nach Rowans Vornamen fragt sie nach dem Rest („That is what your friends call you, I expect. And the rest of it?“) und sagt ab da „Mr. Vance“; Ashton redet von der Reling an ihr vorbei; „one season in the city … I ended it by letter … He is not a bad man. He is a rehearsed one.“; Überfahrt „twelve hours and ten minutes“ geplant; Rowans Tante (Brief „A letter can be kept“); Spiel „After we dock. If you remember to ask me then.“; Herausforderung auf dem Rasen immer abgelehnt.
- **Woche 1:** Placements 2–1, „Respectable“; Georgies Flap zuerst, Georgie hinter ihr (`or_board`); Casting and Media am Pult mit Marit (lachte öffentlich, zum ersten Mal seit elf); Bex' Segment-Angebot („posh about the ladder“), sie verlangt Zeit, Ort, Grund; Truth or Dare: Schatullen im Turm gelassen, Seide im Sand, zurück um zwanzig vor eins, Anni schrieb es auf; Bonfire: Geige, Walzer mit Ashton („One song“, es wurden drei), die Muschel („I like being asked“); Tag 6: elf Hüte, einer für Georgie; Night Market geplant; Tag 7: Strand nur über Georgie.
- **Woche 2:** neun Plätze hinauf, nur Rowan erzählt; „I lose gracefully … nobody trained me for that at all.“
- **Der Vorname (`talk_jessica_name`, ab Tag 10, Stufe Friend, optional):** Rowan bittet „"Jessica. Please, call me Rowan."“; sie dreht einen Ring, nennt ihn noch einmal „Mr. Vance“, erklärt die Anrede als Geländer, nicht als Kälte, und dass Vornamen in ihrer Familie gegeben werden. Nach seiner Antwort (schlicht fragen +1, ihr Zeit lassen +2 und `jessica_like_6`, „Everyone else calls me Rowan“ −1) gibt sie nach: „…Rowan. There. It is said, and it stays said.“; mit `chat_jessica_offered` Rückgriff auf die Fähre („a name for your friends“). Am nächsten Gesprächstag einmal „Mr. —“ … „Rowan.“ („You did not help. Thank you for that.“).
- **Feste Termine:** Tee mit Victoria sonntags um vier (Victoria-Freetime Tag 7); Kochstunde donnerstags (ab Tag 11); Pfandhaus Tag 13; Swim Meet Tag 17: präsidiert vom Liegestuhl; Victorias Second Desk Tag 19; Gala-Komitee bei Pilar (ab Tag 14).
- **Entscheidungs-Flags, auf die Text reagieren MUSS:** `jessica_calls_rowan` (Anrede, `JV(s)`), `jessica_plain` / `jessica_cheesy` (erste Anrede), `jessica_sat` (blieb sitzen; wirkt in ToD), `jessica_game_promised` (Spiel „a time and a place, in writing“, nie eingelöst), `tod_ashton_betrayed`, `tod_jessica_sand`, `tod_pried_jessica`, `tod_asked_jessica` (alle in `talk_jessica_tod`, danach vergessen).
- **Ungelesene Flags (Anknüpfung):** `chal_jessica_no`, `deck_skipped_jessica`, `rel_ashton_jessica`, `rl_tm_jessica`; `jessica_game_promised` (offen seit Tag 1).
- **Tag 3, `tod_turn` (Ausbau 9.12.2026):** Dare „Give the bottle a name“: Sie tauft die Flasche „Bertrand“ („came a very long way south … a terrible gossip, and he has never once been wrong“); spricht Rowan dabei nicht mit Namen an (Anrede offen, O-028).
- Hält ihr Wort schriftlich: gravierte Karte (Schwalbe, violette Tinte, „J. M.“) für Donnerstag 16:00, Tee und eine Partie ohne Einsatz auf der Spectral Terrace (`jessica_tea`); warum schriftlich: „A card belongs to the person who keeps it.“; wer nicht kommt, bekommt „I drank both cups.“ Über Ashton: „He plays beautifully until somebody is watching.“
- **Quest „Ember's Wing“ (Georgie, 71-q-georgie.js):** Jessica hörte Georgie durch die dünne Wand der Suiten nachts weinen, klopfte nicht („One does not knock on a child's door at midnight. One leaves the corridor light on, and waits to be asked.“) und hielt es für das ausgebliebene Telegramm; sie schickte Rowan zu Pippa (`jessica_x_q_heard`).
- **Terrassenbuch (Quest „The File“):** Hat Rowan an Tag 4 zum Tee auf die Terrasse eingetragen (Zeile im Buch: „Thursday of the first week, 15:50“); im Smalltalk: „I sign for people I'd like to see again. It's a short list.“ Die häufigste Unterschrift in der Gästespalte (Magnus).

## Beziehungen
- **Georgie:** Suite nebenan; Haare, Feder, Hausaufgaben, „She always tells me where she'll be. In case.“ Jessica ist die Wand, hinter der Georgie steht, und will niemanden aus ihr ein Maskottchen machen lassen.
- **Victoria:** Tee sonntags um vier; die einzige, vor der Jessica nicht spielen muss. Victorias Second Desk (Tag 19) trifft Jessicas eigenen Wunsch nach dem zweiten Stuhl: sie freut sich öffentlich für sie und gönnt es ihr ehrlich, und genau das kostet etwas.
- **Ashton:** Ex, eine Saison; „rehearsed“; sie mag ihn mehr, als sie sagt (`jessica_x_ashton`), und ließ ihm beim ToD seine Version.
- **Marit, Cas, Bex, Ms. Laurent, Vivienne:** das Pult. Marit bringt sie öffentlich zum Lachen; Cas ist „a sentence behind the play“; Bex will sie als Segment; Ms. Laurent: „composure is a profession“.
- **Tobias:** schaut ihren Schmuck an wie ein Schätzer (sie misstraut ihm); er weiß vom Pfandhaus und schützt sie, ohne dass sie es ahnt.
- **Teobalt (Schwarm):** in Akt 1 nur sichtbar als Aufmerksamkeit (Komitees, Fragen nach seiner Meinung); nie ausgesprochen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **weiblich (she/her)** · CM · spectral S2 · Deck „Dowry (Gold & Artifacts, Teocuilatl)“ · nicht romanceable

### Auftritte in erzählten Szenen (19)

- Tag 1 08:00 · `meet_jessica` (character/optional, 126 Zeilen) — Am Heck sitzt Jessica Montclair kerzengerade im Liegestuhl neben drei Lederschatullen und wartet ab, wie Rowan sie anspricht; als Ashton von der Reling aus Zei…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 5 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 10:40 · `ferry_docks` (spine/mandatory, 5 Zeilen) — Kapitän Stroud zählt alle von Bord, Rowan betritt den Steg und lernt Cati von der Post kennen. Auf dem Quad begrüßt Kanzlerin Vicar den Jahrgang, Octavia Sterl…
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 10 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:29 · `placement_r2` (spine/mandatory, 3 Zeilen) — Zweite Runde am selben Feature-Tisch. Je nach Ergebnis gegen Rana spielt Rowan gegen eine von neun festgelegten Gegnerinnen bzw. Gegnern; danach ist er mit 0, …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 6 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 15:24 · `pl_r3_opponents` (spine/optional, 4 Zeilen) — Nach Runde 3 warten alle auf die Karten. Rowans letzter Gegner kommentiert das Spiel, Rana und Nathan nennen ihre Bilanzen, Inya kommt auf ihn zu. Nach den Ran…
- Tag 2–5 16:00 · `jessica_tea` (side/optional, 12 Zeilen) — Jessica löst ihre versprochene schriftliche Einladung ein: Eine gravierte Karte liegt in Bungalow 7 und lädt Rowan für Donnerstag (Tag 4), 16:00, auf die Spect…
- Tag 2 · `rl_teammates` (spine/optional, 5 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 3 21:45 · `tod_night` (side/mandatory, 24 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Tag 4 11:15 · `lunch_4_tables` (frame/branch, 3 Zeilen) — Bei Nathan und Baylee wird die Feuerregel geprüft: Hat Rowan am Vortag „alles“ versprochen, fordert Nathan es ein. Bei der Kandidatin aus Truth or Dare (oder o…
- Tag 5 20:05 · `bf_dance` (spine/skippable, 3 Zeilen) — Nach dem Singen tragen Rafa und Baylee ein Bankett auf ausgehängten Bungalowtüren heran, Ed spielt seine drei Akkorde, Jessica holt ihre Geige, Tobias erkennt …
- Kurzauftritte (1–2 Zeilen): `pl_r1_watch`, `pl_r2_watch`, `rl_auction`, `or_tour_rare_tower_talks`, `date_fiona`, `bf_crowd`, `bf_round`

### Kennenlernen (`met_jessica`)

- **Sicher** kennengelernt in: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“). Ab dann stellt sich Jessica Montclair **nie wieder vor**.
- Möglich auch in: `placement_r2` (Tag 1, „Placement Runde 2“), `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“), Freetime jessica

### Was Rowan über Jessica Montclair erfahren kann (67 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `jessica_habit` [habit] 'How lovely', which can mean three different things. ADDRESS: she calls Rowan 'Mr. Vance', always and at every level of friendship (titles and surnames for nearly everyone; first names only for Georgie, Victoria and Pippa). It is upbringing, not coldness. Only when Rowan, with real affection (Friend, from Day 10), asks her to call him by his first name does she give in, and it costs her something; from then on she says 'Rowan' (flag jessica_calls_rowan) — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [Option „"Three caskets of jewelry. Is the deck the same idea — everything you o…]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_x_anime` [hobby] She saw the Ghibli films with a governess and Spy x Family on a long flight, and calls them 'animated features', kindly. — *möglich*: Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"] === i › wenn nicht …]; Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k] › wenn nicht !!s.va…]
- `jessica_x_ashton` [relation] She is not as indifferent to Ashton Beaumont-Lyle as she says, and would not tell him so. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_jessica_seen]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“)
- `jessica_x_commentary_track` [history] She is on the Auxiliary track, studying commentary. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done › wenn !met_jessica]
- `jessica_x_dated_ashton` [relation] She and Ashton Beaumont-Lyle were together for one season in the city, last spring. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn ni…]
- `jessica_x_desk_with_marit` [relation] In Casting and Media she shares the commentary desk with Marit Solberg, who made her laugh in public for the first time since she was eleven. — *möglich*: Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_x_dorm` [history] She lives in the Spectral Tower. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `jessica_x_ended_by_letter` [relation] She says she ended it with Ashton, by letter. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]
- `jessica_x_first_names` [habit] She calls almost everyone by title and surname. In her family a first name is not used but given, seldom, and never taken back; she gave Rowan his when he asked her for it. — *möglich*: Freetime jessica
- `jessica_x_guards_caskets` [habit] She will not let her three caskets out of her hand, let alone into the luggage cage. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
- `jessica_x_let_ashton_version` [relation] In front of everyone she let Ashton keep his version of their break-up: that he ended it. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn ni…]
- `jessica_x_off_the_list` [plan] She came to the Academy to do something that was not on her family's list. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
- `jessica_x_practices_jokes` [habit] She makes very small jokes and then checks whether they have landed. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
- `jessica_x_rarely_invited` [history] She plans outings for other people but is hardly ever invited on one. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]; `jessica_tea` (Tag 2–5, „Tee mit Jessica auf der Spectral Terrace“) [Option „"Who usually sits here?"“]
- `jessica_x_respectable` [history] She says she was sent to the Academy to be respectable. — *möglich*: `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime jessica [wenn nicht jessica_calls_rowan && ((s.vars || {})["jessica_named"] || 0) > 0 &&…]
- `jessica_x_spectral` [history] She lives in Spectral Tower, on the Auxiliary track. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_jessica_seen › wenn !s.flags["met_" + id]]
- `jessica_x_spectral_tower` [history] She lives in the Spectral Tower, second floor, with a view of the volcano. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done › wenn !met_jessica]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done]
- `jessica_x_swallow_charm` [family] Her swallow charm was her grandmother's: swallows come back. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
- `jessica_x_third_casket` [history, tief] Her third casket holds something of her grandmother's that is not jewelry; she will not say what. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › wenn…]
- `jessica_x_town_with_georgie` [relation] On the town Saturday she took Georgie on the cart, left her in Café Cantrip for an hour and forty minutes while she tried on fourteen hats, and bought one, for Georgie. — *möglich*: Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_1` [trait] She brought three caskets to the island and wears a different piece of jewelry every day. — **sicher**: `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); *möglich*: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(met_jessica)]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done › wenn !met_jessica]; +4
- `jessica_2` [trait] She plans outings — picnics, harbor walks, dinners — with the care other students give to deck lists. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]; Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_3` [trait] She brushes the wild hair of the fourteen-year-old in the next suite every morning, pins her feather straight and checks her homework. — *möglich*: Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_4` [trait] She speaks four languages and reads the financial pages before breakfast. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › wenn…]
- `jessica_5` [trait] She loses duels gracefully and far less often than her rank suggests she should win. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“); Freetime jessica [wenn nicht jessica_calls_rowan && ((s.vars || {})["jessica_named"] || 0) > 0 &&…]
- `jessica_6` [trait] Every piece of jewelry has a name and a story, and she tells them like introductions. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › wenn…]; Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_7` [trait] She has never cooked a meal, and is secretly taking lessons from Mama Odalys on Thursdays. — **offen**
- `jessica_8` [trait] Her late grandmother Eugénie, who once sat at a commentary desk herself, taught her that a lady is never in a hurry and never in debt; she repeats only the first half. — **offen**
- `jessica_9` [trait] She would like, once, to be surprised by someone, and has almost stopped expecting it. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › wenn…]
- `jessica_10` [trait] There is a piece missing from the second casket that she will not talk about. — **offen**
- `jessica_11` [trait] She plays the violin to concert standard and brought it to the island in the third of her trunks, in a case with a blue ribbon. — *möglich*: `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `jessica_x_held_shell` [event] At the Bonfire Mixer she held the talking shell for nearly a minute and said that she likes being asked. Nobody laughed. — *möglich*: `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“); Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_x_late_from_tod` [event] She and Ashton came back up to the Tower at twenty to one after Fiona's Truth or Dare, shoes full of sand; Anni wrote it in her book, smaller than usual. — *möglich*: Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime anni [wenn !s.flags[seen] && !!s.flags["met_" + id]]; Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_x_other_half` [event] She came down to the Commons bonfire 'to see how the other half lives', meaning to stay for one song, and stayed much longer. — *möglich*: `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“)
- `jessica_x_placement` [event] She went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_x_placement_r1` [event] She beat Ashton in her first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_ashton_seen]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_jessica_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) === "jessica"]
- `jessica_x_placement_r2` [event] She lost to Branden in her second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) !== "jessica"]
- `jessica_x_q_heard` [event] Through the thin wall between their suites she heard Georgie crying at night. One does not knock on a child's door at midnight, so she left the corridor light on and waited to be asked. — **offen**
- `jessica_x_week1_rise` [event] On the first printed sheet she moved up nine places and told nobody but Rowan. — *möglich*: Freetime jessica [wenn nicht jessica_calls_rowan && ((s.vars || {})["jessica_named"] || 0) > 0 &&…]
- `jessica_x_ashton_rehearsed` [opinion] She thinks Ashton is not a bad man, only a rehearsed one. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]
- `jessica_x_ashton_watched` [opinion] Of Ashton she says he plays beautifully until somebody is watching, and then plays to be watched. She received his 'beautifully' through Rowan, who paid a lost bet with it. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done › Option „"Ashton asked me to tell you he played b…]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn isle_jessica_done › wenn ashton_owed_word && !KNOWS(s, "jessica_x_ashton_w…]; Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_x_commentary_view` [opinion] Her idea of commentary: say the thing that happened, then be quiet. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done › Option „"What would you have said instead?"“]
- `jessica_x_composure` [opinion] Ms. Laurent's line stayed with her: composure on camera is a profession, not a temperament. She had always been told it was a duty. — *möglich*: Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_x_fond_of_ashton` [opinion] She is fond of Ashton the way one is fond of a mistake that taught her something. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
- `jessica_x_rates_cas` [opinion] She thinks Cas is a good, kind commentator, but a sentence behind the play. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
- `jessica_want` [want, tief] To be chosen for herself by someone who had to cross the room to do it — and never again to depend on a man's money. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [Option „"May I keep you company for a while? I'm not much of a talker, but I'd …]
- `jessica_x_be_listened_to` [want, tief] She would like to be the one people notice they had been listening to. — *möglich*: Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_fear` [fear, tief] Ending up exactly what her mother planned: an ornament sold to cover a debt. — **offen**
- `jessica_like_1` [like] Being formally invited: a time, a place, a plan — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done › Option „"We've docked. You told me to ask you ag…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › wenn…]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [über isle_jessica › wenn nicht isle_jessica_done › wenn CHAL_PRE(s) && !!s.flag…]; +1
- `jessica_like_2` [like] Handmade or thought-out gestures over bought ones — **offen**
- `jessica_like_3` [like] Compliments on a specific choice (a piece, a phrase, a play) — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
- `jessica_like_4` [like] Being asked her opinion on something serious — *möglich*: Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_like_5` [like] Good manners toward staff and toward Georgie — **offen**
- `jessica_like_6` [like] Patience — letting her set the pace of the evening — *möglich*: Freetime jessica [Option „"Take your time. I'm not in a hurry."“]
- `jessica_like_7` [like] Being admired openly and without apology — **offen**
- `jessica_like_8` [like] Punctuality — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done › Option „"We've docked. You told me to ask you ag…]
- `jessica_x_brooch_agathe` [like] Her jet brooch is called Agathe and 'has been to four funerals and enjoyed every one of them'. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `jessica_x_watches_craft` [like] She finds it restful to watch somebody be very good at a small thing. — *möglich*: Freetime jessica [wenn nicht !s.flags["met_" + id] › wenn at(id, s) === k]
- `jessica_dislike_1` [dislike] Being grabbed at, rushed or presumed upon — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]; Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_dislike_2` [dislike] Vulgar remarks about her figure — **offen**
- `jessica_dislike_3` [dislike] Being treated as stupid, or as a purse — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]; Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `jessica_dislike_4` [dislike] Pity — *möglich*: Freetime jessica [wenn nicht jessica_calls_rowan && ((s.vars || {})["jessica_named"] || 0) > 0 &&…]
- `jessica_dislike_5` [dislike] Lateness without a message — **offen**
- `jessica_dislike_6` [dislike] Men who talk over her at the commentary desk — **offen**
- `jessica_dislike_7` [dislike] Offers of money — *möglich*: Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime jessica [wenn nicht jessica_calls_rowan && ((s.vars || {})["jessica_named"] || 0) > 0 &&…]
- `jessica_secret` [secret, tief] The Montclair fortune is gone. Her father, Armand, mortgaged the house, the vineyard and finally the name into a private-credit scheme that collapsed eighteen months ago; it is not public yet because the creditors are also old friends and nobody wants the scene. Her mother has retreated to a lakeside city abroad and the conviction that Jessica will marry it all better. The caskets are not vanity: two hold grandmother Eugénie's jewels, left to Jessica personally, the only assets no creditor can touch — and her entire tuition, allowance and escape fund. The third holds no jewelry at all but Eugénie's old tournament deck and scorebooks: her grandmother was the commentator at the very first Kaboom Alpha exhibition and was laughed off the desk for being 'decorative'. Jessica reads a board better than half the CP year and hides it; putting a Montclair back on the microphone, taken seriously this time, is the real ambition under the dating plans. She pawns one piece at a time, discreetly, at the Port Mulligan pawn shop (first on Day 13), choosing the ones with the weakest stories and grieving each anyway. She chose the Auxiliary major, commentary track, because a beautiful, composed woman who understands money can earn her own living in front of a camera, and she intends to. So: the 'lady who invests more in dating plans than in dueling' is partly a role she was bred for, partly real pleasure — she does love attention, loves being looked at, sees nothing shameful in the low necklines or in enjoying desire — and partly a survival strategy she despises: her family expects a rich husband, and Ashton Beaumont-Lyle was the audition she walked out of by letter. Her contradiction is that the most 'kept'-looking woman on the island is quietly the most financially literate and the most alone with it. She is smarter than she lets on because letting on has never been safe. Private joke: she grades men's approaches out of ten in a tiny notebook, in a foreign language; Rowan's first entry is a question mark.
Why she is the deepest route: she must be COURTED — invited, planned for, surprised — by a boy who has no money, and must discover that courtship is attention, not expenditure; and he must discover that she is not a prize but a person doing arithmetic in the dark. The turn in her route is the pawn ticket. If Rowan finds out and treats her as fallen, or as a damsel to rescue with coins, the route dies. If he treats her as she is — proud, frightened, competent — she stops performing.
Dark turn: she is not brave about monsters and does not pretend to be. Once the collapses begin she sleeps with the lamp on and the caskets under the bed, and looks after Georgie with fierce practical tenderness. Marrow notices her (name, face, need of money) around Day 70 and offers her a 'presenter contract' with strings; whether she takes it depends on whether anyone has shown her she has another option. Late in the year she is the one who can talk to boards, lawyers and cameras as an equal, and that turns out to be a weapon. — **offen**
- `jessica_deck` [deck] Plays Dowry (Gold & Artifacts, Teocuilatl). — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]

### Was Jessica Montclair über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]
- `rowan_deck` Plays Gather That Storm!. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) === "jessica" && !R2W(s)]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica › Option „"My aunt. She runs a laundromat. Two…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › wen…]; +1
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica › Option „"My aunt. She runs a laundromat. Two…]; `jessica_tea` (Tag 2–5, „Tee mit Jessica auf der Spectral Terrace“) [Option „Pick up the pot and fill her cup.“]
- `cas_1` He commentates whatever is in front of him, in a caster's voice, whether or not anyone is listening. — `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) …]
- `ashton_x_says_he_ended` He claims that he was the one who ended it with Jessica. — `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) …]
- `rowan_x_freddie_jump` He held Freddie's jacket and told her to go when she dived off the ferry. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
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
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `georgie_x_beach_with_pippa` On Beach Day she went to the cove with Pippa, who put sun cream on her nose and told her it is allowed to win… — Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.…]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("jessica", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (79):
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]
  - +2 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Crossed the deck plainly“ [wenn nicht met_jessica › Option „"Hello. I'm Rowan. I only came over to say tha…]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Made a joke“ [wenn nicht met_jessica › Option „"Those caskets look like they hold either jewe…]
  - -2 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Used a line“ [wenn nicht met_jessica › Option „"Forgive me, but the sea has never looked less…]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Asked what she thought“ [wenn nicht met_jessica › Option „"Do you?"“]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Did not envy her“ [wenn nicht met_jessica › Option „"I'd take it. My letter says I start at the fo…]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Offered, did not presume“ [wenn nicht met_jessica › Option „"Would it help if I stood in the way?"“]
  - +2 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Let the silence sit“ [wenn nicht met_jessica › Option „Say nothing, and look at the sea with her.“]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Asked how she felt“ [wenn nicht met_jessica › Option „"Does it bother you? Him, over there, doing th…]
  - +2 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Answered honestly“ [wenn nicht met_jessica › Option „"My aunt. She runs a laundromat. Two weeks ago…]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Told her something true“ [wenn nicht met_jessica › Option „"Someone who wrote CALL HER WHEN YOU LAND on m…]
  - +2 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Stayed to talk“ [Option „"May I keep you company for a while? I'm not much of a talker, but I'd …]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Carried the message straight“ [Option „"I've a message from the rail. He says hello. Or that he said nothing. …]
  - +2 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Noticed it was chosen“ [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
  - -1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Brought up my grandmother“ [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Asked the better question“ [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Made her smile“ [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
  - +2 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Offered to guard, not carry“ [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Asked to be invited“ [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
  - +2 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Asked what she loves“ [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Did not take sides“ [wenn nicht chat_jessica_1 && (chat_jessica_2 || !(FMET("jessica")(s) || isle_je…]
  - +3 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Read her deck“ [Option „"Three caskets of jewelry. Is the deck the same idea — everything you o…]
  - +2 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Asked for her call“ [wenn nicht isle_jessica_done › Option „"What would you have said instead?"“]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Was fair to the caller“ [wenn nicht isle_jessica_done › Option „"He's enjoying himself. That counts for …]
  - +2 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Remembered to ask“ [wenn nicht isle_jessica_done › Option „"We've docked. You told me to ask you ag…]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Paid a debt to the letter“ [wenn nicht isle_jessica_done › Option „"Ashton asked me to tell you he played b…]
  - +1 `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) „Paid a debt to the letter“ [wenn isle_jessica_done › wenn ashton_owed_word && !KNOWS(s, "jessica_x_ashton_w…]
  - +1 `jessica_tea` (Tag 2–5, „Tee mit Jessica auf der Spectral Terrace“) „Came to tea on time“ [wenn s.minutes <= 970]
  - -1 `jessica_tea` (Tag 2–5, „Tee mit Jessica auf der Spectral Terrace“) „Came late to tea“ [wenn s.minutes > 970]
  - +1 `jessica_tea` (Tag 2–5, „Tee mit Jessica auf der Spectral Terrace“) „Played her well“ [Sieg]
  - +1 `jessica_tea` (Tag 2–5, „Tee mit Jessica auf der Spectral Terrace“) „Played to win, not to be watched“ [Niederlage]
  - +1 `jessica_tea` (Tag 2–5, „Tee mit Jessica auf der Spectral Terrace“) „Asked about the card“ [Option „"Why in writing? You could have just told me."“]
  - +1 `jessica_tea` (Tag 2–5, „Tee mit Jessica auf der Spectral Terrace“) „Asked about the chair“ [Option „"Who usually sits here?"“]
  - +1 `jessica_tea` (Tag 2–5, „Tee mit Jessica auf der Spectral Terrace“) „Poured the tea properly“ [Option „Pick up the pot and fill her cup.“]
  - -1 `jessica_tea` (Tag 2–5, „Tee mit Jessica auf der Spectral Terrace“) „Didn't come to tea“
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Made a scene of him“ [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn $t…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked the right thing“ [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › wenn…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Stopped there“ [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › wenn…]
  - -2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Pressed about the casket“ [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › wenn…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Surprised me“ [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › wenn…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „A wicked dare, well chosen“ [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › wenn…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked me to name something“ [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › wenn…]
  - +1 `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“) „Asked how she found us“ [Option „Ask Jessica how the other half is looking so far.“]
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „You gloated after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 System 50l-ladder.js „You took a ranked loss like a rival“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 Freetime jessica „Said 'must be nice'“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Very nearly invited me properly“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Noticed Clémence“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime jessica „Asked what her brooch had cost“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Asked about Georgie, not about me“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Paid a debt to the letter“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Called me a good wall“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime jessica „Presumed to know best about Georgie“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Offered to walk down with us“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime jessica „Offered to save us a spot“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime jessica „Wanted me to try something on“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +2 Freetime jessica „Sat and watched the pins with me“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime jessica „Fetched me a plate I hadn't asked for“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Invited me to the gray table“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Asked my opinion on something serious“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime jessica „Assumed I was the quiet half“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime jessica „Agreed that I am posh“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Took me seriously“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Remembered how I like to be asked“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Said he would listen“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Taught me the marshmallow“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime jessica „Took it out of my hands“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime jessica „Asked to join the plan“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - … und 9 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- ashton>jessica -1 ab Tag 0 „exes“: One season in the city last spring. He says he ended it. He keeps her letter.
- jessica>ashton -1 ab Tag 0 „exes“: The audition she walked out of, by letter. She is fond of him the way one is of a mistake that taught something.
- jessica>georgie +2 ab Tag 2 „friends“: The fourteen-year-old next door, whom she looks after with complete seriousness.
- jessica>octavia +2 ab Tag 0 „friends“: Their families have known each other for three generations. Octavia thinks she wastes herself; Jessica lets her think so.
- jessica>vivienne +2 ab Tag 8 „protégé“: The instructor who told her that composure on camera is a profession.
- jessica>marit +2 ab Tag 5 „friends“: Commentary-track classmates and complete opposites; Marit makes her laugh in public.
- jessica>selene +2 ab Tag 10 „friends“: A regular at the spa; one of the few people she is unguarded with.
- jessica>pippa +2 ab Tag 9 „friends“: Pippa's favorite subject, and a partner in looking after Georgie.
- jessica>odalys +2 ab Tag 11 „protégé“: Secret cooking lessons on Thursdays. She has never been so bad at anything or enjoyed it so much.
- jessica>victoria +2 ab Tag 6 „friends“: The only person on the island with better posture, and the only one Jessica never has to perform for.
- jessica>ophelia +2 ab Tag 8 „friends“: The fierce sister. Jessica admires the loyalty and privately thinks someone ought to look after her for a change.
- jessica>tobias -2 ab Tag 14 „distrusts“: He looks at her jewelry as a valuer would. She does not know that he knows, or that he is the reason nobody else does.
- jessica>cas -1 ab Tag 6 „rivals“: Mr. Abernathy has the voice; she has the read. She would like the second chair and intends to earn it.
- jessica>pilar +2 ab Tag 14 „friends“: Miss Estévez runs a room as her grandmother did. Jessica finds it a pleasure to watch and has said so.
- georgie>jessica +2 ab Tag 2 „friends“: Jessica, in the suite next door, tries to brush her hair flat every morning, pins her feather straight and checks her homework.
- marit>jessica +2 ab Tag 5 „friends“: The only person who can out-entrance her by standing still.
- pippa>jessica +2 ab Tag 9 „friends“: Best light on the island. Also the other half of Georgie's support staff.
- octavia>jessica +2 ab Tag 0 „friends“: A Montclair: clever, underused, and a friend of long standing she does not quite understand.
- vivienne>jessica +2 ab Tag 8 „mentor“: The most natural screen presence in the year, and smarter than she lets the lens see.
- odalys>jessica +2 ab Tag 11 „mentor“: The fine lady who cannot boil an egg and comes back every Thursday to try. Odalys tells no one.
- selene>jessica +2 ab Tag 10 „friends“: A favorite client, and one whose confidences she keeps most carefully.
- victoria>jessica +2 ab Tag 6 „friends“: Miss Montclair is a lady and speaks to her as one. They take tea on Sundays at four.
- ophelia>jessica +2 ab Tag 8 „friends“: Speaks to Victoria as an equal and expects nothing for it. That is rare enough to be noted.
- tobias>jessica +2 ab Tag 14 „friends“: He cased her suite, followed her to the pawn shop and understood. She is off the list, and he has told nobody what he saw.
- cas>jessica -1 ab Tag 6 „rivals“: The other first-year people listen to. She makes the call a turn early in half the words.
- pilar>jessica +2 ab Tag 14 „friends“: The one first-year who understands a table plan. Pilar has put her on the Gala committee.
- thandi>jessica +2 ab Tag 3 „friends“: Next door to Georgie; brushes the child's hair flat every morning. Thandi has stopped pretending not to approve.

Änderungen in Szenen:
- Haltung jessica→ashton -1 (Kept declaiming at her from the rail) — `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]
- Haltung ashton→jessica +1 (Let him keep his version in front of everyone) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_da…]
- Haltung jessica→marit +1 (Made her laugh in public at the commentary desk) — Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn…]
- Haltung ashton→jessica +1 (She told him 'well played') — Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn…]
- Haltung bex→jessica +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→jessica +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→jessica +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→jessica +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→jessica +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→jessica +1 (Caught one of her references) — Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k]…]
- Haltung bex→jessica +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]

### Flags rund um Jessica Montclair (gesetzt → gelesen)

- `chal_jessica_no` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) → nirgends gelesen
- `deck_skipped_jessica` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) → nirgends gelesen
- `jessica_calls_rowan` ← Freetime jessica → Freetime jessica, Logik in 05-helpers.js, Logik in 93-talk-g4.js
- `jessica_card_got` ← `jessica_tea` (Tag 2–5, „Tee mit Jessica auf der Spectral Terrace“) → `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“), Logik in 46-isle-challenge.js
- `jessica_cheesy` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“)
- `jessica_ex_known` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `jessica_game_after_docks` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“)
- `jessica_game_promised` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“)
- `jessica_got_hello` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), Freetime ashton
- `jessica_plain` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“)
- `jessica_said_planned` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“)
- `jessica_sat` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“), Logik in 42-truth-or-dare.js
- `pl2_jessica` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → Logik in 47-placement-afternoon.js
- `rel_ashton_jessica` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), +1 → nirgends gelesen
- `rl_tm_jessica` ← `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“) → nirgends gelesen
- `tod_asked_jessica` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime jessica
- `tod_dared_jessica` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_jessica_known` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_jessica_sand` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime jessica
- `tod_pried_jessica` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime jessica

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
