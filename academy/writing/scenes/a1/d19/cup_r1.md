---
id: cup_r1
title: Cup, Einchecken und Runde 1
day: 19
time: "09:00"
block: 
strand: main
duty: optional
thread: cup
covers: [cup_checkin, cup_r1]
status: neu
---

# Cup, Einchecken und Runde 1

## Kurzfassung
Einchecken bei Lucas und Anni am Richtertisch, Pilars Armbinden und Tomis Wettbuch (eine Wette, 5/10/20 SC; Georgie hat keine Linie). Dann Spielerbesprechung und Rowans erstes Turnierduell; danach auf dem Schirm die zweite Desk: Cas kommentiert, Victoria beschreibt die Karten, Nathan sagt seine Hand laut an und verliert.

## Festgelegt
- Swiss-Paarung nach Bilanz (keine Georgie vor dem K.-o.); Duell `cup_r1`, Gegner `vars.cup_o1`; Tomi spielt nicht, er führt das Buch.
- Georgie gewinnt in elf Minuten, nie im Bild. `vars.cup_st` steuert den Tag (2 eingecheckt, 3 Runde 1).

## Ton
Nervös, laut, erste Turnierluft.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~2213 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `cup_checkin` — 55h-freshman-cup.js:465 · ~421 Wörter
- `cup_r1` — 55h-freshman-cup.js:484 · ~1792 Wörter

