---
id: freya_evening
title: Freyas Abende auf der Veranda von Bungalow 2
day: 2-26
time: "22:00"
block: Abend
strand: side
duty: optional
thread: freya-nights
covers: [freya_evening, freya_visit1, freya_visit2, freya_blink, freya_visit3, freya_again, freya_night_again, freya_end]
status: ok
---

# Freyas Abende auf der Veranda von Bungalow 2

## Kurzfassung
Ab Tag 2 kann Rowan Freya jeden Abend ab 22:00 auf der Veranda bzw. den Hinterstufen von Bungalow 2 besuchen (ein Besuch pro Abend; am Truth-or-Dare-Abend, Tag 3, ist sie nicht da). Besuch 1: Flirt, Anisschnaps, Heddas Motten-Lampe; Besuch 2: Starr-Spiel bei Kerze und die Frage nach einem Gutenachtkuss; Besuch 3: ausdrückliche Einladung über Nacht (nach einem Nein zum Kuss stattdessen ein Freundschaftsabend). Danach wiederkehrende Abende (`freya_again`) mit Flirt-Stufen, Nachfragen und Bremse, nach einer ersten Nacht auch weitere Nächte (`freya_night_again`). In `freya_again` kann Rowan es beenden (`freya_end`): je nach Stand ein Achselzucken mit Toast, eine „gute Kurzgeschichte“, das stehende Angebot, das sich „hinsetzt“, oder (offen bekannt) Trixie, die ihn durchs Fenster vom Honig-Dienstplan streicht; danach sind sie Freunde.

