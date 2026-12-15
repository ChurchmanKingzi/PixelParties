---
id: anni
kind: profile
---

# Anneliese "Anni" Brandt — Profil

> Grundlage: Bibel `cast.CAST.anni` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Anni ist neunzehn, Auxiliary auf dem Richterweg und hat sich selbst zur Aufsicht des Spectral-Erstjahresflurs ernannt. Sie ist nicht kleinlich aus Lust am Strafen. Sie glaubt, dass Regeln die Leute schützen, die keinen Charme haben, vor denen, die welchen haben. So hat sie es am Küchentisch eines Zollbeamten gelernt, und so hat sie es in der Schule als „die Polizistentochter“ zu spüren bekommen. Antrieb: eine Richterin werden, die niemand um den Finger wickeln kann. In einem sauber getrennten zweiten Fach will sie genau das Gegenteil, und das weiß niemand.

## Stimme
- **Regel → Verstoß → Abhilfe.** Ganze Sätze, keine Verkürzungen, ein Hauch zu förmlich: „You are out of uniform.“ / „Lights-out on the first-year floor is half past ten.“
- **Präzise Zahlen statt Gefühle.** Uhrzeiten, Anzahlen, Seitenzahlen („Eleven signed out. Nine came back.“). Gefühl zeigt sie über die Zahl, die sie weglässt oder kleiner schreibt („I wrote it smaller than usual.“).
- **Unterscheidungen als Zärtlichkeit.** „I am not noting it. I am telling you.“ / „I am not writing that down. I am remembering it. It is a different shelf.“ Das Muster trägt die Figur, darf aber höchstens einmal je Szene vorkommen.
- **Verlegen = schneller und genauer**, nie stammelnd. Dazu kommt die Röte aus dem Kragen (`anni_x_blushes`), die sie auf die Treppe schiebt.
- **Tick sparsam:** Paragraphennummern („section nine, paragraph two“) höchstens einmal je Szene, in den meisten Szenen gar nicht. Ein Running Gag sind Ausgaben: „paragraph four-two, formerly four-three“.
- **Anrede:** „Mr. Vance“ (mit Punkt, wie in den Talks). „Rowan“ erst ab Trusted und dann als Ereignis, das sie selbst bemerkt. Andere nennt sie „Mr. Beaumont-Lyle“, „Miss Bell“ und „Ms. Kirishima“; Georgie heißt bei ihr „Miss Santa“ oder „the fourteen-year-old“.
- **NIE:** Flüche, Slang, „like“ als Füllwort, Kosenamen, Ausrufezeichen; keine Witze über Essen; nie „I'm hungry“; nie „snitch“ über sich selbst; nie ein direktes Kompliment an Rowan (höchstens eine Feststellung: „That was correctly done.“).

## Dialogproben
- *Begrüßung Stranger:* "Mr. Vance. Your left cuff is undone. I am telling you before Mr. Tomi does, because he will put odds on it."
- *Begrüßung Friendly:* "Mr. Vance." The pen goes behind her ear, which is new. "You are not here about an infraction. I checked."
- *Begrüßung Friend:* "You are four minutes early. I have decided not to mind."
- *Begrüßung Trusted (Akt 2):* "Rowan." A pause, while she listens to herself having said it. "That is not in any booklet. Sit down."
- *Ärger:* "No. A rule that bends for the people you like is not a rule. It is a guest list."
- *Ärger, leise:* "You may call it pedantry. Mr. Beaumont-Lyle calls it that, too. It is the one thing you have in common, and I would not cultivate it."
- *Verlegenheit:* "It is the stairs. I took them quickly, which is permitted."
- *Freude:* "Ms. Kirishima said 'correct' about my ruling. One word." She is very still. "I am going to have tea."
- *Über ihr Deck:* "The Shepherd does not win games. The Shepherd makes sure nobody else is lost while they are being won."
- *Über Rowans Spiel:* "You played that turn exactly as written. Nobody does that. They play it as they would like it to be written."
- *Wenn Rowan vom Regal weiß (ab Friend, `anni_8`):* "If you intend to mention the shelf to anyone, I would like to know now, so that I can move to another island."
- *Wenn Rowan vom Nicht-Essen weiß (`anni_10`, nur Trusted, nie als Witz):* "I know what you are going to ask. Please do not ask it today. Ask me on a day when I have eaten something, and I will tell you the truth."

