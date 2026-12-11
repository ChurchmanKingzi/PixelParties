---
id: q_branden_game3
title: Under Sixteen IV – Sechs, und er sieht es kommen
day: 11-104
time: "14:00"
block: Nachmittag / Student Lounge
strand: side
duty: skippable
thread: quest-branden
covers: [q_branden_game3]
status: neu
---

# Under Sixteen IV – Sechs, und er sieht es kommen

## Kurzfassung
Partie 3, bis Zug sechs. Branden passt auf: Zum ersten Mal sieht er die schnelle Niederlage kommen, Züge bevor sie da ist („Before, it just CAME.“), oder er hält sogar durch. Danach schreibt er etwas hinten auf den Zettel, das Rowan nicht sehen darf, und lädt ihn zum Freitagsfeuer ein.

## Festgelegt
- Gesprächsoption „"Six, then?"“ (14:00–17:00, frühestens am Tag nach dem Streich), Ziel-Duell `q_branden_game3`, `goal: { winBy: 6 }`, danach 30 Minuten; +2 (Played me properly, three times). Fakt `branden_x_saw_it_coming`, außer Rowan hat verloren.
- Termin F = derselbe Freitag (Partie bis 16:45) oder der nächste Freitag außer Tag 19 (Cup) und 47 (Zwischenprüfungen) (OPEN O-181), 17:30 am Freitagsfeuer der Bonfire Pit; Thandi hat ihn bis sieben „with Rowan Vance“ ausgetragen. Kalender „Marshmallows“. Überspringt F einen Freitag, sagt er es („Not this one, the one AFTER“; an einem Freitag „Not next Friday, the one AFTER“) und warum (Cup: „ancient people CRYING“, Exams).
- „"Ancient?"“ – „You're NINETEEN.“

## Ton
Atemlos stolz. Der Zettel verschwindet sehr schnell im Ärmel.

## Offene Fäden
- Das Feuer (q_branden_fire).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~417 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_branden_game3` — 71-q-branden.js:432 · ~417 Wörter

**Auslöser:**
- aufgerufen von `talkw_branden_evening1` in Freetime branden
- aufgerufen von `talkw_branden_day2` in Freetime branden
- aufgerufen von `talkw_branden_day2@student_lounge` in Freetime branden
- aufgerufen von `talkw_branden_day2@spectral_lobby` in Freetime branden
- aufgerufen von `talkw_branden_classes` in Freetime branden
- aufgerufen von `talkw_branden_club_fair` in Freetime branden
- aufgerufen von `talkw_branden_bonfire` in Freetime branden
- aufgerufen von `talkw_branden_town` in Freetime branden
- aufgerufen von `talkw_branden_beach` in Freetime branden
- aufgerufen von `talkw_branden_week2` in Freetime branden
- aufgerufen von `talkw_branden_tod` in Freetime branden

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_branden_told` ← `q_branden_plan` (Tag 10–90, „Under Sixteen III – The Six O'Clock Ding“)

**Entscheidungen des Spielers:**
- Auswahl [wenn R_(n)(s) === r]
  - „"No. You stopped me."“ → Affection branden +1 (Told me I'd stopped him)
  - „"…Maybe a bit."“ → +q_branden_soft; Affection branden -1 (Went easy on me)
- Auswahl [wenn R_(n)(s) === r]
  - „"You played well."“
  - „"Next time I'll be faster."“ → Affection branden +1 (Promised to be faster)
- Auswahl
  - „"I'll be there."“ → Affection branden +1 (Said yes to the fire)
  - „"Ancient?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_branden_r3
- Rowan erfährt branden_x_saw_it_coming („After training with Rowan he saw a fast loss coming for the first time, turns before it l…“) — wenn !f(s)
- Affection branden +2 (Played me properly, three times)
- set q_branden_F
- set q_branden_fmiss
- Notiz branden: „Asked you to the Friday fire at the Commons Bonfire Pit, half past five, for marshmallows…“

**Figuren (Anzahl Redezeilen):** branden (30)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
