---
id: mikoto
kind: profile
---

# Mikoto Yamaguchi — Profil

> Grundlage: Bibel `cast.CAST.mikoto` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Mikoto ist der dünne Junge mit der runden Brille, der sich bei einer Möwe entschuldigt, weil sie sein Brot gestohlen hat. Er führt Listen von allem, was schiefgehen kann, nach Wahrscheinlichkeit geordnet, und eine kleinere Liste mit netten Dingen. Er lacht, wenn er Angst hat, und das hat ihn bisher jede Freundschaft gekostet. Am Spieltisch lacht er nie: Dort kennt er alle Kanten. Seine Skelette stehen wieder auf, wenn sie fallen; nichts ist je richtig zu Ende, und das tröstet ihn. Antrieb: ein Tisch, an dem die Leute froh sind, dass er sich gesetzt hat. Seinen Zimmergenossen, den strengsten Jungen des Jahrgangs, hat er in zwei Tagen als ungefährlich erkannt.

## Stimme
- **Hoch, eilig, Sätze stolpern übereinander** und laufen in Sorge aus. Gedankenstriche und Neuanfänge („I'm not angry. I just — sorry.“). In neuen Texten höchstens ein Abbruch je Box, sonst wird er zur Karikatur.
- **„Sorry“ ist Satzzeichen, nicht Tic.** Er korrigiert sich ständig („Sorry. Magnus.“, „Sorry. Eberhart. That's a coin.“). Die Entwicklung: Ab Friend ersetzt er „sorry“ gelegentlich selbst durch „thank you“ und merkt es („I mean thank you, not sorry. I'm working on it.“, schon auf der Fähre angelegt).
- **Kichern als Regieanweisung:** „A giggle, then horror.“ Pro Szene höchstens einmal; nie in der Zeile, in der er etwas Wahres sagt.
- **Listen und Nummern:** „Number fourteen: 'gull'“, „a list of what could go wrong“, „the nice list“, „a page“. Neue Listen dürfen Nummern tragen, aber nur eine Liste je Szene.
- **Tic (Bibel: höchstens einmal je Szene, die meisten ohne):** ein Spitzname, auf der Stelle erfunden und nie wieder aufgegeben. Bisher: Row-Row (wenn `mikoto_rowrow`), Ebi, Mrs. Pemberton (die Möwe), Maggie (Magnus), Nate-kun (Bibel, Akt 2). Neue Spitznamen sparsam und immer mit dem Gefühl, dass sie ihm entwischen.
- **Anrede für Rowan:** „Row-Row“ nur mit `mikoto_rowrow`; mit `mikoto_no_nickname` / `mikoto_owed_nickname` „Rowan“, und er fragt höchstens einmal je Woche nach, ob er inzwischen darf. Nie „Vance“.
- **Er sagt NIE:** etwas Gemeines, auch nicht über Leute, die gemein zu ihm waren; „I'm fine“, wenn er es nicht ist (er sagt stattdessen eine Liste); den Grund für die Spitznamen vor Friend; etwas über die Großmutter vor Trusted. Er lügt nicht, er lässt höchstens weg („a truer one I'm not going to say“).
- **Ruhe am Tisch:** Im Duell ist er ein anderer Sprecher: kurz, genau, laut zählend („Bonegrinder on five. Every skeleton you kill is a card.“). Diesen Unterschied in jeder Duellszene sichtbar halten.

## Dialogproben
- Begrüßung Stranger: "Hi! Sorry. Hi. I wasn't following you. I was going the same way, and then you were in it."
- Begrüßung Friendly: "Row-Row! I've got news, but it's small. Do you want the small news or no news? No news is shorter."
- Begrüßung Friend: "There you are. I knew it was you from the stairs. You put your left foot down harder. Sorry. That's a weird thing to know."
- Begrüßung Trusted: "Sit here. I saved it. I didn't have to save it, nobody wanted it, but I saved it anyway, and that's the point."
- Ärger (jemand ist gemein zu Trixie): "That's not — you can't — she gave you her moth." A breath. No giggle. "Give it back properly, or I'll tell Ebi which person."
- Verlegenheit: "I called the Chancellor 'Sir Fountain' in my head and then it came out of my mouth. He said 'quite'. I'm moving to the sea."
- Freude: "Chuck used my name! For a card! Not *my* name. The name I gave it. It's on the board in chalk. Nobody's rubbed it off. I've checked twice."
- Über sein Deck: "They get up again. That's all they do. Somebody knocks them down, and they get up, and nobody says sorry. I'd like to learn that from them."
- Über Karten allgemein: "A card without a name is only half a card. You can feel it waiting. It's very rude to keep it waiting."
- Wenn Rowan von der Gesichtsblindheit weiß (`mikoto_x_faceblind`, neu, Friend): "So now you know why everyone's got a name. It's a peg. I hang your voice on it, and your walk, and the shoes. Row-Row is a very good peg. It's never fallen off."
- Wenn Rowan von der Großmutter weiß (`mikoto_secret`, Trusted): "Grandma rehearsed the roof falling in every morning before breakfast. She was very good at it. I'm trying to rehearse one nice thing instead. It's harder. There's less to go on."
- Nach einem Sieg (Friend): "I didn't laugh once. Not even at the end. I just said 'good game', like a person who wins things."

