---
id: q_inya_rounds
title: Under the Bunk – Mamas Bettwäsche-Runde
day: 10-70
time: "19:30"
block: Dämmerung
strand: side
duty: skippable
thread: quest-inya
covers: [q_inya_rounds, q_inya_sheets]
status: neu
---

# Under the Bunk – Mamas Bettwäsche-Runde

## Kurzfassung
Am Vorabend eines Bettwäsche-Tags steht an Mamas Küchentür in Kreide die Runde (montags von Bungalow 2 aufwärts ab acht, donnerstags von 7 abwärts, zwanzig Minuten je Haus). Mama schaut unter jedes Bett. Rowan muss sagen, wann die Kiste wohin wandert: unter sein Bett in Bungalow 7, montags gleich früh und zurück, sobald Mama in drei fertig ist, donnerstags erst, wenn sie aus sieben heraus ist. Falsche Pläne (auch „the laundry“) kosten fünf Minuten. Am Morgen trägt Inya das Kaninchen unter Rowans Hoodie hinüber; Baylee sieht es: „Rabbit.“ – „Yes.“ – „Hm.“

## Festgelegt
- Knobelei einmal je Quest (`q_inya_rounds_done`), danach nur noch ein Satz am Vorabend. Fakt `odalys_x_sheets_round` (OPEN O-159), `baylee_x_kept_rabbit`.
- Ist Rowan am Morgen nicht in den Commons, tragen Inya und Livvie (Livvie fragt nicht, was unter dem Hoodie ist); erzählt bei der nächsten Fütterung.

## Ton
Kleines Rätsel mit Uhrzeiten, dann Heimlichkeits-Komik am Morgen; Baylee einsilbig.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~525 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_rounds` — 71-q-inya.js:586 · ~302 Wörter
- `q_inya_sheets` — 71-q-inya.js:620 · ~223 Wörter

**Auslöser:**
- aufgerufen von `q_inya_dusk` in `q_inya_dusk` (Tag 10–70, „Under the Bunk III – Die Fütterungen in der Dämmerung“)
- Ereignis `ev_q_inya_sheets` → `q_inya_sheets` 08:00–09:10, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_inya_rounds` Auswahl
  - „"Under my bed in seven. First thing, before she starts. Back to three as soon as she's done three."“ (nur wenn !!TOMORROW(s) && TOMORROW(s).dir > 0)
  - „"Under my bed in seven. First thing, before she starts. Back to three as soon as she's done three."“ (nur wenn !f(s))
  - „"Under my bed in seven, once she's done seven. He stays there till she's finished."“ (nur wenn !f(s))
  - „"Under my bed in seven, once she's done seven. He stays there till she's finished."“ (nur wenn !!TOMORROW(s) && TOMORROW(s).dir > 0)
  - „"The laundry. Nobody looks in the laundry."“
  - „Read the list again.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_inya_sheets_day (`q_inya_rounds`)
- +q_inya_rounds_done (`q_inya_rounds`)
- Rowan erfährt odalys_x_sheets_round („She changes the sheets on the row twice a week, twenty minutes a house: Mondays from bung…“) (`q_inya_rounds`)
- Affection inya +1 (Did the sums with me) (`q_inya_rounds`)
- Haltung baylee→inya +1 (Kept quiet about the rabbit) (`q_inya_sheets`)
- Rowan erfährt baylee_x_kept_rabbit („She knew about the rabbit under Inya's bunk and kept quiet about it.“) — wenn !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s) (`q_inya_sheets`)

**Figuren (Anzahl Redezeilen):** inya (11), baylee (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_inya_rounds_done` → `q_inya_dusk` (Tag 10–70, „Under the Bunk III – Die Fütterungen in der Dämmerung“), Logik in 71-q-inya.js
<!-- GEN:END -->
