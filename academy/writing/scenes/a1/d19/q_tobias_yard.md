---
id: q_tobias_yard
title: Keeley VII – Ein Dieb lässt dich dir selbst
day: 19-77
time: "22:15"
block: Nacht / alter Zollhof (Night Market)
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_yard, q_tobias_pages_told]
status: neu
---

# Keeley VII – Ein Dieb lässt dich dir selbst

## Kurzfassung
Nachts im Schuppen am Zollhof: Kassette finden, Tobias öffnet das Schloss, Rowan schreibt Seiten des Ankaufsbuchs ab, bevor der Hofwächter um halb zwölf vorbeigeht und um zehn vor zwölf die Kette kommt. Nichts wird genommen. Tobias streicht jedes „N.“.

## Festgelegt
- Ereignis `ev_q_tobias_yard` 22:15–23:15 am Tag N; Pixel-Oberfläche `STORY.lockup` ab 23:05.
- Beweis = Seite 4 (Leos Deck) und eine weitere „N.“-Seite (`STORY.lockup.proof` 0–2). Eine Hälfte reicht („Thin ain't the same as nothing“, Dex: „It's thin“); nichts Brauchbares: Tobias geht die Nacht darauf allein (`q_tobias_proof_again`) und gibt Rowan danach die Abschrift (`q_tobias_pages_told`). Die Übergabe-Optionen gibt es erst mit Abschrift (`q_tobias_pages`).
- Enzo sagt überall, er schreibe nichts auf (Geschenk Bleistift, 94-town-d.js); Tobias: Wer das sagt, schreibt jede Münze auf.
- Geld-Fragen nur, wenn die Kassette offen war.
- `tobias_x_q_leaves_yourself`. Danach Heimweg und Schlaf.
- Verpasst: Tobias geht allein (`q_tobias_proof_alone`) und gibt Rowan am Tag danach die Abschrift.

## Ton
Gespannt, leise, Tobias ganz in seinem Handwerk.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~648 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_yard` — 71-q-tobias.js:719 · ~529 Wörter
- `q_tobias_pages_told` — 71-q-tobias.js:963 · ~119 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_yard` → `q_tobias_yard` 22:15–23:15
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
- weiß `enzo_x_buys_from_nell` („Enzo buys shiny cards from Nell and does not ask where they come from…“) ← System 94-town-d.js [wenn nicht !open(s) › Option „"Some of your stock comes from a barefo…]

**Entscheidungen des Spielers:**
- `q_tobias_yard` Auswahl
  - „"There was money in that box."“ (nur wenn !!(LK.last(s) || {}).opened || ((LK.last(s) || {}).pages || []).length > 0) → Rowan erfährt tobias_x_q_leaves_yourself („'A thief leaves you yourself': he counted the money in Enzo's cash box out of habit and n…“); Affection tobias +2 (Asked, and listened)
  - „"You didn't even look at the money."“ (nur wenn !!(LK.last(s) || {}).opened || ((LK.last(s) || {}).pages || []).length > 0) → Rowan erfährt tobias_x_q_leaves_yourself („'A thief leaves you yourself': he counted the money in Enzo's cash box out of habit and n…“); Affection tobias +2 (Noticed)
  - „Say nothing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_tobias_yard (`q_tobias_yard`)
- lockup_record  (`q_tobias_yard`)
- +q_tobias_proof_again — wenn LK.proof(s) === 0 (`q_tobias_yard`)
- +q_tobias_pages — wenn LK.proof(s) > 0 (`q_tobias_yard`)
- set q_tobias_H0 (`q_tobias_yard`)
- Rowan erfährt enzo_x_q_ledger („He writes every purchase in a little black ledger with the seller's initials, keeps it in…“) (`q_tobias_yard`)
- Rowan erfährt enzo_x_q_pays_nell („He buys from Nell for pennies, line after line marked 'N.' in his ledger, and sells for t…“) — wenn ((LK.last(s) || {}).pages || []).length > 0 (`q_tobias_yard`)
- Notiz enzo: „Keeps a buying ledger with initials in a green cash box under his stall and locks it in a…“ (`q_tobias_yard`)
- +q_tobias_pages (`q_tobias_pages_told`)
- Rowan erfährt enzo_x_q_ledger („He writes every purchase in a little black ledger with the seller's initials, keeps it in…“), enzo_x_q_pays_nell („He buys from Nell for pennies, line after line marked 'N.' in his ledger, and sells for t…“) (`q_tobias_pages_told`)

**Figuren (Anzahl Redezeilen):** tobias (14)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_tobias_proof_again` → Logik in 71-q-tobias.js
- `q_tobias_pages` → Logik in 71-q-tobias.js
<!-- GEN:END -->
