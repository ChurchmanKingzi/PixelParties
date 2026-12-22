---
id: pippa_golden_hour
title: Golden Hour mit Pippa
day: 4
time: "17:40"
block: 
strand: side
duty: optional
thread: pippa
covers: [pippa_golden_hour]
status: neu
---

# Golden Hour mit Pippa

## Kurzfassung
Rowan löst das Truth-or-Dare-Versprechen ein: Pippa holt ihn am Commons Beach ab, und er fotografiert sie, einmal ist sie selbst im Bild. Georgie isst auf der untersten Strandstufe ihr Abendbrot, wo Pippa sie sehen kann, und wird danach von ihr zum Tower gebracht. Oder er lässt sie zuerst ihn fotografieren, und das Licht ist weg.

## Festgelegt
- Ereignis an tod_day+1 (Tag 4), 17:40–18:30, nur auf dem Campus; Flags `pippa_gh_done`, `pippa_photographed`; Foto `pippa_gh_by_rowan`.
- „Another day“ beendet es, Pippa −1 (kein Nachholtermin).
- Die ersten Zeilen richten sich danach, wie es am Feuer zwischen beiden stand (abgelehnt, offen, genannt/geküsst).
- Pippa fotografiert sich nie selbst; hier fotografiert Rowan sie.
- Georgie (Spielgestalter 9.12.2026: sichtbar neben Pippa) sitzt mit Sandwich auf der untersten Stufe („She skipped lunch for a library book“); unbekannt stellt Pippa sie vor (`met_georgie`, Georgie Santa). Beim Bild mit Pippa ruft sie „Pippa's in one.“ zum Plüschdrachen. Am Ende „Crusts?“, Pippa nimmt sie mit zum Abendessen im Tower; beide gehen ab. Georgie bleibt aus dem Romantischen heraus.

## Ton
Warm und flüchtig; das Licht ist die Uhr.

## Offene Fäden
- Nachholtermin nach „Another day“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~656 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pippa_golden_hour` — 42-truth-or-dare.js:2345 · ~656 Wörter

**Auslöser:**
- Ereignis `ev_pippa_golden_hour` → `pippa_golden_hour` 17:40–18:30
- Ereignis `ev_pippa_golden_hour2` → `pippa_golden_hour` 17:40–18:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_georgie` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn pg_from_pippa]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +11
- `pippa_photographed` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; Freetime pippa [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]; System 96-church.js [wenn HELPER(s) === "pippa" && V(s, "tut_h_pippa") === 3 && !tut_pippa…]; System 96-lanes.js
- `romance_declined_pippa` ← (Motor/Hülle oder nie gesetzt)
- `tod_pippa_photo` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Pippa.“ › wenn !tod_asked_pippa && !tod_dared_pippa › …]
- $pippa_gh_again ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Lead on."“
  - „"Can we do it another day?"“ (nur wenn !((s.vars && $pippa_gh_again) || 0)) → Affection pippa -1 (Put off golden hour); Notiz pippa: „Came to collect Rowan for golden hour, as he had promised at Truth or Dare. He asked for …“
  - „"Not today either. Sorry."“ (nur wenn ((s.vars && $pippa_gh_again) || 0) >= 1) → +pippa_gh_off; Affection pippa -1 (Put off golden hour twice); Notiz pippa: „Came back for the golden-hour picture he had put off. He put it off again. She photograph…“
- Auswahl
  - „Hold out your hand for the camera.“ → Pippa-Foto „Pippa at the edge of the wet sand at golden hour, laughing …“; +pippa_photographed; Affection pippa +2 (Kept the golden-hour promise); Notiz pippa: „Stood in the golden hour on the Commons Beach and let Rowan take her picture with her own…“
  - „"Actually, let me be in one first. For balance."“ → Pippa-Foto „Rowan on the Commons Beach at golden hour, the bungalow ste…“; Affection pippa -1 (Turned the camera back round); Notiz pippa: „Came to collect Rowan for golden hour; he had her take one of him first, and the light we…“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +pippa_gh_done
- lernt georgie kennen (Georgie Santa) — wenn !met_georgie
- Rowan erfährt pippa_2 („She has appointed herself Georgie Santa's big sister and checks she has eaten.“)

**Figuren (Anzahl Redezeilen):** pippa (16), georgie (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `pippa_gh_off` → Logik in 42-truth-or-dare.js
- `pippa_gh_done` → `date_pippa` (Tag 5, „Das Date mit Pippa“), Freetime pippa, Logik in 42-truth-or-dare.js
- weiß `pippa_2` („She has appointed herself Georgie Santa's big sister and checks she h…“) → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“)
- `pippa_photographed` → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `mn_pippa` (Tag 11, „Neben Pippa im Kino“), Logik in 52b-mixer-dance.js, Logik in 54-movie-night.js, Logik in 96-church.js, Logik in 96-lanes.js
<!-- GEN:END -->
