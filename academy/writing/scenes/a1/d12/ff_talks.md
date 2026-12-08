---
id: ff_talks
title: TODO
day: 12
time: "20:25"
block: 
strand: spine
duty: optional
covers: [ff_t_freya, ff_t_trixie, ff_t_hedda, ff_t_sunny, ff_t_saoirse, ff_t_cas, ff_t_sammy]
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

**Code-Szenen** (7, zusammen ~1372 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_t_freya` — 55-first-friday.js:319 · ~265 Wörter
- `ff_t_trixie` — 55-first-friday.js:365 · ~131 Wörter
- `ff_t_hedda` — 55-first-friday.js:394 · ~142 Wörter
- `ff_t_sunny` — 55-first-friday.js:426 · ~151 Wörter
- `ff_t_saoirse` — 55-first-friday.js:457 · ~296 Wörter
- `ff_t_cas` — 55-first-friday.js:503 · ~207 Wörter
- `ff_t_sammy` — 55-first-friday.js:540 · ~180 Wörter

**Auslöser:**
- Platz `beach_cove` (freya) → `ff_t_freya`
- Platz `beach_cove` (trixie) → `ff_t_trixie`
- Platz `beach_cove` (hedda) → `ff_t_hedda`
- Platz `beach_cove` (sunny) → `ff_t_sunny`
- Platz `beach_cove` (saoirse) → `ff_t_saoirse`
- Platz `beach_cove` (cas) → `ff_t_cas`
- Platz `beach_cove` (sammy) → `ff_t_sammy`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_arrived` ← (Motor/Hülle oder nie gesetzt)
- `ff_lectured` ← `ff_lecture` (Tag 12)
- weiß `freya_7` („She has one rule she has never broken, and will tell you what it is i…“) ← Freetime freya [Option „"Any rules for week two?"“]
- `sf_lesson_glad` ← `sf_lesson` (Tag 6)

**Entscheidungen des Spielers:**
- `ff_t_freya` Auswahl
  - „"You said to ask about your rule. Before a party."“ (nur wenn KNOWS(s, "freya_7") && !RULE(s) && SOBER(s)) → Rowan erfährt freya_x_the_rule („Her one rule, never broken: never the first time when she is drunk, and never with anyone…“); freya erfährt von Rowan rowan_x_asked_the_rule („He asked Freya about her rule while she was sober, before her First Friday.“); Affe…
  - „"You did all this in twelve days?"“ → Rowan erfährt freya_x_dark_winters („She comes from somewhere far north, where the winter dark lasts for months.“); Affection freya +1 (Admired the party)
  - „"Where's Dmitri? I thought he'd come."“ (nur wenn !!s.flags["met_" + id])
  - „"Great party."“
- `ff_t_freya` Auswahl
  - „"Yes."“
  - „"Don't you think you've had enough?"“ (nur wenn !ff_lectured)
- `ff_t_trixie` Auswahl
  - „Crouch down and watch with her.“ → Affection trixie +1 (Watched the glow with her); Rowan erfährt trixie_like_8 („People who are gentle with small things“)
  - „"It's just plankton."“
- `ff_t_hedda` Auswahl
  - „"You're a good friend to her."“ → Affection hedda +1 (Saw what she does for Freya)
  - „"Lighten up, it's Friday."“ → Affection hedda -1 (Told her to lighten up); Rowan erfährt hedda_dislike_7 („Being humored“)
- `ff_t_sunny` Auswahl
  - „"Want company? I'll count the left side."“ → Affection sunny +1 (Offered to watch the water with her); Rowan erfährt sunny_like_2 („Any physical activity shared: swimming, running, carrying“)
  - „"Relax. You're off duty."“
- `ff_t_saoirse` Auswahl
  - „Take the dare.“ → Affection saoirse +1 (Took her dare); Rowan erfährt saoirse_like_4 („Rule-bending done with style“); +ff_swing
  - „"Not into water I can't see."“
- `ff_t_cas` Auswahl
  - „Co-commentate with him.“ → Affection cas +1 (Co-commentated with good timing); Rowan erfährt cas_like_2 („A co-commentator with good timing“); cas erfährt von Rowan rowan_x_cas_cocommentary („He co-commentated Freya's beach party with Cas, and let him finish his sentences.“)
  - „"Do you ever switch off?"“ → Affection cas -1 (Asked if he ever switches off); Rowan erfährt cas_dislike_5 („Being told he 'never switches off'“), cas_7 („Without the commentary voice he speaks slowly and carefully, and it costs him something.“)
  - „Leave him to his broadcast.“
- `ff_t_sammy` Auswahl
  - „"Stop trying. Come and stand by the fire. It happens on its own."“ → Affection sammy +1 (Got him into the light); +ff_sammy_coached
  - „"You look glad. In a haunted sort of way."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_t_trixie (`ff_t_trixie`)
- Rowan erfährt trixie_x_plankton („She calls the glowing plankton at Driftwood Cove 'the sea's moths' and wants to put them …“), trixie_x_moth_court („She is designing a whole court of moths for the game's one lonely Motharch Squire: a quee…“) (`ff_t_trixie`)
- +ff_t_hedda (`ff_t_hedda`)
- Rowan erfährt hedda_x_minds_freya („She counts Freya's glasses and makes her drink a glass of water for each one.“) (`ff_t_hedda`)
- Rowan erfährt hedda_x_counts_cups („At Freya's First Friday she counted the cups and every swimmer out and back, twice, and w…“) (`ff_t_hedda`)
- +ff_t_sunny (`ff_t_sunny`)
- lernt sunny kennen (Sunny Aldane) (`ff_t_sunny`)
- Rowan erfährt sunny_x_counts_heads („At a night swim she stands in the shallows and counts heads out loud, off duty or not.“), sunny_x_hands_visible („She keeps her hands flat where people can see them, as a lifeguard does with a swimmer.“) (`ff_t_sunny`)
- +ff_t_saoirse (`ff_t_saoirse`)
- lernt saoirse kennen (Saoirse Flynn) (`ff_t_saoirse`)
- Rowan erfährt saoirse_1 („She lives in the boathouse in Port Mulligan instead of a dorm, and nobody has managed to …“) (`ff_t_saoirse`)
- weiß von Beziehung freya–saoirse (`ff_t_saoirse`)
- +rel_freya_saoirse (`ff_t_saoirse`)
- Rowan erfährt saoirse_x_always_dare („She would take dare every time: 'Truth's only a dare with no running in it.'“), saoirse_habit („'pet' for anyone she is winding up“) (`ff_t_saoirse`)
- Rowan erfährt saoirse_like_3 („People who are easy in silence“) (`ff_t_saoirse`)
- +ff_t_cas (`ff_t_cas`)
- lernt cas kennen (Cas Abernathy) (`ff_t_cas`)
- Rowan erfährt cas_1 („He commentates whatever is in front of him, in a caster's voice, whether or not anyone is…“), cas_2 („He wears a clip-on microphone that is usually not plugged into anything.“), cas_x_the_box („When he commentates he calls himself 'the box'.“) (`ff_t_cas`)
- Rowan erfährt cas_x_towel_commentary („At Freya's beach party he commentated the night swim from a towel he never left.“) (`ff_t_cas`)
- +ff_t_sammy (`ff_t_sammy`)
- Rowan erfährt sammy_x_practice_glad („Fiona sent him to Freya's beach party to practice looking glad.“) (`ff_t_sammy`)

**Figuren (Anzahl Redezeilen):** saoirse (8), freya (7), hedda (6), sunny (6), cas (6), trixie (5), sammy (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `freya_x_the_rule` („Her one rule, never broken: never the first time when she is drunk, a…“) → `ff_late` (Tag 12)
- `ff_t_trixie` → Logik in 55-first-friday.js
- `ff_t_hedda` → Logik in 55-first-friday.js
- `ff_t_sunny` → Logik in 55-first-friday.js
- `ff_t_saoirse` → Logik in 55-first-friday.js
- `ff_t_cas` → Logik in 55-first-friday.js
- `ff_t_sammy` → Logik in 55-first-friday.js
<!-- GEN:END -->
