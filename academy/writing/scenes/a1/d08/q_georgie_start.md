---
id: q_georgie_start
title: Ember's Wing I – „She's resting.“
day: 8-75
time: "14:00"
block: Nachmittag / Spectral Terrace
strand: side
duty: skippable
thread: quest-georgie
covers: [q_georgie_start]
status: neu
---

# Ember's Wing I – „She's resting.“

## Kurzfassung
Auf der Spectral Terrace spielt Georgie eine Übungspartie gegen sich selbst und bietet Rowan die andere Seite an. Mitten im Spiel merkt Rowan, dass die Tischkante leer ist: Ember sitzt nicht dort, sondern unter Georgies zusammengelegter Strickjacke auf dem Stuhl. „She's resting.“ Beim Gehen knöpft Georgie die Jacke über Ember zu und hält die Hand darauf wie einen Deckel.

## Festgelegt
- Start der Quest „Ember's Wing“ (70-quests.js): 50 Zuneigung, Tag 8–75, nie an Tag 12, 19, 20, 23, 26, 27, 47; Ereignis 14:00–17:00 auf der Spectral Terrace, nur wenn Georgie laut Tagesplan dort ist und es nicht nass ist. In Pippa-Läufen sperrt der Rahmen den Start ab Tag 26 (Georgie ist Opfer). `QUEST.begin`, Stufe 1.
- Erzählte Übungspartie, kein Duell; Georgie gewinnt in acht Zügen und sagt leise „Sorry“. Ihr Tisch-Register („Don't play the Spell first.“) gegen das leise Register abseits.
- Ember sitzt sonst bei jedem Spiel auf der Tischkante, dem Gegner zugewandt (Fakt `georgie_2`, hier gelernt); heute unter der Strickjacke. Alle drei Antworten führen weiter, keine Zuneigung.
- Notiz zu Georgie. Ab hier Stimmung `q_georgie_mood` (talkMood) bis zum Ja.

## Ton
Leise, genau beobachtet; Georgie am Tisch klar und kurz, abseits zögernd. Kein Drama, nur eine leere Tischkante.

## Offene Fäden
- Spuren bei Jessica, Pippa und Georgie selbst an einem späteren Tag (`q_georgie_ask`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~332 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_georgie_start` — 71-q-georgie.js:134 · ~332 Wörter

**Auslöser:**
- Ereignis `ev_q_georgie_start` → `q_georgie_start` 14:00–17:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `georgie_2` („Her dragon plush is called Ember and sits on the table edge at every …“) ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(met_georgie)]; `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done › Option „"Where does the dragon sit, wh…]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“); `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"White and gold on your collar. That's the tower, isn't it?"“…]; +6

**Entscheidungen des Spielers:**
- Auswahl
  - „"Where's Ember today?"“
  - „"Is Ember all right?"“
  - „Say nothing. Play your turn.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_georgie_d0
- Rowan erfährt georgie_2 („Her dragon plush is called Ember and sits on the table edge at every match.“)
- Notiz georgie: „Played a practice hand with her on the Spectral Terrace. Ember wasn't on the table edge, …“

**Figuren (Anzahl Redezeilen):** georgie (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
