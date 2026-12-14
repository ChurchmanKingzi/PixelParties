---
id: dmitri
kind: profile
---

# Dmitri Volkov — Profil

> Grundlage: Bibel `cast.CAST.dmitri` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Dmitri ist der Junge unter der gestreiften Decke, der tagsüber nur halb anwesend ist und nachts als Einziger auf der Commons-Reihe wirklich wach. Er hat die Nacht zu seinem Land gemacht („This is my country“, Night Market) und ist dort ihr zuverlässigster Bürger. Er sieht, wer wann heimkommt, und erzählt fast nichts davon weiter. Er bringt Leute nach Hause, schenkt Tee aus, entwirft um drei Uhr morgens Karten und hält Wache. Den Grund dafür kennt auf der Insel niemand. Antrieb: dass bis zum Morgen alle drin sind. Dass jemand auch einmal für ihn wach bleibt, hat er sich noch nicht zu wünschen erlaubt.

## Stimme
- **Tagsüber: Sätze wie bezahlte Wörter.** Ein bis vier Wörter, dann Pause („Morning.“ He says it like the name of an illness. „Go away. Come back after dark.“; „Nine. They do it on purpose.“). Höchstens eine trockene Pointe je Box.
- **Nachts: dieselbe Trockenheit, aber warm und länger.** Ganze, sorgfältig gebaute Sätze in einer Zweitsprache, ohne Kurzformen („I do not sell“, „I have not forgotten the tea“, „Lazy people sleep at night. That is very lazy.“). Kein „gonna“, kein Slang, keine Ausrufezeichen.
- **Er erklärt Dinge über Zeiten, nicht über Namen** („A name is gossip. A time is a fact.“, `umb_dmitri`). Leute auf der Reihe sind für ihn Bungalownummern („five“, „seven“).
- **Tic (Bibel: höchstens einmal je Szene, die meisten ohne):** die Nachtuhrzeit auf die Minute. Er ist **stark verbraucht**: Fähre (6:19), `placement_r3`, `talk_dmitri_tod` („eight minutes to ten … nineteen minutes to one“), `talk_dmitri_bonfire`, `bf_dance` („Three minutes forty“), `bf_embers`, `umb_dmitri`, `umb_stargazing`, Prototypen „three-twelve / three-forty“. In neuen Szenen nur, wenn die Uhrzeit selbst die Pointe ist oder etwas verrät. Sonst ohne Uhrzeit.
- **Erzählstimme um ihn:** „A pause.“, „Every word paid for.“, „A sip of tea.“, „The slow smile.“ sind schon dutzendfach verwendet. Für neue Szenen andere Gesten nehmen: Daumen am Thermosdeckel, die Kartenstapel-Gummibänder, das eine offene Auge, die Decke, die er jemandem über die Knie legt.
- **Anrede für Rowan:** beim ersten Mal „Rowan Vance“, danach „Rowan“, und auch das selten. Meist gar keine Anrede. Im Nachtlog ist Rowan „seven“; das darf er Rowan gegenüber als Zärtlichkeit benutzen, ab Friend.
- **Er sagt NIE:** wer mit wem heimkam (ein Name von ihm ist eine Ausnahme mit Gewicht); „I'm tired“ oder eine Klage über die Schlaflosigkeit; „good morning“ ohne Ironie; ein Wort über seinen Vater vor Trusted; etwas Abfälliges über Betrunkene. Er droht nicht und hebt nie die Stimme.
- **Akt 1 hell halten:** Seine Wachsamkeit ist in Akt 1 Gewohnheit und Freundlichkeit, keine Vorahnung. Kein „something is wrong on the row“, keine Andeutung von Besuchern.

## Dialogproben
- Begrüßung Stranger (Tag): One eye opens, then decides against the other. "Rowan. It is daylight. I am here only in outline."
- Begrüßung Stranger (Nacht): "Sit, if you like. The step is cold. The tea is not."
- Begrüßung Friendly: "You again. Good. The row is quieter with two people awake on it. It sounds wrong, but it is true."
- Begrüßung Friend: "I poured the second cup before I saw you on the path." He hands it over. "I have stopped asking myself why."
- Begrüßung Trusted (nur Akt 2+ erreichbar): "Take the blanket. All of it. Tonight you watch the row, and I close my eyes. Twenty minutes. Wake me if anything comes in."
- Ärger (jemand spottet über Freya): "She found her door. That is the whole story. If somebody wants a longer one, let him write it himself, in daylight, and sign it."
- Verlegenheit (jemand dankt ihm fürs Heimbringen): "I was on the path anyway. The path goes past her bungalow. It is a very convenient path."
- Freude (ein Prototyp funktioniert): "It does the thing." He turns the card over, as if the back might have changed too. "Last night it did nothing. Tonight it does the thing."
- Über sein Deck: "Four turns of nothing. People get bored, and bored people make mistakes. I do not get bored. That is the whole plan."
- Über den Tag: "I attended the lecture. Some of me. The part that was there took notes. I have not been able to read them."
- Wenn Rowan vom Funkgerät weiß (`dmitri_secret`, Trusted): "So now you know why I keep watch. You may laugh a little. The boat has been in for four years. It is only me who has not."
- Wenn Rowan Nachtwache für ihn hielt (neu, `dmitri_x_slept_while_watched`): "Three hours and ten minutes. I counted when I woke up. It is the longest since I was sixteen. Do not tell anyone; they will want to try it too."

## Geheimnisse
- **Vater, Boot, Funkgerät (tief, `dmitri_secret`):** Er stammt aus einer Hafenstadt im hohen Norden. Die Mutter war nachts Disponentin beim Rettungsdienst, der Vater Trawlerfischer. Mit sechzehn saß er drei Nächte am Funkgerät, weil das Boot im Januarsturm überfällig war. Das Boot kam heim, sein Schlaf nicht. Auf der Insel weiß es **niemand**; Freya fragt nie, Fiona strickt und schweigt. Darf erst bei **Trusted** heraus, nachts, und erst nachdem Rowan eine ganze Nacht mit ihm wach geblieben ist (Bibel `dmitri_e4`). In Akt 1 ist Trusted im Code nicht erreichbar (höchstens 62 bis Tag 26), also gehört es nach Akt 1.
- **Vorstufen:** `dmitri_7` (Hafenstadt, Polarnacht) darf ab **Friendly** beiläufig fallen. `dmitri_8` (nie mehr als drei Stunden Schlaf am Stück seit sechzehn) ab **Friend**, ohne Grund dazu: „Since I was sixteen. That is a different story, and it is long, and it ends well.“
- **„The Long Night“ (`dmitri_12`):** ein Set über eine Hafenstadt in den dunklen Monaten, seit vier Jahren allein gebaut, nie gezeigt. Ab **Friend** sieht Rowan einzelne Karten, ohne dass das Wort „Set“ fällt. Das Set als Ganzes erst bei **Trusted**. Die eine Karte, um die das Set gebaut ist (Bibel: das Boot, das heimkommt), bleibt Akt 2+ vorbehalten.
- **Das Labor nach Mitternacht (`dmitri_11`):** Wren schließt ihm das Design Lab auf. Sie arbeiten an entgegengesetzten Enden und reden nicht. Das ist kein Skandal, aber er erzählt es nicht, weil es ihres ist. Ab **Friend**, wenn Rowan nachts dorthin mitkommt.
- **Das Nachtlog (`dmitri_9`, `dmitri_x_log_five`):** nur Uhrzeiten, keine Namen. Was „five“ bedeutet, sagt er nicht und deutet es auch nicht. In Akt 1 bleibt das Log eine Gewohnheit. Alles, was Bibel und Akt 2 über Bungalow 7 und den Besucher sagen, ist für Akt 1 **tabu**.
- **Freya:** dass er sie heimbringt, wissen einige (`tod_night`, `bf_embers`). Was er dabei sieht, sagt er niemandem, auch Rowan nicht.

