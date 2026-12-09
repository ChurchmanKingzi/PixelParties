---
id: or_hall
title: Orientation in der Kowalczyk Lecture Hall
day: 2
time: "09:00"
block: Orientation
strand: spine
duty: mandatory
thread: orientation
covers: [or_hall]
status: ok
---

# Orientation in der Kowalczyk Lecture Hall

## Kurzfassung
Rowan wählt einen Platz (bei den Commons, vorn an der Grube, am Gang bei Fiona oder hinten) und erlebt die Orientation in fünf Teilen:
1. Begrüßung der Kanzlerin und Unterschrift unter die Charta;
2. das Personal;
3. die drei Majors samt Ladder, Smug Coins und Noten;
4. Charter Duels, Hausregeln und Student Council;
5. Chuck Kaboom, Stundenpläne und Tourgruppen.

In jedem Teil flüstert er mit anderen Sitznachbarn. Wer zu spät kommt, steht zuerst an der Rückwand und bekommt manches nur zusammengefasst. Am Ende strömt der Jahrgang zum Brunnen, und die Tour beginnt ohne Pause.

## Festgelegt
**Der Saal:**
- 200 Sitze in Rängen, Filzspielmatten auf jedem Pult, in der Grube ein Hologrammtisch „the size of a rowing boat“, grünliches Neonlicht.
- An der Rückwand stehen Upper-Years in roten Team-Jacken. Mr. Grieve wacht mit einem riesigen Schlüsselring an der Tür (`silas_1`).
- 38 First-Years, Viktor fehlt. Er schwänzt und unterschreibt nicht; die Zeile HALE, V. bleibt leer. Ed sagt, sein Mitbewohner sei zum Leuchtturm.

**Sitzplatz** (`vars.or_seat`):
- `commons`: zwischen Nathan und Baylee, davor Ed und Inya.
- `front`: Marit und Jun-ho, weiter vorn Hedda und Trixie. Kennt Rowan Jun-ho noch nicht, stellt dieser sich vor („A proposed adjustment: hello.“, `met_junho`).
- `aisle`: Fiona am Gang („One should always sit where one can leave.“), auf der anderen Seite Sammy, der sie imitiert.
- `back`: Tobias, Dmitri (schläft mit offenen Augen), Freya mit geschlossenen Augen (`freya_x_eyes_closed`), Pippa und Victoria am Reihenende.
- Georgie sitzt neben Jessica genau in der Mitte des Saals.

**Teil 1, 09:00: die Kanzlerin.**
- Kanzlerin Vicar: „You are the twelfth intake of this Academy. Four years. Three majors. One Ladder.“ Sie erwartet zwei Dinge: Anwesenheit und Ehrlichkeit am Tisch.
- Das wilde Inselinnere nur bei Tag und nie allein. „Umbra House, on the north ridge, is closed for building works. Keep off.“ (`vicar_x_umbra_closed`).
- Sie liest alle neun Artikel der Charta vor; der Wortlaut steht im Code (`vicar_x_read_charter`).
- Branden fragt nach einer Altersgrenze fürs Battle Team: „No. There is a standard. Sit down, Mr. Sunflower.“ (`branden_x_asked_chancellor`).
- Am Gang stoppt Fiona neun Minuten ohne das Wort „Death“. Tomi bot 3:1, Fiona setzte dagegen (`tomi_2`).

**Die Charta-Unterschrift:**
- Ein Klemmbrett geht herum, dazu das Heft „THE ACADEMY CHARTER, WITH NOTES FOR STUDENTS“.
- Liest Rowan erst, bekommt er `or_read_page9`: Seite neun nennt den Tutor Desk (Bibliothek, Erdgeschoss, werktags ab elf; `shirin_1`). Liest er noch einmal genau, findet er den Druckfehler „shall“ statt „may“ in Artikel drei (`or_saw_misprint`; nicht für Zuspätkommer).
- `or_charter_signed` gilt, wenn Rowan vor dem Klemmbrett im Saal war.
- Noor liest das ganze Heft und unterschreibt als Letzte (`noor_x_signed_last`). Anni unterstreicht Seite neun rot.

