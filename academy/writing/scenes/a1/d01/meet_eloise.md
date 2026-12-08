---
id: meet_eloise
title: Eloise malt den Salon
day: 1
time: 
block: Fähre (Lounge) / Insel vor den Placements
strand: character
duty: optional
covers: [ferry_eloise, chat_eloise, isle_eloise, chal_eloise]
status: ok
---

# Eloise malt den Salon

## Kurzfassung
Unter einem offenen Fenster der Lounge kniet Eloise auf der Bank und malt den Salon als Farbstreifen; sie bittet Rowan, stillzustehen, weil das Licht durch sein Ohr fällt, und zeigt ihm, dass sie ihn als einzigen Menschen im Raum eigens mischen musste – graugrün. Im langen Gespräch geht es um die Insel, ihre Karnevalsfamilie und das Zimmer auf ihrer Hand; an Land malt sie auf dem Quad den Uhrturm, und Rowan kann ihr die Zeit sagen oder sie herausfordern.

## Festgelegt
- Eloise Lafayette: weinroter Barett, goldene Jacke (Game Design), langes honigbraunes Haar mit getrockneter Farbe, riesiges Skizzenbuch, Geruch nach Terpentin; abwesende braune Augen. Spricht Leute mit „honey“ an. Rare Hall, Zimmer 201 – in blauer Farbe auf ihre Hand geschrieben. Merkt sich Namen als Farben: „Rowan. That's a brown-red, like the berry.“
- Sie malt nicht, wie etwas aussieht, sondern was es tut („It isn't supposed to *be*. It's what the room is doing.“ – die Frage „What's it supposed to be?“ mag sie nicht). Im Bild des Salons sind alle rot, gold oder schwarz; Rowan ist ein graugrüner Fleck an der Treppe mit einem rosa-goldenen Punkt als Ohr. Gideon hat sie im selben Weiß wie die Wand gemalt („He *is* the wall“).
- Wahl beim Kennenlernen: stillstehen (+2), nach dem Ohr fragen, oder sagen, man werde nicht gern angesehen („nobody's looking at *you*, honey“, +1). Danach: „Everyone a color, and me the wrong one“ → „Not wrong. *Unmixed.*“ (+3); Gideon als Wand erkennen (+2); „What's it supposed to be?“ (sie lässt Rowan selbst hinsehen: „It's leaning.“).
- Ein Junge mit Stift hinter dem Ohr (Junho) hat ihr wortlos alle Deckel auf die Farbgläser geschraubt, bis auf einen (`eloise_said_lids`).
- Ist Nathan dabei: „Am I in it?“, Baylee: „By the stairs. It's good.“
- Langes Gespräch (`chat_eloise`, auch später in der Freizeit): An Bord hat sie die Insel schon gemalt – seitenfüllend, „pulling“; an Land findet sie ihre Ränder noch nicht. Erster Ort, den ihre Mama nicht zuerst gemalt hat; plötzlich „Viridian“. Großmutter malte Ladenschilder, Mama malt Karnevalswagen in einer Stadt mit zweimal jährlich Karneval; sie kam her, um klein zu malen – Karten sind „a very small door“; das kann sie noch nicht. Studios mit Neonröhren mag sie nicht (sie summen). „Quick“ und Erinnerungen „wie eine Glocke“ mag sie nicht; sie verliert „the ends of things. Sentences. Mornings.“ Zimmergenossin heißt Marit, „an orange sort of word“. Bietet Rowan an Bord an, ihr Bescheid zu sagen, wenn die Fähre fast da ist, entsteht `eloise_time_promise` (eingelöst als `eloise_time_kept` bei der Ankunft). Kennt Rowan Marit schon, erzählt er, sie sei laut (`rel_eloise_marit`). Ihr eigener Name fühlte sich heute morgen graugrün an – vielleicht bemerkte sie Rowan deshalb.
- An Land (`isle_eloise`, Quad): sie kniet mitten im Weg und malt den Uhrturm mit blauem Dach; alle Menschen darunter kippen nach hinten – „It's counting.“ Das Zifferblatt lässt sie leer. Auf der anderen Hand in grüner Farbe: „DOMES — 1:30“. Rowan trägt jetzt die neue rote Jacke. Kennt sie ihn noch nicht, weiß sie, dass er als Letzter verlesen wurde, hat aber den Namen vergessen. Marit hat ungefragt das Fenster geöffnet und eine Möwe angeschrien – „I was right about orange“ (`rel_eloise_marit`).
- `chal_eloise` (bis 13:00, einmal): sie spielt, wenn Rowan sie nicht hetzt; sie sieht beim Spielen in den Himmel und deutet den Ausgang als Farben („a cold blue at the end“ / „Your hands went a sort of brick color“).

## Ton
Träumerisch und zart, mit leiser Komik aus Eloises Abschweifungen und Farbvergleichen; Rowan darf einmal einfach stillstehen. Eloise trägt die Szene, ruhig und langsam.

## Offene Fäden
- `eloise_time_promise`: Rowan hat versprochen, ihr die Ankunft zu sagen.
- Eloises Schwierigkeit, klein zu malen (Karten), und ihre Vergesslichkeit (Termine auf der Hand).
- Das leere Zifferblatt: „I'll put one in when I know which one today was.“

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~2564 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_eloise` — 34-lounge-b.js:1608 · ~703 Wörter
- `chat_eloise` — 34-lounge-b.js:1700 · ~1129 Wörter
- `isle_eloise` — 34-lounge-b.js:2233 · ~559 Wörter
- `chal_eloise` — 46-isle-challenge.js:486 · ~173 Wörter

**Auslöser:**
- Platz `ferry_lounge` (eloise) → `ferry_eloise`
- aufgerufen von `talkw_eloise_post_placement` in Freetime eloise
- aufgerufen von `talkw_eloise_evening1` in Freetime eloise
- aufgerufen von `talkw_eloise_day2` in Freetime eloise
- aufgerufen von `talkw_eloise_day2@cafe` in Freetime eloise
- aufgerufen von `talkw_eloise_day2@commons_shore` in Freetime eloise
- aufgerufen von `talkw_eloise_day2@rare_lobby` in Freetime eloise
- aufgerufen von `talkw_eloise_classes` in Freetime eloise
- aufgerufen von `talkw_eloise_club_fair` in Freetime eloise
- aufgerufen von `talkw_eloise_bonfire` in Freetime eloise
- aufgerufen von `talkw_eloise_town` in Freetime eloise
- aufgerufen von `talkw_eloise_beach` in Freetime eloise
- aufgerufen von `talkw_eloise_week2` in Freetime eloise
- aufgerufen von `talkw_eve_eloise_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_eloise_evening1` in Freetime eve
- aufgerufen von `talkw_eve_eloise_day2` in Freetime eve
- aufgerufen von `talkw_eve_eloise_classes` in Freetime eve
- aufgerufen von `talkw_eve_eloise_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_eloise_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_eloise_town` in Freetime eve
- aufgerufen von `talkw_eve_eloise_beach` in Freetime eve
- aufgerufen von `talkw_eve_eloise_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_eloise` ← Freetime eloise [wenn !s.flags["met_" + id]]; Freetime eloise [wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})["met_" + id]]; Freetime eloise [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) ›…]; Freetime eloise [wenn !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn …]
- `met_gideon` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_talked › wenn nicht met_gideon]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved)]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved)]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Hold on. I'm not anybody's hu…]; +10
- `met_junho` ← `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [wenn nicht met_junho]; `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [wenn nicht isle_junho_done › wenn nicht met_junho]; `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k]; `mn_background` (Tag 11, „Jun-ho, Mikoto, Fiona und Sammy im Publikum“); +4
- `rowan_singled_out` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `met_marit` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › wenn !met_marit]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn !(met_marit)]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +6
- `eloise_time_kept` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn nicht !eloise_time_promise]
- weiß `eloise_x_roommate_marit` („Her roommate is Marit Solberg.“) ← Freetime eloise [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]

