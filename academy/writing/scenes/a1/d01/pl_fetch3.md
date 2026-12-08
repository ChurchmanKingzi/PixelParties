---
id: pl_fetch3
title: Zeynep holt Rowan zu Runde 3
day: 1
time: 
block: Placement-Nachmittag
strand: spine
duty: branch
thread: placement
covers: [pl_fetch3]
status: ok
---

# Zeynep holt Rowan zu Runde 3

## Kurzfassung
Wie `pl_fetch2`, nach aufgeschobenem Aufruf zu Runde 3: Zeynep kommt, sagt wenig und wartet.

## Festgelegt
- Nur nach `pl_r3_called`; setzt `pl_r3_late`, Hana und Zeynep wissen von der Verspätung.
- „The last round, Mr. Vance. It is the only one left, which makes it the most important one by default. Come.“
- Bei den Domes sagt Zeynep gar nichts: „She simply waits, and it works.“

## Ton
Knapp, mit leiser Komik.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~66 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl_fetch3` — 47-placement-afternoon.js:300 · ~66 Wörter

**Auslöser:**
- Ereignis `pl_fetch3` → `pl_fetch3`, Tag 1

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `pl_r3_called` ← `pl_call3` (Tag 1, „Aufruf zu Runde 3“) [wenn nicht PL_HERE(s) › Option „"Tell them I'm on my way."“]; `pl_call3` (Tag 1, „Aufruf zu Runde 3“) [wenn PL_HERE(s) › Option „"One more minute."“]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +pl_r3_late
- zeynep, hana bezeugen rowan_x_late_placement („He came late to a placement round, and Ms. Kirishima wrote it down.“) — wenn nicht PL_HERE(s)
- zeynep, hana bezeugen rowan_x_late_placement („He came late to a placement round, and Ms. Kirishima wrote it down.“) — wenn PL_HERE(s)

**Figuren (Anzahl Redezeilen):** zeynep (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `pl_r3_late` → `placement_r3` (Tag 1, „Placement Runde 3“)
<!-- GEN:END -->
