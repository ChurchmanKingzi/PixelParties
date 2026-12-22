---
id: night_rest
title: Das Nachtstück (Schlaf, Traum, halbes Aufwachen)
day: rahmen
time: 
block: Nacht
strand: frame
duty: mandatory
thread: Werktag
covers: [night_rest]
status: ok
---

# Das Nachtstück (Schlaf, Traum, halbes Aufwachen)

## Kurzfassung
Auf schwarzem Schirm: der Schlaf (je nach Nacht Nathans Schnarchen, die Brandung oder eine Tür), ein Traumsplitter (je Morgen anders, ab Tag 3 festgelegt, sonst drei Ersatzträume), ein halbes Aufwachen („before dawn“; in der Spuknacht entfällt es, dort weckt `haunt_light` um 02:50). Löst die drei „You sleep“-Zeilen der Szene `sleep` ab.

## Festgelegt
- Die erste Nacht (Tag 1 auf 2) behält ihre Zeile (Glocke, Kettensäge) ohne Traum.
- Wissen `nathan_2` (Schnarchen), wenn der Morgen durch 3 teilbar ist.
- Traumsplitter: nie unheimlich (Akt 1 ist leicht).

## Ton
Ruhig, kurz, sinnlich.

## Offene Fäden
- Folge der Spuknacht (`haunt_light`) läuft danach, vor dem Morgen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~178 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `night_rest` — 46d-wake.js:51 · ~178 Wörter

**Auslöser:**
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `pp_day2_note` ← `day2_morning` (Tag 2, „Aufwachen und Pflichtfrühstück bei Mama“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt nathan_2 („He snores, leaves wet towels on other people's beds and eats in his.“) — wenn pp_day2_note && ((V(s).night_n || 0) % 6) === i

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
