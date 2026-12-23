---
id: cup_r4
title: Cup, die Bubble und der Cut
day: 19
time: "14:10"
block: 
strand: main
duty: optional
thread: cup
covers: [cup_r4, cup_cut]
status: neu
---

# Cup, die Bubble und der Cut

## Kurzfassung
Letzte Runde, die Bubble: Kann Rowan noch in die Top 8, ist das sein Spiel. Um drei liest Zeynep die Ergebnisse von unten nach oben vor; die Setzkarte.

## Festgelegt
- Duell `cup_r4`. 4 Siege = Setzplatz 2 (statt Ashton fällt raus), 3 Siege = Setzplatz 8, sonst draußen (`vars.cup_seed`).
- Setzliste: Georgie, Gideon, Magnus, Inya, Eberhart, Fiona, Noor, Ashton. Georgie 4–0; Fiona gewinnt ihr drittes (3–1). Sammys „Two and two“ entfällt, wenn er Rowans Gegner war.

## Ton
Bang, dann Erlösung oder freundliche Enttäuschung.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1799 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `cup_r4` — 55h-freshman-cup.js:625 · ~1378 Wörter
- `cup_cut` — 55h-freshman-cup.js:666 · ~421 Wörter

**Auslöser:**
- Ereignis `cup_r4` → `cup_r4`, Tag 19 13:00–16:00
- Ereignis `cup_cut` → `cup_cut`, Tag 19 13:30–17:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `cup_rana_seen` ← `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“); `cup_watch` (Tag 19, „Cup von außen“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt leona kennen (Leona Helical) — wenn V(s)["cup_o" + r] === id (`cup_r4`)
- Rowan erfährt leona_deck („Plays Borrowed Brilliance (Enigma and Lilly: plays your cards).“) — wenn V(s)["cup_o" + r] === id (`cup_r4`)
- Affection leona +1 (A proper Cup game) — wenn V(s)["cup_o" + r] === id › Sieg (`cup_r4`)
- Notiz leona: „Lost to Rowan in round four of the Freshman Cup.“ — wenn V(s)["cup_o" + r] === id › Sieg (`cup_r4`)
- Affection leona +1 (A proper Cup game) — wenn V(s)["cup_o" + r] === id › Niederlage (`cup_r4`)
- Notiz leona: „Beat Rowan in round four of the Freshman Cup.“ — wenn V(s)["cup_o" + r] === id › Niederlage (`cup_r4`)
- leona bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn V(s)["cup_o" + r] === id (`cup_r4`)
- lernt sammy kennen (Sammy Counts) — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id (`cup_r4`)
- Rowan erfährt sammy_deck („Plays Denied (counter control, Natas).“), sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“) — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id (`cup_r4`)
- Affection sammy +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Sieg (`cup_r4`)
- Notiz sammy: „Lost to Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Sieg (`cup_r4`)
- Affection sammy +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Niederlage (`cup_r4`)
- Notiz sammy: „Beat Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › Niederlage (`cup_r4`)
- sammy bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id (`cup_r4`)
- lernt trixie kennen (Trixie Hollis) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id (`cup_r4`)
- Rowan erfährt trixie_deck („Plays Bzzz-BOOM (Bomblebees).“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id (`cup_r4`)
- Affection trixie +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › S… (`cup_r4`)
- Notiz trixie: „Lost to Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › S… (`cup_r4`)
- Affection trixie +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › N… (`cup_r4`)
- Notiz trixie: „Beat Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id › N… (`cup_r4`)
- trixie bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn V(s)["cup_o" + r] === id (`cup_r4`)
- lernt mikoto kennen (Mikoto Yamaguchi) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Rowan erfährt mikoto_deck („Plays Tiny Bone Friends (Skeletons: healers and mages).“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Affection mikoto +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Notiz mikoto: „Lost to Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Notiz mikoto: „Beat Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- mikoto bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- lernt noor kennen (Noor Al-Sayed) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Rowan erfährt noor_deck („Plays Countdown (Doom Clock).“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Affection noor +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Notiz noor: „Lost to Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Notiz noor: „Beat Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- noor bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- lernt eberhart kennen (Eberhart von Düsterwald) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Rowan erfährt eberhart_deck („Plays Iron Parade (Fighting, Toras).“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Affection eberhart +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Notiz eberhart: „Lost to Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Notiz eberhart: „Beat Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- eberhart bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- lernt hedda kennen (Hedda Njord) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Rowan erfährt hedda_deck („Plays Elven Vanguard (Elven).“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Affection hedda +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Notiz hedda: „Lost to Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Notiz hedda: „Beat Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- hedda bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- lernt tobias kennen (Tobias Crowe) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Rowan erfährt tobias_deck („Plays Smash and Grab (Andras, with Sid).“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Affection tobias +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Notiz tobias: „Lost to Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Notiz tobias: „Beat Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- tobias bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- lernt gideon kennen (Gideon Pryce) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Rowan erfährt gideon_deck („Plays Guardians of the Treasure Cave (Guardian Beasts).“), gideon_x_no_handshake („He never shakes hands before a game.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Affection gideon +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Notiz gideon: „Lost to Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Notiz gideon: „Beat Rowan in round four of the Freshman Cup.“ — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- gideon bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- lernt magnus kennen (Magnus Prospero) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Rowan erfährt magnus_deck („Plays This Week: … (a different Starter or Structure Deck every week or two, from the lis…“), magnus_x_no_loved_deck („He plays the best list of the week, never a deck he loves: "love has a win rate, and it i…“) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- Affection magnus +1 (A proper Cup game) — wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === … (`cup_r4`)
- … und 24 weitere

**Figuren (Anzahl Redezeilen):** eberhart (4), nathan (4), sammy (4), ashton (3), gideon (3), hedda (3), leona (3), magnus (3), mikoto (3), noor (3), tobias (3), trixie (3), tomi (3), hana (1), fiona (0), georgie (0), rox (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
