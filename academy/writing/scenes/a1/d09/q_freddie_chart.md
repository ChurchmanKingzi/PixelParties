---
id: q_freddie_chart
title: Every Creature in the Sea II – Die Kreuzpeilung
day: 9-70
block: jederzeit / bei Freddie
strand: side
duty: skippable
thread: quest-freddie
covers: [q_freddie_chart]
status: neu
---

# Every Creature in the Sea II – Die Kreuzpeilung

## Kurzfassung
Mit Hespers Inselkarte sagt Rowan Freddie an, wo das Deckchen liegt: Peillinien durch je zwei Landmarken, ein Kreuz ins Wasser. Freddie taucht am nächsten ruhigen Morgen am Molenkopf.

## Festgelegt
- Option bei Freddie „About the Mermaid's Doily…“ (Stufe 1, solange kein Tauchgang geplant ist). Ohne „Island Map“ schickt sie Rowan zu Hesper (Main Street; Laden-Option, 6 SC). O-208 (Spielgestalter „wie empfohlen“): Preis 6 SC; ab dem Start der Quest bleibt die Karte dauerhaft in Hespers Sortiment (auch nach dem Ende der Quest, in jeder Stufe), solange Rowan sie nicht hat.
- Das Rätsel ist das geschlossene Modul `STORY.blankpages.chart` (71-q-freddie-pages.js): zehn Landmarken, höchstens drei Linien, ein Kreuz; richtig nur, wo Kirche–Molenkopf, Leuchtturm–Boje und Uhrturm–Musikpavillon sich schneiden. Spuren: Odhrans Kirchturm über der linken Schulter und die Rutenspitze, Sennas Leuchtturm über der Boje, die Gwennol (Uhrturm hinter dem Pavillon). Hobs „harbor mouth“ ist falsch (Widerspruch im Buch).
- Danach `q_freddie_dive` = 1; Freddie ist ab dem nächsten Tag an ruhigen Morgen (vom Vorabend 18 Uhr kein Sturm, 7–8 Uhr kein Regen, Sturm oder Nebel) 07:00–08:30 am Molenkopf. „When are we diving?“ erinnert und sagt den nächsten Morgen an.
- Spuren dazu (Gesprächsoptionen, je einmal): Hob (Seemannsgarn, mit der Pfeife aus dem Mund: nur nach stiller Nacht, Wasser „clear as gin“; `hob_x_q_doily`), nach einem leeren Tauchgang nimmt Hob den Hafen zurück; Odhran (`odhran_x_q_rings`); Senna; Halvard.

## Ton
Knobelei mit Freddie als begeistertem Publikum („THERE?“).

## Offene Fäden
- Der Tauchgang (q_freddie_dive1).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~184 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_freddie_chart` — 71-q-freddie.js:372 · ~184 Wörter

**Auslöser:**
- aufgerufen von `talkw_freddie_post_placement` in Freetime freddie
- aufgerufen von `talkw_freddie_evening1` in Freetime freddie
- aufgerufen von `talkw_freddie_day2` in Freetime freddie
- aufgerufen von `talkw_freddie_day2@tide_pools` in Freetime freddie
- aufgerufen von `talkw_freddie_week2@campus_store` in Freetime freddie
- aufgerufen von `talkw_freddie_day2@spectral_terrace` in Freetime freddie
- aufgerufen von `talkw_freddie_classes` in Freetime freddie
- aufgerufen von `talkw_freddie_club_fair` in Freetime freddie
- aufgerufen von `talkw_freddie_bonfire` in Freetime freddie
- aufgerufen von `talkw_freddie_town` in Freetime freddie
- aufgerufen von `talkw_freddie_beach` in Freetime freddie
- aufgerufen von `talkw_freddie_week2` in Freetime freddie
- aufgerufen von `talkw_freddie_tod` in Freetime freddie
- aufgerufen von `talkw_eve_freddie_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_freddie_evening1` in Freetime eve
- aufgerufen von `talkw_eve_freddie_day2` in Freetime eve
- aufgerufen von `talkw_eve_freddie_classes` in Freetime eve
- aufgerufen von `talkw_eve_freddie_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_freddie_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_freddie_town` in Freetime eve
- aufgerufen von `talkw_eve_freddie_beach` in Freetime eve
- aufgerufen von `talkw_eve_freddie_week2` in Freetime eve
- aufgerufen von `talkw_eve_freddie_tod` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- blankpages clear chart — wenn nicht !f(s)
- set q_freddie_dive — wenn nicht !f(s) › wenn nicht !LAST(s, "chart")
- set q_freddie_dday — wenn nicht !f(s) › wenn nicht !LAST(s, "chart")
- set q_freddie_dok — wenn nicht !f(s) › wenn nicht !LAST(s, "chart")
- Affection freddie +1 (Worked out where the doily might be) — wenn nicht !f(s) › wenn nicht !LAST(s, "chart")

**Figuren (Anzahl Redezeilen):** freddie (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
