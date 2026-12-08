---
id: pl_find_locust
title: Ranas Locust auf dem Teppich
day: 1
time: 
block: Placement-Nachmittag
strand: spine
duty: optional
thread: placement
covers: [pl_find_locust]
status: ok
---

# Ranas Locust auf dem Teppich

## Kurzfassung
Nach Runde 1 liegt neben dem Feature-Tisch eine einzelne gesleevte Karte: Ranas Cybug LOCUST, die Karte, um die sie ihr Deck gebaut hat.

## Festgelegt
- Aktion „Something on the carpet“ in Dome 2, nur in Pause 1; setzt `pl_has_locust`.
- Matt-schwarzes Sleeve, an einer Ecke weiß gescheuert. Rowan weiß, dass Rana sie nie absichtlich liegen ließe.
- Rückgabe: persönlich in `pl1_rana` (`pl_locust_back`, Rana +2, „…Thanks.“) oder, sonst, zu Beginn von Runde 2 bei Zeynep (`pl_locust_zeynep`); dann erwähnt Rana es in Pause 2 („Don't make it a thing.“).

## Ton
Still, ein kleiner Gegenstand mit Gewicht.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~78 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl_find_locust` — 47-placement-afternoon.js:405 · ~78 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt rana_x_locust („Her deck is built around one sleeved Cybug LOCUST, scuffed white at one corner.“), rana_4 („Her Cybug list is entirely her own build and nobody on the ladder runs it the same way.“)
- +pl_has_locust
- Notiz rana: „Dropped a sleeved Cybug LOCUST by the feature table in Dome 2 after your placement game.“

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `rana_4` („Her Cybug list is entirely her own build and nobody on the ladder run…“) → Freetime rana
- `pl_has_locust` → `placement_r2` (Tag 1, „Placement Runde 2“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
<!-- GEN:END -->
