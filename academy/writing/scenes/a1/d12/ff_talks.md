---
id: ff_talks
title: Gespräche an der Cove
day: 12
time: "20:25"
block: First Friday
strand: character
duty: optional
thread: first-friday
covers: [ff_t_freya, ff_t_trixie, ff_t_hedda, ff_t_sunny, ff_t_saoirse, ff_t_cas, ff_t_sammy]
status: ok
---

# Gespräche an der Cove

## Kurzfassung
An der Cove kann Rowan sieben Figuren ansprechen: Freya (vor dem Trinken oder schon laut), Trixie am leuchtenden Wasser, Hedda mit dem Wasserkrug, die Rettungsschwimmerin Sunny, Saoirse mit Flachmann und Mutprobe am Seilschwung, Cas mit dem ausgesteckten Mikrofon und, ab sf_stage 3, Sammy, der „glad“ üben soll.

## Festgelegt
- Freya (`ff_t_freya`): vor 22:00 „One is for the fire.“ „Ten [days]. The first two I was learning where the bottles are. … Where I come from it is dark for months. You learn to make the summer yourself“ (+1, `freya_x_dark_winters`); Regel-Frage möglich (nüchtern); nach Dmitri gefragt: „Dmitri doesn't do beaches. He does porches. He'll be on one at one o'clock, I expect, waiting to see which bungalow is mine.“ Ab 22:00 laut: „VANCE. Are you happy? Say yes. It's a rule.“; Belehren führt zu `ff_lecture`.
- Trixie: das leuchtende Plankton seien „the sea's moths“, sie will sie in ein Deck bringen (`trixie_x_plankton`, `trixie_x_moth_court`); mitschauen → +1, `trixie_like_8`. Später: „Water at eleven, water at twelve. Hedda wrote it on my hand.“
- Hedda: füllt jeden Becher mit Wasser, zählte „Nineteen, one jam jar“ (Becher), geht um halb elf ins Bett, dann ist Trixie zuständig (`hedda_x_minds_freya`, `hedda_x_counts_cups`). „You're a good friend to her.“ → „I'm a good roommate. … I just count them.“ +1; „Lighten up“ → −1, `hedda_dislike_7`.
- Sunny Aldane (Rare Hall, Rettungsschwimmerin, heute Gast „No whistle“, zeigt die leeren Hände): unbekannt stellt sie sich vor (`met_sunny`); zählt trotzdem Köpfe (`sunny_x_counts_heads`, `sunny_x_hands_visible`). Mitzählen → +1, `sunny_like_2` („Waiting's the worst thing you can do near water“).
- Saoirse Flynn (Drittjahr, wohnt im Bootshaus, „my front garden“; schwimmt mit Freya im Morgengrauen; `met_saoirse`, `saoirse_1`, Beziehung Freya–Saoirse): Mutprobe am Seilschwung von der schiefen Palme ins Schwarze. Annehmen → Karte „Deepsea Pirate“, +1, `saoirse_like_4`, `ff_swing`; ablehnen → „The sea likes sensible. It lets them grow old.“
- Cas Abernathy (Kommentar, Mikrofon an nichts angeschlossen, „emotional support“, `met_cas`, `cas_1`, `cas_2`, `cas_x_the_box`): mitkommentieren → +1, `cas_like_2`, Cas weiß `rowan_x_cas_cocommentary`; „Do you ever switch off?“ → kurze Pause, „The box is always on“, −1, `cas_dislike_5`, `cas_7`. Er bleibt beim Schwimmen trocken.
- Sammy (nur sf_stage ≥ 3, 21:45–23:00): „Fiona sent me. To practice looking glad. Somewhere loud.“ (`sammy_x_practice_glad`; mit `sf_lesson_glad` erinnert er Rowan, dass er dabei war). „Come and stand by the fire“ → +1, `ff_sammy_coached`, er grinst, ohne es zu wollen.

## Ton
Episodisch, je Figur ein kurzes, eigenes Klangbild; warm und lustig, mit kleinen Ernstmomenten (Hedda, Cas).

## Offene Fäden
- Saoirses Karte „Deepsea Pirate“ und ihre Mutproben-Gewohnheit.
- Cas' „The box is always on“ (bei der Frage) als Wunde angestoßen.
- Freyas Bemerkung über Dmitri, der um eins auf einer Veranda wartet.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (7, zusammen ~1396 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_t_freya` — 55-first-friday.js:341 · ~268 Wörter
- `ff_t_trixie` — 55-first-friday.js:389 · ~131 Wörter
- `ff_t_hedda` — 55-first-friday.js:418 · ~159 Wörter
- `ff_t_sunny` — 55-first-friday.js:450 · ~155 Wörter
- `ff_t_saoirse` — 55-first-friday.js:481 · ~296 Wörter
- `ff_t_cas` — 55-first-friday.js:527 · ~207 Wörter
- `ff_t_sammy` — 55-first-friday.js:564 · ~180 Wörter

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
- `ff_lectured` ← `ff_lecture` (Tag 12, „Freya eine Predigt halten“)
- weiß `freya_7` („She has one rule she has never broken, and will tell you what it is i…“) ← Freetime freya [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]
- `ff_cup` ← `ff_cup` (Tag 12, „Der Blechbecher“)
- `sf_lesson_glad` ← `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)

**Entscheidungen des Spielers:**
- `ff_t_freya` Auswahl [wenn nicht s.minutes >= 1320]
  - „"You said to ask about your rule. Before a party."“ (nur wenn KNOWS(s, "freya_7") && !RULE(s) && SOBER(s)) → Rowan erfährt freya_x_the_rule („Her one rule, never broken: never the first time when she is drunk, and never with anyone…“); freya erfährt von Rowan rowan_x_asked_the_rule („He asked Freya about her rule while she was sober, before her First Friday.“); Affe…
  - „"You did all this in twelve days?"“ → Rowan erfährt freya_x_dark_winters („She comes from somewhere far north, where the winter dark lasts for months.“); Affection freya +1 (Admired the party)
  - „"Where's Dmitri? I thought he'd come."“ (nur wenn !!s.flags["met_" + id])
  - „"Great party."“
- `ff_t_freya` Auswahl [wenn s.minutes >= 1320]
  - „"Yes."“
  - „"Don't you think you've had enough?"“ (nur wenn !ff_lectured)
- `ff_t_trixie` Auswahl [wenn nicht !!ff_t_trixie]
  - „Crouch down and watch with her.“ → Affection trixie +1 (Watched the glow with her); Rowan erfährt trixie_like_8 („People who are gentle with small things“)
  - „"It's just plankton."“
- `ff_t_hedda` Auswahl [wenn nicht !!ff_t_hedda]
  - „"You're a good friend to her."“ → Affection hedda +1 (Saw what she does for Freya)
  - „"Lighten up, it's Friday."“ → Affection hedda -1 (Told her to lighten up); Rowan erfährt hedda_dislike_7 („Being humored“)
- `ff_t_sunny` Auswahl [wenn nicht !!ff_t_sunny]
  - „"Want company? I'll count the left side."“ → Affection sunny +1 (Offered to watch the water with her); Rowan erfährt sunny_like_2 („Any physical activity shared: swimming, running, carrying“)
  - „"Relax. You're off duty."“
- `ff_t_saoirse` Auswahl [wenn nicht !!ff_t_saoirse › wenn nicht !!ff_swing]
  - „Take the dare.“ → Affection saoirse +1 (Took her dare); Rowan erfährt saoirse_like_4 („Rule-bending done with style“); +ff_swing
  - „"Not into water I can't see."“
- `ff_t_cas` Auswahl [wenn nicht !!ff_t_cas]
  - „Co-commentate with him.“ → Affection cas +1 (Co-commentated with good timing); Rowan erfährt cas_like_2 („A co-commentator with good timing“); cas erfährt von Rowan rowan_x_cas_cocommentary („He co-commentated Freya's beach party with Cas, and let him finish his sentences.“)
  - „"Do you ever switch off?"“ → Affection cas -1 (Asked if he ever switches off); Rowan erfährt cas_dislike_5 („Being told he 'never switches off'“), cas_7 („Without the commentary voice he speaks slowly and carefully, and it costs him something.“)
  - „Leave him to his broadcast.“
- `ff_t_sammy` Auswahl [wenn nicht !!ff_t_sammy]
  - „"Stop trying. Come and stand by the fire. It happens on its own."“ → Affection sammy +1 (Got him into the light); +ff_sammy_coached
  - „"You look glad. In a haunted sort of way."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_t_trixie — wenn nicht !!ff_t_trixie (`ff_t_trixie`)
- Rowan erfährt trixie_x_plankton („She calls the glowing plankton at Driftwood Cove 'the sea's moths' and wants to put them …“), trixie_x_moth_court („She is designing a whole court of moths for the game's one lonely Motharch Squire: a quee…“) — wenn nicht !!ff_t_trixie (`ff_t_trixie`)
- +ff_t_hedda — wenn nicht !!ff_t_hedda (`ff_t_hedda`)
- Rowan erfährt hedda_x_minds_freya („She counts Freya's glasses and makes her drink a glass of water for each one.“) — wenn nicht !!ff_t_hedda (`ff_t_hedda`)
- Rowan erfährt hedda_x_counts_cups („At Freya's First Friday she counted the cups and every swimmer out and back, twice, and w…“) — wenn nicht !!ff_t_hedda (`ff_t_hedda`)
- +ff_t_sunny — wenn nicht !!ff_t_sunny (`ff_t_sunny`)
- lernt sunny kennen (Sunny Aldane) — wenn nicht !!ff_t_sunny (`ff_t_sunny`)
- Rowan erfährt sunny_x_counts_heads („At a night swim she stands in the shallows and counts heads out loud, off duty or not.“), sunny_x_hands_visible („She keeps her hands flat where people can see them, as a lifeguard does with a swimmer.“) — wenn nicht !!ff_t_sunny (`ff_t_sunny`)
- +ff_t_saoirse — wenn nicht !!ff_t_saoirse (`ff_t_saoirse`)
- lernt saoirse kennen (Saoirse Flynn) — wenn nicht !!ff_t_saoirse (`ff_t_saoirse`)
- Rowan erfährt saoirse_1 („She lives in the boathouse in Port Mulligan instead of a dorm, and nobody has managed to …“) — wenn nicht !!ff_t_saoirse (`ff_t_saoirse`)
- weiß von Beziehung freya–saoirse — wenn nicht !!ff_t_saoirse (`ff_t_saoirse`)
- +rel_freya_saoirse — wenn nicht !!ff_t_saoirse (`ff_t_saoirse`)
- Rowan erfährt saoirse_x_always_dare („She would take dare every time: 'Truth's only a dare with no running in it.'“), saoirse_habit („'pet' for anyone she is winding up“) — wenn nicht !!ff_t_saoirse › wenn nicht !!ff_swing (`ff_t_saoirse`)
- Rowan erfährt saoirse_like_3 („People who are easy in silence“) — wenn nicht !!ff_t_saoirse › wenn !!ff_swing (`ff_t_saoirse`)
- +ff_t_cas — wenn nicht !!ff_t_cas (`ff_t_cas`)
- lernt cas kennen (Cas Abernathy) — wenn nicht !!ff_t_cas (`ff_t_cas`)
- Rowan erfährt cas_1 („He commentates whatever is in front of him, in a caster's voice, whether or not anyone is…“), cas_2 („He wears a clip-on microphone that is usually not plugged into anything.“), cas_x_the_box („When he commentates he calls himself 'the box'.“) — wenn nicht !!ff_t_cas (`ff_t_cas`)
- Rowan erfährt cas_x_towel_commentary („At Freya's beach party he commentated the night swim from a towel he never left.“) — wenn !!ff_t_cas (`ff_t_cas`)
- +ff_t_sammy — wenn nicht !!ff_t_sammy (`ff_t_sammy`)
- Rowan erfährt sammy_x_practice_glad („Fiona sent him to Freya's beach party to practice looking glad.“) — wenn nicht !!ff_t_sammy (`ff_t_sammy`)

**Figuren (Anzahl Redezeilen):** hedda (10), saoirse (8), freya (7), sunny (7), cas (6), trixie (5), sammy (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `freya_x_the_rule` („Her one rule, never broken: never the first time when she is drunk, a…“) → `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“), `ff_dawn` (Tag 13, „Freya im Morgenwasser“)
- `ff_t_trixie` → Logik in 55-first-friday.js
- `ff_t_hedda` → Logik in 55-first-friday.js
- `ff_t_sunny` → Logik in 55-first-friday.js
- `ff_t_saoirse` → Logik in 55-first-friday.js
- `ff_t_cas` → Logik in 55-first-friday.js
- `ff_t_sammy` → Logik in 55-first-friday.js
<!-- GEN:END -->