## Geheimnisse
- **Herkunft** (`anni_7`, `anni_secret`): Vater Zollbeamter an einem Hafen, Mutter Notariatsgehilfin; Stipendiatin mit Stipendienkragen. Die Zollgeschichten sind schon offen erzählt (Schildkröten im Cellokasten, `meet_anni`). Dass sie in der Schule „die Polizistentochter“ hieß, sagt sie frühestens ab Friend und nur, wenn Rowan sie nicht „snitch“ genannt hat (Flag-Spur bonfire, AFF −2).
- **Das Regal** (`anni_8`): ein Regal in Suite 3, Rücken zur Wand, achtzig Liebesromane in einer Kiste „REFERENCE“. Weiß niemand. Darf ab Friend gesehen werden (Event `anni_e3`, Ort `spectral_suite`), nie vor Woche 3. Richtige Antwort: schweigen und später einen Roman im Packpapier mitbringen.
- **Das Manuskript** (`anni_9`): vierhundert Seiten als „Liese von Silberau“, Zollinspektorin × Schmuggler. Weiß niemand, auch Noor nicht. In Akt 1 höchstens als Andeutung („something under another name“), Inhalt erst Akt 2 (`anni_e4`, nach Tag 27: Kapitel eins).
- **Das Essen** (`anni_10`): Sie isst kaum. Nie als Witz, keine Zahlen (Gewicht, Kalorien), keine Szene, die es „löst“. Rowan darf es bemerken; ansprechen erst ab Trusted, und dann so, dass sie es abwehren darf. Wer es weiß: niemand ausdrücklich; Noor und Mika haben es vielleicht gesehen.
- **Die Schwärmerei für Rowan** (`crushNote`): seit der ersten Woche. Sie zeigt sich darin, dass sie ihm Verstöße ins Gesicht sagt, statt sie einzutragen. Kein Geständnis in Akt 1 (`romance: false`, `romanceLater: true`). Frühestens in `anni_e3` fragt sie förmlich, ob er „paying his addresses“ sei.
- **Grenzen der Bibel:** keine Zahlen zum Körper; das Manuskript wird nie vor Publikum vorgelesen, ohne dass Rowan eingreift (`anni_e5`).

## Wünsche und Ängste
- **Will:** eine Richterin sein, die niemand umgarnen kann; Ms. Kirishimas Schweigen als Zustimmung verdienen; dass ihre Regeln jemanden schützen, den sie kennt (Georgie, die Erstjahre auf ihrem Flur).
- **Will, im anderen Fach:** dass jemand sie umwirft, ausgerechnet nach den Regeln ihrer Romane: ein Mann, der korrekt spielt und trotzdem gefährlich ist.
- **Fürchtet:** ausgelacht zu werden, vor allem das Manuskript laut in der Mensa; „snitch“ oder „robot“ genannt zu werden; eine Fehlentscheidung, die jemandem schadet, der sich nicht wehren kann.
- **Fürchtet leiser:** dass Regeln am Ende nur ihre Art sind, nicht eingeladen zu werden („There are thirty-eight of us, and I know nobody.“).

## Stärken und Schwächen
- **Stärken:** lückenloses Regelwissen über alle Ausgaben hinweg; Ausdauer (bleibt auf Partys bis zum Schluss, `anni_3`); echte Fürsorge in Verwaltungsform (zählt Leute nach Hause, prüft Georgies Tür); sie gibt ihre eigenen Fehler zu („Bring a ruling you got wrong.“).
- **Schwächen:** kann Regel und Mensch schlecht trennen, wenn ihr der Mensch nicht gefällt (sechs Einträge gegen Ashton, 41 gegen Saoirse); verwechselt Kontrolle mit Ruhe („It is restful, to know where everyone is.“); kein Humor über sich selbst; sie vernachlässigt sich selbst und nennt es Disziplin.
- **Im Spiel:** Loyals spielt sie konservativ und schützend. Sie verliert lieber langsam als unordentlich und spielt nicht in der Nähe gerichteter Tische (`anni_no`).

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Er ist ein Fall. Sie korrigiert ihn (Kragen, Ärmel) und sagt dazu, dass sie es nicht einträgt. Themen: Uniform, Zeiten, Rangliste. Optionen: mit Humor danken (`anni_e1`), eine Regelfrage stellen.
- **Friendly (≤50):** Er ist ein Grund. Sie sucht Verstöße an ihm, um zu reden. Sie bietet an: Regelauskunft, Prompter beim Little Theater, die Judge Circle. Themen: Noor, Ms. Kirishima, Georgies Zimmertür, der Druckfehler in der Charter. Optionen: „Walk the corridor round with you?“ (`anni_e2`, +1), sie nach einer eigenen Fehlentscheidung fragen (+1), ihr Deck gegen ihn spielen lassen.
- **Friend (≤75):** Er ist eine Ausnahme. Sie lässt ihn ihr Verstoßbuch sehen, aber nicht alles. Sie bietet an: Lesestoff („a set text“), die Wahrheit über Ashton und Gideon, wie sie sie notiert hat. Themen: die Schule, „die Polizistentochter“, was ein Richter darf. Optionen: das Regal sehen und nichts sagen (`anni_e3`), sie zum Tee statt zum Essen einladen (+1; nie zum Essen drängen, sonst −1).
- **Trusted (≤100, praktisch Akt 2):** Er ist mitgezählt. Ein Name in ihrem Buch, der keinen Verstoß trägt. Sie nennt ihn „Rowan“ und bleibt nach halb elf. Themen: die 02:10-Einträge (`anni_e4`), das Manuskript, das Essen. Optionen: Kapitel eins lesen; ihr den Namen ausreden, bis es einen Plan gibt.

## Wissenstore
- `anni_8` (Regal): **weiß er es** → sie prüft bei jedem Besuch kurz, ob er zum Regal schaut; Sätze über „set texts“ bekommen Doppelboden. **Weiß er es nicht** → Bücher sind für sie nur Regelbände; sie wechselt das Thema, wenn jemand Romane erwähnt.
- `anni_9` (Manuskript): **weiß er es** → sie fragt ihn einmal, sehr sachlich, ob ein Schmuggler im Kapitel drei „too charming to be credible“ sei. **Nicht** → „I write things down. That is all anyone needs to know.“
- `anni_10` (Essen): **weiß er es** → kein Witz, kein Druck; sie registriert dankbar, dass er Tee bestellt statt Essen. **Nicht** → der Standardsatz „I ate earlier“ bleibt unkommentiert stehen.
- `anni_7` (Zollvater): **weiß er es** → sie erzählt die nächste Zollgeschichte ohne Einleitung („Last Easter, a man declared a goose as luggage.“). **Nicht** → nur „my father would say“ ohne Erklärung.
- `anni_x_wary_of_gideon`: **weiß er es** → sie zeigt ihm die Stundenlücken in Gideons Tag, ohne sie zu deuten. **Nicht** → „Mr. Pryce is very courteous“ und ein Strich im Buch.