## Geheimnisse
- **Gesichtsblindheit (Bibel `mikoto_secret`, e2):** leicht ausgeprägt. Er erkennt Leute an Stimme, Gang und Schuhen; der Spitzname ist der Haken, an dem er alles aufhängt. **Niemand** weiß es, auch Trixie nicht (Vorschlag: Trixie ahnt es, fragt nicht). Rowan darf es ab **Friend** erfahren, wenn er ernsthaft nach dem Grund der Spitznamen fragt und es für sich behält. Schlüssel neu (Vorschlag) `mikoto_x_faceblind`. Vorher nur Indizien: Er grüßt die falsche Person in gleicher Jacke; erkennt Rowan an den Schritten („left foot“). Die Oberflächenantwort kennt Rowan womöglich schon von der Fähre (`mikoto_x_why_nicknames`: „a name he made himself is one he cannot get wrong“); die Gesichtsblindheit ist der Grund dahinter und darf diese Antwort nicht widerrufen, nur vertiefen.
- **Das Lachen ist Angst:** Das sagt er selbst schon auf der Fähre („I laugh when I'm frightened“). Kein Geheimnis, aber was es ihn gekostet hat (jede Freundschaft vorher) erst ab **Friendly**.
- **Großmutter Setsuko (tief, Trusted):** hat ihn nach der Scheidung der Eltern in einer kalten Stadt im Norden aufgezogen und jeden Morgen das Unglück geprobt (Gas, Dach, Ansteckung). Die Listen stammen von ihr. Die Mutter lebt, wählte aber die Akademie (elf Seiten Handbuch). Lesart für den Text: Die Mutter hat aus der Ferne entschieden, die Großmutter hat ihn großgezogen. Erst ab **Trusted**, und ohne Vorwurf gegen sie; er liebt sie.
- **Die wahrere Sache am Feuer (`talk_mikoto_bonfire`):** „a truer one I'm not going to say“. Der Code verrät sie über `mikoto_x_likes_it_here` (er mag es hier). Vorschlag für tiefer: dass er Angst hat, der Grund zu sein, warum Ebi umzieht (Bibel-Angst „being the reason someone leaves“). Ab **Friend**.
- **Akt 2 tabu:** dass er am Gang erkennt, wer „falsch geht“ (Bibel e3), darf in Akt 1 nicht vorbereitet werden. Das Ohr für Schritte ja (harmlos), Unbehagen nein.

## Wünsche und Ängste
- **Will (Akt 1):** einen echten Tisch mit Leuten (ganz oben auf seiner Liste); ein Mitbewohner, dem er nicht lästig ist; einen Kartennamen, den jemand benutzt (Bibel `mikoto_e4`, Design Lab); in der Ladder nicht verloren gehen. Tiefer: einmal das ganze Set benennen (`mikoto_want`).
- **Fürchtet:** alles, nach Wahrscheinlichkeit geordnet; vor allem, der Grund zu sein, dass jemand geht (`mikoto_fear`). Konkret: dass Eberhart um ein anderes Zimmer bittet; dass Trixie jemand Witzigeren findet; dass er lacht, wenn jemand weint.
- **Neu (Vorschlag) `mikoto_x_list_nice_long`:** Die Liste netter Dinge ist im Lauf des Akts länger geworden als die Unglücksliste. Er merkt es in Woche 4 und weiß nicht, ob er sich das erlauben darf.

## Stärken und Schwächen
- **Stärken:** geduldiger, unterschätzter Skelett-Spieler, besser als sein Rang (Bibel `duel`); prüft jeden Trigger laut; ohne Bosheit; merkt sich Stimmen und Schritte; benennt Karten treffsicher; treu (Ebi, Trixie, Rowan); tapfer auf seine Art: Er macht weiter, obwohl er Angst hat.
- **Schwächen:** lacht im falschen Moment; entschuldigt sich zu lange; plant das Unglück, bis es kommt; lässt sich von lauten oder ungeduldigen Gegnern aus dem Takt bringen (Bibel `tilt`); traut sich nicht, Ja zu sagen, wenn man ihn einlädt („I might. I won't. I might.“); verwechselt Gesichter.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** dankbar, nervös, entschuldigt sich viel, bietet Spitznamen und eine Partie an. Themen: die Liste, Mrs. Pemberton, Ebi, die Ladder. Optionen: bei ihm bleiben, während er lacht (Bibel `mikoto_e1`); den Spitznamen annehmen.
- **Friendly (26–50):** erkennt Rowan an den Schritten, trägt ihn in die nette Liste ein, zeigt Karten aus seinem Notizbuch. Erzählt, dass das Lachen ihn Freunde gekostet hat. Neue Optionen: ihm eine namenlose Karte zum Benennen geben (`mikoto_e4` vorbereiten); mit ihm in den Gartenklub gehen; ihn ernsthaft spielen und sagen, dass er gut ist (`mikoto_e2`, erster Teil).
- **Friend (51–75):** spricht ohne Gedankenstriche, wenn Rowan dabei ist. Gibt den Grund für die Spitznamen preis (Gesichtsblindheit), sagt die wahrere Sache vom Feuer. Bittet Rowan, ihm zu sagen, falls Ebi seinetwegen umziehen will. Neue Optionen: die Gesichtsblindheit für sich behalten; ihn zur Top-Deck-Runde begleiten und neben ihm sitzen; Trixie und ihn zusammen ans Feuer holen.
- **Trusted (76–100, ab Woche 2 möglich):** die Großmutter, die Morgenproben, warum er trotzdem hier ist. Er benennt etwas für Rowan (eine Karte, ein Deck). Bittet um etwas Kleines: „Tell Mikoto when the plan changes“ als Abmachung für immer. Optionen: einen Plan mit ihm machen, der nur aus netten Dingen besteht.

## Wissenstore
- `mikoto_rowrow` / `mikoto_no_nickname` / `mikoto_owed_nickname` → **Row-Row:** Er sagt es mit Stolz und überprüft morgens, „that it's still there“. **Nein/verschoben:** „Rowan“, eine Frage pro Woche, ob er inzwischen darf (post_placement-Option „Have you thought of a name for me yet?“ hängt daran). Nie heimlich einen Spitznamen benutzen.
- `mikoto_x_calm_at_table` → **weiß es:** Rowan darf ihn an den Tisch lotsen, wenn er kichert („Let's sit down.“), und es wirkt. **Nicht:** Rowan erlebt den Unterschied nur, ohne Erklärung.
- `eberhart_x_timetable_for_mikoto` / `eberhart_x_coins_back` → **weiß es:** Mikoto weiß nicht, dass Rowan davon weiß; er erzählt es trotzdem gern noch einmal anders. Rowan sollte die Münzen nie vor Ebi erwähnen. **Nicht:** Mikoto erzählt es von sich aus (Woche 2).
- `mikoto_x_faceblind` (neu, Friend) → **weiß es:** Rowan stellt sich mit einem Satz vor, wenn sie sich in Gruppen treffen („It's Rowan“), Mikoto ist dankbar und sagt es nicht. **Nicht:** Er verwechselt Leute und lacht darüber, bevor es jemand merkt.
- `mikoto_secret` (Großmutter, Trusted) → **weiß es:** keine Mitleidsszene; er erwähnt Briefe von ihr („Grandma says the roof is still up.“). **Nicht:** Nur „home“ und „it's cold there“.

## Kontinuität
- **Fähre (`meet_mikoto`: `ferry_mikoto`, `deck_mikoto`, `post_mikoto`, `chat_mikoto`, `isle_mikoto`, `chal_mikoto`):**
  - Möwe Mrs. Pemberton stiehlt sein Brot; Liste Nr. 14 „gull“; drei Dinge bis dahin passiert (Möwe, Kartenmann angelacht, Koffer).
  - Ebi trägt seinen Koffer die Gangway hinauf und stellt ihn mit dem Fuß gerade; neue Listenzeile, gleichzeitig abgehakt. Später „two ticks now“.
  - Käsebrötchen für drei Münzen (`mikoto_sandwich`); das Mittagessen auf der Insel war schlechter, „noted“.
  - „Row-Row?“ (`mikoto_rowrow`, `mikoto_asked_no`, `mikoto_no_nickname`, `mikoto_owed_nickname`).
  - Duell: Bonegrinder auf fünf; „Nothing's ever properly finished.“; Loyal Bone Dog als Geschenk (`mikoto_gave_dog`) oder abgelehnt (`mikoto_gift_refused`).
  - Liste nach Wahrscheinlichkeit: 1. echter Tisch, 2. Mitbewohner, 3. Lachen; „Volcano“ in Tinte. Die nette Liste: heißer Milchtee, „The trunk was straight“.
  - Mutter wählte die Akademie (elf Seiten Handbuch). „Tell Mikoto when the plan changes.“
- **Placements:** R1 Niederlage gegen Eloise (Uhrzeit auf die Hand gemalt), R2 Sieg gegen Marit („worthy foe“, „ALAS“), R3 Niederlage gegen Gideon Pryce („very polite“). Ruhig am Tisch.
- **Freetime Woche 1:**
  - Zimmer 101, die Seite, die er sich ausgedacht hat; Kreidelinie, von der Ebi „nichts weiß“; Münzen in Ebis Becher.
  - wartet bis halb zehn draußen, damit Ebi das Licht aus hat (`mikoto_x_waits_lights_out`).
  - Tafel: neun Minuten, um sich zu finden; Jun-hos Index nicht benutzt.
  - Klubs: sechs Listen, vier gestrichen; Design Guild und Gartenklub; Swim Squad „I might. I won't. I might.“
  - Feuer: Muschel, die Fährgeschichte; Nathans Ziegengeschichte, vierzig Minuten.
  - Town: Ärmelladen, Marits Deck-Lesung „tragically vague“; Teobalt schrieb ihm die letzte Abfahrt auf die Hand.
  - Beach: Sunnys Pfeife an den Knöcheln; Volleyball-Punkte zählen.
- **Woche 2:** Ladder „statistically a shrug“ (Maggie/Magnus); Ebis Stundenplan mit „Mikoto: seven“; Top Deck dienstags und freitags um sieben, sechs Antworten laut, Ebi sagt viermal „correct“ durch die Wand.
- **Feste Details:** Topfschnitt, runde Brille, Ärmel bis über die Knöchel, Bleistift an der Schnur, dickes kleines Notizbuch (die nette Liste von hinten), Deckbox mit beiden Händen gehalten. Zimmer R101.
- **Flags, auf die künftiger Text reagieren MUSS:** `mikoto_rowrow` / `mikoto_no_nickname` / `mikoto_owed_nickname` (Anrede), `mikoto_sandwich` (er schuldet Rowan etwas und vergisst es nicht: einlösen, z. B. Milchtee), `mikoto_gave_dog` (Rowan hat Loyal Bone Dog: Mikoto fragt, ob „he's been good“).
- **Ungelesene Flags als Anknüpfung:** `mikoto_gave_dog`, `mikoto_gift_refused`, `chal_mikoto_no`, `mikoto_said_ebi`, `deck_skipped_mikoto`, `rel_mikoto_eberhart`.
- **Hinweis Größe:** Mikoto nennt Eberhart „a very tall person“ / „The tall one“; die Bibel sagt „short and thickset“. Lesart: Mikoto ist sehr dünn und sieht nur Breite. In neuem Text Eberhart nicht mehr „tall“ nennen.
- **Quest „Name a Set“ (`71-q-mikoto.js`, Modul `71-q-mikoto-set.js`, Start Tag 8–70, Vortrag zehn Tage danach, spätestens Tag 79; Release Tag 85):**
  - Chuck lässt ihm über Wren ausrichten: das Community-Set benennen („Community Pack“ ist nur Arbeitstitel). Vierte Spalte im Notizbuch: Lieblingskarte und Namensvorschlag der Leute, höchstens zehn Einträge (`STORY.setname`).
  - Rowan fragt für ihn (13 Figuren), Mikoto erkennt: Fast alle spielen Karten aus dem Community-Set, ohne es zu wissen, auch sein Skeleton Necromancer (`mikoto_x_everyone_plays_it`).
  - `mikoto_x_faceblind` (Bibel `mikoto_e2`, nur in der Quest, `q_mikoto_why`): leicht gesichtsblind, Spitznamen sind der Haken für Stimme, Gang, Schuhe. Versprochen, nichts zu sagen → `q_mikoto_secret_kept`; nur dann das Stift-Signal (zweite Reihe, Stift klopfen, `q_mikoto_pen`).
  - Probe im Klassenzimmer: er lacht an drei Stellen; „Calm down“ ist falsch (`q_mikoto_said_calm`, dann `q_mikoto_calm_stayed`/`q_mikoto_calm_left`). Hilft: Ablauf (Noor oder Ms. Kirishima, `q_mikoto_rules`), Atmen vier–vier–vier (Camille, `q_mikoto_breath`).
  - Vortrag im Design Lab vor Chuck, Wren, Ms. Kirishima, nach Tag 61 Marrow (geht nach dem ersten Satz): Name **All on One Table** (`community_name`, Anzeige nur über `STORY.setname.label`). Er lacht nach dem ersten Satz und sagt den Rest trotzdem. Chuck: „I'll tell everyone I thought of it.“
  - Danach reißt er eine Seite aus der netten Hälfte: THINGS THAT WENT RIGHT TODAY (`mikoto_x_list_for_rowan`); Käsebrötchen eingelöst, nur mit `mikoto_sandwich` (`q_mikoto_roll_paid`); ohne `mikoto_rowrow` fragt er ein letztes Mal nach Row-Row (ja → `mikoto_rowrow`, „Just Rowan“ → `q_mikoto_just_rowan`). Skill „Rehearsed“.
  - Verpasst Rowan den Vortrag: `q_mikoto_missed` (−2, keine Liste), der Name kommt trotzdem. Release Tag 85 (in der Sleeve & Binder ab Tag 86, montags ist sie zu): „Set name: M. Yamaguchi“ klein unter dem Strichcode, ein Pack ungeöffnet auf dem Fensterbrett (`mikoto_x_set_back`). Isoldes (North Crown, Skelett-Spielerin, Besuch Tag 68–70) Postkarte „Acceptable.“ ab Tag 87 (`q_mikoto_postcard`).
  - **Danach MUSS Text** das Set „All on One Table“ nennen (nie „new cards“), ohne Quest „Community Pack“.

## Beziehungen
- **Eberhart (Ebi):** in zwei Tagen als ungefährlich erkannt. Mikoto überschreitet die Mitte des Zimmers vor sechs nie (Bibel-Bond). Er weiß nicht, dass Ebi die Münzen zurücklegt, und sammelt sie trotzdem weiter. Ab Tag 3 merkt er als Erster, dass Ebi wegen Hedda Njord stehen bleibt; er sagt es nur Rowan, flüsternd.
- **Trixie:** beste Freundin auf der Reihe (Bibel), die Einzige, die mit ihm lacht und Spitznamen zurückgibt. Im Code bisher kaum; eine gemeinsame Szene fehlt.
- **Marit:** „worthy foe“; sie leiht ihm Wörter („a tragedy in three acts“). Er bewundert ihre Lautstärke.
- **Magnus (Maggie):** Statistik-Trost; Mikoto korrigiert den Spitznamen jedes Mal und benutzt ihn trotzdem.
- **Jun-ho:** Index gegen Hinschauen; Mikoto mag ihn und hat leise Angst vor ihm.
- **Sunny:** pfeift ihn aus dem Wasser, lädt ihn mittwochs zum Schwimmen ein; er kommt nicht. Noch nicht.
- **Hedda:** teilt den Gartenklub mit ihm und Trixie. Er findet sie laut und mutig und hat Angst um Ebi.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 18 J. · **männlich (he/him)** · GD · rare R101 · Deck „Tiny Bone Friends (Skeletons: healers and mages)“ · nicht romanceable

### Auftritte in erzählten Szenen (20)

- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 7 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 13:56 · `pl_r1_watch` (spine/optional, 3 Zeilen) — Während Rowan wartet, spielen an den anderen neunzehn Tischen noch alle Paarungen der Runde 1. Er kann jedem Tisch zusehen (plw1) und, sobald ein Spiel vorbei …
- Tag 1 · `meet_mikoto` (character/optional, 141 Zeilen) — Auf dem Vordeck entschuldigt sich ein dünner Junge mit runder Brille bei einer Möwe, die sein Sandwich frisst: Mikoto Yamaguchi, der lacht, wenn er Angst hat, …
- Tag 3 11:15 · `lunch_3_tables` (frame/branch, 3 Zeilen) — Je nach Platz erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan und Baylee gibt es ein Gericht-Turnier und das Versprechen, alles vom Feuer zu erzählen. A…
- Tag 8–78 08:00 · `q_mikoto_asks` (side/optional, 23 Zeilen) — Solange Stufe 1 läuft, kann Rowan dreizehn Leute fragen, jeweils als Gesprächsoption bei der Figur („Two questions, for Mikoto“): welche Karte sie lieben und w…
- Tag 8–68 11:00 · `q_mikoto_start` (side/skippable, 13 Zeilen) — Werktags am späten Vormittag im Design Lab bringt Wren Mikoto einen Zettel von Chuck: „THE BOY WITH THE NAMES. TEN DAYS. DON'T MAKE IT SOUND LIKE A CEREAL.“ Mi…
- Tag 9–78 11:00 · `q_mikoto_column` (side/skippable, 23 Zeilen) — Mikoto vergleicht die Kartenspalte mit der vierten Spalte: Jede genannte Karte steckt im Set, niemand wusste es, und auch sein eigener Skeleton Necromancer ist…
- Tag 9–78 16:00 · `q_mikoto_rehearse` (side/optional, 13 Zeilen) — Im leeren Seminarraum 2B probt Mikoto drei Sätze und einen Namen, mit Rowan in der zweiten Reihe. Er lacht jedes Mal an einer anderen Stelle: im ersten Satz, a…
- Tag 18–79 10:30 · `q_mikoto_pitch` (side/skippable, 21 Zeilen) — Halb elf im Design Lab: Chuck im Blumenhemd, Wren, Ms. Kirishima, nach Tag 61 Lucian Marrow vom Board. Mikoto sagt den ersten Satz, lacht, es wird still; Marro…
- Tag 19 09:00 · `cup_r1` (main/optional, 3 Zeilen) — Einchecken bei Lucas und Anni am Richtertisch, Pilars Armbinden und Tomis Wettbuch (eine Wette, 5/10/20 SC; Georgie hat keine Linie). Dann Spielerbesprechung u…
- Tag 19 11:50 · `cup_r2` (main/optional, 3 Zeilen) — Runde 2 nach Bilanz. Gideon spielt Ed an Tisch eins herablassend weg; danach Baylees neun Wörter am Geländer, die Scouts oder Gideons Tisch. Mittagessen mit Ta…
- Tag 19 13:20 · `cup_r3` (main/optional, 3 Zeilen) — Rowans dritte Runde, dann die Szene des Tages an einem anderen Tisch: Rana, die das Jahr wiederholt, hat gegen Freya Matchball, und ihre Hände stocken. Ein Bli…
- Tag 19 14:10 · `cup_r4` (main/optional, 3 Zeilen) — Letzte Runde, die Bubble: Kann Rowan noch in die Top 8, ist das sein Spiel. Um drei liest Zeynep die Ergebnisse von unten nach oben vor; die Setzkarte.
- Tag 86–210 09:00 · `q_mikoto_release` (side/skippable, 6 Zeilen) — Am ersten Besuch in der Sleeve & Binder ab Tag 86 (das Set erscheint am Montag, Tag 85, aber der Laden ist montags zu; nur, wenn die Quest durch ist): Dex schr…
- Kurzauftritte (1–2 Zeilen): `pl_r2_watch`, `pl_r3_watch`, `or_tour_rare_tower_talks`, `w2_brant`, `mn_bex`, `mn_background`

### Kennenlernen (`met_mikoto`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_mikoto` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `mn_background` (Tag 11, „Jun-ho, Mikoto, Fiona und Sammy im Publikum“), `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“), `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“), `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“), `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“), Freetime mikoto

### Was Rowan über Mikoto Yamaguchi erfahren kann (60 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `mikoto_habit` [habit] a cutesy nickname for whoever he is talking to, coined on the spot and never abandoned — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › wenn ship_knows_wildcard]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › wenn !ship_knows_wildcard]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Join the crowd at th…]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `mikoto_x_anime` [hobby] He is a real anime fan, far too shy to say so; he giggles when a reference lands and then apologizes for knowing it. — *möglich*: `mn_bex` (Tag 11, „Neben Bex am Projektor“) [Option „Trade lines about the film, fast.“ › wenn !!s.vars && s.vars.bxr_who ==…]; Freetime bex [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn !!s.vars && s…]; Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]; Freetime bex [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn nicht s.day !…]
- `mikoto_x_apologizes` [habit] He apologizes constantly: to people, to a gull, to his own stomach. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- `mikoto_x_chalk_line` [habit] He drew a chalk line down the middle of Rare Hall 101; Eberhart steps over it with care and lets him think he has not noticed. — *möglich*: Freetime eberhart [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `mikoto_x_coin_cup` [habit] He puts a coin in Eberhart's cup every time he calls him 'Ebi'. — *möglich*: Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `mikoto_x_dorm` [history] He lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done]
- `mikoto_x_gull` [habit] A large gull follows him about; people call him 'the gull boy'. — *möglich*: Freetime mikoto [wenn !s.flags["met_" + id]]; Freetime mikoto [wenn nicht !s.flags["met_" + id] › wenn at(id, s) === k]
- `mikoto_x_gull_pemberton` [history] A gull took his sandwich on the ferry and has followed him ever since; he calls her Mrs. Pemberton. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime rafa [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `mikoto_x_list_for_rowan` [about_rowan] After the pitch he tore a page from the nice end of his notebook, which he never does, and gave it to Rowan: THINGS THAT WENT RIGHT TODAY. — *möglich*: `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“)
- `mikoto_x_mother_rules` [family] His mother chose the Academy for him, thinking a place with a lot of rules would suit him; the handbook was only eleven pages. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
- `mikoto_x_nice_list` [habit] He keeps a 'nice list' of things that went well, in ink. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done › Option „"He carried your trunk before you could a…]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [über isle_mikoto › wenn nicht isle_mikoto_done › wenn CHAL_PRE(s) && !!s.flags[…]; `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) [Option „Add a third nice thing.“]; `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) [Option „"Nineteen's wrong. Nineteen's the nice list."“]; +2
- `mikoto_x_private_line` [habit] He has decided there is a line down the middle of Rare Hall 101, for Eberhart's sake; Eberhart doesn't know about it. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `mikoto_x_waits_lights_out` [habit] He sits on the steps until half past ten, so that Eberhart, in bed at a quarter past ten, will not see him awake. — *möglich*: Freetime eberhart [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `mikoto_1` [trait] He gives everyone a cutesy nickname and cannot be talked out of any of them. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › wenn ship_knows_wildcard]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › wenn !ship_knows_wildcard]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `mikoto_2` [trait] He laughs when he is nervous, which is nearly always, and it is never at the right time. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done › wenn !met_mikoto]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Join the crowd at th…]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [über isle_mikoto › wenn nicht isle_mikoto_done › wenn CHAL_PRE(s) && !!s.flags[…]; Freetime mikoto [wenn !s.flags["met_" + id]]; +5
- `mikoto_3` [trait] He keeps lists of everything that might go wrong today, and ticks off the ones that did not. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done › wenn !met_mikoto]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Join the crowd at th…]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; +1
- `mikoto_4` [trait] A row of little painted skeleton figures stands along his windowsill, each with a name. — **offen**
- `mikoto_5` [trait] He has learned not to cross the middle of the room before six in the morning. — **offen**
- `mikoto_6` [trait] He recognizes people by their voices and the way they walk far better than by their faces. — **offen**
- `mikoto_7` [trait] He was brought up in a cold northern city by a grandmother who expected a disaster every day and was occasionally right. — **offen**
- `mikoto_8` [trait] He is cleverer at the game than anyone who has heard him giggle would guess. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [über isle_mikoto › wenn nicht isle_mikoto_done › wenn CHAL_PRE(s) && !!s.flags[…]
- `mikoto_9` [trait] He would like, very much, to be someone other people are not embarrassed to sit with. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
- `mikoto_10` [trait] He names cards the way he names people — on the spot, sweetly and somehow right; half the working titles on the first-year pinboards are his. — *möglich*: `q_mikoto_start` (Tag 8–68, „Name a Set I – Chucks Zettel“); Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `mikoto_11` [trait] His notebook on its pencil string has three columns: people, cards, and 'names nobody has used yet'. — *möglich*: `q_mikoto_start` (Tag 8–68, „Name a Set I – Chucks Zettel“)
- `mikoto_12` [trait] In Templating & Rules Text he is the one who asks 'but what if the judge is tired?', and Ms. Kirishima has started answering him first. — **offen**
- `mikoto_x_calm_at_table` [trait] He does not laugh while he plays: a card table is the one place where he knows where all the edges are. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [über ferry_mikoto › wenn met_mikoto › Option „"Sure, let's play. I'd like that.…]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `mikoto_x_everyone_plays_it` [event] From the answers Rowan brought him he worked out that nearly everyone already plays cards from the community set without knowing it; his own Skeleton Necromancer, which he has had since he was twelve, is in it too. — *möglich*: `q_mikoto_column` (Tag 9–78, „Name a Set III – Alle spielen sie schon“)
- `mikoto_x_names_the_set` [event] Chuck sent him a note through Wren: name the community set ('Community Pack' is only the working title) within ten days. He ruled a fourth column in his notebook for it: NAMES OTHER PEOPLE GAVE ME, ten lines, and Rowan asked people for him. — *möglich*: `q_mikoto_start` (Tag 8–68, „Name a Set I – Chucks Zettel“)
- `mikoto_x_pen_signal` [event] Rowan's signal for him in a full room: second row, tapping a pen. He doesn't have to find a face, only the sound. — *möglich*: `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) [Option „"Second row. I'll be the one tapping the pen."“ › wenn f.every(g => g(s…]
- `mikoto_x_placement` [event] He went 1–2 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime marit [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime eloise [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `mikoto_x_placement_r1` [event] He lost to Eloise in his first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `mikoto_x_placement_r2` [event] He beat Marit in his second placement game. — *möglich*: `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `mikoto_x_set_back` [event] On the back of every pack of the community set, under the bar code, very small: Set name: M. Yamaguchi. He keeps one pack shut on his windowsill with the skeletons. — *möglich*: `q_mikoto_release` (Tag 86–210, „Name a Set VI – Set name: M. Yamaguchi“)
- `mikoto_x_set_named` [event] He named the community set in the Design Lab, in front of Chuck: All on One Table. He laughed after the first sentence and said the rest anyway; Chuck said yes. — *möglich*: `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“)
- `mikoto_x_skeleton_sleeves` [event] He bought sleeves with skeletons on them in town and asked three times whether they were tournament-legal. — *möglich*: Freetime junho [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `mikoto_x_two_clubs` [event] He signed six sheets at the Club Fair and kept two: the Design Guild and, unexpectedly, the gardening club. — *möglich*: Freetime eberhart [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `mikoto_x_why_nicknames` [opinion] He gives nicknames because a name he made himself is one he cannot get wrong. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
- `mikoto_x_why_skeletons` [opinion] He plays skeletons because they are the only ones on the table who look after each other. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [Option „"Why skeletons? You don't seem the type."“]
- `mikoto_want` [want, tief] One table where people are glad he sat down — and, one day, to be the person who names a whole set. — **offen**
- `mikoto_x_likes_it_here` [want, tief] The true thing he did not say at the bonfire: he likes it here, which he has never been able to say about anywhere. — *möglich*: Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `mikoto_fear` [fear, tief] Everything, in order of likelihood; and above all being the reason someone leaves. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
- `mikoto_x_fears_real_table` [fear] Top of his list of what could go wrong: his first duel on a real table, with people round it. — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done]
- `mikoto_like_1` [like] Being told clearly what the rules of a situation are — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
- `mikoto_like_2` [like] Nicknames given back — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
- `mikoto_like_3` [like] Being handed a card that has no name yet — **offen**
- `mikoto_like_4` [like] People who keep sitting there after the laugh — **offen**
- `mikoto_like_5` [like] Patience while he checks — **offen**
- `mikoto_like_6` [like] Sweet things, hot milk tea — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]; Freetime mikoto [wenn nicht !!(s.flags || {})[k]]
- `mikoto_like_7` [like] Being asked to help with something he is good at — **offen**
- `mikoto_like_8` [like] Eberhart's unchanging timetable — *möglich*: Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `mikoto_x_bone_die` [like] He keeps a bone die in the corner of his pencil case; a skeleton deck, he says, deserves one. — **offen**
- `mikoto_dislike_1` [dislike] Being told to calm down — *möglich*: Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `mikoto_dislike_2` [dislike] Sudden shouting — *möglich*: Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `mikoto_dislike_3` [dislike] Being imitated — *möglich*: Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `mikoto_dislike_4` [dislike] Having his lists read out — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `mikoto_dislike_5` [dislike] Changes of plan without warning — *möglich*: `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]; Freetime mikoto [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]
- `mikoto_dislike_6` [dislike] Being left behind in a corridor — *möglich*: Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `mikoto_secret` [secret, tief] Mikoto was raised in a cold northern city by his grandmother Yamaguchi Setsuko after his parents' divorce: a loving woman convinced that the gas would leak, the roof would fall and the boy would catch something, who taught him to rehearse every possible calamity before breakfast. He arrived at school already braced, and other children did the rest. The laugh is not amusement; it is what his body does with fear, and it has cost him every friendship he nearly had. The nicknames have a reason he has never told anyone: he is mildly face-blind. He knows people by voice, by walk, by the sound of their shoes, and a silly name is the peg he hangs all that on. He is not stupid and not weak — a sharp, patient Skeleton player whose minions keep getting up, which is the only philosophy that has ever comforted him — and he is entirely without malice, which is why being disliked bewilders him afresh each time. Contradiction: the most frightened boy in the year shares a room with the most forbidding one and is not in the least afraid of him; he worked out in two days that 'Ebi' is safe, and trails him like a small boat behind a ship. His best friend on the row is Trixie Hollis, the one person who laughs WITH him and gives nicknames back.
The face-blindness makes him a witness. From Day 27 he says, in passing and to general irritation, {H=nathan?'Nate-kun walks wrong now. He used to stamp. Now every step is the same size.'|'{H} walks wrong now. Every step is the same size.'} He hears it before anyone sees it. After the first collapse his lists get very long and, for once, everyone else's are just as long; frightened people turn out to like having someone around who has always been frightened and gets up every morning anyway. He is at risk only by accident — he might laugh at the wrong moment in front of the wrong person — and the thing in question, puzzled, would ask him what was funny and accept 'nothing, I'm scared' as a complete answer.
Why the makers' major. He is not there for mechanics; he is there because the name is half the card. Nobody knows it better: he cannot hold a face, so he holds a name, and a player who cannot remember what a card is called cannot ask a judge about it, call for it across a table or love it. He names cards as he names people — on sight, sweetly, and right — and writes the small line of flavor under the rules text that makes a stranger smile ('They get up again. Nothing is ever properly finished.' is on three skeleton prototypes already). Within a fortnight half the working titles on the first-year pinboards are his, and the playtest table in the design lab is the first table of his life where people are glad when he sits down: they slide their nameless prototypes across to him. In Templating & Rules Text the worry turns out to be a talent: he imagines every way a sentence can go wrong, which is the whole job. He would like, one day, to be the person at Kaboom who names a set. He would not dare say so aloud. — **offen**
- `mikoto_x_faceblind` [secret, tief] He is mildly face-blind: he knows people by their voices, the way they walk and their shoes, and a nickname he made is the peg he hangs all of it on. He asked Rowan not to tell anyone, because people test it. — *möglich*: `q_mikoto_column` (Tag 9–78, „Name a Set III – Alle spielen sie schon“)
- `mikoto_deck` [deck] Plays Tiny Bone Friends (Skeletons: healers and mages). — *möglich*: `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]

### Was Mikoto Yamaguchi über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › wenn ship_knows_wildcard]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done › wenn !met_mikoto]
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“)
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `eberhart_5` He carries other people's heavy things without being asked and leaves before he can be thanked. — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto]
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 ||…]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 ||…]
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“)
- `rowan_deck` Plays Gather That Storm!. — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [über ferry_mikoto › wenn met_mikoto › Option „"Sure, let's play. I'd …]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; +1
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `marit_x_set_choir` Her favorite card is Harpyformer Choir, 'a chorus: nobody in it is the lead'. Her name for a set that thanks … — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `magnus_x_set_hammer` Favorite card: Sacred Hammer of the Volcano. He has a sheet on set names: three words or fewer sell better, a… — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `noor_x_set_rules` Her rules for a set name: three words at most and no colon ('a colon is a name that could not decide'). Favor… — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `trixie_x_set_hive` Favorite card: Golden Ankh ('like a bee coming home last thing'). Her name for a set that thanks everybody: H… — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `nathan_x_set_choir` He has four Harpyformer Choirs and was sure they came from the very first boxed set; they came from the commu… — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `eberhart_x_set_shield` Favorite card: Shield of Death. In one sentence: the set name should be true, and short enough to say before … — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `livvie_x_set_greed` Favorite card: Potion of Greed, about four SC a copy at Dex's. On set names: easy to say at a counter, and 'p… — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `wren_x_set_question` Favorite card: Create Illusion ('honest about being borrowed'). Her advice on the set name is a question: who… — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `hedda_x_set_druid` Favorite card: Elven Druid ('nobody gets left in the box'). The set should be named after the people, not the… — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `junho_x_set_gnome` Favorite card: Inconspicuous Lawn Gnome, 'a very small card that fits every gap'. A set name is a specificati… — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `georgie_x_set_egg` Favorite card: Shimmering Dragonegg, 'what you play when you have nothing. Then you have something.' She had … — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `baylee_x_set_herd` Favorite card: Gigantisaur Triceras ('Frill's wrong on the art. Good animal, though.'). His name for the set,… — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `dex_x_set_kitchen` Favorite card: Steam Dwarf Miner ('nothing goes to waste'). Half the cards in his glass case started on someb… — `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) [wenn SN.brought(s).indexOf(id) >= 0]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]
- `marit_x_deck_reading` She had her deck read at the Night Market and was delighted that it was 'tragically vague'. — Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("mikoto", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (105):
  - +1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Laughed with him“ [wenn nicht met_mikoto › Option „"It's a little bit funny. I'm Rowan. And the gu…]
  - +1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Asked if he was all right“ [wenn nicht met_mikoto › Option „"Don't apologize to the gull. I'm Rowan. Are yo…]
  - +1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Stayed after the laugh“ [wenn nicht met_mikoto › Option „"Am I on it?"“]
  - +3 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Allowed the nickname“ [wenn nicht met_mikoto › Option „"Sure. Row-Row is fine."“]
  - +2 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Let him say it“ [wenn nicht met_mikoto › Option „"What happens if I say no?"“]
  - +1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Said it kindly“ [wenn nicht met_mikoto › Option „"I'd rather keep it as Rowan, for now. Try me a…]
  - +3 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Bought him lunch“ [wenn nicht met_mikoto › Option „Go below and find him another lunch. (3 Smug Co…]
  - +2 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Enjoyed the game“ [wenn met_mikoto › Option „"Sure, let's play. I'd like that."“ › wenn !flag_miko…]
  - +2 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Played with him“ [wenn met_mikoto › Option „"Sure, let's play. I'd like that."“ › wenn !flag_miko…]
  - +2 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Said Ebi wasn't angry“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - +1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Worked it out with him“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - +2 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Heard about the roommate“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - +1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Took it seriously“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - +1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Asked what he'd want“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - +2 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Asked how he manages“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - +2 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Promised him a nickname“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - +1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Liked his real name“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - -1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Asked to read his notebook“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - +1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Played along“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - +3 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Admitted he was nervous too“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - +2 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Still standing there“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - -1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Said hot milk was for little kids“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - +3 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Asked about the second list“ [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_mikoto_2 || !FMET("mi…]
  - +2 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Asked gently“ [Option „"Would you mind telling me what you play, Mikoto? I'll understand if yo…]
  - +3 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Knew his deck“
  - +1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Talked it through“ [über ferry_mikoto › wenn met_mikoto › Option „"Sure, let's play. I'd like that.…]
  - +1 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Thought it through with him“ [wenn nicht isle_mikoto_done › Option „"A line he doesn't know about isn't much …]
  - +2 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Made the room sound safe“ [wenn nicht isle_mikoto_done › Option „"He carried your trunk before you could a…]
  - +2 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Practiced with him“ [über isle_mikoto › wenn nicht isle_mikoto_done › wenn CHAL_PRE(s) && !!s.flags[…]
  - +2 `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) „Practiced with him“ [über isle_mikoto › wenn nicht isle_mikoto_done › wenn CHAL_PRE(s) && !!s.flags[…]
  - +1 `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) „Added to the nice list“ [Option „Add a third nice thing.“]
  - +2 `q_mikoto_start` (Tag 8–68, „Name a Set I – Chucks Zettel“) „Said all of it, not just the first bit“ [Option „"All of it, Mikoto. Not just the first bit."“]
  - +1 `q_mikoto_start` (Tag 8–68, „Name a Set I – Chucks Zettel“) „Didn't go anywhere when he laughed“ [Option „"Why me?"“]
  - +1 `q_mikoto_start` (Tag 8–68, „Name a Set I – Chucks Zettel“) „Offered to ask for him“ [Option „"Then I'll ask them for you."“]
  - +1 `q_mikoto_column` (Tag 9–78, „Name a Set III – Alle spielen sie schon“) „Said he'd listen whenever“ [Option „"Whenever you want. Just ask."“]
  - +1 `q_mikoto_column` (Tag 9–78, „Name a Set III – Alle spielen sie schon“) „Said which seat“ [Option „"Second row. I'll be there."“]
  - +3 `q_mikoto_column` (Tag 9–78, „Name a Set III – Alle spielen sie schon“) „Kept the face thing to myself“ [Option „"I won't. And I'll say my name when I walk up."“]
  - +2 `q_mikoto_column` (Tag 9–78, „Name a Set III – Alle spielen sie schon“) „Promised not to tell, not even Trixie“ [Option „"Not even Trixie knows?"“ › Option „"Not even her."“]
  - +1 `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) „Told him how it would go“ [Option „"Here's how it'll go. Exactly."“ › wenn f.every(g => g(s))]
  - +1 `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) „Counted four with me“ [Option „Count four with him, out loud.“ › wenn f.every(g => g(s))]
  - +2 `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) „Gave me something to listen for“ [Option „"Second row. I'll be the one tapping the pen."“ › wenn f.every(g => g(s…]
  - +1 `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) „Stayed until it was over“ [Option „"Mikoto. Calm down."“ › Option „Stay in your chair until it's over.“]
  - -2 `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) „Left when I couldn't stop“ [Option „"Mikoto. Calm down."“ › Option „"I'll give you a minute."“]
  - +2 `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) „Stayed in my seat“ [Option „Stay in your seat.“]
  - -2 `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) „Got up from the second row“ [Option „Get up and go after him.“ › wenn PITCH(s) > 61]
  - -2 `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) „Got up from the second row“ [Option „Get up. Give him some room.“ › wenn !f(s)]
  - +1 `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) „Took the nickname“ [wenn !(s.flags || {})[k] › Option „"Row-Row. Write it."“]
  - +1 `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) „Sat on the floor with me“ [Option „Sit down on the floor next to him.“]
  - -2 `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) „Wasn't there for the pitch“
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `q_mikoto_release` (Tag 86–210, „Name a Set VI – Set name: M. Yamaguchi“) „Stood with me at the shelf“ [Option „Stand next to him and say nothing.“]
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „You gloated after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 System 50l-ladder.js „You took a ranked loss like a rival“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 Freetime mikoto „Told him to calm down“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime mikoto „Asked about the gull“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +2 Freetime mikoto „Called him a worthy foe“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - -1 Freetime mikoto „Told me to stop writing them“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +2 Freetime mikoto „Took the nickname“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime mikoto „Asked about the room“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - -1 Freetime mikoto „Said I could change rooms“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime mikoto „Listened to the cup story“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +2 Freetime mikoto „Offered to look for him on the board“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - … und 35 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- georgie>mikoto +2 ab Tag 6 „friends“: He is scared all the time and still asks for a rematch. Ember likes him.
- nathan>mikoto +2 ab Tag 3 „friends“: The glasses kid laughs at stuff that isn't funny. Nathan gets it. He says stuff that isn't okay.
- noor>mikoto +2 ab Tag 7 „friends“: He checks every call twice and thanks her for both. Patience is not difficult with someone so sincere.
- kenji>mikoto +2 ab Tag 10 „friends“: A first-year who can watch forty games without speaking and then name the misplay. Kenji lets him keep the log some nights.
- camille>mikoto +2 ab Tag 9 „friends“: Panic, not illness. She has given him a breathing drill, a quiet chair and a standing invitation.
- isolde>mikoto +2 ab Tag 68 „mentor“: The nervous boy plays Skeletons better than he knows. She corrected three habits and told him to stop apologizing to his own minions.
- eberhart>mikoto +1 ab Tag 1 „roommates“: Rare Hall 101. Yamaguchi talks, giggles and calls him 'Ebi'. He has asked him to stop daily. He would also break the arm of anyone who mock…
- magnus>mikoto -2 ab Tag 3 „distrusts“: The one who calls him Maggie. In public. He has asked. It continues.
- mikoto>eberhart +1 ab Tag 1 „roommates“: Ebi is safe. Mikoto worked that out in two days and has not crossed the middle of the room before six since.
- mikoto>magnus +2 ab Tag 3 „friends“: 'Maggie' has the best statistics in the year and shouts when he is nervous, which Mikoto understands completely.
- mikoto>trixie +2 ab Tag 5 „friends“: 'Bee-chan' laughs with him and gave him a nickname back. He stood next to a beehive for her and nearly died.
- mikoto>noor +2 ab Tag 7 „friends“: She tells him exactly what the rule is, every time he asks, and has never sighed.
- mikoto>nathan +2 ab Tag 3 „friends“: 'Nate-kun' says the wrong thing as often as Mikoto laughs at the wrong time. They sat together at the mixer for that reason.
- mikoto>camille +2 ab Tag 9 „friends“: The nurse taught him to breathe into a count of four and lets him sit in the infirmary when the lists get too long.
- mikoto>isolde +2 ab Tag 68 „protégé“: The captain of North Crown plays his deck the way it is meant to be played. He asked her forty questions and she answered every one.
- mikoto>kenji +2 ab Tag 10 „friends“: Kenji lets him sit and watch at the dome and has never told him to be quiet.
- mikoto>georgie +2 ab Tag 6 „friends“: The only person in the school he is not afraid of losing to, because everybody does.
- trixie>mikoto +2 ab Tag 5 „friends“: 'Miko' is frightened of everything and comes anyway. She thinks that is the bravest thing in the year — and nobody names a beetle family as…
- shirin>mikoto +2 ab Tag 8 „mentor“: Laughs when he is frightened, so he laughs through every worked example. She has stopped taking it personally.

Änderungen in Szenen:
- Haltung mikoto→baylee +1 (Said he would have apologized to the gull too) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › wenn follow_nathan && follow_baylee]
- Haltung mikoto→eberhart +1 (Carried his trunk up the gangway and set it straight) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto]
- Haltung mikoto→eberhart +1 (Rowan convinced him Eberhart was not angry) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_m…]
- Haltung mikoto→eberhart +1 (Rowan pointed out that Eberhart had bowed) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht (chat_mikoto_1 || !FMET("mikoto")(s)) && (chat_m…]
- Haltung mikoto→eberhart +1 (Eberhart carried his trunk a second time) — `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht isle_mikoto_done › Option „"He carried your trun…]
- Haltung mikoto→eloise +1 (She was kind about his slow, apologetic play) — `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- Haltung mikoto→marit +1 (She threw an arm round him after he beat her, and called it…) — `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- Haltung marit→mikoto +1 (He apologized her to death and she found him lovely) — `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- Haltung bex→mikoto +1 (Caught one of her references) — `mn_bex` (Tag 11, „Neben Bex am Projektor“) [Option „Trade lines about the film, fast.“ › wenn me(s) && …]
- Haltung mikoto→marrow -1 (Left after the first sentence of his pitch) — `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) [wenn PITCH(s) > 61]
- Haltung mikoto→marit +1 (She called him a worthy foe after he beat her) — Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {…]
- Haltung mikoto→eberhart +1 (Eberhart quietly put back the eleven coins) — Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {…]
- Haltung mikoto→eberhart +1 (Eberhart made him his own timetable) — Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] …]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] …]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→mikoto +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- … +14

### Flags rund um Mikoto Yamaguchi (gesetzt → gelesen)

- `chal_mikoto_no` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) → nirgends gelesen
- `deck_skipped_mikoto` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) → `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“)
- `flag_mikoto_game` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) → `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“)
- `mikoto_asked_no` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) → `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“)
- `mikoto_gave_dog` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) → `q_mikoto_column` (Tag 9–78, „Name a Set III – Alle spielen sie schon“)
- `mikoto_gift_refused` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) → nirgends gelesen
- `mikoto_nice_list_snub` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) → `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“)
- `mikoto_no_nickname` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) → `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“)
- `mikoto_owed_nickname` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) → Freetime mikoto
- `mikoto_rowrow` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“), Freetime mikoto → `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `q_mikoto_start` (Tag 8–68, „Name a Set I – Chucks Zettel“), `q_mikoto_column` (Tag 9–78, „Name a Set III – Alle spielen sie schon“), `q_mikoto_release` (Tag 86–210, „Name a Set VI – Set name: M. Yamaguchi“), +4
- `mikoto_rules_snub` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) → `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“)
- `mikoto_said_ebi` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) → `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“)
- `mikoto_sandwich` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) → `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“), Freetime mikoto
- `q_mikoto_breath` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) → `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“), Logik in 71-q-mikoto.js
- `q_mikoto_calm_left` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) → nirgends gelesen
- `q_mikoto_calm_stayed` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) → nirgends gelesen
- `q_mikoto_echo_eberhart` ← `q_mikoto_release` (Tag 86–210, „Name a Set VI – Set name: M. Yamaguchi“) → nirgends gelesen
- `q_mikoto_echo_magnus` ← `q_mikoto_release` (Tag 86–210, „Name a Set VI – Set name: M. Yamaguchi“) → nirgends gelesen
- `q_mikoto_echo_nathan` ← `q_mikoto_release` (Tag 86–210, „Name a Set VI – Set name: M. Yamaguchi“) → nirgends gelesen
- `q_mikoto_echo_trixie` ← `q_mikoto_release` (Tag 86–210, „Name a Set VI – Set name: M. Yamaguchi“) → nirgends gelesen
- `q_mikoto_h_breath` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) → `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“)
- `q_mikoto_h_rules` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) → `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“)
- `q_mikoto_just_rowan` ← `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) → nirgends gelesen
- `q_mikoto_missed` ← `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) → nirgends gelesen
- `q_mikoto_pen` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) → `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“)
- `q_mikoto_postcard` ← `q_mikoto_release` (Tag 86–210, „Name a Set VI – Set name: M. Yamaguchi“) → Logik in 71-q-mikoto.js
- `q_mikoto_roll_paid` ← `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) → nirgends gelesen
- `q_mikoto_rose` ← `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) → nirgends gelesen
- `q_mikoto_rules` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) → `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“), Logik in 71-q-mikoto.js
- `q_mikoto_rules_hana` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) → nirgends gelesen
- `q_mikoto_rules_noor` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) → `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“)
- `q_mikoto_said_calm` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) → nirgends gelesen
- `q_mikoto_secret_kept` ← `q_mikoto_column` (Tag 9–78, „Name a Set III – Alle spielen sie schon“) → `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“)
- `q_mikoto_stayed` ← `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) → Logik in 71-q-mikoto.js
- `rel_mikoto_eberhart` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
