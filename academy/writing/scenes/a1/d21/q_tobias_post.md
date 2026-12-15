---
id: q_tobias_post
title: Keeley X – For the trip. Go on. — T.
day: 21-80
time: "14:00"
block: Montagnachmittag / Campus Store, Catis Schalter
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_post, q_tobias_nell_tin]
status: neu
---

# Keeley X – For the trip. Go on. — T.

## Kurzfassung
An Catis Schalter füllt Tobias die Postanweisung über fünfzig Bucks aus. Rowan hilft bei drei Zeilen, die nichts darüber sagen, woher das Geld kommt. Den Rest teilt Tobias; am nächsten Morgen ist mehr Geld in Nells Dose, und Nell ist empört.

## Festgelegt
- Ereignis `ev_q_tobias_post` 14:00–16:45 am Tag P (Ersatz P+1) auf der Karte am Haupttor.
- Die drei Zeilen stehen immer fest: FOR THE TRIP. GO ON. — T. (falsche Vorschläge streicht Tobias).
- Darlehen wird zurückgezahlt. `STORY.glasscase.fill` am Morgen danach; Nells Reaktion `q_tobias_nell_tin`.

## Ton
Tobias unbeholfen mit Worten, Cati liest alles.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~698 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_post` — 71-q-tobias.js:758 · ~613 Wörter
- `q_tobias_nell_tin` — 71-q-tobias.js:853 · ~85 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_post` → `q_tobias_post` 14:00–16:45
- aufgerufen von `talkw_nell_day2` in Freetime nell
- aufgerufen von `talkw_nell_day2@main_street` in Freetime nell
- aufgerufen von `talkw_home_nell_day2` in Freetime home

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
- set q_tobias_share (`q_tobias_post`)
- Rowan erfährt tobias_x_q_post („He sent Keeley fifty Bucks for her school trip with three lines on the money order: FOR T…“) (`q_tobias_post`)
- Affection tobias +3 (Helped him write to Keeley) (`q_tobias_post`)
- Affection cati +1 (Came with him) (`q_tobias_post`)
- Notiz tobias: „Sent Keeley fifty Bucks for her school trip with three lines on the money order: FOR THE …“ (`q_tobias_post`)
- +q_tobias_nell_tin (`q_tobias_nell_tin`)
- Affection nell +1 (Shared a sweet) (`q_tobias_nell_tin`)

**Figuren (Anzahl Redezeilen):** tobias (20), cati (2), nell (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_tobias_nell_tin` → Logik in 71-q-tobias.js
<!-- GEN:END -->
