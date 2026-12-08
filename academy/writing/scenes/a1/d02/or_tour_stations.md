---
id: or_tour_stations
title: TODO
day: 2
time: "11:00"
block: 
strand: spine
duty: optional
covers: [or_s_fountain, or_umbra, or_s_arcade, or_s_library, or_s_arena, or_bet_settle, or_s_domes, or_s_terraces, or_s_lunch, or_t2_start, or_s_lab, or_s_studio, or_s_gym, or_s_infirmary, or_s_greenhouse, or_s_theater, or_s_rare, or_s_gate, or_s_end]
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

**Code-Szenen** (19, zusammen ~7746 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_s_fountain` — 51-orientation-tours.js:506 · ~1248 Wörter
- `or_umbra` — 51-orientation-tours.js:620 · ~693 Wörter
- `or_s_arcade` — 51-orientation-tours.js:682 · ~505 Wörter
- `or_s_library` — 51-orientation-tours.js:722 · ~488 Wörter
- `or_s_arena` — 51-orientation-tours.js:758 · ~800 Wörter
- `or_bet_settle` — 51-orientation-tours.js:835 · ~56 Wörter
- `or_s_domes` — 51-orientation-tours.js:843 · ~413 Wörter
- `or_s_terraces` — 51-orientation-tours.js:875 · ~283 Wörter
- `or_s_lunch` — 51-orientation-tours.js:900 · ~74 Wörter
- `or_t2_start` — 51-orientation-tours.js:1017 · ~120 Wörter
- `or_s_lab` — 51-orientation-tours.js:1028 · ~413 Wörter
- `or_s_studio` — 51-orientation-tours.js:1059 · ~283 Wörter
- `or_s_gym` — 51-orientation-tours.js:1084 · ~387 Wörter
- `or_s_infirmary` — 51-orientation-tours.js:1117 · ~323 Wörter
- `or_s_greenhouse` — 51-orientation-tours.js:1140 · ~273 Wörter
- `or_s_theater` — 51-orientation-tours.js:1163 · ~231 Wörter
- `or_s_rare` — 51-orientation-tours.js:1182 · ~358 Wörter
- `or_s_gate` — 51-orientation-tours.js:1212 · ~340 Wörter
- `or_s_end` — 51-orientation-tours.js:1246 · ~458 Wörter

**Auslöser:**
- aufgerufen von `or_tour` in `or_tour` (Tag 2)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_tavita` ← `or_hall` (Tag 2); System 50l-ladder.js [wenn !(s.flags || {})["met_" + r]]; `nm_missed` (Tag 6); Freetime tavita
- `or_charter_signed` ← `or_hall` (Tag 2)
- `or_fetched` ← `or_fetch` (Tag 2)
- `or_tour_started` ← (Motor/Hülle oder nie gesetzt)
- `ort_free_used` ← (Motor/Hülle oder nie gesetzt)
- `ort_viktor` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `or_s_fountain` Auswahl
  - „"Here."“
  - „Raise a hand.“
- `or_umbra` Auswahl
  - „"Who's it being done up for?"“ → $or_umbra_pick = "ask"; Affection tavita +1 (Asked straight)
  - „"We could just look from the fence." (Back Ed up.)“ → $or_umbra_pick = "fence"; Affection ed +1 (Backed him up); Rowan erfährt tavita_habit („'First one's free' — a warning in place of a slip“), tavita_2 („He gives everybody one warning before a slip, and remembers who has had theirs.“); Affection tavita -1 (Egg…
  - „"Why shut the rarest house for nine years, and open it now?"“ (nur wenn !!V(s, "ort_rh_wait")) → $or_umbra_pick = "rarity"
  - „Say nothing. Watch the house.“ → $or_umbra_pick = "watch"; Rowan erfährt rowan_x_watched_umbra („On the tour he stood and studied Umbra House while the others talked.“)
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
  - „"Best view of the stage is from the top. Ask anyone who's paid for a ticket."“ → Affection inya +1 (Stood up for her); Rowan erfährt inya_like_7 („Standing up for Commons kids“); Affection gideon -1 (Answered for her)
  - „Leave it to Inya.“ → Rowan erfährt inya_x_never_backs_down („Once a challenge has been made in front of people, she will not walk away from it.“)
  - „Glance at Tobias.“ → Affection tobias +1 (Let him say it)
- `or_s_domes` Auswahl
  - „Kneel down next to Maisie and look.“ → Affection maisie +1 (Looked with her); Rowan erfährt helical_2 („He calls the Academy's holograms 'magic lanterns with good manners' and will not say what…“)
  - „Ask Zeynep how booking works.“ → Rowan erfährt zeynep_x_booking („Trial Domes are booked at her table at midday: name, opponent, time, twenty places either…“); Affection zeynep +1 (Asked properly)
  - „Ask the professor what's down there.“ → Rowan erfährt helical_2 („He calls the Academy's holograms 'magic lanterns with good manners' and will not say what…“); Affection helical +1 (Asked instead of looking)
- `or_s_terraces` Auswahl
  - „Go and sit across from Rana, and say nothing.“ → Affection rana +1 (Sat and said nothing); Rowan erfährt rana_x_unplayed_tables („She likes the tables before anybody has played on them, and sits up on the empty Duel Ter…“)
  - „"I'll find you after two, Inya."“ → Affection inya +1 (Up for it)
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
- +or_umbra_seen (`or_umbra`)
- Rowan erfährt tavita_x_umbra („On the orientation tour he pointed out Umbra House on the north ridge: shut nine years fo…“) (`or_umbra`)
- Rowan erfährt teobalt_x_rarity_houses („He noticed that the houses are named up the rarity table, Commons, Rare, Spectral, Umbra,…“) — wenn !!V(s, "ort_rh_wait") (`or_umbra`)
- Rowan erfährt silas_dislike_6 („Anyone rattling the Umbra padlock“), ed_4 („He cannot hear a warning without wanting to go and look.“) (`or_umbra`)
- Rowan erfährt nathan_x_haunted_theory („He believes the story that a whole class went up to Umbra House one night and never came …“) (`or_umbra`)
- Rowan erfährt baylee_x_roof_straight („He looked at Umbra House from the Quad and said the roof was straight: "Damage sags."“) (`or_umbra`)
- Rowan erfährt noor_x_undated_line („She noticed that Umbra House is struck through on the map in the Charter notes, and that …“) — wenn !!V(s, "ort_rh_wait") (`or_umbra`)
- +or_inya_green_door (`or_umbra`)
- Rowan erfährt inya_x_green_door („On the tour she said Umbra House's door used to be green, then said she had seen it in th…“) (`or_umbra`)
- Rowan erfährt tomi_x_umbra_book („He opened a book on which first-year would be first through the Umbra House fence: Ed at …“) (`or_umbra`)
- Rowan erfährt cati_1 („She runs the mail window at the back of the Campus Store and carries the sack up from eve…“), cati_x_mail_deadline („Letters for the next ferry have to be in her box by the evening before; after supper they…“) (`or_s_arcade`)
- Rowan erfährt imara_1 („She is the council's treasurer: club grants, fines, event budgets and every paid posting …“), imara_x_pay_table („Pay for job-board work is counted out at her table, and only against a signed slip.“) (`or_s_arcade`)
- Rowan erfährt livvie_1 („She is on every sign-up sheet on the job board, sometimes twice.“) (`or_s_arcade`)
- lernt shirin kennen (Shirin Daneshvar) (`or_s_library`)
- Rowan erfährt shirin_1 („She runs the Tutor Desk on the Library's ground floor: she matches students to tutors, bo…“), shirin_x_library_hours („She keeps the library quiet; it is open from eight in the morning to ten at night, and he…“) (`or_s_library`)
- Rowan erfährt rox_x_arena_practice („Battle Team practice is in the Great Arena on weekdays from three to six; the stands are …“) (`or_s_arena`)
- Rowan erfährt viktor_x_skipped_hall („He skipped the morning of Orientation and joined the tour at the Great Arena, walking in …“) (`or_s_arena`)
- Rowan erfährt viktor_x_saw_from_light („He had seen Umbra House from the lighthouse before the tour reached it.“) (`or_s_arena`)
- Rowan erfährt sebastian_x_by_invitation („Showing the Tower's first-years round on Orientation Day, he said 'by invitation' so ofte…“) (`or_s_arena`)
- Rowan erfährt lilia_x_abroad_orientation („In the first week of term she was abroad, playing a tournament; she missed Orientation an…“) (`or_s_arena`)
- Rowan erfährt ed_x_arena_ledge („On the orientation tour he climbed onto the ledge under the Great Arena banners to see th…“) (`or_s_arena`)
- $ort_bet = "paid" (`or_bet_settle`)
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
- Affection tavita +1 (Nearly had all three) — wenn Q(s) === 2 (`or_s_end`)
- +or_quiz_won (`or_s_end`)
- Affection tavita +1 (All three right) (`or_s_end`)
- Rowan erfährt rowan_x_tour_quiz („He answered all three of Tavita's questions at the end of the orientation tour and won th…“) (`or_s_end`)
- Rowan erfährt rox_x_arena_practice („Battle Team practice is in the Great Arena on weekdays from three to six; the stands are …“), lilia_x_abroad_orientation („In the first week of term she was abroad, playing a tournament; she missed Orientation an…“) (`or_s_end`)

**Figuren (Anzahl Redezeilen):** tavita (108), ed (15), nathan (12), tomi (12), viktor (10), inya (9), camille (6), pilar (5), maisie (5), rox (5), baylee (4), hedda (3), sebastian (3), dmitri (3), fiona (3), shirin (3), gideon (3), helical (3), leona (2), livvie (2), teobalt (2), tobias (2), freya (2), zeynep (2), wren (2), sammy (2), noor (1), cati (1), imara (1), branden (1), rana (1), trixie (1), bex (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `leona_x_fire_exits` („On the orientation tour she counted eleven fire exits in the Lecture …“) → `umb_inquest` (Tag 3)
- `or_umbra_seen` → `umb_yearbook` (Tag 4), `umb_ed_two` (Tag 16), `umb_star_fig` (Tag 24), Freetime teobalt, Logik in 56-arc1-closed.js, Logik in 58-arc1-inside.js
- weiß `tavita_x_umbra` („On the orientation tour he pointed out Umbra House on the north ridge…“) → `umb_vicar_walk` (Tag 2–14)
- weiß `teobalt_x_rarity_houses` („He noticed that the houses are named up the rarity table, Commons, Ra…“) → `umb_teobalt_roof` (Tag 4)
- weiß `silas_dislike_6` („Anyone rattling the Umbra padlock“) → `umb_fence` (Tag 4)
- weiß `baylee_x_roof_straight` („He looked at Umbra House from the Quad and said the roof was straight…“) → `umb_fence` (Tag 4), `umb_inquest` (Tag 3)
- `or_inya_green_door` → Freetime inya
- weiß `ed_x_arena_ledge` („On the orientation tour he climbed onto the ledge under the Great Are…“) → Freetime ed
- weiß `camille_x_barley_sugar` („She keeps a jar of barley sugar on the infirmary desk and offers it t…“) → Freetime leona
<!-- GEN:END -->
