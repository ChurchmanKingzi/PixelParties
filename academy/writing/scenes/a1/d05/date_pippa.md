---
id: date_pippa
title: Das Date mit Pippa
day: 5
time: "16:15"
block: Nachmittag
strand: side
duty: branch
thread: romance
covers: [date_pippa, date_dance_pippa, date_after_pippa]
status: ok
---

# Das Date mit Pippa

## Kurzfassung
Pippa nimmt Rowan zur Golden Hour mit an die Tide Pools, wo die Felsen orange werden; er trägt den Reflektor und kann ihr die Kamera abnehmen, damit sie einmal selbst im Bild ist. Am Feuer holt er sie vom Rand in die Mitte, und auf der Düne legt sie die Kamera mit dem Objektiv nach unten in den Sand, um ohne sie zu reden.

## Festgelegt
- Nur mit `romance_route` = pippa. Ereignis Tag 5, 16:15–17:30, wo Rowan gerade ist; setzt `date_pippa_met`, endet an der Bonfire Pit (`bf_attended`, „Mama said everybody carries one log“). Tanz (`date_dance_pippa`) aus `bf_dance`, Danach (`date_after_pippa`) aus `bf_embers`.
- „Golden hour's at six“ (wie in Truth or Dare; mit `tod_pippa_golden_hour` „You asked me at Fiona's fire“). Wer früh kommt, wartet mit ihr; die Uhr springt an den Pools auf mindestens 17:50 (vor 18:00 „A few minutes before six, it does it.“), die Szene dauert 35 Minuten plus 15 Minuten Weg, Ankunft an der Pit spätestens etwa 18:40, vor dem Holztragen um 18:45. Tide Pools am fernen Ende, Felsen „the color of marmalade“. Pippa fotografiert Rowan statt der Anemone (PHOTO), ohne zu fragen: „Sorry. I didn't ask. I always ask.“ – „Nobody needs a picture of the girl behind the camera.“; hat Rowan sie schon fotografiert (`pippa_photographed`/`tod_pippa_photo`): „You've had your go already“.
- Pippa hat nur die analoge Filmkamera ihres Großvaters: kein Display, kein Scrollen, kein Selfie; Bilder sieht man erst nach dem Entwickeln (eine Woche).
- Wahl: Kamera nehmen („Your turn.“) → `date_pippa_photo`, PHOTO `date_pippa_by_rowan` („grandfather's camera“ nur mit `pippa_1`/`pippa_4`; Fokus links klemmt; Pippa lachend, Hände vorm Gesicht; „Nobody's ever —“, bzw. schon fotografiert „Again? You'll spoil me.“ / „Twice. Nobody's ever done it twice.“; +3); „What are you taking? Show me.“ (Blick durch den Sucher, „film keeps its secrets for a week“, Rowan ist „in the corner of half this roll“; +1); oder sie arbeiten lassen (bis das Licht „from gold to copper“ geht).
- Mit Pippa-Date kommt Victoria in `bf_crowd` allein.
- Mit `met_georgie` nach dem Reflektor: „Georgie's had her tea … Jessica's got her till lights-out, so I'm off duty.“ – „I'm never off duty. I'm trying it.“ (Georgie bleibt der Verabredung fern).
- Tanz: Rowan gibt die Kamera Nathan („I'll guard it with my LIFE“) oder sie tanzt mit Kamera (sonst „use up my whole roll on the fire“; sie hebt die Kamera zweimal und nimmt kein Bild: „I'm not working. I'm dancing. Don't tell anybody I said that.“). Pippa tanzt schlecht, Victoria ruft Anweisungen unter dem Schirm. „The middle's nice. Who knew.“
- Danach auf der Düne: Sie zählt die Rolle aus dem Gedächtnis auf. Mit `date_pippa_photo`: „I'm on this roll. I'm never on the roll.“ (schon fotografiert: „Me, on a roll. Again…“). Kamera lens-down. Ihre Angst: Den ganzen Tag hat sie gewartet, dass Rowan nach Victoria fragt (`pippa_fear`). Rowan: „I'm here with you. Not with anybody near you.“ (zweimal, „I'm a slow exposure“; +3) oder „Victoria who?“ (+2). Kuss → `date_kiss_pippa`, oder Hand nehmen. Rowan bringt sie zu Rare Hall; ein letztes Bild „for me as well“ (PHOTO `date_after_pippa_door`).
- Golden Hour am Vortag: Foto von ihr → „Yesterday you made me stand in it. Today you carry things.“; nur Rowan im Bild → „the light went before my turn“; verpasst → „We missed it … It comes back every day.“ (O-032).