## Festgelegt
- **Verteilung:** ohne `freya_v1` → Besuch 1; Route committed und noch kein `freya_stepped_back` → `freya_step_back`; ohne FHOLD → Besuch 2, dann 3; sonst `freya_again`. Zweiter Besuch am selben Abend: "Twice in one evening, Rowan? … Come tomorrow." Vor 18:00 schläft sie unter dem Buch ("wicked by ten", mit `freya_said_wicked`).
- **FHOLD** (Route committed oder Kandidatin aus Truth or Dare noch offen): nur Besuch 1 und `freya_again` auf Stufe 1; kein Kuss, keine Einladung, kein Nachfragen, keine Nacht-Angebote. Mit committed Route neckt sie mit Blick aufs Date (Name der Partnerin; "I am behaving, Rowan. It is exhausting."), fasst nichts an.
- **Besuch 1 (`freya_v1`), immer:** Freya wohnt in Bungalow 2 mit Hedda und Trixie. Hedda zählt 40 tote Motten pro Nacht an der Verandalampe, zählt jeden Morgen um 5:30 die Möwen und lässt Freya für jedes Glas eins Wasser trinken. Trixie hat ein Bienenhotel unter der Traufe und verrät, dass Freya den Pfad beobachtet hat ("I was watching the sea. The path was in the way."). Freya hält das splittrige Stufenende für Leute frei, die sie nicht mag, trinkt einen Anisschnaps von zu Hause ("licorice and bad decisions"), toastet auf Absurdes (Heddas Motten), sagt nach zehn, was sie von jemandem denkt (Rowan: "a good mouth that you do not use enough"), bemerkt seine zitternden Hände und stellt klar: "I flirt because it is fun, and I mean every word. I do not mean anything I have not said." Hedda und Trixie sehen das Flirten.
- Besuch-1-Wahlen: Lampe aus mit Hedda → `freya_lamp_off` (Hedda +1). Wasser statt Glas → `freya_water` (in `tod_night` gelesen). Ehrliches "no idea how to do this part" → Freya +2.
- **Besuch 2 (`freya_v2`, Hinterstufen, Kerze im Marmeladenglas):** Freya wettet mit sich selbst und zahlt in Schnaps; Starr-Spiel aus den langen dunklen Wintern im hohen Norden. Ausgang `freya_blink_rowan` (gewonnen, auch per Schummeln "Hedda's watching us") mit Pfand: "one true thing" (hat das Ende ihres Gesichtsbuchs nie gelesen, weiß aber, wer es war) oder Lied vom Fischer, der Ziege und dem Missverständnis; `freya_blink_freya` (verloren; Cousin hielt vier Sekunden als Bär) mit Pfand "one thing you like about me" ("You sit in a silence like it's a chair" bringt +1); `freya_sea` (nicht gespielt, Meer angeschaut). Gutenachtkuss nur auf Frage: `freya_kissed` / `freya_slow` (Fingerspitzen auf den Handrücken) / `freya_no_kiss` (+2). Sie fragt vor jedem Kuss und nimmt jedes Nein sofort an.
- **Besuch 3 (setzt immer `freya_invited`):** Trixie und Hedda sind mit einem Laken auf Mottenzählung bis zum Morgen. Freya hat absichtlich nur ein Glas getrunken, lädt Rowan ein zu bleiben und sagt vorher: "this is not the start of a love story … a good night, and coffee in the morning. That is the whole offer." Ja bzw. "terrified" → `freya_night`. "Not tonight" → `freya_not_yet` ("The offer keeps. It is not milk."). "I don't think I want that" → `freya_declined` (+2, "A plain no is a compliment"). Beide Absagen: Imitation ihres schlimmsten Skilehrers.
- **Nach `freya_no_kiss`** wird Besuch 3 ein Freundschaftsabend (`freya_friends`): Sie verspricht, nie wieder nach mehr zu fragen, erklärt ihr Deck Glacier ("a snowball fight with excellent paperwork"), "Goodnight, friend Rowan." Fragt Rowan "And if I changed my mind?" → `freya_door_open` (er muss es selbst sagen; "I do not wait by doors").
- **Flirt-Stufe** (FTIER): Punkte = Besuche + 2 × Nächte; < 6 Stufe 1, 6–10 Stufe 2, ≥ 11 Stufe 3. Ohne gemeinsame Nacht und mit `freya_declined`/`freya_friends` immer Stufe 1. Stufe 2 sagt einmal "still no love story" (`freya_said_t2`), Stufe 3 einmal "I am enjoying you … not falling" (`freya_said_t3`); Stufe 3 flirtet offen vor Hedda und Trixie.
- **Bremse:** "Ease off a little tonight?" → vars.freya_cap = 1, `freya_eased` (Zuneigung nur beim ersten Mal); "You don't have to be [well-behaved]" hebt sie auf.
- **Nachfragen (FREASK):** bei `freya_not_yet` höchstens dreimal, frühestens drei Besuche nach dem letzten Nein (vars.freya_reask_no/_last); bei `freya_declined` genau einmal ab Besuch 9 (`freya_reask_final`); bei `freya_friends` nie. Rowan kann selbst fragen ("Does it keep?" bzw. mit `freya_door_open` "I said I might change my mind") → `freya_reoffered`, dann "Tonight" → `freya_night`.
- **Weitere Nächte** (nur nach `freya_slept`): "Is that standing offer still standing?" → lautes Ja an der Tür jedes Mal, Abblende, Morgen in drei Fassungen (Kaffee aus dem Flask, sie schwimmt bei elf Grad, Trixie mit Honigtoast: Trixie weiß davon). vars.freya_nights +1. Nächte geben keine Zuneigung.
- Nathan-Echo am Morgen danach (mit `freya_nathan_secret`, solange kein `freya_open_secret`): Verandalicht, zweites Frühstück, Husten; nach dem offenen Geheimnis fragt er laut "How's FREYA?".
- **Rowan beendet es (`freya_end`, aus `freya_again`, Option „Tell her you want to end it.“):** nur wenn es etwas zu beenden gibt (Besuche/Flirt, Kuss oder Nächte; nicht nach `freya_declined`/`freya_friends` ohne Nacht), auch mit Route/Kandidatin. Grund: „I'm with somebody now“ (nur committed; mit `freya_stepped_back` „I said it first, on this step“), „There's somebody I like“ (ohne Route), „friends“, „No big reason“ (je Freya +1) oder Rückzug „It'll keep“ (nichts passiert). Fassungen: (a) nur Flirt: „End what? … That is weather“, Toast „To the shortest affair on the island“; (b) Kuss: „exactly the right size … the whole size“, „a good short story beats a bad long one“; (c) Nächte, heimlich: „the standing offer sits down“, Hedda zählt ihn nicht mehr zu den Möwen (nur wenn sie es weiß), Kaffee um sechs bleibt für einen Freund; (d) Nächte, offen: Trixie streicht ihn durchs Fenster vom Honig-Dienstplan („Can he stay on as a guest?“), Hedda darf wieder drinnen schlafen, die Reihe hört es beim Abendessen von Freya („I give excellent reviews“); Hedda und Trixie wissen es (`rowan_x_ended_freya`). Danach Regeln (Komplimente ja; Hände, Küsse, Türen nein), Fehlgriff „Are you sure you're all right?“ (−1), letztes Wort „Goodnight, friend Rowan …“. Setzt `freya_ended`, vars.freya_ended_day (R.freyaNow, Sunny) und vars.freya_ends.
- **Danach (`freya_ended`):** Stufe 1, kein Nachfragen, keine Angebote, Besuch 2/3 entfallen, eigene Freundes-Begrüßung in drei Fassungen; `freya_public`/`freya_open` laufen nicht mehr; am First Friday gilt sie als „Freunde“ (FF_FN), am Mixer nur ein Tanz. Einmal zurücknehmbar („About ending it. I think I've changed my mind.“, ab dem nächsten Abend, ohne Route; „I do not do thirds“); ein zweites Ende ist endgültig.
- Kleine Fakten aus `freya_again`: Hedda malt Protestbanner (SHARE THE BEACH WITH THE CRABS) und startete eine Petition gegen Freyas Singen, die Freya unterschrieb; Trixie redet im Schlaf mit den Bienen; Freya liegt manchmal nachts unterm Buch, aus Protest gegen die Hitze.

## Ton
Flirty, neckend, selbstsicher; Freya trägt jede Szene, Rowan wird rot. Nie drängend, jedes Nein gibt eher Zuneigung; Sex nur als Abblende, beide erwachsen. Hedda und Trixie sind der komische Chor.

## Offene Fäden
- vars.freya_nights und `freya_open_secret` sollen die Romance-Stränge (Pippa, Fiona, Marit, Inya) lesen: Eifersucht, Gerede; Freya mag keine Eifersuchtsszenen. Ob Rowan es beendet hat, steht in `freya_ended`.
- Freyas "eine Regel" (Bibel) und Bezüge zu Dmitri/Josie/Tobias sind noch offen.
- Freya's First Friday (Tag 12, `ff_*`) liest `freya_kissed`/`freya_declined`/`freya_friends`.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (8, zusammen ~5995 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `freya_evening` — 41-freya-evenings.js:166 · ~93 Wörter
- `freya_visit1` — 41-freya-evenings.js:215 · ~1147 Wörter
- `freya_visit2` — 41-freya-evenings.js:347 · ~591 Wörter
- `freya_blink` — 41-freya-evenings.js:440 · ~436 Wörter
- `freya_visit3` — 41-freya-evenings.js:512 · ~828 Wörter
- `freya_again` — 41-freya-evenings.js:860 · ~1350 Wörter
- `freya_night_again` — 41-freya-evenings.js:1027 · ~535 Wörter
- `freya_end` — 41-freya-evenings.js:1198 · ~1015 Wörter

**Auslöser:**
- Platz `commons_beach` (freya) → `freya_evening`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_door_fail` ← `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `ff_mended` ← `ff_porch_cold` (Tag 13–105, „Kalte Veranda nach der Tür“) [wenn nicht !!ff_porch_apology › Option „"I'm sorry. No excuses. It wa…]; `ff_porch_cold` (Tag 13–105, „Kalte Veranda nach der Tür“) [wenn !!ff_porch_apology › Option „"I'm sorry. No excuses this time."“]
- `freya_invited` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [über bf_dance › Option „Find Freya.“ › wenn !(s.flags || {})[k] › wen…]
- `freya_said_wicked` ← `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [wenn nicht met_freya]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen]
- `freya_stepped_back` ← `freya_step_back` (Tag 4–26, „Freya tritt zurück“)
- `freya_v2` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [über bf_dance › Option „Find Freya.“ › wenn !(s.flags || {})[k] › wen…]
- `met_freya` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn $placement_r2 === id]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [wenn nicht met_freya]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen › wenn !b2_knew_freya && !supper_done]; +6
- $ff_cold_day ← (Motor/Hülle oder nie gesetzt)
- $freya_day ← (Motor/Hülle oder nie gesetzt)
- Szene `ferry_freya` gesehen ← (Motor/Hülle oder nie gesetzt)
- `tod_kissed_freya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20]
- `freya_slept` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „"Yes."“]
- `freya_declined` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [über bf_dance › Option „Find Freya.“ › wenn !(s.flags || {})[k] › wen…]
- `freya_not_yet` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „"…Actually — not tonight. Sorry."“]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [über bf_dance › Option „Find Freya.“ › wenn !(s.flags || {})[k] › wen…]
- $freya_cap ← (Motor/Hülle oder nie gesetzt)
- $freya_ended_day ← (Motor/Hülle oder nie gesetzt)
- $freya_ends ← (Motor/Hülle oder nie gesetzt)
- $freya_reask_last ← (Motor/Hülle oder nie gesetzt)
- $freya_visits ← (Motor/Hülle oder nie gesetzt)
- `freya_nathan_done` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done]
- `freya_nathan_secret` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done › Option „"That's the ri…]; `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done › Option „"You'll last u…]
- `freya_open_secret` ← `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
- $freya_night_day ← (Motor/Hülle oder nie gesetzt)
- hat gehört `hedda:rowan_x_slept_with_freya` ← (Motor/Hülle oder nie gesetzt)
- hat gehört `trixie:rowan_x_slept_with_freya` ← (Motor/Hülle oder nie gesetzt)
- weiß `freya_x_unread_ending` („She has never read the end of the book she keeps over her face, thoug…“) ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_x_slept_with_freya` („He sometimes spends the night with Freya in Bungalow 2; both say it i…“) ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `freya_visit1` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"I'm not going to go red."“
  - „"Forty moths? Turn it off. I can go red in the dark."“ → Affection hedda +1 (Sided with the moths); +freya_lamp_off
  - „"Do I get a vote, or am I the lamp in this argument?"“
