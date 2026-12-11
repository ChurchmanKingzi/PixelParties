---
id: cup_watch
title: Cup von außen
day: 19
time: "10:40"
block: 
strand: main
duty: optional
thread: cup
covers: [cup_watch]
status: neu
---

# Cup von außen

## Kurzfassung
Ohne Anmeldung sieht Rowan den Cup von außen: Pilars Läuferjob (20 SC), Tomis Buch, die zweite Desk, Rana am Geländer, der Cut.

## Festgelegt
- Tag 19, 10:40–14:30, Campus, nur ohne `cup_registered`.

## Ton
Zuschauer mit Aufgabe, nicht ausgesperrt.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1371 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `cup_watch` — 55h-freshman-cup.js:684 · ~1371 Wörter

**Auslöser:**
- Ereignis `cup_watch` → `cup_watch`, Tag 19 10:40–14:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `fiona_4` („Her deck throws its own demons away and brings them back, and it is f…“) ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) === "fiona" && R2W(s)]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) === "fiona" && !R2W(s)]; `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“) [wenn nicht !f(s) › wenn nicht !f(s)]; +1
- weiß `rana_x_finishes_alone` („When nothing counts her hand never stops: at Practice Night, on the t…“) ← `cup_practice` (Tag 16, „Practice Night“) [wenn V(s)[k] === v]

**Entscheidungen des Spielers:**
- Auswahl
  - „"Yes. Give me an armband."“
  - „"Thanks, I'll just watch."“
- Auswahl [wenn nicht !!V(s).cup_stake]
  - „"Me. Top eight."“ (nur wenn !!(s.flags || {})[k])
  - „"Me. The whole Cup."“ (nur wenn !!(s.flags || {})[k])
  - „"Fiona Blackwood, top eight."“ (nur wenn KNOWS(s, "fiona_4"))
  - „"Pryce, for the Cup."“ (nur wenn !!(s.flags || {})["met_" + id])
  - „"Inya, for the Cup."“ (nur wenn !!(s.flags || {})["met_" + id])
  - „"What about Georgie?"“ → Rowan erfährt tomi_x_no_minors („His book has no line on anyone under sixteen: 'Under sixteen. No line.' The Charter says …“); Affection tomi +1 (Asked, and took the answer)
  - „"Not today, Tomi."“
- Auswahl [wenn nicht !!V(s).cup_stake › wenn !!V(s).cup_bet]
  - „Five Smug Coins.“ (nur wenn (s.coins || 0) >= 5)
  - „Ten Smug Coins.“ (nur wenn (s.coins || 0) >= 10)
  - „Twenty Smug Coins.“ (nur wenn (s.coins || 0) >= 20)
  - „"On second thought, no."“
- Auswahl
  - „Go and stand at Baylee's rail.“ → Rowan erfährt baylee_x_nine_words („When he won his Freshman Cup round with Gigantisaur King Trex he saw a friend on the rail…“); Affection baylee +2 (Was on the rail for my round); +cup_baylee_rail
  - „Keep moving with the slips.“
- Auswahl
  - „Catch her eye. Just a look: you've got it.“
  - „Say it very low, to the rail: "Finish it."“
  - „Tell her the line. She needs the line.“
  - „Look away. It isn't yours to watch.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_secret („Inya is Chuck's only grandchild. Her mother, Margit Bell-Kowalczyk, is Chuck's estranged …“), inya_8 („Chuck designed the Hero 'Card Game Player Inya' after her when she was fourteen: long blo…“), inya_x_roster („On the morning of the Freshman Cup the roster went up on the arena doors in legal names, …“) — wenn !(s.flags || {})[k]
- +inya_name_out — wenn !(s.flags || {})[k]
- +knows_inya_name — wenn !(s.flags || {})[k]
- Rowan erfährt tomi_x_honest_book („He keeps his book honest: written down, both sides, paid at the dock.“) — wenn nicht !!V(s).cup_stake › wenn !!V(s).cup_stake
- Rowan erfährt victoria_x_second_desk („On the Freshman Cup's second desk she said nothing about the game and described the cards…“), nathan_x_narrates_hand („Under pressure at a table he explains his own hand out loud, card by card, to his opponen…“)
- cas, victoria, bex bezeugen victoria_x_second_desk („On the Freshman Cup's second desk she said nothing about the game and…“)
- Affection rana +1 (Did not make it a thing) — wenn V(s).cup_rana === "steady"
- Affection rana -2 (Coached me from the rail) — wenn V(s).cup_rana === "coach"
- Affection hana -1 (Coaching from the rail) — wenn V(s).cup_rana === "coach"
- Rowan erfährt rana_x_cup_match_point („In round three of the Freshman Cup she had Freya at match point with lethal in hand, and …“)
- +cup_rana_seen
- lernt georgie kennen (Georgie Santa)
- lernt gideon kennen (Gideon Pryce)
- lernt magnus kennen (Magnus Prospero)
- lernt eberhart kennen (Eberhart von Düsterwald)
- lernt noor kennen (Noor Al-Sayed)
- lernt fiona kennen (Fiona Blackwood)
- Affection pilar +1 (Ran slips all day) — wenn !!V(s).cup_runner

**Figuren (Anzahl Redezeilen):** tomi (16), pilar (4), cas (2), hana (2), victoria (2), baylee (1), rana (1), eberhart (0), fiona (0), georgie (0), gideon (0), magnus (0), noor (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_name_out` → `q_inya_dusk` (Tag 10–70, „Under the Bunk III – Die Fütterungen in der Dämmerung“), Logik in 55h-freshman-cup.js, Logik in 55j-cup-week.js, Logik in 93-talk-g1.js
- `knows_inya_name` → Logik in 55g-victims-weave2.js, Logik in 55h-freshman-cup.js
- weiß `nathan_x_narrates_hand` („Under pressure at a table he explains his own hand out loud, card by …“) → `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)
- `cup_rana_seen` → `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“)
<!-- GEN:END -->
