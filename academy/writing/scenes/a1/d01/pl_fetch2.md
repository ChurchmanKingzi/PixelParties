---
id: pl_fetch2
title: Zeynep holt Rowan zu Runde 2
day: 1
time: 
block: Placement-Nachmittag
strand: spine
duty: branch
thread: placement
covers: [pl_fetch2]
status: ok
---

# Zeynep holt Rowan zu Runde 2

## Kurzfassung
Hat Rowan den Aufruf zu Runde 2 aufgeschoben, steht Zeynep zwölf Minuten später an seiner Seite und führt ihn zurück.

## Festgelegt
- Nur nach `pl_r2_called`; setzt `pl_r2_late`, Hana erfährt `hana_dislike_7`, Zeynep und Hana wissen von der Verspätung (`rowan_x_late_placement`).
- „Nineteen tables, and one of them has been waiting twelve minutes. Ms. Kirishima has written down twelve. I would prefer it not to become thirteen.“
- Hana rügt es zu Beginn von Runde 2 (−1).

## Ton
Trocken, unerbittlich höflich; Zeynep ist nicht außer Atem, „which is somehow worse“.

## Offene Fäden
- Verspätung wirkt bis Runde 3 nach (Hana kommentiert).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~138 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl_fetch2` — 47-placement-afternoon.js:245 · ~138 Wörter

**Auslöser:**
- Ereignis `pl_fetch2` → `pl_fetch2`, Tag 1

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `pl_r2_called` ← `pl_call2` (Tag 1, „Aufruf zu Runde 2“) [wenn nicht PL_HERE(s) › Option „"Tell them I'm on my way."“]; `pl_call2` (Tag 1, „Aufruf zu Runde 2“) [wenn PL_HERE(s) › Option „"One more minute."“]
- `pl_zey_put2` ← `pl_call2` (Tag 1, „Aufruf zu Runde 2“) [wenn PL_HERE(s) › Option „"One more minute."“]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +pl_r2_late
- Rowan erfährt hana_dislike_7 („Lateness“) — wenn nicht PL_HERE(s)
- zeynep, hana bezeugen rowan_x_late_placement („He came late to a placement round, and Ms. Kirishima wrote it down.“) — wenn nicht PL_HERE(s)
- Rowan erfährt hana_dislike_7 („Lateness“) — wenn PL_HERE(s)
- zeynep, hana bezeugen rowan_x_late_placement („He came late to a placement round, and Ms. Kirishima wrote it down.“) — wenn PL_HERE(s)

**Figuren (Anzahl Redezeilen):** zeynep (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `pl_r2_late` → `placement_r2` (Tag 1, „Placement Runde 2“), `placement_r3` (Tag 1, „Placement Runde 3“)
<!-- GEN:END -->
