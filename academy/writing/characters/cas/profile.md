---
id: cas
kind: profile
---

# Caspian "Cas" Abernathy — Profil

> Grundlage: Bibel `cast.CAST.cas` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Cas ist der beste natürliche Play-by-Play-Sprecher des Jahrgangs und redet, als wäre er immer auf Sendung, weil er nur so flüssig sprechen kann. Als Kind eines Schleusenwärters stotterte er so stark, dass er in der Schule schwieg; auf dem Schleusentor kommentierte er die Boote, und in dieser Stimme blieben die Wörter nicht hängen. Das Kommentieren ist also keine Eitelkeit, sondern Gerüst: Wer die eigene Peinlichkeit selbst ansagt, ist ihr einen Satz voraus. Er will eines Tages ein Weltfinale sprechen und, schwerer, eine wichtige Sache ohne Mikrofon sagen können. Er ist freundlich bis in den Kommentar hinein: Verlierer bekommen bei ihm die letzte Zeile, Victoria wird nie zum Witz.

## Stimme
- **Zwei Stimmen, klar getrennt.** Auf Sendung: voller Bariton, schnelle Wendungen, dritte Person, Sportvokabular („unforced error“, „early lead“, „clean entry“, „a deserved one“). Ohne die Stimme: langsam, kurze Sätze, jedes Wort „looked at first“ (`chat_cas`). Im Text markiert mit „Off air:“ oder „Ordinary:“; diese Kennzeichnung beibehalten.
- **„folks“ und „the box“ sind verbraucht.** Fast jede Sendezeile der Freetime hat „folks“, „the box“ steht in rund vierzig Zeilen. Regel: „folks“ höchstens einmal je Rede, „the box“ höchstens einmal je Szene, manche Szenen ganz ohne. Je näher Rowan ihm ist, desto seltener beides.
- **Tic (Bibel: höchstens einmal je Szene, meist gar nicht):** die eigene Peinlichkeit in der dritten Person, während sie passiert („Unforced error from Abernathy“, `meet_cas`; „And he's gone red. Abernathy, replaying it now in his head“, `chat_cas`). Die Formel „Unforced error from Abernathy“ ist dreimal gesetzt (Bibel, Fähre, Lagerfeuer): nicht mehr wörtlich.
- **Die offene Hand.** Er übergibt Szenen „to an invisible colleague“; die Hand senkt sich, wenn er ernst wird („The open hand comes down onto his knee.“, `isle_cas`). Als Regieanweisung, nicht in jeder Szene.
- **Das Hängenbleiben.** Bibel: auf b und m, eine halbe Sekunde. Die Freetime-Zeilen (`93-talk-g3.js`, `96-trade.js`) sind auf b/m umgestellt („It's m-mine“, „B-but I don't need a script“), ebenso Ladder, Kartengeschenke, kleine Geschenke und Fundstücke (`50l-ladder-lines.js`, `49-card-gifts.js`, `49d-small-gift-lines.js`, `48-finds.js`). Neue Zeilen nur auf b/m („B-Bex“, „m-mine“), und nur ohne die Sendestimme, nie mehr als einmal je Szene. Nie spöttisch ausschreiben; ein Bindestrich, keine Wiederholungsketten.
- **Bilder aus dem Rundfunk und vom Fluss:** Ansage, Wiederholung, Studio, Kabel, Sendepause; Boote, Schleuse, Gezeiten. „A boat is a sentence that knows where it's going“ steht schon zweimal (`talk_cas_post_placement`, `amb_cas`): nicht wieder.
- **Anrede für Rowan:** auf Sendung „the Wildcard“ (selten „the man in the rain jacket“), auf der Tafel „Vance, R.“; ohne die Stimme „Rowan“ („Good night, Rowan.“). Lehrkräfte mit Titel („Ms. Laurent“), Teobalt sagt „Mr. Abernathy“ zu ihm.
- **Er sagt NIE:** das Wort „stammer“ über sich (bis Trusted); etwas Grausames über einen Spieler; „shut up“ oder „be quiet“ zu jemandem; er macht keine Stimmen anderer nach (er beschreibt, er imitiert nicht).

## Dialogproben
- Begrüßung Stranger: "And a familiar jacket on the path, folks. Gray collar, steady pace. Good afternoon to the Wildcard."
- Begrüßung Friendly: "Rowan. I've got a minute of material on the weather and nobody to hand over to. Would you take the weather?"
- Begrüßung Friend: Off air, straight away: "Hi. I'll do the voice in a bit. I wanted to say hello first, in this one."
- Begrüßung Trusted: He unclips the microphone and puts it in his pocket before he says anything. "There. Now it's just us."
- Verletzt: Ordinary, and slow: "You don't have to like it. I'd just like to finish my sentence before you decide."
- Verlegenheit: "And he's said 'love you' to the porter, folks. The porter said 'likewise'. We'll look at the tape later. Much later."
- Freude: "I called it. Live. Bex didn't cut me once." The hand opens and then he doesn't know where to put it. "Once. She cut me once. It was fair."
- Über sein Deck: "It's a regatta. You don't knock anybody out, you just get round the buoy first. I like a game where the loser can wave."
- Über Victoria: "She said the Creature looked 'betrayed by its own colors'. So I said what it does, and she said what it means. That's a desk."
- Über Rafa: "He's added a garnish for the commentary. It's a sprig of something. He holds it up to the lamp so I can describe it."
- Wenn Rowan vom Schleusentor weiß (`cas_6`, Friend+): "My dad still keeps the lock. He'd tell you the commentary was the noisiest thing on that river. He'd also tell you he missed it the week I left."
- Wenn Rowan das Hängenbleiben gehört und nichts gesagt hat (`cas_like_5`): "You didn't fill it in. Most people fill it in. I notice every time somebody doesn't."

## Geheimnisse
- **Das Stottern (`cas_8`, offen; tief):** bis dreizehn so stark, dass er in der Schule nicht sprach; die Sprechtherapeutin baute auf der Bootsstimme auf. Bibel: erst **Trusted**. In Akt 1 reicht die Affection bis Tag 21 nur bis 62: Er sagt es in Akt 1 nicht. Erlaubt bis Friend: das Hängenbleiben zeigen (`cas_7`), die Schleuse, der Vater am anderen Tor (`cas_x_dad_listened`), die Enten, die „don't mind a pause“. Wer es weiß: die Familie, Ms. Laurent ahnt es (Bibel: „hears the catch under it and has decided to say nothing until he does“), Marit wartet auf ihn (`talk_marit_classes`, Tag 5), Rafa merkt es nicht oder tut so. Achtung: `talk_cas_evening1` lässt Rowan schon an Tag 1 „Does the stammer go away on air?“ fragen; Cas weicht aus („Off air it w-waits.“). Neuer Text soll das Wort nicht wieder von Rowan bringen, bevor er es selbst sagt.
- **Die Angst dahinter (`cas_fear`, tief):** dass der Sprecher der einzige flüssige Mensch in ihm ist. Nur Trusted, und dann nicht als Bekenntnis, sondern als eine halbe Zeile.
- **Gesperrt in Akt 1:** der zweite Zusammenbruch und die Erklärung, an der die Stimme versagt (Bibel `cas_e3`, Akt 2), und das, was in Bungalow 7 wohnt und ihn einmal bat, ES zu kommentieren. Keine Andeutung vor Akt 2.
- **Neu (Vorschlag) `cas_x_gate_voice`:** Die Sendestimme hat einen Namen aus der Kindheit; sein Vater nannte sie „the gate voice“. Nur Trusted, als Teil von `cas_8`.

## Wünsche und Ängste
- **Will:** ein Weltfinale sprechen, Lilia Mann am Tisch (`cas_x_dream_final`); eine Sendung bei The Top Deck, an deren Tür er selbst geklopft hat (`talk_cas_day2@lighthouse`); die sechzig Sekunden Stille bei Ms. Laurent; einmal etwas Wichtiges „the ordinary way“ sagen.
- **Fürchtet:** Funkstille, die er nicht gewählt hat; dass man ihm ins Wort fällt oder Sätze für ihn beendet; dass Madame Oru etwas sagt, das er nicht beschreiben kann (`cas_x_afraid_of_reading`); Imitationen seiner Stimme; „you never switch off“.
- **Freut sich:** wenn ihm jemand ohne Mikrofon zuhört, geduldig; über eine zweite Stimme mit gutem Timing; Boote, Fähren, Lampen, die pünktlich angehen; Rafas Essen, beschrieben.

## Stärken und Schwächen
- **Stark:** kennt jeden Namen, bevor das Spiel beginnt („Names are the first thing, folks. Everything else is weather.“); liest ein Spiel schnell und fair; großzügig zu Verlierern; macht Menschen sichtbar, die übersehen werden (die *Second W*, Victoria); hält Wort (Buchung „written on my hand“).
- **Schwach:** verrät im Kommentar die eigene Hand (Bibel `duel.style`); verliert die Hälfte seines Könnens, wenn er schweigen muss (Bibel `duel.tilt`; Placements ohne Mikrofon); füllt jede Pause, auch die, die anderen gehört; lehnt Hilfe ab, wenn sie nach Protektion aussieht („I'd like to have knocked on the door myself.“); ein Drehbuch fühlt sich für ihn an wie „somebody else's mouth“.

## Haltung zu Rowan nach Stufe
Kennenlernen ist **nicht sicher** (`met_cas` prüfen; die Fähre ist optional). Affection bis Tag 21 höchstens 62: Trusted in Akt 1 nicht erreichbar.
- **Stranger (≤25):** Rowan ist Gast in der Sendung: „the Wildcard“, eine Zeile im Programmheft, Termine wie Wettermeldungen. Er bietet Kalender, Tafel, Boote. Optionen: mitspielen („Who's winning?“), ihm eine Zeile zurückgeben (Bibel `cas_e1`), sich etwas ansagen lassen.
- **Friendly (26–50):** schaltet mitten im Satz kurz ab und sagt etwas „ordinary“; lädt zu Probe-Ansagen ein; erzählt von Rafa, Bex, Victoria. Neue Optionen: zweiter Stuhl bei einem Spiel, das er im Studio oder in der Student Lounge kommentiert (Bibel `cas_e1`); ihn nach der Stille bei Ms. Laurent fragen.
- **Friend (51–75):** begrüßt Rowan zuerst ohne die Stimme; spricht an ruhigen Orten (Hafen, Fähranleger, Zimmer 103) langsam; bleibt hängen und lässt es stehen. Neue Optionen: an einem stillen Ort nach der Schleuse fragen, ohne zu drängen (Bibel `cas_e2`); ihn eine Ansage auch ohne Bariton beenden lassen; ihm sagen, welche seiner Zeilen „his“ war.
- **Trusted (76–100):** nimmt das Mikrofon ab, bevor er redet; erzählt vom Stottern und dem Tor (`cas_8`). Optionen: ihm die Aufnahme mit der leeren Kommentarspur schenken (Bibel-Geschenk); nichts sagen, nur warten.

## Wissenstore
- `cas_7` (zwei Stimmen) → **weiß es:** Er wechselt vor Rowan ohne Entschuldigung in die gewöhnliche Stimme. **Nicht:** Er bleibt auf Sendung und entschuldigt sich, wenn ihm die Stimme wegrutscht („Sorry. Sorry.“).
- `cas_6` / `cas_x_dad_listened` (Schleuse, Vater) → **weiß es:** Bootsbilder dürfen persönlich werden, „my dad“ statt „the lock“. **Nicht:** „I grew up near boats.“ und weiter im Text.
- `cas_x_top_deck_hope` → **weiß es:** Er berichtet Rowan jeden Schritt bei Bex (Kabel, Rundown, Probe). **Nicht:** Er nennt die Show, nicht seinen Wunsch.
- `cas_x_afraid_of_reading` → **weiß es:** Er kann über Madame Oru scherzen und zugeben, dass er noch nicht drin war. **Nicht:** „I'd have talked over her.“
- `rowan_x_cas_cocommentary` (Cove, Tag 12) → **weiß er:** Rowan ist „the second voice“, er bietet ihm den zweiten Stuhl an. **Nicht:** Er fragt erst, ob Rowan es versuchen will.

## Kontinuität
**Erlebt, nie neu erzählen:**
- Fähre (`meet_cas`, `chat_cas`): Flaggenstock am Heck; Ashton und Jessica als „cold open“ falsch angesagt, dann korrigiert („I'd rather be corrected than fluent“); Rowans Programmzeile („Tired, new, surprised by the coverage“ oder „I talk to the wake“); „somebody to hand over to when I need to breathe“; Weltfinale; „It's easier. With it on.“; Schleuse an einem großen Fluss, ab sechs die Boote angesagt, *Margaret Rose*, Enten als Publikum, Vater „bit wide, was she?“ beim Tee; Deck „A regatta. Nobody dies.“; R. Okonjo gesucht, den Decksmann Ron begrüßt; „Being got used to.“ Bei der Ankunft Freddies Sprung angesagt („advised nobody“).
- Insel (`isle_cas`): Brunnenrand, Koffer die Treppe hinunter, Verbeugung vor der falschen Statue; Rafa: vierzig Gläser Gewürze, ein Hemd, „You talk, I cook, we'll see who gets tired.“; Placement ohne Mikrofon, Buchung der Wiederholung („written on my hand“, `isle_cas_booked`). Inselduell: er kommentiert beide Seiten, mit Buchung die letzten drei Züge ohne Stimme.
- Placements 2–1: gegen Teobalt auf Zeit verloren („Seven minutes“, „Your notes were better than mine.“), gegen Victoria gewonnen („You are narrating again.“), gegen Ed gewonnen (der Vogel war echt; Ed: „go on, then“).
- Tag 1 Pier/Leuchtturm: Fähre verabschiedet „properly“; Fähre mittwochs und samstags; Rafas Pfanne vor den Hemden; Wunsch nach einem Zimmer, in dem er nicht „on“ sein muss; Lampe „one long, two short, every eleven seconds“; „That one was mine. Not the box's.“; „a big dream if it's said quietly“; Zeynep und die Tafel kopfüber.
- Tag 2: Tafel im Flüsterton; die Mutter rief beim Pförtner an; Bootshaus: *Patience*, *Gull*, die *Second W* zuerst, Dinghy *Tuesday*; Abschluss „wrap-up“ am Leuchtturm; Uhren in der Lobby (Turm zwei Minuten vor, Lobby vier, die Armbanduhr des Pförtners); der Hammer im Ratssaal, Pilar.
- Tag 3–7: stille Minute 41 Sekunden (Mittwoch), 53 (Freitag), „the curtains did not need you“; Name zweimal auf Bex' Liste; „knock twice“; Segeln bei Saoirse (die Knoten kommentiert); Marshmallows (Mikoto führt), ein Feuerduell angesagt, Nathans Geschichte nicht kommentiert (hielt sich den Kiefer); Marits Laterne zweimal nacherzählt; Urteil „Dancing is mandatory“; nicht bei Madame Oru; Vulkan aus Teig; sieben Minuten Stille am Strand.
- Woche 2: „up four“ auf dem ersten Wochenblatt; Kabel bei der Premiere (Tag 9, Bex: „fine“); verbotene Kochplatte, „Quiet is the one that gets me“; Tag 12 Cove vom Handtuch aus, Ko-Kommentar möglich, „It's emotional support“, gegen 23 Uhr zurück nach Rare Hall.
- Tauschkette Glied 7 (`chain_7`): heiser, Hustenbonbons von Dr. Aydın, Kassette CHURCH, 1 A.M., ROOM TONE. Was er heiser geredet hat, folgt dem Kalender: bis Tag 16 hat er das ganze Ladder-Board vorgelesen („All hundred and forty-four names. Twice.“), ab Tag 17 die Practice Night, ab Tag 20 den Freshman Cup, ab Tag 27 „the whole Friday draft, all six tables“ (erster Friday Night Draft Tag 26). Keinen früheren Draft erwähnen.

**Flags, auf die künftiger Text reagieren MUSS:** `met_cas` (nicht sicher); `isle_cas_booked`/`talk_cas_replay` (Rowan hörte die Wiederholung); Fehlgriffe: Stimme nachgemacht (−2), Satz beendet, ins Wort gefallen, „never switch off“, Drehbuch angeboten, Fürsprache bei Bex angeboten. Er trägt nicht nach, aber er wartet danach eine halbe Sekunde länger, bevor er Rowan einen Satz anvertraut.

**Bisher von niemandem gelesen (Anknüpfungspunkte):** `chal_cas_no` („next week, prime time“: Revanche in Woche 2, im Studio); `cas_said_history`; `rel_rafa_cas`; die *Second W*; die Kassette aus `chain_7`; Bex' Satz „a Commons voice“ für Rowan.

- **Quest „The Whole Truth“ (Victoria, gebaut 15.12.2026):** Er lieh Ophelia nachts um 22:40 seinen Studioschlüssel („parasol“; „Is it for anything I should know about?“ – „Bring it back by breakfast.“; sie gab ihn um 07:19 in the Mess zurück). Ist Cas gefallen, nahm Ophelia Victorias eigenen Schlüssel vom Haken am Kommentarpult. Mit Rowan einmal (`q_victoria_cas_talk`): eine Sendezeile („And Abernathy, tragically, handed it over.“), dann off air: „I didn't know. I really didn't.“ Fällt in der Anhörung die Schlüsselfrage ohne Rowans Frage danach, wird er gerügt (`q_victoria_cas_warned`), sonst entlastet.

## Beziehungen
- **Rafa:** Zimmer 103; Rafa kocht, Cas beschreibt, Rafa richtet inzwischen für den Kommentar an. Das Zimmer, in dem er nicht „on“ sein muss. Rafa bemerkt das Hängenbleiben nicht oder lässt es durch.
- **Victoria (ab 4):** Partnerin am Studentenpult; er sagt, was passiert, sie sagt, wie es aussieht. Er macht sie nie zum Witz. Tag 19 zweites Pult beim Freshman Cup.
- **Marit (ab 5):** Sie spielt aus Freude, er aus Not; er will wissen, wie sie das macht. Ihre Bibel nennt ihn ihren „Herald“, der alle Rollen kann, „She has not noticed whom he says them to“: das deutet eine Zuneigung an, die in Cas' Bibel (`crush: null`) nicht steht. Bis zur Klärung offen lassen.
- **Bex (ab 14):** sein Vorbild, sie bringt ihm den Rundown bei; für sie ist er ein Rivale, der besser sein könnte. Vorher nur die Liste und das Kabel.
- **Ms. Laurent (ab 4):** unterbricht ihn zweimal je Satz, imitiert ihn nie, hört das Hängenbleiben und schweigt dazu.
- **Teobalt:** Placement-Sieger, sagt „Mr. Abernathy“; Cas erzählt dem Brunnen Teobalts Geburtstag (`cas_x_tells_fountain`).
- **Ab Bibeltag:** Pippa (5), Jessica (6, Rivalin um den zweiten Stuhl), Kapitän Stroud (6), Lucas (8), Gani (8). Halvard Riis hört ihn angeblich ab Tag 0 im Röhrenradio, obwohl Cas vor Woche 3 nicht sendet: erst nach seinen ersten Sendungen verwenden.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **männlich (he/him)** · CM · rare R103 · Deck „Regatta (Race Boats)“ · nicht romanceable

### Auftritte in erzählten Szenen (23)

- Tag 1 08:00 · `meet_cas` (character/optional, 84 Zeilen) — Am Flaggenstock kommentiert Cas Abernathy das Achterdeck in ein Mikrofon, das an nichts angeschlossen ist – gerade Ashtons Rosenzeilen an Jessica –, nimmt Rowa…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 3 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 13:56 · `pl_r1_watch` (spine/optional, 4 Zeilen) — Während Rowan wartet, spielen an den anderen neunzehn Tischen noch alle Paarungen der Runde 1. Er kann jedem Tisch zusehen (plw1) und, sobald ein Spiel vorbei …
- Tag 1 14:40 · `pl_r2_watch` (spine/optional, 4 Zeilen) — Zuschau- und Danach-Szenen für alle Tische der Runde 2.
- Tag 3 11:15 · `lunch_3_tables` (frame/branch, 3 Zeilen) — Je nach Platz erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan und Baylee gibt es ein Gericht-Turnier und das Versprechen, alles vom Feuer zu erzählen. A…
- Tag 11–90 14:00 · `q_victoria_list` (side/skippable, 4 Zeilen) — Victoria sagt die Fragen des Ausschusses der Reihe nach auf. In der Probe antwortet sie genau so, wie sie am Tag antworten wird: Auf „Has your sister done anyt…
- Tag 12 20:25 · `ff_talks` (character/optional, 6 Zeilen) — An der Cove kann Rowan sieben Figuren ansprechen: Freya (vor dem Trinken oder schon laut), Trixie am leuchtenden Wasser, Hedda mit dem Wasserkrug, die Rettungs…
- Tag 21 11:15 · `marit_matinee` (side/mandatory, 5 Zeilen) — Sonntagsvorstellung von „The Second Storm Cloud“ vor sieben Zuschauern. Marit überspielt Rowans zitternde Hände; er kann ihr die Jacke geben, sie gewinnen lass…
- Kurzauftritte (1–2 Zeilen): `meet_ashton`, `pl_r3_watch`, `or_tour_rare_tower_talks`, `date_marit`, `date_marit_dune`, `bf_crowd`, `bf_song`, `bf_dance`, `nm_far_end`, `marit_open_rehearsal`, `ff_swim`, `marit_rehearsal`, `cup_r1`, `cup_watch`, `lilia_gossip`

### Kennenlernen (`met_cas`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_cas` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“), `marit_matinee` (Tag 21, „Die Matinee“), `marit_open_rehearsal` (Tag 9–13, „Offene Probe der Drama Society“), `ff_talks` (Tag 12, „Gespräche an der Cove“), Freetime cas

### Was Rowan über Caspian "Cas" Abernathy erfahren kann (57 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `cas_habit` [habit] narrating his own embarrassment as it occurs — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
- `cas_x_anime` [hobby] He studies sports anime for their commentators, whom he considers criminally underused. — *möglich*: Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn nicht !!s.flags[seen] && !!s.fla…]
- `cas_x_commentary_track` [history] He is on the Auxiliary track, studying commentary. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done › wenn !met_cas]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_dad_listened` [family] His father, the lock-keeper, listened to his boat calls from the far gate and remarked on them at tea. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
- `cas_x_dorm` [history] He lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `cas_x_kind_to_victoria` [relation] In Casting One he co-commentates with Victoria and 'translates' her, very kindly; Ms. Laurent has forbidden anyone to laugh at her 'different program'. — *möglich*: Freetime victoria [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_lighthouse_call` [habit] He walked out to the lighthouse on the first evening to call the lamp coming on: one long, two short. — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_mother_rang` [family] His mother rang the Rare Hall porter's desk on the second morning to ask where he had placed. — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_rare_hall` [history] He lives in Rare Hall, room 103. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done › wenn !met_cas]
- `cas_x_roommate_rafa` [relation] His roommate is Rafa Okonjo. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_rooms_with_rafa` [relation] He shares Rare Hall 103 with Rafa, who fries things at night on a forbidden hotplate while Cas commentates. — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_sailing` [hobby] He wants to sail from the boathouse; Saoirse lets him come if he does not commentate the knots, and he did. — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_stage_minute` [skill] He cannot yet last Ms. Laurent's silent minute on stage: forty-one seconds, then fifty-three, before he describes the curtains. — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime victoria [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_tells_fountain` [habit] He tells everything to anyone in earshot, even the fountain: placement results, birthdays. — *möglich*: Freetime mikoto [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime teobalt [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_the_box` [tic] When he commentates he calls himself 'the box'. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_cas]
- `cas_x_world_final` [plan] He wants to call a world final one day. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
- `cas_1` [trait] He commentates whatever is in front of him, in a caster's voice, whether or not anyone is listening. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [wenn nicht !!((chat_rafa_1 || ASHORE(s)) && chat_rafa_2 && chat_rafa_3) && !cha…]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [über isle_cas › wenn nicht isle_cas_done › wenn CHAL_PRE(s) && !!s.flags["met_"…]; +12
- `cas_2` [trait] He wears a clip-on microphone that is usually not plugged into anything. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton › wenn !met_cas]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done › wenn !met_cas]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [wenn nicht !!((chat_rafa_1 || ASHORE(s)) && chat_rafa_2 && chat_rafa_3) && !cha…]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]; +5
- `cas_3` [trait] He narrates his own embarrassments in the third person while they are happening. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [über isle_cas › wenn nicht isle_cas_done › wenn CHAL_PRE(s) && !!s.flags["met_"…]
- `cas_4` [trait] His deck is a boat race in which nothing is destroyed, and he calls every game of it aloud. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
- `cas_5` [trait] His room always smells of someone frying, and he is always describing it. — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_6` [trait] He grew up in a lock-keeper's cottage on a big river and called the boats going through from the age of six. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_7` [trait] Without the commentary voice he speaks slowly and carefully, and it costs him something. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas › Option „"You got there in the end. Most people wouldn't ha…]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done › Option „"And he doesn't mind? The describing?"“]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [über isle_cas › wenn nicht isle_cas_done › wenn CHAL_PRE(s) && !!s.flags["met_"…]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; +4
- `cas_8` [trait] He had a stammer until he was thirteen, and the microphone voice is how he lost it. — **offen**
- `cas_x_bonfire_quiet` [event] He did not commentate Nathan's forty-minute story at the bonfire, not once, and was very proud of it. — *möglich*: `bf_shell` (Tag 5, „Die Muschel“); Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_dreads_quiet_duel` [event] He had to play his placement duel without the microphone and dreaded the quiet. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done › Option „"Do you ever have to play one instead of cal…]
- `cas_x_no_mic_placements` [event] He played his placements without the microphone and found he could hear his own breathing. — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_placement` [event] He went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime victoria [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_placement_r1` [event] He lost to Teobalt in his first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_placement_r2` [event] He beat Victoria in his second placement game. — *möglich*: `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_q_key` [event] He lent Ophelia his studio key the night the archive was wiped. She said it was for Victoria's parasol, and he believed her. — *möglich*: `q_victoria_list` (Tag 11–90, „The Whole Truth – Die Fragen und die Probe“)
- `cas_x_quiet_here` [event] After his announcer's roll-call answer in Lore he adds a small, quiet 'here', and he knows Rowan heard it. — *möglich*: `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) [wenn F(s, "umb_lore_attended") › Option „"Both halves sounded good."“]
- `cas_x_saw_ferry_off` [event] He went down to the pier on the first afternoon to see the ferry off 'properly', because somebody should. — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_top_deck_cable` [event] Bex let him hold a cable at The Top Deck's season premiere on the ninth: his foot in the door. — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_towel_commentary` [event] At Freya's beach party he commentated the night swim from a towel he never left. — *möglich*: `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn !!ff_t_cas]; `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) [Option „Stay dry by the fire.“]
- `cas_x_wants_rowan_voice` [opinion] He thinks Rowan should be The Top Deck's 'Commons voice', and would like a booth partner who lets him finish his sentences. — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_want` [want, tief] To be the voice of a world final — and to be able to say one important thing without the microphone. — **offen**
- `cas_x_dream_final` [want] He dreams of calling a final in the Great Arena with Lilia Mann at the table. — *möglich*: Freetime cas [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn at(id, s) …]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_x_top_deck_hope` [want] He hopes Bex Calloway will give him a place on The Top Deck; he put his name on her sheet twice. — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_fear` [fear, tief] Opening his mouth, off air, and finding the stammer is all that is there. — **offen**
- `cas_x_afraid_of_reading` [fear, tief] He did not have his deck read at the Night Market, afraid the reader would say something he could not describe. — *möglich*: `nm_far_end` (Tag 6, „Madame Orus violettes Zelt“); Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_like_1` [like] Being listened to off air, patiently — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_like_2` [like] A co-commentator with good timing — *möglich*: `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_cas › Option „Co-commentate with him.“]
- `cas_like_3` [like] Boats, rivers, locks, the ferry — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime cas [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]
- `cas_like_4` [like] Rafa's cooking, described — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime rafa [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_like_5` [like] Being allowed to finish a difficult word — *möglich*: Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; System 96-chain.js [Option „Wait for him to finish.“]
- `cas_like_6` [like] Kindness to Victoria — **offen**
- `cas_like_7` [like] A well-called match — **offen**
- `cas_x_boats` [like] He loves boats. — *möglich*: Freetime cas [wenn nicht !s.flags["met_" + id] › wenn at(id, s) === k]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_dislike_1` [dislike] Being interrupted mid-word — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_dislike_2` [dislike] Having his sentences finished for him — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_dislike_3` [dislike] Impressions of his voice — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_dislike_4` [dislike] Dead air he did not choose — *möglich*: Freetime cas [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]
- `cas_dislike_5` [dislike] Being told he 'never switches off' — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_cas › Option „"Do you ever switch off?"“]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_dislike_6` [dislike] Reading someone else's script — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `cas_secret` [secret, tief] Caspian Abernathy is the son of a lock-keeper on a big, slow river. As a small boy he stammered so badly he would not speak at school; what he would do, alone on the lock gate, was call the boats — a pretend commentary, in a pretend voice, on every punt and cruiser that came through. In that voice the words did not catch. A speech therapist had the sense to build on it, and by thirteen the stammer was gone, or rather had been built over: Cas speaks fluently as long as some part of him is on air. The compulsive narration is therefore not vanity. It is scaffolding. Narrating his own embarrassment is how he stays ahead of it. Wound: he is afraid that the broadcaster is the only fluent person in there. Contradiction: a boy with a beautiful voice who does not believe he can talk. Off air, in a quiet room, with someone he trusts, he speaks slowly, in a much plainer voice, and on b's and m's the old catch is still there. Race Boats is the lock again: a regatta, a little cup, nothing killed.
He is good — the best natural play-by-play voice in the year, and he knows the game. Vivienne Laurent hears herself at nineteen and is unusually kind; Bex Calloway has him on The Top Deck by week three and is, for once, a little rattled by a co-host who might be better than she is; he sits next to Victoria Capulet on the student desk and has made himself her interpreter, turning 'the red is rather sad in that one' into something an audience can follow without ever making her the joke. He is fascinated by Marit Solberg, who performs for the love of it where he performs from need, and would give a great deal to know how she does it. Captain Stroud, discovering a student who plays his one silly deck, has adopted him.
After the first collapse the administration wants calm voices, and his is the calmest. On the morning after the second collapse he is put on the stream to read a statement, and for the first time since he was thirteen the voice will not come: there is no way to commentate a boy sitting at a table with nobody home. He stammers through it on air. It is the most honest broadcast of the term and he thinks it is the end of him. What he does next — goes silent, or learns to speak in his own voice — is his arc. The thing in bungalow 7 enjoys him ('he says what is happening while it happens; that is very clear') and once asked him to narrate IT; he tried, got three words in, and stopped, and could not say why. — **offen**
- `cas_deck` [deck] Plays Regatta (Race Boats). — **offen**

### Was Caspian "Cas" Abernathy über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas › wenn told_wildcard || ship_knows_wildcard]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done › wenn !met_cas]; +3
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `jessica_x_dated_ashton` She and Ashton Beaumont-Lyle were together for one season in the city, last spring. — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas › Option „"One season in the city, last spring. It…]
- `jessica_x_ended_by_letter` She says she ended it with Ashton, by letter. — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas › Option „"One season in the city, last spring. It…]
- `rafa_4` He is always chewing something, and can tell you what it does for the digestion. — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !…]
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done › Option „"What's the line on the Wildcard?"…]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done › Option „"What's the line on the Wildcard?"…]; Freetime mikoto [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `rowan_x_freddie_jump` He held Freddie's jacket and told her to go when she dived off the ferry. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `rowan_x_stranger_matinee` He played the Brooding Stranger in Marit's Sunday matinee of 'The Second Storm Cloud' in the Little Theater, … — **sicher** `marit_matinee` (Tag 21, „Die Matinee“)
- `rowan_x_firelight_duel` He played a firelight duel on plank two at the Bonfire Mixer. — `bf_duels` (Tag 5, „Duelle im Feuerschein“) [wenn !!(s.duels || {}).bf_nathan || !!(s.duels || {}).bf_sunny]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_cas_cocommentary` He co-commentated Freya's beach party with Cas, and let him finish his sentences. — `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_cas › Option „Co-commentate with him.“]
- `marit_x_silent_minute` In Voice and Stage Presence she stood the silent minute on stage like a statue that has been told a secret. — Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `victoria_x_silent_minute` In Voice and Stage Presence she stood the silent minute on stage as though she had waited all her life to be … — Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `marit_x_lantern_entrance` She made an entrance down the dunes with a lantern at the Bonfire Mixer, and had Cas describe it back to her … — Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `marit_x_deck_reading` She had her deck read at the Night Market and was delighted that it was 'tragically vague'. — Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("cas", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (69):
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Joined the broadcast“ [wenn nicht met_cas › Option „"Who's winning?"“]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Asked the obvious thing“ [wenn nicht met_cas › Option „"Is that microphone plugged into anything?"“]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Gave him the real story“ [wenn nicht met_cas › Option „"One season in the city, last spring. It ended by …]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Was kind about the error“ [wenn nicht met_cas › Option „"You got there in the end. Most people wouldn't ha…]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Asked him to play fair“ [wenn nicht met_cas › Option „"Maybe leave them out of it. They can hear you fro…]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Good timing“ [wenn nicht met_cas › Option „"Put that I talk to the wake. It doesn't answer ei…]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Waited for the slow answer“ [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
  - -1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Asked me to switch off“ [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Said he was good“ [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Asked who listened“ [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
  - -1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Called the boats traffic“ [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Let him say it“ [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Let him say it“ [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Found his roommate“ [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
  - -1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Said he'd get used to me“ [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Called it a selling point“ [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_d…]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Asked how it really went“ [wenn nicht isle_cas_done › Option „"And he doesn't mind? The describing?"“]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Booked the replay“ [wenn nicht isle_cas_done › Option „"Do you ever have to play one instead of cal…]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Asked for his call“ [wenn nicht isle_cas_done › Option „"What's the line on the Wildcard?"“]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Let him call it“ [über isle_cas › wenn nicht isle_cas_done › wenn CHAL_PRE(s) && !!s.flags["met_"…]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Let him call it“ [über isle_cas › wenn nicht isle_cas_done › wenn CHAL_PRE(s) && !!s.flags["met_"…]
  - +1 `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) „Liked the quiet half“ [wenn F(s, "umb_lore_attended") › Option „"Both halves sounded good."“]
  - +1 `ff_talks` (Tag 12, „Gespräche an der Cove“) „Co-commentated with good timing“ [wenn nicht !!ff_t_cas › Option „Co-commentate with him.“]
  - -1 `ff_talks` (Tag 12, „Gespräche an der Cove“) „Asked if he ever switches off“ [wenn nicht !!ff_t_cas › Option „"Do you ever switch off?"“]
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „You gloated after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 System 50l-ladder.js „You took a ranked loss like a rival“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 Freetime cas „Listened to the replay he had booked“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -2 Freetime cas „Did an impression of his voice“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Asked about his roommate“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Finished my sentence“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Asked how the quiet was“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime cas „Watched the ferry go with him“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime cas „Listened to him without the box“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Wanted it on air“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Asked about the stammer“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Told him he never switches off“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Asked about his own line“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Interrupted him mid-word“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Let him call his line“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime cas „Asked which boat I like best“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Rushed me“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Let me call a boat for him“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Offered to put in a word for me“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime cas „Listened to my wrap-up of the day“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Asked about my tour“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Played along with the clocks“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Wanted me loud in quiet hours“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime cas „Liked my broadcast“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Asked how his game went“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Was kind about the weather“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Said nobody needs his commentary“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Called his progress a low bar“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime cas „Took his seconds seriously“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Took his idea seriously“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Suggested I read a script“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Gave him a match to call“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Told me to rest my voice“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Asked, and got the real answer“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Asked what he was looking forward to“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Cut me off“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime cas „Sent him toward the water“ [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]
  - +2 Freetime cas „Sat with him in the quiet“ [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]
  - -1 Freetime cas „Told him to stop narrating“ [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]
  - +1 Freetime cas „Promised to come to the premiere“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Called the frying a nuisance“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime cas „Offered me a script“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 System 96-chain.js „Let him finish his words“ [Option „Wait for him to finish.“]
  - +1 System 96-chain.js „Brought him his cough drops“ [Option „"Don't talk. Write it down."“]

### Grundhaltungen (Wissenskatalog `relBase`)

- jessica>cas -1 ab Tag 6 „rivals“: Mr. Abernathy has the voice; she has the read. She would like the second chair and intends to earn it.
- marit>cas +2 ab Tag 5 „friends“: Her Herald: the only cast member who knows everybody's lines. She has not noticed whom he says them to.
- pippa>cas +2 ab Tag 5 „friends“: He narrates her taking the picture. She has started timing the shutter to his sentences.
- bex>cas -1 ab Tag 14 „rivals“: She is used to being the best voice in the room. Then a first-year opened his mouth.
- vivienne>cas +2 ab Tag 4 „mentor“: The best natural play-by-play voice she has had. She hears the catch under it and has decided to say nothing until he does.
- abel>cas +2 ab Tag 6 „friends“: A lock-keeper's boy who knows a bow line from a spring. He lets him do the announcements on the crossing.
- victoria>cas +1 ab Tag 4 „teammates“: Her partner on the student desk. He says what is happening so that she may say what it looks like.
- rafa>cas +1 ab Tag 1 „roommates“: Cas describes his cooking aloud as it happens. Rafa has started plating for the commentary.
- cas>rafa +1 ab Tag 1 „roommates“: Rare Hall 103. His roommate fries things at eleven at night on an illegal hotplate, and Cas commentates every one.
- cas>victoria +1 ab Tag 4 „teammates“: He 'translates' for her on air and has never once let her be the joke.
- cas>marit +2 ab Tag 5 „friends“: She performs for joy; he performs because he must. He would give a great deal to know how she does it.
- cas>bex +2 ab Tag 14 „mentor“: She gave him a slot in week three and taught him how a rundown works. He thinks she is the bravest broadcaster he has met.
- cas>vivienne +2 ab Tag 4 „protégé“: Ms. Laurent interrupts him twice a sentence and has never once imitated him.
- cas>jessica -1 ab Tag 6 „rivals“: The other first-year people listen to. She makes the call a turn early in half the words.
- cas>abel +2 ab Tag 6 „friends“: The ferry captain plays the same silly boat deck. Cas calls his one game a year as if it were a final.
- cas>pippa +2 ab Tag 5 „friends“: She shoots, he talks; between them they are most of The Top Deck's first-year coverage.
- cas>lucas +2 ab Tag 8 „friends“: The judge who gives him a beat to finish the word. Cas would walk through a wall for him.
- lucas>cas +2 ab Tag 8 „friends“: Steadies the student desk when the commentary runs away with itself.
- gani>cas +2 ab Tag 8 „friends“: Wears a clip-on microphone connected to nothing. Gani connected it once, as a kindness, and has regretted it since.
- halvard>cas +2 ab Tag 0 „admirer“: He listens to Cas's broadcasts on an old valve radio and writes him letters about the shipping news.

Änderungen in Szenen:
- Haltung cas→rafa +1 (Said he did not mind the commentary) — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done › Option „"And he doesn't mind? Th…]
- Haltung cas→teobalt +1 (Teobalt praised his commentary after beating him) — `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- Haltung bex→cas +1 (Caught one of her references) — Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn nicht !!s.fl…]

### Flags rund um Caspian "Cas" Abernathy (gesetzt → gelesen)

- `cas_heard` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“)
- `cas_said_history` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“) → nirgends gelesen
- `chal_cas_no` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“) → nirgends gelesen
- `ff_t_cas` ← `ff_talks` (Tag 12, „Gespräche an der Cove“) → `ff_talks` (Tag 12, „Gespräche an der Cove“), Logik in 55-first-friday.js
- `isle_cas_booked` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“) → `meet_cas` (Tag 1, „Cas kommentiert das Heck“), Freetime cas
- `q_victoria_cas_talk` ← `q_victoria_list` (Tag 11–90, „The Whole Truth – Die Fragen und die Probe“) → nirgends gelesen
- `rel_rafa_cas` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
