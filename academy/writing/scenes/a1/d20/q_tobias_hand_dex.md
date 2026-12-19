---
id: q_tobias_hand_dex
title: Keeley VIII – Die Abschrift
day: 20-84
time: 
block: Tagsüber / Card Shop oder Main Street
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_hand_dex, q_tobias_hand_mika, q_tobias_hand_dot]
status: neu
---

# Keeley VIII – Die Abschrift

## Kurzfassung
Rowan bringt die Abschrift zu jemandem, dessen Wort am Hafen zählt: Dex, Mika oder Constable Pryor. Enzo gibt Leos Deck und alles „Gefundene“ zurück.

## Festgelegt
- Erzählzeilen ortsabhängig: Dex liest „under his lamp“ in seiner Wohnung (montags Well Court), sonst „at the counter“; Dot „at her kitchen table, next to her helmet“ (Well Court), sonst „standing beside her bicycle“.
- Gesprächsoption ab N+1, sieben Tage; `q_tobias_hand` = dex | mika | dot | self (verpasst).
- Glaskasten leer (`STORY.glasscase.clear`), `enzo_x_q_returned`.
- Pryor schreibt „NO JUVENILE NAMED“. Mika regelt es noch am selben Abend mit Enzo, Leo bekommt das Deck am Tag danach.

## Ton
Erwachsene, die verstehen, ohne zu fragen.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~376 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_hand_dex` — 71-q-tobias.js:779 · ~144 Wörter
- `q_tobias_hand_mika` — 71-q-tobias.js:792 · ~117 Wörter
- `q_tobias_hand_dot` — 71-q-tobias.js:804 · ~115 Wörter

**Auslöser:**
- aufgerufen von `talkw_dex_post_placement` in Freetime dex
- aufgerufen von `talkw_dex_day2` in Freetime dex
- aufgerufen von `talkw_dex_classes` in Freetime dex
- aufgerufen von `talkw_dex_club_fair` in Freetime dex
- aufgerufen von `talkw_dex_bonfire` in Freetime dex
- aufgerufen von `talkw_dex_town` in Freetime dex
- aufgerufen von `talkw_dex_beach` in Freetime dex
- aufgerufen von `talkw_dex_week2` in Freetime dex
- aufgerufen von `talkw_dex_tod` in Freetime dex
- aufgerufen von `talkw_home_dex_post_placement` in Freetime home
- aufgerufen von `talkw_home_dex_day2` in Freetime home
- aufgerufen von `talkw_home_dex_classes` in Freetime home
- aufgerufen von `talkw_home_dex_club_fair` in Freetime home
- aufgerufen von `talkw_home_dex_bonfire` in Freetime home
- aufgerufen von `talkw_home_dex_town` in Freetime home
- aufgerufen von `talkw_home_dex_beach` in Freetime home
- aufgerufen von `talkw_home_dex_week2` in Freetime home
- aufgerufen von `talkw_mika_day2` in Freetime mika
- aufgerufen von `talkw_mika_classes` in Freetime mika
- aufgerufen von `talkw_mika_club_fair` in Freetime mika
- aufgerufen von `talkw_mika_bonfire` in Freetime mika
- aufgerufen von `talkw_mika_town` in Freetime mika
- aufgerufen von `talkw_mika_beach` in Freetime mika
- aufgerufen von `talkw_mika_week2` in Freetime mika
- aufgerufen von `talkw_mika_tod` in Freetime mika
- … und 3 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Affection dex +2 (Brought him the truth) (`q_tobias_hand_dex`)
- set q_tobias_hand (`q_tobias_hand_dex`)
- set q_tobias_H (`q_tobias_hand_dex`)
- set q_tobias_Hmin (`q_tobias_hand_dex`)
- glasscase clear (`q_tobias_hand_dex`)
- Rowan erfährt enzo_x_q_returned („He gave Leo's deck back, and everything in his ledger that matched a lost thing, as 'foun…“) (`q_tobias_hand_dex`)
- Affection tobias +1 (Took it where it counts) (`q_tobias_hand_dex`)
- +q_tobias_handed (`q_tobias_hand_dex`)
- Affection mika +2 (Trusted her with it) (`q_tobias_hand_mika`)
- set q_tobias_hand (`q_tobias_hand_mika`)
- set q_tobias_H (`q_tobias_hand_mika`)
- set q_tobias_Hmin (`q_tobias_hand_mika`)
- glasscase clear (`q_tobias_hand_mika`)
- Rowan erfährt enzo_x_q_returned („He gave Leo's deck back, and everything in his ledger that matched a lost thing, as 'foun…“) (`q_tobias_hand_mika`)
- Affection tobias +1 (Took it where it counts) (`q_tobias_hand_mika`)
- +q_tobias_handed (`q_tobias_hand_mika`)
- Affection dot +2 (Brought it to her, without a name) (`q_tobias_hand_dot`)
- set q_tobias_hand (`q_tobias_hand_dot`)
- set q_tobias_H (`q_tobias_hand_dot`)
- set q_tobias_Hmin (`q_tobias_hand_dot`)
- glasscase clear (`q_tobias_hand_dot`)
- Rowan erfährt enzo_x_q_returned („He gave Leo's deck back, and everything in his ledger that matched a lost thing, as 'foun…“) (`q_tobias_hand_dot`)
- Affection tobias +1 (Took it where it counts) (`q_tobias_hand_dot`)
- +q_tobias_handed (`q_tobias_hand_dot`)

**Figuren (Anzahl Redezeilen):** dex (3), mika (2), dot (2), tobias (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
