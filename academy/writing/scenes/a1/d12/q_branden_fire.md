---
id: q_branden_fire
title: Under Sixteen V – Marshmallows, zuerst angesehen
day: 12-128
time: "17:15"
block: Abend / Bonfire Pit
strand: side
duty: skippable
thread: quest-branden
covers: [q_branden_fire]
status: neu
---

# Under Sixteen V – Marshmallows, zuerst angesehen

## Kurzfassung
Am Freitagsfeuer der Commons röstet Branden Rowan einen Marshmallow (schwarz bis innen). Zwei Zweitsemester setzen sich dazu und fragen mit einem Nicken, wer das ist. Rowans Antwort entscheidet, wen alle zuerst ansehen. Dann gibt Branden ihm den Zettel: vorn die drei Partien, hinten in großen, zweimal nachgezogenen Buchstaben TRAINING PARTNER.

## Festgelegt
- 17:15–18:30 an der Bonfire Pit am Tag F. „"This is Branden. My training partner."“ +3, setzt `q_branden_partner` (alle sehen Branden zuerst an, er sagt nichts als „…Yeah.“); „National champion …“ +2 („I didn't even have to SAY it.“); ihn selbst vorstellen lassen: die Zweitsemester lachen, er wird kleiner. Bibel `branden_want`: ohne Rettungsring zuerst angesehen werden.
- Das Andenken: der Zugzettel (Fakt `branden_x_training_partner`), Gegenstand „Branden's Turn Sheet“ (16×16-Sprite in `sprites-items.js`, Pockets › Bag) und Form des Skills „Too Much“ (`QUEST.finish`). „"Thank you, Branden."“ → „Partners don't SAY thank you.“ (nicht sein Schmerzsatz „Don't write that down.“).
- Nach `branden_marshmallow_pact`: „The volcano's still OWED.“
- Termin: am selben Freitag, wenn Partie 3 bis 16:45 endet, sonst der nächste Freitag außer Tag 19 (Cup) und 47 (Zwischenprüfungen); Tag 12 und 26 gehen. Branden sagt es mit den Freitagen dazwischen an („Not this one, the one AFTER“) und nennt den Grund (Cup, Exams).
- Baylee (bekannt, nicht ausgehöhlt) sitzt auf dem nächsten Stamm (bleibt sichtbar) und bringt ihn kurz vor sieben („Nearly seven.“) langsam den Hügel hinauf (Rückgriff auf `baylee_x_walked_branden`); sonst holt ihn Thandi mit dem grünen Buch. Szene endet 18:45.
- Verpasstes Feuer: einmal auf den nächsten Freitag („I toasted YOURS as well. Baylee ate it.“, ohne Baylee „A second-year ate it.“, −1; der Kalender zeigt den neuen Freitag erst, wenn Branden ihn genannt hat), beim zweiten Mal endet die Quest still (`QUEST.fail`, `q_branden_lapsed`; OPEN O-182).

## Ton
Warm, klein, ein Feuer, ein Kind, das ernst genommen wird. Rowans Satz ist der Höhepunkt der Quest; danach nur noch Zettel und Heimweg.

## Offene Fäden
- `q_branden_partner`: bisher nur eine Smalltalk-Zeile („PARTNER.“, `93-talk-g4.js`; OPEN O-183).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~533 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_branden_fire` — 71-q-branden.js:454 · ~533 Wörter

**Auslöser:**
- Ereignis `ev_q_branden_fire` → `q_branden_fire` 17:15–18:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `branden_marshmallow_pact` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht (chat_branden_1 || !branden_said_champion) && (chat_brande…]

**Entscheidungen des Spielers:**
- Auswahl
  - „"This is Branden. My training partner."“ → +q_branden_partner; Affection branden +3 (Called me his training partner, at the fire)
  - „"National champion. Ten and under. Two years running."“ → Affection branden +2 (Told them I'm a champion, so I didn't have to)
  - „Let him introduce himself.“
- Auswahl
  - „Fold it up and put it away carefully.“
  - „"Thank you, Branden."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt branden_x_training_partner („He gave Rowan his turn sheet at the fire in the Commons. On the back, in capitals: TRAINI…“)
- Notiz branden: „At the Friday fire he gave you his turn sheet from your three training games. On the back…“
- time_set 

**Figuren (Anzahl Redezeilen):** branden (11), baylee (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_branden_partner` → Logik in 93-talk-g4.js
<!-- GEN:END -->
