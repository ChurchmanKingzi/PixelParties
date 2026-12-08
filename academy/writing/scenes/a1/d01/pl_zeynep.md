---
id: pl_zeynep
title: TODO
day: 1
time: "13:56"
block: 
strand: spine
duty: optional
covers: [pl_zeynep]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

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
