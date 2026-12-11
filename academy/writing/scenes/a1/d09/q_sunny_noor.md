---
id: q_sunny_noor
title: Forty Seconds – Noor rechnet die Strömung
day: 9-80
time: 
block: frei
strand: side
duty: skippable
thread: quest-sunny
covers: [q_sunny_noor]
status: neu
---

# Forty Seconds – Noor rechnet die Strömung

## Kurzfassung
Auf Rowans Frage rechnet Noor aus der Gezeitentafel, die ihre Mitbewohnerin „zufällig“ auf ihrem Tisch liegen ließ, wann die Strömung an der Landzunge am schwächsten ist: Stillwasser 06:04, die Landzunge acht Minuten später, also 06:12. Sie will selbst Zeitnehmerin sein: „A time without a witness is a rumor.“

## Festgelegt
- Gesprächsoption bei Noor in Stufe 1–2 bis zum Renntag. Annehmen → `q_sunny_tide` (Start 06:12, im Rennen acht Sekunden besser, erster Abschnitt geradeaus richtig), Noor +1. „Couldn't she just go at first light?“ → Noor −1, ohne Gezeitenzeit (Start 06:05, gegen den Strom innen halten).
- Fakt `noor_x_crossing_witness`. Noor spricht ohne Verkürzungen.

## Ton
Noor genau, trocken und heimlich gerührt, dass Sunny ihr zuhört.

## Offene Fäden
- Noor steht beim Rennen mit der Startliste am Slip und zeichnet als Zeugin.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~227 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_sunny_noor` — 71-q-sunny.js:343 · ~227 Wörter

**Auslöser:**
- aufgerufen von `talkw_noor_post_placement` in Freetime noor
- aufgerufen von `talkw_noor_evening1` in Freetime noor
- aufgerufen von `talkw_noor_day2` in Freetime noor
- aufgerufen von `talkw_noor_day2@rare_lobby` in Freetime noor
- aufgerufen von `talkw_noor_classes` in Freetime noor
- aufgerufen von `talkw_noor_club_fair` in Freetime noor
- aufgerufen von `talkw_noor_bonfire` in Freetime noor
- aufgerufen von `talkw_noor_town` in Freetime noor
- aufgerufen von `talkw_noor_beach` in Freetime noor
- aufgerufen von `talkw_noor_week2` in Freetime noor
- aufgerufen von `talkw_eve_noor_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_noor_evening1` in Freetime eve
- aufgerufen von `talkw_eve_noor_day2` in Freetime eve
- aufgerufen von `talkw_eve_noor_classes` in Freetime eve
- aufgerufen von `talkw_eve_noor_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_noor_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_noor_town` in Freetime eve
- aufgerufen von `talkw_eve_noor_beach` in Freetime eve
- aufgerufen von `talkw_eve_noor_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Sunny said you'd say that."“ → +q_sunny_tide; Affection noor +1 (Took the ruling)
  - „"Thank you. I'll tell her six twelve."“ → +q_sunny_tide; Affection noor +1 (Took the ruling)
  - „"Couldn't she just go at first light?"“ → Affection noor -1 (Argued with the arithmetic)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_sunny_noor_asked
- Rowan erfährt noor_x_crossing_witness („She worked out from the tide table when the current off the headland is weakest for her r…“)

**Figuren (Anzahl Redezeilen):** noor (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_sunny_tide` → `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“), `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“), Logik in 71-q-sunny.js
- `q_sunny_noor_asked` → Logik in 71-q-sunny.js
<!-- GEN:END -->
