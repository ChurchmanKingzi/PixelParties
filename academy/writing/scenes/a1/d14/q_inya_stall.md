---
id: q_inya_stall
title: Commodore's run
day: 14-91
time: 
block: Ortsaktion
strand: side
duty: optional
thread: quest-inya
covers: [q_inya_stall]
status: neu
---

# Commodore's run

## Kurzfassung
Spot nach der Quest: Commodore im Auslauf, am Tag der Rota erkennbar (Livvies Bleistift, Ranas Filzstift, Baylees Großbuchstaben, Nathans Ausrufezeichen, Inyas „4 hops“, Mamas Löffelfleck). Am Samstag ist Rowan dran und kann füttern.

## Festgelegt
- Rota Mo Livvie, Di Rana, Mi Baylee, Do Nathan, Fr Inya, Sa Rowan, So Mama; Gefallene und der Wirt fallen stumm an Mama (OPEN O-160).
- Rückwirkend steht der alte Auslauf schon vor der Quest auf der Karte: leer, ohne Dach (Sparren, ein loses Brett, Löcher im Draht; `71-q-inya-hutch.js`).
- Ambient nach der Quest (Freetime-Pools in 93-talk-g1/g2): Inya zählt Commodores Hopser, Livvie hat die Rota nachinitialisiert, Rana hat dienstags („Best one on the row.“), Nathan bringt ihm donnerstags Sitzen bei, Baylee: „Roof's dry. Rabbit's dry.“

## Ton
Kurz, freundlich, Alltag.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~100 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_stall` — 71-q-inya.js:831 · ~100 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn FEEDER(s) === "rowan" && V(s, "q_inya_stall_fed") !== s.day]
  - „Feed him: hay first, then greens, then the saucer.“ (nur wenn FEEDER(s) === "rowan" && V(s, "q_inya_stall_fed") !== s.day) → set q_inya_stall_fed
  - „Leave him to it.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
