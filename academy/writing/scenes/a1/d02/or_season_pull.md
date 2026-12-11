---
id: or_season_pull
title: Nathan holt Rowan zur Saisoneröffnung
day: 2
time: "08:05"
block: Ladder-Tafel
strand: spine
duty: branch
thread: ladder
covers: [or_season_pull]
status: ok
---

# Nathan holt Rowan zur Saisoneröffnung

## Kurzfassung
Sicherheitsnetz: Steht Rowan um 08:05 nicht auf dem Quad, schlägt die Uhr, und Nathan holt ihn im Laufschritt am Ärmel zur Rede („Mama said nobody gets lost!“). Kennt Rowan Nathan nicht, folgt er einfach der Menge den Hügel hinauf.

## Festgelegt
- Ereignis an Tag 2 von 08:05 bis 08:20, nur wenn Rowan nicht auf dem Quad ist und `or_season_seen` fehlt. Die Rede ist Pflicht.
- Setzt `or_season_late`, löst die alte Follower-Reihe auf, kostet 3 Minuten Weg und führt dann in `or_season`.
- Im aktuellen Ablauf (Frühstück → Tafel → Rede, alles auf dem Quad) greift die Szene nur nach Abweichungen oder in alten Spielständen.
- Nathan beruft sich auf Mamas Regel „nobody gets lost“.

## Ton
Kurz, gehetzt, komisch.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~61 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_season_pull` — 46-day2-breakfast.js:163 · ~61 Wörter

**Auslöser:**
- Ereignis `or_season_pull` → `or_season_pull`, Tag 2 08:05–08:20

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); `placement_r3` (Tag 1, „Placement Runde 3“) [wenn $placement_r3 === id]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; +2
- `or_season_late` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
