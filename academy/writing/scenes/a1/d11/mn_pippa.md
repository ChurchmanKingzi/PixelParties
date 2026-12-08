---
id: mn_pippa
title: TODO
day: 11
time: "19:00"
block: 
strand: spine
duty: optional
covers: [mn_p_pippa, mn_dark_pippa, mn_walk_pippa]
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

**Code-Szenen** (3, zusammen ~651 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_p_pippa` — 54-movie-night.js:260 · ~158 Wörter
- `mn_dark_pippa` — 54-movie-night.js:684 · ~372 Wörter
- `mn_walk_pippa` — 54-movie-night.js:886 · ~121 Wörter

**Auslöser:**
- Platz `student_lounge` (pippa) → `mn_p_pippa`
- aufgerufen von `mn_film` in `mn_film` (Tag 11)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `tod_kissed_pippa` ← `tod_night` (Tag 3) [Option „"Dare."“ › Option „Kiss Pippa on the cheek.“ › wenn TOD_AFF(s…]
- `tod_named_pippa` ← `tod_night` (Tag 3) [Option „"Truth."“ › Option „"Pippa."“ › wenn TOD_AFF(s, id) >= 20]
- `tod_pippa_photo` ← `tod_night` (Tag 3) [Option „Towards Pippa.“ › wenn !tod_asked_pippa && !tod_dared_pippa ›…]
- weiß `pippa_x_golden_hour_date` („Rowan said yes to golden hour with her, at six; she has cleaned the l…“) ← Freetime pippa [wenn !!(s.flags || {})[k]]

**Entscheidungen des Spielers:**
- `mn_p_pippa` Auswahl [Option „Sit by the wall with Pippa.“ › wenn !SEAT(s)]
  - „Settle in and wait for the lights.“
  - „Stretch your legs till the lights go down.“
- `mn_p_pippa` Auswahl
  - „Sit by the wall with Pippa.“ (nur wenn !SEAT(s)) → $mn_seat = "pippa"
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „"See you after."“ (nur wenn !!SEAT(s))
  - „Look around a bit first.“ (nur wenn !SEAT(s))
- `mn_p_pippa` Auswahl
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „Stretch your legs a minute.“
- `mn_dark_pippa` Auswahl
  - „"Go on."“ → Pippa-Foto „Rowan's face lit by a pirate film, a four-second exposure i…“; Rowan erfährt pippa_x_develops_film („She shoots on film, and nobody sees a picture until it is developed a week later, not eve…“); Affection pippa +1 (Kept still for her); +mn_pippa_s…
  - „"Only if I get to take one of you."“ (nur wenn AF(s, "pippa") >= 5 || !!tod_named_pippa || !!tod_kissed_pippa || KNOWS(s, "pippa_x_golden_hour_date") || !!tod_pippa_p…) → Pippa-Foto „Pippa in the light of the screen at movie night, taken by R…“; Rowan erfährt pippa_3 („She never appears in her own photographs.“), pippa_like_2 („Someone taking her camera and photographing her“); Affection pippa +3 (Took her picture, for once); …
  - „"No pictures. Just watch the film."“ → Rowan erfährt pippa_x_asks_first („She always asks before she takes someone's photograph.“)
  - „"Is your roommate seeing anyone, by the way?"“ (nur wenn !!s.flags["met_" + id]) → Affection pippa -2 (Asked her about her roommate); Rowan erfährt pippa_dislike_1 („Being asked to introduce him to a prettier friend“); pippa erfährt von Rowan rowan_x_asked_about_victoria („Sitting next to Pippa at movie night, he asked her whether her roomm…

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +mn_pippa_seen (`mn_p_pippa`)
- lernt pippa kennen (Pippa Lund) (`mn_p_pippa`)
- Rowan erfährt pippa_dislike_2 („People who pose“) (`mn_p_pippa`)
- Rowan erfährt pippa_dislike_6 („Flash used without asking“), pippa_x_long_exposure („In the dark she takes four-second exposures by the light of a screen, breathing out and c…“) (`mn_dark_pippa`)
- Rowan erfährt pippa_x_asks_first („She always asks before she takes someone's photograph.“) (`mn_dark_pippa`)
- Rowan erfährt pippa_x_show_first („She shows people their photographs before anybody else sees them, a rule she made herself.“) — wenn !!mn_pippa_shot_by_rowan (`mn_walk_pippa`)

**Figuren (Anzahl Redezeilen):** pippa (18)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
