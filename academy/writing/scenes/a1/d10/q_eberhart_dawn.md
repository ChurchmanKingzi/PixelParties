---
id: q_eberhart_dawn
title: The Regimen II – Halb fünf
day: 10-110
time: "04:30"
block: Morgengrauen / Bungalow 7
strand: side
duty: skippable
thread: quest-eberhart
covers: [q_eberhart_dawn, q_eberhart_arrive]
status: neu
---

# The Regimen II – Halb fünf

## Kurzfassung
An jedem Plan-Morgen klingelt Rowans eigener Wecker um halb fünf („the sheet says half past four“). Im dunklen Bungalow 7 die Wahl: aufstehen und im Dunkeln über den Campus zur Halle gehen, oder ausschalten – „Just for a minute.“ Wer ausschaltet, wacht um sieben auf, und der Morgen ist verpasst.

## Festgelegt
- Wecken über `STORY.earlyWake` (vorn eingereiht, 270) und eine Szene im Schlaf, eingehängt hinter die Tagesüberblendung von `sleep` (45-days.js) wie bei Baylee (OPEN O-177). „Get up.“ endet um 04:55 im Zimmer; erst das Ereignis `ev_q_eberhart_arrive` (04:30–05:30, nur in Bungalow 7) bringt Rowan um 05:00 in die Halle und spielt den Morgen der Serie (q_eberhart_m1…m6 bzw. am siebten den Kampf).
- Jeder Morgen hat eigene Eingangs- und Wegzeilen (Morgen I–VII); nach einem Neustart denkt Rowan „Morning one. Again.“ bzw. „…The third sheet.“
- „Turn it off.“ = verpasst (07:00, normaler Morgen). Weckt ein anderes Modul über die Uhr hinweg (Brams Wecker um 05:30) oder schläft Rowan anderswo (Freyas Abende), ist der Morgen ebenfalls verpasst.
- Ein verpasster Morgen setzt die Serie zurück: Morgen I ist der nächste Morgen (beim Aufwachen erkannt: derselbe, sonst der folgende; Gesprächsoption „\"About the morning I missed…\"“ bei Eberhart). Höchstens zwei Neustarts (drei Blätter); der dritte verpasste Morgen beendet die Quest still (`QUEST.fail`, „A regimen that has been begun three times is a wish.“; Option „\"About the regimen…\"“). 45 Tage nach dem Start endet alles still (OPEN O-193).

## Ton
Dunkel, kalt, leise; Rowan allein mit dem Wecker und dem eigenen Schweinehund. Kein Kommentar der Mitbewohner.

## Offene Fäden
- Die Morgen in der Halle (q_eberhart_mornings).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~46 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_eberhart_dawn` — 71-q-eberhart.js:278 · ~46 Wörter
- `q_eberhart_arrive` — 71-q-eberhart.js:300 · ~0 Wörter

**Auslöser:**
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)
- Ereignis `ev_q_eberhart_arrive` → `q_eberhart_arrive` 04:30–05:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_eberhart_dawn` Auswahl
  - „Get up.“ → set q_eberhart_going
  - „Turn it off.“ → set q_eberhart_off; time_set

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- time_set  (`q_eberhart_dawn`)
- set q_eberhart_arrived (`q_eberhart_arrive`)
- set q_eberhart_mt (`q_eberhart_arrive`)
- time_set  (`q_eberhart_arrive`)

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