## Wünsche und Ängste
- **Will (Akt 1, konkret):** jemanden, der um drei Uhr gegen seine Prototypen spielt und die Wahrheit sagt (`dmitri_like_4`); die Teeschuld von der Fähre einlösen; einen Klub mit „civilized hours“ (Astronomie); dass alle auf der Reihe drin sind, bevor er die Augen zumacht. Tiefer: eine ganze Nacht Schlaf (`dmitri_want`), und dass ausnahmsweise jemand für **ihn** wach bleibt (`dmitri_like_7`). Das sagt er nie selbst.
- **Fürchtet:** auf Wache einzuschlafen und dann ist das Boot nicht da (`dmitri_fear`). Im Alltag von Akt 1 heißt das, kleiner: dass jemandem auf der Reihe etwas passiert, während er schläft. Am Tag als faul gelten (`dmitri_dislike_2`). Dass aus dem, was er gesehen hat, Klatsch wird (`dmitri_dislike_3`).
- **Neu (Vorschlag) `dmitri_x_one_card`:** Eine Karte im Set funktioniert seit Jahren nicht. Er baut sie jede Woche neu und wirft sie weg. Er nennt sie nur „the last one“. Erst ab Friend, ohne Inhalt.

## Stärken und Schwächen
- **Stärken:** sieht viel und verschweigt das Meiste (`dmitri_3`); nachts verlässlich, trocken, komisch, warm; geduldig wie sein Deck (`dmitri_4`); diskret bei Betrunkenen und Verletzlichen (`dmitri_dislike_5`); macht Karten mit der Hand und misst sie an der Uhr (`dmitri_10`); spielt nach Dunkelheit zwei Punkte besser.
- **Schwächen:** tagsüber fast nutzlos: verpasst Trigger, vergisst, wer am Zug ist, fällt durch die Anwesenheitskontrolle (`dmitri_2`, Bibel `tilt`). Er lässt sich nicht helfen und macht aus Fürsorge eine Pflicht, die nur er erfüllen darf. „I saw nothing“ ist bei ihm Grundsatz und kann zur Ausrede werden, wenn etwas gesagt werden müsste. Ehrgeiz hat er keinen, deshalb unterschätzen ihn alle, er selbst eingeschlossen.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** höflich, abwesend, bei Tag kaum ansprechbar. Nachts bietet er Tee und den Stufenplatz an, mehr nicht. Themen: Uhrzeiten, Wetter, „come back after dark“. Optionen: sich setzen, ohne unterhalten werden zu wollen (Bibel `dmitri_e1`); den Tee annehmen.
- **Friendly (26–50):** hält einen zweiten Becher bereit (neu `dmitri_x_second_cup`). Spielt nachts gegen Rowan und erzählt von seinen Prototypen. Den Norden erwähnt er beiläufig (`dmitri_7`). Neue Optionen: um drei Uhr testen (`talk_dmitri_playtest`); Astronomie (`talk_dmitri_astronomy`); ihn bei der Morgen-Anwesenheit decken (Bibel `dmitri_e2`, neues Flag `dmitri_covered_roll`); fragen, was er gesehen hat, und es behalten (`dmitri_like_5`).
- **Friend (51–75):** nennt Rowan im Log „seven“ und sagt es ihm. Zeigt einzelne Karten aus „The Long Night“ und nimmt ihn mit ins nächtliche Labor (`dmitri_11`). Erwähnt, dass er seit sechzehn nicht richtig schläft (`dmitri_8`). Neue Optionen: für ihn eine Stunde wach bleiben, damit er schläft (Vorstufe von `dmitri_e3`/`e4`); ihm die Decke zurückgeben, wenn er friert; Freya gemeinsam heimbringen.
- **Trusted (76–100, praktisch erst nach Akt 1):** Vater und Funkgerät; das ganze Set; die eine Karte ohne Wirkung. Er bittet um etwas: eine Nacht Wache. Optionen: die ganze Nacht wach bleiben (`dmitri_e4`); die Karte „the boat that comes in“ mit ihm zu Ende bauen.

## Wissenstore
- `dmitri_x_plays_after_midnight` bzw. Flag `chal_dmitri_no` → **weiß es:** Rowan kann nachts ein Duell anbieten, Dmitri sagt ohne Zögern ja („It is after midnight. I am worth beating now.“). **Weiß es nicht:** Tagsüber weicht er jeder Herausforderung mit „Later“ aus und erklärt nicht, wie spät.
- `dmitri_6` (bringt Leute heim) → **weiß es:** Rowan darf es ansprechen; Dmitri lenkt ab („convenient path“) und nimmt Hilfe beim Tragen an. **Weiß es nicht:** Es kommt nie von ihm, auch nicht als Andeutung.
- `dmitri_10` / `dmitri_like_4` / Flag `talk_dmitri_playtest` → **weiß es:** Prototypen mit Uhrzeiten in der Ecke, Rowan spielt um drei gegen sie. Ehrliche Kritik ist ein Geschenk, Lob ohne Grund kommt nicht an. **Weiß es nicht:** Die Karten liegen um seinen Stuhl, er sagt nur „homework“.
- `dmitri_9` (Nachtlog) bzw. Flag `umb_star_eye_dmitri` → **weiß es:** Er zeigt Seiten, Rowan bleibt „seven“, Namen nie. **Weiß es nicht:** „I count.“ Mehr sagt er nicht.
- `dmitri_8` / `dmitri_secret` → **weiß es:** kein Mitleid, keine Wiederholung. Kleine Verweise („the radio hour“, der Januar). **Weiß es nicht:** Die Schlaflosigkeit bleibt ein Witz („Morning is a rumor“). Er deutet nichts an.

