---
id: mn_arrive
title: Ankunft in der Lounge
day: 11
time: "19:00"
block: Movie Night
strand: spine
duty: skippable
thread: movie-night
covers: [mn_arrive]
status: ok
---

# Ankunft in der Lounge

## Kurzfassung
Rowan betritt am Donnerstagabend die umgeräumte Student Lounge. Je nach Uhrzeit hilft er Bex mit der störrischen Leinwand (vor 19:30), sieht sich bei der Platzwahl um (19:30–19:59), schleicht in den laufenden Film und setzt sich hinten hin (ab 20:00) oder erwischt nur noch das Ende (ab 21:30).

## Festgelegt
- Auf jedem Pfad: Sofas zur Wand gedreht, Arcade-Automaten aus, Jalousien zu und abgeklebt. Hinten auf dem niedrigen Tisch Bex' Projektor „the size of a suitcase“; an der Tür Tomi mit Popcornkarton und Geldkassette („POPCORN … FRIEND PRICE“). Die Zugleinwand hängt schief „like a ship“. Setzt `mn_arrived`.
- Früh (vor 19:30, `mn_early`): Bex auf einem Stuhl kämpft mit der Leinwand („BREAKING. Local screen refuses to cooperate.“, `bex_habit`). Rowan hilft (Trick: ganz durchziehen, einen Klick zurück) → `mn_screen_helped`, Bex +1, Bex weiß `rowan_x_fixed_screen`; Rowan weiß `bex_1`, `bex_x_projector`. Oder er fragt nach den Sitzzeiten. In beiden Fällen stellt Bex sich vor, falls unbekannt (`met_bex`, Bex Calloway, The Top Deck).
- Platzwahl-Zeit (19:30–19:59): nur Rundblick; „Where I sit is the whole decision tonight, apparently.“
- Zu spät (ab 20:00, `mn_late`): Platz nur noch am Projektortisch (bei Bex), an der Tür (bei Tomi) oder allein hinten (`mn_seat`). Marits Erzählnummer und die Kissenwahl entfallen dann.
- Ganz zu spät (ab 21:30, `mn_tail`): nur noch das Ende, „THE END“ in geschwungenen Buchstaben; Bex: „Oh, you came for the credits. Respect. Two weeks, same time.“ Setzt `mn_film_done` (aber nicht `mn_attended`).

## Ton
Gemütlich-chaotisch, leise komisch (Leinwand, die schmollt); Bex trägt den frühen Teil mit Nachrichtensprecher-Schlagzeilen.

## Offene Fäden
- Bex: „Two weeks, same time.“ — die nächste Movie Night ist ausdrücklich in zwei Wochen angekündigt (Bibel: movie_night_2 an Tag 25, zugleich Cas' Geburtstag; Cas sucht den Film aus).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~672 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_arrive` — 54-movie-night.js:120 · ~672 Wörter

**Auslöser:**
- Ereignis `mn_enter` → `mn_arrive`, Tag 11 19:00–21:50

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht s.minutes >= 1290 › wenn nicht s.minutes >= 1200 › wenn s.minutes < 1170]
  - „Hold the chair and take the cord.“ → lernt bex kennen (Bex Calloway); Rowan erfährt bex_1 („She runs the campus stream 'The Top Deck' and half the island watches it nightly.“), bex_x_projector („She runs the old projector at movie night herself and can rethread a jammed reel in the d…“); Affecti…
  - „"Seats from half past, the flyer said?"“ → lernt bex kennen (Bex Calloway); Rowan erfährt bex_x_projector („She runs the old projector at movie night herself and can rethread a jammed reel in the d…“)
- Auswahl [wenn nicht s.minutes >= 1290 › wenn s.minutes >= 1200]
  - „The back sofa. There's a black glove on the cushion next to Fiona.“ (nur wenn !!(STORY.romance && STORY.romance.route(s) === id)) → $mn_seat = "fiona"
  - „Sit on the edge of the projector table.“ → $mn_seat = "bex"
  - „Sit by the door, next to the popcorn.“ → $mn_seat = "tomi"
  - „Take the floor at the back, on your own.“ → $mn_seat = "alone"

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +mn_arrived
- +mn_early — wenn nicht s.minutes >= 1290 › wenn nicht s.minutes >= 1200 › wenn s.minutes < 1170
- Rowan erfährt bex_habit („'BREAKING:' before a piece of gossip“) — wenn nicht s.minutes >= 1290 › wenn nicht s.minutes >= 1200 › wenn s.minutes < 1170
- +mn_late — wenn nicht s.minutes >= 1290 › wenn s.minutes >= 1200
- +mn_tail — wenn s.minutes >= 1290
- +mn_film_done — wenn s.minutes >= 1290

**Figuren (Anzahl Redezeilen):** bex (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `mn_arrived` → `mn_film` (Tag 11, „Der Piratenfilm“)
- `mn_late` → `mn_film` (Tag 11, „Der Piratenfilm“)
- `mn_film_done` → `mn_tomi` (Tag 11, „Neben Tomi im Kino“), `mn_film` (Tag 11, „Der Piratenfilm“), Logik in 54-movie-night.js
<!-- GEN:END -->
