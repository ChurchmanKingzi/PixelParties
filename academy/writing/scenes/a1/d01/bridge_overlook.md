---
id: bridge_overlook
title: Von der Brückennock über das Schiff
day: 1
time: 
block: Fähre
strand: spine
duty: optional
covers: [bridge_overlook]
status: ok
---

# Von der Brückennock über das Schiff

## Kurzfassung
Von der Brückennock überblickt Rowan das ganze Schiff: Leute an der Lounge-Treppe, ein Mädchen mit den Füßen über dem Kielwasser, Nathan als stacheliger Punkt im Gespräch. Je nach Stand ist am Lounge-Tisch schon etwas passiert oder es liegt noch in der Luft.

## Festgelegt
- Sicht von oben: Gruppe an der Lounge-Treppe; ein Mädchen auf der Heckreling, Füße über dem Kielwasser; eine kleine Menge um einen Poller, wo jemand mit dem Arm nach den Möwen wedelt; Nathan („a spiky dot“) redet auf dem Vordeck auf einen sehr großen Punkt (Baylee) ein.
- Ist der Tisch entschieden (`table_resolved`): Geräuschwellen aus der Lounge, „Whatever was going to happen at the table has happened.“ Sonst: ein kleiner Punkt mit Deckbox (Inya) steht am Tischende, das Deck ist still „before something happens“.
- Mit Nathan: „I'm the king of the ship!“; Baylee: „You are on a stair.“ (Achtung: Die Beschreibung zeigt Nathan unten auf dem Vordeck, während er mit `follow_nathan` zugleich neben Rowan spricht.)

## Ton
Ruhige Vogelperspektive, Figuren als Punkte; trockene Komik am Schluss.

## Offene Fäden
- Code-Unstimmigkeit: Nathan erscheint gleichzeitig unten an Deck und als Begleiter auf der Nock.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~135 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bridge_overlook` — 12-12-ferry-stern-bridge.js:1106 · ~135 Wörter

**Auslöser:**
- Platz `ferry_bridge` → `bridge_overlook`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `table_resolved` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Niederlage]; `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“); +2

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
