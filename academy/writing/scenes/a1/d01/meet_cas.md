---
id: meet_cas
title: Cas kommentiert das Heck
day: 1
time: "08:00"
block: Fähre (Heck)
strand: character
duty: optional
covers: [ferry_cas, chat_cas, isle_cas, chal_cas]
status: ok
---

# Cas kommentiert das Heck

## Kurzfassung
Am Flaggenstock kommentiert Cas Abernathy das Achterdeck in ein Mikrofon, das an nichts angeschlossen ist – gerade Ashtons Rosenzeilen an Jessica –, nimmt Rowan als „newcomer … walking straight up to the commentary position“ auf und gesteht einen eigenen Fehler: die beiden haben eine Vorgeschichte. Im Gespräch kommt hinter der Radiostimme ein langsamerer Cas hervor (Weltfinale, Schleuse am Fluss, Mitbewohner). Auf dem Quad sitzt er am Brunnenrand, kommentiert den ersten Tag und fürchtet, sein Placement ohne Mikrofon spielen zu müssen; vor den Placements spielt er gern – mit Live-Kommentar.

## Festgelegt
- Aussehen (Kanon): welliges dunkles Haar, langer gestreifter Schal, schwarzer Auxiliary-Blazer mit blauem Kragen, Ansteckmikrofon, dessen Kabel im Schal endet (`cas_2`); übergibt mit offener Hand an einen unsichtbaren Kollegen; kommentiert alles (`cas_1`), auch eigene Fehler (`cas_habit`). Caspian Abernathy, „Cas, off air“, Auxiliary track, Rare Hall, Zimmer 103 (`cas_x_commentary_track`, `cas_x_rare_hall`). Rowan lernt ihn kennen (`met_cas`), an Bord oder am Brunnen des Quad.
- Cas weiß `rowan_x_no_jacket`; weiß das Schiff vom Wildcard (`told_wildcard`/`ship_knows_wildcard`), auch `rowan_x_wildcard`. `cas_heard` (wirkt in `meet_jessica`).
- Cas hatte Ashton/Jessica eine Stunde lang als ersten Annäherungsversuch kommentiert, bis Jessica Ashtons Vornamen sagte (`cas_said_history`). Kennt Rowan die Geschichte, kann er sie Cas erzählen (Cas weiß `jessica_x_dated_ashton`, `jessica_x_ended_by_letter`; „I shan't put it out on air. That's theirs.“). Bittet Rowan ihn, die beiden auszulassen, wird er leiser („like snooker“).
- Status-Kommentar: Hat Rowan Ashton zum „sentence“ geraten (`ashton_advised`), meldet Cas, Ashton komponiere etwas und habe die Rose einmal abgelegt. Die Frau unter dem Sonnenschirm (Victoria) hat sich seit dem Ablegen nicht bewegt.
- `chat_cas`: Er will eines Tages ein Weltfinale kommentieren (`cas_x_world_final`). Mit Mikrofon weiß er, wofür seine Stimme da ist; ohne muss er erst entscheiden, was er sagt, und das dauert (`cas_7`); „Just talk normally“ kränkt ihn (`cas_dislike_5`). Aufgewachsen an einer Schleuse an einem großen Fluss, die sein Vater hält; kommentiert Boote seit er sechs ist, für Enten, sein Vater hörte heimlich zu („bit wide, was she?“, `cas_6`, `cas_x_dad_listened`). Sein Deck: Boote, eine Regatta, „Nobody dies. Somebody wins a little cup.“ (`cas_4`). Die Fähre ist das Größte, was er je kommentiert hat („she's making good way“, `cas_like_3`).
- Mitbewohner laut Brief „Okonjo, R.“ (`cas_x_roommate_rafa`); er hat einen Matrosen namens Ron falsch begrüßt. Kennt Rowan Rafa, identifiziert er ihn (Cas weiß `rafa_4`). Cas wünscht sich jemanden, „who doesn't mind noise“; „He'll get used to it“ trifft ihn (Aff −1).
- Insel (`isle_cas`, Brunnenrand auf dem Quad): Rafa hat vierzig Gläser Gewürze und ein Hemd ausgepackt (`rafa_3`); Cas fragte ihn ohne Radiostimme, ob ihn das Kommentieren stört – „You talk, I cook, we'll see who gets tired.“ (Cas +1 zu Rafa). Er muss sein Placement ohne Mikrofon spielen und fürchtet die Stille (`cas_x_dreads_quiet_duel`); Rowans „Call it for me afterwards“ ist eine Verabredung (`isle_cas_booked`, „I've written it on my hand“). Vor den Placements kennt Cas `rowan_x_first_table`, danach `rowan_x_placement_record`.
- Herausforderung (`chal_cas`, bis 13:00): nimmt an, kommentiert beide Seiten, mit Buchung die letzten drei Züge ohne Stimme; nach dem Spiel stottert er leicht („G-good game. Really.“).
- Nathan (falls dabei): „Do ME walking!“ – „All enthusiasm, very little brake.“

