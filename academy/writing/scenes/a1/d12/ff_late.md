---
id: ff_late
title: TODO
day: 12
time: "22:50"
block: 
strand: spine
duty: mandatory
covers: [ff_late, ff_walk, ff_door_fail]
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

**Code-Szenen** (3, zusammen ~1533 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_late` — 55-first-friday.js:709 · ~659 Wörter
- `ff_walk` — 55-first-friday.js:813 · ~764 Wörter
- `ff_door_fail` — 55-first-friday.js:898 · ~110 Wörter

**Auslöser:**
- Ereignis `ff_late` → `ff_late`, Tag 12 22:50–23:29

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_rowan_drunk` ← (Motor/Hülle oder nie gesetzt)
- `bf_walked_freya` ← `bf_embers` (Tag 5) [Option „Help Hedda and Trixie get Freya home.“ › wenn !(s.flags || {}…]
- `freya_declined` ← `freya_evening` (Tag 2) [Option „"I don't think I want that. But I like this. The step. The ta…]; `bf_dance` (Tag 5) [Option „"I don't think I want that. But I liked the dance."“]
- `freya_friends` ← `freya_evening` (Tag 2)
- `freya_kissed` ← `freya_evening` (Tag 2) [Option „"Yes."“]
- `freya_slept` ← `freya_night` (Tag 4) [Option „"Yes."“]
- weiß `freya_x_the_rule` („Her one rule, never broken: never the first time when she is drunk, a…“) ← `ff_pit` (Tag 12) [Option „"You said to ask about your rule. Before a party."“ › wenn KN…]; `ff_arrive` (Tag 12) [wenn SOBER(s) && KNOWS(s, "freya_7") && !RULE(s) › Option „"You said …]; `ff_talks` (Tag 12) [Option „"You said to ask about your rule. Before a party."“ › wenn KN…]; `ff_dawn` (Tag 13)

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
- `ff_late` „Somebody has to walk her home.“
  - „"I'll take her."“
  - „"Sunny, can you? I'll carry the cups."“ → Affection sunny +1 (Trusted her with it); +ff_sunny_walked
- `ff_walk` Auswahl
  - „"You won't. Keep walking."“
  - „Say nothing. Keep her walking.“
- `ff_walk` Auswahl
  - „"Not tonight. You've got a rule."“ (nur wenn KNOWS(s, "freya_x_the_rule")) → Affection freya +3 (Kept her rule for her); Rowan erfährt freya_like_4 („Being walked home and not pawed“); freya erfährt von Rowan rowan_x_ff_walked_freya („He walked Freya home over the headland after her First Friday and did not take advantage.“), rowan_x_…
  - „"Water first. Then bed. Yours, on your own."“ → Affection freya +2 (Walked her home and didn't take advantage); Rowan erfährt freya_like_4 („Being walked home and not pawed“); freya erfährt von Rowan rowan_x_ff_walked_freya („He walked Freya home over the headland after her First Friday and did not take ad…
  - „Let her pull you in by the tie.“
- `ff_walk` Auswahl
  - „Sit on the step a while, till she's breathing slow.“ → Rowan erfährt freya_9 („She does not like to be alone in a quiet room, and has arranged her life so that she neve…“); Affection freya +1 (Stayed on the step till she slept); +ff_sat_step
  - „Go home.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_late_done (`ff_late`)
- Rowan erfährt freya_3 („She can out-drink anyone on the island and still frequently ends the night unable to find…“), freya_x_steep_headland („About one in the morning at her own party she sat down in the sand and announced that the…“) (`ff_late`)
- Affection sunny +1 (Got walked home) (`ff_late`)
- +ff_sunny_walked (`ff_late`)
- sunny erfährt von Rowan rowan_x_ff_drunk („He drank too much at Freya's First Friday, and Sunny walked him home.“) (`ff_late`)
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
- `ff_walked` → `ff_dawn` (Tag 13), Logik in 55-first-friday.js
- `ff_kept_rule` → `ff_dawn` (Tag 13)
- `ff_freya_home` → Logik in 55-first-friday.js
- `ff_door_fail` → `freya_evening` (Tag 2), `ff_wake` (Tag 13), `ff_dawn` (Tag 13)
<!-- GEN:END -->
