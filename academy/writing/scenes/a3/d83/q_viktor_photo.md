---
id: q_viktor_photo
title: A Face from Life III – Holm Photographic
day: 83-90
time: "16:30"
block: Samstag / Holm Photographic
strand: side
duty: skippable
thread: quest-viktor
covers: [q_viktor_photo, q_viktor_photo_ask]
status: neu
---

# A Face from Life III – Holm Photographic

## Kurzfassung
Wenn die Frist drückt, schlägt Rowan vor, Greta Holm ein Foto machen zu lassen. Vor Tag 83 lehnt Viktor ab („Felix said from life.“ … „There's time.“), danach sagt er zu. Samstag halb fünf vor Holm Photographic: Greta steht mit der Kamera auf der Stufe, Rowan lehnt mit dem Rücken am Schaufenster, vier Aufnahmen, kein Blitz, „Two days. Not one. Film does not hurry.“ Danach keine Sitzungen mehr; Viktor zeichnet vom Papier.

## Festgelegt
- Fototermin nur an den Samstagen 83 und 90, 16:30 (Viktor wartet 16:00–16:40 neben Greta vor dem Laden; Greta schließt um fünf; OPEN O-334); Abgabe vier Tage später (Mittwoch 87 bzw. 94).
- Die Szene spielt vor dem Schaufenster (Spielgestalter 18.12.2026, O-339: der Laden hat noch keinen Innenraum; ein Innenraum kann später kommen). Greta steht laut Tagesplan auf der Stufe vor der Tür, hält Viktors Zettel gegen den Himmel, Viktor zählt die Münzen auf das Fensterbrett.
- Greta nennt Viktors Absicht ehrlich: „You want me to do the looking for you.“ (`greta_x_q_portrait`). Viktor bezahlt.
- Verpasst Rowan den Termin, laufen die Sitzungen weiter; ein zweiter Versuch ist möglich, solange ein Samstag bleibt.

## Ton
Hafenwind, Fixierbad an Gretas Fingern, ihre kühle Genauigkeit; Viktor still und ein wenig erleichtert.

## Offene Fäden
- Ende B bei Felix (q_viktor_hand).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~360 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_viktor_photo` — 71-q-viktor.js:590 · ~261 Wörter
- `q_viktor_photo_ask` — 71-q-viktor.js:793 · ~99 Wörter

**Auslöser:**
- aufgerufen von `talkw_viktor_post_placement` in Freetime viktor
- aufgerufen von `talkw_viktor_evening1` in Freetime viktor
- aufgerufen von `talkw_viktor_day2` in Freetime viktor
- aufgerufen von `talkw_viktor_day2@commons_kitchen` in Freetime viktor
- aufgerufen von `talkw_viktor_day2@pool` in Freetime viktor
- aufgerufen von `talkw_viktor_day2@commons_beach` in Freetime viktor
- aufgerufen von `talkw_viktor_classes` in Freetime viktor
- aufgerufen von `talkw_viktor_club_fair` in Freetime viktor
- aufgerufen von `talkw_viktor_bonfire` in Freetime viktor
- aufgerufen von `talkw_viktor_town` in Freetime viktor
- aufgerufen von `talkw_viktor_beach` in Freetime viktor
- aufgerufen von `talkw_viktor_week2` in Freetime viktor
- aufgerufen von `talkw_viktor_tod` in Freetime viktor
- aufgerufen von `talkw_eve_viktor_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_viktor_evening1` in Freetime eve
- aufgerufen von `talkw_eve_viktor_day2` in Freetime eve
- aufgerufen von `talkw_eve_viktor_classes` in Freetime eve
- aufgerufen von `talkw_eve_viktor_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_viktor_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_viktor_town` in Freetime eve
- aufgerufen von `talkw_eve_viktor_beach` in Freetime eve
- aufgerufen von `talkw_eve_viktor_week2` in Freetime eve
- aufgerufen von `talkw_eve_viktor_tod` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt greta kennen (Greta Holm) — wenn !f(s) (`q_viktor_photo`)
- set q_viktor_photo (`q_viktor_photo`)
- set q_viktor_hand (`q_viktor_photo`)
- Rowan erfährt greta_x_q_portrait („She took your portrait for Viktor by the window of Holm Photographic, four frames, no fla…“) (`q_viktor_photo`)
- set q_viktor_photo — wenn nicht s.day < 83 › wenn nicht !PHOTO_DAY(s) (`q_viktor_photo_ask`)
- set q_viktor_pday — wenn nicht s.day < 83 › wenn nicht !PHOTO_DAY(s) (`q_viktor_photo_ask`)

**Figuren (Anzahl Redezeilen):** viktor (14), greta (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