## Ton
Weich, goldenes Licht, verlegen; Pippa redet über Licht wie über Freunde. Der Kern ist ihr Gefühl, immer nur am Rand zu stehen.

## Offene Fäden
- Die Rolle vom Date (Rowan an den Pools, `date_pippa_by_rowan`, `date_after_pippa_door`) ist in einer Woche entwickelt (um Tag 12).
- `tod_pippa_golden_hour` („Tomorrow, golden hour“, also Tag 4) wird nur hier als Rückbezug aufgegriffen; auf der Pippa-Route ist es praktisch unerreichbar, weil Pippa in Rowans Zug immer Dare wählt.
- Das Reflexfoto in `mixer_ask_pippa` (42b) wird nicht per PHOTO aufgezeichnet.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1093 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `date_pippa` — 52b-mixer-dance.js:214 · ~642 Wörter
- `date_dance_pippa` — 52b-mixer-dance.js:332 · ~183 Wörter
- `date_after_pippa` — 52b-mixer-dance.js:472 · ~268 Wörter

**Auslöser:**
- Ereignis `date_pippa` → `date_pippa`, Tag 5 16:15–17:30
- aufgerufen von `bf_dance` in `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- aufgerufen von `date_after` in `date_after` (Tag 5, „Nach dem Feuer mit dem Date (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]
- `met_georgie` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn pg_from_pippa]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +12
- `pippa_gh_done` ← `pippa_golden_hour` (Tag 4, „Golden Hour mit Pippa“)
- `tod_pippa_golden_hour` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Pippa.“ › wenn !tod_asked_pippa && !tod_dared_pippa › …]
- weiß `pippa_1` („She photographs everything on her grandfather's old film camera; noth…“) ← `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“)
- weiß `pippa_4` („Her camera was her grandfather's and takes only film; she develops th…“) ← `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“) [wenn nicht isle_pippa_done › wenn !met_pippa]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn pg_from_pippa › Option „"Do I get to see it, at least?"“]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“); `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“) [wenn nicht !pg_met]; +3

**Entscheidungen des Spielers:**
- `date_pippa` Auswahl
  - „Hold out your hand for the camera. "Your turn."“ → Pippa-Foto „Pippa laughing with her hands over her face at golden hour,…“; +date_pippa_photo; Rowan erfährt pippa_like_2 („Someone taking her camera and photographing her“); Affection pippa +3 (Took the camera and took me)
  - „"What are you taking? Show me."“ → Rowan erfährt pippa_like_6 („Honest reactions to her photos, even critical“); Affection pippa +1 (Honest about my pictures)
  - „Stay where you are, and let her work.“
- `date_dance_pippa` Auswahl
  - „Take the camera off her, hand it to Nathan, and ask her to dance.“ → Rowan erfährt pippa_like_1 („Being asked to be IN the picture“); Affection pippa +2 (Put me in the picture)
  - „Ask her to dance, camera and all.“ → Affection pippa +1 (Asked me to dance)
- `date_after_pippa` Auswahl
  - „"I'm here with you. Not with anybody near you."“ → Rowan erfährt pippa_fear („Being foreground for exactly as long as she is handy.“); Affection pippa +3 (Said it plainly, twice)
  - „"Victoria who?"“ → Affection pippa +2 (Made it a joke on him, not me)
- `date_after_pippa` Auswahl
  - „Kiss her.“ → +date_kiss_pippa; Notiz pippa: „Kissed Rowan on the dune after the mixer, with the camera lens-down in the sand.“; Affection pippa +1 (Kissed me, the camera off)
  - „Take her hand, and walk her home.“ → Affection pippa +1 (Held my hand)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +date_pippa_met (`date_pippa`)
- Rowan erfährt rowan_x_mixer_date („He went to the Bonfire Mixer with a date who had asked him herself.“) (`date_pippa`)
- Pippa-Foto „Rowan in the foreground at the tide pools, golden hour, the…“ (`date_pippa`)
- Notiz pippa: „Took Rowan to the tide pools at golden hour before the mixer, and carried the light aroun…“ (`date_pippa`)
- Notiz pippa: „Danced in the middle of the mixer for once, instead of photographing it from the edge: 'T…“ (`date_dance_pippa`)
- Pippa-Foto „Rowan at the door of Rare Hall after the mixer“ (`date_after_pippa`)

**Figuren (Anzahl Redezeilen):** pippa (24), nathan (1), victoria (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `date_pippa_met` → `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“)
- `date_pippa_photo` → `mn_pippa` (Tag 11, „Neben Pippa im Kino“), Logik in 54-movie-night.js, Logik in 96-church.js, Logik in 96-lanes.js
<!-- GEN:END -->
