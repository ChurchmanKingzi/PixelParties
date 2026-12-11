---
id: q_branden_game2
title: Under Sixteen II – Sieben, und „It's TIMING.“
day: 9-74
time: "14:00"
block: Nachmittag / Student Lounge
strand: side
duty: skippable
thread: quest-branden
covers: [q_branden_game2]
status: neu
---

# Under Sixteen II – Sieben, und „It's TIMING.“

## Kurzfassung
Frühestens am Tag nach Partie 1, an seinem Tisch: Partie 2, bis Zug sieben. Danach beugt sich Branden über den Tisch: Training sind nicht nur Partien. Die Großen wissen, wann man sein Ding macht, und sind dann woanders. Er will das Wissen üben, an Anni, mit einem netten Streich in der Rare Hall.

## Festgelegt
- Gesprächsoption „"Ready for seven?"“ bei Branden (14:00–17:00), Ziel-Duell `q_branden_game2`, `goal: { winBy: 7 }`, danach 30 Minuten; +2.
- Termin P = nächster Werktag, der kein Sperrtag ist (Annis Runde gibt es nur werktags), 16:30 an der Bank unter der Laterne vor der Rare Hall; Kalender „Branden's bench“.
- „It's DRY.“ nach `branden_scolded` (Rettungsring). „"I'm in."“ +1.

## Ton
Verschwörerisch, so leise wie Branden eben kann (nicht sehr). Der Streich ist harmlos und kindgerecht: niemand wird nass, nichts geht kaputt.

## Offene Fäden
- Der Streichtag (q_branden_plan).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~423 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_branden_game2` — 71-q-branden.js:261 · ~423 Wörter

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
- `branden_scolded` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht met_branden › Option „"That's the ship's lifebuoy. Somebod…]

**Entscheidungen des Spielers:**
- Auswahl [wenn R_(n)(s) === r]
  - „"No. You stopped me."“ → Affection branden +1 (Told me I'd stopped him)
  - „"…Maybe a bit."“ → +q_branden_soft; Affection branden -1 (Went easy on me)
- Auswahl [wenn R_(n)(s) === r]
  - „"You played well."“
  - „"Next time I'll be faster."“ → Affection branden +1 (Promised to be faster)
- Auswahl
  - „"I'm in."“ → Affection branden +1 (Said yes to the ding)
  - „"Is a prank training?"“
  - „"What's a ding?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_branden_r2
- Affection branden +2 (Beat me fast again)
- set q_branden_P
- set q_branden_pmiss
- Notiz branden: „Has a prank planned for the Rare Hall, 'a nice one': meet him on the bench under the lamp…“

**Figuren (Anzahl Redezeilen):** branden (25)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