## Ton
Sanfte Sportreporter-Komik in voller Baritonlage, im Wechsel mit kurzen, langsamen, verletzlichen Sätzen ohne Stimme. Cas trägt die Szene; Rowan ist Gast in der Kabine und wird belohnt, wenn er auf die langsame Antwort wartet.

## Offene Fäden
- Die „Buchung“: Cas will Rowan sein Placement nachkommentieren (`isle_cas_booked`).
- Cas und Rafa als Mitbewohner (Rare Hall 103).
- Weltfinale; Cas' Vater an der Schleuse.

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
- `ashton_advised` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_as…]
- `ashton_says_ended` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton › Option „"She told me about the season in the …]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_as…]
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `jessica_ex_known` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]
- `met_ashton` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht isle_ashton_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn !(met_ashton)]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +5
- `met_cas` ← `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_cas]; Freetime cas [wenn !s.flags["met_" + id]]; Freetime cas [wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})["met_" + id]]; Freetime cas [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) ›…]; +1
- `met_jessica` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn !(met_jessica)]; +6
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `told_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › Option …]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht ship_knows_wildcard › Option „"Vance. Rowan Vance."“]; +1
- `met_rafa` ← `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [wenn nicht met_rafa]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [wenn nicht isle_rafa_done › wenn !met_rafa]; `bf_figures` (Tag 5, „Kurze Worte am Feuer“); Freetime rafa [wenn !s.flags["met_" + id]]; +3
- `placement_done` ← `pl_final` (Tag 1, „Rangkarten“)
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `ferry_cas` Auswahl [wenn nicht met_cas]
  - „"Who's winning?"“ → Affection cas +2 (Joined the broadcast)
  - „"Is that microphone plugged into anything?"“ → Affection cas +1 (Asked the obvious thing)
  - „"Do those two know you're doing this?"“ → ashton, jessica bezeugen cas_1 („He commentates whatever is in front of him, in a caster's voice, whet…“)
- `ferry_cas` Auswahl [wenn nicht met_cas]
  - „"One season in the city, last spring. It ended by letter."“ (nur wenn jessica_ex_known || ashton_says_ended) → cas erfährt von Rowan jessica_x_dated_ashton („She and Ashton Beaumont-Lyle were together for one season in the city, last spring.“), jessica_x_ended_by_letter („She says she ended it with Ashton, by letter.“); Affection cas +2 (Gave him the real story)
  - „"You got there in the end. Most people wouldn't have caught the name."“ → Rowan erfährt cas_7 („Without the commentary voice he speaks slowly and carefully, and it costs him something.“); Affection cas +2 (Was kind about the error)
  - „"Maybe leave them out of it. They can hear you from here."“ → Affection cas +1 (Asked him to play fair)
- `ferry_cas` Auswahl [wenn nicht met_cas]
  - „"Tired. New. Wasn't expecting coverage."“
  - „"Put that I talk to the wake. It doesn't answer either."“ → Affection cas +1 (Good timing)
- `ferry_cas` Auswahl
  - „"Have you got a minute between overs?"“ (nur wenn !chat_cas_done)
  - „"What's the state of play?"“
  - „Leave him to the broadcast.“
- `chat_cas` Auswahl [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_done › Opti…]
  - „"And the unofficial line?"“ → Rowan erfährt cas_7 („Without the commentary voice he speaks slowly and carefully, and it costs him something.“); Affection cas +2 (Waited for the slow answer)
  - „"You don't need the act with me, you know. You can just talk normally."“ → Rowan erfährt cas_dislike_5 („Being told he 'never switches off'“); Affection cas -1 (Asked me to switch off)
  - „"It's working. You're good at it."“ → Rowan erfährt cas_habit („narrating his own embarrassment as it occurs“); Affection cas +1 (Said he was good)
- `chat_cas` Auswahl [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_done › Opti…]
  - „"Who was listening?"“ → Rowan erfährt cas_x_dad_listened („His father, the lock-keeper, listened to his boat calls from the far gate and remarked on…“); Affection cas +2 (Asked who listened)
  - „"Calling boats at a lock. That's a lot of passion for traffic."“ → Affection cas -1 (Called the boats traffic)
  - „"So this ferry is a busman's holiday."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0) → Rowan erfährt cas_like_3 („Boats, rivers, locks, the ferry“); Affection cas +1 (Let him say it)
  - „"So the ferry was a busman's holiday."“ (nur wenn !ABOARD(s)) → Rowan erfährt cas_like_3 („Boats, rivers, locks, the ferry“); Affection cas +1 (Let him say it)
- `chat_cas` Auswahl [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_done › Opti…]
  - „"What did you say to the wrong man?"“
  - „"I've met him. Rafa. Chef's bandana. He was chewing something the whole time."“ (nur wenn met_rafa) → cas erfährt von Rowan rafa_4 („He is always chewing something, and can tell you what it does for the digestion.“); weiß von Beziehung rafa–cas; +rel_rafa_cas; Affection cas +2 (Found his roommate)
- `chat_cas` Auswahl [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_done › Opti…]
  - „"He'll get used to it. People get used to anything after a week."“ → Affection cas -1 (Said he'd get used to me)
  - „"Noise is easy. It's the quiet ones you can't read."“
  - „"Somebody with a running commentary? I'd call that a selling point."“ → Affection cas +1 (Called it a selling point)
- `chat_cas` Auswahl [wenn nicht chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_done]
  - „"That microphone lead doesn't go anywhere. Why wear it?"“ (nur wenn !chat_cas_1) → Rowan erfährt cas_x_world_final („He wants to call a world final one day.“); +chat_cas_1; Notiz cas: „Wants to call a world final one day. Says he knows what his voice is for when the microph…“
  - „Ask whether he really knows boats.“ (nur wenn !chat_cas_2) → Rowan erfährt cas_6 („He grew up in a lock-keeper's cottage on a big river and called the boats going through f…“); Rowan erfährt cas_4 („His deck is a boat race in which nothing is destroyed, and he calls every game of it alou…“); +chat_cas_2; Notiz cas: „Gr…
  - „"Room 103, you said. Who are you sharing with?"“ (nur wenn !chat_cas_3 && ABOARD(s)) → Rowan erfährt cas_x_roommate_rafa („His roommate is Rafa Okonjo.“); +chat_cas_3; Notiz cas: „Shares Rare Hall 103 with an R. Okonjo, and hopes he is somebody who does not mind noise.“
  - „"I'll let you get back on air."“
- `isle_cas` Auswahl [wenn nicht isle_cas_done]
  - „"And he doesn't mind? The describing?"“ → Rowan erfährt cas_7 („Without the commentary voice he speaks slowly and carefully, and it costs him something.“); Haltung cas→rafa +1 (Said he did not mind the commentary); Affection cas +2 (Asked how it really went); Notiz cas: „Asked his room-mate, without …
  - „"Do you ever have to play one instead of calling it?"“ → Rowan erfährt cas_x_dreads_quiet_duel („He had to play his placement duel without the microphone and dreaded the quiet.“); Affection cas +2 (Booked the replay); +isle_cas_booked; Notiz cas: „Has to play his placement duel without the microphone, and is not lo…
  - „"What's the line on the Wildcard?"“ → Affection cas +1 (Asked for his call)
- `isle_cas` Auswahl [wenn nicht isle_cas_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_"…]
  - „Challenge Cas to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the commentary.“
- `isle_cas` Auswahl [wenn isle_cas_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id …]
  - „Challenge Cas to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the commentary.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt cas_2 („He wears a clip-on microphone that is usually not plugged into anything.“) — wenn nicht met_cas (`ferry_cas`)
- Rowan erfährt cas_1 („He commentates whatever is in front of him, in a caster's voice, whether or not anyone is…“) — wenn nicht met_cas (`ferry_cas`)
- Rowan erfährt ashton_x_lines_at_jessica („He is still courting Jessica, with roses and rehearsed lines delivered at her from the fe…“) — wenn nicht met_cas (`ferry_cas`)
- +cas_heard — wenn nicht met_cas (`ferry_cas`)
- cas erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_cas (`ferry_cas`)
- Rowan erfährt cas_x_commentary_track („He is on the Auxiliary track, studying commentary.“), cas_x_rare_hall („He lives in Rare Hall, room 103.“) — wenn nicht met_cas (`ferry_cas`)
- lernt cas kennen (Caspian "Cas" Abernathy) — wenn nicht met_cas (`ferry_cas`)
- cas erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht met_cas › wenn told_wildcard || ship_knows_wildcard (`ferry_cas`)
- Rowan erfährt cas_habit („narrating his own embarrassment as it occurs“) — wenn nicht met_cas (`ferry_cas`)
- +cas_said_history — wenn nicht met_cas (`ferry_cas`)
- nathan bezeugen cas_1 („He commentates whatever is in front of him, in a caster's voice, whet…“) — wenn nicht met_cas › wenn follow_nathan (`ferry_cas`)
- $ferry_talked += 1 — wenn nicht met_cas (`ferry_cas`)
- Notiz cas: „Commentates whatever is in front of him, his own mistakes included, into a microphone tha…“ — wenn nicht met_cas (`ferry_cas`)
- +chat_cas_done — wenn chat_cas_1 && chat_cas_2 && (chat_cas_3 || ASHORE(s)) && !chat_cas_done (`chat_cas`)
- cas erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht isle_cas_done › wenn !met_cas (`isle_cas`)
- Rowan erfährt cas_x_commentary_track („He is on the Auxiliary track, studying commentary.“), cas_x_rare_hall („He lives in Rare Hall, room 103.“), cas_2 („He wears a clip-on microphone that is usually not plugged into anything.“) — wenn nicht isle_cas_done › wenn !met_cas (`isle_cas`)
- lernt cas kennen (Caspian "Cas" Abernathy) — wenn nicht isle_cas_done (`isle_cas`)
- Rowan erfährt rafa_3 („There is a forbidden hotplate and forty spice jars in his room.“) — wenn nicht isle_cas_done (`isle_cas`)
- +isle_cas_done — wenn nicht isle_cas_done (`isle_cas`)
- Rowan erfährt cas_1 („He commentates whatever is in front of him, in a caster's voice, whether or not anyone is…“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 (`chal_cas`)
- Rowan erfährt cas_3 („He narrates his own embarrassments in the third person while they are happening.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_cas`)
- Rowan erfährt cas_7 („Without the commentary voice he speaks slowly and carefully, and it costs him something.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_cas`)
- Affection cas +1 (Let him call it) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_cas`)
- Notiz cas: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_cas`)
- Notiz cas: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_cas`)
- +chal_cas_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_cas`)
- +chal_cas_no — wenn !!s.flags[P + "_done"] (`chal_cas`)

**Figuren (Anzahl Redezeilen):** cas (82), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `cas_heard` → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- weiß `cas_x_dreads_quiet_duel` („He had to play his placement duel without the microphone and dreaded …“) → Freetime cas
- `isle_cas_booked` → Freetime cas
<!-- GEN:END -->
