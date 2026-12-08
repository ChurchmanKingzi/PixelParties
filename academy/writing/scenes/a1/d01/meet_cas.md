---
id: meet_cas
title: TODO
day: 1
time: "08:00"
block: 
strand: character
duty: optional
covers: [ferry_cas, chat_cas, isle_cas, chal_cas]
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

**Code-Szenen** (4, zusammen ~2491 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_cas` — 35-stern-a.js:1387 · ~931 Wörter
- `chat_cas` — 35-stern-a.js:1509 · ~844 Wörter
- `isle_cas` — 35-stern-a.js:1832 · ~501 Wörter
- `chal_cas` — 46-isle-challenge.js:503 · ~215 Wörter

**Auslöser:**
- Platz `ferry_stern` (cas) → `ferry_cas`
- aufgerufen von `talkw_cas_post_placement` in Freetime cas
- aufgerufen von `talkw_cas_evening1` in Freetime cas
- aufgerufen von `talkw_cas_day2` in Freetime cas
- aufgerufen von `talkw_cas_day2@boathouse` in Freetime cas
- aufgerufen von `talkw_cas_day2@lighthouse` in Freetime cas
- aufgerufen von `talkw_cas_day2@rare_lobby` in Freetime cas
- aufgerufen von `talkw_cas_classes` in Freetime cas
- aufgerufen von `talkw_cas_club_fair` in Freetime cas
- aufgerufen von `talkw_cas_bonfire` in Freetime cas
- aufgerufen von `talkw_cas_town` in Freetime cas
- aufgerufen von `talkw_cas_beach` in Freetime cas
- aufgerufen von `talkw_cas_week2` in Freetime cas
- aufgerufen von `talkw_eve_cas_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_cas_evening1` in Freetime eve
- aufgerufen von `talkw_eve_cas_day2` in Freetime eve
- aufgerufen von `talkw_eve_cas_classes` in Freetime eve
- aufgerufen von `talkw_eve_cas_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_cas_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_cas_town` in Freetime eve
- aufgerufen von `talkw_eve_cas_beach` in Freetime eve
- aufgerufen von `talkw_eve_cas_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ashton_advised` ← `meet_ashton` (Tag 1) [Option „"Why her? She's barely looked at you."“ › wenn !chat_ashton_3…]
- `ashton_says_ended` ← `meet_ashton` (Tag 1) [Option „"She told me about the season in the city. And the letter."“ …]; `meet_ashton` (Tag 1) [Option „"Why her? She's barely looked at you."“ › wenn !chat_ashton_3]
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `jessica_ex_known` ← `meet_jessica` (Tag 1)
- `met_ashton` ← `meet_ashton` (Tag 1); `ferry_arrival` (Tag 1); `tod_night` (Tag 3); `pl_r1_opponents` (Tag 1); +3
- `met_cas` ← `ff_talks` (Tag 12); Freetime cas
- `met_jessica` ← `meet_jessica` (Tag 1); `placement_r2` (Tag 1); `ferry_arrival` (Tag 1); `tod_night` (Tag 3); +4
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1); `ship_figures_it_out` (Tag 1); `lounge_first` (Tag 1)
- `told_wildcard` ← `ferry_prologue` (Tag 1); `meet_nathan` (Tag 1) [Option „"Nathan. What do you think the R stands for?"“]; `meet_nathan` (Tag 1) [Option „"That's me, Nathan. Vance, R. Please don't announce it yet."“]; `lounge_first` (Tag 1); +2
- `met_rafa` ← `meet_rafa` (Tag 1); `bf_figures` (Tag 5); Freetime rafa
- `placement_done` ← `pl_final` (Tag 1)
- `placement_won` ← `placement_r3` (Tag 1) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `ferry_cas` Auswahl
  - „"Who's winning?"“ → Affection cas +2 (Joined the broadcast)
  - „"Is that microphone plugged into anything?"“ → Affection cas +1 (Asked the obvious thing)
  - „"Do those two know you're doing this?"“ → ashton, jessica bezeugen cas_1 („He commentates whatever is in front of him, in a caster's voice, whet…“)
- `ferry_cas` Auswahl
  - „"One season in the city, last spring. It ended by letter."“ (nur wenn jessica_ex_known || ashton_says_ended) → cas erfährt von Rowan jessica_x_dated_ashton („She and Ashton Beaumont-Lyle were together for one season in the city, last spring.“), jessica_x_ended_by_letter („She says she ended it with Ashton, by letter.“); Affection cas +2 (Gave him the real story)
  - „"You got there in the end. Most people wouldn't have caught the name."“ → Rowan erfährt cas_7 („Without the commentary voice he speaks slowly and carefully, and it costs him something.“); Affection cas +2 (Was kind about the error)
  - „"Maybe leave them out of it. They can hear you from here."“ → Affection cas +1 (Asked him to play fair)
- `ferry_cas` Auswahl
  - „"Tired. New. Wasn't expecting coverage."“
  - „"Put that I talk to the wake. It doesn't answer either."“ → Affection cas +1 (Good timing)
- `ferry_cas` Auswahl
  - „"Have you got a minute between overs?"“ (nur wenn !chat_cas_done)
  - „"What's the state of play?"“
  - „Leave him to the broadcast.“
- `chat_cas` Auswahl [Option „"That microphone lead doesn't go anywhere. Why wear it?"“ › wenn !chat_cas_1]
  - „"And the unofficial line?"“ → Rowan erfährt cas_7 („Without the commentary voice he speaks slowly and carefully, and it costs him something.“); Affection cas +2 (Waited for the slow answer)
  - „"You don't need the act with me, you know. You can just talk normally."“ → Rowan erfährt cas_dislike_5 („Being told he 'never switches off'“); Affection cas -1 (Asked me to switch off)
  - „"It's working. You're good at it."“ → Rowan erfährt cas_habit („narrating his own embarrassment as it occurs“); Affection cas +1 (Said he was good)
- `chat_cas` Auswahl [Option „Ask whether he really knows boats.“ › wenn !chat_cas_2]
  - „"Who was listening?"“ → Rowan erfährt cas_x_dad_listened („His father, the lock-keeper, listened to his boat calls from the far gate and remarked on…“); Affection cas +2 (Asked who listened)
  - „"Calling boats at a lock. That's a lot of passion for traffic."“ → Affection cas -1 (Called the boats traffic)
  - „"So this ferry is a busman's holiday."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0) → Rowan erfährt cas_like_3 („Boats, rivers, locks, the ferry“); Affection cas +1 (Let him say it)
  - „"So the ferry was a busman's holiday."“ (nur wenn !ABOARD(s)) → Rowan erfährt cas_like_3 („Boats, rivers, locks, the ferry“); Affection cas +1 (Let him say it)
- `chat_cas` Auswahl [Option „"Room 103, you said. Who are you sharing with?"“ › wenn !chat_cas_3 && ABOARD(s)]
  - „"What did you say to the wrong man?"“
  - „"I've met him. Rafa. Chef's bandana. He was chewing something the whole time."“ (nur wenn met_rafa) → cas erfährt von Rowan rafa_4 („He is always chewing something, and can tell you what it does for the digestion.“); weiß von Beziehung rafa–cas; +rel_rafa_cas; Affection cas +2 (Found his roommate)
- `chat_cas` Auswahl [Option „"Room 103, you said. Who are you sharing with?"“ › wenn !chat_cas_3 && ABOARD(s)]
  - „"He'll get used to it. People get used to anything after a week."“ → Affection cas -1 (Said he'd get used to me)
  - „"Noise is easy. It's the quiet ones you can't read."“
  - „"Somebody with a running commentary? I'd call that a selling point."“ → Affection cas +1 (Called it a selling point)
- `chat_cas` Auswahl
  - „"That microphone lead doesn't go anywhere. Why wear it?"“ (nur wenn !chat_cas_1) → Rowan erfährt cas_x_world_final („He wants to call a world final one day.“); +chat_cas_1; Notiz cas: „Wants to call a world final one day. Says he knows what his voice is for when the microph…“
  - „Ask whether he really knows boats.“ (nur wenn !chat_cas_2) → Rowan erfährt cas_6 („He grew up in a lock-keeper's cottage on a big river and called the boats going through f…“); Rowan erfährt cas_4 („His deck is a boat race in which nothing is destroyed, and he calls every game of it alou…“); +chat_cas_2; Notiz cas: „Gr…
  - „"Room 103, you said. Who are you sharing with?"“ (nur wenn !chat_cas_3 && ABOARD(s)) → Rowan erfährt cas_x_roommate_rafa („His roommate is Rafa Okonjo.“); +chat_cas_3; Notiz cas: „Shares Rare Hall 103 with an R. Okonjo, and hopes he is somebody who does not mind noise.“
  - „"I'll let you get back on air."“
- `isle_cas` Auswahl
  - „"And he doesn't mind? The describing?"“ → Rowan erfährt cas_7 („Without the commentary voice he speaks slowly and carefully, and it costs him something.“); Haltung cas→rafa +1 (Said he did not mind the commentary); Affection cas +2 (Asked how it really went); Notiz cas: „Asked his room-mate, without …
  - „"Do you ever have to play one instead of calling it?"“ → Rowan erfährt cas_x_dreads_quiet_duel („He had to play his placement duel without the microphone and dreaded the quiet.“); Affection cas +2 (Booked the replay); +isle_cas_booked; Notiz cas: „Has to play his placement duel without the microphone, and is not lo…
  - „"What's the line on the Wildcard?"“ → Affection cas +1 (Asked for his call)
- `isle_cas` Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Cas to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the commentary.“
- `isle_cas` Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Cas to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the commentary.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt cas_2 („He wears a clip-on microphone that is usually not plugged into anything.“) (`ferry_cas`)
- Rowan erfährt cas_1 („He commentates whatever is in front of him, in a caster's voice, whether or not anyone is…“) (`ferry_cas`)
- Rowan erfährt ashton_x_lines_at_jessica („He is still courting Jessica, with roses and rehearsed lines delivered at her from the fe…“) (`ferry_cas`)
- +cas_heard (`ferry_cas`)
- cas erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) (`ferry_cas`)
- Rowan erfährt cas_x_commentary_track („He is on the Auxiliary track, studying commentary.“), cas_x_rare_hall („He lives in Rare Hall, room 103.“) (`ferry_cas`)
- lernt cas kennen (Caspian "Cas" Abernathy) (`ferry_cas`)
- cas erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn told_wildcard || ship_knows_wildcard (`ferry_cas`)
- Rowan erfährt cas_habit („narrating his own embarrassment as it occurs“) (`ferry_cas`)
- +cas_said_history (`ferry_cas`)
- nathan bezeugen cas_1 („He commentates whatever is in front of him, in a caster's voice, whet…“) — wenn follow_nathan (`ferry_cas`)
- $ferry_talked += 1 (`ferry_cas`)
- Notiz cas: „Commentates whatever is in front of him, his own mistakes included, into a microphone tha…“ (`ferry_cas`)
- +chat_cas_done (`chat_cas`)
- cas erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn !met_cas (`isle_cas`)
- Rowan erfährt cas_x_commentary_track („He is on the Auxiliary track, studying commentary.“), cas_x_rare_hall („He lives in Rare Hall, room 103.“), cas_2 („He wears a clip-on microphone that is usually not plugged into anything.“) — wenn !met_cas (`isle_cas`)
- lernt cas kennen (Caspian "Cas" Abernathy) (`isle_cas`)
- Rowan erfährt rafa_3 („There is a forbidden hotplate and forty spice jars in his room.“) (`isle_cas`)
- +isle_cas_done (`isle_cas`)
- Rowan erfährt cas_1 („He commentates whatever is in front of him, in a caster's voice, whether or not anyone is…“) (`chal_cas`)
- Rowan erfährt cas_3 („He narrates his own embarrassments in the third person while they are happening.“) — Sieg (`chal_cas`)
- Rowan erfährt cas_7 („Without the commentary voice he speaks slowly and carefully, and it costs him something.“) — Sieg (`chal_cas`)
- Affection cas +1 (Let him call it) — Sieg (`chal_cas`)
- Notiz cas: „Lost a game to you on the island, before the placements.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_cas`)
- Rowan erfährt cas_7 („Without the commentary voice he speaks slowly and carefully, and it costs him something.“) — Niederlage (`chal_cas`)
- Affection cas +1 (Let him call it) — Niederlage (`chal_cas`)
- Notiz cas: „Beat you in a game on the island, before the placements.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_cas`)
- +chal_cas_done (`chal_cas`)
- +chal_cas_no (`chal_cas`)

**Figuren (Anzahl Redezeilen):** cas (82), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `cas_heard` → `meet_jessica` (Tag 1)
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- weiß `cas_x_dreads_quiet_duel` („He had to play his placement duel without the microphone and dreaded …“) → Freetime cas
- `isle_cas_booked` → Freetime cas
<!-- GEN:END -->
