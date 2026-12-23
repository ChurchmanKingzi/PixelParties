---
id: sammy
kind: profile
---

# Sammy Counts — Profil

> Grundlage: Bibel `cast.CAST.sammy` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Sammy Counts, 18, Auxiliary (CM), Bungalow 6, ist ein schüchterner Junge, der beschlossen hat, auf der Insel der Dunkle, Unergründliche zu sein, über den alle rätseln. Der Mantel, der Pony, die Ohrmanschette und das nummerierte Notizbuch sind ein Kostüm, für das er zu freundlich ist: Er hält Türen auf, entschuldigt sich für jeden Counter und wird rot, wenn man ihm dankt. Was er wirklich will, ist schlichter und größer: in einen Raum kommen, und die Leute freuen sich. Sein eigentliches Talent ist das Unsichtbare (Stuhlpläne, Kabelwege, das Timing einer Tür), und er versteckt es, weil es nicht geheimnisvoll ist. Die Geschichte seines ersten Monats ist, dass Menschen ihn trotz des Kostüms mögen, zuerst Fiona.

## Stimme
- **Zwei Stimmen.** Die tiefe, langsame ist neu und wird „eingelaufen wie Schuhe“; die echte ist weich und flachvokalig, die Stimme von zuhause (Bibel: Stadt in der Mitte des Landes; Fakt `sammy_x_two_voices` und `sf_defend` sagen „northern“, siehe Bericht), und springt eine Oktave hoch, wenn er erschrickt. Beleg: "The sea —" Low, slow, ominous. Then … an octave into something ordinary and rather sweet: "Oh. Hello. Sorry. I'm not stuck." (`ferry_sammy`).
- **Muster jeder Zeile:** Low-Satz, dann „Ordinary:“ und die Wahrheit. Beleg: "Fire code ruins everything." Low and grave. Then, ordinary: "No, it's — it's a fair point." (`talk_sammy_classes`).
- **Tic:** ein einstudierter dunkler Satz, höchstens jede fünfte Zeile und nicht in jeder Szene, oft verdorben durch „Was that —? Did that land?“. Sätze haben Nummern (12 „The domes remember“, 17 „Say nothing. Look at the horizon. Leave.“, 31 „The second week is when they start to wonder.“). Neue Sätze bekommen neue Nummern ab 34 (33 „Every mask is only waiting.“ in `as_season`); nie eine schon vergebene wiederholen.
- **Entschuldigungen und Gedankenstriche:** „Sorry.“ als halber Satz, Abbrüche mit „—“, Wiederholung als Selbstbestätigung („Good." Low. Then … "Good.“).
- **Anrede:** „Rowan Vance.“ tief und langsam als Auftritt (er übt ihn vorher), sonst „Rowan“. Ab Friend kommt die tiefe Fassung ohne Nachprüfen (`sf_lesson`, `sf_friends`).
- **Er sagt NIE:** etwas Grausames, ein Schimpfwort, „cute“ über sich, etwas Abfälliges über Fiona; er gibt nie zu, dass ihm heiß ist („It's… atmospheric.“), und nie, dass er Angst vor dem Dunkeln hat. Keine britischen Wendungen (kein „fancy“, „I've a“, „I'd not“; siehe Bericht).
- **Bittet nie um etwas**, er wartet, dass man ihn fragt („Without me having to ask? Yes. Yes, please.“).

## Dialogproben
- Stranger, Begrüßung: "Rowan Vance." Low, from the shade. Then, ordinary: "Sorry. I've been saving that since the steps."
- Friendly, Begrüßung: "You came over." Low, as if it were a prophecy fulfilled. Ordinary: "I mean — hi. Sit. There's shade. There's a lot of shade, I picked it."
- Friend, Begrüßung: "Rowan." Ordinary, glad, all at once, and only then, remembering: "…The hour grows late." It's ten past four.
- Trusted, Begrüßung: He doesn't do the voice at all. "Hi. I saved you the step." A pause. "I didn't write that one down. It just came out."
- Ärger (jemand spottet über Fiona): "Don't." The ordinary voice, and it doesn't jump at all. "Not her. You can do me. Not her."
- Verlegenheit (gelobt für die Stuhlreihen): "They're just chairs." Ordinary, very pink. "Forty-two of them. In rows. With an aisle for the fire exit. Don't tell anyone."
- Freude (jemand grüßt ihn quer über den Raum): "Did you hear that? He said 'Sammy.' Across the whole kitchen." Low, gathering himself: "…They know my name." Ordinary: "They know my name!"
- Karten/Deck: "Counter. Sorry. And that one. Sorry." A pause. "You can still draw, I think. I'm almost sure you can still draw."
- Karten/Deck, nach einem Sieg: "Natas wins." Low. Then, ordinary and stricken: "I'm so sorry. Was it boring? People say it's boring to play against. I'd understand."
- Mit Rowan allein, nach `sf_lesson`: "Fiona says I wear the coat like it's wearing me." He looks down at it. "Number thirty-six: 'Some garments choose.'" A beat. "No. That's worse."
- Geheimnis bekannt (Rowan weiß vom zweiten Buch, `sammy_9`): "Page four. A ladder night lit only by the holograms." He doesn't hand it over; he holds it so you can see. "I've worked out where the fire exits are. All of them."
- Geheimnis bekannt (Rowan hat das Handylicht gesehen, `sammy_7`): "It's for messages." Much too fast. A pause. Ordinary, quietly: "…It's not for messages."

## Geheimnisse
- **Das Kostüm** (`sammy_x_coat_reason`, tief): Er trägt den Mantel, damit jemand nach ihm fragt; zuhause musste man ihn zweimal zählen. Wer es weiß: Fiona, Rowan (nach `tod_night` bzw. `sf_lesson`), Tobias ahnt es. Darf in Freetime ab Friend direkt angesprochen werden, nicht davor.
- **Angst vor der Dunkelheit** (`sammy_7`, offen): Er schläft mit dem Handybildschirm an; Dmitris Verandalicht (`dmitri_x_porch_light`) ist das, wofür er nie gedankt hat. Erst ab Friend und nie vor anderen; die schönste Lösung ist die Bibel-Gabe „battery lantern, without comment“. Nie in einer Weise, die ihn vor Tag 26 hervorhebt oder beschützt wirken lässt (RULES 9); es bleibt eine kleine, alltägliche Schwäche.
- **Das zweite Buch** (`sammy_9`): Events, die er inszenieren will (Finale um Mitternacht unter der Kuppel, Ladder Night nur im Hologrammlicht, Draft mit Masken, Turnier zu den Schlägen der Turmuhr). Das Buch ist privat wie das erste; vorlesen ist der schlimmste Fehlgriff (`sammy_dislike_2`, −2). Sein Turnier „Lights Out“ (`q_sammy_tournament`) ist ab Woche 2 Bibel-Nebenhandlung, im Code noch nicht gebaut; Freetime darf die Planung säen, aber keinen Termin vor Tag 26 setzen.
- **Herkunft** (`sammy_6`, `sammy_x_counted_at_home`): mittleres von fünf Kindern zweier Grundschullehrer in einer flachen Backsteinstadt; einmal eine Woche als fehlend eingetragen, obwohl er da war (neu (Vorschlag) als Freetime-Fakt `sammy_x_marked_absent`, nur ab Trusted).
- **Er färbt die Haare im Waschbecken der Wäscherei** (`sammy_5`, offen): harmlos-komisch, ab Friendly über Handtücher.

## Wünsche und Ängste
- **Wunsch** (`sammy_want`): einer sein, den man gern sieht, und einen Abend inszenieren, über den die Insel jahrelang spricht.
- **Angst** (`sammy_fear`, offen): genauso vergessbar zu sein wie zuhause. Im Alltag: dass niemand aufsieht, wenn er reinkommt; dass man über ihn statt mit ihm lacht; das echte Dunkel.
- Er fürchtet auch, gemocht zu werden für den gewöhnlichen Sammy, weil das hieße, dass der Mantel umsonst war. Das ist sein Bogen zu den Midterms (Bibel `sammy_e3`), nicht Akt 1; in Akt 1 nur Vorboten (er vergisst den Mantel „for very nearly ten yards“).

## Stärken und Schwächen
- **Stärken:** Ausdauer (der Mantel ist das Erste, was er je durchgezogen hat); Organisation, Timing, Fluchtwege; Aufmerksamkeit für andere (er sucht auf der Tafel erst alle anderen, `sammy_x_looks_for_others`; prüfte auf der Fähre, ob Dmitri atmet); Treue; im Duell drill-fest (Skill 4, Natas hinter Countern).
- **Schwächen:** kann nicht fragen; erstarrt, wenn er gesehen wird („I had seventeen things written down and I said *weather*.“); spielt fürs Publikum und kontert dann den falschen Spell (Bibel `duel.tilt`); hört Spott überall, auch wo keiner ist.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Er probiert seine Sätze an Rowan aus und prüft, ob sie landen. Zu einer ehrlichen Antwort reicht es nicht. Optionen: einen Satz gelten lassen, nicht lachen, nach dem Mantel fragen ohne Spott.
- **Friendly (26–50):** Rowan ist „the public“, an dem er üben darf. Er geht „slightly behind“ mit, erzählt von Fiona und Crew, gibt zu, dass es heiß ist (halb). Optionen: ihn mitnehmen, ohne dass er fragen muss (`sammy_like_3`), seine Partie ernst nehmen (`sammy_like_6`), über Fiona nur freundlich reden.
- **Friend (51–75, ab Tag 1):** Die tiefe Stimme kommt ohne Nachprüfen, die echte oft zuerst. Er zeigt das zweite Buch, fragt um ehrlichen Rat über Leute (`sammy_like_7`), lässt das Spiel für einen Abend fallen (`sammy_like_8`). Optionen: ehrlicher Rat, ihn beim Namen quer durch den Raum grüßen (`sammy_like_1`), die Ablaufliste anvertrauen (`sammy_like_9`).
- **Trusted (76–100, ab Tag 3):** Rowan wird gezählt („Three, if you'd like to be counted.“). Er sagt die Dinge von zuhause, ohne Stimme. Optionen: die Lampe ohne Kommentar, mitplanen bei „Lights Out“, ihm sagen, was die Leute wirklich über ihn sagen (erst Akt 2 voll, `sammy_e3`).

## Wissenstore
- **`sammy_4` (Sprüchebuch):** Mit: Rowan darf nach „der Nummer heute“ fragen; Sammy liest selbst eine vor, nie Rowan. Ohne: er lässt Nummern fallen und tut, als hätte er nichts gesagt.
- **`sammy_9` (Event-Buch):** Mit: Planungsgespräche (Fluchtwege, Licht, Ablauf), Turnier-Saat. Ohne: „The — which other —“ und rot.
- **`sammy_x_admires_fiona` / `sf_stage`:** Mit: offen über Fionas Lektionen; ab `sf_stage` ≥ 3 sagt er „my friend“ über sie, sehr vorsichtig. Ohne: „It's a coincidence.“
- **`sammy_7` (Dunkel):** Mit: Er streitet es ab und nimmt die Lampe trotzdem. Ohne: nie ein Wort darüber; höchstens Rowan sieht ein blaues Leuchten im Fenster von B6.
- **`sammy_x_coat_reason`:** Mit: „You know why the coat.“ als Kürzel, ohne Erklärung. Ohne: der Mantel ist „deliberate“.

## Kontinuität
- **Quest „The Evidence“ (Nathan):** Brant hat ihn in der zweiten Woche auf den Terraces um seine Rare „getauscht“ (drei Commons, Hand auf der Schulter), und Sammy hat „thank you“ gesagt; den Leuten sagt er, „the dark“ habe sie genommen (`sammy_x_traded_out`, Bibel AGENDA Tag 8/12). Wer ihn respektvoll fragt, hört es in seiner eigenen Stimme; er will nicht, dass Nathan es vorliest. Im Heft steht er dann als SOMEBODY (Karte zurück) oder gar nicht (geschwärzt, Karte bleibt bei Brant).
- **Tag 1:** Klampe am Bug (`sammy_ferry_cleat`), „The sea keeps what it is given“ (`sammy_ferry_line`), Nathans „WET UMBRELLA“ (`sammy_ferry_umbrella`), Bungalow 6 (`sammy_said_six`), Mantel seit Februar, Talkum, Blockflöte/Schwimmen/Zeitungsrunde aufgegeben; „Samuel, properly, but — Sammy“; lieber „Counts“ als „Sam“ (`sammy_x_not_sam`); Placements: gegen Fiona („how fitting“) und Ed verloren; „The domes remember“ (Nr. 12).
- **Woche 1:** Abendessen mit Eintopf am Ärmel („Did that sound deliberate?“ vor neunzehn Leuten); Lehrerin Laurent („fire code“, zweimal); Theater und Bühnencrew; zehn Schritte hinter Fiona auf der Club Fair (`sf_shadow`: `sf_shadow_went`/`_teased`/`_told`, „creditable“); Truth or Dare: Stamm, Knöchel lila (`sammy_x_fell_over_log`), Marmeladenglas mit Kerze; Nachtmarkt: schwarze Kerze, gewöhnliche Socken; Strand: Stiefel aus, „Don't tell anyone about the toes.“
- **Fiona-Strang:** `sf_lesson` (Tag 6–8: Pause, Kerze, Mantel, „look glad“; `sf_lesson_matches`, `sf_lesson_kind`, `sf_lesson_glad`), `sf_defend` (Tag 12, Gideon; `sf_defend_rowan`/`_room`/`_hushed`, `sf_sammy_spoke`), `ff_talks` (Tag 12, „practice looking glad“), `sf_friends` (Tag 16–18, schwarzer Schal, „Three, if you'd like to be counted“, Dmitris Licht). Stufen in `s.vars.sf_stage` (2/3/4).
- **Nummern bisher:** 12, 17, 31, 33 „Every mask is only waiting.“ (`as_season`; 32 wurde angelesen, nur „The“). Nächste freie: 34. Sätze gelten als verbraucht.
- **Ungelesene Flags als Anknüpfung:** `sammy_ferry_umbrella` (Nathan-Spannung), `sammy_ferry_line` (er hat den Satz nur Rowan und dem Spiegel gesagt), `rel_sammy_tobias`, `rel_sammy_dmitri`, `rel_sammy_fiona`, `chal_sammy_no`.
- **Tag 3, `tod_night` (Ausbau 9.12.2026):** Antwortet auf Fionas Club-Fair-Bemerkung tief („It may yet turn.“ / „It was a *tactical* pole.“); mit `sf_shadow_told` bleibt das Notizbuch im Mantel. Bei Ashtons Cartoon-Wahrheit widerspricht er ihm über die zweite Staffel der Serie mit dem maskierten Prinzen („Sorry. It is, though.“); Ashton: „You and I are going to have words.“
- **Woche 2, `as_season` (Zweier-Begegnung mit Ashton im Little Theater, Tag 9–14, 18:00–21:00):** Die „words“ eingelöst: Er hält einen Klappstuhl wie einen Schild und besteht darauf, dass die Maske abgehen *soll*; Clemmie gibt ihm recht und malt ihm eine Krone („Nobody's ever drawn me a crown.“, sehr rosa). Ashton gibt ihm den ersten Auftrittsrat („Tomorrow at six … So that they're glad.“); Sammy: „Are you teaching me something?“ (`sammy_x_second_season`).
- Übt ab dem Tag nach `as_season` mit Ashton, wie man einen Raum betritt (`as_entrance`): „With notes … Eleven pages.“

## Beziehungen
- **Tobias:** macht ihm Angst und ist der Grund, warum zweimal jemand aufgehört hat, über den Mantel zu lachen. Sammy sagt es Tobias nie; er beschützt ihn zurück, indem er nicht erzählt, dass Tobias beim Lagerfeuer den Atem anhielt.
- **Dmitri:** das Verandalicht. Dmitri nummeriert inzwischen seine eigenen Bemerkungen zurück (Bibel); Sammy findet das wunderbar und beängstigend.
- **Fiona:** vom Vorbild zur Freundin. Er hat sie nie „friend“ genannt, bevor sie es tat.
- **Ashton** (ab Tag 9, erzählt in `as_season`: Streit über die zweite Staffel, dann der erste Mentor-Satz), **Marit** (ab Tag 10, Schurkenrolle in der Revue), **Bex** („Count Sammy“ im Radio, ab 12), **Gani** (Lichtpult, ab 12), **Pilar** (Crew, ab 8), **Baylee** (hat den Saum geflickt, ab 6), **Pippa** (Foto vom abrutschenden Blick, ab 15): alle in Akt 1 noch nicht erzählt; Freetime kann sie als kleine Nachrichten bringen („Marit cast me. As the villain. On sight.“).
- **Nathan:** „wet umbrella“ hängt nach. Sammy ist nicht nachtragend, aber er geht nicht hinter Nathan her.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 18 J. · **männlich (he/him)** · CM · commons B6 · Deck „Denied (counter control, Natas)“ · nicht romanceable

### Auftritte in erzählten Szenen (42)

- Tag 1 08:00 · `meet_sammy` (character/optional, 60 Zeilen) — Am Vordeck brütet ein schmächtiger Junge im langen schwarzen Mantel düster auf den Horizont – nur hat sich ein Mantelzipfel an einer Klampe verfangen. Rowan ha…
- Tag 1 11:20 · `row_b6` (character/optional, 24 Zeilen) — Auf der Veranda von Bungalow 6, gleich neben Rowans eigenem, halten drei Jungen sorgfältig Abstand voneinander: Sammy brütet im schwarzen Mantel am Rand des Sc…
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 6 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:29 · `placement_r2` (spine/mandatory, 3 Zeilen) — Zweite Runde am selben Feature-Tisch. Je nach Ergebnis gegen Rana spielt Rowan gegen eine von neun festgelegten Gegnerinnen bzw. Gegnern; danach ist er mit 0, …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 6 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 15:13 · `placement_r3` (spine/mandatory, 3 Zeilen) — Die letzte Runde: elf Schritte von der Tür zum Stuhl. Rowans Gegnerin oder Gegner kommt aus der Commons-Reihe oder deren Umfeld (Nathan, Baylee, Leona, Dmitri,…
- Tag 1 18:00 · `supper_call` (spine/mandatory, 3 Zeilen) — Um sechs ruft Mama Odalys die Commons zum ersten Abendessen. Alle stellen sich mit Bungalow, Namen und „one true thing“ vor, Freddie kommt aus dem Tower dazu, …
- Tag 3 11:15 · `lunch_3_tables` (frame/branch, 8 Zeilen) — Je nach Platz erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan und Baylee gibt es ein Gericht-Turnier und das Versprechen, alles vom Feuer zu erzählen. A…
- Tag 3 14:30 · `sf_shadow` (side/skippable, 26 Zeilen) — Auf der Club Fair schreitet Fiona durch die Stände, und Sammy folgt ihr zehn Schritte dahinter und ahmt jede Pause nach. Er versteckt sich neben Rowan hinter d…
- Tag 3 21:45 · `tod_night` (side/mandatory, 24 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Tag 6–8 19:30 · `sf_lesson` (side/optional, 18 Zeilen) — Auf der Veranda von Bungalow 4 gibt Fiona Sammy Unterricht im Unheimlichsein, und Rowan wird als „member of the public“ dazugeholt. Pause, Kerze, Mantel, und z…
- Tag 9–14 18:00 · `as_season` (side/optional, 8 Zeilen) — Im Little Theater streiten Ashton und Sammy über die zweite Staffel ihrer Serie, wie in Truth or Dare angedroht. Rowan kann Partei ergreifen, ein Unentschieden…
- Tag 12 07:45 · `sf_defend` (side/optional, 14 Zeilen) — Vor dem Ladder Board auf dem Quad spottet Gideon Pryce über „the cove's witch“ und ihren „apprentice“. Je nachdem, ob Rowan einschreitet, Sammy Raum lässt oder…
- Tag 12 20:25 · `ff_talks` (character/optional, 5 Zeilen) — An der Cove kann Rowan sieben Figuren ansprechen: Freya (vor dem Trinken oder schon laut), Trixie am leuchtenden Wasser, Hedda mit dem Wasserkrug, die Rettungs…
- Tag 13–25 08:00 · `q_nathan_leads` (side/optional, 6 Zeilen) — Solange der Fall offen ist, kann Rowan acht Leute fragen, jeweils als Gesprächsoption bei der Figur, wo immer sie gerade steht. Wer leise und mit Respekt fragt…
- Tag 14–18 15:00 · `marit_rehearsal` (side/optional, 3 Zeilen) — Marit holt Rowan zur Probe ins Little Theater: Er ist der Brooding Stranger in ihrem Stück „The Second Storm Cloud“. Cas spielt den Herold, Sammy „berät“, Rowa…
- Tag 16–18 21:00 · `sf_friends` (side/optional, 17 Zeilen) — Spätabends auf den Stufen von Bungalow 4 strickt Fiona bei Kerzenlicht einen langen schwarzen Schal, und Sammy hält die Wolle. Die beiden vollenden einander di…
- Tag 19 09:00 · `cup_r1` (main/optional, 3 Zeilen) — Einchecken bei Lucas und Anni am Richtertisch, Pilars Armbinden und Tomis Wettbuch (eine Wette, 5/10/20 SC; Georgie hat keine Linie). Dann Spielerbesprechung u…
- Tag 19 11:50 · `cup_r2` (main/optional, 3 Zeilen) — Runde 2 nach Bilanz. Gideon spielt Ed an Tisch eins herablassend weg; danach Baylees neun Wörter am Geländer, die Scouts oder Gideons Tisch. Mittagessen mit Ta…
- Tag 19 13:20 · `cup_r3` (main/optional, 3 Zeilen) — Rowans dritte Runde, dann die Szene des Tages an einem anderen Tisch: Rana, die das Jahr wiederholt, hat gegen Freya Matchball, und ihre Hände stocken. Ein Bli…
- Tag 19 14:10 · `cup_r4` (main/optional, 4 Zeilen) — Letzte Runde, die Bubble: Kann Rowan noch in die Top 8, ist das sein Spiel. Um drei liest Zeynep die Ergebnisse von unten nach oben vor; die Setzkarte.
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `pl_r1_watch`, `pl_r3_opponents`, `day2_morning`, `day2_walk`, `or_hall`, `or_tour_stations`, `or_tour_commons_talks`, `rl_teammates`, `bf_3`, `bf_4`, `bf_5`, `bf_song`, `bf_ghost`, `marit_open_rehearsal`, `as_entrance`, `mn_background`, `mn_fiona`, `cup_f8_b`, `marit_matinee`, `umb_ghost_watch`

### Kennenlernen (`met_sammy`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“). Ab dann stellt sich Sammy Counts **nie wieder vor**.
- Möglich auch in: `placement_r2` (Tag 1, „Placement Runde 2“), `placement_r3` (Tag 1, „Placement Runde 3“), `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“), `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“), `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“), `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“), `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“), Freetime sammy

### Was Rowan über Sammy Counts erfahren kann (64 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `sammy_habit` [habit] a rehearsed dark pronouncement, perhaps one line in five, which he often spoils by checking whether it landed — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]; `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy › Option „"What about the sea?"“]; `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy]; +6
- `sammy_x_admires_fiona` [relation] He admires Fiona's whole way of being and wants to know how she does it; he insists it is not a crush. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn nicht…]; `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Sammy. Have you got a crush on her?"“]; `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Why her?"“]; +7
- `sammy_x_anime` [hobby] He learned to stand in doorways from Lelouch and Light, and to make an entrance from Bleach, and will not admit which. — **offen**
- `sammy_x_checks_temperature` [habit] He checks the temperature every day now, and tells Fiona. — *möglich*: `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“) [Option „"It's twenty-eight degrees, Fiona."“]
- `sammy_x_close_fiona` [relation] He and Fiona have become close friends; they finish each other's gloomy sentences. — *möglich*: `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- `sammy_x_clubs` [hobby] He joined the theater club and the stage crew: one is mysterious, the other is where they need people. — *möglich*: Freetime sammy [wenn nicht !!s.flags[k]]
- `sammy_x_coat_planned` [history] He chose the long black coat back in February and spent four months on it. — *möglich*: `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy › Option „"No. They just haven't found me one."“]; `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy › Option „"Is the coat on purpose?"“]; Freetime sammy [wenn nicht !!s.flags[k] › Option „"Number twelve?"“]
- `sammy_x_coat_reason` [history, tief] He wears the coat so that somebody will ask about him; at home you had to count him twice to find him. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn nicht…]
- `sammy_x_counted_at_home` [history, tief] At home he once counted how many people looked up when he came into a room; mostly it was none. — *möglich*: `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- `sammy_x_dorm` [history] He lives in Bungalow 6 in the Commons, with Tobias and Dmitri. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen]; `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Stay here. I'll have a word with her."“]; Freetime sammy [wenn nicht !!s.flags[k]]; +1
- `sammy_x_fiona_jar` [relation] He keeps a black candle in a jam jar from the Commons kitchen, the same kind as Fiona's. He says it's a coincidence. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: Freetime sammy [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]
- `sammy_x_follows_fiona` [relation] He joins every club Fiona joins, about a minute after her, and believes she hasn't noticed. — *möglich*: Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime sammy [wenn nicht !!s.flags[k] › wenn SFS(s) >= 1]
- `sammy_x_fresh_start` [plan] He came with a new voice and a new coat so that here, for once, he starts as the one at the front of the picture. — *möglich*: `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
- `sammy_x_gave_up` [history] The coat is the only thing he has ever seen through: he gave up the recorder, swimming and a paper round. — *möglich*: `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
- `sammy_x_imitates_fiona` [habit] He copies Fiona's walk, her pauses and her manner, and takes notes on them. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !!(sf_shadow_went || sf_shadow_teased || sf_shadow_told)]; `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“); `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); `or_hall` (Tag 2, „Orientation in der Monia Hall“) [wenn s.vars.or_seat === k]
- `sammy_x_looks_for_others` [habit] On the ladder board he looks for everyone he knows before he looks for himself. — *möglich*: `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“)
- `sammy_x_not_sam` [tic] He would rather be called Counts than Sam, but apologizes for saying so. — *möglich*: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „At the quiet end.“]
- `sammy_x_orbits_fiona` [relation] On the ferry he kept walking past Fiona, looking, and never managed a word. — *möglich*: `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fio…]; `meet_leona` (Tag 1, „Leona am Musterplan“) [über ferry_leona › wenn nicht met_leona › wenn !(chat_leona_ferry_1 && chat_leo…]; `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
- `sammy_x_practiced_walk` [habit] He practiced his walk on the quay three times before he let anybody see it. — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]
- `sammy_x_practices_ominous` [habit] He practices looking and sounding ominous, and it rarely fits. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn pl1_sammy_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime sammy [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn at(id, s) …]
- `sammy_x_two_voices` [tic] He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps out an octave higher when he is startled. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]; `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy]; `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]; +8
- `sammy_x_voice_act` [tic] His low, slow voice is put on; his own is soft and flat-voweled. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_sammy_seen › wenn !s.flags["met_" + id]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_sammy_seen › wenn met_sammy]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn Y3(s) === "sammy"]; Freetime sammy
- `sammy_1` [trait] He wears a long black coat over his uniform in all weathers and has never been seen to take it off outdoors. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `row_boardwalk` (Tag 1, „Spaziergang über die Bungalow-Reihe“); `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „At the quiet end.“]; +11
- `sammy_2` [trait] His deck does almost nothing except stop the other player from doing things. — **offen**
- `sammy_3` [trait] He has covered the mirror in his bungalow with a black cloth, and lifts it to practice an expression. — *möglich*: Freetime dmitri [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s))]
- `sammy_4` [trait] He keeps a small notebook of mysterious things to say, numbered. — *möglich*: `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]; `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“); `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Go over and say hello. In the other voice."“]; `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [wenn sf_defend_hushed]; Freetime sammy [wenn nicht !!s.flags[k] › Option „"Use it on me."“]; +2
- `sammy_5` [trait] He dyes his hair himself in the laundry sink, and the towels prove it. — **offen**
- `sammy_6` [trait] He was the quiet middle child of five in a flat red-brick city in the middle of the country, and nobody at his old school could have told you his surname. — *möglich*: `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn $tod_…]
- `sammy_7` [trait] He is frightened of the dark and sleeps with his phone screen on. — **offen**
- `sammy_8` [trait] He wants, more than anything, to walk into a room and have people be glad. — *möglich*: `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); Freetime sammy [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s))]
- `sammy_9` [trait] He keeps a second notebook of events he wants to stage — a final at midnight under the observatory dome, a ladder night lit only by the holograms — each one epic, dark and very carefully timed. — **sicher**: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“); *möglich*: Freetime sammy [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"What's in th…]
- `sammy_10` [trait] He is excellent at the unglamorous part of a crew — chair plans, cable runs, the timing of a door — and hides it, because it is not mysterious. — *möglich*: Freetime sammy [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn !f(s)]; Freetime sammy [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"You're good …]; Freetime sammy [wenn nicht !!s.flags[k] › Option „"You'd be good on the crew, too."“]
- `sammy_x_talc` [trait] He brought talc so he can keep the coat on in the island heat. — *möglich*: `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]; Freetime sammy [wenn nicht !!s.flags[k] › Option „"Isn't it hot in that coat?"“]
- `sammy_x_fell_over_log` [event] At Fiona's Truth or Dare he fell over a log; he says it was planned. It wasn't, and his ankle is purple. — *möglich*: Freetime sammy [wenn nicht !!s.flags[k]]
- `sammy_x_fire_line` [event] He rehearsed an opening line for Truth or Dare at lunch, number forty-one, and asked Rowan whether it was too much. — *möglich*: `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) [Option „"Keep it. It's a good opener."“]; `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) [Option „"Maybe save it for when somebody's actually scared."“]
- `sammy_x_placement` [event] He won at most one of his three placement games. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn Y3(s) === "sammy"]; Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime sammy [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]
- `sammy_x_placement_r1` [event] He lost to Fiona in his first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_fiona_seen]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_sammy_seen › wenn !s.flags["met_" + id]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_sammy_seen › wenn met_sammy]
- `sammy_x_placement_r2` [event] He lost to Ed in his second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn X2(s) !== "sammy"]
- `sammy_x_practice_glad` [event] Fiona sent him to Freya's beach party to practice looking glad. — *möglich*: `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_sammy]
- `sammy_x_traded_out` [event] Brant 'traded' him out of his best card on the Terraces in the second week: three commons for his Rare, a hand on his shoulder, and Sammy said thank you. He tells people 'the dark' took it. — *möglich*: `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) [Option „"That's a good line. What happened, though? Really."“]
- `sammy_x_watched_dmitri` [event] On the ferry he kept checking, from a polite distance, that the boy asleep under the blanket (Dmitri) was still breathing. — *möglich*: `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
- `sammy_x_week1_down` [event] On the first weekly sheet he went down two places; nobody noticed, which he says is what he wanted. — *möglich*: Freetime sammy [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn SFS(s) < 2]
- `sammy_x_second_season` [opinion] He thinks the second season of the cartoon with the masked prince is the better one and argued it out with Ashton in the Little Theater; Ashton's sister Clemmie agrees with him and drew him a crown. — *möglich*: `as_season` (Tag 9–14, „Ashton und Sammy über die zweite Staffel“) [Option „Back slowly out of the theater.“]; `as_season` (Tag 9–14, „Ashton und Sammy über die zweite Staffel“)
- `sammy_want` [want, tief] To be someone people are glad to see — and to stage one night so good that the island talks about it for years. — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]
- `sammy_fear` [fear, tief] Being exactly as forgettable here as he was at home. — **offen**
- `sammy_like_1` [like] Being greeted by name across a room — **offen**
- `sammy_like_2` [like] Someone remembering something he said — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › Option „"Twenty-nine in the shade, Sammy. How's the talc ho…]
- `sammy_like_3` [like] Being asked to join without having to ask — *möglich*: Freetime sammy [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Walk up to the board wit…]
- `sammy_like_4` [like] Compliments on the coat — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn nicht…]; Freetime sammy [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"It's a good …]
- `sammy_like_5` [like] Candles, blackout curtains, a well-timed door — **offen**
- `sammy_like_6` [like] A duel taken seriously — **offen**
- `sammy_like_7` [like] Honest advice about people — **offen**
- `sammy_like_8` [like] Being let off the act for an evening — **offen**
- `sammy_like_9` [like] Being trusted with the running order — **offen**
- `sammy_x_fiona_binder` [like] He keeps the Fiona cards, the Princess of Blackport and the Empty Vessel, in his binder, just to look at. — *möglich*: `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- `sammy_dislike_1` [dislike] Being laughed at rather than with — *möglich*: Freetime sammy [wenn nicht !!s.flags[k] › Option „Laugh. "'The domes remember'? Seriously?"“]; Freetime sammy [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Walk up to the board wit…]
- `sammy_dislike_2` [dislike] Having the notebook read aloud — *möglich*: Freetime sammy [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Fire code is…]; Freetime sammy [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „Pull the line…]
- `sammy_dislike_3` [dislike] Being talked over — *möglich*: Freetime sammy [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Who are you …]
- `sammy_dislike_4` [dislike] Heat, admitted to — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [über chat_row_b6 › wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_do…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn $tod_…]; Freetime sammy [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"You're sweat…]
- `sammy_dislike_5` [dislike] Anyone mocking Fiona — *möglich*: Freetime sammy [wenn nicht !!s.flags[k] › Option „"You'd make a good villain."“ › Option „"Fion…]
- `sammy_dislike_6` [dislike] Being called 'cute' while brooding — *möglich*: Freetime sammy [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"You're quite cute when y…]
- `sammy_x_hates_samuel` [dislike] He flinches at his full name, Samuel. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `sammy_secret` [secret, tief] Samuel Counts is the third of five children of two primary-school teachers in a flat red-brick city, a boy so easy to overlook that a teacher once marked him absent for a week he had attended. He is shy to the point of pain and has decided, with the logic of an eighteen-year-old who has read a lot of comics, that the way to become popular is to be the dark, unknowable one whom everybody wonders about. He chose the Academy as a clean start: nobody here knew the old Sammy. The coat, the fringe, the ear cuff and the numbered notebook ('17. Say nothing. Look at the horizon. Leave.') are a costume he is slightly too kind to wear properly — he holds doors, apologizes to his opponents for countering their Spells, and blushes when thanked. His deck is the truest thing about him: he has spent his life being told no, and Natas with a hand full of counters is the only way he has ever found of saying it back. Contradiction: the boy performing darkness is afraid of the actual dark. He worships Fiona Blackwood from a distance — he believes she is the real thing he is imitating — and takes social instruction from Ashton, who is amused and unexpectedly generous about it. Private joke: Dmitri, awake all night on the porch, has started numbering his own remarks back at him.
His arc is being liked for the ordinary Sammy, which happens to him by accident around midterms and frightens him badly. After Day 27 the thing {H=@near?on the steps of|in} bungalow 7 takes a mild interest: 'You pretend to be dark so that people will come nearer. I am dark, and they do not. Explain the difference.' Sammy has no answer and begins, quietly, to drop the act. The danger: a boy who wants so much to be noticed is exactly the kind who would offer the strongest player on the ladder a challenge, just to be seen offering it. Not in the default order; but if he is laughed at badly and has nobody, the GM may let him try — and what it would take from him is what it always takes, and names plainly: his memories.
Why the Auxiliary. He did not want to play for a living and could not imagine designing a card; what he wants is to make the ROOM. He went to exactly one big tournament, at fifteen, alone, and spent the final watching not the table but how the lights went down before it. The event-staff track — staging, crews, running orders, prize tables, four hundred people arriving at once — is where he learns that atmosphere is a job. His second notebook (the first is the numbered sayings) is a book of events nobody has let him run: a final at midnight under the observatory dome; a ladder night lit only by the holograms; a masked draft where nobody gives a name; a tournament played to the strokes of the clock tower. They are epic, dark and theatrical, costumes for a room as the coat is a costume for him — except that at these he is genuinely good. He is excellent at the dull parts and hides it. Pilar Estévez puts him on her crews and stops noticing him at once; Gani lets him sit in the lighting box and bring the lights down once a night; Marit has told him he is a born stage manager, which he took as an insult for a week. The arc of being liked for the ordinary Sammy runs straight through this: the night he finally stages works because of the careful boy who checked every fire exit, not because of the coat.
SIDE PLOT, from week 2: Sammy's tournament (quest q_sammy_tournament). He plans one big event with SPECIAL RULES and SPECIAL PRIZES — working title 'Lights Out': blackout rounds in which the holograms cut for a turn and both players play by voice, entrants seated under masked aliases, a final at midnight on a single lit table. He cannot do it alone and will not ask. Rowan can help in many ways and recruit people: Teobalt to turn nine pages of atmosphere into one page of rules a tired judge can rule (Noor or Anni to check them), Tomi for the prizes, Rafa for the catering, Gani for the lights, Pilar for the booking, and enough interested players to fill a bracket. Who Rowan recruits, and how, shapes the night. The prizes are prizes, never antes; after Day 27 Teobalt and Noor insist on it in writing, and the GM should let that matter.{H=sammy? If Sammy is the one replaced, the plan stops at Day 26 and the notebook stays on his bed; the thing in his coat reads it and asks Rowan, politely, whether it should hold the tournament for him, 'since he wanted it very much'.|} — **offen**
- `sammy_deck` [deck] Plays Denied (counter control, Natas). — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id]; `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) [wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id]; +1