## Kontinuität
- **Fähre (`meet_dmitri`: `ferry_dmitri`, `chat_dmitri_ferry`, `chal_dmitri`):**
  - vorderste Bank, gestreifte Decke, Augen offen. Er kam mit dem Nachtzug und saß bis zur Abfahrt auf einem Poller am Kai (`dmitri_x_quay_all_night`).
  - Beobachtungen am Kai: 6:19, der Fuchs um vier. Nicht wiederholen.
  - Hafenmauer-Tee: Flag `dmitri_ferry_tea` heißt, Rowan hat getrunken, und frischer Tee ist geschuldet. Eingelöst in `row_b6` („I pay my debts at midnight“) und in der Freetime („a very loyal thermos“).
  - „One can like people from a bollard. It is the safest distance for it.“ Die Zeile ist verbraucht.
  - „Ask me after midnight“ (`chal_dmitri_no`).
- **Reihe (`row_b6`):** Bungalow 6 neben Rowans 7, mit Sammy (Spiegel unter schwarzem Tuch) und Tobias. Hängematte hinter der Reihe, elf bis drei.
- **Placements:** verlor R1 gegen Leona, schlug R2 Tomi („yawned on lethal“). R3 gegen Rowan möglich („The moon was not up“, „Twenty minutes on the clock, and I waited nineteen“).
- **Truth or Dare (`tod_night`):** holt Freya, „Bungalow two … I have checked“. Freya nennt ihn „my lighthouse“. Am Tag danach: „I saw nothing“ (`talk_dmitri_tod`).
- **Bonfire (`bf_dance`, `bf_embers`):** Tanzlänge auf die Sekunde; Feuer aus um 22:14; Spectral-Leute zu dritt heim.
- **Beach Day:** verschlafen im tiefsten Schatten, „the best Beach Day of my life“, Krabbe seit halb drei.
- **Town:** Night Market „This is my country“; die Wahrsagerin („which day“ – „She charged me again“).
- **Woche 2:** Prototypen mit Minuten in der Ecke; „I could be awake at three“ → `talk_dmitri_playtest`; „Then I will put out a second cup.“ (das Licht brennt ohnehin jede Nacht, die zweite Tasse ist die Geste)
- **`umb_dmitri` (Tag 6–26, 22:30):** Nachtlog, „Only the times. No names“, „five“ = Bungalow 5, „seven“ = Rowan („a very boring seven“). **`umb_star_tip` / `umb_stargazing` (Tag 24):** „I joined the club for the hours“, Beobachtungslog „Everybody writes the time. Nobody writes their name“, 22:40 Fenster am Nordgrat.
- **Eigene Quest „The Card at Three O'Clock“ (`71-q-dmitri.js`, ab Tag 39):** „The last one“, die Karte mit 3:00 in der Ecke (`dmitri_x_one_card`; nachts in Woche 2 ab Friendly schon erwähnbar). Drei Nächte um drei auf seiner Veranda: ohne Mond (Fassung 1 „DEFEAT ONE THING THAT IS TIRED. NO ANSWER.“, Rowan hält gegen zwei Actions je Runde), halber Mond (Rowan spielt sie selbst, Ziel zwölf Züge; danach die Einsicht „AT THREE O'CLOCK THE WATCHER SLEEPS.“, `dmitri_x_watcher_sleeps`), Vollmond (er schläft mitten im Satz ein). Er klopft nicht („A man who is asleep has earned it“), erst beim zweiten Versuch einmal. Die letzte Zeile „WHEN IT WAKES, DRAW A CARD.“ (`dmitri_x_last_line`). Hat Rowan Wache gehalten: drei Stunden zehn, der längste Schlaf seit er sechzehn war (`dmitri_x_slept_while_watched`); Rowan schrieb nur Uhrzeiten in sein Log. **Nach `Q.done("dmitri")` hat Rowan seine Thermoskanne** (`dmitri_x_gave_thermos`, Gegenstand „Dmitri's Thermos“); Er sagte, er behelfe sich mit dem Lounge-Kessel („a bad character“), trägt aber bald eine neue, absichtlich verbeulte vom Nachtmarkt (Option „How's the last one?“). Nicht wiederholen: „Morning … So it is not a rumor“ am Wachmorgen, „Names are for things that might be forgotten.“, „I do not get tired. I get later.“, „It looked like a stranger.“ Verfallen: `q_dmitri_lapsed` („The moon does not wait“).
- **Feste Details:**
  - Thermos aus Stahl, verbeult; der Deckel ist zugleich der Becher. Nach seiner Quest gehört sie Rowan (siehe oben); Dmitri trägt danach eine neue vom Nachtmarkt, die er absichtlich gleich verbeult hat („It looked like a stranger.“), darum bleiben alle Thermoskannen-Zeilen gültig.
  - Decke cremefarben mit violetten Streifen, graue Mütze, goldene GD-Jacke darunter.
  - Ein Ziegel handgeschnittener Karteikarten mit Gummiband steckt in der Deckenfalte.
  - Abends sitzt er in der Lounge im guten Sessel („the good chair“), später auf der Veranda; mittags in der Hängematte.
  - Tee „strong enough to stand a spoon in“; diese Formel ist schon mehrfach benutzt.
