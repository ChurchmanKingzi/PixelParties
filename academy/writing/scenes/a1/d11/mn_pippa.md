---
id: mn_pippa
title: Neben Pippa im Kino
day: 11
time: "19:30"
block: Movie Night
strand: character
duty: branch
thread: movie-night
covers: [mn_p_pippa, mn_dark_pippa, mn_walk_pippa]
status: ok
---

# Neben Pippa im Kino

## Kurzfassung
Pippa sitzt an der Wand, weil man von dort im Licht der Leinwand die Gesichter sieht. Im Dunkeln fragt sie, ob sie Rowan mit vier Sekunden Belichtung fotografieren darf; er sagt ja, dreht den Spieß um und fotografiert sie mit ihrer eigenen Kamera, lehnt ab oder fragt nach ihrer Mitbewohnerin Victoria.

## Festgelegt
- Gespräch `mn_p_pippa` (ab 19:30): unbekannt „Pippa. Rare Hall. Photo club. Hello.“ (`met_pippa`, Pippa Lund). Nach Nennung/Kuss bei Truth or Dare (`tod_named_pippa`/`tod_kissed_pippa`), aber ohne Pippa-Route, ist sie „completely normal about you. Completely.“; mit Route: „Six days since the mixer, and she still goes pink“, sie rückt, bevor Rowan fragt. „Nobody poses in the dark.“ (`pippa_dislike_2`). Mit `met_georgie`: Georgie wollte mit, aber im Tower ist um acht Licht aus; Pippa hat ihr den ganzen Film für morgen versprochen, „In order. She'll check.“
- Im Dunkeln: kein Blitz, „Not ever without asking“; vier Sekunden ausatmen und halten (`pippa_dislike_6`, `pippa_x_long_exposure`, `pippa_x_asks_first`).
- „Go on.“ → Foto `mn_rowan_screen` (Rowans Gesicht im Leinwandlicht), Pippa +1, `pippa_x_develops_film`, `mn_pippa_shot_rowan`; „A week. Then you'll see.“
- „Only if I get to take one of you.“ (Aff ≥ 5, ToD-Nennung/Kuss/Foto oder `pippa_x_golden_hour_date`) → sie gibt ihm ihre Kamera: Foto `mn_pippa_screen`, „I'm never in my own pictures.“ Hat Rowan sie schon fotografiert (`pippa_photographed`, `tod_pippa_photo`, `date_pippa_photo`): „Of me? Again? You're making a habit of it.“ / „That's another one. I'm going to have to start a box for them.“ Pippa +3, `pippa_3`, `pippa_like_2`, Pippa weiß `rowan_x_mn_photographed_pippa`, `mn_pippa_shot_by_rowan`; auf dem Heimweg: sie entwickelt es zuerst und zeigt es ihm vor allen anderen (`pippa_x_show_first`).
- „No pictures.“ → keine Kränkung, nur `pippa_x_asks_first`.
- „Is your roommate seeing anyone?“ (nur wenn Pippa bekannt) → Pippa −2 (auf der Pippa-Route −5; nach dem Date mit dem Rückbezug auf ihre Angst von der Düne), `pippa_dislike_1`, Pippa weiß `rowan_x_asked_about_victoria`, `mn_pippa_victoria`; ihre Mitbewohnerin heißt Victoria; „I'll ask Victoria for you.“ (sie flieht die Stufen hinauf).
- Heimweg bis zum Quad/Rare Hall; danach Rowan am Haupttor.

## Ton
Schüchtern, warm, leise komisch (Pippa verheddert sich in ihren Sätzen); der Victoria-Zweig ist eine kleine, still geschluckte Kränkung.

