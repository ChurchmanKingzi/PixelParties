---
id: meet_dmitri
title: Dmitri unter der gestreiften Decke
day: 1
time: "08:00"
block: Fähre (Deck)
strand: character
duty: optional
covers: [ferry_dmitri, chat_dmitri_ferry, chal_dmitri]
status: ok
---

# Dmitri unter der gestreiften Decke

## Kurzfassung
Auf der vordersten Bank liegt ein langer Junge unter einer gestreiften Decke, die Augen offen, und rührt sich nicht. Rowan grüßt, fragt, ob alles in Ordnung ist, oder geht leise um die Thermoskanne herum; Dmitri Volkov hat ihn am Vorabend um 21:19 Uhr auf dem Kai zögern sehen und weiß es noch. Im Gespräch geht es um uralten Tee, seine schlaflosen Nächte im hohen Norden und das, was er beim Einsteigen beobachtet hat; eine Partie lehnt er tagsüber ab.

## Festgelegt
- Dmitri Volkov (`met_dmitri`, `dmitri_ferry_met`): lang, schlaksig, Mütze bis zu den Brauen, Bartschatten, cremefarbene Decke mit lila Streifen, verbeulte Stahl-Thermoskanne; spricht langsam und trocken, „each word paid for separately“. Er schläft „in small coins“ (`dmitri_8`), die Augen schlafen offen (`dmitri_2`).
- Er sah Rowan am Vorabend um 21:19 Uhr („nineteen minutes past nine“) am Fuß der Gangway zögern (`rowan_x_paused_gangway`, `dmitri_habit`) und weiß, dass Rowan keinen Blazer hat; um vier Uhr in der Nacht davor sah er einen Fuchs (`dmitri_x_quay_all_night`).
- Gespräch (`chat_dmitri_ferry`): Der Tee ist von gestern Nacht, „a geological layer“ (`dmitri_5`); trinkt Rowan ihn (`dmitri_ferry_tea`), schuldet Dmitri ihm einen frischen. Er lädt Rowan nachts auf der Insel ein (`dmitri_like_1`). Er saß seit dem Nachtzug der Nacht davor auf einem Poller (`dmitri_1`), kommt aus einem Hafen „at the top of the map“ mit Mitternachtssonne und Polarnacht (`dmitri_7`). „Go to bed earlier“ kränkt ihn (`dmitri_dislike_6`).
- Er hat beobachtet (`dmitri_ferry_saw`, `dmitri_3`): Sammy übte seinen Gang dreimal auf dem Kai (`sammy_x_practiced_walk`); Tobias trug einer alten Frau die Tasche und nahm keine Münze (`tobias_2`); ein Mädchen zählte die Rettungsboote (Leona, `leona_like_4`). „I see; I do not sell.“
- Er hat Sammys Atemkontrollen gehört (aus `meet_sammy`). Nathan brüllt ihn an (Dmitri mag Nathan weniger), Baylee mahnt zur Ruhe.
- Herausforderung (`chal_dmitri`): Er lehnt tagsüber immer ab – erst nach Mitternacht sei er es wert, besiegt zu werden (`dmitri_x_plays_after_midnight`, `chal_dmitri_no`).

## Ton
Langsam, trocken, nachtmüde; Dmitri trägt die Szene mit minimaler Bewegung und maximaler Beobachtung. Unter dem Phlegma: Einsamkeit und eine verdeckte Freundlichkeit für Menschen, die er „vom Poller aus“ mag.

