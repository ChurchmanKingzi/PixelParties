---
id: q_freddie_eels
title: Every Creature in the Sea VII – Grass That Ducks
day: 15-85
time: "09:00"
block: Vormittag / The Breakwater, rote Boje
strand: side
duty: skippable
thread: quest-freddie
covers: [q_freddie_eels, q_freddie_eel_wx]
status: neu
---

# Every Creature in the Sea VII – Grass That Ducks

## Kurzfassung
Rowan hält sich am Eisenring der roten Boje fest und sagt Freddie Schritt für Schritt den Anweg an, auf einem kleinen Raster: wo sie schwimmt, wann sie stillhält. Fällt sie oder ihr Schatten auf das Feld oder bewegt sie sich am Rand, verschwindet alles im Sand, und man wartet zwanzig Minuten. Um elf, mit dem Schatten von einer Länge nach Westen, im Bogen ans Feld und dort stillhalten: Hunderte Röhrenaale stehen um sie herum auf.

## Festgelegt
- Bühnenplatz Freddie am Molenkopf ab der verabredeten Stunde bis zwölf; Wetter wird zur vereinbarten Stunde entschieden (Regen, Sturm oder Nebel: Freddie kommt nicht, einmal am Tag der Gedanke q_freddie_eel_wx). Nach „Let's leave it for today.“ oder nach zwölf geht sie für den Tag.
- Rätsel `STORY.blankpages.grid` (71-q-freddie-pages.js): 10×7 Felder, je Versuch 20 Minuten samt Warten; lösbar nur um elf (um neun und zehn ist der Schatten zu lang; wer um neun verabredet hat, kann es bis Mittag weiter versuchen und schafft es ab elf). Am Feldrand genügt ein „Hold still“; endet der Weg am Rand ohne Halt, kommt Freddie zum Melden hoch („They were COMING UP…“, keine Notiz `miss3`). Ab zwölf kein neuer Versuch („They've gone to bed.“), sie nennt den nächsten erlaubten Tag (auch nach „Let's leave it for today.“).
- Gezeichnet mit Kartentext: „ONLY COMES UP FOR SOMEBODY WHO KEEPS STILL.“
- Gefunden: Röhrenaale ins Fischbuch, Zeichnung („IT'S EELS. HUNDREDS. SHY.“), Stufe 4, +3, `freddie_x_q_eels`. Freddie war still: „I'm never still. I was still.“
- Danach sagt sie, ohne zu bitten und eher zum Meer: am nächsten erlaubten Tag um zwanzig vor sieben zur Boje, dort alle drei fertig zeichnen, gegen halb acht wieder herein. Kalendereintrag (07:30, Commons-Strand).

## Ton
Konzentriert und leise; die Aale sind der stillste Moment der Quest.

## Offene Fäden
- Der Strand (q_freddie_beach).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~729 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_freddie_eels` — 71-q-freddie.js:651 · ~706 Wörter
- `q_freddie_eel_wx` — 71-q-freddie.js:792 · ~23 Wörter

**Auslöser:**
- Ereignis `ev_q_freddie_eel_wx` → `q_freddie_eel_wx` 09:00–12:00, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_freddie_eels` Auswahl [wenn nicht !GRID_R(s) › wenn nicht GRID_R(s).ok › wenn nicht s.minutes >= MIN(12)]
  - „"Again."“
  - „"Let's leave it for today."“ → set q_freddie_eleft

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_freddie_etday — wenn nicht V(s, "q_freddie_etday") === s.day (`q_freddie_eels`)
- blankpages clear grid (`q_freddie_eels`)
- set q_freddie_etry — wenn nicht !GRID_R(s) › wenn nicht GRID_R(s).ok (`q_freddie_eels`)
- seabook miss3 — wenn nicht !GRID_R(s) › wenn nicht GRID_R(s).ok › wenn GRID_R(s).why !== "nohold" && GRID_R(s).why !== "far" (`q_freddie_eels`)
- set q_freddie_eleft — wenn nicht !GRID_R(s) › wenn nicht GRID_R(s).ok (`q_freddie_eels`)
- fishbook fish_garden_eel — wenn nicht !GRID_R(s) › wenn GRID_R(s).ok (`q_freddie_eels`)
- seabook draw 3 — wenn nicht !GRID_R(s) › wenn GRID_R(s).ok (`q_freddie_eels`)
- set q_freddie_eh — wenn nicht !GRID_R(s) › wenn GRID_R(s).ok (`q_freddie_eels`)
- set q_freddie_fday — wenn nicht !GRID_R(s) › wenn GRID_R(s).ok (`q_freddie_eels`)
- Affection freddie +3 (Found the grass that ducks) — wenn nicht !GRID_R(s) › wenn GRID_R(s).ok (`q_freddie_eels`)
- Rowan erfährt freddie_x_q_eels („The grass that ducks is a field of garden eels inside the gap in the reef behind the red …“) — wenn nicht !GRID_R(s) › wenn GRID_R(s).ok (`q_freddie_eels`)
- Notiz freddie: „The grass that ducks is a field of garden eels behind the red buoy, inside the gap in the…“ — wenn nicht !GRID_R(s) › wenn GRID_R(s).ok (`q_freddie_eels`)
- set q_freddie_wxday (`q_freddie_eel_wx`)

**Figuren (Anzahl Redezeilen):** freddie (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
