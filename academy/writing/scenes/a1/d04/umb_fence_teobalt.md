---
id: umb_fence_teobalt
title: Teobalt am Tor von Umbra House
day: 4-7
time: "14:00"
block: Bewegung I „Closed“
strand: main
duty: optional
thread: umbra
covers: [umb_fence_teobalt]
status: ok
---

# Teobalt am Tor von Umbra House

## Kurzfassung
Tag 4–7 nachmittags steht Teobalt unten am Tor von Umbra House mit Klemmbrett. Rowan spricht ihn an; er stellt sich vor (falls nötig), will einen Zeugen und vermisst das Dach – davor läuft `umb_fence`, wenn Rowan noch nie oben war.

## Festgelegt
- Teobalt steht Tag 4–7, 14:00–17:00 am Tor, bis er das Dach vermessen hat (`teobalt_x_measured_umbra`).
- Unbekannt: "Teobalt Fullington, Rare Hall. … You're not on any rota for up here. Neither am I. That's why I came." → `met_teobalt`. Bekannt: "Rowan. … Good. A witness. I've been up here forty minutes and I don't trust a thing I've measured on my own."
- Setzt `vars.umb_with = "teobalt"`; ohne `umb_fence_seen` folgt `umb_fence` (darin bei „Dach peilen“ `umb_teobalt_roof`), sonst direkt `umb_teobalt_roof` (`umb_fence_roof` wird nachgetragen).

## Ton
Trockene Pedanterie, freundlich; Teobalt trägt.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~54 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_fence_teobalt` — 56-arc1-closed.js:378 · ~54 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_fence_roof` ← `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“) [Option „Stand back and study the roof.“ › wenn !(s.flags || {})[k]]
- `umb_fence_seen` ← `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“) [wenn nicht !!(s.flags || {})[k]]
- weiß `teobalt_x_measured_umbra` („He measured Umbra House's roofline with a pencil at arm's length, thr…“) ← `umb_teobalt_roof` (Tag 4–7, „Level, level, level“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt teobalt kennen (Teobalt Fullington)
- $umb_with = ""

**Figuren (Anzahl Redezeilen):** teobalt (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