## Offene Fäden
- Frischer Tee um Mitternacht auf der Insel; eine Partie erst nach Mitternacht.
- „If you come home late one night“ – Dmitri sieht, wer wann heimkommt, und schweigt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1230 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_dmitri` — 38-rows.js:1347 · ~584 Wörter
- `chat_dmitri_ferry` — 38-rows.js:1453 · ~567 Wörter
- `chal_dmitri` — 46-isle-challenge.js:217 · ~79 Wörter

**Auslöser:**
- Platz `ferry_deck` (dmitri) → `ferry_dmitri`
- aufgerufen von `chat_row_b6` in `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_dmitri` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_dmitri]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; +3

**Entscheidungen des Spielers:**
- `ferry_dmitri` Auswahl [wenn nicht met_dmitri]
  - „"Morning."“
  - „"Are you all right?"“ → Rowan erfährt dmitri_2 („He sleeps through most morning lectures with his eyes open.“); Affection dmitri +1 (Checked on him)
  - „Step round him quietly.“ → Affection dmitri +2 (Walked softly)
- `ferry_dmitri` Auswahl [wenn nicht met_dmitri]
  - „"You were watching the quay that closely?"“ → Rowan erfährt dmitri_x_quay_all_night („He came on the night train a night too early and sat on a bollard on the quay, watching, …“), dmitri_like_5 („Being asked what he saw“); Affection dmitri +1 (Asked what he saw)
  - „"I thought it might. Say no."“ → Affection dmitri +2 (Answered honestly)
  - „"You were awake on the quay, and you're awake now. Don't you sleep?"“ → Rowan erfährt dmitri_8 („He has not slept more than three hours together since he was sixteen.“); Affection dmitri +1 (Didn't call him lazy)
- `ferry_dmitri` Auswahl [wenn nicht met_dmitri]
  - „"Large enough. There's a volcano on it."“ → Rowan erfährt dmitri_dislike_2 („Being called lazy“); Affection dmitri +2 (Looked for him)
  - „"Sit up and look for yourself."“ → Rowan erfährt dmitri_like_3 („People who do not ask him to be lively before noon“); Affection dmitri +1 (Described it anyway)
- `ferry_dmitri` Auswahl [wenn met_dmitri]
  - „Sit down on the deck by the thermos.“ (nur wenn !chat_dmitri_ferry_done)
  - „"Still keeping an eye on things?"“ (nur wenn chat_dmitri_ferry_done)
  - „Let him rest.“
- `chat_dmitri_ferry` Auswahl [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_dmitri_fer…]
  - „"Go on, then."“ → Rowan erfährt dmitri_like_1 („Company after midnight“); +dmitri_ferry_tea; Affection dmitri +2 (Drank the tea)
  - „"I'll wait for a fresh one."“ → Rowan erfährt dmitri_like_1 („Company after midnight“); Affection dmitri +1 (Asked about the tea)
- `chat_dmitri_ferry` Auswahl [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_dmitri_fer…]
  - „"That sounds lonely."“ → Rowan erfährt dmitri_like_7 („Someone sitting up with HIM for once“); Affection dmitri +2 (Saw the lonely part)
  - „"Could you try going to bed a bit earlier? Maybe that would help."“ → Rowan erfährt dmitri_dislike_6 („Being told to 'just try going to bed earlier'“); Affection dmitri -1 (Told me to go to bed earlier)
  - „"So the night is your daytime."“ → Rowan erfährt dmitri_dislike_6 („Being told to 'just try going to bed earlier'“); Affection dmitri +2 (Understood at once)
- `chat_dmitri_ferry` Auswahl [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_dmitri_fer…]
  - „"And the other nine tenths?"“
  - „"You like them. You picked three kind things."“ → Affection dmitri +2 (Caught him being kind)
- `chat_dmitri_ferry` Auswahl [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_dmitri_fer…]
  - „"What's in the thermos?"“ (nur wenn !chat_dmitri_ferry_1) → Rowan erfährt dmitri_5 („He makes tea in a steel thermos strong enough to stand a spoon in, and shares it with any…“); Notiz dmitri: „Carries a dented thermos of ferociously strong tea, and shares it.“; +chat_dmitri_ferry_1
  - „"You clocked me at nine nineteen. How long had you been on that quay?"“ (nur wenn !chat_dmitri_ferry_2) → Rowan erfährt dmitri_x_quay_all_night („He came on the night train a night too early and sat on a bollard on the quay, watching, …“), dmitri_1 („He sits on his bungalow porch every night with a blanket and a thermos, and seems never t…“); Rowan erfährt dmitri…
  - „"You saw everybody come aboard. What did you see?"“ (nur wenn !chat_dmitri_ferry_3) → Rowan erfährt dmitri_3 („He knows who came home when, with whom, and in what state, and repeats almost none of it.“); Rowan erfährt sammy_x_practiced_walk („He practiced his walk on the quay three times before he let anybody see it.“); dmitri erfährt von Rowa…
  - „"I'll let you get back to it."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt dmitri kennen (Dmitri Volkov) — wenn nicht met_dmitri (`ferry_dmitri`)
- +dmitri_ferry_met — wenn nicht met_dmitri (`ferry_dmitri`)
- Rowan erfährt dmitri_habit („giving the time of night at which something happened, to the minute“) — wenn nicht met_dmitri (`ferry_dmitri`)
- dmitri erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“), rowan_x_paused_gangway („On the evening the ferry left he stopped at the foot of the gangway, as if the boat might…“) — wenn nicht met_dmitri (`ferry_dmitri`)
- Haltung dmitri→nathan -1 (Shouted at him while he lay resting) — wenn nicht met_dmitri › wenn follow_nathan (`ferry_dmitri`)
- Haltung dmitri→baylee +1 (Hushed the noise for him) — wenn nicht met_dmitri › wenn follow_baylee (`ferry_dmitri`)
- $ferry_talked += 1 — wenn nicht met_dmitri (`ferry_dmitri`)
- +chat_dmitri_ferry_done — über ferry_dmitri › wenn nicht met_dmitri › wenn nicht !(chat_dmitri_ferry_1 && chat_dmitri_ferry_2 && chat_d… (`chat_dmitri_ferry`)
- Rowan erfährt dmitri_x_plays_after_midnight („He will not play cards by day; he says he is only worth beating after midnight.“) — wenn nicht !!s.flags[P + "_done"] (`chal_dmitri`)
- Notiz dmitri: „Will not play cards by day; says he is only worth beating after midnight.“ — wenn nicht !!s.flags[P + "_done"] (`chal_dmitri`)
- +chal_dmitri_no — wenn nicht !!s.flags[P + "_done"] (`chal_dmitri`)
- +chal_dmitri_no — wenn !!s.flags[P + "_done"] (`chal_dmitri`)

**Figuren (Anzahl Redezeilen):** dmitri (50), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `dmitri_ferry_met` → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `dmitri_ferry_tea` → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), Freetime dmitri
- `chat_dmitri_ferry_1` → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)
- weiß `dmitri_7` („He is from a port city far in the north, where in summer the sun does…“) → Freetime dmitri
- weiß `dmitri_3` („He knows who came home when, with whom, and in what state, and repeat…“) → Freetime dmitri
<!-- GEN:END -->
