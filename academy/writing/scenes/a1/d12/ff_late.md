---
id: ff_late
title: Die späte Nacht und der Heimweg mit Freya
day: 12
time: "22:50"
block: First Friday
strand: side
duty: skippable
thread: first-friday
covers: [ff_late, ff_walk, ff_door_fail]
status: ok
---

# Die späte Nacht und der Heimweg mit Freya

## Kurzfassung
Die Party dünnt aus: Cas (und ggf. Sammy) gehen, Freya tanzt barfuß am Feuer, Rowan sitzt mit Saoirse, Trixie oder Sunny, bis gegen eins Freyas Glanz plötzlich erlischt. Rowan bringt sie selbst heim, überlässt es Sunny oder wird, wenn zu betrunken, selbst von Sunny heimgebracht. Auf dem Heimweg spricht Freya nüchtern-leise über ihren Vater im Stuhl; an ihrer Tür hält Rowan ihre Regel, bringt sie zu Wasser und Bett – oder lässt sich hineinziehen, und Hedda steht mit der Taschenlampe in der Tür, während Trixie es laut genug kommentiert, dass die Reihe es weiß. Hat er schon mit Freya geschlafen, wird daraus eine komische Szene: Freya schläft mitten im Satz auf der Schwelle ein, Hedda erklärt den Abend nach Dienstplan für beendet, und Rowan hilft mit den Stiefeln, verabschiedet sich mit einem Flirtsatz oder versucht, Hedda zu bezirzen. Mit Romance-Route bittet Freya ihn gar nicht erst herein.

