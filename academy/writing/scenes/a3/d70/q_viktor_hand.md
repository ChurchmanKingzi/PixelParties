---
id: q_viktor_hand
title: A Face from Life IV – Felix sieht hin
day: 70-96
time: "16:00"
block: Nachmittag / Design Lab
strand: side
duty: skippable
thread: quest-viktor
covers: [q_viktor_hand, q_viktor_alone_ask]
status: neu
---

# A Face from Life IV – Felix sieht hin

## Kurzfassung
Felix steht an der Kritikwand und sieht abwechselnd Rowan und die Zeichnung an. Nach dem Leben gezeichnet (Ende A): „First face you've drawn. It's still a survey. It's also him.“, mit Auszeichnung; Viktor gibt Rowan die Höhenlinien-Studie und sieht ihn dabei an. Nach dem Foto (Ende B): „This is a photograph's face.“, knapp bestanden; Viktor gibt das Foto zurück: „Mm.“

## Festgelegt
- Abgabe am Tag nach Stufe 4 bzw. vier Tage nach dem Foto, 16:00 im Design Lab (am Tag 94 wegen der Review Clinics 17:30), nie an 89–91 oder 93. Felix und Viktor stehen vor den Pinbrettern der Kritikwand (links oben im Lab).
- Ende A: Gegenstand „Viktor's Survey“, Zuneigung +3, `felix_x_q_verdict`; Ende B: „Holm Portrait“ (und die Studie, wenn Viktor schon Höhenlinien hatte), `felix_x_q_photograph`. Beide: Quest abgeschlossen, Skill und Andenken über den Rahmen. Das Blatt hängt danach an der Kritikwand (q_viktor_wall).
- Hat Ed die Wette in genau der Sitzung gewonnen, in der das Blatt fertig wurde, zeichnet Viktor am Tag danach zuerst ihn („Ed's tomorrow.“); die Abgabe rückt dann einen Tag weiter, und Ed zeigt seinen Affen mit Hut an der Kritikwand, bevor Felix Rowans Blatt ansieht (Flag `q_viktor_ed_hand`; sonst zeigt Ed ihn in der nächsten Sitzung).
- Verpasst Rowan die Abgabe, gibt Viktor allein ab; das Ergebnis erzählt er auf Nachfrage („Did Felix see the drawing?“) und reicht Studie bzw. Foto nach.

## Ton
Felix langsam und warm, nimmt sich Zeit; ein leiser Höhepunkt ohne Jubel. Viktors Blick auf Rowan ist die eigentliche Belohnung.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~442 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_viktor_hand` — 71-q-viktor.js:636 · ~369 Wörter
- `q_viktor_alone_ask` — 71-q-viktor.js:790 · ~73 Wörter

**Auslöser:**
- Ereignis `ev_q_viktor_hand` → `q_viktor_hand` 15:30–19:00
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
- `q_viktor_ed_hand` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt felix kennen (Felix Okoro) — wenn !f(s) (`q_viktor_hand`)
- likeness_monkey  — wenn ED_LOST(s) && !(s.vars.likeness || {}).ed && UP("ed")(s) (`q_viktor_hand`)
- Rowan erfährt ed_x_q_monkey („He won a bet with you to be drawn first, and Viktor drew him as a monkey in a cowboy hat.…“) — wenn !!(s.flags || {})[k] (`q_viktor_hand`)
- likeness_seen  — wenn nicht PHOTO(s) === "taken" (`q_viktor_hand`)
- likeness_end A — wenn nicht PHOTO(s) === "taken" (`q_viktor_hand`)
- set q_viktor_end — wenn nicht PHOTO(s) === "taken" (`q_viktor_hand`)
- Rowan erfährt felix_x_q_verdict („He gave Viktor's first face from life a distinction: 'It's still a survey. It's also him.'“) — wenn nicht PHOTO(s) === "taken" (`q_viktor_hand`)
- Affection viktor +3 (Sat for his first face) — wenn nicht PHOTO(s) === "taken" (`q_viktor_hand`)
- Notiz viktor: „Drew his first face from life: mine. Felix gave it a distinction. He gave me the contour …“ — wenn nicht PHOTO(s) === "taken" (`q_viktor_hand`)
- likeness_photo  — wenn PHOTO(s) === "taken" (`q_viktor_hand`)
- likeness_seen  — wenn PHOTO(s) === "taken" (`q_viktor_hand`)
- likeness_end B — wenn PHOTO(s) === "taken" (`q_viktor_hand`)
- set q_viktor_end — wenn PHOTO(s) === "taken" (`q_viktor_hand`)
- Rowan erfährt felix_x_q_photograph („He saw at once that Viktor had drawn your face from a photograph, called it 'a photograph…“) — wenn PHOTO(s) === "taken" (`q_viktor_hand`)
- Affection viktor +1 (Went to Greta's with him) — wenn PHOTO(s) === "taken" (`q_viktor_hand`)
- Notiz viktor: „Drew my face from Greta's photograph. Felix saw it at once. It passed, just.“ — wenn PHOTO(s) === "taken" (`q_viktor_hand`)
- set q_viktor_hand (`q_viktor_hand`)
- Affection viktor +1 (Sat for his first face) — wenn nicht V(s, "q_viktor_end") === "B" (`q_viktor_alone_ask`)
- +q_viktor_alone_told — wenn nicht V(s, "q_viktor_end") === "B" (`q_viktor_alone_ask`)
- +q_viktor_alone_told — wenn V(s, "q_viktor_end") === "B" (`q_viktor_alone_ask`)

**Figuren (Anzahl Redezeilen):** felix (7), viktor (6), ed (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
