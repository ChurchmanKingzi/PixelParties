---
id: q_dmitri_start
title: The Card at Three O'Clock I – Die letzte Karte
day: 39-46
time: "19:00"
block: Abend / Student Lounge
strand: side
duty: skippable
thread: quest-dmitri
covers: [q_dmitri_start]
status: neu
---

# The Card at Three O'Clock I – Die letzte Karte

## Kurzfassung
Abends im guten Sessel der Student Lounge legt Dmitri seinen Karteikartenstapel aus wie eine Patience. Jede Karte hat eine Minute in der Ecke, nur eine hat 3:00 und einen so oft durchgestrichenen Titel, dass das Papier weich ist: „the last one“. Er braucht jemanden, der um drei wach ist und die Wahrheit sagt. Drei Nächte auf seiner Veranda (Bungalow 6): ohne Mond, bei halbem, bei vollem.

## Festgelegt
- Start der Quest „The Card at Three O'Clock“ (70-quests.js): 50 Zuneigung, 19:00–23:00 in der Student Lounge, wenn Dmitri laut Tagesplan dort ist; nur wenn der ganze Plan geht (dunkle Nacht in 1–9 Tagen, dann die nächste Halbmond-, dann die nächste Vollmondnacht, keine an einem gesperrten Abend; OPEN O-185). Praktisch Start Tag 39–46 (alle Nächte liegen vor der Ausgangssperre ab Tag 67). Dmitri ist weder Wirt noch Opfer: keine Visitor-Fassung.
- Der Mond wird nicht angezeigt (OPEN O-184), nur Dmitri nennt ihn („There is no moon then, or none worth the name“). Der Kalender trägt „Dmitri, 3 a.m.“ ohne Mond.
- Er klopft nicht („A man who is asleep has earned it“): Rowan muss wach sein, also als erstes Getränk des Tages Kaffee aus dem Café Cantrip oder den Last Call aus dem Mulligan (drinks.js). Erst beim zweiten Versuch derselben Phase klopft er.
- Warum der Mond (Pflichtzeile, nicht nur auf Nachfrage): sein Deck zählt die Phasen, also muss die Karte jeden Himmel kennen („A card tested under one sky only learns one sky.“).
- Wissen `dmitri_x_one_card` (rückwirkend auch nachts in `93-talk-g2.js`, Woche 2 ab Friendly: „The last one.“), `dmitri_like_6` (der Mond). „Count me in.“ +1, „I'll be awake.“ +1.

## Ton
Leise, genau, nachtwach. Dmitri in ganzen Sätzen ohne Kurzformen, trocken, ohne Selbstmitleid; kein Wort über den Vater, kein „I'm tired“.

## Offene Fäden
- Die erste Nacht, ohne Mond (q_dmitri_dark).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~538 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_dmitri_start` — 71-q-dmitri.js:183 · ~538 Wörter

**Auslöser:**
- Ereignis `ev_q_dmitri_start` → `q_dmitri_start` 19:00–23:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `talk_dmitri_playtest` ← Freetime dmitri [wenn nicht !!s.flags[k] › Option „"I could be awake at three."“ › wen…]
- weiß `dmitri_x_one_card` („One card in his brick has never worked. He makes it again every week …“) ← Freetime dmitri [wenn nicht !!s.flags[k] › Option „"Why the times in the corner?"“ › O…]

**Entscheidungen des Spielers:**
- Auswahl
  - „"Three in the morning? Really?"“
  - „"What does it do?"“
  - „"Count me in."“ → Affection dmitri +1 (Said yes to three o'clock)
- Auswahl
  - „"You know the moon's calendar by heart?"“
  - „"Fair enough."“
- Auswahl
  - „"And if I fall asleep anyway?"“
  - „"I'll be awake."“ → Affection dmitri +1 (Promised to be awake at three)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_dmitri_n1
- Rowan erfährt dmitri_x_one_card („One card in his brick has never worked. He makes it again every week and throws it away; …“)
- Rowan erfährt dmitri_like_6 („Quiet, the sea at night, the moon“)
- Notiz dmitri: „Has one card he can never get right, 'the last one', with 3:00 in its corner. You are to …“
- +q_dmitri_told

**Figuren (Anzahl Redezeilen):** dmitri (16)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_dmitri_told` → Logik in 71-q-dmitri.js
<!-- GEN:END -->
