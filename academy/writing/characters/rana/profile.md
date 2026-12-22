---
id: rana
kind: profile
---

# Rana Marika — Profil

> Grundlage: Bibel `cast.CAST.rana` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Rana ist die Einzige ihres Jahrgangs, die zurückgestellt wurde, und trägt das wie einen Stein, den sie jedem zuerst an den Kopf wirft, damit niemand nah genug kommt, um freundlich zu sein. Sie ist eine wirklich gute Deckbauerin (eine eigene Cybug-Liste, die niemand so spielt) und erstarrt in genau einem Moment: beim letzten Zug einer Partie, die sie gewinnt. Sie glaubt, sie sei einfach feige; die Ursache (eine Freundin, die im Regionalfinale weinte) kennt sie selbst nicht. Wenn es um Deckbau geht, fällt die Mauer, und sie wird schnell, genau und fast glücklich, bis sie es merkt. Nachts bringt sie Commons-Erstsemestern Sequenzierung bei und würde es unter Eid leugnen.

## Stimme
- **Knapp, sarkastisch, abwehrend; unter sechs Wörtern, wenn sie in die Enge gerät.** „No.“, „Why are you?“, „Don't.“ Gegenfragen statt Antworten („"Why up here?" / "Why are you?"“, `talk_rana_post_placement`).
- **Der Fachmodus:** Bei Karten fallen die Kürzel weg, die Sätze werden lang und präzise: „Three to the top. Locust under the Ants. You want the swarm a turn early.“ – und dann der Absturz: „It's not that interesting.“ Dieses Umkippen ist ihr wichtigstes Mittel; pro Szene höchstens einmal.
- **Unterkühlte Pointen über sich:** „I'm not lonely. I'm early for nothing.“ (`talk_rana_beach`), „I can find a bungalow in the dark. … I've had practice.“ Selbstmitleid nie offen, immer als Fakt.
- **Nachnamen für alle anderen:** Inya ist „Bell“, Livvie „Thana“, Gideon „Pryce“, Tomi „Reyes“ (`talk_rana_post_placement`). Rowan ist meist „you“, gelegentlich „Vance“ (`meet_rana`). Vornamen benutzt sie praktisch nie; wenn doch, ist es ein Ereignis (Vorschlag: erst Trusted).
- **Befehle als Fürsorge:** „Go to bed.“, „Supper's at six. Mama counts. Go.“, „Don't be early.“
- **Tic (selten):** gemurmeltes „whatever“, um ein Thema zu schließen, das ihr wichtig ist; höchstens einmal je Szene. „Flat as a tabletop“ steht im Code schon zweimal als Begleitsatz (`talk_rana_day2`, `talk_rana_classes`) und ähnelt Inyas „Flat as a table“: nicht weiter verwenden.
- **Körper:** schneidet dieselben drei Karten nach oben (`rana_x_cuts_three`), kaut Nägel bei fremden Spielen, nie bei eigenen; sitzt mit dem Rücken zur Wand, ganz am Ende von allem (Treppe, Sand, Holzstamm).
- **Sagt NIE:** „thank you“ ohne Abzug („Thanks. I'd worked that out last year.“), „I'm scared“, „I choke“, Priyas Namen von sich aus, Santángels Namen mit Respekt, „next time“, „it's fine“. Sie tröstet nie mit Worten, sie schiebt Cracker hin.

## Dialogproben
1. Begrüßung Stranger: "You're in my end of the beach." A pause. "It's a big beach. Go and find your own end."
2. Begrüßung Friendly: "You. Sit, if you're sitting. Don't talk, if you're talking."
3. Begrüßung Friend: "There's coffee. It's mine. There's a second cup, which isn't anybody's, so it's not a favor."
4. Begrüßung Trusted: "Vance." Just the name, as if that settled something. "Cut me a hand. I want to see what you'd keep."
5. Ärger: "You held back. Turn six, you had the line and you walked round it. If you do that again I'll stop testing with you."
6. Verlegenheit: "That's — a good line. Yours. Not mine. Stop looking at me like I said something nice."
7. Freude (Fachmodus): "It went off a turn early. The whole swarm, turn four, and nobody saw it coming because nobody plays it like that." She stops. "Whatever. It worked."
8. Über ihr Deck: "Every Cybug in there is cheap and stupid on its own. That's the point. Nothing in that deck needs to be clever except me."
9. Über Rowans Deck: "Storm decks win when the other person panics. I don't panic. I just stop. It's different."
10. Wenn Rowan vom Nachhilfe-Tisch weiß (`rana_5`): "If those two kids ask you anything, you don't know me, you don't know the Ants, and you've never been in Mama's kitchen after ten."
11. Wenn Rowan vom Erstarren weiß (`rana_x_freezes`): "Don't watch my hand. Watch the board. If you watch my hand it knows."
12. Über die Tafel: "Up four. Four's a number. Write it down somewhere I can't see it."

## Geheimnisse
- **Das Erstarren (`rana_x_freezes`, möglich ab Tag 1; tief: `rana_secret`):** Rowan kann es gesehen haben (Placement gegen Inya, Zug sieben) und weiß, dass es nur passiert, „when somebody who matters is watching“ (`rana_x_watched_hands`). Die Ursache (Regionalfinale mit siebzehn, die Freundin weinte) kennt Rana selbst nicht; **in Akt 1 nicht erzählen**, auch nicht von anderen. Bibel `rana_e3` (Tag 89–91) ist die erste Szene, in der sie es laut sagt.
- **Vier verlorene Finals (`rana_8`, offen):** Bibel: „A long Night at the trial dome once she is Close.“ Frühestens Trusted, Woche 4, und nur die Zahl, nicht die Ursache.
- **Die Schublade mit Zweitplatz-Tokens (`rana_2`, offen):** Bibel: Mama erwähnt sie, oder wer beim Einzug half. Kann in Woche 2/3 von Mama oder Inya kommen (Inya redet durch das Laken).
- **Die Apotheke (`rana_6`, offen):** Eltern Samir und Hala Marika, Apotheker; zweite Gnadenfrist; Schwester Silver ist auf ihrer Seite. Bibel-Weg: ein Telefonat am Commons-Strand, mitgehört. Ab Friend als Szene, nie als Erzählung von ihr.
- **Der Rare-Schal (`rana_7`, offen):** „not finished with it“. Nur, wenn sie aufgehört hat, ihn anzufauchen (Friend). Achtung Hitze: auf der Insel trägt sie ihn nicht, sie hat ihn (Vorschlag) über das Kopfende hinter dem Laken gehängt.
- **Priya (`rana_dislike_3`, offen):** Ex-Mitbewohnerin, Battle-Team-Reserve-Anstecknadel. Wer die Nadel erwähnt, verliert sie für den Tag (−2).
- **Kenji (Bibel crush):** zeigt sich nur darin, dass sie zu genau einer Sache pünktlich ist und seine Liste stundenlang kritisiert. Nie aussprechen, nie Rowan davon erzählen lassen.
- **Cybugs nach Leuten benannt (Bibel, privater Witz):** einer heißt nach Brant; einer nach Rowan wäre eine Beförderung. Ab Friend darf Rowan einen Namen auf einer Hülle sehen; ab Trusted (Vorschlag) seinen.
- **Wer was weiß:** Livvie (die Tabelle im Schrank ist ihr Gegenstück: beide sagen nichts), Kenji und Ophelia (ihr alter Jahrgang), Dmitri ab Tag 8 („awake when she is“), Mama (die Schublade).

## Wünsche und Ängste
- **Will:** einen Pokal mit ihrem Namen, gewonnen, indem sie es zu Ende bringt; als Spielerin ernst genommen werden, nicht getröstet; dass jemand mit ihr streitet und einmal recht hat. Klein: leere Tische vor dem ersten Spiel, schwarzer Kaffee, Salzcracker, Stille ohne Mitleid, Revanchen noch am selben Abend („Tomorrow's cheating.“).
- **Fürchtet:** genau das zu sein, was die Tafel sagt („the one who could not“); bemitleidet zu werden; Santángels Unterschrift. Kleiner: dass jemand ihre Nachhilfe verrät, dass jemand sie gewinnen lässt.
- **Wie es sich zeigt:** Angst macht sie kürzer und schärfer, nicht lauter. Wenn sie gar nichts mehr sagt und nur noch schneidet, ist es ernst.

## Stärken und Schwächen
- **Stärken:** liest Spiele aus dreißig Fuß (Kartenrücken, Ellbogen, Hände: `rana_x_reads_games`, `rana_x_reads_hands`), erfinderische Deckbauerin, geduldige Lehrerin um Mitternacht, loyal zur Reihe, ehrlich bis zur Härte, gibt nie auf (sie ist zurückgekommen).
- **Schwächen:** das Erstarren am Matchball; beißt zuerst, damit keiner freundlich wird; nimmt Hilfe nur, wenn sie wie Streit aussieht; erträgt keine ungefragten Ratschläge am Matchball (`rana_dislike_6`); verwechselt Rückzug mit Stärke.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Er ist der „Wildcard“, gegen den ihre Placement-Bilanz kippte. Sie schickt ihn weg, lässt ihn aber sitzen, wenn er still ist. Lage nur als Befehl („Board goes at quarter to eight.“). Optionen: still dazusetzen, nach dem Deck fragen, nach dem Cut; Fehlgriffe: „only the placements“, Mitleid, „cute when grumpy“, Coach-Vorschlag.
- **Friendly (26–50):** Er darf auf ihrer Stufe sitzen; sie kritisiert seine Züge ungebeten und genau („Your turn-four line is greedy.“), lässt sich auf Testspiele „not ranked“ ein, schiebt Cracker hin. Neue Optionen: eine Karte für sie testen, ihr widersprechen und einmal recht haben, Nachhilfe-Geheimnis wahren.
- **Friend (51–75):** Sie wartet auf ihn, ohne es zuzugeben (ein zweiter Becher, „which isn't anybody's“). Fachgespräche werden lang; Persönliches nur in Splittern: das Telefonat nach Hause, Silver, der Schal, der Name auf einer Hülle. Optionen: sie nach dem Erstarren fragen, **ohne** Lösung anzubieten (Bibel `rana_e3`-Muster), mit ihr nach einem Verlust bleiben, ihre Testpartie ehrlich gewinnen (Bibel `rana_e2`).
- **Trusted (76–100):** bis Tag 21 knapp erreichbar (`state.js`: Spanne bis 88). Sie nennt ihn „Vance“ wie ein Urteil, lässt ihn ihre Liste mitbauen und sagt einen Satz über die vier Finals (nur die Zahl). Kein Trost, kein Kuss in Akt 1 (`romanceLater`, Bibel-Route langsam, Kuss erst `rana_e3`).

## Wissenstore
- **`rana_5` (Nachhilfe in Mamas Küche; Flag `rana_tutor_known`):** Weiß er es und hat nichts gesagt: Woche 2/3 eine Zeile Anerkennung („You didn't say anything. I noticed. Don't make it a thing.“), ab Friend darf er zuhören. Weiß er es nicht: sie ist abends „nicht da“; Nachhilfe-Kinder als Kulisse in der Küche.
- **`rana_x_freezes` / `rana_x_watched_hands`:** Weiß er es: Testspiel-Zeilen, in denen sie ihn bittet, nicht auf ihre Hand zu sehen; Fehlgriff „Your hands are fine in practice, so —“ (−2). Weiß er es nicht: nur der Erzähler sieht die Hand stocken, keine Erklärung.
- **`rana_4` (eigene Cybug-Liste):** Weiß er es: Fachmodus jederzeit abrufbar, Testkarten auf der Hülle mit ihrer Handschrift. Weiß er es nicht: sie nennt nur „Debug Mode“ und schweigt.
- **`rana_x_blames_santangel` (`pl_rana_santangel`):** Weiß er es: jede Santángel-Erwähnung kostet; er bekommt nie die respektvolle Fehlgriff-Option ohne Folge. Weiß er es nicht: die bestehende Fehlgriff-Option in `talk_rana_town` bleibt die Art, es zu lernen.
- **`rana_6` / `rana_secret` (tief):** nur ab Friend über das mitgehörte Telefonat; die Ursache des Erstarrens nie in Akt 1.

## Kontinuität
**Nie wiederholen (schon erzählt):**
- „Rana. Bungalow three. That's all you get.“; „No. Why are you sitting here.“; „I've been a word on a list.“ (`meet_rana`); Abels Witz Nr. 4 („Only the once“).
- Nieten: „Four millimeters apart. An awl, and the back of a spoon“; „Nobody said it had to be *plain*.“
- Laken ums Bett („It's not a wall. It's a sheet.“); Inya redete zehn Minuten über Kaninchen mit ihrem Laken.
- „Repeating year“ von Ms. Kirishima vorgelesen; Santángel stand vier Minuten in der Tür; Formular unterschrieben.
- Placement: gegen Rowan (Runde 1, Locust), Inya (Hand erstarrte Zug sieben), Reyes; „At least yours does it before. Mine waits till it matters.“ (`pl_rana_hands`).
- Leere Terraces am ersten Tag, Flasche Kaffee, Salzcracker; „Coffee's mine. Crackers aren't.“
- „Coaching is for people who've stopped. … I haven't stopped.“ (`talk_rana_evening1`); Clubs haben „biscuits, not trophies“.
- Muschel am Feuer weitergegeben, „Nothing true.“; Planke „Cold. Correct.“ über Gideon.
- Schwarze Hüllen im Sleeve and Binder, halbe Einkaufsliste für „Bell“; Beach Day allein auf der leeren Reihe, Stelzen knarren.
- Erster Wochenzettel: neun hoch; letztes Jahr zwanzig hoch in Woche zwei, dann Stillstand. Testspiel „Thursday. Terraces. Not my idea.“

**Feste Details:** Bungalow 3 (Bett hinter einem Laken; Mitbewohnerinnen Inya und Livvie), sitzt am Westende der Bucht auf dem letzten flachen schwarzen Felsen, abends am dunklen Ende des Sandes, nachts an Mamas langer Tafel (Nachhilfe). Deck „Debug Mode“: Cybug LOCUST (Hülle an einer Ecke weiß gescheuert), ANTS; Sequenzierung „Ants first“. Kaffee schwarz aus Stahlflasche. Kennt Rowans Storm-Deck vom Online-Ladder (sicher, `supper_call`).

**Entscheidungs-Flags, auf die künftiger Text reagieren MUSS:**
- `placement_rana_won` (Rowan schlug sie in Runde 1; sie fragt nach dem Locust-Halten) bzw. Niederlage; bisher **von niemandem gelesen** außer in Tag-1-Zeilen über `s.duels`.
- `rana_pressed` ohne `rana_apologised` (er hat sie an Bord gedrängt; kühl, bis er sich knapp entschuldigt), `rana_left_first`.
- `pl_rana_santangel`, `pl_rana_hands` (er zeigte ihr seine zitternde Hand), `pl_rana_build`, `pl_locust_back` (er gab ihr den Locust zurück).
- `rana_tutor_known` (er hat die Nachhilfe gesehen).
- `supper_with_rana` („Nineteen. You actually counted.“).
- Aff-Fehlgriffe „Asked about last year anyway“ (Woche 2) und „Gave me advice I didn't ask for“: danach in Woche 2 kein zweites Angebot zum Testen.

**Gesetzt, aber von niemandem gelesen (Anknüpfungspunkte):** `placement_rana_won`, `rana_apologised`, `pl_rana_hands`, `pl_rana_build`, `pl_rana_santangel`, `pl_nathan_rana` (Rowan brachte Nathan bei, ihren Namen zu sagen), `rana_deck_talk`, `chal_rana_no`, `deck_skipped_rana`, `fd_rev_rana`, `rel_inya_rana`, `rel_livvie_rana`.

**Practice Night (Tag 16, `cup_practice`):** Nathan nennt den Cup fröhlich ihren zweiten („Say it again.“), sie testet allein auf der obersten Terrasse (`rana_x_second_cup_snap`). `vars.cp_rana`: duel (Haltespiel, fünf Züge), sit (Cracker), cup (−1). Allein schließt ihre Hand ohne Stocken (`rana_x_finishes_alone`, gelesen in RANA am Cup-Tag). Am Sonntag danach sagt sie Rowan, wo Bell ist (`cupwk_row`).
- **Quest „Under the Bunk“ (Inya):** Bestätigt in Mamas Küche nur „And she's up at five.“; beim Einzug in den Auslauf „Whatever. I've got Tuesdays.“ mit dem Wassernapf in der Hand. Dienstag auf der Rota, Haken in schwarzem Filzstift.
- **Quest „Two Columns“ (Livvie):** Gibt in Mamas Dose; setzt ihren Namen für Livvies Postanweisung („Thana's? … Fine.“) oder sagt, Thana solle selbst fragen. Meldet Livvies Ohnmacht am Zeichentisch als Erste: „Camille says two days. Thana says one. Camille's winning.“

## Beziehungen
- **Inya („Bell“):** redet durch das Laken; Rana antwortet ab etwa Woche 3 (Bibel). Rana kauft ihr die halbe Einkaufsliste, damit Inya sich beschweren kann, und zieht Inyas Pfeil auf dem Wochenzettel absichtlich schief zurück. Sie mag Inya, weil Inya nicht absichtlich verlieren kann.
- **Livvie („Thana“):** legt Cracker „aus Versehen“ aufs Bett, sagt nie etwas über die Tabelle; respektiert, dass Livvie später arbeitet, als Rana schmollt.
- **Nathan:** las ihre Schande laut von der Tafel; nicht vergeben, obwohl sie weiß, dass er nichts meinte. Hat Rowan ihm „Her name's Rana“ beigebracht (`pl_nathan_rana`), sagt Nathan es seitdem richtig (Anknüpfung).
- **Kenji, Ophelia (alter Jahrgang):** Kenji spielt nachts mit ihr wie mit einer Gleichen (Crush, nie aussprechen); Ophelia macht keine Witze, das ist erholsam.
- **Priya:** bekam die Teamnadel, Rana den grauen Kragen; kein Gespräch, kein Stuhl im selben Raum.
- **Santángel:** unterschrieb das Formular; „Don't say his name in here.“
- **Brant:** nennt sie „Oh-for-a-year“; ein Cybug heißt nach ihm.
- **Dmitri (ab Tag 8):** der einzige, der wach ist, wenn sie es ist, und nicht nach letztem Jahr fragt.
- **Georgie:** respektiert sie dafür, „sorry“ zu sagen und trotzdem weiterzuspielen (`rana_x_respects_georgie`).
- **Baylee:** +1 seit Tag 1, weil er Nathan bremste.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 20 J. · **weiblich (she/her)** · CP · commons B3 · Deck „Debug Mode (Cybugs)“ · nicht romanceable

### Auftritte in erzählten Szenen (29)

- Tag 1 08:00 · `meet_rana` (character/optional, 109 Zeilen) — Oben an der Eisentreppe vor dem Steuerhaus sitzt eine Blonde mit zwei Zöpfen und roten Schleifen, sagt „No.“ bevor Rowan etwas fragt, und lässt ihn – wenn er n…
- Tag 1 08:00 · `answer_rana` (character/optional, 13 Zeilen) — Unterszene von `meet_rana`: Fragt Rowan Rana vorsichtig, was sie spielt („I'm not asking for a game“), nennt sie widerwillig Debug Mode. Rowan zählt die Cybugs…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 7 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 13:30 · `placement_call` (spine/mandatory, 7 Zeilen) — Um halb zwei werden alle 38 First-Years gleichzeitig zu den Placements gerufen: drei Runden Schweizer System an zwanzig Tischen in zwei Domes. Rowan spielt am …
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 14 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 9 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 18:00 · `supper_call` (spine/mandatory, 6 Zeilen) — Um sechs ruft Mama Odalys die Commons zum ersten Abendessen. Alle stellen sich mit Bungalow, Namen und „one true thing“ vor, Freddie kommt aus dem Tower dazu, …
- Tag 3 07:10 · `bf_3` (frame/mandatory, 3 Zeilen) — Der Morgen nach der Rallye: Mama Odalys füttert fast alle Commons, die Rallye-Tafel hängt an der Schranktür, Tomi und Nathan rechnen ab, Freddie kommt als Besu…
- Tag 3 11:15 · `lunch_3_tables` (frame/branch, 6 Zeilen) — Je nach Platz erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan und Baylee gibt es ein Gericht-Turnier und das Versprechen, alles vom Feuer zu erzählen. A…
- Tag 4 11:15 · `lunch_4_tables` (frame/branch, 3 Zeilen) — Bei Nathan und Baylee wird die Feuerregel geprüft: Hat Rowan am Vortag „alles“ versprochen, fordert Nathan es ein. Bei der Kandidatin aus Truth or Dare (oder o…
- Tag 5 11:15 · `lunch_5_tables` (frame/branch, 7 Zeilen) — Bei Nathan und Baylee geht es um die Hausaufgabe (eine Karte fragen, warum man sie liebt) und um Baylees Unbehagen am Wasser. Bei der Partnerin des Mixers (ode…
- Tag 16 19:00 · `cup_practice` (side/optional, 9 Zeilen) — Nach der Anmeldung testet die ganze Klasse auf den Terraces: Rowan spielt ein echtes Testduell gegen Inya, Baylee, Noor, Sunny oder Ashton und schaut danach je…
- Tag 21–22 09:00 · `cupwk_row` (side/optional, 4 Zeilen) — Am Sonntag nach dem Cup liegt Gebäck „FOR MISS KABOOM“ auf Inyas Stufe; Hedda und Tobias fühlen sich belogen, Nathan zählt ihre Ranked-Niederlagen. Rowan bezie…
- Tag 29–57 10:30 · `q_livvie_faint` (side/skippable, 3 Zeilen) — Hat bis Questtag 5 niemand für Livvies Essen gesorgt (Mama, Rafa oder zweimal Rowans „I made too much“), fällt sie am ersten passenden Morgen von Questtag 6 bi…
- Kurzauftritte (1–2 Zeilen): `pl_r3_watch`, `pl_r3_opponents`, `day2_morning`, `or_tour_stations`, `or_lunch_tables`, `or_tour_commons_talks`, `bf_4`, `bf_5`, `bf_round`, `q_inya_roomies`, `q_inya_hutch`, `inya_bday_cake`, `cup_watch`, `cup_r2`, `cup_r3`

### Kennenlernen (`met_rana`)

- **Sicher** kennengelernt in: `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“). Ab dann stellt sich Rana Marika **nie wieder vor**.
- Möglich auch in: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), Freetime rana

### Was Rowan über Rana Marika erfahren kann (69 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `rana_habit` [habit] a muttered 'whatever' to close a subject she cares about — *möglich*: `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [wenn !(met_rana) › wenn !met_rana]; `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Sieg]; `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Niederlage]; `answer_rana` (Tag 1, „Rana nennt ihr Deck“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [über isle_rana › wenn nicht isle_rana_done › wenn CHAL_PRE(s) && !!s.flags["met…]; +6
- `rana_x_anime` [hobby] She watched the shogi anime twice during the bad month after she was held back, and will deny it with her whole chest. — **offen**
- `rana_x_bitten_nails` [body] Her black nail polish is chipped from biting. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana]
- `rana_x_blames_santangel` [relation] She resents Prof. Santángel, who signed the form that held her back a year. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_rana_done › Option „Sit down on the curb, a few feet away, and s…]
- `rana_x_cuts_three` [tic] When she is upset she cuts the same three cards to the top of her deck, over and over. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_rana_done]
- `rana_x_dorm` [history] She lives in Bungalow 3 in the Commons, with Inya and Livvie. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Everybody's sti…]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Everybody else …]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht isle_rana_done › wenn nicht placement_done]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht isle_rana_done › wenn placement_done]; +5
- `rana_x_hung_sheet` [habit] She has hung a sheet round her bed in Bungalow 3 to shut her roommates out. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht isle_rana_done › wenn nicht placement_done]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht isle_rana_done › wenn placement_done]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_inya_seen › Option „"You share a bungalow with Rana, don't you?"“]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_inya_seen]; Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `rana_x_inya_errands` [relation] She buys Inya's shopping in town (half of it) so that Inya can complain to her; she likes it more than she shows. — *möglich*: Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `rana_x_knew_storm_deck` [history] She knew Best_Tarleinn's Storm deck from the online ladder before she knew his face. — *möglich*: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rana_x_knows_abel_jokes` [history] She knows the ferry captain's jokes by heart, pauses included. — *möglich*: `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“) [über ferry_abel › wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && ha…]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first]
- `rana_x_last_year_stall` [history] Last year she was up twenty places by the second week, and then she stopped climbing. — *möglich*: Freetime rana [wenn nicht s.minutes >= 1200 && s.day >= 3 › wenn nicht !!s.flags[SEEN(id, e)] …]
- `rana_x_reads_games` [skill] She can read a game from thirty feet away, off the backs of the cards and the way the players hold their elbows. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „Sit quietly, and…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [Option „Next to Rana, who is sitting alone.“ › wenn !!(s.flags || {})["met_" + …]
- `rana_x_reads_hands` [skill] She reads a player's hand, not the board: from across the fair she can tell he is holding Gold for a Reaction he hasn't got. — *möglich*: Freetime rana [wenn nicht s.minutes >= 1200 && s.day >= 3 › wenn nicht !!s.flags[SEEN(id, e)] …]
- `rana_x_replays_losses` [habit] She replays every lost game the same night, every turn. — *möglich*: Freetime priya [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen] › wenn PLACEMENT(…]
- `rana_x_seen_island_before` [history, tief] She has seen the island before, last year, and will not say why. — *möglich*: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the middle of …]
- `rana_x_sheet_wall` [habit] She has walled off her bed in Bungalow 3 with a sheet hung from the rafters. — *möglich*: `row_boardwalk` (Tag 1, „Spaziergang über die Bungalow-Reihe“); Freetime teobalt [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `rana_x_sits_apart` [habit] At the Commons table she sits with her back to the wall, and nobody dares take the seats beside her. — *möglich*: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „At the far end, by the scowl.“]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht isle_rana_done › wenn nicht placement_done › Option „"You found the …]
- `rana_x_studded_collar` [skill] She set the silver studs on her gray collar herself, four millimeters apart, with an awl and a spoon. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Those studs on …]
- `rana_x_was_rare` [history] Last year she wore the blue collar of Rare Hall. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_rana_done › Option „"What stops it?"“]
- `rana_x_word_on_list` [history, tief] She says she has been 'a word on a list' herself, and will not say which. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first]
- `rana_1` [trait] She is the only student of last year's intake who was held back. — **sicher**: `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht isle_rana_done › wenn placement_done]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_rana_done › Option „Sit down on the curb, a few feet away, and s…]; Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime ophelia [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen]]
- `rana_2` [trait] She has not won a single sanctioned event, and has a drawer of second-place tokens she will not throw away. — **offen**
- `rana_3` [trait] She bites her nails during other people's matches, not her own. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „Sit quietly, and…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_rana_done]; Freetime rana [wenn nicht s.minutes >= 1200 && s.day >= 3 › wenn nicht !!s.flags[SEEN(id, e)] …]
- `rana_4` [trait] Her Cybug list is entirely her own build and nobody on the ladder runs it the same way. — *möglich*: `answer_rana` (Tag 1, „Rana nennt ihr Deck“) [Option „Say what you know about the deck, quietly.“]; `answer_rana` (Tag 1, „Rana nennt ihr Deck“) [Option „"It sounds interesting to me. Which one do people walk into most?"“]; `pl_find_locust` (Tag 1, „Ranas Locust auf dem Teppich“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_rana_done › Option „"The Locust line was good. You set it up two…]; Freetime rana [wenn s.day % 2 === 1]; +2
- `rana_5` [trait] She tutors Commons first-years in sequencing at night and tells them to keep quiet about it. — *möglich*: Freetime rana [wenn s.minutes >= 1200 && s.day >= 3]
- `rana_6` [trait] Her parents run a pharmacy back home and wanted a pharmacist; her little sister Silver is on her side. — **offen**
- `rana_7` [trait] She wears her old Rare scarf because, she says, she has not finished with it. — **offen**
- `rana_8` [trait] She has lost four finals from winning positions, and can recite the exact turn each time. — **offen**
- `rana_9` [trait] She would rather be hated than pitied, and has arranged things accordingly. — **offen**
- `rana_x_finishes_alone` [trait] When nothing counts her hand never stops: at Practice Night, on the top terrace, she closed out a lethal turn without a pause. It only stops when somebody is watching. — *möglich*: `cup_practice` (Tag 16, „Practice Night“) [wenn V(s)[k] === v]
- `rana_x_watched_hands` [trait] Her hands only give her away when somebody who matters is watching; in practice they never do anything. — *möglich*: Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `rana_x_announced_repeating` [event] At the placements her name was read out with 'repeating year' after it. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_rana_done › Option „Sit down on the curb, a few feet away, and s…]; Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `rana_x_cup_match_point` [event] In round three of the Freshman Cup she had Freya at match point with lethal in hand, and her hand stalled over the card in front of the whole rail. — *möglich*: `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“); `cup_watch` (Tag 19, „Cup von außen“)
- `rana_x_hand_froze` [event] In her placement game against Inya her hand froze over a winning line on turn seven. — *möglich*: `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_rana_done]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_inya_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „"Standings?"“]
- `rana_x_inya_practice` [event] She knows Inya has been in the Practicum rooms at six every morning since Tuesday, and says Inya is not nervous, only early for nothing. — *möglich*: `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) [über lt5_love › wenn ROUTE(s) === id]
- `rana_x_passed_shell` [event] At the Bonfire Mixer she passed the talking shell without telling a story. — *möglich*: `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“); Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `rana_x_placement` [event] In the placements she lost to Inya and beat Tomi; her record turned on her first game, against Rowan. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn s.duels["placement_rana"] === "won"]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn !R1W(s)]; `pl_final` (Tag 1, „Rangkarten“) [wenn s.duels["placement_rana"] === "won"]; `pl_final` (Tag 1, „Rangkarten“) [wenn s.duels["placement_rana"] !== "won"]; +1
- `rana_x_placement_r2` [event] She lost to Inya in her second placement game. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) !== "p1" && !!PL_GAME(s, "rana", 2) && PL_GAME(s, "rana", 2).won …]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_rana_done]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_inya_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „"Standings?"“]
- `rana_x_salt_for_inya` [event] At the first supper Mama made her pass the salt to Inya, in front of everyone. — *möglich*: Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `rana_x_second_cup_snap` [event] At Practice Night Nathan cheerfully called the Freshman Cup her second. She said 'Say it again', took her deck up to the empty top terrace and tested alone. — *möglich*: `cup_practice` (Tag 16, „Practice Night“)
- `rana_x_week1_rise` [event] On the first weekly sheet she went up nine places. — *möglich*: Freetime rana [wenn nicht s.minutes >= 1200 && s.day >= 3 › wenn nicht !!s.flags[SEEN(id, e)] …]; Freetime kenji [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen]]
- `rana_x_no_circles` [opinion] She does not go to circles, 'people looking at each other in a ring on purpose', and said so when asked to Fiona's Truth or Dare. — *möglich*: `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) [Option „"Come anyway. Nobody has to say a word."“]; `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) [Option „"Fair enough."“]
- `rana_x_no_clubs` [opinion] She joined four clubs last year and none this year: clubs have biscuits, not trophies. — *möglich*: Freetime rana [wenn nicht s.minutes >= 1200 && s.day >= 3 › wenn nicht !!s.flags[SEEN(id, e)] …]
- `rana_x_no_game_before` [opinion] She will not play anybody before a placement: you take that game in with you. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [über isle_rana › wenn nicht isle_rana_done › wenn CHAL_PRE(s) && !!s.flags["met…]
- `rana_x_respects_georgie` [opinion] She respects Georgie Santa for saying sorry and not stopping. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_rana_done › Option „Sit down beside her and watch.“]
- `rana_x_trusts_dice` [opinion] She likes dice because they have never once gone easy on anyone. — **offen**
- `rana_want` [want, tief] One trophy with her name on it, won by finishing the job. — *möglich*: Freetime rana [wenn nicht s.minutes >= 1200 && s.day >= 3 › wenn nicht !!s.flags[SEEN(id, e)] …]
- `rana_x_far_away` [want, tief] She likes the island because it is far away from everything. — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Everybody's sti…]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Everybody else …]
- `rana_fear` [fear, tief] That she is exactly what the noticeboard says: the one who could not. — **offen**
- `rana_x_freezes` [fear, tief] Her hand sometimes freezes over a winning play, exactly when it matters. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_rana_done]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_rana_done › Option „Hold up your own hand. It is shaking.“]
- `rana_like_1` [like] Being argued with as an equal — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_rana_done › Option „"What should I have done on turn four?"“ › w…]
- `rana_like_2` [like] Specific, technical praise of a build or a line — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Those studs on …]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_rana_done › Option „"The Locust line was good. You set it up two…]
- `rana_like_3` [like] Being asked to test a deck — *möglich*: Freetime rana [wenn s.day % 2 === 0]; Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `rana_like_4` [like] People who do not flinch when she snaps — **offen**
- `rana_like_5` [like] Black coffee, salt snacks, late hours — *möglich*: Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `rana_like_6` [like] Loyalty to the Commons — **offen**
- `rana_like_7` [like] Rematches — *möglich*: Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `rana_like_8` [like] Silence that is not pity — *möglich*: `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › Option „Sit down on the stair, two steps below her, and s…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_rana_done › Option „Sit down on the curb, a few feet away, and s…]; Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `rana_x_unplayed_tables` [like] She likes the tables before anybody has played on them, and sits up on the empty Duel Terraces on the first day. — *möglich*: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) [Option „Go and sit across from Rana, and say nothing.“]; Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `rana_dislike_1` [dislike] Pity, pep talks, 'you'll get it next time' — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_rana_done › Option „"Are you all right?"“]; Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime rana [wenn nicht s.minutes >= 1200 && s.day >= 3 › wenn nicht !!s.flags[SEEN(id, e)] …]
- `rana_dislike_2` [dislike] Being let win — *möglich*: Freetime rana [wenn nicht s.minutes >= 1200 && s.day >= 3 › wenn nicht !!s.flags[SEEN(id, e)] …]
- `rana_dislike_3` [dislike] Anyone mentioning Priya's team pin — **offen**
- `rana_dislike_4` [dislike] Santángel's name said with respect — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_rana_done]; Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `rana_dislike_5` [dislike] Being called 'cute when angry' — *möglich*: Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `rana_dislike_6` [dislike] Unasked advice at match point — *möglich*: Freetime rana [wenn nicht s.minutes >= 1200 && s.day >= 3 › wenn nicht !!s.flags[SEEN(id, e)] …]
- `rana_dislike_7` [dislike] Bullies — **offen**
- `rana_secret` [secret, tief] Rana is the eldest daughter of Samir and Hala Marika, pharmacists in a busy suburb back home who gave her one year 'to get this out of her system' and have now, grimly, given a second. She is a genuinely excellent deck-builder — careful, inventive, the kind of player who finds the line nobody else saw — and she chokes at match point. Not nerves in general: specifically the last decision of a game she is winning. Her hand physically stalls; she takes the safe line, the wrong line, any line that is not the one that ends it. It began in a regional final at seventeen when she made a winning play, her opponent (a friend) burst into tears, and Rana felt like a thief. Some part of her has refused to finish people off ever since. She does not know this is the cause; she thinks she is simply a coward. Four finals lost from ahead. Held back by Santángel's signature 'for her own good'; demoted from Rare, where her best friend and ex-roommate Priya Raman went on to a Battle Team reserve pin. The bad temper is shame wearing armor: if she bites first, nobody gets close enough to be kind, and kindness is what she cannot stand. Contradiction: she tutors frightened first-years at midnight, patiently, and would deny it under oath. Private joke: she names her Cybugs after people who annoyed her that week; if there is ever one called Rowan it is a promotion.
Route: slow. She has to be argued with, not soothed; respected as a player before anything else; and eventually helped — not told — to see what actually happens at match point. The Island Open (Days 124–126) is her last chance under the school's rules: no sanctioned win by the end of Term 2 means she is out. With the choke understood she can win it; if she does it with Rowan in the top row it is the best scene in her route.
Dark turn: she despised Brant and still goes pale when he is taken. She understands, earlier than most, that a Charter Duel with the Visitor is 'a final you cannot afford to choke in', and it terrifies and fascinates her. In a bad timeline she challenges the Visitor herself after losing the Open, staking her own memories to win back someone else's, having nothing left to lose. In a good one she is the person who, when it counts, makes the last, ugly, necessary play without flinching. — **offen**
- `rana_deck` [deck] Plays Debug Mode (Cybugs). — *möglich*: `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Sieg]; `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Niederlage]
- `rana_x_locust` [deck] Her deck is built around one sleeved Cybug LOCUST, scuffed white at one corner. — *möglich*: `pl_find_locust` (Tag 1, „Ranas Locust auf dem Teppich“)

### Was Rana Marika über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first]; +1
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Those…]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan Vance. Seven. I'm — happy to be here."“]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Every…]
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Option „"My hands shake. It will pass once the first card goes down."“]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht isle_rana_done › wenn placement_done › Option „"It wasn't …]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_rana_done › Option „Hold up your own hand. It is shaki…]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — **sicher** `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“)
- `rowan_deck` Plays Gather That Storm!. — **sicher** `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); `answer_rana` (Tag 1, „Rana nennt ihr Deck“) [Option „"Storm. Online, mostly."“]
- `rowan_x_beat_rana` He beat Rana Marika in the first round of the placements. — `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Sieg]
- `rowan_x_lost_to_rana` He lost to Rana Marika in the first round of the placements. — `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) [Niederlage]
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — **sicher** `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“)
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan. I fold sheets. Aunt Dee's laundromat."“]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rowan_x_counts_things` He counts things when he is nervous: seats, steps, cards. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „At the far end, by the scowl.“]
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `answer_rana` (Tag 1, „Rana nennt ihr Deck“) [Option „Say what you know about the deck, quietly.“]; `answer_rana` (Tag 1, „Rana nennt ihr Deck“) [Option „"It sounds interesting to me. Which one do people walk into m…]
- `rowan_x_plays_online` He knows most decks from playing against them online, never from across a real table. — `answer_rana` (Tag 1, „Rana nennt ihr Deck“) [Option „"Storm. Online, mostly."“]
- `rowan_x_covered_branden` He backed up Branden's lifebuoy 'exercise' in front of the captain: eleven seconds, he said. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]
- `rowan_x_photographed_pippa` He took Pippa's own photograph with her camera as the island arrived. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_door` After Freya's First Friday he let a very drunk Freya pull him to her door, past her own rule; Hedda and her t… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("rana", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (86):
  - +2 `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) „Respected the game“ [Sieg]
  - +1 `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) „Won without gloating“ [Niederlage]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Didn't push“ [wenn nicht met_rana › Option „Sit down on the stair, two steps below her, and s…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked something small“ [wenn nicht met_rana › Option „Sit down on the stair, two steps below her, and s…]
  - +3 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Said nothing at all“ [wenn nicht met_rana › Option „Sit down on the stair, two steps below her, and s…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Stayed anyway“ [wenn nicht met_rana › Option „"I'm Rowan. I don't mean to bother you. What's yo…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked where to be alone“ [wenn nicht met_rana › Option „"I'm Rowan. I don't mean to bother you. What's yo…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Went when told“ [wenn nicht met_rana › Option „"I'm Rowan. I don't mean to bother you. What's yo…]
  - -2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Pushed“ [wenn nicht met_rana › Option „"Why are you sitting all the way out here by your…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Backed off“ [wenn nicht met_rana › Option „"Why are you sitting all the way out here by your…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Noticed, and let it lie“ [wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first › Option „Say …]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Thanked her plainly“ [wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first › Option „"Tha…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Left it shut“ [wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first › Option „Nod,…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Apologized without a speech“ [wenn met_rana › wenn nicht !rana_pressed › Option „"I asked something that wasn…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked what she was looking for“ [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „Sit with her for…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Stayed, and said nothing“ [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „Sit with her for…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked what she saw“ [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „Sit quietly, and…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Stayed, and said nothing“ [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „Sit quietly, and…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked the real question“ [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Everybody's sti…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Gave her something to say“ [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Everybody's sti…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Gave her something to say“ [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Everybody else …]
  - +3 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Praised the work, exactly“ [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Those studs on …]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked about the rule“ [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Those studs on …]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Didn't flinch“ [wenn nicht chat_rana_1 && chat_rana_2 && chat_rana_3 › Option „"Those studs on …]
  - +1 `answer_rana` (Tag 1, „Rana nennt ihr Deck“) „Asked, and didn't push“
  - +2 `answer_rana` (Tag 1, „Rana nennt ihr Deck“) „Read the names“ [Option „Say what you know about the deck, quietly.“]
  - +1 `answer_rana` (Tag 1, „Rana nennt ihr Deck“) „Asked the right question“ [Option „"It sounds interesting to me. Which one do people walk into most?"“]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Asked about the sheet“ [wenn nicht isle_rana_done › wenn nicht placement_done › Option „"Does the sheet…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Took the next rock“ [wenn nicht isle_rana_done › wenn nicht placement_done › Option „Sit down on the…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Talked about the line“ [wenn nicht isle_rana_done › wenn placement_done › Option „"Nobody. It was waiti…]
  - +2 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Praised the list, not her“ [wenn nicht isle_rana_done › wenn placement_done › Option „"It wasn't close. You…]
  - +1 `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) „Said nothing about it“ [wenn nicht isle_rana_done › wenn placement_done › Option „"I'm not going to say…]
  - +2 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Talked about her build“ [wenn nicht pl1_rana_done › Option „"The Locust line was good. You set it up two…]
  - +2 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Asked her, as an equal“ [wenn nicht pl1_rana_done › Option „"What should I have done on turn four?"“ › w…]
  - +2 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Brought back her Locust“ [wenn nicht pl1_rana_done › Option „Give her the Locust from the carpet.“ › wenn…]
  - -1 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Asked if she was all right“ [wenn nicht pl1_rana_done › Option „"Are you all right?"“]
  - +2 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Sat with her without asking“ [wenn nicht pl1_rana_done › Option „Sit down on the curb, a few feet away, and s…]
  - +2 `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) „Showed her his hands“ [wenn nicht pl2_rana_done › Option „Hold up your own hand. It is shaking.“]
  - +1 `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) „Watched without talking“ [wenn nicht pl2_rana_done › Option „Sit down beside her and watch.“]
  - +1 `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) „Found her Locust“ [wenn nicht pl2_rana_done › wenn pl_locust_zeynep && !pl_locust_back]
  - +1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Sat and said nothing“ [Option „Go and sit across from Rana, and say nothing.“]
  - +1 `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“) „Asked where she sits“ [Option „Ask Rana where she's sitting.“]
  - +1 `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) „Took her no as an answer“ [Option „"Fair enough."“]
  - +1 `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) „Asked her to the fire“ [über lt5_love › wenn !ROUTE(s) && !ASK(s) › Option „"I'm going. I'd like you to…]
  - +1 `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) „Passed the shell, like me“ [Option „Pass it on, the way Rana did.“]
  - +1 `cup_practice` (Tag 16, „Practice Night“) „Sat there and didn't mention it“ [Option „Sit at the end of the bench. Say nothing.“]
  - -1 `cup_practice` (Tag 16, „Practice Night“) „Brought up the Cup anyway“ [Option „"Don't listen to Nathan. You'll smash it this time."“]
  - +1 `cup_practice` (Tag 16, „Practice Night“) „Played the other side and didn't talk“
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „Sat with me and did not mention it“ [Option „Next to Rana, who is sitting alone.“ › wenn !!(s.flags || {})["met_" + …]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „Did not make it a thing“ [wenn V(s).cup_rana === "steady"]
  - -2 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „Coached me from the rail“ [wenn V(s).cup_rana === "coach"]
  - +1 `cup_watch` (Tag 19, „Cup von außen“) „Did not make it a thing“ [wenn V(s).cup_rana === "steady"]
  - -2 `cup_watch` (Tag 19, „Cup von außen“) „Coached me from the rail“ [wenn V(s).cup_rana === "coach"]
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „You gloated after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 System 50l-ladder.js „You took a ranked loss like a rival“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „Turned down their ranked challenge“ [Option „"Not today."“]
  - +2 Freetime rana „Asked about her build“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime rana „Said it was only the placements“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime rana „Sat without talking“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime rana „Let her talk shop“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime rana „Said I should coach“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -2 Freetime rana „Called her cute when grumpy“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime rana „Offered to walk me back“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime rana „Didn't flinch“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime rana „Pep talk“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime rana „Stood next to her“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime rana „Offered to walk her to the board“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +2 Freetime rana „Took the right hand at her table“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime rana „Sat with my back to the room as well“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - … und 16 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- inya>rana +1 ab Tag 1 „roommates“: Bungalow 3. Rana has hung a sheet round her bed like a wall; Inya talks to her through it and asks for deck advice on purpose. Friends, mor…
- livvie>rana +1 ab Tag 1 „roommates“: Bungalow 3. Rana pretends not to see the skipped meals and leaves crackers on Livvie's bunk 'by mistake'.
- nathan>rana +2 ab Tag 1 „friends“: Thinks they are friends. Announced her hold-back to the whole dock on Day 1.
- rana>inya +1 ab Tag 1 „roommates“: The green-haired one will not stop talking through the sheet. By about the third week Rana has, grudgingly, started answering.
- rana>livvie +1 ab Tag 1 „roommates“: The only person in the bungalow who works later than Rana sulks. She respects that, and says nothing about the spreadsheet in the wardrobe.
- rana>kenji +2 ab Tag 0 „friends“: The one teammate from her old year who never changed how he spoke to her.
- rana>priya -1 ab Tag 0 „rivals“: Priya got the team pin while Rana got the gray collar. Rana cannot sit in that chair.
- rana>nathan -2 ab Tag 1 „distrusts“: He read her shame off a noticeboard at full volume. She has not forgiven it, though she knows he meant nothing.
- rana>santangel -2 ab Tag 0 „distrusts“: He signed the form that held her back.
- rana>brant -3 ab Tag 0 „enemies“: He calls her 'Oh-for-a-year'. She has a Cybug named after him.
- rana>ophelia +2 ab Tag 0 „friends“: One of the few from her old year who neither pities nor avoids her. No jokes. Rana finds that restful.
- rana>dmitri +2 ab Tag 8 „friends“: The one person awake when she is. He does not ask about last year.
- rana>joey 0 ab Tag 0 „strained“: He argued for her in the reserve-seat meeting without asking her. Pity in a team jacket.
- brant>rana -3 ab Tag 0 „enemies“: An easy target who bites back.
- kenji>rana +2 ab Tag 0 „friends“: Came up in the same intake; he still scrims with her at midnight because she is the best builder he knows.
- priya>rana +2 ab Tag 0 „friends“: Her roommate and best friend last year; she saves her a chair that stays empty.
- joey>rana 0 ab Tag 0 „strained“: He argued for her in the reserve-seat meeting without asking her. He still thinks he did the right thing.
- santangel>rana +2 ab Tag 0 „protégé“: He believes holding her back was a mercy; he sees his own lost final in her.
- ophelia>rana +2 ab Tag 0 „friends“: They came in together. Ophelia thinks what was done to Rana was stupid and has said so to the department head's face.
- dmitri>rana +2 ab Tag 8 „friends“: She tutors at the kitchen table until one; he brings the thermos. Neither has ever mentioned it by day.
- keoni>rana +2 ab Tag 6 „friends“: He mended her bunk light, and she thanked him the way people pay a bill.
- shirin>rana +1 ab Tag 10 „colleagues“: Somebody tutors the bungalows at midnight better than her desk does. Shirin has a fair idea who, and has sent her three students without a …

Änderungen in Szenen:
- Haltung rana→hana -1 (Announced her as a repeating year in front of the benches) — `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“)
- Haltung livvie→rana +1 (Left her the bunk by the window) — `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [wenn nicht isle_livvie_done › Option „"Is the bungalow all …]
- Haltung rana→baylee +1 (Told Nathan to leave her be) — `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › wenn follow_nathan && follow_baylee]
- Haltung nathan→rana +1 (Rowan made him hear how 'repeating year' sounds) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_nathan › Option „"Her name's Rana."“]
- Haltung rana→rowan +1 (Said it out loud) — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]

### Flags rund um Rana Marika (gesetzt → gelesen)

- `bf3_seat_rana` ← `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“) → `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“), `lore1_frame` (Tag 3, „Lore & History, Stunde 1 – Überblick: Spiel, Liga, Academy, Pixel Planet“), Logik in 56a-lore-class.js, Logik in 93-talk-sd3-b.js
- `chal_rana_no` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → nirgends gelesen
- `deck_skipped_rana` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → nirgends gelesen
- `fd_rev_rana` ← System 96-market.js → nirgends gelesen
- `lt3_rana_pushed` ← `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) → nirgends gelesen
- `pl_nathan_rana` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → nirgends gelesen
- `pl_rana_build` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → nirgends gelesen
- `pl_rana_hands` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → nirgends gelesen
- `pl_rana_santangel` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → nirgends gelesen
- `placement_rana_won` ← `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“) → nirgends gelesen
- `rana_apologised` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → nirgends gelesen
- `rana_came_back` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- `rana_deck_talk` ← `answer_rana` (Tag 1, „Rana nennt ihr Deck“) → nirgends gelesen
- `rana_knew_joke` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“)
- `rana_left_first` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- `rana_list_word` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- `rana_pressed` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- `rana_said_repeating` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
- `rana_tutor_known` ← Freetime rana → Freetime rana, Logik in 93-talk-g1.js
- `rel_inya_rana` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `rel_livvie_rana` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `supper_with_rana` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → Freetime rana

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