## Kontinuität
- **Schon erzählt, nicht wiederholen:**
  - `meet_anni` (ferry/chat/isle): Schildkröten im Cellokasten; „Rules are how people who are not charming …“; zwei Ausgaben, „shall not“ → „should not“; „thirty-eight of us, and I know nobody“; elf Verstöße seit dem Hafen, Tomi section nine paragraph two; vierzig Minuten Ms. Kirishima beobachtet; „There were no other candidates… I did look.“
  - `talk_anni_post_placement`: Zögern beim Fizzle gegen Miss Bell, „A penalty is information“.
  - `talk_anni_evening1`: Lights-out angeklebt; „Supper was at seven. I had eaten earlier.“ Das ist schon einmal verbraucht, also nicht wörtlich wiederholen.
  - `talk_anni_day2`: Rang 129; Druckfehler Seite neun „shall“/„may“; „Once is a reminder. Twice is nagging.“; eine Drehung des Zwanzig-Minuten-Glases im Spa.
  - `talk_anni_classes`: „A colleague… It is possible to have both.“ (Noor).
  - `talk_anni_club_fair`: Judge Circle; Prompter-Angebot; Kragen um eins verzählt.
  - `talk_anni_bonfire`: Zählung 11/9, zwei Namen nicht gemeldet.
  - `talk_anni_town`: „elsewhere, town“; Laternen aus Papier; Spieß abgelehnt.
  - `talk_anni_beach`: „restful“; „I have noted that I could.“
  - `talk_anni_week2`: erste Judge Circle Tag 8, Kirishima 1¾ Stunden still; „A judge who has never been wrong …“.
  - `talk_anni_tod`: Ashton und Miss Montclair 00:40, „smaller than usual“.
  - Brandens Streich (`71-q-branden-ding.js`): erwischt Rowan mit einem Küchenwecker; „There is no rule against a kitchen timer. I have looked, once, for a different reason.“; „I check his corridor at ten in any case.“; „I am not noting this. I am telling you.“; an den Brettern: „A notice must carry a date.“, „Somebody has to read to the bottom.“
- **Feste Details:** Suite 3, Spectral Tower; Lights-out 22:30, Rundgang um zehn; werktags ab Tag 8 liest sie die Schwarzen Bretter der Rare Hall (17:00 Lobby, 17:15 oben, 17:30 Dorm-Schild, 17:45 weiter in die Commons; OPEN O-178; dort steht sie dann auf der Karte und spricht ihr gewöhnliches Gespräch, nur an Brandens Streichtag die kurze Szene `ding_anni`); Judge Circle montags 19 Uhr, Seminar Room 2B; Rang 129 vorläufig (Tag 2), danach vier Plätze hoch; Ferry-Liste 19 Einträge (lag unter einem Becher); Deck Man's Best Friends (Loyals): Terrier, ein Rottweiler, ein Shepherd.
- **Hundenamen (Bibel `anni_11`):** auf den Hüllen in Rotstift: der Shepherd Blackstone, der Rottweiler Grotius, die zwei Terrier Ulpian und Gaius, der Beagle Savigny, Orthos (Guard Dog) heißt Solon. Im Code noch nicht genannt.
- **Flags, auf die künftiger Text reagieren MUSS:** `pl2_anni` (Placement-Runde 2 gegen Anni); `tomi_anni_odds` (Tomi setzt Quoten auf ihre Verstöße); `anni_list_asked` (Rowan fragte nach ihrer Liste).
- **Flags ohne Leser (Haken):**
  - `chal_anni_no`: Sie hat abgelehnt, nahe gerichteter Tische zu spielen. Später ein Angebot an einem ungerichteten Tisch, „a friendly, no ledger“.
  - `rel_anni_noor`: Rowan kennt die Rivalität mit Noor. Ein Wiedersehen nach Noors Entscheid.
  - Die Bonfire-Option „snitch“ (−2): sollte später einmal kühl nachklingen („You used a word at the bonfire. I have not forgotten it. I have filed it.“).
- **Quest „The File“ (Gideon):** Sie führt Gideons Stunden in ihrem rot linierten Buch; zweimal in der Woche vor dem Start ging er nach neun aus dem Tower und kam mit Commons-Sand an den Schuhen zurück, „out of pattern“ (`anni_x_q_gideon_hours`). „I am not noting it. I am telling you.“ Über Rowan steht bei ihr genau eine Zeile: immer vor ihrer Runde um zehn von Spectral Point weg (Karteikarte „Out by ten“). Ab Friendly gibt sie sie her.

