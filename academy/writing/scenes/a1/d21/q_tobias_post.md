---
id: q_tobias_post
title: Keeley X – For the trip. Go on. — T.
day: 21-80
time: "14:00"
block: Montagnachmittag / Campus Store, Catis Schalter
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_post, q_tobias_nell_tin, q_tobias_owed]
status: neu
---

# Keeley X – For the trip. Go on. — T.

## Kurzfassung
An Catis Schalter füllt Tobias die Postanweisung über fünfzig Bucks aus. Rowan hilft bei drei Zeilen, die nichts darüber sagen, woher das Geld kommt. Den Rest teilt Tobias; am nächsten Morgen ist mehr Geld in Nells Dose, und Nell ist empört.

## Festgelegt
- Erzählzeile nennt in der Sonntagsfassung „nets“ statt „a ferry“. „toward the harbor and the row“ erst nach dem Nell-Abend (`q_tobias_route`); bei Start Tag 36–39 liegt die Post vor der Spur.
- Ereignis `ev_q_tobias_post` 14:00–16:45 am Tag P (Ersatz P+1) auf der Karte am Haupttor.
- Die drei Zeilen stehen immer fest: FOR THE TRIP. GO ON. — T. (falsche Vorschläge streicht Tobias).
- Tobias hat mit den Hallenböden unter der Woche mehr als hundert (Schichten + 45); „Rest's spoken for“.
- Darlehen wird zurückgezahlt (ohne Rowan an der Post: `q_tobias_owed`). `STORY.glasscase.fill` am Morgen danach, aber erst nach dem Nell-Abend (Tobias muss wissen, wem es schlechter geht; nie auf dem Pryor-Weg); Nells Reaktion `q_tobias_nell_tin`.

## Ton
Tobias unbeholfen mit Worten, Cati liest alles.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~726 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_post` — 71-q-tobias.js:879 · ~600 Wörter
- `q_tobias_nell_tin` — 71-q-tobias.js:1008 · ~85 Wörter
- `q_tobias_owed` — 71-q-tobias.js:1000 · ~41 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_post` → `q_tobias_post` 14:00–16:45
- aufgerufen von `talkw_nell_day2` in Freetime nell
- aufgerufen von `talkw_nell_day2@main_street` in Freetime nell
- aufgerufen von `talkw_home_nell_day2` in Freetime home
- aufgerufen von `talkw_tobias_post_placement` in Freetime tobias
- aufgerufen von `talkw_tobias_evening1` in Freetime tobias
- aufgerufen von `talkw_tobias_day2` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@quad` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@cafeteria` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@gym` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@boathouse` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@harbor` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@commons_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_classes` in Freetime tobias
- aufgerufen von `talkw_tobias_club_fair` in Freetime tobias
- aufgerufen von `talkw_tobias_bonfire` in Freetime tobias
- aufgerufen von `talkw_tobias_town` in Freetime tobias
- aufgerufen von `talkw_tobias_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_week2` in Freetime tobias
- aufgerufen von `talkw_tobias_tod` in Freetime tobias
- aufgerufen von `talkw_eve_tobias_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_tobias_evening1` in Freetime eve
- aufgerufen von `talkw_eve_tobias_day2` in Freetime eve
- aufgerufen von `talkw_eve_tobias_classes` in Freetime eve
- aufgerufen von `talkw_eve_tobias_club_fair` in Freetime eve
- … und 5 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_tobias_form` ← `q_tobias_form` (Tag 22–93, „Keeley XI – Ein Schlüssel in der Tasche“)

**Entscheidungen des Spielers:**
- `q_tobias_post` Auswahl
  - „"Say what it's for. Nothing else."“ → Affection tobias +1 (Kept it simple)
  - „"Let me try."“ → Affection tobias +1 (Offered)
- `q_tobias_post` Auswahl
  - „"For the trip."“ → set q_tobias_l1
  - „"Dear Keeley, I hope this finds you well."“ → set q_tobias_l1_miss
  - „"Worked the docks all weekend for this."“ → set q_tobias_l1_miss
- `q_tobias_post` Auswahl
  - „"Go on."“ → set q_tobias_l2
  - „"Don't spend it all at once."“ → set q_tobias_l2_miss
  - „"Be careful on the coach."“ → set q_tobias_l2_miss
- `q_tobias_post` Auswahl
  - „"— T."“ → set q_tobias_l3
  - „"Your brother."“
  - „"Love, Tobias."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_tobias_post (`q_tobias_post`)
- set q_tobias_post_t (`q_tobias_post`)
- +q_tobias_loan_back — wenn !!((s.vars || {}).q_tobias_loan) && !(s.flags || {}).q_tobias_loan_back (`q_tobias_post`)
- set q_tobias_share (`q_tobias_post`)
- Rowan erfährt tobias_x_q_post („He sent Keeley fifty Bucks for her school trip with three lines on the money order: FOR T…“) (`q_tobias_post`)
- Affection tobias +3 (Helped him write to Keeley) (`q_tobias_post`)
- Affection cati +1 (Came with him) (`q_tobias_post`)
- Notiz tobias: „Sent Keeley fifty Bucks for her school trip with three lines on the money order: FOR THE …“ (`q_tobias_post`)
- +q_tobias_nell_tin (`q_tobias_nell_tin`)
- Affection nell +1 (Shared a sweet) (`q_tobias_nell_tin`)
- +q_tobias_loan_back — wenn !!((s.vars || {}).q_tobias_loan) && !(s.flags || {}).q_tobias_loan_back (`q_tobias_owed`)

**Figuren (Anzahl Redezeilen):** tobias (20), cati (2), nell (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_tobias_loan_back` → Logik in 71-q-tobias.js
- `q_tobias_nell_tin` → Logik in 71-q-tobias.js
<!-- GEN:END -->
