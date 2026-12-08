---
id: mn_tomi
title: TODO
day: 11
time: "19:00"
block: 
strand: spine
duty: optional
covers: [mn_p_tomi, mn_dark_tomi, mn_walk_tomi]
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

**Code-Szenen** (3, zusammen ~644 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_p_tomi` — 54-movie-night.js:286 · ~205 Wörter
- `mn_dark_tomi` — 54-movie-night.js:738 · ~323 Wörter
- `mn_walk_tomi` — 54-movie-night.js:900 · ~116 Wörter

**Auslöser:**
- Platz `student_lounge` (tomi) → `mn_p_tomi`
- aufgerufen von `mn_film` in `mn_film` (Tag 11)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `mn_film_done` ← `mn_arrive` (Tag 11)
- weiß `tomi_x_ground_floor` („He is working toward a ground-floor flat for somebody who has climbed…“) ← `meet_tomi` (Tag 1) [Option „"From a flea-market stall to a bag of binders. What was the b…]

**Entscheidungen des Spielers:**
- `mn_p_tomi` Auswahl [Option „"What are you running a book on tonight?"“ › wenn s.vars.mn_bet == null && !mn_fi…]
  - „Ten on "before".“ (nur wenn (s.coins || 0) >= 10) → $mn_bet = 1; Rowan erfährt tomi_x_honest_book („He keeps his book honest: written down, both sides, paid at the dock.“)
  - „Ten on "after".“ (nur wenn (s.coins || 0) >= 10) → $mn_bet = 2; Rowan erfährt tomi_x_honest_book („He keeps his book honest: written down, both sides, paid at the dock.“)
  - „"I'll just watch."“ → $mn_bet = 0
- `mn_p_tomi` Auswahl [Option „Sit by the door with Tomi.“ › wenn !SEAT(s)]
  - „Settle in and wait for the lights.“
  - „Stretch your legs till the lights go down.“
- `mn_p_tomi` Auswahl
  - „Buy a bag of popcorn. (2 coins)“ (nur wenn !mn_popcorn && (s.coins || 0) >= 2) → Rowan erfährt tomi_habit („'Friend price' — which is the same as the price“); +mn_popcorn
  - „"What are you running a book on tonight?"“ (nur wenn s.vars.mn_bet == null && !mn_film_done) → Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“)
  - „Sit by the door with Tomi.“ (nur wenn !SEAT(s)) → $mn_seat = "tomi"
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „"Later."“
- `mn_dark_tomi` Auswahl
  - „"What's it really worth, then?"“ → Rowan erfährt tomi_like_8 („Being asked what something is 'really' worth“), tomi_x_prices_happen („To him a price is not a thing that is but a thing that happened; he keeps his prices in p…“); Affection tomi +1 (Asked what it was really worth)
  - „"Who's all this for, Tomi? The tin."“ (nur wenn AF(s, "tomi") >= 4 || KNOWS(s, "tomi_x_ground_floor")) → Rowan erfährt tomi_6 („He sends a money order to his grandmother every second Friday.“); Notiz tomi: „Every second Friday he sends a money order to his grandmother from the harbor post counte…“; Affection tomi +2 (Asked, and listened); +mn_tomi_gran
  - „"Friend price, crook price. Same thing?"“ → Affection tomi -1 (Called him a crook); Rowan erfährt tomi_dislike_1 („Being called a crook“); tomi erfährt von Rowan rowan_x_called_tomi_crook („He joked at movie night that Tomi's friend price was a crook's price.“); +mn_tomi_crook

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +mn_tomi_seen (`mn_p_tomi`)
- lernt tomi kennen (Tomás Reyes) (`mn_p_tomi`)
- Rowan erfährt tomi_x_movie_popcorn („He sells popcorn at movie night that he did not make, at friend price, and counts the tak…“) (`mn_p_tomi`)
- Affection tomi +1 (Held the tin) (`mn_dark_tomi`)
- tomi erfährt von Rowan rowan_x_held_tomis_tin („He held Tomi's cash tin in the dark at movie night and gave it back untouched.“) (`mn_dark_tomi`)
- +mn_tomi_tin (`mn_dark_tomi`)
- Rowan erfährt tomi_x_public_only („He only prices what is public; what you tell him yourself is inventory he will not trade …“) — wenn !!mn_tomi_gran (`mn_walk_tomi`)

**Figuren (Anzahl Redezeilen):** tomi (18)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `mn_popcorn` → `mn_inya` (Tag 11)
<!-- GEN:END -->
