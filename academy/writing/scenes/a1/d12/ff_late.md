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
Die Party dünnt aus: Cas (und ggf. Sammy) gehen, Freya tanzt barfuß am Feuer, Rowan sitzt mit Saoirse, Trixie oder Sunny, bis gegen eins Freyas Glanz plötzlich erlischt. Rowan bringt sie selbst heim, überlässt es Sunny oder wird, wenn zu betrunken, selbst von Sunny heimgebracht. Auf dem Heimweg spricht Freya nüchtern-leise über ihren Vater im Stuhl; an ihrer Tür hält Rowan ihre Regel, bringt sie zu Wasser und Bett – oder lässt sich hineinziehen, und Hedda steht mit der Taschenlampe in der Tür.

## Festgelegt
- Setzt `ff_late_done`. Cas ist zurück nach Rare Hall gegangen; bei sf_stage ≥ 3 ging Sammy mit ihm, mit Trixies Laterne, „unmistakably, glad“. Übrig: Freya, Trixie, Sunny, Saoirse, ein paar Schläfer.
- Früh gehen (`ff_left_early`): Trixie gibt Rowan eine Laterne mit; er schläft in Bungalow 7; Sunny bringt Freya heim (`ff_sunny_walked`).
- Gegen Mitternacht tanzt Freya ohne Musik (Saoirse summt, Trixie klatscht): mittanzen → „You CAN'T dance! … Neither can I! Again!“ +1, `freya_like_8`, `ff_danced`; oder mit Trixie klatschen (+1 Trixie) oder zusehen.
- Beim Ausbrennen sitzen: Saoirse (kalter süßer Tee im Flachmann, „Nothing good ever happened at noon“, +1, `saoirse_like_8`), Trixie (eine Motte im Glas; „There's only one moth in the whole game … A squire“; sie will ihm einen Hofstaat geben; +1, `trixie_11`), oder Sunny („I'll stop when the last one's home“, +1, `sunny_x_never_leaves_post`).
- Gegen 01:00: „The headland has become steeper. While I wasn't looking. I'd like that noted.“ (`freya_3`, `freya_x_steep_headland`).
- Zu betrunken (`ff_drinks` ≥ 3): Sunny bringt beide heim, setzt Rowan auf die Stufe von Bungalow 7 mit einem Glas Wasser → `ff_rowan_drunk`, `ff_sunny_walked`, Sunny +1, Sunny weiß `rowan_x_ff_drunk`.
- „Sunny, can you?“: Sunny trägt Freya „the way you'd bring a swimmer out of the surf“, Rowan und Trixie tragen neunzehn Becher und das Ziegenglas → Sunny +1, `ff_sunny_walked`.
- „I'll take her.“ → Heimweg (`ff_walk`, setzt `ff_walked`): Trixie leuchtet bis zur Kuppe, dann geht sie zurück für die Becher. Freyas Flirtzeile je nach Stand („very good shoulders … Remind me to tell you sober“ / „My porch boy“ / „You kissed me once on my step“ / „You know the way to my door very well“ / „My friend who says no“), mit `bf_walked_freya` zusätzlich „Hedda says you're the one who didn't try anything after the bonfire.“ (`freya_x_flirts_for_fun`).
- Auf der Reihe, ohne Publikum: „Don't let me sit down. If I sit down it gets quiet. … My father sits in a chair all winter. Four months. With a bottle and the radio off. … I'm not going to sit in the chair, Vance. That's why there's a party. Every Friday.“ → Rowan weiß `freya_fear` (Notiz). Gilt auf dem gesamten Heimweg-Pfad.
- Bungalow 2: Verandalampe aus (Hedda), Flaschenreihe auf der Stufe (`freya_2`). Freunde-Stand (`freya_declined`/`freya_friends`): „Good night, friend“ +2. Sonst „Come in. I'll be magnificent.“:
  - „Not tonight. You've got a rule.“ (nur mit `freya_x_the_rule`) → +3, `ff_kept_rule`, `freya_like_4`, Freya weiß `rowan_x_ff_walked_freya`, `rowan_x_kept_the_rule` („Sober me is going to be unbearable about this.“).
  - „Water first. Then bed. Yours, on your own.“ → +2, `freya_like_4`, „You're the kind that walks you home and doesn't paw.“
  - Danach drinnen: Hedda schläft unter dem Kissen, Trixies Wasserglas mit Bienenzettel steht schon da (`trixie_x_water_for_freya`); Stiefel aus, zweites Glas auf die Stufe; `ff_freya_home`. Auf der Stufe bleiben, bis sie schläft → +1, `freya_9`, `ff_sat_step`.
  - Hineinziehen lassen (`ff_door_fail`): Hedda im Nachthemd mit Taschenlampe: „No. … She's blind drunk. You know she is. You carried her. Go home, Rowan.“ Trixie steht mit den Bechern auf dem Steg. Freya −3, Hedda −3, Trixie −2 (dazu Haltungen Hedda/Trixie → Rowan −3/−2); die halbe Reihe und mehr erfährt `rowan_x_ff_door` (Nathan, Baylee, Inya, Livvie, Rana, Maisie, Fiona, Leona, Tomi, Ed, Viktor, Sammy, Tobias, Dmitri, Odalys). Rowan: „That's on me. All of it.“
- Endet in jeder Fassung mit Schlaf in Bungalow 7 (nach Mitternacht ohne Tagesverlust).

## Ton
Langsam ausklingend, zärtlich und melancholisch; Freya trägt die Nacht vom Überschwang zur einen leisen Wahrheit; der Fehlschlag an der Tür ist knapp, kalt und ohne Häme.

## Offene Fäden
- `freya_fear` (der Vater im Stuhl) ist Kern des Strangs q_freya_northern_lights; `ff_dawn` fragt, was sie gesagt hat.
- Nach `ff_door_fail`: kalte Veranda (`ff_porch_cold`) bis `ff_mended`; die Reihe weiß Bescheid und muss in späteren Szenen reagieren.
- `ff_kept_rule`: Freya will sich nüchtern bedanken.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1533 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_late` — 55-first-friday.js:711 · ~659 Wörter
- `ff_walk` — 55-first-friday.js:815 · ~764 Wörter
- `ff_door_fail` — 55-first-friday.js:900 · ~110 Wörter

**Auslöser:**
- Ereignis `ff_late` → `ff_late`, Tag 12 22:50–23:29

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_rowan_drunk` ← (Motor/Hülle oder nie gesetzt)
- `bf_walked_freya` ← `bf_embers` (Tag 5, „Glut“) [Option „Help Hedda and Trixie get Freya home.“ › wenn !(s.flags || {}…]
- `freya_declined` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn nicht freya_no_kiss › Option „"I don't think I want that. But I …]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [wenn nicht !!(freya_declined || freya_friends || freya_no_kiss) › wen…]
- `freya_friends` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn freya_no_kiss]
- `freya_kissed` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [Option „"Yes."“]
- `freya_slept` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „"Yes."“]
- weiß `freya_x_the_rule` („Her one rule, never broken: never the first time when she is drunk, a…“) ← `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) [Option „"You said to ask about your rule. Before a party."“ › wenn KN…]; `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“) [wenn nicht s.minutes >= 1335 › wenn nicht s.minutes >= 1275 && s.minu…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht s.minutes >= 1320 › Option „"You said to ask about your ru…]; `ff_dawn` (Tag 13, „Freya im Morgenwasser“) [wenn !!ff_door_fail]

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
- `ff_walk` Auswahl
  - „"You won't. Keep walking."“
  - „Say nothing. Keep her walking.“
- `ff_walk` Auswahl [wenn nicht !FF_FS(s) && (!!freya_declined || !!freya_friends)]
  - „"Not tonight. You've got a rule."“ (nur wenn KNOWS(s, "freya_x_the_rule")) → Affection freya +3 (Kept her rule for her); Rowan erfährt freya_like_4 („Being walked home and not pawed“); freya erfährt von Rowan rowan_x_ff_walked_freya („He walked Freya home over the headland after her First Friday and did not take advantage.“), rowan_x_…
  - „"Water first. Then bed. Yours, on your own."“ → Affection freya +2 (Walked her home and didn't take advantage); Rowan erfährt freya_like_4 („Being walked home and not pawed“); freya erfährt von Rowan rowan_x_ff_walked_freya („He walked Freya home over the headland after her First Friday and did not take ad…
  - „Let her pull you in by the tie.“
- `ff_walk` Auswahl
  - „Sit on the step a while, till she's breathing slow.“ → Rowan erfährt freya_9 („She does not like to be alone in a quiet room, and has arranged her life so that she neve…“); Affection freya +1 (Stayed on the step till she slept); +ff_sat_step
  - „Go home.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_late_done (`ff_late`)
- Rowan erfährt freya_3 („She can out-drink anyone on the island and still frequently ends the night unable to find…“), freya_x_steep_headland („About one in the morning at her own party she sat down in the sand and announced that the…“) (`ff_late`)
- Affection sunny +1 (Got walked home) — wenn DR(s) >= 3 (`ff_late`)
- +ff_sunny_walked — wenn DR(s) >= 3 (`ff_late`)
- sunny erfährt von Rowan rowan_x_ff_drunk („He drank too much at Freya's First Friday, and Sunny walked him home.“) — wenn DR(s) >= 3 (`ff_late`)
- +ff_walked (`ff_walk`)
- Rowan erfährt freya_x_flirts_for_fun („She flirts because it is fun and means every word, but nothing she has not said.“) (`ff_walk`)
- Rowan erfährt freya_fear („A silent room in the dark season, and turning into the man who sat in it.“) (`ff_walk`)
- Notiz freya: „Walking home drunk from her First Friday: her father sits in a chair all winter with a bo…“ (`ff_walk`)
- Rowan erfährt freya_2 („Her empty bottles are lined up along the bungalow step like trophies.“) (`ff_walk`)
- Affection freya +2 (Walked her home) (`ff_walk`)
- Rowan erfährt freya_like_4 („Being walked home and not pawed“) (`ff_walk`)
- freya erfährt von Rowan rowan_x_ff_walked_freya („He walked Freya home over the headland after her First Friday and did not take advantage.“) (`ff_walk`)
- Rowan erfährt trixie_x_water_for_freya („After the Bonfire Mixer she left Freya a glass of water and a note with a bee drawn on it.“) (`ff_walk`)
- +ff_freya_home (`ff_walk`)
- +ff_door_fail (`ff_door_fail`)
- +ff_freya_home (`ff_door_fail`)
- Affection hedda -3 (Tried to go in with Freya when she was blind drunk) (`ff_door_fail`)
- Affection trixie -2 (Tried to go in with Freya when she was blind drunk) (`ff_door_fail`)
- Affection freya -3 (Tried it when she was drunk) (`ff_door_fail`)
- Rowan erfährt freya_dislike_4 („Men who try it when she is drunk“) (`ff_door_fail`)
- hedda, trixie bezeugen rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while …“) (`ff_door_fail`)
- freya erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- nathan erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- baylee erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- inya erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- livvie erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- rana erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- maisie erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- fiona erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- leona erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- tomi erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- ed erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- viktor erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- sammy erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- tobias erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- dmitri erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- odalys erfährt von Rowan rowan_x_ff_door („After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk;…“) (`ff_door_fail`)
- Haltung hedda→rowan -3 (Tried to go in with Freya when she was blind drunk) (`ff_door_fail`)
- Haltung trixie→rowan -2 (Tried to go in with Freya when she was blind drunk) (`ff_door_fail`)

**Figuren (Anzahl Redezeilen):** freya (15), sunny (4), hedda (2), saoirse (1), trixie (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ff_walked` → `ff_dawn` (Tag 13, „Freya im Morgenwasser“), Logik in 55-first-friday.js
- `ff_kept_rule` → `ff_dawn` (Tag 13, „Freya im Morgenwasser“)
- `ff_freya_home` → Logik in 55-first-friday.js
- `ff_door_fail` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `ff_wake` (Tag 13, „Morgen danach in Bungalow 7“), `ff_dawn` (Tag 13, „Freya im Morgenwasser“)
<!-- GEN:END -->
