---
id: room_unpack
title: Den Seesack auspacken
day: 1
time: 
block: Insel (Commons)
strand: character
duty: optional
covers: [room_unpack]
status: ok
---

# Den Seesack auspacken

## Kurzfassung
Rowan packt in Bungalow 7 seinen Seesack aus; es ist schnell erledigt. Ganz unten findet er eine Karte im Sleeve, die Tante Dee ihm heimlich eingepackt hat.

## Festgelegt
- Aktion „Unpack your duffel“ in `commons_room`, Tag 1, einmalig (`unpacked_done`), 15 Minuten; erst danach kann Rowan den Brief öffnen.
- Rowans gesamter Besitz: die alte Regenjacke (bisher unter der neuen roten Jacke getragen; er hängt sie an den Haken hinter der Tür), zweite Jeans, drei T-Shirts (eins mit „LAUNDRY KING“ in Tante Dees selbstgemalten Bügelbuchstaben), ein gutes Hemd in Seidenpapier, ein Spiralheft, in dem er seit vier Jahren jedes Deck notiert hat, dem er auf der Ladder begegnet ist, das gesprungene Handy in einer Socke, eine Dose Zimtbonbons von Tante Dee.
- Im Saum: Karte „Treasure Chest“ im Sleeve, darauf in Dees Handschrift „for luck. Do not trade it. D.“ (geht in Rowans Sammlung).
- Das Handy liegt auf der Fensterbank und hat dort genau einen Balken Empfang. Rowan: „That's everything I own. It fits in a duffel. It also fits in a window.“

## Ton
Leise, ein bisschen wehmütig, mit Selbstironie über die Armut der Habseligkeiten.

## Offene Fäden
- Die „Treasure Chest“ soll Rowan nicht tauschen.
- Das Deck-Notizbuch als Werkzeug (Rowans Gedächtnis für gegnerische Decks).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~211 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `room_unpack` — 14-14-day1-commons.js:164 · ~211 Wörter

**Auslöser:**
- Platz `commons_room` → `room_unpack`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +unpacked_done

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `unpacked_done` → Logik in 00-world.js
<!-- GEN:END -->