**Teil 2: das Personal.** Jede und jeder bekommt eine Zeile, Rowan lernt alle kennen (`met_*`):
- Santángel: Tempo and Resource, Donnerstag 9 Uhr, in diesem Saal.
- Ms. Kirishima: Rules and Judging, „Chief judge“ statt „head judge“; sie korrigiert sich selbst.
- Dr. Blum: Probability and Game Theory, nächsten Dienstag; die Brille sitzt auf seinem Kopf.
- Prof. Ashdown: Lore and History, morgen um neun; dazu eine Leseliste, und alles oben auf dem Berg sei „outside the syllabus“.
- Coach Delgado lässt alle aufstehen: „Your legs are weak. Gym opens at seven.“
- Ms. Laurent: „Welcome back.“, die Stimme von drei Weltfinals; Casting and Media.
- Prof. Helical: Hologram Engineering, „Please don't tell the table.“
- Nurse Moreau fehlt wegen eines verstauchten Daumens.
- Mr. Grieve sagt genau drei Sätze: Die Nordklippen sind morsch, die Flut am Mulligan Point kommt schneller, als man gehen kann, und bei Verletzungen läutet man die Krankenstationsglocke, nicht den Leuchtturm.
- Mama Odalys ist Mrs. Fuentes („Breakfast is not optional!“).
- Chucks Sessel steht leer, ein Mantel liegt darüber.
- Nickt Rowan ein (`or_dozed`), verschläft er Ashdown und steht als Letzter auf: Delgado −1, Delgado und Gideon bezeugen `rowan_x_dozed_orientation`.
- Trixie verlässt mitten im Teil den Saal; ein rothaariger Junge mit hochgekrempelten Ärmeln zeigt ihr eine Tür. Später sitzt sie wieder auf ihrem Platz.

**Teil 3: die drei Majors.**
- Competitive Play: Santángel, neben ihm ein leerer Stuhl mit Karte „L. MANN“. Der Captain ist im Ausland auf einem Turnier (`lilia_x_empty_chair`, `lilia_x_abroad_orientation`). Dom liest ihre Karte ohne jede Betonung vor („… Play every game you can, and look after each other.“ / „End of message.“; `met_dom`).
- Game Design: Wren Ishikawa (Third-Year, Pyjamahose, goldene Jacke) vertritt Chuck. Im ersten Term gibt es einen Design Contest; die Gewinnerkarte wird gedruckt.
- Auxiliary (schwarze Jacken): Ms. Laurent. Dazu Bex Calloway: „The Top Deck goes back on air next week. Tuesdays and Fridays.“
- Die Ladder noch einmal, nur kurz, wenn `or_season_seen` gilt. Neu ist: Jeder Major führt eine eigene Standing-Liste, die über das Wohnheim im nächsten Jahr entscheidet.
- Imara Adeyemi (Treasurer) spricht elf Minuten über Smug Coins:
  - Die Börse kam mit dem Brief und ist kein Lohn.
  - Das Jobbrett zahlt am Tag der Arbeit gegen Quittung.
  - Strafen gibt es für Bibliotheksbücher, Lärm nach elf und verpasste Schichten.
  - Die Studiengebühr fürs zweite Jahr ist fällig, außer mit Stipendium.
  - Schreibt Rowan mit (`or_notes`), gibt es Imara +1; außer ihm schreiben Mikoto, Sunny und Jun-ho mit.
- Dr. Blum über Noten: A bis F, 40 Punkte Anwesenheit, 40 Lernen, 20 Prüfungen; zwei F in einem Term bedeuten Probation (`blum_x_grades`). Er verliert seine Notizen und wird dadurch besser.
- Nurse Moreau kommt herein: „Infirmary.“

**Teil 4: Charter Duels, Hausregeln, Council.**
- Ms. Kirishima über Charter Duels: Sie werden laut, namentlich, vor Zeugen und mit genanntem Einsatz geführt, sind nicht ablehnbar, einmal bis zu drei Tage aufschiebbar, und der Einsatz ist sofort fällig.
- Hausregeln: Uniform im Unterricht, Türzeiten beachten, Gäste melden sich in Rare Hall an, der Spectral Tower nur auf Einladung, Personalräume und Tunnel sind tabu, vor der Wildnis jemandem Bescheid sagen.
- Das Hologramm zeigt einen roten Kasten „UMBRA HOUSE · CLOSED · WORKS“. Hedda fragt laut, warum. Vicar: „The position is: it is closed.“ Vicar mag Hedda danach weniger.
- Der Council stellt sich vor:
  - Octavia Sterling (Präsidentin) spricht neun Minuten ohne Pause und sagt ständig „available“. Pilar spricht die Rede lautlos vorweg; je nach Platz erfährt Rowan, dass sie sie geschrieben hat (`pilar_x_writes_speeches`).
  - Sebastian Thorne (Vize): Genehmigungen und Sanktionen, „not this term“.
  - Imara.
  - Tavita Leota (Head Proctor): „First one's free.“
  - Pilar Estévez (Events und Presse): Die Club Fair ist morgen um 14:30 auf dem Quad.

