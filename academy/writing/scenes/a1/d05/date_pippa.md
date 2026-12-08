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
- Nur mit `romance_route` = pippa. Ereignis Tag 5, 16:15–17:45, wo Rowan gerade ist; setzt `date_pippa_met`, endet an der Bonfire Pit (`bf_attended`, „Mama said everybody carries one log“). Tanz (`date_dance_pippa`) aus `bf_dance`, Danach (`date_after_pippa`) aus `bf_embers`.
- „Golden hour's in forty minutes, and it doesn't wait for anybody.“ Tide Pools am fernen Ende, Felsen „the color of marmalade“. Pippa fotografiert Rowan statt der Anemone: „You're always in the foreground lately.“ – „Nobody needs a picture of the photo girl.“
- Wahl: Kamera nehmen („Your turn.“) → `date_pippa_photo` (Großvaters Kamera, Fokus links klemmt; Pippa lachend, Hände vorm Gesicht; „Nobody's ever —“; +3); Bilder zeigen lassen (scrollt auf dem „little screen“, Rowan ist „accidentally“ auf elf Bildern; +1); oder sie arbeiten lassen.
- Mit Pippa-Date kommt Victoria in `bf_crowd` allein.
- Tanz: Rowan gibt die Kamera Nathan („I'll guard it with my LIFE“, fotografiert seinen Daumen) oder tanzt mit Kamera (am Ende „Selfie. Don't tell anybody I said selfie.“). Pippa tanzt schlecht, Victoria ruft Anweisungen unter dem Schirm. „The middle's nice. Who knew.“
- Danach auf der Düne: Mit `date_pippa_photo` sieht sie das Bild von sich („I'm in it. I'm never in it.“). Kamera lens-down. Ihre Angst: Den ganzen Tag hat sie gewartet, dass Rowan nach Victoria fragt (`pippa_fear`). Rowan: „I'm here with you. Not with anybody near you.“ (zweimal, „I'm a slow exposure“; +3) oder „Victoria who?“ (+2). Kuss → `date_kiss_pippa`, oder Hand nehmen. Rowan bringt sie zu Rare Hall; ein letztes Bild „for me as well“.

## Ton
Weich, goldenes Licht, verlegen; Pippa redet über Licht wie über Freunde. Der Kern ist ihr Gefühl, immer nur am Rand zu stehen.

## Offene Fäden
- Kamera: „little screen“, Scrollen und „Selfie“ passen nicht zur analogen Filmkamera ihres Großvaters (Bibel; in ToD „It's got film in“, Entwicklung dauert eine Woche).
- Uhrzeit: In ToD sagt Pippa „Golden hour's at six“, hier ist sie bei 16:15 „in forty minutes“.
- „Nobody's ever —“ / „Nobody had before“ ignoriert, dass Rowan sie mit `tod_pippa_photo` (ToD) oder `pippa_photographed` (Ankunft) schon fotografiert hat; `tod_pippa_golden_hour` (Verabredung „Tomorrow, golden hour“) wird nicht aufgegriffen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~735 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `date_pippa` — 52b-mixer-dance.js:192 · ~337 Wörter
- `date_dance_pippa` — 52b-mixer-dance.js:284 · ~169 Wörter
- `date_after_pippa` — 52b-mixer-dance.js:421 · ~229 Wörter

**Auslöser:**
- Ereignis `date_pippa` → `date_pippa`, Tag 5 16:15–17:45
- aufgerufen von `bf_dance` in `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- aufgerufen von `date_after` in `date_after` (Tag 5, „Nach dem Feuer mit dem Date (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]

**Entscheidungen des Spielers:**
- `date_pippa` Auswahl
  - „Hold out your hand for the camera. "Your turn."“ → +date_pippa_photo; Notiz pippa: „Let Rowan take her camera at golden hour and photograph her, laughing with her hands over…“; Rowan erfährt pippa_like_2 („Someone taking her camera and photographing her“); Affection pippa +3 (Took the camera and took me)
  - „"Show me what you've got so far."“ → Rowan erfährt pippa_like_6 („Honest reactions to her photos, even critical“); Affection pippa +1 (Honest about my pictures)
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
- Notiz pippa: „Took Rowan to the tide pools at golden hour before the mixer, and carried the light aroun…“ (`date_pippa`)
- Notiz pippa: „Danced in the middle of the mixer for once, instead of photographing it from the edge: 'T…“ (`date_dance_pippa`)

**Figuren (Anzahl Redezeilen):** pippa (15), nathan (1), victoria (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `date_pippa_met` → `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“)
<!-- GEN:END -->
