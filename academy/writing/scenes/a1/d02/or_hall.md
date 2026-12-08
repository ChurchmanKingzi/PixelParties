---
id: or_hall
title: TODO
day: 2
time: "08:30"
block: 
strand: spine
duty: mandatory
covers: [or_hall]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~5908 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_hall` — 50-orientation.js:572 · ~5908 Wörter

**Auslöser:**
- Ereignis `or_hall` → `or_hall`, Tag 2 08:30–10:54

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Sit with the Commons, by Nathan and Baylee.“ → $or_seat = "commons"
  - „Take the front row, by the pit.“ → $or_seat = "front"
  - „Sit on the aisle, by [[fiona|the pale girl in black lace]].“ → $or_seat = "aisle"
  - „Sit at the back of the first-year rows.“ → $or_seat = "back"
- Auswahl [wenn s.vars.or_seat === k]
  - „"Everybody's scared of her. That's the point."“ → Affection nathan +1 (Said everybody's scared of her)
  - „"Shh."“ → Affection baylee +1 (Kept Nathan quiet in the hall)
- Auswahl [wenn s.vars.or_seat === k]
  - „"You'd have used the pit."“ → Affection marit +1 (Talked staging with her)
  - „Nod, and keep watching.“
- Auswahl [wenn s.vars.or_seat === k]
  - „"Who bets on a thing like that?"“ → Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“); Affection fiona +1 (Asked about her bet)
  - „"You timed her?"“
- Auswahl [wenn s.vars.or_seat === k]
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
- Rowan erfährt silas_1 („He keeps the grounds, the lighthouse, the clock tower's winding and every key on campus.“)
- lernt junho kennen (Park Jun-ho) — wenn s.vars.or_seat === k
- Rowan erfährt freya_x_eyes_closed („She listens to long speeches at the back with her eyes closed; where she is from, speeche…“) — wenn s.vars.or_seat === k
- +or_hall_partial
- $or_seat = "back"
- Rowan erfährt sunny_7 („She cannot sit still through a lecture and takes notes standing at the back.“)
- Rowan erfährt vicar_habit („'The position is —'“)
- Rowan erfährt vicar_x_umbra_closed („She told the first-years that Umbra House on the north ridge is closed for building works…“)
- Rowan erfährt vicar_x_read_charter („At Orientation she read all nine articles of the Charter aloud, word for word, before the…“), vicar_x_welcome („Her Orientation welcome took nine minutes: four years, three majors, one Ladder; the Acad…“)
- Rowan erfährt fiona_x_timed_chancellor („She timed the Chancellor's welcome and the council president's speech with a silver pocke…“) — wenn s.vars.or_seat === k
- Rowan erfährt branden_x_asked_chancellor („At Orientation he asked the Chancellor in front of everyone whether there is an age limit…“)
- Rowan erfährt victoria_x_chose_end_of_row („On her first evening she chose something for her own card: 'the end of a row' at Orientat…“) — wenn s.vars.or_seat === k
- +or_charter_signed
- Rowan erfährt noor_x_signed_last („At Orientation she read the whole Charter booklet, every page, while the hall waited, and…“), noor_x_reads_charter („She reads the Academy Charter for pleasure, one article at a time, several times over.“)
- lernt santangel kennen (Prof. Santángel)
- Rowan erfährt santangel_2 („His highest praise is 'adequate'.“)
- lernt hana kennen (Ms. Kirishima)
- Rowan erfährt hana_x_corrected_herself („Introducing herself at Orientation she corrected a term in her own sentence: 'chief judge…“), hana_1 („She is the youngest instructor at the Academy and by far the strictest about procedure.“)
- lernt blum kennen (Dr. Blum)
- Rowan erfährt blum_1 („His glasses are always on his head.“)
- lernt ashdown kennen (Prof. Ashdown)
- Rowan erfährt ashdown_2 („She says 'that's outside the syllabus' more than any other sentence.“)
- Rowan erfährt ashdown_x_reading_list_talk („She spent three of her four Orientation minutes reading out a reading list far too fast f…“)
- lernt rox kennen (Coach Delgado)
- Rowan erfährt rox_x_stand_up („At Orientation she made the whole hall stand up and sit down again, told everyone their l…“)
- Rowan erfährt rox_x_stand_up („At Orientation she made the whole hall stand up and sit down again, told everyone their l…“), rox_habit („'Again.'“)
- Affection rox -1 (Stood up last, half asleep)
- rox, gideon bezeugen rowan_x_dozed_orientation („He nodded off at Orientation and stood up last when Coach Delgado had…“)
- lernt vivienne kennen (Ms. Laurent)
- Rowan erfährt vivienne_x_welcome_back („At Orientation she said 'Welcome back' in her broadcast voice, and thirty people turned r…“), vivienne_x_composure („She tells first-years that composure on camera is a profession, not a temperament: it can…“), vivienne_x_famous_caster („She was a famous caster; her voice is one people have heard before.“)
- lernt helical kennen (Prof. Helical)
- Rowan erfährt helical_x_lights_on („The Chancellor introduced him at Orientation as 'the man who keeps the lights on'; the ho…“), helical_habit („'Forgive me —' before correcting someone, including himself“)
- lernt silas kennen (Mr. Grieve)
- Rowan erfährt silas_x_three_sentences („His whole Orientation speech, from the back doors: the north cliffs are rotten, the tide …“)
- Rowan erfährt odalys_x_mrs_fuentes („Her surname is Fuentes: at Orientation the Chancellor introduced her as 'our Mrs. Fuentes…“)
- Rowan erfährt sammy_x_imitates_fiona („He copies Fiona's walk, her pauses and her manner, and takes notes on them.“) — wenn s.vars.or_seat === k
- Rowan erfährt dmitri_2 („He sleeps through most morning lectures with his eyes open.“) — wenn s.vars.or_seat === k
- Rowan erfährt santangel_x_forgives („He tells first-years that the Ladder forgives everything except not playing.“), lilia_x_empty_chair („At Orientation the captain's chair stood empty beside Prof. Santángel with a folded card …“), lilia_x_abroad_orientation („In the first week of term she was abroad, playing a tournament; she missed Orientation an…“)
- lernt dom kennen (Dominic Achterberg)
- Rowan erfährt dom_x_read_lilia_card („At Orientation he read the captain's three sentences off an index card, word for word and…“)
- Pippa-Foto „the captain's empty chair at Orientation, a folded card on …“ — wenn s.vars.or_seat === k
- lernt wren kennen (Wren Ishikawa)
- Rowan erfährt wren_x_stand_in („At Orientation she presented Game Design in place of the absent Founder, ink to the knuck…“), wren_habit („thinking aloud in little hums before she answers“)
- lernt bex kennen (Bex Calloway)
- Rowan erfährt bex_habit („'BREAKING:' before a piece of gossip“), bex_1 („She runs the campus stream 'The Top Deck' and half the island watches it nightly.“)
- Rowan erfährt zeynep_1 („She is the ladder registrar: every ranked result on the island is signed at her table and…“)
- Rowan erfährt santangel_x_season_rules („He opened Season 1 from the clock-tower steps: ranked challenges within twenty places, th…“), santangel_2 („His highest praise is 'adequate'.“)
- Rowan erfährt santangel_x_season_rules („He opened Season 1 from the clock-tower steps: ranked challenges within twenty places, th…“)
- lernt imara kennen (Imara Adeyemi)
- Rowan erfährt imara_x_credits_talk („At Orientation she explained the money: Smug Coins are the island's money, the starting p…“), imara_habit („'Show me the receipt.'“)
- Rowan erfährt nathan_x_crab_notes („His class notes are mostly drawings: one very good crab.“) — wenn s.vars.or_seat === k
- Rowan erfährt blum_x_grades („Grades: every course is graded A to F each term, forty points for attendance, forty for s…“), blum_x_lost_notes („At Orientation he lost his notes after the second slide, in the dark, and by general agre…“), blum_habit („losing his thread and deciding the new one is better“)
- lernt camille kennen (Nurse Moreau)
- Rowan erfährt camille_x_infirmary_word („She missed most of Orientation over a sprained thumb, came in late, stood up, said 'Infir…“)
- Rowan erfährt imara_x_credits_talk („At Orientation she explained the money: Smug Coins are the island's money, the starting p…“)
- Rowan erfährt blum_x_grades („Grades: every course is graded A to F each term, forty points for attendance, forty for s…“), blum_x_lost_notes („At Orientation he lost his notes after the second slide, in the dark, and by general agre…“)
- Rowan erfährt lilia_x_empty_chair („At Orientation the captain's chair stood empty beside Prof. Santángel with a folded card …“)
- Rowan erfährt hana_x_charter_duels („Charter Duels: a challenge made aloud, by name, before a witness, with a stated ante cann…“)
- Rowan erfährt hana_x_house_rules („House rules: uniform in class; every door has its hours; guests sign in at Rare Hall; the…“)
- Haltung vicar→hedda -1 (Asked about Umbra House in front of the hall)
- … und 17 weitere

**Figuren (Anzahl Redezeilen):** vicar (23), santangel (19), junho (7), fiona (5), hana (5), pippa (5), nathan (4), victoria (4), blum (3), chuck (3), imara (3), marit (3), rox (3), vivienne (3), ashdown (2), pilar (2), sammy (2), tobias (2), baylee (1), bex (1), branden (1), camille (1), dom (1), hedda (1), helical (1), octavia (1), sebastian (1), silas (1), tavita (1), wren (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `or_hall_partial` → Logik in 50-orientation.js, Logik in 51-orientation-tours.js
- weiß `vicar_x_umbra_closed` („She told the first-years that Umbra House on the north ridge is close…“) → `umb_vicar_walk` (Tag 2–14)
- `or_charter_signed` → `or_tour_stations` (Tag 2), `or_lunch_tables` (Tag 2), `umb_yearbook` (Tag 4)
- weiß `santangel_x_season_rules` („He opened Season 1 from the clock-tower steps: ranked challenges with…“) → `or_board_read` (Tag 2)
- weiß `octavia_x_council_hours` („The student council takes petitions at noon on weekdays and sits on M…“) → Freetime octavia
- `or_hall_done` → Logik in 50-orientation.js, Logik in 51-orientation-tours.js
<!-- GEN:END -->
