---
id: or_lunch
title: Orientierungsmittag in der Mess
day: 2
time: "12:30"
block: Campus-Tour
strand: spine
duty: mandatory
thread: orientation
covers: [or_lunch]
status: ok
---

# Orientierungsmittag in der Mess

## Kurzfassung
Tavita bugsiert die Commons in die laute Mess. Das Mittagessen zahlt heute der Student Council. Rowan wählt einen von fünf Tischen: bei Nathan und Baylee, bei den Bungalows 2 und 3, bei Fiona, Leona und Maisie (Tavita sitzt dort), bei Rare Hall oder ganz oben beim Tower.

## Festgelegt
**Auf jedem Pfad:**
- Die Mess: ein gewölbter Saal, Wohnheimbanner, Reis und Fisch, „CHEF'S GAMBLE“.
- Tavita: Frühstück, Mittag und Abendessen gibt es hier. Rare Hall und Tower haben es in den Gebühren; die Commons zahlen 4 SC pro Tablett oder essen kostenlos bei Mama. „Today's on the council.“
- Schild: „ORIENTATION LUNCH · COURTESY OF THE STUDENT COUNCIL“.
- Sitzordnung nach Kragen, inoffiziell: weiß oben, blau in der Mitte, grau an der Tür. Heute achtet niemand darauf.
- Tischwahl → `vars.or_lunch_table` (Einzelheiten in `or_lunch_tables`).
- Flag `or_lunch_done`. Um eins läutet die Glocke, und nur Rowan hört sie. Danach geht es mit `or_t2_start` weiter (13:05).

## Ton
Lärm, Tabletts und Erleichterung, ein Ensemble-Moment.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~196 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_lunch` — 51-orientation-tours.js:919 · ~196 Wörter

**Auslöser:**
- Ereignis `or_lunch_in` → `or_lunch`, Tag 2 12:26–13:15
- aufgerufen von `or_s_lunch` in `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- „Where do you sit?“
  - „With [[nathan|the spiky-haired boy]] and [[baylee|the tall boy in the straw hat]], at the end by the doors.“
  - „With bungalows 2 and 3: [[inya|the girl with the bunny clip]], [[livvie|the girl with the clipboard]], [[hedda|the girl…“
  - „With [[fiona|the girl in black lace]], [[leona|the girl with the satchel]] and [[maisie|the girl in goggles]]; Tavita's…“
  - „Take the empty seat at the Rare Hall table.“
  - „Carry your tray up to the Tower end.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** tavita (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