- `freya_visit1` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „Take the glass.“ → Notiz freya: „Drinks something clear from home that smells of aniseed: "licorice and bad decisions", sh…“; Rowan erfährt freya_x_aniseed_spirit („She drinks a clear aniseed spirit from home that tastes, she says, of licorice and bad de…“)
  - „"Water for me, if there's any going."“ → Notiz freya: „Likes it when somebody knows his own glass and asks for water.“; Rowan erfährt freya_like_2 („People who can keep up, and people who say when they cannot“); +freya_water
- `freya_visit1` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"…Which one?"“ → Affection freya +1 (Played along)
  - „"Do you say that to everyone who sits on your step?"“ → Notiz freya: „Says she likes people out loud when it is true, because it saves everybody weeks.“
  - „"Honestly? I've no idea how to do this part."“ → Affection freya +2 (Said he didn't know how)
- `freya_visit1` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „Say goodnight and head home to bed.“
  - „Not ready for bed yet. Walk on a little.“
- `freya_visit2` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"…One round. Go easy."“
  - „"Let's just look at the sea."“ → Affection freya +1 (Said what he could bear); +freya_sea
- `freya_visit2` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"Deal."“
  - „"Being stared at is the one thing I'm bad at. You've seen my hands."“ → freya erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
  - „"What do I get if I win?"“ → Notiz freya: „Says she has never lost the staring game: she stared down her whole family, one dark wint…“
- `freya_visit2` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"Yes."“ → +freya_kissed
  - „"I'd like to. Can we go slower than that?"“ → Notiz freya: „Comes from a place where the sun takes three months to come up.“; Rowan erfährt freya_x_dark_winters („She comes from somewhere far north, where the winter dark lasts for months.“); Affection freya +1 (Asked for slower, plainly); +freya_slow
  - „"No. I don't think I want that."“ → Notiz freya: „Takes a no said out loud at once, and thinks better of you for it.“; Rowan erfährt freya_like_1 („Plain speaking about wanting“); Affection freya +2 (Said no straight out); +freya_no_kiss
- `freya_blink` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „Hold her gaze. Breathe the way you do before a ranked final.“ → Affection freya +1 (Out-stared her); +freya_blink_rowan
  - „Look away, at the sea.“ → Notiz freya: „Has a cousin who once lasted four seconds at the staring game while pretending to be a be…“; Rowan erfährt freya_x_bear_cousin („She has a cousin who lasted four seconds at the staring game while pretending to be a bea…“); +freya_blink_freya
  - „"Hedda's watching us from the window."“ → +freya_blink_rowan
- `freya_blink` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"Tell me one true thing nobody else here knows."“ → Notiz freya: „Has never read the end of the book she keeps on her face, although she knows who did it.“; Rowan erfährt freya_x_unread_ending („She has never read the end of the book she keeps over her face, though she knows who did …“)
  - „"Sing something. From home."“ → Notiz freya: „Sings loudly and without any shyness, including a very long song from home about a fisher…“; Rowan erfährt freya_x_sings_loud („She sings loudly and without shyness, including a very long song from home about a fisher…“)
- `freya_blink` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"You sit in a silence like it's a chair."“ → Notiz freya: „Was caught off guard, for once, when he said she sits in silence as if it were a chair.“; Affection freya +1 (Saw something true)
  - „"Your face. You started it."“ → Notiz freya: „Respects a shallow answer, because it is honest.“
- `freya_visit3` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"Yes. I'd like that."“
  - „"I want to. I'm also completely terrified."“ → Affection freya +1 (Told her he was scared)
  - „"Not tonight. But I'd like to keep sitting on this step."“ → Notiz freya: „Says her offer keeps: "It is not milk."“; Affection freya +1 (Said not tonight, kindly); +freya_not_yet; Notiz freya: „Skis, and does impressions of the worst ski instructor she ever had.“; Rowan erfährt freya_x_skis („She skis, and does impress…
  - „"I don't think I want that. But I like this. The step. The talking."“ → Notiz freya: „Takes a plain no as a compliment.“; Rowan erfährt freya_like_1 („Plain speaking about wanting“); Affection freya +2 (Gave her a real answer); +freya_declined; Notiz freya: „Skis, and does impressions of the worst ski instructor she ever had.“; R…
- `freya_visit3` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"Thank you. That actually helps."“
  - „"And if I changed my mind?"“ → Notiz freya: „If he ever changes his mind, he has to say so; she does not wait by doors.“; +freya_door_open
- `freya_again` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"Not any more. Yes."“ → +freya_reask_yes
  - „"Still no. But I like the way you ask."“ → Notiz freya: „Asks now and then whether his answer has changed, and drops it at once if it has not.“; $freya_reask_no += 1
- `freya_again` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „Sit, and stay a while.“
  - „"Is that standing offer still standing?"“ (nur wenn freya_slept && !FHOLD(s) && !FEND(s))
  - „"That offer of yours. Does it keep?"“ (nur wenn !FHOLD(s) && !FEND(s) && !freya_slept && !freya_reoffered && FRLAST(s) !== FVIS(s) && !!(freya_not_yet || freya_decline…) → +freya_reoffered; +freya_ask_now
  - „"I said I might change my mind. I have."“ (nur wenn !FHOLD(s) && !FEND(s) && !freya_slept && !freya_reoffered && freya_door_open && !freya_not_yet && !freya_declined) → +freya_reoffered; +freya_ask_now
  - „"Ease off a little tonight? You're winning by a mile."“ (nur wenn FTIER(s) >= 2) → Notiz freya: „Eases off at once if he asks, without sulking, and waits for him to say when.“; $freya_cap = 1; +freya_eased
  - „"You've been very well-behaved lately. You don't have to be."“ (nur wenn !FEND(s) && $freya_cap > 0) → $freya_cap = 0
  - „Tell her you want to end it.“ (nur wenn !FEND(s) && (FE_S(s) || FE_K(s) || FE_V(s)))
  - „"About ending it. I think I've changed my mind."“ (nur wenn FEND(s) && !FHOLD(s) && $freya_ends < 2 && $freya_ended_day < s.day) → Notiz freya: „When he took his ending back, she allowed it once, from the next evening on: "I do not do…“; −freya_ended
  - „"Just passing. Goodnight, Freya."“
- `freya_again` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"Tonight."“ → −freya_ask_now
  - „"Not tonight. I just wanted to know where we stood."“
- `freya_night_again` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"Yes."“ → +freya_tonight; $freya_nights += 1
  - „"Actually — just the step tonight."“
- `freya_end` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"I'm with somebody now. This has to stop."“ (nur wenn FBACK(s)) → Affection freya +1 (Shut one door first)
  - „"There's somebody I like. I want to be free for that."“ (nur wenn !FBACK(s)) → Affection freya +1 (Told me before, not after)
  - „"I'd like us to be friends. Just friends."“ → Affection freya +1 (Asked to stay friends)
  - „"No big reason. I just want to stop."“ → Rowan erfährt freya_like_1 („Plain speaking about wanting“); Affection freya +1 (Said it plainly)
  - „"…Never mind. It'll keep."“
- `freya_end` Auswahl [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $fr…]
  - „"Still friends, then?"“
  - „"Are you sure you're all right?"“ → Rowan erfährt freya_dislike_3 („Being handled as fragile“); Affection freya -1 (Handled me like glass)
  - „Say nothing. Sit with her a while.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt freya_x_book_on_face („She lies on the porch bench with a paperback over her face, sometimes even after dark, in…“) — wenn nicht !met_freya › wenn s.minutes < 1080 (`freya_evening`)
- Rowan erfährt freya_x_after_ten („After ten in the evening she turns openly, cheerfully flirtatious: 'wicked by ten'.“) — wenn nicht !met_freya › wenn s.minutes < 1080 › wenn freya_said_wicked (`freya_evening`)
- Rowan erfährt freya_x_dorm („She lives in Bungalow 2 in the Commons, with Hedda and Trixie.“), freya_x_after_ten („After ten in the evening she turns openly, cheerfully flirtatious: 'wicked by ten'.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Notiz hedda: „Has counted the moths the porch lamp of bungalow 2 kills: forty a night.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Rowan erfährt hedda_x_lamp_moths („She has counted the moths the Bungalow 2 porch lamp kills, forty a night, and wants it of…“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- hedda, trixie bezeugen freya_x_flirting_rowan („She flirts openly with Rowan on her step in the evenings, in front of…“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Rowan erfährt hedda_5 („She counts the birds on the island every morning and keeps the figures in a notebook.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Notiz hedda: „Tells Freya to drink a glass of water for every glass from the bottle.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Rowan erfährt hedda_x_minds_freya („She counts Freya's glasses and makes her drink a glass of water for each one.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Notiz hedda: „Counts the gulls every morning at half past five.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Rowan erfährt hedda_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Trixie.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Rowan erfährt freya_x_watched_path („She watched the path all evening waiting for Rowan, and claims she was watching the sea.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Notiz freya: „Trixie says she watched the path all evening for him; Freya says she was watching the sea.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Notiz trixie: „Has nailed up a bee hotel under the eaves of bungalow 2 and says goodnight to it.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Rowan erfährt trixie_2 („There is a bee hotel under the eaves of her bungalow, and she says good morning to it.“), trixie_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Hedda.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Notiz freya: „Keeps the splintery end of her step for people she dislikes.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Rowan erfährt freya_x_splinter_seat („She keeps the splintery end of her step for people she dislikes.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Notiz freya: „Proposes toasts to absurd things; one night, to Hedda's moths.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Rowan erfährt freya_habit („proposing a toast to something absurd“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Notiz freya: „After ten she tells you what she thinks of you, and then what she would like to do about …“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Rowan erfährt freya_4 („She says what she likes about a person to their face, and what she would like to do about…“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- freya erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Notiz freya: „Flirts because it is fun and means every word, but nothing she has not said.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Rowan erfährt freya_x_flirts_for_fun („She flirts because it is fun and means every word, but nothing she has not said.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- +freya_v1 — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- $freya_visits += 1 — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Notiz freya: „In the evenings she sits on the step of bungalow 2 with a bottle from home and flirts as …“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit1`)
- Rowan erfährt trixie_1 („She talks to insects, by name, and expects to be answered.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit2`)
- Notiz trixie: „Asks blunt, kind questions, like whether you are nervous or just walking.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit2`)
- Rowan erfährt trixie_8 („She asks blunt, kind questions about how people are feeling, and waits for the answer.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit2`)
- Notiz freya: „Makes bets with herself, and pays them off in drink.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit2`)
- Rowan erfährt freya_x_bets_herself („She makes bets with herself and pays them off in drink.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit2`)
- hedda erfährt von Rowan freya_x_flirting_rowan („She flirts openly with Rowan on her step in the evenings, in front of anyone.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit2`)
- Rowan erfährt freya_x_staring_game („She plays a staring game from the long winters at home: whoever looks away first pays a f…“), freya_x_dark_winters („She comes from somewhere far north, where the winter dark lasts for months.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit2`)
- Notiz freya: „Asks before she kisses anybody, and means it when she says no is fine.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit2`)
- Rowan erfährt freya_x_asks_first („She asks before she kisses anyone, wants a yes out loud at the door, and takes any no at …“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit2`)
- +freya_v2 — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit2`)
- $freya_visits += 1 — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit2`)
- Notiz freya: „Knows a staring game from the dark winters at home: whoever looks away first pays a forfe…“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit2`)
- +freya_invited — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- $freya_visits += 1 — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Notiz trixie: „Holds moth nights: a sheet, a lamp behind it, and a census of whatever comes.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Rowan erfährt trixie_x_moth_nights („She holds moth nights: a sheet, a lamp behind it, and a census of whatever comes.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Notiz hedda: „Goes along on Trixie's moth nights to make sure nobody treads on the moths.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Rowan erfährt hedda_x_moth_guard („She goes along on Trixie's moth nights to make sure nobody treads on the moths.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Notiz hedda: „Keeps count of how many glasses Freya has had.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Rowan erfährt hedda_x_minds_freya („She counts Freya's glasses and makes her drink a glass of water for each one.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Notiz trixie: „Leaves a glass of water by Freya's bunk.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Rowan erfährt trixie_x_minds_freya („She leaves a glass of water by Freya's bunk.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Notiz freya: „Asked him to stay after one glass, on purpose, so that it was her asking and not the bott…“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Notiz freya: „Says plainly she does not want a love story: a good night and coffee in the morning is th…“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Rowan erfährt freya_x_no_love_story („She says plainly she does not want a love story: a good night and coffee in the morning i…“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Rowan erfährt trixie_1 („She talks to insects, by name, and expects to be answered.“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Notiz freya: „Promised never to ask him for more than friendship again after he said no to a kiss.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Notiz freya: „Her deck, as far as he can follow, is a snowball fight with excellent paperwork, and she …“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Rowan erfährt freya_deck („Plays Glacier (Mischief Militia: freeze).“) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- Affection freya +1 (Kept coming anyway) — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- +freya_friends — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_visit3`)
- $freya_visits += 1 — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_again`)
- Notiz hedda: „Paints protest banners and dries them on the porch rail of bungalow 2.“ — über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn nicht $freya_day === s.day › … (`freya_again`)
- … und 21 weitere

**Figuren (Anzahl Redezeilen):** freya (159), hedda (14), trixie (11), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `hedda_5` („She counts the birds on the island every morning and keeps the figure…“) → Freetime hedda
- `freya_water` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `bedtime` (täglich, „Schlafenszeit“)
- `freya_v1` → `bf_freya_door` (Tag 5, „Mit Freya die Reihe hinauf“)
- $freya_visits → `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- weiß `freya_x_asks_first` („She asks before she kisses anyone, wants a yes out loud at the door, …“) → `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `freya_kissed` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“), `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“), `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“), Logik in 41-freya-evenings.js, Logik in 42-truth-or-dare.js, +1
- `freya_no_kiss` → `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `freya_v2` → `bf_freya_door` (Tag 5, „Mit Freya die Reihe hinauf“)
- `freya_invited` → `bf_freya_door` (Tag 5, „Mit Freya die Reihe hinauf“)
- weiß `freya_x_no_love_story` („She says plainly she does not want a love story: a good night and cof…“) → `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `freya_not_yet` → Logik in 41-freya-evenings.js
- `freya_declined` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“), `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“), `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“), Logik in 41-freya-evenings.js, Logik in 42-truth-or-dare.js, +1
- `freya_friends` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“), `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“), `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“), Logik in 41-freya-evenings.js, Logik in 42-truth-or-dare.js, +1
- weiß `hedda_4` („She starts a new petition roughly every week and actually collects th…“) → Freetime teobalt
- `freya_reask_final` → Logik in 41-freya-evenings.js
- $freya_nights → Freetime freya
- `freya_ended` → `sunny_stand` (Tag 20, „Where do I stand“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“), `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“), `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“), `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“), Logik in 41-freya-evenings.js, +4
<!-- GEN:END -->
