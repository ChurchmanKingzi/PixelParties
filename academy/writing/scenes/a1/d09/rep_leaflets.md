---
id: rep_leaflets
title: Flugblätter am Uhrturm
day: 9-10
time: "12:00"
block: 
strand: side
duty: optional
thread: council
covers: [rep_leaflets]
status: neu
---

# Flugblätter am Uhrturm

## Kurzfassung
Mittags am Uhrturm verteilt Teobalt seine Wahl-Flugblätter (FULLINGTON · 1. THE COMMONS BOILER …) und bietet Rowan Flugblatt und Helferliste an. Hilft Rowan eine Stunde, schreibt Teobalt ihn in Türkis in die Liste: „You are teal.“ (Bibel `teobalt_e1`). Der Tippfehler „BOLIER“ fällt entweder Rowan auf oder, peinlicher, Gideon, der ein Flugblatt mitnimmt.

## Festgelegt
- Di/Mi Tag 9–10, 12:00–15:00 auf dem Quad, einmal.
- Helfen: Flags `rep_leafleted` und `teobalt_e1_done`, teobalt +2, `teobalt_2`; Türkis ist Teobalts Farbe für „people who turn up“, in der Spalte stehen nur er und Rowan.
- Tippfehler gemeldet (`rep_typo_rowan`, teobalt +1): beide korrigieren 200 Blätter mit Einfügezeichen; Gideon sieht nur das Zeichen und sagt nichts dazu. Sonst bemerkt Gideon „bolier“ („a boiler or a cheese?“), Teobalt wird schroff (schlechter Verlierer, Bibel teobalt_9) und entschuldigt sich danach lang.
- Gideon steckt das Flugblatt in die Brusttasche; er wirbt selbst (eigener Stapel).
- Absagen: Teobalt schreibt Rowan in Bleistift („Pencil is for maybe“), `rep_leaflet_pencil`; Rowan hält ein Flugblatt mit dem Fehler.
- `rep_result` greift beide Flags auf (türkiser Haken auf dem Klemmbrett bzw. Gedanke an den Bleistift).

## Ton
Leicht, trocken, Verfahrenshumor; Teobalt trägt die Szene, Gideon ein höflicher Stich.

## Offene Fäden
- Commons-Reparatursamstag (zweite Form von `teobalt_e1`) hat noch keine Szene; die Stufe ist mit den Flugblättern erfüllt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~988 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rep_leaflets` — 55d-week2-events.js:159 · ~988 Wörter

**Auslöser:**
- Ereignis `rep_leaflets` → `rep_leaflets` 12:00–15:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_teobalt` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht met_teobalt]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn !met_teobalt]; +7
- weiß `teobalt_x_teal` („He color-codes the people on his lists, and Rowan is teal.“) ← Freetime teobalt [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]

**Entscheidungen des Spielers:**
- Auswahl
  - „"Put me down. What do I do?"“ → $rep_lf = "help"
  - „"Why you and not Pryce?"“ (nur wenn !(s.vars || {}).rep_leaflet_asked) → $rep_leaflet_asked = true
  - „"Not today, sorry."“ → $rep_lf = "pencil"
- Auswahl [wenn nicht !V(s, "rep_lf") › wenn nicht V(s, "rep_lf") === "pencil"]
  - „"Teobalt. Item one says BOLIER."“ → +rep_typo_rowan; Affection teobalt +1 (Caught my typo before anyone else did)
  - „Say nothing and start handing them out.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +rep_leafleted — wenn nicht !V(s, "rep_lf") › wenn nicht V(s, "rep_lf") === "pencil"
- +teobalt_e1_done — wenn nicht !V(s, "rep_lf") › wenn nicht V(s, "rep_lf") === "pencil"
- Affection teobalt +2 (Turned up and handed out leaflets) — wenn nicht !V(s, "rep_lf") › wenn nicht V(s, "rep_lf") === "pencil"
- Rowan erfährt teobalt_2 („He ran for first-year representative in week two and campaigned with a repair list.“) — wenn nicht !V(s, "rep_lf") › wenn nicht V(s, "rep_lf") === "pencil"
- Notiz teobalt: „Handed out his election leaflets on the Quad. He wrote me into his sign-up sheet in teal:…“ — wenn nicht !V(s, "rep_lf") › wenn nicht V(s, "rep_lf") === "pencil"
- +rep_leaflet_pencil — wenn nicht !V(s, "rep_lf") › wenn V(s, "rep_lf") === "pencil"

**Figuren (Anzahl Redezeilen):** teobalt (13), gideon (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `rep_leafleted` → `rep_result` (Tag 12, „Teobalt gewinnt die Wahl“)
- `teobalt_e1_done` → Logik in 71-q-teobalt-rota.js, Logik in 71-q-teobalt.js
- `rep_leaflet_pencil` → `rep_result` (Tag 12, „Teobalt gewinnt die Wahl“)
<!-- GEN:END -->