- **Flags, auf die künftiger Text reagieren MUSS:** `dmitri_ferry_tea` (Teeschuld eingelöst: nicht wieder anbieten, als erledigt behandeln); `talk_dmitri_playtest` (Rowan hat zugesagt, um drei zu testen: ab Woche 2 mindestens eine Nachtszene oder Vorratszeile, die das einlöst); `talk_dmitri_astronomy` (Rowan steht auf der Klubliste: `umb_star_tip` sollte das kennen); `chal_dmitri_no`.
- **Ungelesene Flags als Anknüpfung:** `chal_dmitri_no` (Nachtduell nachholen), `dmitri_ferry_saw` (Rowan hat bemerkt, dass er drei Freundlichkeiten ausgesucht hat: späterer Rückverweis „You were the one who noticed“), `umb_star_eye_dmitri` (Log geteilt: Woche-4-Zeile), `talk_dmitri_playtest`, `talk_dmitri_astronomy`, `rel_*_dmitri`.
- **Widersprüche, nicht weiterführen:** Verandalicht (evening1 „Please don't“ gegen `dmitri_x_porch_light`; das frühere „I will leave the porch light on“ aus Woche 2 ist jetzt „I will put out a second cup“). Lesart für neuen Text: Die kleine Lampe über **seiner** Stufe brennt ab Mitternacht, und er schaltet sie selbst ein; was er nicht mag, ist helles Deckenlicht (`dmitri_dislike_4`) und dass andere es für ihn anknipsen. Astronomie: „observatory padlocked … roof of the lab“ (Woche 1) gegen „opens the observatory at ten“ (Tag 24). Lesart: Ab Woche 3 hat der Klub den Schlüssel zur Kuppel (siehe freetime).

## Beziehungen
- **Sammy:** Er tut so, als schliefe er, wenn Sammy hinter dem Tuch Gesichter übt. Sammy hat das Verandalicht bemerkt (`sf_friends`) und nichts gesagt. Dmitri rechnet ihm das hoch an.
- **Tobias:** Drei Jungen, die Abstand halten. Dmitri hält am wenigsten Abstand, weil er nie im Zimmer ist.
- **Freya:** „Lighthouse“. Er bringt sie heim, stellt Wasser auf die Stufe und hat sie nie angefasst. Gespräche über sie beendet er sofort.
- **Fiona:** strickt um eins auf ihrer Veranda zwei Türen weiter. Sie reden über Wolle und Wetter, und das reicht beiden.
- **Wren:** das Labor nach Mitternacht, entgegengesetzte Enden, kein Wort. Gegenseitiger Respekt ohne Gespräch.
- **Nathan:** Banknachbar in Card Design, die Krabbe. Nathan ist der Einzige, dem Dmitri tagsüber zuhört.
- **Leona / Tomi:** Leona schlug ihn bei Tag; er findet das fair. Tomi schlug er gähnend, Tomi hat es ihm nicht verziehen. Dmitri findet das komisch.
- **Noor, Georgie, Pippa (Astronomie):** Noor korrigiert seinen Saturn, Pippa belichtet, er führt das Log. Der einzige Klub, in dem er pünktlich ist.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 20 J. · **männlich (he/him)** · GD · commons B6 · Deck „Sleepless (Lunatic: moon phases)“ · nicht romanceable

### Auftritte in erzählten Szenen (23)

- Tag 1 08:00 · `meet_dmitri` (character/optional, 50 Zeilen) — Auf der vordersten Bank liegt ein langer Junge unter einer gestreiften Decke, die Augen offen, und rührt sich nicht. Rowan grüßt, fragt, ob alles in Ordnung is…
- Tag 1 11:20 · `row_b6` (character/optional, 25 Zeilen) — Auf der Veranda von Bungalow 6, gleich neben Rowans eigenem, halten drei Jungen sorgfältig Abstand voneinander: Sammy brütet im schwarzen Mantel am Rand des Sc…
- Tag 1 13:56 · `pl_r1_watch` (spine/optional, 4 Zeilen) — Während Rowan wartet, spielen an den anderen neunzehn Tischen noch alle Paarungen der Runde 1. Er kann jedem Tisch zusehen (plw1) und, sobald ein Spiel vorbei …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 3 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 15:13 · `placement_r3` (spine/mandatory, 3 Zeilen) — Die letzte Runde: elf Schritte von der Tür zum Stuhl. Rowans Gegnerin oder Gegner kommt aus der Commons-Reihe oder deren Umfeld (Nathan, Baylee, Leona, Dmitri,…
- Tag 2 07:00 · `day2_morning` (spine/mandatory, 3 Zeilen) — Rowan wacht im Bungalow neben Nathan und Baylee auf; Nathan bittet ihn, auf der Ladder-Tafel nach seiner Zeile zu sehen, weil er es selbst nicht kann. Mamas Gl…
- Tag 2 11:00 · `or_tour_stations` (spine/mandatory, 3 Zeilen) — Am Brunnen teilen sich die drei Häuser auf; die Commons bekommen Tavita Leota, der jeden Namen aufruft („Seventeen of eighteen“, Hale fehlt). Die Quad-Runde en…
- Tag 6–26 22:30 · `umb_dmitri` (main/optional, 4 Zeilen) — Nachts ist auf der Reihe nur die Veranda von Bungalow 6 hell: Dmitri sitzt unter einer Decke mit Thermoskanne und Notizbuch und hebt eine zweite Tasse ein Stüc…
- Tag 24 22:00 · `umb_star_fig` (main/optional, 3 Zeilen) — Mittwochnacht öffnet der Astronomieklub die Kuppel. Pippa belichtet eine Platte vierzig Minuten über dem Nordkamm, Georgie zählt Sterne, Noor korrigiert, Dmitr…
- Tag 39–78 19:00 · `q_dmitri_start` (side/skippable, 16 Zeilen) — Abends im guten Sessel der Student Lounge legt Dmitri seinen Karteikartenstapel aus wie eine Patience. Jede Karte hat eine Minute in der Ecke, nur eine hat 3:0…
- Tag 49–88 02:45 · `q_dmitri_dark` (side/skippable, 18 Zeilen) — Um Viertel vor drei geht nebenan eine kleine Lampe an. Rowan geht hinüber auf die Veranda von 6, wo die zweite Tasse schon eingeschenkt ist (der Deckel der The…
- Tag 56–100 02:45 · `q_dmitri_half` (side/skippable, 15 Zeilen) — Der halbe Mond ist nach Mitternacht hinter der Landzunge (Westen) untergegangen; Dmitri hat ihm nachgesehen. Fassung 2 („ONCE PER GAME, AT THREE O'CLOCK: DEFEA…
- Tag 63–105 02:45 · `q_dmitri_full` (side/skippable, 26 Zeilen) — Vollmond, jeder Bungalow wirft seinen Schatten, eine weiße Straße übers Meer. Rowans eigenes Deck gegen Fassung 3 (Refreshing Night als Stellvertreter: heilen,…
- Kurzauftritte (1–2 Zeilen): `meet_sammy`, `ferry_arrival`, `pl_r2_watch`, `pl_r3_opponents`, `supper_call`, `or_tour_commons_talks`, `tod_night`, `bf_dance`, `bf_embers`, `umb_star_tip`

### Kennenlernen (`met_dmitri`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“). Ab dann stellt sich Dmitri Volkov **nie wieder vor**.
- Möglich auch in: `placement_r3` (Tag 1, „Placement Runde 3“), `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“), `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), Freetime dmitri

### Was Rowan über Dmitri Volkov erfahren kann (52 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `dmitri_habit` [habit] giving the time of night at which something happened, to the minute — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn !f(s)]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „Move the crab…]; +1
- `dmitri_x_anime` [hobby] He watches anime at three in the morning with subtitles in a third language, and prefers anything slow and nocturnal. — **offen**
- `dmitri_x_clubs` [hobby] He joined the astronomy club, which meets on clear Wednesday nights: 'finally, a club with civilized hours'. — *möglich*: Freetime dmitri [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn !f(s)]
- `dmitri_x_dorm` [history] He lives in Bungalow 6 in the Commons, with Sammy and Tobias. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn !s.flags["met_" + id]]; Freetime sammy [wenn nicht !!s.flags[k]]; Freetime tobias [wenn nicht !!s.flags[k]]
- `dmitri_x_night_person` [habit] He only comes alive after dark. — *möglich*: `umb_star_tip` (Tag 24, „Dmitris Tipp: klare Nacht“); Freetime dmitri [wenn nicht !s.flags["met_" + id] › wenn at(id, s) === k]; Freetime dmitri [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn at(id, s) …]; Freetime dmitri [wenn nicht !!s.flags[k]]
- `dmitri_x_one_card` [habit] One card in his brick has never worked. He makes it again every week and throws it away; he calls it only 'the last one', and its corner says 3:00 instead of a minute. — *möglich*: `q_dmitri_start` (Tag 39–78, „The Card at Three O'Clock I – Die letzte Karte“); Freetime dmitri [wenn nicht !!s.flags[k] › Option „"Why the times in the corner?"“ › Option „"An…]
- `dmitri_x_plays_after_midnight` [habit] He will not play cards by day; he says he is only worth beating after midnight. — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht !!s.flags[P + "_done"]]
- `dmitri_x_porch_light` [habit] He leaves bungalow six's porch light on all night. — *möglich*: `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“) [Option „"Count Dmitri as well. He's awake for every one of them."“ › wenn met_d…]
- `dmitri_x_quay_all_night` [history] He came on the night train and sat on a bollard on the quay all night, watching, until the ferry left. — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri › Option „"You were watching the quay at six in the morni…]; `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]
- `dmitri_1` [trait] He sits on his bungalow porch every night with a blanket and a thermos, and seems never to go to bed. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `row_boardwalk` (Tag 1, „Spaziergang über die Bungalow-Reihe“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „At the quiet end.“]; `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]; +1
- `dmitri_2` [trait] He sleeps through most morning lectures with his eyes open. — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri › Option „"Are you all right?"“]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]; `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn s.vars.or_seat === k]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn s.minutes >= 600…]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn s.minutes >= 120…]; +1
- `dmitri_3` [trait] He knows who came home when, with whom, and in what state, and repeats almost none of it. — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"What do you do out here …]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"What's the r…]; Freetime dmitri [wenn nicht !!s.flags[k] › Option „"Who walked whom home?"“ › wenn !f(s)]; +1
- `dmitri_4` [trait] His deck does nothing until its moon is full, and then does everything. — *möglich*: `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime dmitri [wenn nicht !!s.flags[k] › Option „"Will you be looking for anything in particul…]
- `dmitri_5` [trait] He makes tea in a steel thermos strong enough to stand a spoon in, and shares it with anyone awake. — **sicher**: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“); *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]; Freetime dmitri [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn at(id, s) …]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn !!s.flags[k]]
- `dmitri_6` [trait] He walks certain people home when they need it and has never mentioned it afterwards. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: Freetime dmitri [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]
- `dmitri_7` [trait] He is from a port city far in the north, where in summer the sun does not set and in winter does not rise. — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]; Freetime dmitri [wenn nicht !!s.flags[k] › Option „"Where are you from?"“ › wenn !f(s)]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"You sleep wi…]
- `dmitri_8` [trait] He has not slept more than three hours together since he was sixteen. — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri › Option „"You were on the quay at six. Don't you sleep?"“]; `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“); Freetime dmitri [wenn nicht !!s.flags[k] › Option „"Do you ever sleep?"“]
- `dmitri_9` [trait] He keeps a small notebook of what happens on the row after midnight — only times, no names. — *möglich*: `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})[k] …]; `umb_dmitri` (Tag 6–26, „Dmitris Nachtlog“)
- `dmitri_10` [trait] He designs at night: the porch boards round his chair are littered with hand-cut prototypes, each numbered with the minute it was finished. — *möglich*: Freetime dmitri [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn at(id, s) …]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn !!s.flags[k]]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn s.minutes >= 1200 || s.minutes < 330]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn !f(s)]; Freetime dmitri [wenn nicht !!s.flags[k] › Option „"Why the times in the corner?"“]
- `dmitri_11` [trait] Wren Ishikawa leaves the design lab unlocked for him after midnight; they work at opposite ends of it and do not talk. — **offen**
- `dmitri_12` [trait] He has been building one set alone for four years — 'The Long Night', a harbor town in the dark months — and has never shown it to anyone. — **offen**
- `dmitri_x_insomnia` [trait] He has insomnia, and says waiting is the only thing it teaches. — *möglich*: `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn Y3(s) === "dmitri"]
- `dmitri_x_no_mornings` [trait] He claims never to have seen a morning: "Morning is a rumor." — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `day2_morning` (Tag 2, „Aufwachen und Pflichtfrühstück bei Mama“)
- `dmitri_x_gave_thermos` [event] He gave you his dented steel thermos, so that the next time somebody falls asleep on a porch, somebody else has the tea. He said he would make do with the lounge kettle and a bad character. — *möglich*: `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“) [wenn !!(s.flags || {})[k]]; `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“)
- `dmitri_x_last_line` [event] The last line of his three o'clock card: WHEN IT WAKES, DRAW A CARD. 'Somebody who wakes up should bring something back with them.' — *möglich*: `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“) [wenn !!(s.flags || {})[k]]; `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“)
- `dmitri_x_log_five` [event] His night log shows bungalow five going out with rope and coming back near dawn, more than once; only times, no names. — *möglich*: `umb_dmitri` (Tag 6–26, „Dmitris Nachtlog“) [wenn nicht DM_DUE(s).length === 0]
- `dmitri_x_placement` [event] In the placements he lost to Leona and beat Tomi; his last game decided between 1–2 and 2–1. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn Y3(s) === "dmitri"]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn !f(s)]
- `dmitri_x_placement_r1` [event] He lost to Leona in his first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `dmitri_x_placement_r2` [event] He beat Tomi in his second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „"Standings?"“]
- `dmitri_x_slept_beach_day` [event] He slept through Beach Day in the deepest shade under his blanket, and calls it the best Beach Day of his life. — *möglich*: Freetime dmitri [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s…]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn !f(s)]
- `dmitri_x_slept_while_watched` [event] On the full-moon night he fell asleep on his porch while you kept watch: three hours and ten minutes, the longest since he was sixteen. 'Do not tell anyone; they will want to try it too.' — *möglich*: `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“)
- `dmitri_x_star_log` [event] On the stargazing night he wrote down 22:40 for a window lit on the north ridge, and 23:20 for when it went out. — *möglich*: `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) [über umb_star_fig › wenn nicht !!(s.flags || {})[k]]
- `dmitri_x_three_oclock_card` [event] He tested 'the last one' with you at three in the morning on his porch: first as a card that defeats whatever is tired, played with Midnight Assault as a stand-in. — *möglich*: `q_dmitri_dark` (Tag 49–88, „The Card at Three O'Clock II – Kein Mond“) [über q_dmitri_night › wenn GO(s) && V(s, "q_dmitri_tonight") === 1]
- `dmitri_x_watcher_sleeps` [event] After the half-moon night he turned his three o'clock card round: 'At three o'clock the watcher sleeps.' Nobody hits anybody at three, he says; at three you are the only one awake, waiting. — *möglich*: `q_dmitri_half` (Tag 56–100, „The Card at Three O'Clock III – Halber Mond“)
- `dmitri_want` [want, tief] One whole night's sleep, and somebody awake to talk to until then — and, though he has not said so, to finish the one card his set was built around. — **offen**
- `dmitri_fear` [fear, tief] Falling asleep on watch and waking to find the boat did not come in. — **offen**
- `dmitri_like_1` [like] Company after midnight — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › Option „"Why are you in the hammock, Dmitri, and not in a b…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [über chat_row_b6 › wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_do…]
- `dmitri_like_2` [like] Strong tea, shared — *möglich*: Freetime dmitri [wenn nicht !!s.flags[k] › Option „"What would you buy, if you came?"“ › wenn f.…]
- `dmitri_like_3` [like] People who do not ask him to be lively before noon — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri › Option „"Sit up and look for yourself."“]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_dmitri]
- `dmitri_like_4` [like] Someone playtesting his cards at three in the morning and telling him the truth — *möglich*: Freetime dmitri [wenn nicht !!s.flags[k] › wenn s.minutes >= 1200 || s.minutes < 330]
- `dmitri_like_5` [like] Being asked what he saw — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri › Option „"You were watching the quay at six in the morni…]
- `dmitri_like_6` [like] Quiet, the sea at night, the moon — *möglich*: `q_dmitri_start` (Tag 39–78, „The Card at Three O'Clock I – Die letzte Karte“)
- `dmitri_like_7` [like] Someone sitting up with HIM for once — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]
- `dmitri_like_8` [like] Dry jokes, returned — *möglich*: Freetime dmitri [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „Take the tea.“ › Option „…]
- `dmitri_dislike_1` [dislike] Morning roll call — *möglich*: Freetime dmitri [wenn nicht !!s.flags[k] › Option „"Did you want to come?"“ › Option „"Come alon…]
- `dmitri_dislike_2` [dislike] Being called lazy — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri › Option „"Large enough. There's a volcano on it."“]; Freetime dmitri [wenn nicht !!s.flags[k] › Option „"Lazy afternoon, then?"“]
- `dmitri_dislike_3` [dislike] Gossip made of what he has seen — *möglich*: Freetime dmitri [wenn nicht !!s.flags[k] › Option „"Come on. You saw who walked Freya home."“ › …]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"You missed t…]
- `dmitri_dislike_4` [dislike] Bright overhead lights — *möglich*: Freetime dmitri [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Can we put the porch lig…]; Freetime dmitri [wenn nicht !!s.flags[k] › Option „"Why the times in the corner?"“ › Option „"Yo…]
- `dmitri_dislike_5` [dislike] Anyone taking advantage of a drunk — **offen**
- `dmitri_dislike_6` [dislike] Being told to 'just try going to bed earlier' — *möglich*: `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"You sleep wi…]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn nicht f.some(g => g(s)) › Option „"Maybe try goi…]
- `dmitri_secret` [secret, tief] Dmitri Volkov grew up in a port city in the far north, above the line where the winter sun never rises, the son of a night-shift ambulance dispatcher and a trawlerman. When he was sixteen his father's boat was three days overdue in a January storm; Dmitri sat up by the radio for all three nights. The boat came in. His sleep never did. Doctors call it a delayed sleep phase with anxiety; he calls it keeping watch. He is not morbid about it: he has made the night his own country, and he is its only reliable citizen. By day he is a gray, slow, half-present figure who fails attendance; from about ten at night he is dry, kind, funny and misses nothing. He plays Lunatic — a deck that waits through its phases — because waiting is the one thing he is expert in. Contradiction: the least ambitious, least visible student on the row is the one everybody ends up confiding in at three in the morning; he is the Commons' night nurse, and nobody has thought to ask who looks after him. He walks Freya Nordlicht home when she cannot find her door, puts a glass of water on the step, and has never touched her; he regards it as one more thing to sit up with. Fiona Blackwood, two doors down, keeps him company on her porch at one in the morning with her knitting.
He is the row's witness (the places file marks him so). He saw Nathan come out of bungalow 7 around half past two on the night of the bang with a torch in his teeth, and called 'take water'; Nathan said 'aliens have water, probably'. {H=nathan?Nobody has spoken to the real Nathan since.|{H?He saw {H} go as well, and wrote down the minute.|}} From Day 27 Dmitri's notebook records what {H=@near?stands below|leaves} bungalow 7 after midnight: the door opening without a sound at ten past two; bare footprints going down to the waterline and standing there; none coming back. And he has company now. The thing that does not sleep has found the one human who does not either, and some nights it comes and sits on the other end of the porch. They talk. It asks excellent questions. He pours it tea, which it holds and does not drink. He knows perfectly well that it is not {H} — he knew by the second night, from the breathing — and he has told no one, partly because nobody asks the boy who sleeps through class, and partly because it is, in its way, good company, and that frightens him more than anything. It regards him as 'the other one who listens'. That makes him the best-informed person on the island about what it thinks, and puts him in a peculiar danger: a friendship it might one day try to make binding.
Why the makers' major. Since the three nights by the radio he has been designing a set: 'The Long Night', a hundred and twenty cards cut from index stock by lamplight on whatever porch he has, about a harbor town in the dark months — night dispatchers, a lighthouse keeper, a nurse on the late ward, a trawler three days overdue, and a radio that is the only card in the set that cannot be destroyed. Every card in it waits; nothing in it may be played before its turn has come, which is why he loves Lunatic above every other archetype. It is the most finished thing he has ever made and he has shown it to nobody, because the one card the set was built around — the boat that comes in — he has never been able to cost. He chose Game Design because it is small, intense and sleepless, and nobody in it takes attendance at two in the morning: Wren Ishikawa leaves the design lab unlocked for him and they work at opposite ends in silence; at four he leaves her a cup of tea. By day he is a poor student who sleeps through Balance & Cost Curves with his eyes open; at night he does Dr. Blum's problem sets in twenty minutes. Chuck reads every final submission. Dmitri's worry is not that the Founder will dislike the set but that he will ask what happened to the boat. After Day 27 a new card appears in the stack, uncosted: a figure at the other end of a porch, holding a cup it does not drink from. He has not decided whether it belongs in the set. — **offen**
- `dmitri_deck` [deck] Plays Sleepless (Lunatic: moon phases). — *möglich*: `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]