**Teil 5: der Gründer.**
- Chuck Kaboom kommt zu spät und erzählt 90 Sekunden aus den Sandlands mit Tarleinn, Rowans Hero-Karte und Online-Name (`or_chuck_story`, `chuck_x_tarleinn`). Ashdown: „An excellent primary source. For what Mr. Kaboom believes.“ Chuck unterrichtet freitags Card Design Basics im Design Lab.
- Stundenpläne (`or_timetable`), Unterricht ab morgen, erste Glocke 08:40:
  - Mittwoch: Lore and History, 9 Uhr hier; Table Practicum, 11:30 in den Trial Domes.
  - Donnerstag: Tempo and Resource; Rules and Judging.
  - Freitag: Card Design Basics im Design Lab; Table Practicum.
  - Montag wie Donnerstag.
  - Dienstag: Physical Conditioning im Gym; Probability and Game Theory.
- Pilar verliest die Tourgruppen: Commons mit Tavita, Rare Hall mit Pilar, Spectral Tower mit Sebastian; Treffpunkt 11 Uhr am Brunnen (`or_tours_announced`).
- Ende um 10:54 statt 10:45; Teobalt schreibt die Zeit auf.

**Flüsterwahlen** mit den Sitznachbarn, jeweils mit Zuneigung (Einzelheiten im GEN-Block): Nathan, Baylee, Marit, Fiona, Victoria, Jun-ho, Sammy, Tobias und Pippa. Pippa fotografiert Lilias leeren Stuhl (Foto `or_lilia_chair`, nur bei `back`).

**Ende:** Flag `or_hall_done` (bis zum Schluss da) bzw. `or_hall_partial` (zu spät gekommen). Danach folgt ohne freie Pause `or_tour`.

## Ton
Eine lange, gut getaktete Ensembleszene. Die Redner sind trocken-komisch, jede mit einer Marotte. Die Flüsterwahlen mit den Nachbarn bringen Wärme. Nur die Kanzlerin setzt beim Thema Umbra einen kühlen Ton.

