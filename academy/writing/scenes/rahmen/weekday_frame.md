---
id: weekday_frame
title: Rahmen des Werktags (Verteiler)
day: rahmen
time: 
block: Werktag
strand: frame
duty: branch
thread: Werktag
covers: [wake_up, wd_ask, wd_bf_3, wd_a_3, wd_b_3, wd_bf_4, wd_a_4, wd_b_4, wd_bf_5, wd_a_5, wd_b_5]
status: ok
---

# Rahmen des Werktags (Verteiler)

## Kurzfassung
Technischer Rahmen aus 46c-weekday.js: `wake_up` ruft die Aufwachszene des Tages; `wd_bf_n` spielt das Frühstück, `wd_a_n` das Abholen und die erste Stunde, `wd_b_n` Mittag, zweite Stunde und Absetzen. Ab Tag 8 fragt `wd_ask` je Einheit, ob Rowan hingeht (Schwänzen).

## Festgelegt
- Regel: `academy/writing/WEEKDAYS.md`. Fortschritts-Flags `wd<n>_bf/pick/c1/lunch/c2/end`, Schwänzen `wd<n>_cut_1/L/2` (erst ab Tag 8).
- Die Ereignisse der Wrapper stehen vor allen anderen.

## Ton
Keine eigene Erzählung (reiner Verteiler).

## Offene Fäden
- Schwänzen und die leere Welt in Woche 2: noch nicht gestaltet.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (11, zusammen ~1 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `wake_up` — 46c-weekday.js:102 · ~0 Wörter
- `wd_ask` — 46c-weekday.js:83 · ~1 Wörter
- `wd_bf_3` — 46c-weekday.js · ~0 Wörter
- `wd_a_3` — 46c-weekday.js · ~0 Wörter
- `wd_b_3` — 46c-weekday.js · ~0 Wörter
- `wd_bf_4` — 46c-weekday.js · ~0 Wörter
- `wd_a_4` — 46c-weekday.js · ~0 Wörter
- `wd_b_4` — 46c-weekday.js · ~0 Wörter
- `wd_bf_5` — 46c-weekday.js · ~0 Wörter
- `wd_a_5` — 46c-weekday.js · ~0 Wörter
- `wd_b_5` — 46c-weekday.js · ~0 Wörter

**Auslöser:**
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)
- Ereignis `wd_bf_3` → `wd_bf_3`, Tag 3 07:10–09:00, wiederholbar
- Ereignis `wd_a_3` → `wd_a_3`, Tag 3 08:55–23:59, wiederholbar
- Ereignis `wd_b_3` → `wd_b_3`, Tag 3 10:30–23:59, wiederholbar
- Ereignis `wd_bf_4` → `wd_bf_4`, Tag 4 07:10–09:00, wiederholbar
- Ereignis `wd_a_4` → `wd_a_4`, Tag 4 08:55–23:59, wiederholbar
- Ereignis `wd_b_4` → `wd_b_4`, Tag 4 10:30–23:59, wiederholbar
- Ereignis `wd_bf_5` → `wd_bf_5`, Tag 5 07:10–09:00, wiederholbar
- Ereignis `wd_a_5` → `wd_a_5`, Tag 5 08:55–23:59, wiederholbar
- Ereignis `wd_b_5` → `wd_b_5`, Tag 5 10:30–23:59, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `wd_ask` Auswahl [über wd_a_3 › wenn !!s && s.day >= 8]
  - „Go.“
  - „Not today.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +wd3_bf (`wd_bf_3`)
- +wd3_pick — wenn nicht !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_a_3`)
- +wd3_c1 — wenn nicht !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_a_3`)
- +wd3_pick — wenn !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_a_3`)
- +wd3_c1 — wenn !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_a_3`)
- +wd3_lunch — wenn nicht !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_b_3`)
- +wd3_lunch — wenn !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_b_3`)
- +wd3_c2 — wenn nicht !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_b_3`)
- +wd3_c2 — wenn !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_b_3`)
- +wd3_end (`wd_b_3`)
- +wd4_bf (`wd_bf_4`)
- +wd4_pick — wenn nicht !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_a_4`)
- +wd4_c1 — wenn nicht !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_a_4`)
- +wd4_pick — wenn !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_a_4`)
- +wd4_c1 — wenn !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_a_4`)
- +wd4_lunch — wenn nicht !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_b_4`)
- +wd4_lunch — wenn !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_b_4`)
- +wd4_c2 — wenn nicht !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_b_4`)
- +wd4_c2 — wenn !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_b_4`)
- +wd4_end (`wd_b_4`)
- +wd5_bf (`wd_bf_5`)
- +wd5_pick — wenn nicht !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_a_5`)
- +wd5_c1 — wenn nicht !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_a_5`)
- +wd5_pick — wenn !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_a_5`)
- +wd5_c1 — wenn !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_a_5`)
- +wd5_lunch — wenn nicht !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_b_5`)
- +wd5_lunch — wenn !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_b_5`)
- +wd5_c2 — wenn nicht !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_b_5`)
- +wd5_c2 — wenn !!(s.flags || {})["wd" + s.day + "_cut_" + unit] (`wd_b_5`)
- +wd5_end (`wd_b_5`)

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `wd3_bf` → Logik in 91u-plans-d3.js
<!-- GEN:END -->
