---
id: lunch_5
title: Mittagessen in der Mess (Freitag)
day: 5
time: "11:00"
block: Mittag
strand: frame
duty: mandatory
thread: weekday
covers: [lunch_5]
status: ok
---

# Mittagessen in der Mess (Freitag)

## Kurzfassung
Das Mittagessen an Tag 5 spielt in der Mess zwischen Card Design Basics (Mr. Kaboom, Hausaufgabe: „ask the card why“) und Table Practicum. Die Mess hat Papierwimpel; heute Abend ist das Commons-Bonfire. Rowan wählt einen von vier Plätzen, und wer eine Mixer-Partnerin hat, kann bei ihr sitzen.

## Festgelegt
- Beginn: Ort `cafeteria` (`goto`, `travel: 0`), Uhr mindestens 11:00; Ende: Uhr mindestens 12:10, Szene endet in der Mess (`endAt`). Unterricht 2 (Table Practicum) um 12:30.
- Rückblick auf Card Design: mit `umb_design_attended` („Look at a card you love and ask it why“), sonst „I missed Card Design.“
- Wahl „Where do you sit?“ mit genau vier Plätzen. Der zweite Platz hängt an `STORY.romance.route(s)`: Inya → Bungalow 3, Fiona → Bungalow 4, Marit → Rare-Hall-Bank, Pippa → Rare-Hall-Bank. Steht die Mixer-Frage noch aus (`tod_route` ohne `mixer_asked`), ist die Kandidatin am Platz und `mixer_ask` spielt. Sonst Bungalow 3 (Krepppapier-Girlande). Platz drei: Bungalow 5 (`commons`). Platz vier: Mixer-Ausschuss aus Rare und Tower (`far`).
- Setzt `vars.wd_lunch_table` auf `nathan`, `love`, `commons` oder `far`.

## Ton
Vorfreude und Nervosität vor dem Abend, ohne dass der Abend verraten wird.

## Offene Fäden
- Die Date-Zeiten (Inya nach dem Unterricht um 14:00, Marit 14:30 im Little Theater, Pippa 16:15 mit Reflektor, Fiona zur Dämmerung um 18:49) sind die der Date-Szenen (`52b-mixer-dance.js`); der Mittag nimmt sie nur vorweg.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~228 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lunch_5` — 46g-lunch.js:360 · ~228 Wörter

**Auslöser:**
- aufgerufen von `wd_b_5` in `weekday_frame` (täglich, „Rahmen des Werktags (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_design_attended` ← `umb_design_class` (Tag 5, „Card Design mit Mr. Kaboom“)

**Entscheidungen des Spielers:**
- „Where do you sit?“
  - „[[nathan|The spiky-haired boy]] is holding a card at arm's length, glaring at it. [[baylee|Baylee]], beside him, is hol…“
  - „[[inya|Inya]] has the Bungalow 3 table by the window, with [[livvie|Livvie]] and [[rana|Rana]]. A napkin is being passe…“ (nur wenn ROUTE(s) === id)
  - „[[fiona|Fiona]] has the Bungalow 4 table, with [[maisie|Maisie]] and [[leona|Leona]]. The parasol is furled. She is ver…“ (nur wenn ROUTE(s) === id)
  - „[[marit|Marit]] is at the Rare Hall bench, muttering lines at a plate of fish. [[rafa|The boy in the chef's bandana]] s…“ (nur wenn ROUTE(s) === id)
  - „[[pippa|Pippa]] is at the Rare Hall bench with the camera in her lap, and [[victoria|Victoria]] beside her, who has lai…“ (nur wenn ROUTE(s) === id)
  - „[[fiona|Fiona]] is standing at the end of the Bungalow 4 bench, trying to look as though she isn't waiting.“ (nur wenn ASK(s) === id)
  - „[[inya|Inya]] is standing at the end of the Bungalow 3 bench, trying to look as though she isn't waiting.“ (nur wenn ASK(s) === id)
  - „[[marit|Marit]] is standing at the end of the Rare Hall bench, trying to look as though she isn't waiting.“ (nur wenn ASK(s) === id)
  - „[[pippa|Pippa]] is standing at the end of the Rare Hall bench, trying to look as though she isn't waiting.“ (nur wenn ASK(s) === id)
  - „The Bungalow 3 table by the window: [[inya|Inya]], [[livvie|Livvie]] and [[rana|Rana]], with a small mountain of crepe …“ (nur wenn !ROUTE(s) && !ASK(s))
  - „[[tomi|The boy in the yellow bandana]] has a ledger open on the Bungalow 5 table, [[ed|the boy in the battered hat]] is…“
  - „The Rare Hall bench has become a committee: [[teobalt|the boy with the clipboard]] at the head, [[noor|the girl with th…“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