### Was Dmitri Volkov über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan Vance. Seven. I'm — happy to be here."“]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn row_b6_names]
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]
- `rowan_deck` Plays Gather That Storm!. — `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan. I fold sheets. Aunt Dee's laundromat."“]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `sammy_x_dorm` He lives in Bungalow 6 in the Commons, with Tobias and Dmitri. — `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 &…]
- `sammy_x_watched_dmitri` On the ferry he kept checking, from a polite distance, that the boy asleep under the blanket (Dmitri) was sti… — `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 &…]
- `rowan_x_paused_gangway` On the morning of the ferry he stopped at the foot of the gangway, as if the boat might still say no. — `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri]
- `sammy_x_practiced_walk` He practiced his walk on the quay three times before he let anybody see it. — `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_…]
- `tobias_2` He is unfailingly decent to anyone poor, small or picked on, and has never taken so much as a sleeve from the… — `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_…]
- `leona_like_4` Knowing how a building or an office works — `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_…]
- `leona_x_unnoticed` People overlook her and forget she is in the room, so they talk and act in front of her; she says it is her f… — `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_…]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_door` After Freya's First Friday he let a very drunk Freya pull him to her door, past her own rule; Hedda and her t… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 7 && s.minut…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime dmitri [wenn nicht !!s.flags[k]]
- `rowan_x_astronomy_club` He signed up for the astronomy club (clear Wednesday nights). — Freetime dmitri [wenn nicht !!s.flags[k] › Option „"Put my name down too."“ › wenn !s.…]
- `rowan_x_at_truth_or_dare` He was at Fiona's Truth or Dare by the fire at the east end of the cove. — Freetime dmitri [wenn nicht !!s.flags[k]]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("dmitri", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (64):
  - +1 `placement_r3` (Tag 1, „Placement Runde 3“) „A proper game“ [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]
  - +1 `placement_r3` (Tag 1, „Placement Runde 3“) „A proper game“ [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]
  - +1 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Checked on him“ [wenn nicht met_dmitri › Option „"Are you all right?"“]
  - +2 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Walked softly“ [wenn nicht met_dmitri › Option „Step round him quietly.“]
  - +1 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Asked what he saw“ [wenn nicht met_dmitri › Option „"You were watching the quay at six in the morni…]
  - +2 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Answered honestly“ [wenn nicht met_dmitri › Option „"I thought it might. Say no."“]
  - +1 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Didn't call him lazy“ [wenn nicht met_dmitri › Option „"You were on the quay at six. Don't you sleep?"“]
  - +2 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Looked for him“ [wenn nicht met_dmitri › Option „"Large enough. There's a volcano on it."“]
  - +1 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Described it anyway“ [wenn nicht met_dmitri › Option „"Sit up and look for yourself."“]
  - +2 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Drank the tea“ [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]
  - +1 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Asked about the tea“ [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]
  - +2 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Saw the lonely part“ [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]
  - -1 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Told me to go to bed earlier“ [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]
  - +2 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Understood at once“ [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]
  - +2 `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) „Caught him being kind“ [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]
  - +3 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Curious“ [wenn !row_b6_seen › Option „"Why are you in the hammock, Dmitri, and not in a b…]
  - +2 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Asked about his nights“ [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]
  - +3 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Asked about the tea“ [über chat_row_b6 › wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_do…]
  - +1 `bf_embers` (Tag 5, „Glut“) „Sat with me at the embers“ [Option „Sit with the boy under the blanket and watch the last of it.“]
  - +1 `umb_dmitri` (Tag 6–26, „Dmitris Nachtlog“) „Took the second cup“ [wenn s.vars.umb_dmitri_n <= 3]
  - +1 `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) „Sat with him over the log“ [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})[k] …]
  - +1 `q_dmitri_start` (Tag 39–78, „The Card at Three O'Clock I – Die letzte Karte“) „Said yes to three o'clock“ [Option „"Count me in."“]
  - +1 `q_dmitri_start` (Tag 39–78, „The Card at Three O'Clock I – Die letzte Karte“) „Promised to be awake at three“ [Option „"I'll be awake."“]
  - +1 `q_dmitri_dark` (Tag 49–88, „The Card at Three O'Clock II – Kein Mond“) „Defended the card“ [über q_dmitri_night › wenn GO(s) && V(s, "q_dmitri_tonight") === 1 › wenn r.ind…]
  - +2 `q_dmitri_dark` (Tag 49–88, „The Card at Three O'Clock II – Kein Mond“) „Came out at three“ [über q_dmitri_night › wenn GO(s) && V(s, "q_dmitri_tonight") === 1]
  - +1 `q_dmitri_half` (Tag 56–100, „The Card at Three O'Clock III – Halber Mond“) „Said to write the real three o'clock“ [Option „"So make it about that."“]
  - +2 `q_dmitri_half` (Tag 56–100, „The Card at Three O'Clock III – Halber Mond“) „Came out at three again“
  - +3 `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“) „Woke me after twenty minutes“ [wenn !!(s.flags || {})[k]]
  - +4 `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“) „Kept watch while I slept“
  - +2 `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“) „Put the blanket over me“
  - +1 Freetime dmitri „Remembered the tea“ [wenn nicht !!s.flags[k] › Option „"Thanks for the tea on the boat."“ › wenn !!s…]
  - -1 Freetime dmitri „Called me lazy“ [wenn nicht !!s.flags[k] › Option „"Lazy afternoon, then?"“]
  - +2 Freetime dmitri „Shared the tea“ [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „Take the tea.“]
  - +1 Freetime dmitri „Returned the joke“ [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „Take the tea.“ › Option „…]
  - +1 Freetime dmitri „Asked about the nights“ [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"What do you do out here …]
  - -1 Freetime dmitri „Wanted the light on“ [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Can we put the porch lig…]
  - -1 Freetime dmitri „Told me to go to bed earlier“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"You sleep wi…]
  - +1 Freetime dmitri „Asked about the nights“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"What's the r…]
  - +1 Freetime dmitri „Planned to come by“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"See you toni…]
  - -1 Freetime dmitri „Tried to wake me up with coffee“ [wenn nicht !!s.flags[k] › Option „Fetch him a coffee from the counter to help h…]
  - +1 Freetime dmitri „Sat quietly with me“ [wenn nicht !!s.flags[k] › Option „Sit quietly beside him until it's time to go.“]
  - -1 Freetime dmitri „Took my blanket“ [wenn nicht !!s.flags[k] › Option „Lift the blanket off him. He'll cook under th…]
  - +1 Freetime dmitri „Sat in the shade with me“ [wenn nicht !!s.flags[k] › Option „Sit down beside him in the shade.“]
  - +1 Freetime dmitri „Rocked the hammock“ [wenn nicht !!s.flags[k] › Option „Give the hammock a gentle push and let it swi…]
  - -1 Freetime dmitri „Tried to get me out of the hammock“ [wenn nicht !!s.flags[k] › Option „"Up you get. Nobody naps through their first …]
  - +1 Freetime dmitri „Offered to guard my chair“ [wenn nicht !!s.flags[k] › Option „"I'll guard it for you tomorrow, if anybody t…]
  - -1 Freetime dmitri „Hurried my evening“ [wenn nicht !!s.flags[k] › Option „"There are boosters in the vending machine. O…]
  - +1 Freetime dmitri „Sat up and counted with me“ [wenn nicht !!s.flags[k] › Option „Sit down on the step and count with him.“]
  - -1 Freetime dmitri „Offered to put the lamp on“ [wenn nicht !!s.flags[k] › Option „"Want me to put the porch lamp on? You're sit…]
  - +2 Freetime dmitri „Offered to cover for me“ [wenn nicht !!s.flags[k] › wenn nicht f.some(g => g(s)) › Option „"I'll nudge yo…]
  - -1 Freetime dmitri „Told me to go to bed earlier“ [wenn nicht !!s.flags[k] › wenn nicht f.some(g => g(s)) › Option „"Maybe try goi…]
  - +1 Freetime dmitri „Joined the astronomy club“ [wenn nicht !!s.flags[k] › Option „"Put my name down too."“ › wenn !s.flags[k]]
  - +1 Freetime dmitri „Sat with me“ [wenn nicht !!s.flags[k] › Option „Sit beside him a while.“ › wenn f.every(g => …]
  - +1 Freetime dmitri „Didn't push“ [wenn nicht !!s.flags[k] › Option „"Who walked whom home?"“ › wenn !f(s)]
  - -1 Freetime dmitri „Pushed me for gossip“ [wenn nicht !!s.flags[k] › Option „"Come on. You saw who walked Freya home."“ › …]
  - +1 Freetime dmitri „Walked the market with me“ [wenn nicht !!s.flags[k] › Option „"Walk round with me?"“ › wenn f.every(g => g(…]
  - +1 Freetime dmitri „Moved the crab“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „Move the crab…]
  - -1 Freetime dmitri „Woke me in daylight“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „Shake him awa…]
  - -1 Freetime dmitri „Wanted me to gossip“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"You missed t…]
  - +2 Freetime dmitri „Offered to playtest at night“ [wenn nicht !!s.flags[k] › Option „"I could be awake at three."“ › wenn f.every(…]
  - -1 Freetime dmitri „Wanted me to design in the morning“ [wenn nicht !!s.flags[k] › Option „"Why the times in the corner?"“ › Option „"Yo…]
  - +1 Freetime dmitri „Thanked me for keeping quiet“ [wenn nicht !!s.flags[k] › Option „"Thank you."“]
  - -1 Freetime dmitri „Said I had nothing to do all night“ [wenn nicht !!s.flags[k] › Option „"Thank you."“ › Option „"Must be nice, sittin…]
  - -1 Freetime dmitri „Wanted a roll call“ [wenn nicht !!s.flags[k] › Option „"Did you want to come?"“ › Option „"Come alon…]

### Grundhaltungen (Wissenskatalog `relBase`)

- nathan>dmitri +2 ab Tag 2 „friends“: The blanket guy never sleeps. Nathan figures that's a superpower and has told him so.
- rana>dmitri +2 ab Tag 8 „friends“: The one person awake when she is. He does not ask about last year.
- kenji>dmitri +2 ab Tag 15 „friends“: Someone else who is up. He watches a set without talking, which is the ideal audience.
- camille>dmitri +2 ab Tag 30 „friends“: He arrives when the ward is quietest and asks nothing. She sits down for him. She does not sit down for anyone.
- odalys>dmitri +2 ab Tag 3 „friends“: That one is awake when the rest are asleep and asleep when they are fed. She feeds him at midnight.
- selene>dmitri +2 ab Tag 20 „friends“: He keeps her hours. They play on the bathhouse step when the students have gone, and neither hurries.
- sammy>dmitri +1 ab Tag 1 „roommates“: Bungalow 6. Dmitri is awake all night, which means the porch light is on, which Sammy has never thanked him for.
- fiona>dmitri +2 ab Tag 9 „friends“: Truly nocturnal, truly hollow-eyed, and not trying. She takes her knitting to the porch at one in the morning to keep him company.
- freya>dmitri +2 ab Tag 5 „friends“: The one on the porch who always knows which bungalow is hers. She trusts him completely and has never asked why he bothers.
- tobias>dmitri +1 ab Tag 1 „roommates“: Bungalow 6. The one roommate who sees what time he comes in and through which window, and has never said a word.
- dmitri>sammy +1 ab Tag 1 „roommates“: Sammy sleeps with his phone lit. Dmitri has started numbering his own remarks back at him, kindly.
- dmitri>tobias +1 ab Tag 1 „roommates“: Tobias keeps odd hours too, and nothing on the row has ever gone missing. Dmitri notes the times only.
- dmitri>fiona +2 ab Tag 9 „friends“: The girl from bungalow 4 knits in the dark and talks about funerals like recipes. Good company. He has not noticed anything else.
- dmitri>freya +2 ab Tag 5 „friends“: He sees her at three in the morning, after the party, and walks her to her door.
- dmitri>rana +2 ab Tag 8 „friends“: She tutors at the kitchen table until one; he brings the thermos. Neither has ever mentioned it by day.
- dmitri>camille +2 ab Tag 30 „friends“: The ward light is on all night, and so is he. He takes her tea at three.
- dmitri>nathan +2 ab Tag 2 „friends“: Nathan from next door talks even in his sleep; you can hear it from the porch. Dmitri called 'take water' after him on the night of the ban…
- dmitri>selene +2 ab Tag 20 „friends“: They play the same moons. She always knows what the real one is doing, which he considers cheating.
- dmitri>kenji +2 ab Tag 15 „friends“: The dome's lights are on at two because of him. Dmitri is the only spectator.
- dmitri>odalys +2 ab Tag 3 „friends“: Mama leaves a covered plate for him at night, since he misses every breakfast.
- dmitri>tavita +2 ab Tag 20 „friends“: The big proctor passes at eleven and at two, takes the tea, and never asks why Dmitri is up. Once the curfew comes they are, in effect, the…
- dmitri>wren +2 ab Tag 10 „friends“: After midnight the design lab is theirs: she leaves it unlocked for him, they work at opposite ends without talking, and at four he leaves …
- tavita>dmitri +2 ab Tag 20 „friends“: The boy in the blanket is awake on the Row all night and sees more than any patrol. Tavita stops for tea and compares notes.
- baraka>dmitri +2 ab Tag 10 „friends“: Awake at three, like the infirmary. They play cards at the desk without talking.

Änderungen in Szenen:
- Haltung dmitri→sammy +1 (Kept checking he was breathing) — `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy…]
- Haltung dmitri→nathan -1 (Shouted at him while he lay resting) — `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri › wenn follow_nathan]
- Haltung dmitri→baylee +1 (Hushed the noise for him) — `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri › wenn follow_baylee]
- Haltung dmitri→tobias +1 (Carried an old woman's bag and wanted no coin) — `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmi…]
- Haltung sammy→dmitri +1 (Noticed Dmitri keeps the porch light on all night) — `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“) [Option „"Count Dmitri as well. He's awake for every one of …]

### Flags rund um Dmitri Volkov (gesetzt → gelesen)

- `chal_dmitri_no` ← `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) → nirgends gelesen
- `dmitri_ferry_met` ← `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)
- `dmitri_ferry_saw` ← `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) → nirgends gelesen
- `dmitri_ferry_tea` ← `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) → `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“), `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), Freetime dmitri
- `q_dmitri_blanket` ← `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“) → nirgends gelesen
- `q_dmitri_noon` ← `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“) → Logik in 71-q-dmitri.js
- `q_dmitri_tea` ← `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“) → `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“)
- `q_dmitri_told` ← `q_dmitri_start` (Tag 39–78, „The Card at Three O'Clock I – Die letzte Karte“) → Logik in 71-q-dmitri.js
- `q_dmitri_watched` ← `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“) → nirgends gelesen
- `q_dmitri_woke` ← `q_dmitri_full` (Tag 63–105, „The Card at Three O'Clock IV – Vollmond und Wache“) → Logik in 71-q-dmitri.js
- `rel_freya_dmitri` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_sammy_dmitri` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `rel_tobias_dmitri` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `umb_star_eye_dmitri` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