## Offene Fäden
- Die Fotos „in a week“ zeigt Pippa in der Dunkelkammer an Tag 18 (`pippa_darkroom`), aber nur, wenn Rowan dort ist (Pippa-Route oder `talk_pippa_darkroom`); für alle anderen ist das Versprechen offen.
- Mit `mn_pippa_victoria` hat Pippa versprochen, Victoria zu fragen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~785 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_p_pippa` — 54-movie-night.js:269 · ~211 Wörter
- `mn_dark_pippa` — 54-movie-night.js:747 · ~453 Wörter
- `mn_walk_pippa` — 54-movie-night.js:1003 · ~121 Wörter

**Auslöser:**
- Platz `student_lounge` (pippa) → `mn_p_pippa`
- aufgerufen von `mn_film` in `mn_film` (Tag 11, „Der Piratenfilm“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `tod_kissed_pippa` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Kiss Pippa on the cheek.“ › wenn TOD_AFF(s…]
- `tod_named_pippa` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Pippa."“ › wenn TOD_AFF(s, id) >= 20]
- `date_after_done` ← `date_after` (Tag 5, „Nach dem Feuer mit dem Date (Verteiler)“)
- `date_pippa_photo` ← `date_pippa` (Tag 5, „Das Date mit Pippa“) [Option „Hold out your hand for the camera. "Your turn."“]
- `pippa_photographed` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `pippa_golden_hour` (Tag 4, „Golden Hour mit Pippa“) [Option „Hold out your hand for the camera.“]; Freetime pippa [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]; System 96-church.js [wenn HELPER(s) === "pippa" && V(s, "tut_h_pippa") === 3 && !tut_pippa…]; +1
- `tod_pippa_photo` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Pippa.“ › wenn !tod_asked_pippa && !tod_dared_pippa › …]
- weiß `pippa_x_golden_hour_date` („Rowan said yes to golden hour with her, at six; she has cleaned the l…“) ← Freetime pippa [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]

**Entscheidungen des Spielers:**
- `mn_p_pippa` Auswahl [wenn nicht SEAT(s) === "pippa" › Option „Sit by the wall with Pippa.“ › wenn !SEAT(s)]
  - „Settle in and wait for the lights.“
  - „Stretch your legs till the lights go down.“
- `mn_p_pippa` Auswahl [wenn nicht SEAT(s) === "pippa"]
  - „Sit by the wall with Pippa.“ (nur wenn !SEAT(s)) → $mn_seat = "pippa"
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „"See you after."“ (nur wenn !!SEAT(s))
  - „Look around a bit first.“ (nur wenn !SEAT(s))
- `mn_p_pippa` Auswahl [wenn SEAT(s) === "pippa"]
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „Stretch your legs a minute.“
- `mn_dark_pippa` Auswahl
  - „"Go on."“ → Pippa-Foto „Rowan's face lit by a pirate film, a four-second exposure i…“; Rowan erfährt pippa_x_develops_film („She shoots on film, and nobody sees a picture until it is developed a week later, not eve…“); Affection pippa +1 (Kept still for her); +mn_pippa_s…
  - „"Only if I get to take one of you."“ (nur wenn AF(s, "pippa") >= 5 || !!tod_named_pippa || !!tod_kissed_pippa || KNOWS(s, "pippa_x_golden_hour_date") || !!tod_pippa_p…) → Pippa-Foto „Pippa in the light of the screen at movie night, taken by R…“; Rowan erfährt pippa_3 („She never appears in her own photographs.“), pippa_like_2 („Someone taking her camera and photographing her“); Affection pippa +3 (Took her picture, for once); …
  - „"No pictures. Just watch the film."“ → Rowan erfährt pippa_x_asks_first („She always asks before she takes someone's photograph.“)
  - „"Is your roommate seeing anyone, by the way?"“ (nur wenn !!s.flags["met_" + id]) → Rowan erfährt pippa_dislike_1 („Being asked to introduce him to a prettier friend“); pippa erfährt von Rowan rowan_x_asked_about_victoria („Sitting next to Pippa at movie night, he asked her whether her roommate Victoria was seei…“); +mn_pippa_victoria

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +mn_pippa_seen — wenn nicht !!mn_pippa_seen (`mn_p_pippa`)
- lernt pippa kennen (Pippa Lund) — wenn nicht !!mn_pippa_seen (`mn_p_pippa`)
- Rowan erfährt pippa_dislike_2 („People who pose“) — wenn nicht !!mn_pippa_seen (`mn_p_pippa`)
- Rowan erfährt pippa_dislike_6 („Flash used without asking“), pippa_x_long_exposure („In the dark she takes four-second exposures by the light of a screen, breathing out and c…“) (`mn_dark_pippa`)
- Rowan erfährt pippa_x_asks_first („She always asks before she takes someone's photograph.“) (`mn_dark_pippa`)
- Rowan erfährt pippa_x_show_first („She shows people their photographs before anybody else sees them, a rule she made herself.“) — wenn !!mn_pippa_shot_by_rowan (`mn_walk_pippa`)

**Figuren (Anzahl Redezeilen):** pippa (21)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `mn_pippa_shot_rowan` → `pippa_darkroom` (Tag 18, „Die Dunkelkammer“)
- `mn_pippa_shot_by_rowan` → `pippa_darkroom` (Tag 18, „Die Dunkelkammer“), Logik in 96-church.js, Logik in 96-lanes.js
<!-- GEN:END -->
