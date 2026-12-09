---
id: umb_ghost_inside
title: Wache unter dem Baum, während der Quad zusieht
day: 22
time: "21:30"
block: Bewegung III „Inside“
strand: main
duty: branch
thread: umbra
covers: [umb_ghost_inside]
status: ok
---

# Wache unter dem Baum, während der Quad zusieht

## Kurzfassung
Fassung B: Rowan folgt Viktor um halb zehn hinauf und hält unter dem Baum Wache, während Viktor mit der Lampe durch das Erdgeschoss geht. Unten auf dem Quad blitzt zwischen den Taschenlampen Nathans Pfanne. Viktor löscht das Licht und wartet, bis den Zuschauern langweilig wird – elf Minuten.

## Festgelegt
- Nur mit `umb_gw_b`. Rowan betritt das Haus in dieser Nacht NICHT (F1); er steht unter dem Baum, sieht Pfad und Campus.
- Viktor geht "shelf by shelf" durch Küche, Gemeinschaftsraum, Duellraum. 22:44: Rowan flüstert durch den Laden: "Seven. And a pan." – "Your roommate has brought a pan."
- 22:52 Lampe aus: "Twelve minutes. Then they get bored." Es werden elf; die Lampen ziehen ab, angeführt von einer hohen Laterne (Tavita). "He's better at being bored than I'd have thought." Viktor trägt nichts heraus ("He never does").
- Zurück 23:40 über Sternwarte und Bibliotheksmauer. Nathan im Bett, die Pfanne daneben wie ein Schwert: "You MISSED it. There was a GHOST. Tavita brought cocoa."
- Setzt `umb_gw_done`, `umb_ghost_was_us`, `nathan_x_ghost_watch`; viktor +1.
- Später verrät Silas (`umb_door`), dass er in dieser Nacht auf der Treppe im Haus war und die Zuschauer zählte – Rowan und Viktor merken es hier nicht.

## Ton
Komplizenhafte Spannung mit Pointe (die Pfanne); Viktor fast amüsiert.

## Offene Fäden
- Tavitas Morgensatz (`umb_gw_tavita`).
- Silas im Haus (Auflösung in `umb_door`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~348 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_ghost_inside` — 58-arc1-inside.js:803 · ~348 Wörter

**Auslöser:**
- Ereignis `umb_gw_b_fetch` → `umb_ghost_inside`, Tag 22 21:30–22:10
- Ereignis `umb_gw_b_go` → `umb_ghost_inside`, Tag 22 21:30–22:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_gw_done
- +umb_ghost_was_us
- Rowan erfährt nathan_x_ghost_watch („He held a ghost watch on the Quad with a frying pan, 'in case', and called it a total suc…“)
- Affection viktor +1 (Kept watch on ghost night)

**Figuren (Anzahl Redezeilen):** viktor (5), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_gw_done` → Logik in 58-arc1-inside.js
- `umb_ghost_was_us` → `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“), `umb_door` (Tag 25, „Die Tür von Zimmer 9“), Logik in 58-arc1-inside.js, Logik in 93-talk-g2.js
<!-- GEN:END -->
