---
id: or_tour_stations
title: Die Commons-Tour mit Tavita von Brunnen bis Tor
day: 2
time: "11:00"
block: Campus-Tour
strand: spine
duty: mandatory
thread: orientation
covers: [or_s_fountain, or_s_arcade, or_s_library, or_s_arena, or_bet_settle, or_s_domes, or_s_terraces, or_s_lunch, or_t2_start, or_s_lab, or_s_studio, or_s_gym, or_s_infirmary, or_s_greenhouse, or_s_theater, or_s_rare, or_s_gate, or_s_end]
status: ok
---

# Die Commons-Tour mit Tavita von Brunnen bis Tor

## Kurzfassung
Am Brunnen teilen sich die drei Häuser auf; die Commons bekommen Tavita Leota, der jeden Namen aufruft („Seventeen of eighteen“, Hale fehlt). Die Quad-Runde endet mit dem Blick nach Norden auf das eingerüstete Umbra House. Danach folgen Arkade und Jobbrett mit Tomis Wette, Bibliothek, Great Arena (Viktor stößt dazu, Gideon stichelt gegen Inya, Ed klettert die Wand hoch), Trial Domes und Terraces. Nach dem Mittag kommen Design Lab, Broadcast Studio, Gym und Pool, Krankenstation, Rare Hall mit Blick auf den Spectral Tower, das Tor und ein Abschlussquiz am Brunnen. Um 14:00 ist die Gruppe frei; um 15:00 trainiert das Battle Team.