## Offene Fäden
- Umbra House: „closed for building works, keep off“, Heddas Frage und Vicars Abwehr.
- Der Druckfehler „shall“/„may“ in Artikel drei; Anni hat ihn gefunden, Noor erwähnt ihn beim Mittag.
- Viktors fehlende Unterschrift.
- Trixie verlässt den Saal mitten in der Orientation; das bleibt unerklärt.
- Chucks Tarleinn-Geschichte berührt Rowans Online-Namen.
- Lilia ist abwesend. Außerdem stehen an: The Top Deck ab nächster Woche, die Club Fair morgen, Wrens Design Contest.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~5919 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_hall` — 50-orientation.js:572 · ~5919 Wörter

**Auslöser:**
- Ereignis `or_hall` → `or_hall`, Tag 2 08:30–10:54

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht s.minutes > T_START]
  - „Sit with the Commons, by Nathan and Baylee.“ → $or_seat = "commons"
  - „Take the front row, by the pit.“ → $or_seat = "front"
  - „Sit on the aisle, by [[fiona|the pale girl in black lace]].“ → $or_seat = "aisle"
  - „Sit at the back of the first-year rows.“ → $or_seat = "back"
- Auswahl [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k]
  - „"Everybody's scared of her. That's the point."“ → Affection nathan +1 (Said everybody's scared of her)
  - „"Shh."“ → Affection baylee +1 (Kept Nathan quiet in the hall)
- Auswahl [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k]
  - „"You'd have used the pit."“ → Affection marit +1 (Talked staging with her)
  - „Nod, and keep watching.“
- Auswahl [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k]
  - „"Who bets on a thing like that?"“ → Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“); Affection fiona +1 (Asked about her bet)
  - „"You timed her?"“
- Auswahl [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k]
  - „"How long can you keep it up?"“ → Affection victoria +1 (Asked about her stillness without teasing)
  - „Keep still yourself, for the count.“
- Auswahl [Option „Read the booklet first. All of it.“ › wenn !or_hall_partial]
  - „Read the note on Article Three again, slowly.“ → +or_saw_misprint
  - „Close it. Sign.“
- Auswahl
  - „Sign it.“
  - „Read the booklet first. All of it.“ → +or_read_page9; Rowan erfährt shirin_1 („She runs the Tutor Desk on the Library's ground floor: she matches students to tutors, bo…“)
- Auswahl [wenn s.vars.or_seat === k]
  - „"Do you note everything?"“ → Rowan erfährt junho_x_notes_games („He notes every turn of a game on his tablet and goes over it afterward.“)
  - „"So did I."“ → Affection junho +1 (Noticed the same thing he did)
- Auswahl
  - „Pinch the back of your hand and listen.“
  - „Rest your eyes. Just for a minute.“ → +or_dozed
- Auswahl [wenn s.vars.or_seat === k]
  - „"Yours are trees, Baylee."“ → Affection baylee +1 (Stood up for his legs)
  - „Say nothing.“
- Auswahl [wenn s.vars.or_seat === k]
  - „"Practice, I expect."“ → Affection sammy +1 (Took his question seriously)
  - „"Ask her."“ → Affection sammy -1 (Told him to just ask Fiona)
- Auswahl [wenn s.vars.or_seat === k]
  - „"Should we wake him?"“ → Affection tobias +1 (Let Dmitri sleep)
  - „Leave him be.“
- Auswahl
  - „Take notes. By hand.“ → +or_notes; Affection imara +1 (Took notes on credits); imara bezeugen rowan_x_handwritten_notes („He takes lecture notes by hand instead of photographing the slides.“)
  - „Just listen.“
- Auswahl [wenn s.vars.or_seat === k]
  - „"That's a really good crab."“ → Affection nathan +1 (Admired his crab)
  - „"Write down the fines, Nathan."“
- Auswahl [wenn s.vars.or_seat === k]
  - „"If you already understand it."“ → Affection junho +1 (Finished his thought better than he had); Rowan erfährt junho_x_ladder_minutes („He timed the Ladder explanations on Orientation morning: twenty-six minutes in three piec…“)
  - „"You counted the dark?"“ → Rowan erfährt junho_x_ladder_minutes („He timed the Ladder explanations on Orientation morning: twenty-six minutes in three piec…“)
- Auswahl [wenn s.vars.or_seat === k]
  - „"Maybe she wanted the chair to get it."“ → Affection pippa +1 (Wondered about it with her)
  - „"I'd mind too."“
- Auswahl [wenn s.vars.or_seat === k]
  - „"I won't be the first."“ → Affection victoria +1 (Respected the end of her row)
  - „Smile, and say nothing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt silas_1 („He keeps the grounds, the lighthouse, the clock tower's winding and every key on campus.“) — wenn nicht s.minutes > T_START
- lernt junho kennen (Park Jun-ho) — wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k
- Rowan erfährt freya_x_eyes_closed („She listens to long speeches at the back with her eyes closed; where she is from, speeche…“) — wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k
- +or_hall_partial — wenn s.minutes > T_START
- $or_seat = "back" — wenn s.minutes > T_START
- Rowan erfährt sunny_7 („She cannot sit still through a lecture and takes notes standing at the back.“) — wenn s.minutes > T_START
- Rowan erfährt vicar_habit („'The position is —'“) — wenn nicht s.minutes > T_START
- Rowan erfährt vicar_x_umbra_closed („She told the first-years that Umbra House on the north ridge is closed for building works…“) — wenn nicht s.minutes > T_START
- Rowan erfährt vicar_x_read_charter („At Orientation she read all nine articles of the Charter aloud, word for word, before the…“), vicar_x_welcome („Her Orientation welcome took nine minutes: four years, three majors, one Ladder; the Acad…“) — wenn nicht s.minutes > T_START
- Rowan erfährt fiona_x_timed_chancellor („She timed the Chancellor's welcome and the council president's speech with a silver pocke…“) — wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k
- Rowan erfährt branden_x_asked_chancellor („At Orientation he asked the Chancellor in front of everyone whether there is an age limit…“) — wenn nicht s.minutes > T_START
- Rowan erfährt victoria_x_chose_end_of_row („On her first evening she chose something for her own card: 'the end of a row' at Orientat…“) — wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k
- +or_charter_signed
- Rowan erfährt noor_x_signed_last („At Orientation she read the whole Charter booklet, every page, while the hall waited, and…“), noor_x_reads_charter („She reads the Academy Charter for pleasure, one article at a time, several times over.“)
- lernt santangel kennen (Prof. Santángel)
- Rowan erfährt santangel_2 („His highest praise is 'adequate'.“)
- lernt hana kennen (Ms. Kirishima)
- Rowan erfährt hana_x_corrected_herself („Introducing herself at Orientation she corrected a term in her own sentence: 'chief judge…“), hana_1 („She is the youngest instructor at the Academy and by far the strictest about procedure.“)
- lernt blum kennen (Dr. Blum)
- Rowan erfährt blum_1 („His glasses are always on his head.“)
- lernt ashdown kennen (Prof. Ashdown) — wenn nicht !!s.flags[k]
- Rowan erfährt ashdown_2 („She says 'that's outside the syllabus' more than any other sentence.“) — wenn nicht !!s.flags[k]
- Rowan erfährt ashdown_x_reading_list_talk („She spent three of her four Orientation minutes reading out a reading list far too fast f…“) — wenn nicht !!s.flags[k]
- lernt rox kennen (Coach Delgado)
- Rowan erfährt rox_x_stand_up („At Orientation she made the whole hall stand up and sit down again, told everyone their l…“) — wenn nicht !!s.flags[k]
- Rowan erfährt rox_x_stand_up („At Orientation she made the whole hall stand up and sit down again, told everyone their l…“), rox_habit („'Again.'“) — wenn !!s.flags[k]
- Affection rox -1 (Stood up last, half asleep) — wenn !!s.flags[k]
- rox, gideon bezeugen rowan_x_dozed_orientation („He nodded off at Orientation and stood up last when Coach Delgado had…“) — wenn !!s.flags[k]
- lernt vivienne kennen (Ms. Laurent)
- Rowan erfährt vivienne_x_welcome_back („At Orientation she said 'Welcome back' in her broadcast voice, and thirty people turned r…“), vivienne_x_composure („She tells first-years that composure on camera is a profession, not a temperament: it can…“), vivienne_x_famous_caster („She was a famous caster; her voice is one people have heard before.“)
- lernt helical kennen (Prof. Helical)
- Rowan erfährt helical_x_lights_on („The Chancellor introduced him at Orientation as 'the man who keeps the lights on'; the ho…“), helical_habit („'Forgive me —' before correcting someone, including himself“)
- lernt silas kennen (Mr. Grieve)
- Rowan erfährt silas_x_three_sentences („His whole Orientation speech, from the back doors: the north cliffs are rotten, the tide …“)
- Rowan erfährt odalys_x_mrs_fuentes („Her surname is Fuentes: at Orientation the Chancellor introduced her as 'our Mrs. Fuentes…“)
- Rowan erfährt sammy_x_imitates_fiona („He copies Fiona's walk, her pauses and her manner, and takes notes on them.“) — wenn s.vars.or_seat === k
- Rowan erfährt dmitri_2 („He sleeps through most morning lectures with his eyes open.“) — wenn s.vars.or_seat === k
- Rowan erfährt santangel_x_forgives („He tells first-years that the Ladder forgives everything except not playing.“), lilia_x_empty_chair („At Orientation the captain's chair stood empty beside Prof. Santángel with a folded card …“), lilia_x_abroad_orientation („She spent the first three weeks of term off the island, at a tournament abroad and then t…“)
- lernt dom kennen (Dominic Achterberg)
- Rowan erfährt dom_x_read_lilia_card („At Orientation he read the captain's three sentences off an index card, word for word and…“)
- Pippa-Foto „the captain's empty chair at Orientation, a folded card on …“ — wenn s.vars.or_seat === k
- lernt wren kennen (Wren Ishikawa)
- Rowan erfährt wren_x_stand_in („At Orientation she presented Game Design in place of the absent Founder, ink to the knuck…“), wren_habit („thinking aloud in little hums before she answers“)
- lernt bex kennen (Bex Calloway)
- Rowan erfährt bex_habit („'BREAKING:' before a piece of gossip“), bex_1 („She runs the campus stream 'The Top Deck' and half the island watches it nightly.“)
- Rowan erfährt zeynep_1 („She is the ladder registrar: every ranked result on the island is signed at her table and…“) — wenn nicht or_season_seen
- Rowan erfährt santangel_x_season_rules („He opened Season 1 from the clock-tower steps: ranked challenges within twenty places, th…“), santangel_2 („His highest praise is 'adequate'.“) — wenn nicht or_season_seen
- Rowan erfährt santangel_x_season_rules („He opened Season 1 from the clock-tower steps: ranked challenges within twenty places, th…“)
- lernt imara kennen (Imara Adeyemi)
- Rowan erfährt imara_x_credits_talk („At Orientation she explained the money: Smug Coins are the island's money, the starting p…“), imara_habit („'Show me the receipt.'“)
- Rowan erfährt nathan_x_crab_notes („His class notes are mostly drawings: one very good crab.“) — wenn s.vars.or_seat === k
- Rowan erfährt blum_x_grades („Grades: every course is graded A to F each term, forty points for attendance, forty for s…“), blum_x_lost_notes („At Orientation he lost his notes after the second slide, in the dark, and by general agre…“), blum_habit („losing his thread and deciding the new one is better“)
- lernt camille kennen (Nurse Moreau)
- Rowan erfährt camille_x_infirmary_word („She missed most of Orientation over a sprained thumb, came in late, stood up, said 'Infir…“)
- Rowan erfährt zeynep_1 („She is the ladder registrar: every ranked result on the island is signed at her table and…“) — wenn s.minutes > T_START › wenn nicht s.minutes < T_SIGN › wenn nicht s.minutes < T_B2 › wenn nicht s.minutes…
- Rowan erfährt santangel_x_season_rules („He opened Season 1 from the clock-tower steps: ranked challenges within twenty places, th…“), santangel_2 („His highest praise is 'adequate'.“) — wenn s.minutes > T_START › wenn nicht s.minutes < T_SIGN › wenn nicht s.minutes < T_B2 › wenn nicht s.minutes…
- Rowan erfährt santangel_x_season_rules („He opened Season 1 from the clock-tower steps: ranked challenges within twenty places, th…“) — wenn s.minutes > T_START › wenn nicht s.minutes < T_SIGN › wenn nicht s.minutes < T_B2 › wenn nicht s.minutes…
- Rowan erfährt imara_x_credits_talk („At Orientation she explained the money: Smug Coins are the island's money, the starting p…“) — wenn s.minutes > T_START › wenn nicht s.minutes < T_SIGN › wenn nicht s.minutes < T_B2 › wenn nicht s.minutes…
- Rowan erfährt blum_x_grades („Grades: every course is graded A to F each term, forty points for attendance, forty for s…“), blum_x_lost_notes („At Orientation he lost his notes after the second slide, in the dark, and by general agre…“) — wenn s.minutes > T_START › wenn nicht s.minutes < T_SIGN › wenn nicht s.minutes < T_B2 › wenn nicht s.minutes…
- Rowan erfährt lilia_x_empty_chair („At Orientation the captain's chair stood empty beside Prof. Santángel with a folded card …“) — wenn s.minutes > T_START › wenn nicht s.minutes < T_SIGN › wenn nicht s.minutes < T_B2 › wenn nicht s.minutes…
- … und 22 weitere

**Figuren (Anzahl Redezeilen):** vicar (23), santangel (19), junho (7), fiona (5), hana (5), pippa (5), nathan (4), victoria (4), blum (3), chuck (3), imara (3), marit (3), rox (3), vivienne (3), ashdown (2), pilar (2), sammy (2), tobias (2), baylee (1), bex (1), branden (1), camille (1), dom (1), hedda (1), helical (1), octavia (1), sebastian (1), silas (1), tavita (1), wren (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `or_hall_partial` → Logik in 50-orientation.js, Logik in 51-orientation-tours.js
- weiß `vicar_x_umbra_closed` („She told the first-years that Umbra House on the north ridge is close…“) → `umb_vicar_walk` (Tag 3–26, „Der Morgenrundgang der Kanzlerin“)
- `or_saw_misprint` → `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“), Freetime anni
- `or_charter_signed` → `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“), `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“), `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“)
- weiß `santangel_x_season_rules` („He opened Season 1 from the clock-tower steps: ranked challenges with…“) → `or_board_read` (Tag 2, „Die Ladder-Tafel in Ruhe lesen“)
- weiß `octavia_x_council_hours` („The student council takes petitions at noon on weekdays and sits on M…“) → Freetime octavia
- `or_hall_done` → Logik in 50-orientation.js, Logik in 51-orientation-tours.js
<!-- GEN:END -->
