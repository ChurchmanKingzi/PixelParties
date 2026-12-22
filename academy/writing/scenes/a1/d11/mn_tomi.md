---
id: mn_tomi
title: Neben Tomi im Kino
day: 11
time: "19:05"
block: Movie Night
strand: character
duty: branch
thread: movie-night
covers: [mn_p_tomi, mn_dark_tomi, mn_walk_tomi]
status: ok
---

# Neben Tomi im Kino

## Kurzfassung
Tomi verkauft an der Tür Popcorn „friend price“ und macht ein Buch darauf, wann Marit zum Schweigen gebracht wird. Sitzt Rowan bei ihm, drückt Tomi ihm die Geldkassette in den Schoß, während er Tüten verteilt; danach redet er über den Wert von Piratengold, vertraut Rowan bei genug Nähe an, dass er jeden zweiten Freitag Geld an seine Großmutter schickt, oder verstummt, wenn Rowan ihn Gauner nennt.

## Festgelegt
- Gespräch `mn_p_tomi` (ab 19:05): bekannt „Wildcard. Popcorn.“; unbekannt „Tomás Reyes. Tomi. Popcorn, information, a fair price on both.“ (`met_tomi`). Das Popcorn macht „a man in the Mess“ (`tomi_x_movie_popcorn`).
- Popcorn (2 SC): „Friend price. Which is the same as the price.“ → `mn_popcorn`, `tomi_habit` (wirkt in `mn_inya`).
- Wettbuch (`tomi_2`): „Before the ship clears the harbor: two to one. After: you put ten, you get fifteen back.“ Ten on before (`mn_bet` = 1) / after (= 2) mit `tomi_x_honest_book` („both sides“), oder „I'll just watch.“ (`mn_bet` = 0). Abrechnung in `mn_film`.
- Im Dunkeln (`mn_dark_tomi`): er lässt Rowan die Kassette halten, zählt nach, „All there. … I count anyway. That's not about you.“ → Tomi +1, Tomi weiß `rowan_x_held_tomis_tin`, `mn_tomi_tin`. Die Schatztruhe „Paint on washers … a forty-percent chest“.
- „What's it really worth?“ → „It's ballast. They're going to drown rich.“ Tomi +1, `tomi_like_8`, `tomi_x_prices_happen`.
- „Who's all this for, Tomi?“ (Aff ≥ 4 oder `tomi_x_ground_floor`) → „Tomorrow's a post Friday. Every second Friday, a money order goes to my gran. Harbor counter, after class, before Cati's lot shuts it.“ (`tomi_6`, Notiz, +2, `mn_tomi_gran`); mit `tomi_x_ground_floor` nennt Rowan die Erdgeschosswohnung, Tomi nickt nur. Tag 12 ist also ein Post-Freitag.
- „Friend price, crook price. Same thing?“ → „Crooks don't write it down. … Both sides.“ Tomi −1, `tomi_dislike_1`, Tomi weiß `rowan_x_called_tomi_crook`, `mn_tomi_crook`; er schweigt bis zum Licht und auf dem Heimweg.
- Heimweg zu den Commons: „Thirty-one bags. … The Mess man gets a third. I get a third.“; mit `mn_tomi_gran` „That's not public. Public, I price. That, I don't.“ (`tomi_x_public_only`). Tomi wohnt in Bungalow 5: „Night, Wildcard. … You hold a tin all right.“
- Buch-Frage mit `nm_bet_inya`: „You took Bell at evens at the rings and walked off with twenty. I remember who's lucky.“ … „I adjust.“ (O-030).

## Ton
Geschäftsmäßig trocken mit einem warmen Kern; Tomi trägt die Szene mit Buchhalter-Sätzen, das Vertrauen zeigt sich in der Kassette.

## Offene Fäden
- Tomis Geldanweisungen an die Großmutter (jeden zweiten Freitag, Hafenschalter 08:30) und die Erdgeschosswohnung.
- Nach `mn_tomi_crook` ist Tomi kühl zu Rowan.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~668 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_p_tomi` — 54-movie-night.js:298 · ~228 Wörter
- `mn_dark_tomi` — 54-movie-night.js:805 · ~324 Wörter
- `mn_walk_tomi` — 54-movie-night.js:1017 · ~116 Wörter

**Auslöser:**
- Platz `student_lounge` (tomi) → `mn_p_tomi`
- aufgerufen von `mn_film` in `mn_film` (Tag 11, „Der Piratenfilm“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `mn_film_done` ← `mn_arrive` (Tag 11, „Ankunft in der Lounge“) [wenn s.minutes >= 1290]
- `nm_bet_inya` ← `nm_band` (Tag 6, „Blaskapelle und Ringwerfen“) [Option „Put ten Smug Coins on Inya.“ › wenn (s.coins || 0) >= 10]
- weiß `tomi_x_ground_floor` („He is working toward a ground-floor flat for somebody who has climbed…“) ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (d…]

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
- +mn_tomi_seen — wenn nicht !!mn_tomi_seen (`mn_p_tomi`)
- lernt tomi kennen (Tomás Reyes) — wenn nicht !!mn_tomi_seen (`mn_p_tomi`)
- Rowan erfährt tomi_x_movie_popcorn („He sells popcorn at movie night that he did not make, at friend price, and counts the tak…“) — wenn nicht !!mn_tomi_seen (`mn_p_tomi`)
- Affection tomi +1 (Held the tin) (`mn_dark_tomi`)
- tomi erfährt von Rowan rowan_x_held_tomis_tin („He held Tomi's cash tin in the dark at movie night and gave it back untouched.“) (`mn_dark_tomi`)
- +mn_tomi_tin (`mn_dark_tomi`)
- Rowan erfährt tomi_x_public_only („He only prices what is public; what you tell him yourself is inventory he will not trade …“) — wenn !!mn_tomi_gran (`mn_walk_tomi`)

**Figuren (Anzahl Redezeilen):** tomi (19)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `mn_popcorn` → `mn_inya` (Tag 11, „Neben Inya im Kino“)
<!-- GEN:END -->
