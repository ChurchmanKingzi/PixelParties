---
id: lunch_3
title: Mittagessen in der Mess (Mittwoch)
day: 3
time: "11:00"
block: Mittag
strand: frame
duty: mandatory
thread: weekday
covers: [lunch_3]
status: ok
---

# Mittagessen in der Mess (Mittwoch)

## Kurzfassung
Das Mittagessen an Tag 3 spielt in der Mess („The Mess“, Ort `cafeteria`) zwischen Lore & History und Table Practicum. Rowan sieht die Tafel (Fish Pie, Lentil Stew, Chef's Gamble), denkt an Ashdowns Namensaufruf zurück und stellt fest, dass an drei Tischen jemand unter dem Tablettrand Fionas schwarz umrandete Einladung zum Bonfire Pit liest. Dann wählt er einen von vier Plätzen; die Tischszenen stehen auf der Karte `lunch_3_tables`.

## Festgelegt
- Beginn: Ort `cafeteria` (`goto`, `travel: 0`), Uhr mindestens 11:00; Ende: Uhr mindestens 12:10, Szene endet in der Mess (`endAt`). Unterricht 2 (Table Practicum, Trial Domes) um 12:30. Die Szene setzt kein „Mittag erledigt“-Flag (das macht der Wrapper des Wochentags-Moduls).
- Rückblick auf Lore: je nach `umb_rc_viktor` / `umb_rc_ashdown` / `umb_rc_notes` ein anderer Gedanke über den Namensaufruf; ohne `umb_lore_attended` („I missed Lore.“).
- Truth or Dare heute Abend ist Vorfreude: Fionas Karten liegen nur bei den Eingeladenen (wer keine hat, tut unbeteiligt), Tomi nimmt Quoten auf „who says Dare first“. Nichts über den Abend selbst.
- Wahl „Where do you sit?“ mit genau vier Plätzen: Nathan und Baylee (`nathan`), Fenstertisch Bungalow 3 (`love`; heute noch keine Love-Interest-Bindung), Bungalow 6 (`commons`), Rare Hall (`far`). Setzt `vars.wd_lunch_table` auf `nathan`, `love`, `commons` oder `far`.
- Ausleitung: Glocke 12:10, Table Practicum um halb eins, Coach Rox „does not do late“.

## Ton
Trocken, laut, warm: Die Mess als Ort, an dem man zum ersten Mal einen Alltag spürt. Der einzige Schatten ist Ashdowns Bleistift.

## Offene Fäden
- Der Abend (Truth or Dare, 21:45) löst Nathans, Sammys und Dmitris Vorfreude ein; Nathan fragt am nächsten Mittag nach (`lunch_4`, `lt4_nathan`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~336 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lunch_3` — 46g-lunch.js:47 · ~336 Wörter

**Auslöser:**
- aufgerufen von `wd_b_3` in `weekday_frame` (täglich, „Rahmen des Werktags (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_lore_attended` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“)
- `umb_rc_ashdown` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn nicht s.minutes > HM("09:03") › Option „Watch Professor Ashdown.“]; `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn s.minutes > HM("09:03") › Option „Watch Professor Ashdown.“]
- `umb_rc_notes` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn nicht s.minutes > HM("09:03") › Option „Get your pencil out. Tak…]; `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn s.minutes > HM("09:03") › Option „Get your pencil out. Take note…]
- `umb_rc_viktor` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn nicht s.minutes > HM("09:03") › Option „Watch the boy at the bac…]; `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn s.minutes > HM("09:03") › Option „Watch the boy in the corner.“]

**Entscheidungen des Spielers:**
- „Where do you sit?“
  - „[[nathan|The spiky-haired boy]] is waving a fork at you from the end by the doors. [[baylee|Baylee]] has saved the othe…“
  - „The window table: [[inya|the girl with the bunny clip]], [[livvie|the girl with the clipboard]] and [[rana|the scowling…“
  - „The far corner, where [[sammy|the boy in the long black coat]], [[tobias|the boy with the broken nose]] and [[dmitri|th…“
  - „The Rare Hall bench along the wall, where a chef's bandana, a microphone and a very round pair of glasses are waving yo…“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
