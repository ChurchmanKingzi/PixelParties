---
id: or_tour
title: Tour-Steuerung und Pause bis zur Arena
day: 2
time: "11:00"
block: Campus-Tour
strand: spine
duty: mandatory
thread: orientation
covers: [or_tour, or_break]
status: ok
---

# Tour-Steuerung und Pause bis zur Arena

## Kurzfassung
Die Commons-Tour mit Tavita ist eine Zwischenszene in zwei Etappen: von 11:00 die Quad-Runde und die Arkade, ab 12:05 Arena bis Tor. `or_tour` schaltet die jeweils nächste Station durch. Nach der ersten Etappe entlässt Tavita die Gruppe in eine freie Pause (`or_break`): Treffpunkt ist 12:05 an den Stufen der Great Arena.

## Festgelegt
**Auf jedem Pfad:**
- Die Tour ist Pflicht, auch nach versäumtem Saal (Spielgestalter 6.12.2026). Rowan steuert nicht, die Gruppe läuft geschlossen.
- Etappe 1, 11:00: Brunnen und Quad-Runde mit Uhrturm, Lecture Hall, Bibliothek, Seminarräumen, Kanzlerinnenbüro, Mess, Council Chamber und Faculty Wing, danach der Blick nach Norden auf Umbra House und die Arkade. Etappe 2, 12:05: Arena, Domes, Terraces, Mittag in der Mess, Lab, Studio, Gym, Krankenstation, Rare Hall, Tor und zurück zum Quad, Ende 14:00.
- Nach einer Pause schließt Rowan wieder an: „Tavita's list, Tavita's walk. You fall back into step with the gray collars…“.
- `or_break`: „Five past twelve, the steps of the Great Arena … Big, pink. You can't miss it.“ Die Terraces liegen daneben, ein Spiel ist erlaubt. Nathan freut sich laut über die Pause, Inya geht sofort zu den Terraces („Obviously.“). Rowan hat etwa eine halbe Stunde frei (Karte, Speichern, Gespräche, ein Herausforderungsspiel).
- Steuer-Variablen: `ort_cur`, `ort_pause`, `ort_fresh`, `ort_done`.

## Ton
Gemächlich und gemeinschaftlich, ganz in Tavitas Rhythmus: eine Liste, eine Zählung, ein Weg.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~149 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_tour` — 51-orientation-tours.js:396 · ~21 Wörter
- `or_break` — 51-orientation-tours.js:409 · ~128 Wörter

**Auslöser:**
- Ereignis `or_start` → `or_tour`, Tag 2 11:00–11:11
- Ereignis `or_resume` → `or_tour`, Tag 2 11:00–15:30, wiederholbar
- aufgerufen von `or_hall` in `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“)
- aufgerufen von `or_tavita` in `or_tavita` (Tag 2, „Tavita am Brunnen vor elf“)
- aufgerufen von `or_fetch` in `or_fetch` (Tag 2, „Nathan oder der Wagen holt Rowan zur Tour“)
- aufgerufen von `or_meet` in `or_meet` (Tag 2, „Tavita zählt an den Arena-Stufen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** tavita (2), inya (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
