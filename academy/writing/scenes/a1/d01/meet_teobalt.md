---
id: meet_teobalt
title: Teobalt und die Ausladeordnung
day: 1
time: "08:00"
block: Fähre (Brücke)
strand: character
duty: optional
covers: [ferry_teobalt, deck_teobalt, chat_teobalt, teobalt_list, isle_teobalt, chal_teobalt]
status: ok
---

# Teobalt und die Ausladeordnung

## Kurzfassung
Vor der Steuerhaustür fragt ein Junge mit Klemmbrett Rowan, in welcher Reihenfolge das Gepäck von Bord geht; er stellt sich als Teobalt Fullington vor, hat eine Liste mit drei Punkten (Ausladeordnung, sein verschwundener Tacker, ein vertraulicher dritter) und gibt Rowan eine Kopie. Im Gespräch: warum Listen, sein Ziel fürs Jahr, die vier Tintenfarben, sein Deck, ein Spiel am Donnerstag. Auf der Insel misst er den Quad in Schritten ab, erzählt vom Zimmerdokument und Park Jun-hos elf Kommentaren und will die Bungalows der Commons auflisten; vor den Placements nimmt er eine Herausforderung an, wenn die Zeit reicht.

## Festgelegt
- Teobalt Fullington: dunkelblaues Haar in ordentlichen Spitzen, langer roter Mantel bis zum Kragen zugeknöpft, Klemmbrett, Ersatzstift hinterm Ohr, Seiten in vier Tintenfarben liniert. Rowan lernt ihn kennen (`met_teobalt`) auf der Fähre oder spätestens auf dem Quad („The Wildcard: the one name on the passenger list in ink … Teobalt Fullington, Rare Hall.“).
- Er hat 13 Leute vor Rowan nach der Ausladeordnung gefragt und den Kapitän (der sagt: „it comes off in the order it comes off“; Rowan weiß `teobalt_x_unloading_order`). Schätzung: elf Minuten vermeidbares Warten pro Kopf, „very nearly seven hours of human life. On a pier.“
- Teobalt weiß `rowan_x_no_jacket` („For a moment I had you down as crew, and then as an error.“). Läuft Nathan mit, notiert Teobalt „Two further duffels and a straw hat“.
- Liste (`teobalt_list`, `teobalt_list_told`, Gegenstand „Teobalt's unloading list“, `has_unloading_list`, wirkt in `ferry_arrival`): 1. Ausladeordnung, 2. wer seinen Tacker hat (mit Namen schabloniert, Liste von Verdächtigen; `teobalt_x_stapler`), 3. vertraulich. Teal = Sorgen (`teobalt_teal_noticed` bei „There's a lot of teal“ oder beim späteren „It's teal.“). Fragt Rowan, wer einen Tacker nehmen würde, ergänzt Teobalt „fell“ als freundlichere Version.
- Rowan kann Teobalt den Tacker aus der Lounge zurückgeben (`found_stapler` aus `lounge_benches`; Unterszene `teobalt_stapler`).
- `chat_teobalt` (an Bord): Ausladeordnung „Duffels, then trunks, then the tuba“ – verplappert sich so mit Punkt 3, einer unbeanspruchten Tuba im Gepäckkäfig mit Schild „TUBA“ (`chat_teobalt_1`, Rowan weiß `teobalt_x_tuba`); er will sie notfalls selbst hinauftragen. Listen, „because things go wrong in an *order*“ (`teobalt_x_why_lists`); ältester von sechs Geschwistern, ein Bad, erster Plan mit zehn in Wachsmalkreide, der zweite laminiert (`teobalt_5`, `chat_teobalt_2`, wirkt in `tf_beach`). Ziel fürs Jahr: „For things to work.“ (`teobalt_want`, `chat_teobalt_3`). Erwähnt Rowan seine Arbeit im Waschsalon, weiß Teobalt `rowan_x_laundromat_work` („Then you understand cycles“, Spannbettlaken kommt auf die Liste); nennt Rowan als Ziel ein echtes Spiel ohne fallende Karten, weiß Teobalt `rowan_x_first_table`, `rowan_x_stage_fright`.
- Farbcode (`teobalt_x_color_code`, `chat_teobalt_x`, wirkt in `tf_notice`): Teal Sorgen, Orange gewöhnlich, Violett gelöst, Grau unentschieden – „the whole of the island“ ist grau. Rowan war grau, „At present you are orange.“ Mit „Start with the pier“ gibt Rowan ihm eine Methode (Aff +3, PIER auf neuer Seite).
- Deck (`deck_teobalt`): Order of Tusca, Kontrolle; Hatusbal verbietet das Mischen, jede Tuscan-Karte fügt eine Klausel hinzu. Rowan zählt die Liste auswendig auf (Teobalt weiß `rowan_x_reads_decks`; bei „On a screen“ auch `rowan_x_plays_online`).
- Spiel am Donnerstag (`teobalt_thursday`, `teobalt_x_game_thursday`): „This one“ – Tag 4.
- Insel (`isle_teobalt`, Quad): Rare Hall bis zur Wegkreuzung 212 Schritte (`teobalt_x_paces`). Er teilt sein Zimmer in Rare Hall mit Park Jun-ho; dessen Zimmerdokument (nur Überschriften) hat Teobalt binnen einer Stunde mit elf nummerierten Kommentaren zurückgegeben, neun davon hat Jun-ho übernommen (wie `isle_junho` und die Bibel: Jun-ho schreibt, Teobalt kommentiert nummeriert); Version drei vor dem Abendessen, später Version vier (`teobalt_x_roommate_junho`, `rel_junho_teobalt`, wirkt in `tf_advice`). Rowan nennt Bungalow 7; Teobalt will die Commons-Bungalows auflisten, „how much of it the rules know about“ (`teobalt_x_bungalow_list`); kennt Rowan Maisies Werkbank, erfährt Teobalt `maisie_1`. Nach den Placements kennt er Rowans Ergebnis (`rowan_x_placement_record`, Dome 2). `isle_teobalt_done` wirkt in `tf_notice`.
- Herausforderung (`chal_teobalt`) nur bis 13:00: „Three things. A game is thirty minutes …“; nach dem Spiel bestreitet er bei Niederlage den Sonnenstand („Eleven degrees“). Danach `chal_teobalt_done`, ein zweites Spiel lehnt er ab.

## Ton
Höflich-pedantische Komik mit großer Wärme: Teobalt redet in nummerierten Punkten und meint jede Absurdität völlig ernst; Rowan spielt trocken mit. Ruhiges Tempo, kleine Gesten (Stift ans Ohr, Klick).

## Offene Fäden
- Donnerstagsspiel (Tag 4), „Thursday stands“.
- Die unbeanspruchte Tuba (`teobalt_tuba_quest`, falls Tacker zurück): wem gehört sie?
- Teobalts Liste der Commons-Bungalows; Zimmerdokument mit Jun-ho (Versionen).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (6, zusammen ~3238 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_teobalt` — 37-bridge.js:837 · ~717 Wörter
- `deck_teobalt` — 37-bridge.js:1231 · ~284 Wörter
- `chat_teobalt` — 37-bridge.js:1052 · ~1162 Wörter
- `teobalt_list` — 37-bridge.js:978 · ~218 Wörter
- `isle_teobalt` — 37-bridge.js:2334 · ~675 Wörter
- `chal_teobalt` — 46-isle-challenge.js:440 · ~182 Wörter

**Auslöser:**
- Platz `ferry_bridge` (teobalt) → `ferry_teobalt`
- aufgerufen von `talkw_teobalt_post_placement` in Freetime teobalt
- aufgerufen von `talkw_teobalt_evening1` in Freetime teobalt
- aufgerufen von `talkw_teobalt_day2` in Freetime teobalt
- aufgerufen von `talkw_teobalt_day2@rare_lobby` in Freetime teobalt
- aufgerufen von `talkw_teobalt_classes` in Freetime teobalt
- aufgerufen von `talkw_teobalt_club_fair` in Freetime teobalt
- aufgerufen von `talkw_teobalt_bonfire` in Freetime teobalt
- aufgerufen von `talkw_teobalt_town` in Freetime teobalt
- aufgerufen von `talkw_teobalt_beach` in Freetime teobalt
- aufgerufen von `talkw_teobalt_week2` in Freetime teobalt
- aufgerufen von `talkw_eve_teobalt_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_evening1` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_day2` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_classes` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_town` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_beach` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `found_stapler` ← `lounge_benches` (Tag 1, „Unter den Lounge-Bänken – Teobalts Hefter“)
- `met_teobalt` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn !(met_teobalt)]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn !met_teobalt]; `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together]; `bf_figures` (Tag 5, „Kurze Worte am Feuer“); +5
- `stapler_returned` ← `teobalt_stapler` (Tag 1, „Teobalts Tacker kommt zurück“)
- `teobalt_tuba_quest` ← `teobalt_stapler` (Tag 1, „Teobalts Tacker kommt zurück“)
- weiß `teobalt_x_unloading_order` („He asked the captain three times about the unloading order, the third…“) ← `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“) [wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && has_snappe…]
- `placement_done` ← `pl_final` (Tag 1, „Rangkarten“)
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]
- weiß `maisie_1` („She has a workbench of projector parts on her bungalow porch, running…“) ← `row_boardwalk` (Tag 1, „Spaziergang über die Bungalow-Reihe“); `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen]; `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn…]; +2

**Entscheidungen des Spielers:**
- `ferry_teobalt` Auswahl [wenn nicht met_teobalt]
  - „"No, I'm sorry. I came aboard late, and I don't know anything about the unloading. I'm Rowan."“ → Affection teobalt +1 (Apologized for not knowing)
  - „"Does it come off in an order?"“ → Affection teobalt +1 (Saw the difficulty)
  - „"Why does it matter which bag comes off first?"“ → Affection teobalt +1 (Asked why it matters)
- `ferry_teobalt` Auswahl [wenn nicht met_teobalt]
  - „"One duffel."“
  - „"One duffel, and whatever nerves weigh."“ → Affection teobalt +1 (Asked to be listed in full)
- `ferry_teobalt` Auswahl [wenn nicht met_teobalt]
  - „"An error sounds about right."“
  - „"They're finding me one, apparently."“
- `ferry_teobalt` Auswahl [wenn nicht met_teobalt]
  - „"May I see the list? I'd like to know what's on it."“
  - „Hold out the stapler you found in the lounge.“ (nur wenn found_stapler && !stapler_returned)
  - „"I'll let you count. Sorry for the interruption."“
- `ferry_teobalt` Auswahl [wenn met_teobalt › wenn nicht has_unloading_list && !teobalt_teal_noticed › wenn nicht ch…]
  - „"May I see it?"“
  - „Hold out the stapler you found in the lounge.“ (nur wenn found_stapler && !stapler_returned)
  - „"Have you got a moment between items?"“ (nur wenn !chat_teobalt_done)
  - „"I'll let you get back to it."“
- `ferry_teobalt` Auswahl [wenn met_teobalt]
  - „Hold out the stapler you found in the lounge.“ (nur wenn found_stapler && !stapler_returned)
  - „"Could I see that list of yours after all?"“ (nur wenn !has_unloading_list && chat_teobalt_offered)
  - „"Have you got a moment between items?"“ (nur wenn !chat_teobalt_done)
  - „"I'll let you get back to it."“
- `deck_teobalt` Auswahl
  - „"A clipboard, four colors of ink, a list for everything. You'd play something that makes rules. Control? A lock?"“ → Affection teobalt +2 (Read his deck)
  - „"What do you play, Teobalt? I'd guess it involves procedure."“ → Affection teobalt +1 (Asked about his deck)
  - „Let the cards wait for now.“ → +deck_skipped_teobalt
- `deck_teobalt` Auswahl
  - „"I've sat across from it. On a screen, a good many times."“ → teobalt erfährt von Rowan rowan_x_plays_online („He knows most decks from playing against them online, never from across a real table.“)
  - „"I read deck lists the way you write unloading orders."“
- `chat_teobalt` Auswahl [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 && chat_teob…]
  - „"Whose is it?"“
  - „"Perhaps it belongs to the Academy."“
- `chat_teobalt` Auswahl [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 && chat_teob…]
  - „"How old were you when you worked that out?"“ → Rowan erfährt teobalt_5 („He is the eldest of six and ran the household calendar from the age of ten.“)
  - „"That sounds like a lot to stand in front of."“ → Rowan erfährt teobalt_5 („He is the eldest of six and ran the household calendar from the age of ten.“)
- `chat_teobalt` Auswahl [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 && chat_teob…]
  - „"I think that's a very good thing to want."“ → Affection teobalt +2 (Took his aim seriously)
  - „"Dull things that work hold up most of a day. I fold sheets in a laundromat; I'd know."“ → teobalt erfährt von Rowan rowan_x_laundromat_work („He folds sheets at his Aunt Dee's laundromat.“); Affection teobalt +3 (Understood cycles)
- `chat_teobalt` Auswahl [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 && chat_teob…]
  - „"To get through one real game without dropping the cards."“ → teobalt erfährt von Rowan rowan_x_first_table („He had never played on a physical table in front of people before the placements.“), rowan_x_stage_fright („He dreads playing, or even walking, with a lot of people watching him.“)
  - „"I haven't written it yet."“
- `chat_teobalt` Auswahl [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 && chat_teob…]
  - „"Start with the pier. You've done the pier already."“ → Affection teobalt +3 (Gave him a method)
  - „"What color am I?"“ → Affection teobalt +2 (Asked his own color)
  - „"Maybe some things are just gray."“
- `chat_teobalt` Auswahl [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 && chat_teob…]
  - „"Thursday of which week?"“
  - „"Thursday. I'll try to be easy to find."“
- `chat_teobalt` Auswahl [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 && chat_teob…]
  - „"Have you settled it yet? The unloading order?"“ (nur wenn !chat_teobalt_1 && ABOARD(s) && (KNOWS(s, "teobalt_x_unloading_order") || has_unloading_list)) → Rowan erfährt teobalt_x_tuba („An unclaimed tuba in the ferry's luggage cage worried him; he meant to carry it up himsel…“); Affection teobalt +2 (Took the list seriously); +chat_teobalt_1; Notiz teobalt: „Does not know whose the tuba is. It worries him.“
  - „"Why lists? Most people just worry."“ (nur wenn !chat_teobalt_2) → Rowan erfährt teobalt_x_why_lists („He makes lists because things go wrong in an order, and if you know the order you can sta…“); Affection teobalt +1 (Asked why); +chat_teobalt_2; Notiz teobalt: „Makes lists because things go wrong in an order.“; Notiz teoba…
  - „"You plan everything. Have you planned the year as well?"“ (nur wenn !chat_teobalt_3) → Rowan erfährt teobalt_want („For things to work, and for the people in his care to be all right.“); +chat_teobalt_3; Notiz teobalt: „Wants things to work.“
  - „"Your pages are ruled in four colors. Is that a system, or do you just own four pens?"“ (nur wenn !chat_teobalt_x) → Rowan erfährt teobalt_x_color_code („He color-codes his lists: teal for worries, orange for ordinary, violet for solved, gray …“); +chat_teobalt_x; Notiz teobalt: „Color-codes his lists: teal for worries, orange for ordinary, violet for solved, gray for…“
  - „Steer the talk to cards.“ (nur wenn !deck_known_teobalt)
  - „"Would you play me a game, some time?"“ (nur wenn !teobalt_thursday) → Rowan erfährt teobalt_x_game_thursday („He has promised Rowan a game on Thursday.“); +teobalt_thursday; Affection teobalt +1 (Asked for a game)
  - „"I'll let you get back to the trunks."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)
  - „"I'll let you get back to your list."“ (nur wenn !ABOARD(s))
- `teobalt_list` Auswahl
  - „"There's a lot of teal."“ → +teobalt_teal_noticed
  - „"About item two." Hold out the stapler you found in the lounge.“ (nur wenn found_stapler && !stapler_returned)
  - „"Who would take a stapler?"“ (nur wenn !stapler_returned && !found_stapler)
- `isle_teobalt` Auswahl [wenn nicht isle_teobalt_done]
  - „"Eleven. Is that a declaration of war?"“ → Affection teobalt +1 (Asked about the comments)
  - „"How many of the eleven were right?"“ → Affection teobalt +2 (Asked for the number)
  - „"It sounds as if they've given you a roommate exactly like you."“ → Affection teobalt +2 (Saw the resemblance)
- `isle_teobalt` Auswahl [wenn nicht isle_teobalt_done]
  - „"I've hardly unpacked. Ask me in a week."“ → Rowan erfährt teobalt_x_bungalow_list („He means to list the Commons bungalows: everything that goes on down there, and how much …“)
  - „"A workbench on an extension cord, for a start."“ (nur wenn KNOWS(s, "maisie_1")) → teobalt erfährt von Rowan maisie_1 („She has a workbench of projector parts on her bungalow porch, running off an extension co…“); Rowan erfährt teobalt_x_bungalow_list („He means to list the Commons bungalows: everything that goes on down there, and how much…
  - „"Why would Rare Hall want to know what goes on in the Commons?"“ → Rowan erfährt teobalt_x_bungalow_list („He means to list the Commons bungalows: everything that goes on down there, and how much …“)
- `isle_teobalt` Auswahl [wenn nicht isle_teobalt_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["ch…]
  - „Challenge Teobalt to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to his pacing.“
- `isle_teobalt` Auswahl [wenn isle_teobalt_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" +…]
  - „Challenge Teobalt to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to his pacing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_unloading_order („He asked the captain three times about the unloading order, the third time with a diagram.“) — wenn nicht met_teobalt (`ferry_teobalt`)
- lernt teobalt kennen (Teobalt Fullington) — wenn nicht met_teobalt (`ferry_teobalt`)
- $ferry_talked += 1 — wenn nicht met_teobalt (`ferry_teobalt`)
- Notiz teobalt: „Keeps lists and a clipboard. Worried about the unloading order.“ — wenn nicht met_teobalt (`ferry_teobalt`)
- teobalt erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_teobalt (`ferry_teobalt`)
- +chat_teobalt_offered — wenn nicht met_teobalt (`ferry_teobalt`)
- +chat_teobalt_offered — wenn met_teobalt › wenn nicht has_unloading_list && !teobalt_teal_noticed › wenn nicht chat_teobalt_offered |… (`ferry_teobalt`)
- +teobalt_teal_noticed — wenn met_teobalt › wenn has_unloading_list && !teobalt_teal_noticed (`ferry_teobalt`)
- Affection teobalt +2 (Noticed the teal) — wenn met_teobalt › wenn has_unloading_list && !teobalt_teal_noticed (`ferry_teobalt`)
- teobalt erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`deck_teobalt`)
- Affection teobalt +1 (Knew his deck) (`deck_teobalt`)
- kennt Deck von teobalt (`deck_teobalt`)
- +chat_teobalt_done — wenn (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_teobalt_3 && chat_teobalt_x (`chat_teobalt`)
- Rowan erfährt teobalt_habit („numbering his points aloud ('Three things.')“) (`teobalt_list`)
- Rowan erfährt teobalt_x_stapler („He lost a stapler stenciled with his name on the ferry and drew up a list of suspects.“) (`teobalt_list`)
- +teobalt_list_told (`teobalt_list`)
- Rowan erfährt teobalt_x_color_code („He color-codes his lists: teal for worries, orange for ordinary, violet for solved, gray …“) (`teobalt_list`)
- +has_unloading_list (`teobalt_list`)
- Notiz teobalt: „Has lost his stapler. Item three on his list is confidential.“ — wenn !stapler_returned && !chat_teobalt_1 && !teobalt_tuba_quest (`teobalt_list`)
- Notiz teobalt: „Has lost a stapler with his name stenciled on it.“ — wenn !stapler_returned && (chat_teobalt_1 || teobalt_tuba_quest) (`teobalt_list`)
- Affection teobalt +3 (Wanted the list) (`teobalt_list`)
- teobalt erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht isle_teobalt_done › wenn !met_teobalt (`isle_teobalt`)
- lernt teobalt kennen (Teobalt Fullington) — wenn nicht isle_teobalt_done (`isle_teobalt`)
- Rowan erfährt teobalt_x_paces („He paces out distances and writes them down: Rare Hall to the middle of the Quad is 212 p…“) — wenn nicht isle_teobalt_done (`isle_teobalt`)
- Rowan erfährt teobalt_x_roommate_junho („He shares a room in Rare Hall with Park Jun-ho, who returned his room rules with eleven n…“) — wenn nicht isle_teobalt_done (`isle_teobalt`)
- Haltung teobalt→junho +1 (Corrected his room document, mostly rightly) — wenn nicht isle_teobalt_done (`isle_teobalt`)
- +rel_junho_teobalt — wenn nicht isle_teobalt_done (`isle_teobalt`)
- teobalt erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_teobalt_done › wenn placement_won (`isle_teobalt`)
- teobalt erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_teobalt_done › wenn placement_done && !placement_won (`isle_teobalt`)
- teobalt erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) — wenn nicht isle_teobalt_done (`isle_teobalt`)
- +isle_teobalt_done — wenn nicht isle_teobalt_done (`isle_teobalt`)
- Notiz teobalt: „Shares a room in Rare Hall with Park Jun-ho, who sent his room rules back with eleven num…“ — wenn nicht isle_teobalt_done (`isle_teobalt`)
- Rowan erfährt teobalt_x_clipboard („He carries a clipboard.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 (`chal_teobalt`)
- Rowan erfährt teobalt_habit („numbering his points aloud ('Three things.')“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 (`chal_teobalt`)
- Affection teobalt +1 (Played to time) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_teobalt`)
- Notiz teobalt: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_teobalt`)
- Notiz teobalt: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_teobalt`)
- +chal_teobalt_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_teobalt`)
- +chal_teobalt_no — wenn !!s.flags[P + "_done"] (`chal_teobalt`)

**Figuren (Anzahl Redezeilen):** teobalt (114), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `teobalt_x_unloading_order` („He asked the captain three times about the unloading order, the third…“) → `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `teobalt_teal_noticed` → Logik in 93-talk-g3.js
- `chat_teobalt_1` → `teobalt_stapler` (Tag 1, „Teobalts Tacker kommt zurück“)
- `chat_teobalt_2` → `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- `chat_teobalt_x` → `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“)
- `teobalt_thursday` → Freetime teobalt
- `teobalt_list_told` → `teobalt_stapler` (Tag 1, „Teobalts Tacker kommt zurück“)
- `has_unloading_list` → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rel_junho_teobalt` → `tf_advice` (Tag 4–5, „Plan für einen Zufall“), Freetime teobalt
- `isle_teobalt_done` → `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“)
<!-- GEN:END -->
