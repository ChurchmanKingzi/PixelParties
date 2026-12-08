---
id: umb_yearbook
title: Jahrbuch Band drei und der Courier
day: 4-26
time: "08:00"
block: Bewegung I „Closed“
strand: main
duty: optional
thread: umbra
covers: [umb_yearbook, umb_courier]
status: ok
---

# Jahrbuch Band drei und der Courier

## Kurzfassung
In der Bibliothek zieht Rowan Band drei der Jahrbücher heraus: die Umbra-House-Seite mit schwarzen Kragen, acht ausgeschnittenen Gesichtern in der ersten Reihe und dem ausgeschnittenen Hausvater („—nder Hale“). Er kopiert die Zeile, zeigt das Buch Shirin oder schaut nur, stellt es exakt oder bündig zurück und findet zwei Fächer weiter im Courier desselben Jahres vier herausgeschnittene Ausgaben, deren Schlagzeilen der Index noch verrät.

## Festgelegt
Auf jedem Pfad (wenn die Szene läuft):
- Am Westfenster stehen elf Jahrbücher in grünem Leinen, eins für jedes Schuljahr der Akademie, REFERENCE ONLY. Band drei steht einen Finger breit vor und ist dünner.
- Umbra-House-Seite: 31 Gesichter vor dem dreistöckigen Haus, alle Kragen schwarz ("No house on campus wears black. Nine years ago, one did."). In der ersten Reihe acht saubere, eckige Löcher, Namen geschwärzt. Auf der Kollegiumsseite fehlt der Hausvater; übrig: "—nder Hale, Archaeology, Housemaster". → `umb_yearbook_seen`, `rowan_x_yearbook_cut`. Acht plus eins: neun.
- Rowans Gedanken knüpfen an, was er kennt: Viktor Hale aus Bungalow 5, „Hale, V.“ beim Namensaufruf, die leere Zeile HALE, V. auf dem Charter-Klemmbrett, „Hale?“ am Brunnen; "Could be a common name. Could be."

Je nach Wahl:
- Abschreiben → `umb_yearbook_copied` (später Tauschgut bei Viktor).
- Zu Shirin (nur wenn sie am Pult ist) → `umb_yearbook_shirin`: "It's cut. It's been cut since before I came. It's reference only, and I'm not allowed to mend it. … Those are three different facts."
- Zurückstellen genau einen Finger vor → `umb_yearbook_exact` (Viktor prüft das: "I checked."); bündig → kein Flag.
- Courier (sofort oder später über die Stelle „Bound volumes of the Courier“): Im Band jenes Jahres fehlen vier Herbstausgaben, sauber an der Falz geschnitten; der Index listet sie: "PROF. HALE TO ADDRESS ASSEMBLY · HOUSE CUP: UMBRA TAKE THE STONE TABLE · UMBRA SURVEY PARTY DELAYED BY WEATHER · NOTICE FROM THE CHANCELLOR'S OFFICE". Kein Unfall, kein Gedenken, nichts im ganzen Herbst. → `umb_courier_index`, `rowan_x_courier_index`.

Nicht aufgeklärt: wer Jahrbuch und Courier geschnitten hat; was „survey party“ war. Viktor hat das Jahrbuch schon in seiner ersten Nacht gefunden (`umb_journal`).

## Ton
Leise Bibliotheksszene, langsames Tempo, Fund durch genaues Hinsehen; kein Grusel, nur die Kälte der sauberen Schnitte.

## Offene Fäden
- Die neun (acht Schüler und Hale): Name Aleksander erst in `umb_journal`; Initialen auf Gull Rock (`umb_boat`).
- „Survey party delayed by weather“ (Gull Rock, zwei Striche).
- „Umbra take the stone table“ (Duellraum in `umb_scullery`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~678 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_yearbook` — 56-arc1-closed.js:395 · ~495 Wörter
- `umb_courier` — 56-arc1-closed.js:440 · ~183 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `or_charter_signed` ← `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“)
- `umb_rollcall_done` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“)

**Entscheidungen des Spielers:**
- `umb_yearbook` Auswahl
  - „Copy the scrap of caption into your notebook.“ → +umb_yearbook_copied
  - „Take it to the tutor desk. "Somebody's cut this book."“ (nur wenn AMB("shirin", s) === "lib" || PLACE("shirin", s) === "library") → +umb_yearbook_shirin
  - „Just look a while longer.“
- `umb_yearbook` Auswahl
  - „Put it back exactly: a finger's width out of line.“ → +umb_yearbook_exact
  - „Push it in straight with the others.“
- `umb_yearbook` Auswahl
  - „Find the Courier for the same year.“
  - „Leave it. That's enough for today.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_yearbook_seen (`umb_yearbook`)
- Rowan erfährt rowan_x_yearbook_cut („In volume three of the yearbook he found the Umbra House page, every collar black, with e…“) (`umb_yearbook`)
- +umb_courier_index (`umb_courier`)
- Rowan erfährt rowan_x_courier_index („In the bound Caldera Courier from nine years ago four issues are cut out, but the index s…“) (`umb_courier`)

**Figuren (Anzahl Redezeilen):** shirin (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_yearbook_seen` → `umb_mulligan` (Tag 6–20, „Viktor in der Mulligan“), `umb_pawn` (Tag 6–26, „Das Pfandhaus und der Fährschein“), `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“), `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“), `umb_boat` (Tag 15–26, „UMBRA II und Gull Rock“), Logik in 56-arc1-closed.js, +2
- `umb_yearbook_copied` → `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“), Logik in 57-arc1-rope.js
- `umb_yearbook_exact` → `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)
- `umb_courier_index` → `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“), `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“), Logik in 56-arc1-closed.js, Logik in 57-arc1-rope.js
<!-- GEN:END -->