## Festgelegt
**Brunnen (`or_s_fountain`):**
- Pilar führt Rare Hall (Bibliothek, Council Chamber, Workshops, Mittag um halb eins, „We are going to be ON TIME! … Ish!“). Sebastian führt den Tower ohne laute Stimme.
- Tavita stellt sich vor (`met_tavita`, `tavita_1`): vierter Jahrgang, Old Row, Head Proctor, „which means I count people“. Er ruft die Namen auf; Hale fehlt („He'll turn up. They always turn up.“).
- Tavitas Regeln (`tavita_x_tour_guide`, `tavita_x_counts_once`): An jeder Station wird gezählt; wer sich verläuft, bleibt stehen; niemand klettert irgendwo hinauf.
- Je nach Vorgeschichte:
  - Rowan wurde geholt (`or_fetched`): Tavita −1.
  - Rowan war nicht im Saal: Tavita bemerkt es. Ohne Unterschrift sagt er „Council desk, noon … Probably me.“
  - Rowan kam zu spät (`or_hall_partial`): ein kurzer Satz dazu.

**Quad-Runde:**
- Der Uhrturm hat Kartensymbole statt Ziffern und eine grüne Glocke. Mr. Grieve stellt sie, sie geht zwei Minuten vor (`silas_x_bell_fast`).
- Lecture Hall: Tavita sagt „Nine fire exits“, Leona zählt elf (`leona_x_fire_exits`).
- Kanzlerinnenbüro: Ihre Balkonlampe ist nachts das letzte Licht.
- Council Chamber: Petitionen mittags, Sitzungen Montag und Donnerstag um 14 Uhr. „Nobody comes.“ Hedda will kommen, wegen der Statue.
- Faculty Wing: Sprechstunden werktags von 2 bis 5. Livvie: „That's free tutoring.“

**Umbra (`or_umbra`, Hauptplot):** eigene Karte `or_umbra.md` (Blick nach Norden auf Umbra House am Ende der Quad-Runde).

**Arkade (`or_s_arcade`):**
- Store: 8 bis 20 Uhr, Montag bis Samstag; keine Einzelkarten, „try town“.
- Cati an der Postluke: Die Fähre fährt mittwochs und samstags. Was bis heute Abend in ihrem Kasten liegt, geht morgen mit (`cati_x_mail_deadline`).
- Jobbrett: gelb heißt Campus, grün Stadt, rot „somebody's in trouble“; neue Zettel montags. Imara zahlt nur gegen unterschriebenen Zettel (`imara_x_pay_table`). Livvie trägt sich viermal ein.
- Tomis Wette, ob bis zum Mittag einer verloren geht (`vars.ort_bet` = some/none, Einsatz 10 SC). Sie wird nach Eds Kletterei abgerechnet (`or_bet_settle`: „some“ gewinnt 20 SC).

**Bibliothek (`or_s_library`):**
- Shirin Daneshvar am Tutor Desk (`met_shirin`, `shirin_x_library_hours`). Geöffnet 8 bis 22 Uhr. Die Stahltür im dritten Stock führt ins Card Archive, nur mit schriftlicher Erlaubnis.
- Leona und kurz auch Inya starren auf die Archivtür.
- Wahl, wenn Nathan losschreit: ihm den Ellbogen geben (Shirin +1), ihn lassen (Nathan +1, Shirin −1) oder Shirin nach dem Archiv fragen (`shirin_x_archive_rule`, Shirin +1).

**Great Arena (`or_s_arena`, ab 12:05):**
- 4000 Plätze, Heroes drei Stockwerke hoch. Training werktags 15 bis 18 Uhr, heute die erste Einheit (`rox_x_arena_practice`). Bühne und Licht gehören Gani Villaluz.
- Viktor kommt vom Leuchtturm („Present.“ „Since when?“ „Since now.“): „Eighteen.“ (`viktor_x_skipped_hall`, `viktor_x_saw_from_light`). Der Wärter ist bis zehn auf dem Quad; Rowans Wahl dazu führt zu `or_viktor_keeper` (Viktor +1; Folge in `umb_door`: „You had his mornings worked out at the Arena.“).
- Sebastian: „by invitation“ (`sebastian_x_by_invitation`). Gideon: „Gray collars sit in the upper tier“. Wahl:
  - für Inya sprechen → Inya +1, Gideon −1, `or_arena_answered` (Folgen: Gideon in `bt_fetch` und im Gauntlet `rl_finale`);
  - Inya antworten lassen („Come down to the Terraces after two“, `inya_x_never_backs_down`);
  - zu Tobias sehen → Tobias +1.
- Lilia ist auf einem Turnier, „Her chair is kept“.
- Ed klettert auf den Sims, Tavita hebt ihn am Gürtel herunter: „That's one.“ (`ed_x_arena_ledge`).

**Trial Domes (`or_s_domes`):**
- Zeynep sitzt mittags hier (`zeynep_1`). Maisie hockt am Bodengitter über der Technik (`maisie_x_plant_grate`), Prof. Helical ist dabei (`met_helical`, „Magic lanterns with good manners“).
- Wahl: Maisie (Maisie +1), Zeynep nach der Buchung fragen (`zeynep_x_booking`) oder Helical fragen (Helical +1).

**Terraces (`or_s_terraces`):**
- Ranked wird eigentlich hier gespielt; abends sitzt die Registrarin unten an den Stufen.
- Rana setzt sich allein an einen Tisch. Inya: „Two o'clock … I'm here.“
- Wahl: schweigend bei Rana sitzen (`rana_x_unplayed_tables`, Rana +1), Inya „after two“ zusagen (Inya +1, `or_inya_after_two`; Folge in `rl_start`) oder aufs Meer schauen.

**Mittag (`or_s_lunch`, `or_t2_start`):**
- Alle drei Touren treffen zugleich an der Mess ein, Pilar hat es so geplant. Danach `or_lunch`.
- Um 13:05 kommt Tavitas Zweite-Hälfte-Ansage: „back on the Quad by two“. Dmitri schenkt Rowan Kaffee aus der Thermoskanne (`dmitri_5`).

**Zweite Hälfte:**
- Design Lab (`or_s_lab`):
  - Wren schneidet einen Rahmen (`wren_x_prototype_lab`). Chucks Werkstatt mit Halbtür; montags nachmittags gibt es Geschichten (`chuck_x_story_hour`). Inya mustert die verriegelte Tür.
  - Wahl: mit Wren reden (`met_wren`, Wren +1), anklopfen (Tavita −1; „That's two. I remember.“, falls schon `ort_free_used`) oder die Pinnwände ansehen (Motte mit Krone, „COURT?“).
- Broadcast Studio (`or_s_studio`):
  - Bex hält Karten hoch („HELLO COMMONS“, „PLUS ULTRA!“; `bex_x_on_air_lamp`).
  - Tavita: „The Top Deck goes out from here, Tuesdays and Fridays at seven, when the season's running. Starts next Tuesday.“ (Premiere Tag 9, passt zu Bex im Saal: „next week“).
  - Zurückwinken → „THE WILDCARD!“ (`bex_x_wildcard_card`, Bex +1).
- Gym und Pool (`or_s_gym`):
  - Coach Delgado lässt alle Planke halten (`met_rox`). Die graue Bahnleine liegt außen zum Meer hin. Inya und Baylee meiden das Becken.
  - Wahl: durchhalten (`rox_habit`, Rox +1), nach dem Team fragen („Three o'clock. Arena.“, Rox +1) oder frech sein (Rox −1).
- Krankenstation (`or_s_infirmary`): Nurse Moreau (`met_camille`, `camille_1`). Der Arzt kommt donnerstags mit eigenem Boot. Livvie atmet auf: Behandlung ist „in the fees“.
- Rare Hall (`or_s_rare`):
  - Gäste melden sich an. Der Spectral Tower steht auf der Westklippe, Zutritt nur auf Einladung (Ort `spectral_lobby`). Freddie lädt bis Freitag „half of you up for tea“ ein.
  - Wahl: Club Fair (morgen, Tavita +1), Einladungen, winken.
- Tor (`or_s_gate`):
  - Pförtnerloge zum Austragen. Port Mulligan liegt eine halbe Stunde zu Fuß entfernt, die Fähre fährt mittwochs und samstags vormittags. Saoirse wohnt auf dem Dachboden des Bootshauses.
  - Jungle Trail und Cliff Path: nur bei Tag, nie allein (`tavita_x_never_alone`). Hinter dem Observatorium ist der Gratpfad gesperrt; Viktor fragt danach (`or_viktor_ridgepath`, `viktor_x_asked_ridge_path`; Rowan denkt in `umb_door` daran). Ed: „Is two alone?“
- Ende (`or_s_end`):
  - Quiz mit drei Fragen: Arzt donnerstags, Bibliothek bis 22 Uhr, „when the registrar stamps it“. Alle drei richtig → Booster Pack, `or_quiz_won`, Tavita +1; zwei richtig → Tavita +1. Livvie hat ihren Booster schon.
  - Um 14:00 läutet die Glocke zwei Minuten zu früh. Tavita kündigt das Battle-Team-Training um 15:00 in der Arena an (Captain abwesend).
  - Nathan fragt, ob Rowan hingeht; Inya wartet am Schattentisch auf den Terraces.
  - Flags `or_tour_done`, `or_tour2_done`.

**Nur noch in alten Spielständen (keine Stationen mehr):** Greenhouse (`or_s_greenhouse`: Grieves Stuhl, Baylees Setzlinge, Trixies Biene) und Theater (`or_s_theater`: Fionas Geisterlicht, Sammys Traum) sind seit 8.12.2026 keine Stationen mehr.

## Ton
Ein freundlicher Rundgang voller Infos. Tavita ist die ruhige, riesige Konstante („First one's free, bro.“, „Mild as milk.“). Jede Station bekommt einen Figurenmoment, und der Umbra-Blick ist der einzige leise unheimliche Ton.

## Offene Fäden
- Umbra House: siehe `or_umbra.md`.
- Inya will um zwei auf die Terraces, Rowan hat womöglich zugesagt.
- Viktor und der Gratpfad hinter dem Observatorium.
- Das Card Archive (Leona, Inya). Chucks verriegelte Werkstatt (Inya).
- Leonas elf Notausgänge.
- Bex' „Wildcard“-Etikett.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (18, zusammen ~7052 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_s_fountain` — 51-orientation-tours.js:508 · ~1247 Wörter
- `or_s_arcade` — 51-orientation-tours.js:685 · ~505 Wörter
- `or_s_library` — 51-orientation-tours.js:725 · ~488 Wörter
- `or_s_arena` — 51-orientation-tours.js:761 · ~804 Wörter
- `or_bet_settle` — 51-orientation-tours.js:838 · ~56 Wörter
- `or_s_domes` — 51-orientation-tours.js:846 · ~419 Wörter
- `or_s_terraces` — 51-orientation-tours.js:878 · ~282 Wörter
- `or_s_lunch` — 51-orientation-tours.js:903 · ~74 Wörter
- `or_t2_start` — 51-orientation-tours.js:1026 · ~120 Wörter
- `or_s_lab` — 51-orientation-tours.js:1037 · ~413 Wörter
- `or_s_studio` — 51-orientation-tours.js:1068 · ~283 Wörter
- `or_s_gym` — 51-orientation-tours.js:1093 · ~378 Wörter
- `or_s_infirmary` — 51-orientation-tours.js:1126 · ~323 Wörter
- `or_s_greenhouse` — 51-orientation-tours.js:1149 · ~273 Wörter
- `or_s_theater` — 51-orientation-tours.js:1172 · ~231 Wörter
- `or_s_rare` — 51-orientation-tours.js:1191 · ~358 Wörter
- `or_s_gate` — 51-orientation-tours.js:1221 · ~340 Wörter
- `or_s_end` — 51-orientation-tours.js:1255 · ~458 Wörter

**Auslöser:**
- aufgerufen von `or_tour` in `or_tour` (Tag 2, „Tour-Steuerung und Pause bis zur Arena“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_tavita` ← `or_hall` (Tag 2, „Orientation in der Monia Hall“); System 50l-ladder.js [wenn !(s.flags || {})["met_" + r]]; `nm_missed` (Tag 6, „Zu Fuß heim, Tavita am Pförtchen“); `nm_missed` (Tag 6, „Zu Fuß heim, Tavita am Pförtchen“) [Option „Wave for Wilf's night cart. (10 Smug Coins)“ › wenn !!pass_go…]; +1
- `or_charter_signed` ← `or_hall` (Tag 2, „Orientation in der Monia Hall“)
- `or_fetched` ← `or_fetch` (Tag 2, „Nathan oder der Wagen holt Rowan zur Tour“)
- `or_tour_started` ← (Motor/Hülle oder nie gesetzt)
- `ort_viktor` ← (Motor/Hülle oder nie gesetzt)
- `ort_free_used` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `or_s_fountain` Auswahl
  - „"Here."“
  - „Raise a hand.“
- `or_s_arcade` Auswahl
  - „"Ten on 'somebody'."“ (nur wenn (s.coins || 0) >= 10) → $ort_bet = "some"; Rowan erfährt tomi_x_tour_book („On the orientation tour he ran a book on whether somebody from the Commons would go missi…“)
  - „"Ten on 'nobody'."“ (nur wenn (s.coins || 0) >= 10) → $ort_bet = "none"; Rowan erfährt tomi_x_tour_book („On the orientation tour he ran a book on whether somebody from the Commons would go missi…“)
  - „"I'm not betting on my own year."“
  - „Read the yellow slips instead.“ → Notiz cati: „Mail sorting on ferry days is a paid job on the board; ask her at the mail window.“
- `or_s_library` Auswahl
  - „Elbow Nathan.“ → Affection shirin +1 (Kept the library quiet)
  - „"Let him. It IS a lot of cards."“ → Affection nathan +1 (Agreed with him); Affection shirin -1 (Encouraged the noise)
  - „Ask Shirin, quietly, how anyone gets into the Archive.“ → Rowan erfährt shirin_x_archive_rule („Asked about the Card Archive, she always says the same: written permission from staff, su…“); Affection shirin +1 (Asked politely)
- `or_s_arena` Auswahl
  - „"You went when you knew he'd be away."“ → Affection viktor +1 (Noticed the timing); +or_viktor_keeper; Rowan erfährt viktor_x_keeper_schedule („He knows the keeper's day to the hour: on the Quad till ten, at the light from four.“)
  - „"Was the view worth missing the Charter?"“
  - „Say nothing.“
- `or_s_arena` Auswahl
  - „"Best view of the stage is from the top. Ask anyone who's paid for a ticket."“ → Affection inya +1 (Stood up for her); Rowan erfährt inya_like_7 („Standing up for Commons kids“); Affection gideon -1 (Answered for her); +or_arena_answered
  - „Leave it to Inya.“ → Rowan erfährt inya_x_never_backs_down („Once a challenge has been made in front of people, she will not walk away from it.“)
  - „Glance at Tobias.“ → Affection tobias +1 (Let him say it)
- `or_s_domes` Auswahl
  - „Kneel down next to Maisie and look.“ → Affection maisie +1 (Looked with her); Rowan erfährt helical_2 („He calls the Academy's holograms 'magic lanterns with good manners' and will not say what…“)
  - „Ask Zeynep how booking works.“ → Rowan erfährt zeynep_x_booking („Trial Domes are booked at her table at midday: name, opponent, time, twenty places either…“); Affection zeynep +1 (Asked properly)
  - „Ask the professor what's down there.“ → Rowan erfährt helical_2 („He calls the Academy's holograms 'magic lanterns with good manners' and will not say what…“); Affection helical +1 (Asked instead of looking)
- `or_s_terraces` Auswahl
  - „Go and sit across from Rana, and say nothing.“ → Affection rana +1 (Sat and said nothing); Rowan erfährt rana_x_unplayed_tables („She likes the tables before anybody has played on them, and sits up on the empty Duel Ter…“)
  - „"I'll find you after two, Inya."“ → Affection inya +1 (Up for it); +or_inya_after_two
  - „Look at the sea.“
- `or_s_lab` Auswahl
  - „Ask Wren what she's cutting.“ → Affection wren +1 (Asked about the work); lernt wren kennen (Wren Ishikawa)
  - „Knock on the bolted half-door, just once.“ → Affection tavita -1 (Knocked anyway)
  - „Look at the pinboards.“
- `or_s_studio` Auswahl
  - „Wave back.“ → Affection bex +1 (Waved back); Rowan erfährt bex_x_wildcard_card („When the Commons tour passed the studio she held up a card to the glass for Rowan: THE WI…“)
  - „Pull a face at the glass.“ → Affection bex +1 (Pulled a face)
  - „Keep your hands in your pockets.“
- `or_s_gym` Auswahl
  - „Hold the plank properly, to the last second.“ → Rowan erfährt rox_habit („'Again.'“); Affection rox +1 (Held the plank)
  - „"Is the Battle Team training today, Coach?"“ → Rowan erfährt rox_x_arena_practice („Battle Team practice is in the Great Arena on weekdays from three to six; the stands are …“); Affection rox +1 (Asked about the team)
  - „"Twenty seconds? I thought there'd be more."“ → Affection rox -1 (Mouthed off)
- `or_s_infirmary` Auswahl
  - „Take a barley sugar from the jar.“ → Rowan erfährt camille_x_barley_sugar („She keeps a jar of barley sugar on the infirmary desk and offers it to anyone who comes i…“), camille_habit („asking when someone last ate — and not accepting the first answer“); Affection camille +1 (Took a barley sugar)
  - „"What do you see most of?"“ → Affection camille +1 (Asked about her work)
  - „Look at the eye chart.“
- `or_s_greenhouse` Auswahl
  - „Stand by Baylee and ask about the seedlings.“ → Affection baylee +1 (Asked about the seedlings); Rowan erfährt baylee_x_seedlings („In the greenhouse on the orientation tour he said more about seedlings than he had said a…“)
  - „Help Trixie look for a bee.“ → Rowan erfährt trixie_habit („breaking off to greet a passing bee, moth or beetle“); Affection trixie +1 (Found her a bee)
  - „Wipe a clear patch in the glass and look out.“
- `or_s_theater` Auswahl
  - „Step up onto the stage, just for a second.“ → Affection tavita -1 (Got on the stage)
  - „Ask Fiona why the ghosts need light.“ → Affection fiona +1 (Asked about the ghost light)
  - „Stand at the back with Sammy and watch the bulb.“ → Affection sammy +1 (Stood with him)
- `or_s_rare` Auswahl
  - „Ask Tavita about the Club Fair.“ → Affection tavita +1 (Asked about the fair)
  - „"Has anybody from the Commons ever been invited?"“
  - „Wave at the Tower.“
- `or_s_gate` Auswahl
  - „Touch the bronze Charter for luck.“
  - „Look down at the jetty.“
  - „"Will you be walking the night rounds, too?"“ → Rowan erfährt tavita_6 („He carries a brass storm lantern on evening rounds and trims the wick himself.“); Affection tavita +1 (Asked about the rounds)
- `or_s_end` Auswahl
  - „"Thursdays, on his own launch."“
  - „"With the Wednesday ferry."“
  - „"Whenever Ed breaks something."“
- `or_s_end` Auswahl
  - „"Six."“
  - „"Ten at night."“
  - „"Midnight."“
- `or_s_end` Auswahl
  - „"When the board clatters."“
  - „"When the registrar stamps it. Otherwise it didn't happen."“
  - „"When I tell everybody."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt tavita kennen (Tavita Leota) (`or_s_fountain`)
- Rowan erfährt tavita_1 („He is the council's head proctor: room inspections, noise, lost property and order at eve…“) (`or_s_fountain`)
- Affection tavita -1 (Kept the whole tour waiting) — wenn F(s, "or_fetched") (`or_s_fountain`)
- Rowan erfährt tavita_x_tour_guide („He led the Commons first-years round the campus on Orientation Day and counted heads at e…“), tavita_x_counts_once („On Orientation Day he counted the Commons once, at the fountain at eleven, waited ten min…“) (`or_s_fountain`)
- Rowan erfährt silas_x_bell_fast („He sets the campus bell, which has run two minutes fast for thirty years; nobody has aske…“) (`or_s_fountain`)
- Rowan erfährt leona_x_fire_exits („On the orientation tour she counted eleven fire exits in the Lecture Hall building; the p…“) (`or_s_fountain`)
- Rowan erfährt cati_1 („She runs the mail window at the back of the Campus Store and carries the sack up from eve…“), cati_x_mail_deadline („Letters for the next ferry have to be in her box by the evening before; after supper they…“) (`or_s_arcade`)
- Rowan erfährt imara_1 („She is the council's treasurer: club grants, fines, event budgets and every paid posting …“), imara_x_pay_table („Pay for job-board work is counted out at her table, and only against a signed slip.“) (`or_s_arcade`)
- Rowan erfährt livvie_1 („She is on every sign-up sheet on the job board, sometimes twice.“) (`or_s_arcade`)
- lernt shirin kennen (Shirin Daneshvar) (`or_s_library`)
- Rowan erfährt shirin_1 („She runs the Tutor Desk on the Library's ground floor: she matches students to tutors, bo…“), shirin_x_library_hours („She keeps the library quiet; it is open from eight in the morning to ten at night, and he…“) (`or_s_library`)
- Rowan erfährt rox_x_arena_practice („Battle Team practice is in the Great Arena on weekdays from three to six; the stands are …“) (`or_s_arena`)
- Rowan erfährt viktor_x_skipped_hall („He skipped the morning of Orientation and joined the tour at the Great Arena, walking in …“) (`or_s_arena`)
- Rowan erfährt viktor_x_saw_from_light („He had seen Umbra House from the lighthouse before the tour reached it.“) (`or_s_arena`)
- Rowan erfährt sebastian_x_by_invitation („Showing the Tower's first-years round on Orientation Day, he said 'by invitation' so ofte…“) (`or_s_arena`)
- Rowan erfährt lilia_x_abroad_orientation („She spent the first three weeks of term off the island, at a tournament abroad and then t…“) (`or_s_arena`)
- Rowan erfährt ed_x_arena_ledge („On the orientation tour he climbed onto the ledge under the Great Arena banners to see th…“) (`or_s_arena`)
- $ort_bet = "paid" — über or_s_arena › wenn !!V(s, "ort_bet") && V(s, "ort_bet") !== "paid" › wenn nicht V(s, "ort_bet") === "none" (`or_bet_settle`)
- $ort_bet = "paid" — über or_s_arena › wenn !!V(s, "ort_bet") && V(s, "ort_bet") !== "paid" › wenn V(s, "ort_bet") === "none" (`or_bet_settle`)
- Rowan erfährt zeynep_1 („She is the ladder registrar: every ranked result on the island is signed at her table and…“) (`or_s_domes`)
- Rowan erfährt maisie_x_plant_grate („On the orientation tour Professor Helical caught her looking down the grate into the holo…“) (`or_s_domes`)
- lernt helical kennen (Prof. Helical) (`or_s_domes`)
- Rowan erfährt dmitri_5 („He makes tea in a steel thermos strong enough to stand a spoon in, and shares it with any…“) (`or_t2_start`)
- Rowan erfährt wren_x_prototype_lab („She runs the Prototype Lab, in theory; in practice she leaves the door open and sees who …“) (`or_s_lab`)
- Rowan erfährt chuck_x_story_hour („He is opening his workshop on Monday afternoons for the Founder's Story Hour: tea and sto…“) (`or_s_lab`)
- Rowan erfährt bex_x_on_air_lamp („When the ON AIR lamp over the studio door is lit nobody knocks; she waves at passing tour…“) (`or_s_studio`)
- lernt rox kennen (Coach Delgado) (`or_s_gym`)
- lernt camille kennen (Nurse Moreau) (`or_s_infirmary`)
- Rowan erfährt camille_1 („She runs the infirmary alone except for a doctor who comes over on Thursdays.“) (`or_s_infirmary`)
- Rowan erfährt trixie_x_greenhouse_bees („On the orientation tour she asked whether the greenhouse could have bees; Tavita told her…“) (`or_s_greenhouse`)
- Rowan erfährt fiona_x_ghost_light („She knows why theaters leave a ghost light burning on the empty stage, and prefers the ve…“), sammy_9 („He keeps a second notebook of events he wants to stage — a final at midnight under the ob…“) (`or_s_theater`)
- +or_viktor_ridgepath (`or_s_gate`)
- Rowan erfährt viktor_x_asked_ridge_path („On the tour he asked where the ridge path goes; past the observatory it is keep-off.“) (`or_s_gate`)
- Rowan erfährt tavita_x_never_alone („His rule for the wild island: daylight only, never alone, and tell somebody before you go…“) (`or_s_gate`)
- $ort_quiz = 0 (`or_s_end`)
- Affection tavita +1 (Nearly had all three) — wenn nicht Q(s) === 3 › wenn Q(s) === 2 (`or_s_end`)
- +or_quiz_won — wenn Q(s) === 3 (`or_s_end`)
- Affection tavita +1 (All three right) — wenn Q(s) === 3 (`or_s_end`)
- Rowan erfährt rowan_x_tour_quiz („He answered all three of Tavita's questions at the end of the orientation tour and won th…“) — wenn Q(s) === 3 (`or_s_end`)
- Rowan erfährt rox_x_arena_practice („Battle Team practice is in the Great Arena on weekdays from three to six; the stands are …“), lilia_x_abroad_orientation („She spent the first three weeks of term off the island, at a tournament abroad and then t…“) (`or_s_end`)

**Figuren (Anzahl Redezeilen):** tavita (100), ed (11), viktor (10), tomi (7), inya (7), nathan (6), camille (6), maisie (5), rox (5), pilar (4), hedda (3), sebastian (3), dmitri (3), fiona (3), shirin (3), gideon (3), helical (3), leona (2), livvie (2), tobias (2), freya (2), zeynep (2), wren (2), sammy (2), baylee (2), cati (1), imara (1), branden (1), rana (1), trixie (1), bex (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `leona_x_fire_exits` („On the orientation tour she counted eleven fire exits in the Lecture …“) → `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“)
- `or_viktor_keeper` → `umb_door` (Tag 25, „Die Tür von Zimmer 9“)
- `or_arena_answered` → `bt_fetch` (Tag 2, „Abholung zum ersten Battle-Team-Training“), `rl_finale` (Tag 2, „Gauntlet und Siegerehrung der Town Rally“)
- weiß `ed_x_arena_ledge` („On the orientation tour he climbed onto the ledge under the Great Are…“) → Freetime ed
- `or_inya_after_two` → `rl_start` (Tag 2, „Auslosung der Rallye-Teams auf dem Market Square“), Logik in 97t-rally-teams.js
- weiß `camille_x_barley_sugar` („She keeps a jar of barley sugar on the infirmary desk and offers it t…“) → Freetime leona
- `or_viktor_ridgepath` → `umb_door` (Tag 25, „Die Tür von Zimmer 9“)
<!-- GEN:END -->