**Entscheidungen des Spielers:**
- `ferry_eloise` Auswahl [wenn nicht met_eloise]
  - „Stand still.“ → Affection eloise +2 (Stood still for her)
  - „"My ear?"“
  - „"How long do you need? I'm not good at being looked at."“ → Affection eloise +1 (Stayed anyway)
- `ferry_eloise` Auswahl [wenn nicht met_eloise]
  - „"That's how the stairs felt. Everyone a color, and me the wrong one."“ → Affection eloise +3 (Said what it felt like)
  - „"You've made [[gideon|the boy in gloves]] the same white as the wall."“ (nur wenn rowan_singled_out || met_gideon) → Affection eloise +2 (Looked properly)
  - „"What's it supposed to be?"“ → Rowan erfährt eloise_dislike_1 („'What's it supposed to be?'“)
- `ferry_eloise` Auswahl [wenn met_eloise]
  - „"Have you got a minute? I'll stand wherever you like."“ (nur wenn !chat_eloise_done)
  - „"Just passing. Mind your jars."“
- `chat_eloise` Auswahl [wenn nicht chat_eloise_1 && chat_eloise_2 && chat_eloise_3 && !chat_eloise_done › Option …]
  - „"It'll settle."“ → Affection eloise +1 (Waited for it with her)
  - „"Better be quick with it — the light's going to change any minute."“ → Rowan erfährt eloise_dislike_2 („Hurry“)
  - „"And what's it doing to you?"“ → Rowan erfährt eloise_habit („stopping mid-sentence to stare at a color and name it“); Affection eloise +3 (Turned the question round)
- `chat_eloise` Auswahl [wenn nicht chat_eloise_1 && chat_eloise_2 && chat_eloise_3 && !chat_eloise_done › Option …]
  - „"It makes my stomach drop a little."“ → Rowan erfährt eloise_like_2 („Being told what a painting made you feel, not what it is 'of'“); Affection eloise +2 (Said what it did to him)
  - „"And what's it doing to you?"“ → Rowan erfährt eloise_habit („stopping mid-sentence to stare at a color and name it“); Affection eloise +3 (Turned the question round)
  - „"It doesn't look like that, though."“
- `chat_eloise` Auswahl [wenn nicht chat_eloise_1 && chat_eloise_2 && chat_eloise_3 && !chat_eloise_done › Option …]
  - „"You'll love the studios here, then. Proper bright strip lights, no shadows at all."“ → Rowan erfährt eloise_dislike_4 („Strip lighting“)
  - „"You came here for small?"“ → Rowan erfährt eloise_1 („She paints every card idea as a full-size canvas first, and the canvases are remarkable.“); Affection eloise +2 (Asked what she came for)
  - „"A float's a long way from a ferry bench."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0) → Affection eloise +1 (Got her talking of home)
  - „"A float's a long way from here."“ (nur wenn !ABOARD(s)) → Affection eloise +1 (Got her talking of home)
  - „"Do you miss it?"“
