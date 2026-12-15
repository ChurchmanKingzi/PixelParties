---
id: q_tobias_yard
title: Keeley VII – Ein Dieb lässt dich dir selbst
day: 19-77
time: "22:15"
block: Nacht / alter Zollhof (Night Market)
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_yard]
status: neu
---

# Keeley VII – Ein Dieb lässt dich dir selbst

## Kurzfassung
Nachts im Schuppen am Zollhof: Kassette finden, Tobias öffnet das Schloss, Rowan schreibt Seiten des Ankaufsbuchs ab, bevor der Hofwächter um halb zwölf vorbeigeht und um zehn vor zwölf die Kette kommt. Nichts wird genommen. Tobias streicht jedes „N.“.

## Festgelegt
- Ereignis `ev_q_tobias_yard` 22:15–23:15 am Tag N; Pixel-Oberfläche `STORY.lockup` ab 23:05.
- Beweis = Seite 4 (Leos Deck) und eine weitere „N.“-Seite (`STORY.lockup.proof` 0–2); weniger ist kein Scheitern (Tobias ergänzt allein).
- `tobias_x_q_leaves_yourself`. Danach Heimweg und Schlaf.
- Verpasst: Tobias geht allein (`q_tobias_proof_alone`).

## Ton
Gespannt, leise, Tobias ganz in seinem Handwerk.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~476 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_yard` — 71-q-tobias.js:606 · ~476 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_yard` → `q_tobias_yard` 22:15–23:15

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"There was money in that box."“ → Rowan erfährt tobias_x_q_leaves_yourself („'A thief leaves you yourself': he counted the money in Enzo's cash box out of habit and n…“); Affection tobias +2 (Asked, and listened)
  - „"You didn't even look at the money."“ → Rowan erfährt tobias_x_q_leaves_yourself („'A thief leaves you yourself': he counted the money in Enzo's cash box out of habit and n…“); Affection tobias +2 (Noticed)
  - „Say nothing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_tobias_yard
- lockup_record 
- +q_tobias_proof_again — wenn LK.proof(s) === 0
- set q_tobias_H0
- Rowan erfährt enzo_x_q_ledger („He writes every purchase in a little black ledger with the seller's initials, keeps it in…“), enzo_x_q_pays_nell („He buys from Nell for pennies, line after line marked 'N.' in his ledger, and sells for t…“)
- Notiz enzo: „Keeps a buying ledger with initials in a green cash box under his stall and locks it in a…“

**Figuren (Anzahl Redezeilen):** tobias (10)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
