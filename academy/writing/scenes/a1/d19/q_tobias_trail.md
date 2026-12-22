---
id: q_tobias_trail
title: Keeley V – Wo das Deck hinging
day: 19-76
time: "09:00"
block: Wochenende / Hafen, De Wit's, Fishermen's Row
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_trail, q_tobias_wall, q_tobias_stair, q_tobias_bram, q_tobias_with]
status: neu
---

# Keeley V – Wo das Deck hinging

## Kurzfassung
Tobias geht mit Rowan (Begleiter) den Weg des Decks: Bonbonpapier von De Wit's in der Kaimauer, Bram erinnert sich an das Fairweather-Mädchen mit Münzen, an der Außentreppe der Netzloft liegt Leos blaue Murmel. Wer war es? Falsch geraten kostet eine halbe Stunde.

## Festgelegt
- Rowans Frage an Bram: „A kid, this last week“, liegt die Spur mehr als acht Tage nach den Netzen „these last two weeks“.
- Ereignis `ev_q_tobias_trail` 08:30–15:00 am Spurtag T auf der Hafenkarte; Flag `follow_tobias` bis zur Lösung.
- Fundstellen erst, wenn Tobias mitgeht (`q_tobias_trail_on`): Kaimauer 08–18 Uhr, Außentreppe 08–19 Uhr (Klickstellen), Bram vormittags (Gesprächsoption nach dem Bonbonpapier; er nennt Sonntag und Uhrzeit des Kaufs, „Last Sunday“/„Sunday before last“ je nach Abstand).
- Raten erst nach Bram oder Murmel; richtig: das Mädchen über der Netzloft (`q_tobias_deduced`, Nell am selben Abend).
- Murmel als Gegenstand „Leo's Blue Marble“, geht an Leo zurück.
- Verpasst: Tobias findet sie allein, Dämmerung am Tag danach, sonst in der nächsten freien Nacht (`q_tobias_found_alone`).

## Ton
Ruhige Detektivarbeit, Tobias' Kodex: niemanden in die Enge treiben.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~1229 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_trail` — 71-q-tobias.js:569 · ~70 Wörter
- `q_tobias_wall` — 71-q-tobias.js:580 · ~304 Wörter
- `q_tobias_stair` — 71-q-tobias.js:592 · ~317 Wörter
- `q_tobias_bram` — 71-q-tobias.js:604 · ~271 Wörter
- `q_tobias_with` — 71-q-tobias.js:618 · ~267 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_trail` → `q_tobias_trail` 08:30–15:00
- aufgerufen von `talkw_bram_day2` in Freetime bram
- aufgerufen von `talkw_home_bram_day2` in Freetime home

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `leo_2` („They trade rumors for sweets from the bakery.“) ← System 94-town-b.js [wenn nicht !open(s) › Option „Hand over something sweet from De Wit's…]
- weiß `luz_2` („They trade rumors for sweets from the bakery.“) ← System 94-town-b.js [wenn nicht !open(s) › Option „Hand over something sweet from De Wit's…]

**Entscheidungen des Spielers:**
- `q_tobias_wall` Auswahl [wenn CAN_GUESS(s) && NF("q_tobias_deduced")(s)]
  - „"The twins sold it themselves. For sweets."“ (nur wenn !(s.flags || {})[k]) → +q_tobias_wrong; +q_tobias_w1
  - „"Somebody off the boats."“ (nur wenn !(s.flags || {})[k]) → +q_tobias_wrong; +q_tobias_w2
  - „"The girl who lives over the net loft."“ → set q_tobias_N; +q_tobias_deduced; −follow_tobias; Affection tobias +2 (Worked it out); Rowan erfährt nell_x_q_three_coins („She took Leo's deck off the quay wall without looking whose it was and sold it to Enzo fo…“)
- `q_tobias_stair` Auswahl [wenn CAN_GUESS(s) && NF("q_tobias_deduced")(s)]
  - „"The twins sold it themselves. For sweets."“ (nur wenn !(s.flags || {})[k]) → +q_tobias_wrong; +q_tobias_w1
  - „"Somebody off the boats."“ (nur wenn !(s.flags || {})[k]) → +q_tobias_wrong; +q_tobias_w2
  - „"The girl who lives over the net loft."“ → set q_tobias_N; +q_tobias_deduced; −follow_tobias; Affection tobias +2 (Worked it out); Rowan erfährt nell_x_q_three_coins („She took Leo's deck off the quay wall without looking whose it was and sold it to Enzo fo…“)
- `q_tobias_bram` Auswahl [wenn CAN_GUESS(s) && NF("q_tobias_deduced")(s)]
  - „"The twins sold it themselves. For sweets."“ (nur wenn !(s.flags || {})[k]) → +q_tobias_wrong; +q_tobias_w1
  - „"Somebody off the boats."“ (nur wenn !(s.flags || {})[k]) → +q_tobias_wrong; +q_tobias_w2
  - „"The girl who lives over the net loft."“ → set q_tobias_N; +q_tobias_deduced; −follow_tobias; Affection tobias +2 (Worked it out); Rowan erfährt nell_x_q_three_coins („She took Leo's deck off the quay wall without looking whose it was and sold it to Enzo fo…“)
- `q_tobias_with` Auswahl [wenn CAN_GUESS(s) && NF("q_tobias_deduced")(s)]
  - „"The twins sold it themselves. For sweets."“ (nur wenn !(s.flags || {})[k]) → +q_tobias_wrong; +q_tobias_w1
  - „"Somebody off the boats."“ (nur wenn !(s.flags || {})[k]) → +q_tobias_wrong; +q_tobias_w2
  - „"The girl who lives over the net loft."“ → set q_tobias_N; +q_tobias_deduced; −follow_tobias; Affection tobias +2 (Worked it out); Rowan erfährt nell_x_q_three_coins („She took Leo's deck off the quay wall without looking whose it was and sold it to Enzo fo…“)
- `q_tobias_with` Auswahl [wenn !CAN_GUESS(s) || !F("q_tobias_deduced")(s)]
  - „"Keep looking."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +follow_tobias (`q_tobias_trail`)
- +q_tobias_trail_on (`q_tobias_trail`)
- +q_tobias_c_wall (`q_tobias_wall`)
- +q_tobias_c_stair (`q_tobias_stair`)
- +q_tobias_c_bram (`q_tobias_bram`)
- Rowan erfährt nell_4 („She loves anything shiny and anything sweet.“) (`q_tobias_bram`)

**Figuren (Anzahl Redezeilen):** tobias (28), bram (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `follow_tobias` → Logik in 71-q-tobias.js
- `q_tobias_trail_on` → Logik in 71-q-tobias.js
- `q_tobias_c_wall` → Logik in 71-q-tobias.js
- `q_tobias_w1` → Logik in 71-q-tobias.js
- `q_tobias_w2` → Logik in 71-q-tobias.js
- `q_tobias_deduced` → Logik in 71-q-tobias.js
- `q_tobias_c_stair` → `q_tobias_form` (Tag 22–93, „Keeley XI – Ein Schlüssel in der Tasche“), Logik in 71-q-tobias.js
- `q_tobias_c_bram` → Logik in 71-q-tobias.js
<!-- GEN:END -->