## Festgelegt
- Setzt `ff_late_done`. Cas ist zurück nach Rare Hall gegangen; bei sf_stage ≥ 3 ging Sammy mit ihm, mit Trixies Laterne, „unmistakably, glad“. Übrig: Freya, Trixie, Sunny, Saoirse, ein paar Schläfer.
- Früh gehen (`ff_left_early`): Trixie gibt Rowan eine Laterne mit; er schläft in Bungalow 7; Sunny bringt Freya heim (`ff_sunny_walked`).
- Gegen Mitternacht tanzt Freya ohne Musik (Saoirse summt, Trixie klatscht): mittanzen → „You CAN'T dance! … Neither can I! Again!“ +1, `freya_like_8`, `ff_danced`; oder mit Trixie klatschen (+1 Trixie) oder zusehen.
- Beim Ausbrennen sitzen: Saoirse (kalter süßer Tee im Flachmann, „Nothing good ever happened at noon“, +1, `saoirse_like_8`), Trixie (eine Motte im Glas; „There's only one moth in the whole game … A squire“; sie will ihm einen Hofstaat geben; +1, `trixie_11`), oder Sunny („I'll stop when the last one's home“, +1, `sunny_x_never_leaves_post`).
- Gegen 01:00: „The headland has become steeper. While I wasn't looking. I'd like that noted.“ (`freya_3`, `freya_x_steep_headland`).
- Zu betrunken (`ff_drinks` ≥ 3): Sunny bringt beide heim, setzt Rowan auf die Stufe von Bungalow 7 mit einem Glas Wasser → `ff_rowan_drunk`, `ff_sunny_walked`, Sunny +1, Sunny weiß `rowan_x_ff_drunk`.
- „Sunny, can you?“: Sunny trägt Freya „the way you'd bring a swimmer out of the surf“, Rowan und Trixie tragen neunzehn Becher und das Ziegenglas → Sunny +1, `ff_sunny_walked`.
- „I'll take her.“ → Heimweg (`ff_walk`, setzt `ff_walked`): Trixie leuchtet bis zur Kuppe, dann geht sie zurück für die Becher. Freyas Flirtzeile je nach Stand („very good shoulders … Remind me to tell you sober“ / „My porch boy“ / „You kissed me once on my step“ / „You know the way to my door very well“ / „My friend who says no“, mit `freya_ended` „We're finished, you and I, and here you are, carrying me.“), mit `bf_walked_freya` zusätzlich „Hedda says you're the one who didn't try anything after the bonfire.“ (`freya_x_flirts_for_fun`).
- Auf der Reihe, ohne Publikum: „Don't let me sit down. If I sit down it gets quiet. … My father sits in a chair all winter. Four months. With a bottle and the radio off. … I'm not going to sit in the chair, Vance. That's why there's a party. Every Friday.“ → Rowan weiß `freya_fear` (Notiz). Gilt auf dem gesamten Heimweg-Pfad.
- Bungalow 2: Verandalampe aus (Hedda), Flaschenreihe auf der Stufe (`freya_2`). Freunde-Stand (`freya_declined`/`freya_friends`): „Good night, friend“ +2. Sonst „Come in. I'll be magnificent.“:
  - „Not tonight. You've got a rule.“ (nur mit `freya_x_the_rule`) → +3, `ff_kept_rule`, `freya_like_4`, Freya weiß `rowan_x_ff_walked_freya`, `rowan_x_kept_the_rule` („Sober me is going to be unbearable about this.“).
  - „Water first. Then bed. Yours, on your own.“ → +2, `freya_like_4`, „You're the kind that walks you home and doesn't paw.“
  - Danach drinnen: Hedda schläft unter dem Kissen, Trixies Wasserglas mit Bienenzettel steht schon da (`trixie_x_water_for_freya`); Stiefel aus, zweites Glas auf die Stufe; `ff_freya_home`. Auf der Stufe bleiben, bis sie schläft → +1, `freya_9`, `ff_sat_step`.
  - Hineinziehen lassen (`ff_door_fail`; peinlicher Fehltritt, kein Tribunal): Hedda im Nachthemd mit Taschenlampe: „No.“ Sie bringt Freya ins Bett: „She has ONE rule, and tonight she's in no state to keep it. So I'm keeping it for her. … That's what roommates are for.“ Trixie steht mit den Bechern auf dem Steg und ruft laut: „She's ever so drunk! She couldn't get up the HEADLAND!“; Verandalampen gehen an, in Bungalow 4 öffnet sich ein Fensterladen. Hedda: „Go home, Rowan. Drink a glass of water. … We'll discuss it at breakfast. Everybody will.“ Freya −3, Hedda −3, Trixie −2 (dazu Haltungen Hedda/Trixie → Rowan −3/−2); die halbe Reihe und mehr erfährt `rowan_x_ff_door` (Nathan, Baylee, Inya, Livvie, Rana, Maisie, Fiona, Leona, Tomi, Ed, Viktor, Sammy, Tobias, Dmitri, Odalys). Rowan denkt: „By breakfast the whole row will know. By lunch Nathan will have drawn a diagram.“
  - Hineinziehen lassen mit `freya_slept` (Label „lover“; Spielgestalter 9.12.2026: leichtfüßig und flirty, kein Konsensdrama, keine Strafen): Hedda mit der Taschenlampe, trocken: „Oh. It's you. … I've had you down with the gulls for a while now, so this isn't news. It's just late.“ Freya: „Hedda. Darling. Rowan and I are going to be extremely —“ und schläft im Stehen auf der Schwelle ein, Stirn am Türrahmen, Rowans Krawatte in der Faust. Hedda erklärt den Abend nach Dienstplan für beendet: „After one o'clock this bunk is for sleeping in. It's on the rota by the kettle. Freya signed it. She signs everything.“ Setzt `ff_door_hedda`, `ff_freya_home`. Rowan (Variable `ff_door_how`):
    - „Then let's get her boots off.“ (`boots`) → zusammen ins Bett, Rowan nimmt die Stiefel, Hedda die Flasche aus der Jackentasche, Freya nennt beide „her favorite staff“, Trixies Wasserglas mit Bienenzettel (`trixie_x_water_for_freya`); Hedda leise: „Boots: you. Water: Trixie. Torch: me. … That's a good rota. I'm keeping it.“ Hedda +1.
    - „Good night, Freya. You were magnificent.“ (`line`) → Freya, schlafend, zum Türrahmen: „I KNOW.“ Hedda: „I'll tell her you said that. Word for word. … I'm not paraphrasing 'magnificent'.“
    - „That torch really suits you, Hedda.“ (`charm`) → Hedda schreibt es auf: „Attempted charm. Six minutes past one. Doorway. … Four out of ten. The torch was a good choice. The delivery was tired.“
    - Danach kommt Trixie mit neunzehn Bechern und dem Ziegenglas und sieht alles („Did she fall asleep in the middle of a sentence? She does that. … Which sentence was it?“ – Hedda: „A long one.“). Hedda und Trixie sehen, Freya erfährt (Hedda liest ihr am Morgen das Protokoll vor) `rowan_x_ff_door_hedda`; **kein** `ff_door_fail`, kein TELL an die Reihe, keine kalte Veranda. Rowans Gedanke: „Not the ending she had planned. Hedda's was better organized.“
