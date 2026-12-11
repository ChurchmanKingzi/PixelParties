---
id: q_branden_start
title: Under Sixteen I – Der Brief (bis Zug acht)
day: 8-60
time: "14:00"
block: Nachmittag / Student Lounge
strand: side
duty: skippable
thread: quest-branden
covers: [q_branden_start, q_branden_game1]
status: neu
---

# Under Sixteen I – Der Brief (bis Zug acht)

## Kurzfassung
Nachmittags an seinem Duelltisch in der Student Lounge sitzt Branden über einem Brief vom Verband, eine Zeile so oft nachgezogen, dass das Papier glänzt: CATEGORY: UNDER SIXTEEN, Georgies Klasse. Die Großen rollen einen dort in wenigen Zügen über. „Do it like they do. Beat me by turn eight.“ Drei Partien, acht, sieben, sechs; er zählt laut mit und schreibt danach auf, wo er falsch lag.

## Festgelegt
- Start der Quest „Under Sixteen“ (70-quests.js): 50 Zuneigung, Tag 8–60, nie an Tag 12, 19, 20, 23, 26, 27, 47 (OPEN O-181); Ereignis 14:00–16:30 in der Student Lounge, wenn Branden laut Tagesplan dort ist. Branden ist weder Wirt noch Opfer: keine Visitor-Fassung.
- Der Brief kam mit der Fähre (OPEN O-179); Fakten `branden_5` (falls noch nicht bekannt), `branden_x_u16_letter`, `branden_x_u16_fast` („I've never been beaten by turn eight. Not since I was SEVEN.“). Nach `beat_branden` ist es auch seine Revanche von der Fähre.
- Kein Schonen: „That's a rule. It's MY rule.“ Ziel-Duell `q_branden_game1` gegen Hot Stuff, `goal: { winBy: 8 }` (OPEN O-180: Anhalt aus den CPU-Profilen, nicht im Simulator gemessen), danach 30 Minuten. Ausgang in `q_branden_r1` (met = Ziel erreicht | late = Server-Grund `goal_missed`, Zeit um | lost = alles andere: Branden gewinnt, Aufgabe, verwirkt, Startfehler) und `q_branden_t1`. Schonen erkennt das Spiel nicht; Rowan gibt es auf Brandens Frage selbst zu. „Did you go EASY?“: „…Maybe a bit.“ setzt `q_branden_soft`, −1.
- Der Zugzettel ([NEU], `branden_x_turn_sheet`): Zug, in dem es gekippt ist, in Großbuchstaben, ausgeschrieben. Rückwirkend: Smalltalk über Zugnummern und Küchenwecker in `93-talk-g4.js`.
- „Not today.“: Partie 1 später an seinem Tisch („"Eight, then?"“, 14:00–17:00, eine Partie je Tag).
- „"What do you need?"“ +1, „"You'll be fine. You're a champion."“ −1; nach der Partie +2 (Beat me fast, like they do).

## Ton
Laut, schnell, in Großbuchstaben, und darunter die kleine, schnelle Angst („Georgie's category.“). Rowan ist der ältere Freund, der ernst nimmt, was ein Zehnjähriger ernst meint.

## Offene Fäden
- Partie 2 und der Streich (q_branden_game2).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~993 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_branden_start` — 71-q-branden.js:227 · ~648 Wörter
- `q_branden_game1` — 71-q-branden.js:268 · ~345 Wörter

**Auslöser:**
- Ereignis `ev_q_branden_start` → `q_branden_start` 14:00–16:30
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
- `beat_branden` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn met_branden › Option „"Do you want a game, Branden?"“ › wenn !fl…]
- weiß `branden_5` („Next year he is too old for the ten-and-under category and has to pla…“) ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht (chat_branden_1 || !branden_said_champion) && (chat_brande…]; Freetime branden [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › Option „…]

**Entscheidungen des Spielers:**
- `q_branden_start` Auswahl
  - „"What do you need?"“ → Affection branden +1 (Asked what I needed)
  - „"You'll be fine. You're a champion."“ → Affection branden -1 (Told me I'd be fine)
  - „Sit down across from him and wait.“
- `q_branden_start` Auswahl
  - „"Deal."“
  - „"Not today."“
- `q_branden_start` Auswahl [wenn R_(n)(s) === r]
  - „"No. You stopped me."“ → Affection branden +1 (Told me I'd stopped him)
  - „"…Maybe a bit."“ → +q_branden_soft; Affection branden -1 (Went easy on me)
- `q_branden_start` Auswahl [wenn R_(n)(s) === r]
  - „"You played well."“
  - „"Next time I'll be faster."“ → Affection branden +1 (Promised to be faster)
- `q_branden_start` Auswahl [wenn R_(n)(s) === r]
  - „"Where did it go wrong?"“ → Affection branden +1 (Made me find the turn myself)
  - „"You were setting up. I was hitting."“
- `q_branden_game1` Auswahl [wenn R_(n)(s) === r]
  - „"No. You stopped me."“ → Affection branden +1 (Told me I'd stopped him)
  - „"…Maybe a bit."“ → +q_branden_soft; Affection branden -1 (Went easy on me)
- `q_branden_game1` Auswahl [wenn R_(n)(s) === r]
  - „"You played well."“
  - „"Next time I'll be faster."“ → Affection branden +1 (Promised to be faster)
- `q_branden_game1` Auswahl [wenn R_(n)(s) === r]
  - „"Where did it go wrong?"“ → Affection branden +1 (Made me find the turn myself)
  - „"You were setting up. I was hitting."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_branden_d0 (`q_branden_start`)
- Rowan erfährt branden_5 („Next year he is too old for the ten-and-under category and has to play the under-sixteens…“), branden_x_u16_letter („A letter from the federation came for him on the ferry: next season he plays in CATEGORY:…“) (`q_branden_start`)
- Rowan erfährt branden_x_u16_fast („He has never been beaten by turn eight since he was seven. The under-sixteens he watched …“) (`q_branden_start`)
- Notiz branden: „Next year he has to play the under-sixteens, Georgie's category, where the big kids win f…“ (`q_branden_start`)
- set q_branden_r1 (`q_branden_start`)
- Rowan erfährt branden_x_turn_sheet („For his training against the under-sixteens he keeps a turn sheet: the turn he was beaten…“) (`q_branden_start`)
- Affection branden +2 (Beat me fast, like they do) (`q_branden_start`)
- set q_branden_r1 (`q_branden_game1`)
- Rowan erfährt branden_x_turn_sheet („For his training against the under-sixteens he keeps a turn sheet: the turn he was beaten…“) (`q_branden_game1`)
- Affection branden +2 (Beat me fast, like they do) (`q_branden_game1`)

**Figuren (Anzahl Redezeilen):** branden (57)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