### Was Sammy Counts über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan Vance. Seven. I'm — happy to be here."“]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn row_b6_names]
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]
- `rowan_deck` Plays Gather That Storm!. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id]; +3
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan. I fold sheets. Aunt Dee's laundromat."“]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn TOD_FS(s) && freya_open_secret]
- `rowan_x_freya_porch` He spends evenings on Freya's porch. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !TOD_FS(s) && !TOD_FN(s) && freya_kissed]
- `rowan_x_declined_freya` He turned Freya down, kindly, and they stayed friends. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !TOD_FS(s) && (freya_declined || freya_friends)]
- `rowan_x_fiona_candle` On the ferry he kept Fiona's candle alight for her in a high wind. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn fiona_ferry_candle]; `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“) [wenn fiona_ferry_candle]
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
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › wen…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_fixed_dryer` He once broke a dryer at his aunt's laundromat, then fixed it himself (the belt). — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]
- `rowan_x_threw_mouse` He once threw a computer mouse at a wall after a bad ranked game. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A mouse. I threw it at a wall after a ba…]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"No. Not with everyone watching."“]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_stranger_matinee` He played the Brooding Stranger in Marit's Sunday matinee of 'The Second Storm Cloud' in the Little Theater, … — **sicher** `marit_matinee` (Tag 21, „Die Matinee“)
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_door` After Freya's First Friday he let a very drunk Freya pull him to her door, past her own rule; Hedda and her f… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime sammy [wenn nicht !!s.flags[k]]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("sammy", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (117):
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]
  - +1 `placement_r3` (Tag 1, „Placement Runde 3“) „A proper game“ [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]
  - +1 `placement_r3` (Tag 1, „Placement Runde 3“) „A proper game“ [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]
  - +3 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Freed him and said nothing“ [wenn nicht met_sammy › Option „Unhook the coat without a word.“]
  - +2 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Helped when he asked“ [wenn nicht met_sammy › Option „"You look a bit stuck."“]
  - +2 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Asked to hear the line“ [wenn nicht met_sammy › Option „"What about the sea?"“]
  - +1 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Didn't pretend“ [wenn nicht met_sammy › Option „"No. They just haven't found me one."“]
  - +2 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Asked about the coat“ [wenn nicht met_sammy › Option „"Is the coat on purpose?"“]
  - +2 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Told him how it's done“ [wenn nicht met_sammy › Option „"They look at me because I look lost."“]
  - +2 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Said it worked“ [wenn nicht met_sammy › Option „"From a distance, very."“]
  - +2 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Saw him, kindly“ [wenn nicht met_sammy › Option „"You looked like somebody who wanted company."“]
  - -1 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Asked for the voice as a party piece“ [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
  - +2 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Understood the coat“ [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
  - +2 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Asked the real one“ [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
  - +2 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Respected the coat“ [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
  - +1 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Tried to help“ [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
  - -1 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Called the coat cute“ [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
  - +1 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Told me she'd noticed“ [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
  - +1 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Didn't laugh at me“ [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
  - +2 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Kept it quiet“ [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]
  - +3 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Asked about the coat“ [wenn !row_b6_seen › Option „"That is quite a coat, Sammy. Isn't it hot in that?…]
  - +3 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Remembered the talc“ [wenn !row_b6_seen › Option „"Twenty-nine in the shade, Sammy. How's the talc ho…]
  - +3 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Looked at him“ [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]
  - +2 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Asked about the coat“ [über chat_row_b6 › wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_do…]
  - +2 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Came over to play“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]
  - +2 `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) „Came over to play“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]
  - +1 `or_hall` (Tag 2, „Orientation in der Monia Hall“) „Took his question seriously“ [wenn s.vars.or_seat === k › Option „"Practice, I expect."“]
  - -1 `or_hall` (Tag 2, „Orientation in der Monia Hall“) „Told him to just ask Fiona“ [wenn s.vars.or_seat === k › Option „"Ask her."“]
  - +1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Stood with him“ [Option „Stand at the back with Sammy and watch the bulb.“]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Gave me the question“ [Option „"Sammy's had his hand up all night. Let him ask."“]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked, and noticed“ [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn nicht…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Liked the coat“ [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn nicht…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Waited for me“ [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn nicht…]
  - -2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Said it for me“ [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn nicht…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Dared the real me“ [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn $tod_…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Let me keep the coat“ [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn $tod_…]
  - -2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Pushed about the coat“ [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn $tod_…]
  - +1 `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) „Asked me straight“ [Option „"Sammy. Have you got a crush on her?"“]
  - +2 `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) „Sent me anyway“ [Option „"Go over and say hello. In the other voice."“ › Option „"She looked at …]
  - +1 `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) „Let me be right“ [Option „"Go over and say hello. In the other voice."“ › Option „"It is quite om…]
  - +1 `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) „Brought back 'creditable'“ [Option „"Stay here. I'll have a word with her."“]
  - +1 `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) „Said the line landed“ [Option „"Keep it. It's a good opener."“]
  - +1 `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) „Stood up for the coat“ [Option „"The coat's part of the fire."“]
  - +1 `bf_song` (Tag 5, „Singen am Feuer“) „Stood with me at the edge“ [Option „Go over and stand with the boy at the edge of the light.“]
  - -1 `bf_ghost` (Tag 5, „Fionas Geistergeschichte“) „Nearly spoiled the ending“ [Option „Lean over and whisper the ending to Sammy before she gets there.“]
  - +1 `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“) „Held the match“ [Option „Cup your hands round his next match.“]
  - +1 `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“) „Gave me the credit“ [Option „"Sammy. You made her laugh."“]
  - +1 `as_season` (Tag 9–14, „Ashton und Sammy über die zweite Staffel“) „Took my side out loud“ [Option „"Season two. The mask has to come off sometime."“]
  - -1 `as_season` (Tag 9–14, „Ashton und Sammy über die zweite Staffel“) „Sided against me“ [Option „"Season one. You don't take a mask off in public."“]
  - +1 `as_season` (Tag 9–14, „Ashton und Sammy über die zweite Staffel“) „Made it fair“ [Option „"Season one for the mask. Season two for the ending. You're both right.…]
  - +1 `as_entrance` (Tag 10–15, „Sammy übt seinen Auftritt“) „Clapped for my entrance“ [Option „Applaud.“]
  - +1 `as_entrance` (Tag 10–15, „Sammy übt seinen Auftritt“) „Gave me a note that worked“ [Option „"Once more, Sammy. Like you're late for something good."“]
  - +2 `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) „Gave me the room“ [wenn nicht sf_defend_hushed › wenn sf_defend_room]
  - +1 `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) „Went first for me“ [wenn nicht sf_defend_hushed › wenn sf_defend_rowan]
  - +1 `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) „Owned it“ [wenn sf_defend_hushed › Option „"That's on me, Sammy. I told you to leave it."“]
  - +1 `ff_talks` (Tag 12, „Gespräche an der Cove“) „Got him into the light“ [wenn nicht !!ff_t_sammy › Option „"Stop trying. Come and stand by the fire. It …]
  - +2 `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) „Asked for the real voice“ [Option „"That's a good line. What happened, though? Really."“]
  - -2 `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) „Called me Samuel“ [Option „"Okay, Samuel."“]
  - +2 `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“) „Asked to be counted“ [Option „"Count me."“]
  - +2 `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“) „Found me another one“ [Option „"Count Dmitri as well. He's awake for every one of them."“ › wenn met_d…]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Sieg]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Niederlage]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Sieg]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Niederlage]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Sieg]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Niederlage]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Sieg]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Niederlage]
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - … und 47 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- ashton>sammy +2 ab Tag 9 „mentor“: Has taken the gloomy little chap on as a project and is surprised to find he minds how it turns out.
- baylee>sammy +2 ab Tag 6 „friends“: Quiet fella. Too warm in that coat. Baylee leaves him water.
- marit>sammy +2 ab Tag 10 „friends“: Her Dark Stranger: perfect costume, no projection whatever. She is working on it.
- nathan>sammy +2 ab Tag 2 „friends“: The umbrella kid from next door. Nathan thinks they get on great.
- pippa>sammy +2 ab Tag 15 „friends“: Has forty frames of him brooding and one of him laughing; the one is the good one.
- bex>sammy +2 ab Tag 12 „friends“: A nickname that stuck and a boy who blushes on camera. She is gentler with him than with most.
- sammy>tobias +1 ab Tag 1 „roommates“: Bungalow 6. Tobias terrifies him and has twice quietly dealt with people who laughed at the coat.
- sammy>dmitri +1 ab Tag 1 „roommates“: Bungalow 6. Dmitri is awake all night, which means the porch light is on, which Sammy has never thanked him for.
- sammy>fiona +2 ab Tag 5 „admirer“: He admires her as the real thing he is imitating and has asked her to teach him. Over the first weeks it becomes a friendship.
- sammy>ashton +2 ab Tag 9 „protégé“: Takes instruction from him in how to enter a room. Ashton is the first popular person who has ever bothered.
- sammy>marit +2 ab Tag 10 „friends“: She cast him as the villain in her revue on sight. It is the first thing he has ever been picked for.
- sammy>bex +2 ab Tag 12 „friends“: She called him 'Count Sammy' on air and he has not decided whether it is the best or worst thing that has happened to him.
- sammy>nathan -2 ab Tag 2 „distrusts“: On the first day Nathan asked him, at full volume, why he was dressed like a wet umbrella.
- sammy>pippa +2 ab Tag 15 „friends“: She has a photograph of the stare slipping and has promised never to show it.
- sammy>baylee +2 ab Tag 6 „friends“: The giant next door mended the hem of the coat without being asked and never mentioned it.
- sammy>pilar +1 ab Tag 8 „colleagues“: She put him on her crew list in week one and forgot he was there by the second shift. He has decided to find this restful.
- sammy>gani +2 ab Tag 12 „protégé“: The stage manager lets him sit in the lighting box during rehearsals and bring the lights down once a night. It is the best part of his wee…
- fiona>sammy +2 ab Tag 5 „friends“: The boy in the coat is sweet under the act. She wishes he would drop it and say good morning.
- tobias>sammy +1 ab Tag 1 „roommates“: The kid with the stare is harmless and trying too hard. Nobody touches him while Tobias is about.
- dmitri>sammy +1 ab Tag 1 „roommates“: Sammy sleeps with his phone lit. Dmitri has started numbering his own remarks back at him, kindly.

Änderungen in Szenen:
- Haltung sammy→nathan -1 (Called his coat a wet umbrella) — `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy › wenn follow_nathan]
- Haltung sammy→baylee +1 (Said it was a good coat) — `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy › wenn follow_baylee]
- Haltung sammy→tobias +1 (Looked at the coat and didn't laugh) — `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy…]
- Haltung dmitri→sammy +1 (Kept checking he was breathing) — `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy…]
- Haltung tobias→sammy +1 (Spent all he had on turning up as somebody) — `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tob…]
- Haltung tobias→sammy +1 (Offered him a mint) — `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn chat_sammy_ferry_3]
- Haltung sammy→tobias +1 (Put out a jug of water for him) — `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [über chat_row_b6 › wenn !(chat_sammy_done && chat_tobias_do…]
- Haltung sammy→freya +1 (Kissed his forehead like a blessing) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung sammy→tobias +1 (Caught him when he tripped) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung fiona→sammy +1 (Asked her the right question) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Sammy's had his hand up all night. Let him ask."“]
- Haltung sammy→fiona +1 (Heard her secret and liked her the more for it) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung fiona→sammy +1 (Stayed behind to help with the candles) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung fiona→sammy +1 (Said he admires her, kindly meant) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dare…]
- Haltung fiona→sammy +1 (Spoke to the circle in his own voice) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dare…]
- Haltung sammy→tobias +1 (Stood up for him about the coat) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dare…]
- Haltung ashton→sammy +1 (Took his cartoons seriously enough to disagree) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_da…]
- Haltung sammy→inya +1 (Let him have the only win he'll ever get off her) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Inya.“ › wenn !tod_asked_inya && !tod_dared_…]
- Haltung sammy→rowan +1 (Asked him how to brood) — `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“) [Option „"Sammy. How do I brood?"“]
- Haltung sammy→marit -1 (Narrated his shadowing to the whole Quad) — `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“)
- Haltung fiona→sammy +1 (Wants to learn her manner, not have her drop it) — `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Stay here. I'll have a word with her."“]
- Haltung sammy→fiona +1 (Called his pause creditable) — `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Stay here. I'll have a word with her."“]
- Haltung fiona→sammy +1 (Prefers her own voice to the card) — `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- Haltung sammy→fiona +1 (Called him Sammy for the first time) — `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- Haltung sammy→gideon -2 (Mocked Fiona as the cove witch) — `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“)
- Haltung sammy→fiona +1 (Defended his coat before the whole Quad) — `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“)
- Haltung sammy→marit +1 (Wanted him as her Dark Stranger) — `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [wenn sf_sammy_spoke]
- Haltung fiona→sammy +2 (Defended her to Gideon in his own voice) — `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [wenn nicht sf_defend_hushed]
- Haltung fiona→sammy +1 (Stood beside her when Gideon started) — `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [wenn sf_defend_hushed]
- Haltung sammy→dmitri +1 (Noticed Dmitri keeps the porch light on all night) — `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“) [Option „"Count Dmitri as well. He's awake for every one of …]
- Haltung sammy→ashton +1 (Argued with me as if I counted) — `as_season` (Tag 9–14, „Ashton und Sammy über die zweite Staffel“)
- … +11

### Flags rund um Sammy Counts (gesetzt → gelesen)

- `chal_sammy_no` ← `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) → nirgends gelesen
- `ff_sammy_coached` ← `ff_talks` (Tag 12, „Gespräche an der Cove“) → `ff_talks` (Tag 12, „Gespräche an der Cove“)
- `ff_t_sammy` ← `ff_talks` (Tag 12, „Gespräche an der Cove“) → `ff_talks` (Tag 12, „Gespräche an der Cove“), Logik in 55-first-friday.js
- `fw_sammy_cup` ← Freetime sammy → Logik in 93-talk-g2.js
- `fw_sammy_cupwon` ← Freetime sammy → Logik in 93-talk-g2.js
- `fw_sammy_dinner` ← Freetime sammy → Logik in 93-talk-g2.js
- `rel_ashton_sammy` ← `as_season` (Tag 9–14, „Ashton und Sammy über die zweite Staffel“) → nirgends gelesen
- `rel_sammy_dmitri` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `rel_sammy_fiona` ← `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“), +1 → nirgends gelesen
- `rel_sammy_tobias` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `sammy_dinner_promised` ← Freetime tobias → Logik in 93-talk-g2.js
- `sammy_ferry_cleat` ← `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) → nirgends gelesen
- `sammy_ferry_line` ← `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) → nirgends gelesen
- `sammy_ferry_met` ← `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)
- `sammy_ferry_umbrella` ← `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) → nirgends gelesen
- `sammy_said_six` ← `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) → nirgends gelesen
- `sf_sammy_spoke` ← `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) → `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“), `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- `tod_asked_sammy` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime sammy
- `tod_dared_sammy` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime sammy
- `tod_pried_sammy` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime sammy
- `tod_sammy_asked_fiona` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), Freetime sammy

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
