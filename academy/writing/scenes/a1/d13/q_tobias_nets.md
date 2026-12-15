---
id: q_tobias_nets
title: Keeley III – Netze und ein leerer Deckkasten
day: 13-67
time: "08:00"
block: Sonntagmorgen / Hafen, Kaimauer
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_nets, q_tobias_mend, q_tobias_leo_told]
status: neu
---

# Keeley III – Netze und ein leerer Deckkasten

## Kurzfassung
Netze für die Kalloway-Schwestern. Auf der Kaimauer sitzen Leo und Luz Ruiz mit einer leeren Box, auf der LEO steht: Das Deck lag gestern um halb zehn auf der Mauer, während sie Brams Brot zu den Booten liefen, mitsamt der blauen Glücksmurmel. Tobias hört zu und steht auf.

## Festgelegt
- Hat Rowan die Fähre verpasst (`q_tobias_r1` = alone), sagt Tobias es gleich an den Netzen („Ferry and Ox, I done on my own yesterday. Fifty.“) und setzt `q_tobias_missed1_told`; `q_tobias_missed1` gilt nur auf Stufe 1.
- Ereignis `ev_q_tobias_nets` 07:45–09:30 am Netztag B (Sonntag; Stufe 1, in der Sonntagsfassung gleich aus Stufe 0) auf der Hafenkarte. 25 SC. Ada korrigiert die Jahreszahl ihrer Schwester (`ada_habit`).
- Sonntagsfassung (`q_tobias_sun`, O-303; Samstag gesperrt, keine Fähre): Ada bietet das Flicken an, `q_tobias_mend` auf dem Netzgrün mit Ada und Bess (laut Tagesplan 09:00–16:00 dort), 20 SC; Bess „Sit. Hold this. No, the other end.“, diesmal korrigiert Bess Adas Jahreszahl. Tobias rechnet dann mit Hallenböden jeden Abend.
- Kennt Rowan die Zwillinge schon, stellt Luz sich nicht noch einmal vor.
- Leos Monster liegen ab hier in Enzos Glaskasten (`STORY.glasscase.stock`).
- Leos Vater fegt den Hafen (Kanon `leo_x_father_dropout`, nur gezeigt).
- Verpasst: Tobias erzählt es (`q_tobias_leo_told`).

## Ton
Die Zwillinge laut und traurig, Luz beendet Leos Sätze. Tobias still.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~931 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_nets` — 71-q-tobias.js:421 · ~660 Wörter
- `q_tobias_mend` — 71-q-tobias.js:459 · ~183 Wörter
- `q_tobias_leo_told` — 71-q-tobias.js:479 · ~88 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_nets` → `q_tobias_nets` 07:45–09:30
- aufgerufen von `talkw_tobias_post_placement` in Freetime tobias
- aufgerufen von `talkw_tobias_evening1` in Freetime tobias
- aufgerufen von `talkw_tobias_day2` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@quad` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@cafeteria` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@gym` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@boathouse` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@harbor` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@commons_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_classes` in Freetime tobias
- aufgerufen von `talkw_tobias_club_fair` in Freetime tobias
- aufgerufen von `talkw_tobias_bonfire` in Freetime tobias
- aufgerufen von `talkw_tobias_town` in Freetime tobias
- aufgerufen von `talkw_tobias_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_week2` in Freetime tobias
- aufgerufen von `talkw_tobias_tod` in Freetime tobias
- aufgerufen von `talkw_eve_tobias_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_tobias_evening1` in Freetime eve
- aufgerufen von `talkw_eve_tobias_day2` in Freetime eve
- aufgerufen von `talkw_eve_tobias_classes` in Freetime eve
- aufgerufen von `talkw_eve_tobias_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_tobias_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_tobias_town` in Freetime eve
- aufgerufen von `talkw_eve_tobias_beach` in Freetime eve
- … und 2 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_tobias_nets` Auswahl
  - „Go and sit by them.“
  - „"Everything all right?"“
- `q_tobias_nets` Auswahl
  - „"Who'd take a nine-year-old's deck?"“
  - „"We'll find it."“
  - „Say nothing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_tobias_r2 (`q_tobias_nets`)
- +q_tobias_missed1_told — wenn V(s, "q_tobias_r1") === "alone" (`q_tobias_nets`)
- lernt leo kennen (Leo Ruiz) (`q_tobias_nets`)
- lernt luz kennen (Luz Ruiz) (`q_tobias_nets`)
- Rowan erfährt leo_x_q_lost_deck („His deck went missing off the quay wall while he and Luz ran Bram's bread to the boats; h…“), leo_x_q_blue_marble („He keeps a lucky blue marble with a white twist in his deck box.“), leo_deck („Plays Biggest Monsters Ever (huge Creatures he cannot summon yet).“) (`q_tobias_nets`)
- +q_tobias_leo_seen (`q_tobias_nets`)
- glasscase stock (`q_tobias_nets`)
- Notiz leo: „His deck went missing off the quay wall while he and Luz ran Bram's bread to the boats. H…“ (`q_tobias_nets`)
- Affection tobias +1 (Hauled nets with him) (`q_tobias_nets`)
- Affection leo +2 (Sat with him on the wall) (`q_tobias_nets`)
- Affection luz +1 (Listened) (`q_tobias_nets`)
- Rowan erfährt tobias_x_q_graft („He works like the job has insulted him: whatever pays down at the harbor of a weekend, ne…“) — über q_tobias_nets › wenn !!D(s, "sun") (`q_tobias_mend`)
- Affection tobias +1 (Mended nets with him) — über q_tobias_nets › wenn !!D(s, "sun") (`q_tobias_mend`)
- Affection bess +1 (Held the other end) — über q_tobias_nets › wenn !!D(s, "sun") (`q_tobias_mend`)
- Rowan erfährt leo_x_q_lost_deck („His deck went missing off the quay wall while he and Luz ran Bram's bread to the boats; h…“), leo_x_q_blue_marble („He keeps a lucky blue marble with a white twist in his deck box.“) (`q_tobias_leo_told`)
- +q_tobias_leo_told (`q_tobias_leo_told`)
- glasscase stock (`q_tobias_leo_told`)

**Figuren (Anzahl Redezeilen):** tobias (12), luz (5), ada (4), leo (4), bess (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_tobias_missed1_told` → `q_tobias_ferry` (Tag 12–66, „Keeley II – Fähre und Fischmarkt“)
- `q_tobias_leo_seen` → Logik in 71-q-tobias.js
- `q_tobias_leo_told` → Logik in 71-q-tobias.js
<!-- GEN:END -->
