---
id: lounge_benches
title: Unter den Lounge-Bänken – Teobalts Hefter
day: 1
time: 
block: Fähre (Lounge)
strand: spine
duty: optional
thread: ferry-finds
covers: [lounge_benches]
status: ok
---

# Unter den Lounge-Bänken – Teobalts Hefter

## Kurzfassung
Rowan kriecht unter den gepolsterten Lounge-Bänken entlang und findet neben Kleinkram einen schweren türkisfarbenen Hefter mit „TEOBALT F.“ darauf, den er einsteckt.

## Festgelegt
- Unter den Bänken: eine Blechflöte, eine Socke, elf Brezelkrümel.
- Hinter der dritten Reisetasche: schwerer türkisfarbener (teal) Hefter, auf dem Boden schabloniert „TEOBALT F.“ und darunter „IF FOUND, PLEASE STAPLE NOTHING.“ Rowan nimmt ihn als Gegenstand „Teobalt's stapler“ (`found_stapler`); Rowan weiß damit, dass Teobalt Schreibwaren liebt (`teobalt_like_5`).
- Mit Nathan: Er hat eine Socke verloren; Baylee: „You lost four.“ – Rowan weiß, dass Nathan ständig Socken verliert (`nathan_x_loses_socks`, vier allein auf der Überfahrt).

## Ton
Kleine Fundszene, trocken-detailverliebt (Listenkomik), Rowans Gewissen als Pointe.

## Offene Fäden
- Rückgabe des Hefters an Teobalt (`found_stapler` → `meet_teobalt`/`teobalt_stapler`).
- Nathans verlorene Socken als Running Gag.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~99 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lounge_benches` — 11-11-ferry-lounge.js:145 · ~99 Wörter

**Auslöser:**
- Platz `ferry_lounge` → `lounge_benches`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_like_5 („Stationery“)
- +found_stapler
- Rowan erfährt nathan_x_loses_socks („He loses socks constantly: four on the crossing alone.“) — wenn nicht !(follow_nathan) › wenn nicht !(follow_baylee)

**Figuren (Anzahl Redezeilen):** baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `found_stapler` → `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“), Logik in 00-world.js
<!-- GEN:END -->
