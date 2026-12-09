---
id: umb_viktor_sunday
title: The keeper was in there
day: 26
time: "07:00"
block: Bewegung IV „The Door“
strand: main
duty: branch
thread: umbra
covers: [umb_viktor_sunday]
status: ok
---

# The keeper was in there

## Kurzfassung
War Rowan nicht mit an der Tür, geht Viktor am Morgen von Tag 26 auf dem Steg neben ihm her – nach Kiefern und altem Staub riechend – und meldet in zwei Sätzen: Der Hüter war drin, er will sie am Sonntag sehen, und an seiner Wand hängt eine Zeichnung von Viktor. Hat Rowan es Tavita erzählt, geht Viktor nur vorbei, ohne ihn anzusehen.

## Festgelegt
- Standardfassung von S30 im Off: In der Nacht 25/26 ist Viktor auf jedem Pfad allein (oder mit Rowan) zu Zimmer 9 gegangen und hat Silas dort gefunden; Silas brachte ihn über den Vorderweg zurück (Dmitris Log: 00:47, "with the keeper").
- Läuft Tag 26 07:00–12:00 auf dem Steg, ohne `umb_door_night`, mit `viktor_trust` oder `umb_told_tavita`.
- Mit Vertrauen: "The keeper was in there. … He wants us Sunday." … "There's a drawing of mine on his wall." → `umb_sunday`, `silas_x_sunday`, `silas_x_sits_in_room9`. Was hinter der Tür war, sagt er nicht.
- Mit `umb_told_tavita` (`viktor_cut_off`): Viktor geht dicht an Rowan vorbei "and doesn't look at you. It is very thorough, the way he doesn't look."
- Ohne Vertrauen und ohne Tavita: keine Szene; Rowan erfährt nichts (nur Dmitris Log).

## Ton
Knapp, Viktor als Berichterstatter, der mehr verschweigt als sagt; im Bruch-Fall kalt.

## Offene Fäden
- Sonntag (Tag 28) am Leuchtturm.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~111 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_viktor_sunday` — 59-arc1-door.js:510 · ~111 Wörter

**Auslöser:**
- Ereignis `umb_viktor_sunday` → `umb_viktor_sunday`, Tag 26 07:00–12:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_told_tavita` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s…]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_sunday — wenn nicht !!(s.flags || {})[k]
- Rowan erfährt silas_x_sunday („He told Viktor to come to the lighthouse on Sunday, after he has wound the clock, and to …“), silas_x_sits_in_room9 („He sits in room 9 of Umbra House some nights, the lantern turned low and his cap in his h…“) — wenn nicht !!(s.flags || {})[k]
- Notiz silas: „Was sitting in room 9 of Umbra House when Viktor went to the door. Wants him, and you, at…“ — wenn nicht !!(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** viktor (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
