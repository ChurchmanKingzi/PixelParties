---
id: mn_fiona
title: Neben Fiona im Kino
day: 11
time: "19:30"
block: Movie Night
strand: character
duty: branch
thread: movie-night
covers: [mn_p_fiona, mn_dark_fiona, mn_walk_fiona]
status: ok
---

# Neben Fiona im Kino

## Kurzfassung
Nur auf der Fiona-Route: Fiona hält Rowan auf dem hintersten Sofa mit einem schwarzen Handschuh den Platz frei. Im Dunkeln benotet sie Filmtode, bis ein Seebegräbnis kommt und sie zum ersten Mal über das Handwerk ihrer Familie redet. Auf dem Heimweg rutscht ihr die echte Stimme heraus, wegen eines Papageis.

## Festgelegt
- Ab 19:45 auf dem hinteren Sofa, auch ohne `sf_stage` 2 (dann ohne Sammy). „That place is taken. … By you. I had hoped the glove was clear.“ Sammy (ab `sf_stage` 2) sitzt auf der Armlehne und verspricht, nur den Mantel des Schurken anzusehen. `vars.mn_seat = "fiona"`.
- Im Dunkeln: Noten bis zehn („Six. The knees were honest.“). Beim Begräbnis des Maats: „They have left his boots on. … It is for whoever has to stand there and watch.“ Der Tote atmet; „Eight. For the boy.“
- „What would you have done for him?“ → sie antwortet immer schneller und eine Oktave höher (Hemd, Haare, Taschen leeren, „you give it to the boy“), dann zurück in die Gruft; Fiona +2, `fiona_like_5`, `fiona_x_real_voice`, `mn_fiona_asked`.
- Hand hinlegen, wo der Handschuh lag → sie zieht den eigenen Handschuh aus und legt ihre Hand hinein, „It is dark. Nobody can be held responsible for anything.“; Fiona +2, `mn_fiona_hand`.
- „It's only a film, Fiona.“ → „And that is only a sheet.“; Fiona −1, `fiona_dislike_3`, `mn_fiona_film`; auf dem Heimweg erklärt sie es ihm und nimmt den Arm wieder.
- Heimweg bis Bungalow 4: „But the PARROT!“ / „The parrot was adequate.“ (`fiona_6`). Nichts dazu sagen: +1, `fiona_like_6`. An der Stufe richtet sie ihm den Kragen; mit `date_kiss_fiona` ein kurzer Kuss. „The same pew in two weeks.“ Rowan steht danach an der Reihe.

## Ton
Trocken und zärtlich; die Komik kommt aus Fionas Ernst. Kein Omen: Es geht um ein Laken in einem schlechten Film.

## Offene Fäden
- „The same pew in two weeks“: der zweite Kinoabend mit ihr ist nicht erzählt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~999 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_p_fiona` — 54-movie-night.js:390 · ~224 Wörter
- `mn_dark_fiona` — 54-movie-night.js:910 · ~389 Wörter
- `mn_walk_fiona` — 54-movie-night.js:1049 · ~386 Wörter

**Auslöser:**
- aufgerufen von `mn_bg_sf` in `mn_background` (Tag 11, „Jun-ho, Mikoto, Fiona und Sammy im Publikum“)
- aufgerufen von `mn_film` in `mn_film` (Tag 11, „Der Piratenfilm“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `date_kiss_fiona` ← `date_fiona` (Tag 5, „Das Date mit Fiona“) [Option „Kiss her.“]

**Entscheidungen des Spielers:**
- `mn_p_fiona` Auswahl [wenn nicht SEAT(s) === "fiona" › Option „Sit down where the glove is.“ › wenn !SEAT(s)]
  - „Settle in and wait for the lights.“
  - „Stretch your legs till the lights go down.“
- `mn_p_fiona` Auswahl [wenn nicht SEAT(s) === "fiona"]
  - „Sit down where the glove is.“ (nur wenn !SEAT(s)) → $mn_seat = "fiona"
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „"See you after."“ (nur wenn !!SEAT(s))
  - „Look around a bit first.“ (nur wenn !SEAT(s))
- `mn_p_fiona` Auswahl [wenn SEAT(s) === "fiona"]
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „Stretch your legs a minute.“
- `mn_dark_fiona` Auswahl
  - „"What would you have done for him?"“ → Rowan erfährt fiona_like_5 („People who ask about the family trade without squeamishness“), fiona_x_real_voice („Her real voice is light, quick and an octave higher; the low, slow one is put on, and she…“); Notiz fiona: „At movie night they buried a man at se…
  - „Say nothing. Lay your hand on the sofa, palm up, where the glove was.“ → Notiz fiona: „Held Rowan's hand for most of a pirate film, on the grounds that it was dark.“; Affection fiona +2 (Held out his hand and waited); +mn_fiona_hand
  - „"It's only a film, Fiona."“ → Rowan erfährt fiona_dislike_3 („Squeamishness about death“); Affection fiona -1 (Told me it was only a film); +mn_fiona_film
- `mn_walk_fiona` Auswahl [wenn nicht !!mn_fiona_film]
  - „Say nothing about it.“ → Rowan erfährt fiona_like_6 („Being caught laughing and not teased for it“); Affection fiona +1 (Let the parrot pass)
  - „"It was a very good parrot."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +mn_fiona_seen — wenn nicht !!mn_fiona_seen (`mn_p_fiona`)
- Rowan erfährt fiona_like_3 („Dry humor, deadpan matched“) (`mn_dark_fiona`)
- Rowan erfährt fiona_6 („When she laughs properly her voice goes up an octave, and she clears her throat and prete…“) — wenn nicht !!mn_fiona_film (`mn_walk_fiona`)

**Figuren (Anzahl Redezeilen):** fiona (16), sammy (2), junho (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `fiona_6` („When she laughs properly her voice goes up an octave, and she clears …“) → Freetime fiona
<!-- GEN:END -->
