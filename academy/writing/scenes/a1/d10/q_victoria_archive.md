---
id: q_victoria_archive
title: The Whole Truth – Das Archiv
day: 10-90
time: "16:00"
block: Nachmittag und Abend / Trial Dome, Broadcast Studio
strand: side
duty: skippable
thread: quest-victoria
covers: [q_victoria_helical, q_victoria_stop, varchive_look]
status: neu
---

# The Whole Truth – Das Archiv

## Kurzfassung
Professor Helical erklärt, dass Gelöschtes nur vergessen ist, bis etwas darüber geschrieben wird; jeder Abend, an dem Bex weiter aufnimmt, frisst davon. Rowan muss Bex überreden, dunkel zu bleiben („Stop streaming? Do you know what you're asking?“). Am Morgen danach holt Helical den Rechner, zwei Tage später ist er zurück.

## Festgelegt
- `STORY.archive`: 61 Folgen, Rettung nach Abenden seit der Löschnacht RATE = 92/81/67/52/38/24/11/0 Prozent; ein Abend zählt ab 18:30.
- Der graue Turm steht im Studio, rote Lampe 18:30–20:00 jeden Abend („show or no show“), solange Bex sendet (Sendung Di/Fr, sonst eine Stunde Chat).
- Bex hört nur auf das Argument der Rechnung, nicht „for Ophelia“. Zettel über der Lampe: DO NOT RECORD. NOT EVEN ME. —B. Im Studio klebt sie ihn gleich an; trifft Rowan sie draußen, schreibt sie ihn und hält ihn hoch („That goes over the red lamp.“).
- Fehlt der Turm (Zustand 3), heißt die Stelle „Where the archive machine stood“.
- Abholen und Zurückbringen laufen auch nach Abschluss oder Verfall der Quest weiter (Turm fehlt nie für immer).

## Ton
Helical entschuldigend und genau; Bex einmal leise.

## Offene Fäden
- Sendeplan und Rettungsquote als Annahme (OPEN O-316).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~613 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_victoria_helical` — 71-q-victoria.js:691 · ~133 Wörter
- `q_victoria_stop` — 71-q-victoria.js:761 · ~238 Wörter
- `varchive_look` — 71-q-victoria-archive.js:70 · ~242 Wörter

**Auslöser:**
- aufgerufen von `talkw_helical_post_placement` in Freetime helical
- aufgerufen von `talkw_helical_day2` in Freetime helical
- aufgerufen von `talkw_helical_classes` in Freetime helical
- aufgerufen von `talkw_helical_club_fair` in Freetime helical
- aufgerufen von `talkw_helical_week2` in Freetime helical
- aufgerufen von `talkw_helical_tod` in Freetime helical
- aufgerufen von `talkw_bex_post_placement` in Freetime bex
- aufgerufen von `talkw_bex_evening1` in Freetime bex
- aufgerufen von `talkw_bex_day2` in Freetime bex
- aufgerufen von `talkw_bex_classes` in Freetime bex
- aufgerufen von `talkw_bex_club_fair` in Freetime bex
- aufgerufen von `talkw_bex_bonfire` in Freetime bex
- aufgerufen von `talkw_bex_town` in Freetime bex
- aufgerufen von `talkw_bex_beach` in Freetime bex
- aufgerufen von `talkw_bex_week2` in Freetime bex
- aufgerufen von `talkw_bex_tod` in Freetime bex
- aufgerufen von `talkw_eve_bex_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_bex_evening1` in Freetime eve
- aufgerufen von `talkw_eve_bex_day2` in Freetime eve
- aufgerufen von `talkw_eve_bex_classes` in Freetime eve
- aufgerufen von `talkw_eve_bex_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_bex_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_bex_town` in Freetime eve
- aufgerufen von `talkw_eve_bex_beach` in Freetime eve
- aufgerufen von `talkw_eve_bex_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_victoria_stop` Auswahl
  - „"Every night you're on, there's less of the old show to get back. Helical said so."“ → Rowan erfährt bex_x_q_dark („She went dark so that Professor Helical could recover her archive. 'The first one's me in…“); Affection bex +1 (Asked me to stop for my own sake)
  - „"For Ophelia."“ → +q_victoria_stop_asked

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt helical kennen (Professor Cornelius Helical) (`q_victoria_helical`)
- +q_victoria_h_told (`q_victoria_helical`)
- Rowan erfährt helical_x_q_recover („'Deleted is a promise the machine makes and rarely keeps.' Deleted recordings can be brou…“) (`q_victoria_helical`)

**Figuren (Anzahl Redezeilen):** bex (5), helical (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
