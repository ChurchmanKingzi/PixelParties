---
id: pl_zeynep
title: Bei Zeynep an der Konsole
day: 1
time: 
block: Placement-Nachmittag
strand: spine
duty: optional
thread: placement
covers: [pl_zeynep]
status: ok
---

# Bei Zeynep an der Konsole

## Kurzfassung
In den Pausen sitzt Zeynep an der Konsole in Dome 2 und fragt „Result, question, or loitering?“. Rowan kann nach seinem Tisch fragen, eine Regelfrage stellen oder nach ihrem Deck fragen; nach den Placements packt sie zusammen.

## Festgelegt
- „Is my table ready?“: Ist die Runde gepaart, schickt Zeynep ihn direkt an den Tisch (`placement_r2/r3`); sonst: „Swiss pairs on all of them or on none.“ Zeynep weiß, dass Rowans Deck schnell ist.
- Regelfrage (einmalig, `pl_zeynep_q`, Zeynep +2): warum der Sieger zuerst unterschreibt („People's hands write what they hoped.“) oder warum die Schnellen auf die Langsamen warten („It is the only time in the whole procedure that the slow are in charge.“). „Ask me another one some time. When there is time.“
- Ab Pause 2 (`pl_zeynep_deck`): „Three lords. A hundred health each, and nothing touches them.“ – „A thing should be either correct or dead.“
- Nach den Placements: Ergebnisse → Tafel → Rat → Abendessen; „I go running.“ (`zeynep_like_4`). Rowan kann die Zetteldose bis zur Tür tragen (`pl_zeynep_tin`, +1; „Correct line.“).

## Ton
Zeynep exakt, trocken, mit verstecktem Wohlwollen; ihr Lächeln ist nur „on anybody else“ eines.

## Offene Fäden
- Weitere Regelfragen „when there is time“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~541 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl_zeynep` — 47-placement-afternoon.js:418 · ~541 Wörter

**Auslöser:**
- Platz `trial_dome` (zeynep) → `pl_zeynep`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [Option „"Can I ask a rules question?"“ › wenn !pl_zeynep_q]
  - „"Why does the winner sign first?"“ → Rowan erfährt zeynep_x_winner_signs („She says the winner signs first so the loser reads what happened; she calls it the only k…“)
  - „"Why can't the next round start while people are still playing?"“
- Auswahl
  - „"Is my table ready?"“ (nur wenn !PH("p3")(s)) → Rowan erfährt zeynep_x_measures_fast („She told Rowan that a fast deck only buys a longer wait, since Swiss pairs on all tables …“); zeynep erfährt von Rowan rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“)
  - „"When do we get our cards?"“ (nur wenn PL_PH(s) === p)
  - „"Can I ask a rules question?"“ (nur wenn !pl_zeynep_q) → Affection zeynep +2 (Asked a real rules question); +pl_zeynep_q; Notiz zeynep: „Likes a rules question asked precisely. Told you to ask her another one, "when there is t…“; Rowan erfährt zeynep_like_1 („A question asked precisely“)
  - „"What do you play, yourself?"“ (nur wenn (PH("p2")(s) || PH("p3")(s)) && !pl_zeynep_deck) → Rowan erfährt zeynep_deck („Plays Letter of the Law (Idej: three hundred-health lords behind projections and blades —…“), zeynep_6 („Her deck is three lords with a hundred health apiece; she says a thing should be either c…“); +pl_zeynep_deck
  - „"Loitering."“
- Auswahl
  - „Carry the slip tin for her.“ (nur wenn !pl_zeynep_tin) → Affection zeynep +1 (Carried the slip tin); +pl_zeynep_tin
  - „"Thanks for the card."“
  - „Leave her to it.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt zeynep_like_4 („Tavla, night running, bitter coffee“)

**Figuren (Anzahl Redezeilen):** zeynep (23)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