- `chat_eloise` Auswahl [wenn nicht chat_eloise_1 && chat_eloise_2 && chat_eloise_3 && !chat_eloise_done › Option …]
  - „"Shall I come and tell you when we're nearly in? I've nothing but time on this boat."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0) → Rowan erfährt eloise_like_5 („Someone keeping track of the time for her without scolding“); Affection eloise +3 (Offered to keep the time); +eloise_time_promise
  - „"I've met a Marit on this boat. She's loud."“ (nur wenn met_marit && ABOARD(s)) → eloise erfährt von Rowan marit_x_loud („She is very loud.“); Haltung eloise→marit +1 (Heard she was loud: "nearly always a warm color"); +rel_eloise_marit; Affection eloise +2 (Brought her a color)
  - „"Don't forget it's there, then. Want me to remind you later?"“ → Rowan erfährt eloise_dislike_6 („Being reminded of something in a tone“)
  - „"Shall I come and find you when it's time to go in?"“ (nur wenn !ABOARD(s)) → Rowan erfährt eloise_like_5 („Someone keeping track of the time for her without scolding“); Affection eloise +3 (Offered to keep the time)
  - „"Marit's your roommate? She's loud."“ (nur wenn met_marit && ASHORE(s)) → eloise erfährt von Rowan marit_x_loud („She is very loud.“); Haltung eloise→marit +1 (Heard she was loud: "nearly always a warm color"); +rel_eloise_marit; Affection eloise +2 (Brought her a color)
  - „"What color's 'Eloise'?"“ → Affection eloise +2 (Asked for her color)