- Mit Romance-Route oder offener Kandidatin (`FF_HOLD`, wie FHOLD in `41-freya-evenings.js`) greift Freya an der Tür nicht nach der Krawatte und bittet nicht herein: „I'd ask you in. I'm not going to. You've got <Partnerin>, and I've got manners. Drunk manners. They're the loudest kind.“ → „Good manners. Water, then bed.“ (+2) oder schweigend die Tür aufhalten (+1); beide `freya_like_4`, `rowan_x_ff_walked_freya`, dann drinnen wie oben.
- Endet in jeder Fassung mit Schlaf in Bungalow 7 (nach Mitternacht ohne Tagesverlust).

## Ton
Langsam ausklingend, zärtlich und melancholisch; Freya trägt die Nacht vom Überschwang zur einen leisen Wahrheit; der Fehlschlag an der Tür ist ein peinlicher Fehltritt vor der ganzen Reihe, knapp und ohne Häme, kein Tribunal; die lover-Fassung ist Komödie mit Taschenlampe.

## Offene Fäden
- `freya_fear` (der Vater im Stuhl) ist Kern des Strangs q_freya_northern_lights; `ff_dawn` fragt, was sie gesagt hat.
- Nach `ff_door_fail`: kalte Veranda (`ff_porch_cold`) bis `ff_mended`; die Reihe weiß Bescheid und muss in späteren Szenen reagieren.
- Nach `ff_door_hedda`: Hedda, Trixie und (über Hedda) Freya wissen es, die Reihe nicht; `ff_dawn` neckt („lost to a torch“).
- Folgezeilen (93-talk-g1.js, Tag 13–16, einmal, `ff_react_<id>`): Freya, Hedda und Trixie reagieren in ihrer Freetime auf `ff_door_hedda` (je nach `ff_door_how`), `ff_door_fail` und `ff_kept_rule`.
- `ff_kept_rule`: Freya will sich nüchtern bedanken.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~2207 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_late` — 55-first-friday.js:733 · ~655 Wörter
- `ff_walk` — 55-first-friday.js:837 · ~905 Wörter
- `ff_door_fail` — 55-first-friday.js:952 · ~647 Wörter

**Auslöser:**
- Ereignis `ff_late` → `ff_late`, Tag 12 22:50–23:29

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_rowan_drunk` ← (Motor/Hülle oder nie gesetzt)
- `bf_walked_freya` ← `bf_embers` (Tag 5, „Glut“) [Option „Help Hedda and Trixie get Freya home.“ › wenn f.every(g => g(…]
- `freya_declined` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [über bf_dance › Option „Find Freya.“ › wenn !(s.flags || {})[k] › wen…]
- `freya_ended` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `freya_friends` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `freya_kissed` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `freya_slept` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „"Yes."“]
- weiß `freya_x_the_rule` („Her one rule, never broken: never the first time when she is drunk, a…“) ← `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) [Option „"You said to ask about your rule. Before a party."“ › wenn KN…]; `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“) [wenn nicht s.minutes >= 1335 › wenn nicht s.minutes >= 1275 && s.minu…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht s.minutes >= 1320 › Option „"You said to ask about your ru…]; `ff_dawn` (Tag 13, „Freya im Morgenwasser“) [wenn !!ff_door_fail]; +2
- `ff_cup` ← `ff_cup` (Tag 12, „Der Blechbecher“)

**Entscheidungen des Spielers:**
- `ff_late` Auswahl
  - „Stay.“
  - „Head home now.“ → +ff_left_early
- `ff_late` Auswahl
  - „Dance with her.“ → Affection freya +1 (Danced with her by the fire); Rowan erfährt freya_like_8 („Dancing“); +ff_danced
  - „Clap along with Trixie.“ → Affection trixie +1 (Clapped along)
  - „Sit back and watch.“
- `ff_late` „Who do you sit with, while the fire burns down?“
  - „[[saoirse|The girl with the flask]], at the water's edge.“ → Rowan erfährt saoirse_like_8 („Early mornings and late fires“); Affection saoirse +1 (Sat with her and didn't fill it)
  - „Trixie, with her jar.“ → Rowan erfährt trixie_11 („She knows every insect family already in the game — Bomblebees, Sparkfly, Cybug, the Spid…“), trixie_x_moth_court („She is designing a whole court of moths for the game's one lonely Motharch Squire: a quee…“); Affection trixie +1 (Li…
  - „[[sunny|The lifeguard]], who is still watching the water.“ → Rowan erfährt sunny_x_never_leaves_post („On shift she will not leave the lifeguard's chair, not even for five minutes: 'Nobody wat…“); Affection sunny +1 (Kept her company on watch)
- `ff_late` „Somebody has to walk her home.“ [wenn nicht DR(s) >= 3]
  - „"I'll take her."“
  - „"Sunny, can you? I'll carry the cups."“ → Affection sunny +1 (Trusted her with it); +ff_sunny_walked
- `ff_walk` Auswahl [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“]
  - „"You won't. Keep walking."“
  - „Say nothing. Keep her walking.“
- `ff_walk` Auswahl [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › wenn nicht !FF_FS(s) &…]
  - „"Not tonight. You've got a rule."“ (nur wenn KNOWS(s, "freya_x_the_rule")) → Affection freya +3 (Kept her rule for her); Rowan erfährt freya_like_4 („Being walked home and not pawed“); freya erfährt von Rowan rowan_x_ff_walked_freya („He walked Freya home over the headland after her First Friday and did not take advantage.“), rowan_x_…
  - „"Water first. Then bed. Yours, on your own."“ → Affection freya +2 (Walked her home and didn't take advantage); Rowan erfährt freya_like_4 („Being walked home and not pawed“); freya erfährt von Rowan rowan_x_ff_walked_freya („He walked Freya home over the headland after her First Friday and did not take ad…
  - „Let her pull you in by the tie.“
- `ff_walk` Auswahl [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › wenn nicht !FF_FS(s) &…]
  - „"Good manners. Water, then bed."“ → Affection freya +2 (Walked her home); Rowan erfährt freya_like_4 („Being walked home and not pawed“); freya erfährt von Rowan rowan_x_ff_walked_freya („He walked Freya home over the headland after her First Friday and did not take advantage.“)
  - „Say nothing. Get the door for her.“ → Affection freya +1 (Walked her home); Rowan erfährt freya_like_4 („Being walked home and not pawed“); freya erfährt von Rowan rowan_x_ff_walked_freya („He walked Freya home over the headland after her First Friday and did not take advantage.“)
- `ff_walk` Auswahl [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“]
  - „Sit on the step a while, till she's breathing slow.“ → Rowan erfährt freya_9 („She does not like to be alone in a quiet room, and has arranged her life so that she neve…“); Affection freya +1 (Stayed on the step till she slept); +ff_sat_step
  - „Go home.“
- `ff_door_fail` Auswahl [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › über ff_walk › wenn ni…]
  - „"Then let's get her boots off."“ → $ff_door_how = "boots"; Rowan erfährt trixie_x_water_for_freya („After the Bonfire Mixer she left Freya a glass of water and a note with a bee drawn on it.“); Affection hedda +1 (Took the boots, as per the rota)
  - „"Good night, Freya. You were magnificent."“ → $ff_door_how = "line"
  - „"That flashlight really suits you, Hedda."“ → $ff_door_how = "charm"

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_late_done (`ff_late`)
- Rowan erfährt freya_3 („She can out-drink anyone on the island and still frequently ends the night unable to find…“), freya_x_steep_headland („About one in the morning at her own party she sat down in the sand and announced that the…“) (`ff_late`)
- Affection sunny +1 (Got walked home) — wenn DR(s) >= 3 (`ff_late`)
- +ff_sunny_walked — wenn DR(s) >= 3 (`ff_late`)
- sunny erfährt von Rowan rowan_x_ff_drunk („He drank too much at Freya's First Friday, and Sunny walked him home.“) — wenn DR(s) >= 3 (`ff_late`)

**Figuren (Anzahl Redezeilen):** freya (22), hedda (10), sunny (4), trixie (3), saoirse (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ff_walked` → `ff_dawn` (Tag 13, „Freya im Morgenwasser“), Logik in 55-first-friday.js, Logik in 71-q-sunny.js
- `ff_kept_rule` → `ff_dawn` (Tag 13, „Freya im Morgenwasser“), Freetime freya, Freetime hedda, Freetime trixie, Logik in 93-talk-g1.js
- `ff_freya_home` → Logik in 55-first-friday.js
- `ff_door_fail` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `ff_wake` (Tag 13, „Morgen danach in Bungalow 7“), `ff_dawn` (Tag 13, „Freya im Morgenwasser“), Freetime freya, Freetime hedda, Freetime trixie, +1
- `ff_door_hedda` → `ff_wake` (Tag 13, „Morgen danach in Bungalow 7“), `ff_dawn` (Tag 13, „Freya im Morgenwasser“), Freetime freya, Freetime hedda, Freetime trixie, Logik in 93-talk-g1.js
<!-- GEN:END -->
