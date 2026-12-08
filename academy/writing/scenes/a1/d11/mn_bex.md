---
id: mn_bex
title: Neben Bex am Projektor
day: 11
time: "19:00"
block: Movie Night
strand: character
duty: branch
thread: movie-night
covers: [mn_p_bex, mn_dark_bex, mn_walk_bex]
status: ok
---

# Neben Bex am Projektor

## Kurzfassung
Bex betreut hinten am Tisch den alten Projektor. Wer sich zu ihr setzt, sieht „Film AND audience“: Rowan fragt nach ihrer Geschichte (und lässt sie nicht ausweichen), wirft sich mit ihr schnelle Filmzeilen zu (sie antwortet mit Anime-Referenzen) oder fragt, ob das in den Stream kommt. Danach trägt er ihr den Projektorkoffer bis Rare Hall.

## Festgelegt
- Gespräch `mn_p_bex` (ab 19:00): bekannt „Storm.“ (ihr Name für Rowan) und der Projektor „older than Astro Boy“; unbekannt „Bex Calloway. The Top Deck. I run the projector, because the last person who ran it made a reel into spaghetti.“ (`met_bex`, `bex_x_projector`). Sitz am Projektortisch im Luftzug des Lüfters.
- Wer bei Bex sitzt, hält beim Rollenriss automatisch die Taschenlampe (siehe `mn_film`).
- „And you? What's your story?“ → „I don't have a story. I have sources.“ Nicht nachgeben: bei Aff ≥ 7 „Nine houses. Six to seventeen. … That's not news. Don't make it news.“ (`bex_7`, `bex_8`, Notiz, +2); sonst „Off the record? … In the dark everybody's looking the same way, and nobody's looking at you.“ (`bex_x_likes_cinema_dark`, `bex_8`, +1). Beides `mn_bex_story`.
- Zeilen tauschen: Bex zitiert One Piece und „Ionioi Hetairoi“ (Fate/Zero, `bex_like_10`); evtl. fängt Eberhart oder Mikoto eine Referenz (Fremd-Referenz-System). Bex +1, `bex_like_2`, `bex_x_anime_refs`; jemand wirft ein Kissen nach ihnen.
- „Is any of this going on the stream?“ → „It's a film night, Storm. Not a scoop. … Some of it's just people.“ Bex −1, `bex_dislike_2`, `mn_bex_gossip`.
- Heimweg bis Rare Hall (Rowan trägt den Koffer, nicht die Rolle): ohne Gossip „Top Deck tomorrow, seven o'clock. I might do a segment on the reel. Without your name.“ und „See you, space cowboy.“; mit `mn_bex_story` „Off the record means off the record. … I'll trade you one, some time. A good one.“ (`bex_6`).

## Ton
Schnell, frech, popkulturell; Bex trägt die Szene mit Schlagzeilen-Witz, hinter dem kurz etwas Ungesagtes aufblitzt.

## Offene Fäden
- Bex schuldet Rowan „one, some time. A good one.“ (mit `mn_bex_story`); ihre neun Pflegestellen/Häuser sind angedeutet.
- Top-Deck-Sendung am Freitag, Tag 12, 19:00, evtl. mit einem Segment über die Rolle.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~610 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_p_bex` — 54-movie-night.js:325 · ~108 Wörter
- `mn_dark_bex` — 54-movie-night.js:785 · ~365 Wörter
- `mn_walk_bex` — 54-movie-night.js:914 · ~137 Wörter

**Auslöser:**
- Platz `student_lounge` (bex) → `mn_p_bex`
- aufgerufen von `mn_film` in `mn_film` (Tag 11, „Der Piratenfilm“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `bex_like_10` („Fate/Zero, her favorite anime of all time (she will defend Kiritsugu …“) ← Freetime bex

**Entscheidungen des Spielers:**
- `mn_p_bex` Auswahl [Option „Sit at the projector table with Bex.“ › wenn !SEAT(s)]
  - „Settle in and wait for the lights.“
  - „Stretch your legs till the lights go down.“
- `mn_p_bex` Auswahl
  - „Sit at the projector table with Bex.“ (nur wenn !SEAT(s)) → $mn_seat = "bex"
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „"Later."“
- `mn_dark_bex` Auswahl [Option „"And you? What's your story?"“]
  - „"Nice dodge. Try again."“ → Rowan erfährt bex_x_likes_cinema_dark („She likes the dark of a cinema: everybody is looking the same way, and nobody is looking …“), bex_8 („She has never broadcast a single thing about herself.“); Affection bex +1 (Didn't let her dodge); +mn_bex_story; Rowa…
  - „Let her have the dodge.“
- `mn_dark_bex` Auswahl
  - „"And you? What's your story?"“
  - „Trade lines about the film, fast.“ → Rowan erfährt bex_x_anime_refs („She makes anime references all the time, some famous and some very obscure, and does not …“); Rowan erfährt bex_x_anime_refs („She makes anime references all the time, some famous and some very obscure, and does not …“), bex_l…
  - „"Is any of this going on the stream?"“ → Affection bex -1 (Treated her like a gossip); Rowan erfährt bex_dislike_2 („Being called a gossip“); +mn_bex_gossip

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +mn_bex_seen (`mn_p_bex`)
- lernt bex kennen (Bex Calloway) (`mn_p_bex`)
- Rowan erfährt bex_x_projector („She runs the old projector at movie night herself and can rethread a jammed reel in the d…“) (`mn_p_bex`)
- Rowan erfährt bex_6 („She will hold a story back if you trade her a better one, and she keeps those bargains.“) — wenn !!mn_bex_story (`mn_walk_bex`)
- Rowan erfährt bex_x_anime_refs („She makes anime references all the time, some famous and some very obscure, and does not …“), bex_x_chat_gets_it („Her stream regulars catch every reference she makes, so she takes it for granted that som…“) — wenn !mn_bex_gossip (`mn_walk_bex`)

**Figuren (Anzahl Redezeilen):** bex (18), eberhart (0), mikoto (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