## Beziehungen
- **Noor:** Sie prüfen gegenseitig ihre Entscheidungen. Respekt ohne Wärme. Anni gönnt Noor den Vorsitz nicht, sagt aber, er sei „correctly chaired“.
- **Georgie:** Sie prüft jede Nacht die Tür von Suite 1 und spricht es nie an. Ihre einzige echte Weichheit in Woche 1.
- **Branden:** prüft auch seinen Flur (Suite 8) um zehn, bringt ihm abgenommene Küchenwecker zurück und notiert nichts davon.
- **Ashton:** sechs Einträge, Rosen im Lift. Sie liest ihn als „the cad from chapter three“. Gerade deshalb ist er für sie gefährlich.
- **Gideon:** Seine Höflichkeit ist ihr kälter als Charme; sie führt die Stunden, die in keinem Stundenplan stehen. Sie hat recht, ohne es zu wissen.
- **Saoirse:** 41 Einträge, barfuß. Ein Krieg, den beide genießen und keine zugibt.
- **Ms. Kirishima (Hana):** Anni ist ihr Schützling (ab Tag 4). Kirishima ist, was eine Richterin sein soll; ihr „a penalty is information“ zitiert Anni, ohne die Quelle zu nennen.
- **Mika:** Teamkollegin ab Tag 13, spielt dieselben Hunde, nie pünktlich, nie im Unrecht. Das ist für Anni schwer auszuhalten.
- **Tomi:** setzt Quoten auf ihre Einträge (`tomi_anni_odds`). Sie hält das für eine Ordnungswidrigkeit, liest aber die Quoten.
- **Branden** (neu, Vorschlag): Er hält ihre Regeln für Konkurrenz zu seinen eigenen. Sie notiert seine nicht, korrigiert aber den Wortlaut.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **weiblich (she/her)** · CM · spectral S3 · Deck „Man's Best Friends (Loyals)“ · nicht romanceable

### Auftritte in erzählten Szenen (11)

- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 6 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:29 · `placement_r2` (spine/mandatory, 3 Zeilen) — Zweite Runde am selben Feature-Tisch. Je nach Ergebnis gegen Rana spielt Rowan gegen eine von neun festgelegten Gegnerinnen bzw. Gegnern; danach ist er mit 0, …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 3 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 · `meet_anni` (character/optional, 99 Zeilen) — Am Bankende neben dem Kartentisch steht Anni mit Verhaltensbüchlein und rotem Stift und stellt fest, dass Rowan nicht in Uniform ist; je nach Antwort notiert s…
- Tag 2 · `rl_teammates` (spine/optional, 3 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 4 11:15 · `lunch_4_tables` (frame/branch, 3 Zeilen) — Bei Nathan und Baylee wird die Feuerregel geprüft: Hat Rowan am Vortag „alles“ versprochen, fordert Nathan es ein. Bei der Kandidatin aus Truth or Dare (oder o…
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `pl_r1_watch`, `meet_tomi`, `or_tour_rare_tower_talks`, `cup_r1`

### Kennenlernen (`met_anni`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_anni` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `placement_r2` (Tag 1, „Placement Runde 2“), `meet_anni` (Tag 1, „Anni und das rote Register“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), System 71-q-branden-ding.js, Freetime anni, `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)

### Was Rowan über Anneliese "Anni" Brandt erfahren kann (62 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `anni_habit` [habit] citing the paragraph number of whatever has just been broken — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]; `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]; `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht met_anni]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the foot of th…]; `meet_anni` (Tag 1, „Anni und das rote Register“) [über isle_anni › wenn nicht isle_anni_done › wenn CHAL_PRE(s) && !!s.flags["met…]; +3
- `anni_x_anime` [hobby] She watches Detective Conan to note procedural errors, and Spy x Family for the dog. — *möglich*: Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- `anni_x_blushes` [tic] When she is flustered a flush climbs out of her collar and she speaks faster. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht met_anni › Option „"I know the uniform guide by heart. It says nothi…]; `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht met_anni › Option „"He's offering four to one on which paragraph he …]; `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"What is that bookl…]; `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht isle_anni_done › Option „"You could ask her how it's done."“]
- `anni_x_cart_register` [habit] On town Saturdays she keeps the Tower's cart register, and does not accept 'elsewhere' as a destination. — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn !(s.day === 6…]
- `anni_x_checks_branden_door` [relation] She checks Branden's corridor in the Spectral Tower at ten every night, whether anybody asked her to or not. She said so once, taking one of his kitchen timers back to him: not noted, only told. — *möglich*: System 71-q-branden-ding.js; `q_branden_plan` (Tag 10–90, „Under Sixteen III – The Six O'Clock Ding“) [wenn nicht !f(s) › wenn OF("caught")(s).length > 0]
- `anni_x_dorm` [history] She lives in the Spectral Tower. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `anni_x_head_judge` [plan] She means to become a head judge whom nobody can charm. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"What is that bookl…]
- `anni_x_hesitation` [tic] She hates hesitating over a ruling and writes it down whenever she does. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_anni_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn !R2W(s)]
- `anni_x_judge_circle` [hobby] She signed the Judge Circle first, on the top line (Mondays at seven, Seminar Room 2B: 'bring a ruling you got wrong'). — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id]]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn s.day === 8 &…]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn !(s.day === 8…]; Freetime zeynep [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn !!s.flags["me…]
- `anni_x_judging_track` [history] She is on the Auxiliary judging track and lives in the Spectral Tower. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht met_anni]; `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht isle_anni_done › wenn !met_anni]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_anni_seen › wenn !s.flags["met_" + id]]
- `anni_x_keeps_count` [habit] On nights out she keeps count of the Tower's residents, in case they need collecting, and finds it restful to know where everyone is. — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id]]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn nicht !(s.day…]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Do you ev…]
- `anni_x_knows_nobody` [history] She came to the Academy knowing nobody and finds it simpler when she knows what she is for. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"What is that bookl…]
- `anni_x_noor_calls` [relation] She and Noor Al-Sayed, the year's other judge, have agreed to check each other's calls: Noor asks what a rule is for, Anni where it is written. — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id]]
- `anni_x_noticeboard_round` [habit] On weekdays at five she reads every noticeboard in the Rare Hall in the same order: the lobby board at five, upstairs at quarter past, the inter-dorm shield at half past, then out to the Commons at quarter to six. — *möglich*: System 71-q-branden-ding.js; Freetime anni [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- `anni_x_prompter` [plan] The theater asked her to be its prompter, someone who knows every line and says nothing until it is needed; she is considering it. — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Joining a…]
- `anni_x_q_gideon_hours` [habit] She keeps Gideon's hours in her red-ruled book although they are in no timetable. Twice in one week he went out to the Commons after nine and came back with sand on his shoes; she called it out of pattern. — **offen**
- `anni_x_suite_three` [history] She has suite three in the Spectral Tower. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht isle_anni_done]
- `anni_x_very_thin` [body] She is extremely thin; her jacket hangs from her shoulders as if from a hanger. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht met_anni]
- `anni_1` [trait] She has appointed herself monitor of the Spectral first-year floor and walks the corridor at ten each night. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht isle_anni_done]; Freetime jessica [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id]]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id]]
- `anni_2` [trait] She carries a red pen and writes people up, legibly, with the paragraph number — though some people she only tells. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]; `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht met_anni]; `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht met_anni › Option „"Are you going to report all eleven?"“]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the foot of th…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_anni_seen]; +3
- `anni_3` [trait] She attends parties in order to note infractions, and stays to the end. — **offen**
- `anni_4` [trait] Her rule booklets are filed by edition, and she can tell you what changed in each. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"What is that bookl…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn pl1_anni_seen]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id]]
- `anni_5` [trait] Her deck is a pack of loyal dogs, each named after a famous jurist. — **offen**
- `anni_6` [trait] She checks on the fourteen-year-old two doors down every night before lights out. — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id]]
- `anni_7` [trait] Her father is a customs officer at a port, and she grew up hearing who had tried to get what past him. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Why write it all d…]
- `anni_8` [trait] One shelf of books in her suite is turned spine-inward. — **offen**
- `anni_9` [trait] She has written four hundred pages of something under another name, and nobody on the island has read a line of it. — **offen**
- `anni_10` [trait] Nobody has seen her eat a proper meal. At the Mess she takes a tray, cuts something very small, and leaves most of it; asked, she has always 'eaten earlier'. — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id]]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn nicht !(s.day…]
- `anni_11` [trait] Her dogs have names, written on the sleeves in red pen: the Shepherd is Blackstone, the Rottweiler Grotius, the two Terriers Ulpian and Gaius, the Beagle Savigny, and Orthos, the Guard Dog, she calls Solon. — **offen**
- `anni_x_charter_misprint` [event] She found a misprint on page nine of the Charter ('shall' for 'may') and informed the council in writing. — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn s.day > 2 || …]
- `anni_x_collar_count` [event] On the ferry she miscounted the red collars by one: Rowan, without a jacket. She hadn't decided whether he counted. — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Bring the…]
- `anni_x_midnight_count` [event] After the Truth or Dare fire she counted two Tower first-years back through the gate at ten past midnight, and told them at lunch rather than writing it down. — *möglich*: `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“)
- `anni_x_placement` [event] She went 1–2 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id]]
- `anni_x_placement_r1` [event] She lost to Inya in her first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"What's the book saying?"“ › wenn PL_OVER(s, "inya", 1)]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_inya_seen]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_anni_seen]
- `anni_x_week1_rise` [event] On the first printed sheet she moved four places up. — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id]]
- `anni_x_admires_hana` [opinion] She admires Ms Kirishima's judging and wants to learn how she does it. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht isle_anni_done]
- `anni_x_never_checked` [opinion] 'A judge who has never been wrong is only a judge who has never been checked.' — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Do you ev…]
- `anni_x_no_play_near_tables` [opinion] She will not play within sight of a judged table, though she admits no rule forbids it; she is drafting one. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [über isle_anni › wenn nicht isle_anni_done › wenn CHAL_PRE(s) && !!s.flags["met…]
- `anni_x_penalty_is_information` [opinion] She asked Ms. Kirishima whether a penalty is a punishment; the answer, 'A penalty is information', has stayed with her. — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Did you g…]
- `anni_x_rules_protect` [opinion] She believes rules are how people who are not charming are protected from people who are. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Why write it all d…]
- `anni_x_wary_of_gideon` [opinion] She distrusts Gideon's courtesy, which she finds colder than charm, and keeps her own account of what he does. — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht met_anni]; `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Why write it all d…]
- `anni_want` [want, tief] To be a judge nobody can charm — and, in an entirely separate compartment, to be swept off her feet. — **offen**
- `anni_fear` [fear, tief] Being laughed at: the manuscript read aloud in the cafeteria. — **offen**
- `anni_like_1` [like] Rules kept without being asked — **offen**
- `anni_like_2` [like] Being told she was right, afterwards, by someone who doubted her — **offen**
- `anni_like_3` [like] Punctuality, tidy uniforms, proper good-nights — **offen**
- `anni_like_4` [like] Old-fashioned courtesy, especially when she pretends not to notice — **offen**
- `anni_like_5` [like] Dogs — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Do you play, or on…]
- `anni_like_6` [like] Being asked what she is reading and having her evasion respected — **offen**
- `anni_like_7` [like] Being walked back to her door — **offen**
- `anni_like_8` [like] Honesty about an infraction — **offen**
- `anni_dislike_1` [dislike] Charm used to get out of things — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Why write it all d…]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"If I ever…]
- `anni_dislike_2` [dislike] Being called a snitch or a robot — *möglich*: `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Why write it all d…]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"You know …]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"How is th…]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Careful. …]
- `anni_dislike_3` [dislike] Mess — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Does anyo…]
- `anni_dislike_4` [dislike] Anyone touching the spine-inward shelf — **offen**
- `anni_dislike_5` [dislike] Teasing about blushing — *möglich*: Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Joining a…]
- `anni_dislike_6` [dislike] Favouritism — **offen**
- `anni_dislike_7` [dislike] Being asked what her parents do, in that tone — **offen**
- `anni_dislike_8` [dislike] Comments about her plate or her size — **offen**
- `anni_dislike_9` [dislike] Being watched while she eats — **offen**
- `anni_secret` [secret, tief] Anneliese Brandt is the daughter of a customs officer at a port and a notary's clerk, raised in a household where the day's dinner conversation was who had tried to smuggle what. She absorbed two convictions: that rules are the only protection ordinary people have against the charming and the rich, and that the charming and the rich will always try it on. She is at the Academy to become a head judge, and she is conscientious to a degree other students find comic: floor monitor by self-appointment, red pen, paragraph numbers. She is not a prig by nature. She is shy, was mocked at school for being 'the policeman's daughter', and discovered that a rule booklet is something to hold on to in a room full of people who all seem to know how to talk to one another. Her spotless Spectral collar is from a judging scholarship, not family money, and she is braced every day for someone to say so.
And she has a secret life. The shelf turned spine-inward is romance novels — eighty of them, shipped in a crate marked REFERENCE — and under the name 'Liese von Silberau' she has written four hundred pages of one herself: a sweeping, earnest, rather good story about a customs inspector and a smuggler. She would die if it were found. Contradiction: the island's sternest hall monitor is its most hopeless romantic, and half the infractions she writes up are things her own heroines do in chapter three. She disapproves of Ashton Beaumont-Lyle so thoroughly because he is, word for word, a cad from one of her books. She admires Teobalt Fullington — a man with a rota — with what really is professional respect.
She and Noor Al-Sayed are the first year's two judges-to-be and regard each other with wary esteem: Noor loves what rules are for, Anni loves that they are written down. Hana Kirishima, who sees a younger and more frightened version of her own classroom armor, is gently trying to teach her that a penalty is information, not punishment. She watches over Georgie's door at night with complete seriousness.
Plot use: she writes everything down. Her infraction book is an accidental log of who was out after hours, where, with whom — including, from Day 27, a first-year {H=@near?who sits outside|from} bungalow 7 noted again and again on the cliff path at 02:10 'standing; no infraction identified'. As a judge on duty she can also do the one formal thing that exposes it: require a player to state his name for the record. She would do it without hesitation, because that is the procedure, and has no idea what would happen. Someone has to like the hall monitor, discover the novelist, and keep both secrets.
PLAYER-CRUSH (CORE 9.8): Anni has `crush: rowan`, secretly, from the first week: the Wildcard is exactly the kind of Hero she writes. She cites him for small infractions in order to have a reason to talk to him, and none of those citations reaches the book. Her route is deliberately easier and faster to START than most (the first two steps ask little, and her affinity rises readily); the later steps keep their weight. Play it honestly: interest, concealed and flustered — never instant devotion; she denies it if challenged.
And she barely eats. Anni is extremely thin and lives on almost nothing: black tea, a dry roll, a few bites taken alone in her suite on a schedule she has written down like everything else. Why is left open for now (GM: decide later, or let Rowan never quite learn it). What is fixed: it is not vanity and not a diet; she does not talk about it, does not call it anything, and has a ready, polite lie for every meal ('I ate earlier', 'I am not hungry yet'). It began somewhere around the school canteen where she was 'the policeman's daughter', and food is now the one thing in her life no one else gets to rule on. Handling: never played for laughs, never shown as attractive or admirable, no numbers (weights, portions, calories). Nobody fixes it with one speech. Someone who notices and stays — brings two cups of tea and drinks one, eats with her where no one is watching, does not comment on her plate — earns more trust than anything else she guards. If it gets worse (fainting in a long tournament day is the obvious crisis), it goes to the school nurse and a grown-up, not to a student's private heroics. — **offen**
- `anni_deck` [deck] Plays Man's Best Friends (Loyals). — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]; `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Do you play, or on…]

