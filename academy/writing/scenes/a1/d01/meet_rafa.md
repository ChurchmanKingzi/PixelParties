---
id: meet_rafa
title: Rafas Ingwer an der Kombüsentür
day: 1
time: "08:00"
block: Fähre (Heck)
strand: character
duty: optional
covers: [ferry_rafa, chat_rafa, isle_rafa, chal_rafa]
status: ok
---

# Rafas Ingwer an der Kombüsentür

## Kurzfassung
Neben dem Gepäckkäfig steht Rafa Okonjo vor der Kombüsentür und schenkt aus dem größten Kessel des Schiffs Ingwer-Zitronen-Honig mit Pfeffer aus – aber nur an Leute, die es nötig haben; Rowan bekommt einen Becher („You eaten?“) und wird freundlich durchschaut. Im Gespräch: wie er hungrige Menschen erkennt, was er kaut, sein Weg als Event-Koch, sein Mitbewohner Cas. Auf der Insel schneidet er ungefragt Zwiebeln in Mama Odalys' Küche und bietet Rowan Brot an; spielen will er erst, wenn die Vorbereitung erledigt ist.

## Festgelegt
- Aussehen (Kanon): rundes Gesicht, breite Schultern, Kochbandana über kurzen ordentlichen Twists, schwarzer Auxiliary-Blazer mit blauem Kragen, Ärmel hochgeschoben, kaut immer etwas (hier Zitronengras; `rafa_4`). Begrüßung „You eaten?“ (`rafa_habit`). Rafael Okonjo, „Rafa“. Rowan lernt ihn kennen (`met_rafa`), an Bord oder in der Commons-Küche („Vance, from the roll call. The Wildcard.“).
- Auf jedem Fährpfad bekommt Rowan einen heißen Becher (`rafa_fed_rowan`, wirkt in `ferry_arrival` und Freetime): „Ginger for the stomach, lemon for the head, honey because the ship had honey. The pepper is so you remember it.“ Rowans letzte Mahlzeit war ein Kakao vor Mitternacht. Rafa hat sich bei der Frau an der Essensklappe über nicht frischen Ingwer in die Kombüse geredet (`rafa_x_galley`). Ehrliche Kritik („A little more“ Zitrone) mag er (`rafa_like_5`).
- Sagt Rowan, er habe nur auf einer Bank unter einem Rettungsboot geschlafen, weiß Rafa `rowan_x_slept_on_deck` („eat something at eleven“). Sagt er, er habe nie an einem echten Tisch gespielt, weiß Rafa `rowan_x_first_table`, `rowan_x_stage_fright` (`rafa_knows_table`): der Kühlraum-Vergleich – „Your table is a cupboard, Rowan.“ Danach heißt Rowan „Cupboard man“.
- `chat_rafa`: Hungrige sehen meist „fine“ aus; Rafa „putting them where they are needed“ (`rafa_1`). Fragt Rowan, was er wohl verrate, erfährt Rafa `rowan_x_short_money` (zwei Hände um den Becher). Fragt Rowan, wer Rafa füttert: sehr reife frittierte Kochbananen mit Salz aus fremder Pfanne (`rafa_x_plantain`, `rafa_wants_plantain`, Aff +3). Gegen Heimweh wächst nichts (`rafa_x_homesick`). Aufgewachsen über dem Restaurant seiner Tante in einer großen Hafenstadt, geboren woanders (`rafa_6`); die Tante führt es seit 20 Jahren. Auxiliary event staff, will Turniere bekochen (`rafa_x_event_staff`); Deck Secret Recipe aus Gewürzen (`rafa_deck`, `rafa_5`: Spiel und Eintopf scheitern gleich). Er fand auf dem Plan drei Küchen vor der Arena (`rafa_x_kitchens_not_arena`). „Hobby“ kränkt ihn (`rafa_dislike_3`). Mitbewohner: der Junge mit Mikrofon, Rare Hall 103 (`rafa_x_roommate_cas`); Cas kommentierte sein Schöpfen, Rafa gießt seitdem „a little nicer“.
- Insel (`isle_rafa`, Bungalow 1, Commons-Küche): Rafa wohnt in Rare Hall, arbeitet aber freiwillig in der Commons-Küche („a range that has been angry for twelve years“, `rafa_2`); er sagte „I can chop“, Mama Odalys zeigte mit dem Löffel auf die Zwiebeln. Mama Odalys ruft „Thinner!“ (Rafa +1 zu Odalys). Hilft Rowan schneiden (`rafa_chopped_together`), ist er „hired too“. Kennt er Rowans Tischangst, reagiert er auf das Placement-Ergebnis bzw. verspricht, ihn satt hineinzuschicken. Mit `rafa_wants_plantain`: schwarze Kochbananen im Korb, die er nicht anrührt. Die Küche fühlt sich für ihn wie Urlaub an (`rafa_x_kitchen_holiday`). Abendessen um sechs („I have seen the pot“).
- Herausforderung (`chal_rafa`, bis 13:00): nur nach gemeinsamem Schneiden (`bet.terms`, gilt auch bei „Make that double!“); den Einsatz nennt Rafa schon beim Angebot: gewinnt Rowan, bekommt er ein Glas „Rafa's red sauce“ („Takes the paint off a boat“, `wager_isle_rafa_won`), verliert er, isst er sie dort. Mama Odalys: „Cards off my table by six … I count the forks.“
- Nathan (falls dabei): „It needs more HONEY!“ (Rafa +1 zu Nathan).