- `chat_eloise` Auswahl [wenn nicht chat_eloise_1 && chat_eloise_2 && chat_eloise_3 && !chat_eloise_done]
  - „"What's the island doing, now that you're standing on it?"“ (nur wenn !chat_eloise_1 && ASHORE(s)) → Rowan erfährt eloise_8 („She says she paints what a card is doing, not what it looks like, and cannot explain furt…“); +chat_eloise_1; Notiz eloise: „Paints what a thing is doing, not what it looks like. The island, she says, is "pulling".“
  - „"Everyone else at a window is looking at the island. You've got your back to it."“ (nur wenn !chat_eloise_1 && ABOARD(s)) → Rowan erfährt eloise_8 („She says she paints what a card is doing, not what it looks like, and cannot explain furt…“); +chat_eloise_1; Notiz eloise: „Paints what a thing is doing, not what it looks like. Her island fills the whole page: "i…“
  - „"That sketchbook's enormous. Don't they make smaller ones?"“ (nur wenn !chat_eloise_2) → Rowan erfährt eloise_5 („She is from a carnival city in the hot south, where her mother paints carnival floats and…“); Rowan erfährt eloise_x_came_for_small („She came to the Academy to learn to paint small: a card is "a very small door."“); +chat_eloise_2; N…
  - „"Your room's written on your hand. Is that so it can't get lost?"“ (nur wenn !chat_eloise_3) → Rowan erfährt eloise_3 („She loses the end of most sentences and the beginning of most appointments.“); Rowan erfährt eloise_x_roommate_marit („Her roommate is Marit Solberg.“); +chat_eloise_3; Notiz eloise: „Loses the ends of sentences and mornings; writes w…
  - „"I'll let you get back to the room."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)
  - „"I'll let you get back to it."“ (nur wenn !ABOARD(s))