### Was Anneliese "Anni" Brandt über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht met_anni]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]; Freetime anni [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „…]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_deck` Plays Gather That Storm!. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_anni_seen › wenn !s.flags["met_" + id]]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]
- `tomi_2` He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday. — `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]
- `rowan_x_quiet_face` His face is quiet and very hard to read. — `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Do you p…]
- `rowan_x_ferry_table` How his game at the ferry lounge table went (against Inya or Gideon, won or lost). — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Niederlage]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Niederlage]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht isle_anni_done › Option „"She said 'noted' when I told her…]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("anni", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (55):
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]
  - +1 `meet_anni` (Tag 1, „Anni und das rote Register“) „Explained, did not argue“ [wenn nicht met_anni › Option „"I haven't been issued one. The letter says it's …]
  - +2 `meet_anni` (Tag 1, „Anni und das rote Register“) „Knew where it was written“ [wenn nicht met_anni › Option „"I know the uniform guide by heart. It says nothi…]
  - +1 `meet_anni` (Tag 1, „Anni und das rote Register“) „Asked which category“ [wenn nicht met_anni › Option „"Are you going to report all eleven?"“]
  - +2 `meet_anni` (Tag 1, „Anni und das rote Register“) „Told her honestly“ [wenn nicht met_anni › Option „"He's offering four to one on which paragraph he …]
  - +2 `meet_anni` (Tag 1, „Anni und das rote Register“) „Minded the blank too“ [wenn nicht met_anni › wenn nicht !table_resolved › Option „"No. But I couldn't …]
  - +1 `meet_anni` (Tag 1, „Anni und das rote Register“) „Pointed her the right way“ [wenn nicht met_anni › wenn nicht !table_resolved › Option „"Ask her, not me."“]
  - +1 `meet_anni` (Tag 1, „Anni und das rote Register“) „Asked before acting“ [wenn nicht met_anni › wenn !table_resolved › Option „"Would it be against anyth…]
  - +1 `meet_anni` (Tag 1, „Anni und das rote Register“) „Asked her opinion“ [wenn nicht met_anni › wenn !table_resolved › Option „"What would you do?"“]
  - +1 `meet_anni` (Tag 1, „Anni und das rote Register“) „Asked after the list“ [wenn met_anni › Option „"How is the list?"“ › wenn !anni_list_asked]
  - +2 `meet_anni` (Tag 1, „Anni und das rote Register“) „Asked for the story“ [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Why write it all d…]
  - +1 `meet_anni` (Tag 1, „Anni und das rote Register“) „Asked whom she meant“ [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Why write it all d…]
  - +1 `meet_anni` (Tag 1, „Anni und das rote Register“) „Asked whom she meant“ [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Why write it all d…]
  - +2 `meet_anni` (Tag 1, „Anni und das rote Register“) „Asked the hard one“ [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Why write it all d…]
  - +2 `meet_anni` (Tag 1, „Anni und das rote Register“) „Did not laugh“ [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"What is that bookl…]
  - +2 `meet_anni` (Tag 1, „Anni und das rote Register“) „Took her seriously“ [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"What is that bookl…]
  - -1 `meet_anni` (Tag 1, „Anni und das rote Register“) „Asked whether she writes“ [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"What is that bookl…]
  - +2 `meet_anni` (Tag 1, „Anni und das rote Register“) „Did not smile“ [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Do you play, or on…]
  - -1 `meet_anni` (Tag 1, „Anni und das rote Register“) „Said she didn't seem the type“ [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Do you play, or on…]
  - +1 `meet_anni` (Tag 1, „Anni und das rote Register“) „Asked which dogs“ [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Do you play, or on…]
  - +2 `meet_anni` (Tag 1, „Anni und das rote Register“) „Said so honestly“ [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Do you play, or on…]
  - +2 `meet_anni` (Tag 1, „Anni und das rote Register“) „Told her to ask“ [wenn nicht isle_anni_done › Option „"You could ask her how it's done."“]
  - +2 `meet_anni` (Tag 1, „Anni und das rote Register“) „Was honest at the table“ [wenn nicht isle_anni_done › Option „"She said 'noted' when I told her my hands …]
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „You gloated after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 System 50l-ladder.js „You took a ranked loss like a rival“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 Freetime anni „Remembered my question“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Did you g…]
  - -1 Freetime anni „Called me a robot“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"You know …]
  - +1 Freetime anni „Asked about the ruling, not the score“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Which rul…]
  - -1 Freetime anni „Commented on my supper“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Eaten ear…]
  - +1 Freetime anni „Held the corner“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Need a ha…]
  - -1 Freetime anni „Joked about being on her list“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"How is th…]
  - +1 Freetime anni „Took the misprint seriously“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"What's th…]
  - -1 Freetime anni „Waved the misprint away“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"What's th…]
  - +1 Freetime anni „Read page nine himself“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"'Shall' f…]
  - -1 Freetime anni „Dog-eared her copy of the Charter“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Does anyo…]
  - -1 Freetime anni „Told me to knock twice“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Just knoc…]
  - +1 Freetime anni „Offered to walk down with me“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Walk down…]
  - +1 Freetime anni „Held the reference copy open“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „Hold the h…]
  - -1 Freetime anni „Suggested I correct the copies myself“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Why not j…]
  - +1 Freetime anni „Kept the sign with me“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „Sit at the…]
  - -1 Freetime anni „Teased me about the timer“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"You're re…]
  - +1 Freetime anni „Asked how it went“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Which of …]
  - -1 Freetime anni „Teased me about blushing“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Are you b…]
  - -1 Freetime anni „Tried charm on me“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"If I ever…]
  - +1 Freetime anni „Remembered the ferry“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Bring the…]
  - -1 Freetime anni „Teased her about blushing“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Joining a…]
  - +1 Freetime anni „Asked why, not who“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Why not r…]
  - -2 Freetime anni „Used the word snitch“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Careful. …]
  - -1 Freetime anni „Called me a sheepdog“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn nicht !(s.day…]
  - +1 Freetime anni „Stayed and watched the lanterns“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn nicht !(s.day…]
  - +1 Freetime anni „Asked about her Sunday“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Do you ev…]
  - +1 Freetime anni „Said well played“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Four plac…]
  - -1 Freetime anni „Measured me against Miss Santa“ [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „"Four plac…]

### Grundhaltungen (Wissenskatalog `relBase`)

- ashton>anni +2 ab Tag 3 „friends“: The dear prefect of the second floor. He has left a rose on her rule booklet twice and been written up for both.
- georgie>anni +2 ab Tag 2 „friends“: Anni says good night properly and looks under the bed if asked.
- teobalt>anni +2 ab Tag 10 „friends“: The most reliable volunteer on the list, and the only one who fills in the form correctly.
- noor>anni -1 ab Tag 4 „rivals“: Miss Brandt is never wrong on the text and sometimes wrong on the purpose. They share the judging track and a running tally of who was righ…
- gideon>anni -2 ab Tag 5 „distrusts“: A floor monitor with a red pen and a notebook of who is in the corridor at night. Inconvenient.
- saoirse>anni -3 ab Tag 9 „enemies“: The wee policewoman. Saoirse signs the slips with a flourish and has started collecting them.
- hana>anni +2 ab Tag 4 „mentor“: She recognizes the armor: it is her own, ten sizes too stiff. She is trying to loosen it gently.
- mika>anni +1 ab Tag 13 „teammates“: The strict one from the tower names her dogs after judges. Mika thinks she is adorable and has not said so.
- anni>teobalt +2 ab Tag 10 „friends“: A man with a rota and a clean collar: she attends every volunteer day and regards him with what she has classified, correctly, as professio…
- anni>noor -1 ab Tag 4 „rivals“: The other judge of the year. Noor asks what a rule is for; Anni asks where it is written. They check each other's calls.
- anni>hana +2 ab Tag 4 „protégé“: Ms. Kirishima is what a judge should be. She has also said, twice, that a penalty is information.
- anni>mika +1 ab Tag 13 „teammates“: They play the same dogs and floor-judge the shop's Saturdays. Mika has never once been on time and never once been wrong.
- anni>gideon -2 ab Tag 5 „distrusts“: The suite two doors down keeps hours that are not in any timetable. It is in the book.
- anni>saoirse -3 ab Tag 9 „enemies“: Bare feet at a sanctioned table: forty-one entries, all ignored.
- anni>georgie +2 ab Tag 2 „friends“: She checks on the door of suite 1 every night at ten and has never missed one.
- anni>ashton -2 ab Tag 3 „distrusts“: A cad from chapter three, word for word. Six entries, mostly roses in the lift.
- anni>lucas +2 ab Tag 4 „protégé“: He countersigns her infraction slips and has quietly withdrawn eleven of them. She finds him maddening and correct.
- anni>sebastian -2 ab Tag 10 „distrusts“: The vice-president applies the rules unevenly and smiles while he does it. It is in the book, with the dates.
- anni>tavita +2 ab Tag 14 „protégé“: The head proctor withdraws a slip only after reading it, and has never once laughed at the red pen.
- anni>thandi +2 ab Tag 4 „protégé“: The junior warden reads her corridor reports all the way through. Nobody else does.
- lucas>anni +2 ab Tag 4 „mentor“: Miss Brandt knows every paragraph. He is trying, very gently, to slow down the red pen.
- sebastian>anni +2 ab Tag 10 „friends“: The one first-year who cites him to his face with the paragraph. He countersigns her slips unusually fast.
- tavita>anni +2 ab Tag 14 „mentor“: Trains the first-year proctors. He has asked Miss Brandt, mildly, to let the first one be free.
- thandi>anni +2 ab Tag 4 „mentor“: The first-year in S3 walks the corridor at ten and hands in a written report nobody asked for. Thandi reads every line.
- zeynep>anni +2 ab Tag 12 „mentor“: Brings a red pen to the scorer's table. Zeynep has lent her a black one and explained the difference.
- barnaby>anni +2 ab Tag 0 „friends“: Anni read his entire regulation book aloud to him and found two errors. He has never been happier.

Änderungen in Szenen:
- Haltung anni→tomi -1 (Offered odds on which paragraph she would cite) — `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht met_anni › Option „"He's offering four to one on…]
- Haltung anni→gideon -1 (Declined a challenger on the color of her collar) — `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- Haltung bex→anni +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→anni +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→anni +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→anni +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→anni +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→anni +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]
- Haltung bex→anni +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn !!s.flags[k] › wenn nicht !!s.vars…]

### Flags rund um Anneliese "Anni" Brandt (gesetzt → gelesen)

- `anni_list_asked` ← `meet_anni` (Tag 1, „Anni und das rote Register“) → `meet_anni` (Tag 1, „Anni und das rote Register“)
- `chal_anni_no` ← `meet_anni` (Tag 1, „Anni und das rote Register“) → nirgends gelesen
- `ding_anni_round` ← System 71-q-branden-ding.js → nirgends gelesen
- `pl2_anni` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → Logik in 47-placement-afternoon.js
- `rel_anni_noor` ← Freetime anni → nirgends gelesen
- `tomi_anni_odds` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → `meet_anni` (Tag 1, „Anni und das rote Register“)

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