## Ton
Ruhig, warm, unaufgeregt; Rafa trägt die Szene mit kurzen, bestimmten Sätzen und liest Rowan wie einen Topf. Humor aus Understatement und Essen.

## Offene Fäden
- Kochbananen für Rafa (`rafa_wants_plantain`).
- Rafa in Mama Odalys' Küche; Cas und Rafa als Mitbewohner.
- Rowans Geldnot, die Rafa bemerkt hat.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~2640 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_rafa` — 36-stern-b.js:1339 · ~727 Wörter
- `chat_rafa` — 36-stern-b.js:1459 · ~829 Wörter
- `isle_rafa` — 36-stern-b.js:1814 · ~619 Wörter
- `chal_rafa` — 46-isle-challenge.js:396 · ~465 Wörter

**Auslöser:**
- Platz `ferry_stern` (rafa) → `ferry_rafa`
- aufgerufen von `talkw_rafa_post_placement` in Freetime rafa
- aufgerufen von `talkw_rafa_evening1` in Freetime rafa
- aufgerufen von `talkw_rafa_day2` in Freetime rafa
- aufgerufen von `talkw_rafa_day2@fish_market` in Freetime rafa
- aufgerufen von `talkw_rafa_day2@harbor` in Freetime rafa
- aufgerufen von `talkw_rafa_day2@rare_lobby` in Freetime rafa
- aufgerufen von `talkw_rafa_classes` in Freetime rafa
- aufgerufen von `talkw_rafa_club_fair` in Freetime rafa
- aufgerufen von `talkw_rafa_bonfire` in Freetime rafa
- aufgerufen von `talkw_rafa_town` in Freetime rafa
- aufgerufen von `talkw_rafa_beach` in Freetime rafa
- aufgerufen von `talkw_rafa_week2` in Freetime rafa
- aufgerufen von `talkw_eve_rafa_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_rafa_evening1` in Freetime eve
- aufgerufen von `talkw_eve_rafa_day2` in Freetime eve
- aufgerufen von `talkw_eve_rafa_classes` in Freetime eve
- aufgerufen von `talkw_eve_rafa_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_rafa_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_rafa_town` in Freetime eve
- aufgerufen von `talkw_eve_rafa_beach` in Freetime eve
- aufgerufen von `talkw_eve_rafa_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_rafa` ← `bf_figures` (Tag 5, „Kurze Worte am Feuer“); Freetime rafa [wenn !s.flags["met_" + id]]; Freetime rafa [wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})["met_" + id]]; Freetime rafa [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) ›…]; +1
- `met_cas` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_cas]; Freetime cas [wenn !s.flags["met_" + id]]; +3
- `placement_done` ← `pl_final` (Tag 1, „Rangkarten“)
- `placement_lost` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) < 2]
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `ferry_rafa` Auswahl [wenn nicht met_rafa]
  - „"A cocoa. Some time before midnight."“ → Affection rafa +2 (Said what was wrong)
  - „"I'm fine, thanks."“
  - „"Is this official? You don't look like crew."“ → Affection rafa +1 (Asked, then took the mug)
- `ferry_rafa` Auswahl [wenn nicht met_rafa › Option „"What do I owe you?"“]
  - „"A little more. Just a little."“ → Rowan erfährt rafa_like_5 („People who say what is actually wrong“); Affection rafa +3 (Gave an honest review)
  - „"No. Don't touch it."“ → Affection rafa +2 (Meant the compliment)
- `ferry_rafa` Auswahl [wenn nicht met_rafa]
  - „"How did you get into the galley?"“ → Rowan erfährt rafa_x_galley („He talked his way into the ferry's galley and handed out hot ginger to whoever needed it.“); Affection rafa +1 (Asked how he did it)
  - „"What do I owe you?"“
  - „Drink the rest and say nothing.“ → Affection rafa +2 (Emptied the mug)
- `ferry_rafa` Auswahl [wenn nicht met_rafa]
  - „"Only the night. I had a bench under a lifeboat."“ → rafa erfährt von Rowan rowan_x_slept_on_deck („He spent the night of the crossing out on deck, asleep against the rail and on the bench …“)
  - „"The island. Everybody on this ship has played on a real table. I haven't."“ → rafa erfährt von Rowan rowan_x_first_table („He had never played on a physical table in front of people before the placements.“), rowan_x_stage_fright („He dreads playing, or even walking, with a lot of people watching him.“); +rafa_knows_table; Affection raf…
  - „"Does everyone get questioned with their ginger?"“ → Affection rafa +1 (Teased him back)
- `ferry_rafa` Auswahl [wenn nicht met_rafa]
  - „Stay by the kettle while the mug lasts.“
  - „"Thank you, Rafa. I'll bring the mug back."“
- `ferry_rafa` Auswahl [wenn met_rafa]
  - „Take the mug and stay a while.“ (nur wenn !chat_rafa_done)
  - „Take the mug, thank him and go.“
- `chat_rafa` Auswahl [wenn nicht !!((chat_rafa_1 || ASHORE(s)) && chat_rafa_2 && chat_rafa_3) && !chat_rafa_don…]
  - „"That's kind, but I'm all right. Really."“ → Rowan erfährt rafa_dislike_1 („Skipped meals“)
  - „"And what do I look like?"“ → rafa erfährt von Rowan rowan_x_short_money („He arrived with almost no money: mainland notes in his sock that are worthless on the isl…“); Affection rafa +2 (Let himself be read)
  - „"And who feeds you?"“ → Rowan erfährt rafa_x_plantain („His own favorite is very ripe fried plantain with a little salt, out of somebody else's p…“), rafa_like_7 („Being asked what HE would like to eat“); +rafa_wants_plantain; Affection rafa +3 (Asked what he would eat)
- `chat_rafa` Auswahl [wenn nicht !!((chat_rafa_1 || ASHORE(s)) && chat_rafa_2 && chat_rafa_3) && !chat_rafa_don…]
  - „"Does any of that work?"“
  - „"Is there anything you haven't got a plant for?"“ → Rowan erfährt rafa_x_homesick („He misses home; for that, he says, you cook what your aunt cooked and eat it standing up.“)
- `chat_rafa` Auswahl [wenn nicht !!((chat_rafa_1 || ASHORE(s)) && chat_rafa_2 && chat_rafa_3) && !chat_rafa_don…]
  - „"What are the other ways?"“ → Affection rafa +2 (Asked for the recipe)
  - „"Which did you look for first on the campus map? The arena or the kitchens?"“ → Rowan erfährt rafa_x_kitchens_not_arena („He found the three campus kitchens on the map before the arena, and would rather nobody w…“); Affection rafa +2 (Guessed where his head is)
  - „"Spices. So cooking's a hobby you brought into the game?"“ → Rowan erfährt rafa_dislike_3 („'It's just cooking'“); Affection rafa -1 (Called cooking a hobby)
- `chat_rafa` Auswahl [wenn nicht !!((chat_rafa_1 || ASHORE(s)) && chat_rafa_2 && chat_rafa_3) && !chat_rafa_done]
  - „"You let that whistling boy walk straight past. Why did I get a mug?"“ (nur wenn !chat_rafa_1 && ABOARD(s)) → Rowan erfährt rafa_1 („He cooks for anyone who looks sad, and has an unsettling knack for knowing who that is.“); +chat_rafa_1; Notiz rafa: „Says hungry people mostly look 'fine', and can tell who has eaten by how they hold a mug.“
  - „"What is that you're chewing?"“ (nur wenn !chat_rafa_2) → Rowan erfährt rafa_4 („He is always chewing something, and can tell you what it does for the digestion.“); Rowan erfährt rafa_6 („He was born in one great port city across the ocean and raised over his aunt's restaurant…“); +chat_rafa_2; Notiz rafa: „Born in …
  - „"Black jacket. Auxiliary. And you spent the crossing in a galley."“ (nur wenn !chat_rafa_3) → Rowan erfährt rafa_x_event_staff („He is on the Auxiliary event-staff track and means to cater tournaments.“), rafa_deck („Plays Secret Recipe (Spices).“); Rowan erfährt rafa_5 („His deck is built on secret spices, and he says a good game and a good stew fail…
  - „"I'll let you get back to the kettle."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)
  - „"I'll let you get back to it."“ (nur wenn !ABOARD(s))
- `isle_rafa` Auswahl [wenn nicht isle_rafa_done]
  - „"You live in Rare Hall. What are you doing in our kitchen?"“ → Rowan erfährt rafa_2 („He lives in Rare Hall but works shifts in the Commons kitchen by choice.“)
  - „"Does she know you're not one of hers?"“ → Rowan erfährt rafa_2 („He lives in Rare Hall but works shifts in the Commons kitchen by choice.“), odalys_3 („The wooden spoon is for stirring, pointing and, in theory, discipline.“)
  - „"Give me a knife. I'll take half the hill."“ → Rowan erfährt rafa_like_4 („Help with prep, done properly“); +rafa_chopped_together; Affection rafa +3 (Helped with the prep)
- `isle_rafa` Auswahl [wenn nicht isle_rafa_done]
  - „Push the saucer back. "I'm fine, thanks."“
  - „Eat the bread. All of it.“ → Affection rafa +1 (Left a clean plate)
  - „"You look happier than anyone I've seen today."“ → Rowan erfährt rafa_x_kitchen_holiday („Working in a kitchen feels like a holiday to him.“); Affection rafa +1 (Saw that he was happy)
- `isle_rafa` Auswahl [wenn nicht isle_rafa_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_…]
  - „Challenge Rafa to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the onions.“
- `isle_rafa` Auswahl [wenn isle_rafa_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id…]
  - „Challenge Rafa to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the peppers.“
- `chal_rafa` Auswahl [wenn nicht !!s.flags[P + "_done"] › wenn nicht rafa_chopped_together › wenn nicht s.minut…]
  - „Take a knife and help with the prep.“ (nur wenn { const k = w && w.stake; if (!k) return true; if (k.coins && (s.coins || 0) < k.coins) return false; if (k.card && !OW…) → +rafa_chopped_together; Affection rafa +1 (Chopped for his game)
  - „"Make that double!"“ (nur wenn WAGER_EV(a, s) && WAGER_EV(b, s)) → +rafa_chopped_together; Affection rafa +1 (Chopped for his game)
  - „"I'll leave you to the prep."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt rafa_habit („'You eaten?' as a greeting“) — wenn nicht met_rafa (`ferry_rafa`)
- lernt rafa kennen (Rafa Okonjo) — wenn nicht met_rafa (`ferry_rafa`)
- Notiz rafa: „Talked his way into the ship's galley and hands out hot ginger to anyone who looks unhapp…“ — wenn nicht met_rafa (`ferry_rafa`)
- +rafa_fed_rowan — wenn nicht met_rafa (`ferry_rafa`)
- Haltung rafa→nathan +1 (Gave him an honest note on the ginger) — wenn nicht met_rafa › wenn follow_nathan (`ferry_rafa`)
- $ferry_talked += 1 — wenn nicht met_rafa (`ferry_rafa`)
- +chat_rafa_done — wenn !!((chat_rafa_1 || ASHORE(s)) && chat_rafa_2 && chat_rafa_3) && !chat_rafa_done (`chat_rafa`)
- rafa erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_rafa_done › wenn nicht !met_rafa › wenn rafa_knows_table && placement_won (`isle_rafa`)
- rafa erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_rafa_done › wenn nicht !met_rafa › wenn rafa_knows_table && placement_lost (`isle_rafa`)
- Rowan erfährt rafa_habit („'You eaten?' as a greeting“) — wenn nicht isle_rafa_done › wenn !met_rafa (`isle_rafa`)
- rafa erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht isle_rafa_done › wenn !met_rafa (`isle_rafa`)
- lernt rafa kennen (Rafa Okonjo) — wenn nicht isle_rafa_done › wenn !met_rafa (`isle_rafa`)
- Notiz rafa: „Rare Hall, black jacket, and working an unasked shift in the Commons kitchen on his first…“ — wenn nicht isle_rafa_done › wenn !met_rafa (`isle_rafa`)
- Haltung rafa→odalys +1 (She took his onions seriously) — wenn nicht isle_rafa_done (`isle_rafa`)
- +isle_rafa_done — wenn nicht isle_rafa_done (`isle_rafa`)
- Rowan erfährt rafa_like_4 („Help with prep, done properly“) — wenn nicht !!s.flags[P + "_done"] › wenn rafa_chopped_together › wenn nicht s.minutes > 780 (`chal_rafa`)
- Rowan erfährt rafa_5 („His deck is built on secret spices, and he says a good game and a good stew fail in the s…“), rafa_x_red_sauce („He makes a fierce red sauce that 'takes the paint off a boat'.“) — wenn nicht !!s.flags[P + "_done"] › wenn rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nicht s.va… (`chal_rafa`)
- +wager_isle_rafa_won — wenn nicht !!s.flags[P + "_done"] › wenn rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nicht s.va… (`chal_rafa`)
- +wager_isle_rafa_done — wenn nicht !!s.flags[P + "_done"] › wenn rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nicht s.va… (`chal_rafa`)
- Affection rafa +1 (Played clean) — wenn nicht !!s.flags[P + "_done"] › wenn rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nicht s.va… (`chal_rafa`)
- Notiz rafa: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nicht s.va… (`chal_rafa`)
- Rowan erfährt rafa_x_red_sauce („He makes a fierce red sauce that 'takes the paint off a boat'.“) — wenn nicht !!s.flags[P + "_done"] › wenn rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nicht s.va… (`chal_rafa`)
- Affection rafa +1 (Ate afterwards) — wenn nicht !!s.flags[P + "_done"] › wenn rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nicht s.va… (`chal_rafa`)
- Notiz rafa: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nicht s.va… (`chal_rafa`)
- +chal_rafa_done — wenn nicht !!s.flags[P + "_done"] › wenn rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nicht s.va… (`chal_rafa`)
- Rowan erfährt rafa_like_4 („Help with prep, done properly“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht rafa_chopped_together › wenn nicht s.minutes > 780 (`chal_rafa`)
- Rowan erfährt rafa_5 („His deck is built on secret spices, and he says a good game and a good stew fail in the s…“), rafa_x_red_sauce („He makes a fierce red sauce that 'takes the paint off a boat'.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nich… (`chal_rafa`)
- +wager_isle_rafa_won — wenn nicht !!s.flags[P + "_done"] › wenn nicht rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nich… (`chal_rafa`)
- +wager_isle_rafa_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nich… (`chal_rafa`)
- Affection rafa +1 (Played clean) — wenn nicht !!s.flags[P + "_done"] › wenn nicht rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nich… (`chal_rafa`)
- Notiz rafa: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nich… (`chal_rafa`)
- Rowan erfährt rafa_x_red_sauce („He makes a fierce red sauce that 'takes the paint off a boat'.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nich… (`chal_rafa`)
- Affection rafa +1 (Ate afterwards) — wenn nicht !!s.flags[P + "_done"] › wenn nicht rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nich… (`chal_rafa`)
- Notiz rafa: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nich… (`chal_rafa`)
- +chal_rafa_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht rafa_chopped_together › wenn nicht s.minutes > 780 › wenn nich… (`chal_rafa`)
- +chal_rafa_no — wenn !!s.flags[P + "_done"] (`chal_rafa`)
- Rowan erfährt rafa_dislike_1 („Skipped meals“) — wenn nicht !!s.flags[P + "_done"] (`chal_rafa`)

**Figuren (Anzahl Redezeilen):** rafa (80), odalys (4), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `rafa_fed_rowan` → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), Freetime rafa
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rafa_chopped_together` → Freetime rafa
- weiß `rafa_x_kitchen_holiday` („Working in a kitchen feels like a holiday to him.“) → Freetime rafa
<!-- GEN:END -->
