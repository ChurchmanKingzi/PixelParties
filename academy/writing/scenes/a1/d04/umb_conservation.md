---
id: umb_conservation
title: Im Katalog steht HALE, A.
day: 4-26
time: "12:00"
block: Bewegung I „Closed“
strand: main
duty: optional
thread: umbra
covers: [umb_conservation, umb_tariq]
status: ok
---

# Im Katalog steht HALE, A.

## Kurzfassung
Nach dem Jahrbuch sucht Rowan im Zettelkatalog unter HAB–HAM und findet „HALE, A.“: ein Vermessungsbericht über die Oberflächenmosaike, „IN CONSERVATION“. Ist Tariq an der Archivtür, fragt Rowan ihn; der Archivar sagt, der Bericht liege seit neun Jahren in der Konservierung, und erwähnt eine Schublade, die am Tag von Rowans Fähre einen Finger breit offen stand.

## Festgelegt
- Katalogkarte (nachmittags 12–22, nur mit `umb_yearbook_seen`): "HALE, A. — Surface mosaics of the interior (survey report, 40 pp.) — IN CONSERVATION (Card Archive)." → `umb_catalog_seen`.
- Shirin (wenn am Pult): "In conservation means ask Tariq. Tariq means ask Professor Ashdown." Sonst ein Zettel: CONSERVATION ENQUIRIES · CARD ARCHIVE · STUDENT ARCHIVIST.
- Tariq (Student archivist, Baumwollhandschuhe; steht werktags 14–18, ab Tag 8 am Wochenende 11–15 an der Archivtür, sonst später über „The Card Archive door“): stellt sich vor ("Gloves on, pencils only."), → `met_tariq`. "It's been in conservation for nine years. … That's a long time to conserve forty pages." → `tariq_x_conservation`, `umb_tariq_told`.
- `umb_tariq_told` löst `umb_ashdown_after` aus: Tariq meldet Ashdown jede Anfrage nach diesem Regal.
- „Who asked for it last?“ → "Nobody. Ever. … Somebody looked at that card in the catalog the day your ferry came in, though. The drawer was out by a finger." "I notice drawers." → `umb_tariq_last`, `tariq_3`. (Gemeint ist Viktor, der mit derselben Fähre kam; das wird nirgends ausgesprochen.)
- Nicht aufgeklärt: wo der Bericht wirklich ist und warum er zurückgehalten wird.

## Ton
Ruhige Archivkomik (Schubladen, Handschuhe), die in Tariqs einem ernsten Satz kippt.

## Offene Fäden
- Ashdown erfährt von der Anfrage (`umb_ashdown_after`).
- Der Hale-Bericht bleibt „in conservation“ (später Akt).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~318 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_conservation` — 56-arc1-closed.js:457 · ~135 Wörter
- `umb_tariq` — 56-arc1-closed.js:471 · ~183 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `umb_tariq` Auswahl [über umb_conservation › wenn PLACE("tariq", s) === "card_archive"]
  - „"Who asked for it last?"“ → Rowan erfährt tariq_3 („He notices when anything in the archive has been moved, borrowed or put back wrong.“); +umb_tariq_last
  - „"Thanks. I'll leave it in conservation, then."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_catalog_seen (`umb_conservation`)
- lernt tariq kennen (Tariq) — über umb_conservation › wenn PLACE("tariq", s) === "card_archive" (`umb_tariq`)
- Rowan erfährt tariq_x_conservation („He says A. Hale's survey report has been "in conservation" for nine years.“) — über umb_conservation › wenn PLACE("tariq", s) === "card_archive" (`umb_tariq`)
- +umb_tariq_told — über umb_conservation › wenn PLACE("tariq", s) === "card_archive" (`umb_tariq`)

**Figuren (Anzahl Redezeilen):** tariq (6), shirin (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_catalog_seen` → Logik in 56-arc1-closed.js
- `umb_tariq_told` → `umb_ashdown_after` (Tag 17–19, „Was in Konservierung liegt“), Logik in 56-arc1-closed.js, Logik in 58-arc1-inside.js
<!-- GEN:END -->