**Auslöser:**
- Ereignis `cup_checkin` → `cup_checkin`, Tag 19 09:00–10:20
- Ereignis `cup_r1` → `cup_r1`, Tag 19 10:20–12:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `fiona_4` („Her deck throws its own demons away and brings them back, and it is f…“) ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) === "fiona" && R2W(s)]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) === "fiona" && !R2W(s)]; `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“) [wenn nicht !f(s) › wenn nicht !f(s)]; +1
- weiß `baylee_x_hands_flat` („His one piece of table advice, at Practice Night: 'Hands. Flat. Betwe…“) ← `cup_practice` (Tag 16, „Practice Night“) [Option „Stay at your table.“ › wenn f.some(g => g(s)) › wenn nicht f.…]
- weiß `hana_x_use_the_pause` („She thinks the pause a fast deck buys is for watching other games, no…“) ← `pl_hana` (Tag 1, „Bei Ms. Kirishima im Dome“) [wenn nicht PL_PH(s) === p › Option „"Why does everybody wait for the …]
- weiß `inya_x_count_turns` („Her table advice: count turns, not life points. 'Life's a story. Coun…“) ← `cup_practice` (Tag 16, „Practice Night“) [Option „Stay at your table.“ › wenn f.some(g => g(s)) › wenn f.every(…]

**Entscheidungen des Spielers:**
- `cup_checkin` Auswahl [wenn nicht !!V(s).cup_stake]
  - „"Me. Top eight."“ (nur wenn !!(s.flags || {})[k])
  - „"Me. The whole Cup."“ (nur wenn !!(s.flags || {})[k])
  - „"Fiona Blackwood, top eight."“ (nur wenn KNOWS(s, "fiona_4"))
  - „"Pryce, for the Cup."“ (nur wenn !!(s.flags || {})["met_" + id])
  - „"Inya, for the Cup."“ (nur wenn !!(s.flags || {})["met_" + id])
  - „"What about Georgie?"“ → Rowan erfährt tomi_x_no_minors („His book has no line on anyone under sixteen: 'Under sixteen. No line.' The Charter says …“); Affection tomi +1 (Asked, and took the answer)
  - „"Not today, Tomi."“
- `cup_checkin` Auswahl [wenn nicht !!V(s).cup_stake › wenn !!V(s).cup_bet]
  - „Five Smug Coins.“ (nur wenn (s.coins || 0) >= 5)
  - „Ten Smug Coins.“ (nur wenn (s.coins || 0) >= 10)
  - „Twenty Smug Coins.“ (nur wenn (s.coins || 0) >= 20)
  - „"On second thought, no."“
- `cup_r1` Auswahl
  - „"Nathan. You told him your whole hand."“ → Affection nathan +1 (Told me the truth)
  - „"You were on the stream. The chat loved you."“ → Affection nathan +1 (Told me I was on the stream)
  - „Just pat him on the shoulder.“ → Affection nathan +1 (Patted my shoulder)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_secret („Inya is Chuck's only grandchild. Her mother, Margit Bell-Kowalczyk, is Chuck's estranged …“), inya_8 („Chuck designed the Hero 'Card Game Player Inya' after her when she was fourteen: long blo…“), inya_x_roster („On the morning of the Freshman Cup the roster went up on the arena doors in legal names, …“) — wenn !(s.flags || {})[k] (`cup_checkin`)
- +inya_name_out — wenn !(s.flags || {})[k] (`cup_checkin`)
- +knows_inya_name — wenn !(s.flags || {})[k] (`cup_checkin`)
- lernt lucas kennen (Lucas Brennan) — wenn !(s.flags || {})["met_" + id] (`cup_checkin`)
- Rowan erfährt tomi_x_honest_book („He keeps his book honest: written down, both sides, paid at the dock.“) — wenn nicht !!V(s).cup_stake › wenn !!V(s).cup_stake (`cup_checkin`)
- Rowan erfährt inya_secret („Inya is Chuck's only grandchild. Her mother, Margit Bell-Kowalczyk, is Chuck's estranged …“), inya_8 („Chuck designed the Hero 'Card Game Player Inya' after her when she was fourteen: long blo…“), inya_x_roster („On the morning of the Freshman Cup the roster went up on the arena doors in legal names, …“) — wenn !(s.flags || {})[k] (`cup_r1`)
- +inya_name_out — wenn !(s.flags || {})[k] (`cup_r1`)
- +knows_inya_name — wenn !(s.flags || {})[k] (`cup_r1`)
- lernt leona kennen (Leona Helical) — wenn V(s)["cup_o" + r] === id (`cup_r1`)
- Rowan erfährt leona_deck („Plays Borrowed Brilliance (Enigma and Lilly: plays your cards).“) — wenn V(s)["cup_o" + r] === id (`cup_r1`)
- Affection leona +1 (A proper Cup game) — wenn V(s)["cup_o" + r] === id › Sieg (`cup_r1`)
- Notiz leona: „Lost to Rowan in round one of the Freshman Cup.“ — wenn V(s)["cup_o" + r] === id › Sieg (`cup_r1`)
- Affection leona +1 (A proper Cup game) — wenn V(s)["cup_o" + r] === id › Niederlage (`cup_r1`)
- Notiz leona: „Beat Rowan in round one of the Freshman Cup.“ — wenn V(s)["cup_o" + r] === id › Niederlage (`cup_r1`)
- leona bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn V(s)["cup_o" + r] === id (`cup_r1`)
- lernt sammy kennen (Sammy Counts) — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id (`cup_r1`)
- Rowan erfährt sammy_deck („Plays Denied (counter control, Natas).“), sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“) — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id (`cup_r1`)
- Affection sammy +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Sieg (`cup_r1`)
- Notiz sammy: „Lost to Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Sieg (`cup_r1`)
- Affection sammy +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Niederlage (`cup_r1`)
- Notiz sammy: „Beat Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Niederlage (`cup_r1`)
- sammy bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id (`cup_r1`)
- lernt trixie kennen (Trixie Hollis) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id (`cup_r1`)
- Rowan erfährt trixie_deck („Plays Bzzz-BOOM (Bomblebees).“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id (`cup_r1`)
- Affection trixie +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › S… (`cup_r1`)
- Notiz trixie: „Lost to Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › S… (`cup_r1`)
- Affection trixie +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › N… (`cup_r1`)
- Notiz trixie: „Beat Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › N… (`cup_r1`)
- trixie bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id (`cup_r1`)
- lernt mikoto kennen (Mikoto Yamaguchi) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Rowan erfährt mikoto_deck („Plays Tiny Bone Friends (Skeletons: healers and mages).“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Affection mikoto +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Notiz mikoto: „Lost to Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Notiz mikoto: „Beat Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- mikoto bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- lernt noor kennen (Noor Al-Sayed) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Rowan erfährt noor_deck („Plays Countdown (Doom Clock).“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Affection noor +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Notiz noor: „Lost to Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Notiz noor: „Beat Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- noor bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- lernt eberhart kennen (Eberhart von Düsterwald) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Rowan erfährt eberhart_deck („Plays Iron Parade (Fighting, Toras).“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Affection eberhart +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Notiz eberhart: „Lost to Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Notiz eberhart: „Beat Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- eberhart bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- lernt hedda kennen (Hedda Njord) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Rowan erfährt hedda_deck („Plays Elven Vanguard (Elven).“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Affection hedda +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Notiz hedda: „Lost to Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Notiz hedda: „Beat Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- hedda bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- lernt tobias kennen (Tobias Crowe) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Rowan erfährt tobias_deck („Plays Smash and Grab (Andras, with Sid).“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Affection tobias +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Notiz tobias: „Lost to Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- Notiz tobias: „Beat Rowan in round one of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- tobias bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- lernt gideon kennen (Gideon Pryce) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r1`)
- … und 25 weitere

**Figuren (Anzahl Redezeilen):** tomi (13), nathan (7), ashton (3), eberhart (3), gideon (3), hedda (3), leona (3), magnus (3), mikoto (3), noor (3), sammy (3), tobias (3), trixie (3), cas (2), victoria (2), anni (1), lucas (1), pilar (1), hana (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_name_out` → `q_inya_dusk` (Tag 10–70, „Under the Bunk III – Die Fütterungen in der Dämmerung“), Logik in 55h-freshman-cup.js, Logik in 55j-cup-week.js, Logik in 93-talk-g1.js
- `knows_inya_name` → Logik in 55g-victims-weave2.js, Logik in 55h-freshman-cup.js
- weiß `nathan_x_narrates_hand` („Under pressure at a table he explains his own hand out loud, card by …“) → `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)
<!-- GEN:END -->
