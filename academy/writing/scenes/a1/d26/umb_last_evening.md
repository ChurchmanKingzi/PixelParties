---
id: umb_last_evening
title: Der letzte Freitagabend auf den Stufen von Fünf
day: 26
time: "18:00"
block: Bewegung IV „The Door“
strand: main
duty: skippable
thread: umbra
covers: [umb_last_evening]
status: ok
---

# Der letzte Freitagabend auf den Stufen von Fünf

## Kurzfassung
Freitag, Tag 26: Auf den Stufen von Bungalow 5 steht eine umgedrehte Kiste als Kartentisch; Ed und Viktor spielen, Tomi führt Buch (oder ist beim Draft). Viktor sagt „Sunday“, erzählt (falls noch nicht) vom Hüter, nickt nur, oder sieht im Bruch-Fall nicht auf. Rowan fordert Viktor zu einer Partie, sieht zu oder wünscht gute Nacht.

## Festgelegt
- Tag 26, 18:00–22:30 auf dem Steg der Commons; einmal (`umb_last_done`). Nur ein Tupfer, kein Omen: nichts weist auf die Nacht von Tag 26 hin, niemand wird hervorgehoben oder beschützt.
- Bewohner von Bungalow 5: Ed, Tomi, Viktor. Vor 18:20 und ab 21:40 alle drei (Viktor verliert ausnahmsweise eine Hand an Ed und zahlt in Jerky; Tomi spielt nicht, er trägt es ins Buch ein); dazwischen ist Tomi beim Friday Night Draft in der Stadt, Ed verliert "with enormous dignity" ("It's called the long game.").
- Viktor: mit `umb_sunday` nur "Sunday."; mit Vertrauen, ohne Türnacht und noch ohne Sonntag kommt er an die Reling: "The keeper was in there. Last night. … He wants us Sunday." → `umb_sunday`, `silas_x_sunday`, `silas_x_sits_in_room9`; sonst ein Nicken; mit `viktor_cut_off` sieht er nicht auf.
- Partie mit Viktor (nicht im Bruch-Fall) → `duelw_viktor`, +1. Zusehen: "It is an entirely ordinary Friday, and very good." Gute Nacht: Ed sagt es dreimal zurück.

## Ton
Warmer, gewöhnlicher Abend am Meer; Leichtigkeit ohne Vorahnung.

## Offene Fäden
- keine (Sonntag bleibt offen, s. `umb_door`)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~277 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_last_evening` — 59-arc1-door.js:542 · ~277 Wörter

**Auslöser:**
- Ereignis `umb_last_evening` → `umb_last_evening`, Tag 26 18:00–22:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Challenge Viktor to a casual game on the crate.“ (nur wenn !f(s)) → Affection viktor +1 (A game on the steps, the last Friday)
  - „Sit on the step and watch for a while.“
  - „Say goodnight and move on.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_last_done
- Rowan erfährt silas_x_sunday („He told Viktor to come to the lighthouse on Sunday, after he has wound the clock, and to …“), silas_x_sits_in_room9 („He sits in room 9 of Umbra House some nights, the lantern turned low and his cap in his h…“) — wenn f.every(g => g(s))
- +umb_sunday — wenn f.every(g => g(s))

**Figuren (Anzahl Redezeilen):** viktor (2), ed (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
