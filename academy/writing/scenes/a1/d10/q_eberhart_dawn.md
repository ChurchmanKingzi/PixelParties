---
id: q_eberhart_dawn
title: The Regimen II – Halb fünf
day: 10-95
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
- Jeder Morgen hat eigene Eingangs- und Wegzeilen (Morgen I–VII); nach einem Neustart eine eigene Eingangszeile („This time you know exactly why“) und Rowans Gedanke „Morning one. Again.“ bzw. „…The third sheet.“ Am dritten Morgen sitzt Baylee schon auf seiner Koje und schnürt die Stiefel (er steht ohnehin um halb fünf auf, `baylee_1`; nur wenn er da ist) und nickt Rowan zu „as to a colleague“.
- „Turn it off.“ = verpasst (07:00, normaler Morgen). Schläft Rowan anderswo (Freyas Abende, die `sleep` überspringen), ist der Morgen ebenfalls verpasst. Brams Wecker um 05:30 (96-food.js, `fd_alarm`) entfällt an einem Plan-Morgen (Rowans eigener klingelt früher). Hat Rowan Baylee am Abend zugesagt, um halb fünf die Verandastufe mitzumachen (55d-week2-events.js `baylee_dawn`, Tag 8–13), geht der Plan vor: Baylee steht schon da, sieht den Wecker und sagt „"Other plans." … "Step'll keep."“; die Zusage verfällt (Var `q_eberhart_bay`), Baylee fragt bis Tag 13 wieder (Spiel-QA 14.12.2026; vorher spielte seine Szene nach „Turn it off.“ um sieben und stellte die Uhr zurück). Nach „Turn it off.“ entfällt Teobalts Morgenzeile „Awake before seven, for no reason you can name“. Klopft an diesem Morgen Sunny (42c-sunny-route.js, Morgen nach dem Date, 05:45), gewinnt sie: kein Wecken, der Plan-Morgen wird ein Ruhetag (Var `q_eberhart_rest`), zählt nicht als verpasst; am nächsten Morgen sagt Eberhart einen Satz dazu („At six I saw you at the pool, with Miss Aldane.“; OPEN O-196).
- Ein verpasster Morgen setzt die Serie zurück: Morgen I ist der nächste Morgen (beim Aufwachen erkannt: derselbe, sonst der folgende; Gesprächsoption „\"About the morning I missed…\"“ bei Eberhart). Höchstens zwei Neustarts (drei Blätter); der dritte verpasste Morgen beendet die Quest still (`QUEST.fail`, „A regimen that has been begun three times is a wish.“; Option „\"About the regimen…\"“). 35 Tage nach dem Start endet alles still (Sicherung; drei volle Blätter samt Ruhetagen brauchen höchstens etwa 30; OPEN O-193).

## Ton
Dunkel, kalt, leise; Rowan allein mit dem Wecker und dem eigenen Schweinehund. Die Mitbewohner kommentieren nichts (Baylee nickt einmal; nur nach einer Zusage für seine Stufe zwei Worte).

## Offene Fäden
- Die Morgen in der Halle (q_eberhart_mornings).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~151 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_eberhart_dawn` — 71-q-eberhart.js:304 · ~151 Wörter
- `q_eberhart_arrive` — 71-q-eberhart.js:336 · ~0 Wörter

**Auslöser:**
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)
- Ereignis `ev_q_eberhart_arrive` → `q_eberhart_arrive` 04:30–05:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn $placement_r3 === id]; `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“)

**Entscheidungen des Spielers:**
- `q_eberhart_dawn` Auswahl
  - „Get up.“ → set q_eberhart_going
  - „Turn it off.“ → set q_eberhart_off; time_set

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- time_set  (`q_eberhart_dawn`)
- set q_eberhart_arrived (`q_eberhart_arrive`)
- set q_eberhart_mt (`q_eberhart_arrive`)
- time_set  (`q_eberhart_arrive`)

**Figuren (Anzahl Redezeilen):** baylee (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