- `isle_eloise` Auswahl [wenn nicht isle_eloise_done]
  - „"Shall I come and find you when it's time?"“ (nur wenn s.minutes < 810) → Rowan erfährt eloise_like_5 („Someone keeping track of the time for her without scolding“); Affection eloise +2 (Kept the time kindly)
  - „"Eloise. It's gone half past one."“ (nur wenn s.minutes >= 810) → Rowan erfährt eloise_like_5 („Someone keeping track of the time for her without scolding“); Affection eloise +2 (Kept the time kindly)
  - „"That's lovely. What's it supposed to be?"“ → Rowan erfährt eloise_dislike_1 („'What's it supposed to be?'“)
  - „"What's the tower doing to you?"“ → Rowan erfährt eloise_dislike_2 („Hurry“); Affection eloise +2 (Turned it round)
  - „"You've left the clock face empty."“ → Affection eloise +1 (Looked properly)
- `isle_eloise` Auswahl [wenn nicht isle_eloise_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["cha…]
  - „Challenge Eloise to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the tower.“
- `isle_eloise` Auswahl [wenn isle_eloise_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + …]
  - „Challenge Eloise to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the tower.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt eloise_2 („Her room's window is open in all weathers because of the turpentine.“) — wenn nicht met_eloise (`ferry_eloise`)
- Rowan erfährt eloise_7 („She asks people to stand still so she can look at them, and means nothing by it — usually.“) — wenn nicht met_eloise (`ferry_eloise`)
- Rowan erfährt eloise_x_rare_hall („She lives in Rare Hall, room 201.“), eloise_x_writes_on_hand („She writes what she must not forget on her hands, in paint.“), eloise_x_game_design („She studies Game Design.“) — wenn nicht met_eloise (`ferry_eloise`)
- lernt eloise kennen (Eloise Lafayette) — wenn nicht met_eloise (`ferry_eloise`)
- Rowan erfährt eloise_x_names_as_colors („She remembers people's names as colors.“) — wenn nicht met_eloise (`ferry_eloise`)
- $ferry_talked += 1 — wenn nicht met_eloise (`ferry_eloise`)
- Notiz eloise: „Game Design, Rare Hall 201. Paints the saloon as colors; painted you gray-green, mixed sp…“ — wenn nicht met_eloise (`ferry_eloise`)
- Rowan erfährt junho_x_capped_jars („On the ferry he quietly put the lids back on all of Eloise's paint jars.“) — wenn nicht met_eloise › wenn met_junho (`ferry_eloise`)
- +eloise_said_lids — wenn nicht met_eloise (`ferry_eloise`)
- +chat_eloise_done — wenn chat_eloise_1 && chat_eloise_2 && chat_eloise_3 && !chat_eloise_done (`chat_eloise`)
- Rowan erfährt eloise_7 („She asks people to stand still so she can look at them, and means nothing by it — usually.“) — wenn nicht isle_eloise_done › wenn nicht met_eloise (`isle_eloise`)
- Rowan erfährt eloise_x_names_as_colors („She remembers people's names as colors.“) — wenn nicht isle_eloise_done › wenn nicht met_eloise (`isle_eloise`)
- lernt eloise kennen (Eloise Lafayette) — wenn nicht isle_eloise_done › wenn nicht met_eloise (`isle_eloise`)
- Rowan erfährt eloise_8 („She says she paints what a card is doing, not what it looks like, and cannot explain furt…“) — wenn nicht isle_eloise_done (`isle_eloise`)
- Rowan erfährt eloise_x_writes_on_hand („She writes what she must not forget on her hands, in paint.“) — wenn nicht isle_eloise_done (`isle_eloise`)
- Rowan erfährt eloise_x_roommate_marit („Her roommate is Marit Solberg.“), eloise_like_4 („Fresh air she did not have to remember“) — wenn nicht isle_eloise_done (`isle_eloise`)
- Haltung eloise→marit +1 (Opened the window before she asked) — wenn nicht isle_eloise_done (`isle_eloise`)
- +isle_eloise_done — wenn nicht isle_eloise_done (`isle_eloise`)
- +rel_eloise_marit — wenn nicht isle_eloise_done (`isle_eloise`)
- Notiz eloise: „Painted the clock tower with everyone beneath it tipped back: "it's counting." Keeps her …“ — wenn nicht isle_eloise_done (`isle_eloise`)
- Rowan erfährt eloise_dislike_2 („Hurry“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 (`chal_eloise`)
- Rowan erfährt eloise_habit („stopping mid-sentence to stare at a color and name it“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 (`chal_eloise`)
- Affection eloise +1 (Didn't hurry her) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_eloise`)
- Notiz eloise: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_eloise`)
- Affection eloise +2 (Didn't hurry her) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_eloise`)
- Notiz eloise: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_eloise`)
- +chal_eloise_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_eloise`)
- +chal_eloise_no — wenn !!s.flags[P + "_done"] (`chal_eloise`)
- Rowan erfährt eloise_3 („She loses the end of most sentences and the beginning of most appointments.“) — wenn nicht !!s.flags[P + "_done"] › wenn s.minutes > 780 (`chal_eloise`)

**Figuren (Anzahl Redezeilen):** eloise (93), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `eloise_said_lids` → `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“), Freetime eloise
- weiß `eloise_x_roommate_marit` („Her roommate is Marit Solberg.“) → Freetime eloise
- weiß `eloise_like_5` („Someone keeping track of the time for her without scolding“) → Freetime eloise
- `eloise_time_promise` → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), Freetime eloise
<!-- GEN:END -->
