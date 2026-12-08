---
id: or_call
title: Ruf zum Treffpunkt nach der Pause
day: 2
time: "12:05"
block: Campus-Tour
strand: spine
duty: branch
thread: orientation
covers: [or_call]
status: ok
---

# Ruf zum Treffpunkt nach der Pause

## Kurzfassung
Um 12:05 erinnert sich Rowan, falls er nicht an der Arena ist, an den Treffpunkt: Er eilt hin (5 Minuten) oder wird von der Gruppe gesehen. Ist er mehr als 20 Minuten zu spät oder außerhalb des Campus, holt ihn Nathan im Laufschritt (10 Minuten) oder ein Academy-Elektrowagen (20 Minuten).

## Festgelegt
- Einmal je Pause (`ort_called`).
- Ist Rowan in der Nähe, hebt Tavita die Liste wie eine Flagge. Holt ihn Nathan: „He counted and came up one short and sent me. He says he doesn't leave people lying around on islands.“
- Der Elektrowagen: „There's a very large young man on the Quad who won't move until you're back, and the Chancellor would like her Quad back.“
- Danach kommt immer `or_meet`.

## Ton
Komisch-gehetzt.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~247 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_call` — 51-orientation-tours.js:458 · ~247 Wörter

**Auslöser:**
- Ereignis `or_call` → `or_call`, Tag 2 11:00–15:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht s.minutes >= MEET_T(s) + LATE(V(s, "ort_pause")) || !ONCAMPUS(s) › wenn nicht …]
  - „Hurry over.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** nathan (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
