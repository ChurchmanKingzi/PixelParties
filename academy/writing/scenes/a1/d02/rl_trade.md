---
id: rl_trade
title: TODO
day: 2
time: 
block: 
strand: spine
duty: optional
covers: [rl_trade, rl_tr_ines, rl_tr_greta, rl_tr_hob, rl_tr_tamsin]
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

**Code-Szenen** (5, zusammen ~1838 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_trade` — 97h-rally-trade.js:59 · ~612 Wörter
- `rl_tr_ines` — 97h-rally-trade.js:106 · ~334 Wörter
- `rl_tr_greta` — 97h-rally-trade.js:137 · ~229 Wörter
- `rl_tr_hob` — 97h-rally-trade.js:166 · ~333 Wörter
- `rl_tr_tamsin` — 97h-rally-trade.js:197 · ~330 Wörter

**Auslöser:**
- Platz `w_market` (merrick) → `rl_trade`
- Platz `main_street` (ines) → `rl_tr_ines`
- Platz `harbor` (greta) → `rl_tr_greta`
- Platz `harbor` (hob) → `rl_tr_hob`
- Platz `harbor` (tamsin) → `rl_tr_tamsin`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `rl_trade` „Merrick fans out three cards from the committee's box. Pick one for your rally box.“ [wenn (st(s).offer || []).length > 0]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- `rl_tr_ines` Auswahl [wenn !!ITEM(s) && !FREE(s, ITEM(s)) › Option „Offer your trade card.“ › wenn !!ITEM(s) &&…]
  - „Open the rally deck.“
  - „Leave it for now.“
- `rl_tr_ines` Auswahl [wenn !!ITEM(s) && !FREE(s, ITEM(s))]
  - „Offer your trade card.“ (nur wenn !!ITEM(s) && !FREE(s, ITEM(s)))
  - „"Never mind."“
- `rl_tr_ines` Auswahl [wenn IS(n)(s) && FREE(s, n)]
  - „Trade the Cute Cheese for Coffee.“
  - „Trade the Cute Cheese for Tea.“
  - „Keep the cheese for now.“
- `rl_tr_ines` Auswahl [wenn CAN(COFFEE)(s) || CAN(TEA)(s)]
  - „Swap the Tea for Coffee.“ (nur wenn IS(n)(s) && FREE(s, n))
  - „Swap the Coffee for Tea.“ (nur wenn IS(n)(s) && FREE(s, n))
  - „Ask for the cheese back.“ (nur wenn IS(n)(s) && FREE(s, n))
  - „Ask for the cheese back.“ (nur wenn IS(n)(s) && FREE(s, n))
  - „"No, I'm happy with it."“
- `rl_tr_greta` Auswahl [wenn !!ITEM(s) && !FREE(s, ITEM(s)) › Option „Offer your trade card.“ › wenn !!ITEM(s) &&…]
  - „Open the rally deck.“
  - „Leave it for now.“
- `rl_tr_greta` Auswahl [wenn !!ITEM(s) && !FREE(s, ITEM(s))]
  - „Offer your trade card.“ (nur wenn !!ITEM(s) && !FREE(s, ITEM(s)))
  - „"Never mind."“
- `rl_tr_greta` Auswahl [wenn IS(n)(s) && FREE(s, n)]
  - „Trade the Cute Cheese for the Cute Camera.“
  - „Keep the cheese.“
- `rl_tr_greta` Auswahl [wenn IS(n)(s) && FREE(s, n)]
  - „Trade the Cute Camera back for the Cute Cheese.“
  - „Keep the camera.“
- `rl_tr_hob` Auswahl [Option „Offer your trade card.“ › wenn !!ITEM(s) && !FREE(s, ITEM(s))]
  - „Open the rally deck.“
  - „Leave it for now.“
- `rl_tr_hob` Auswahl
  - „Trade the Coffee for Crying Seagulls.“ (nur wenn IS(n)(s) && FREE(s, n))
  - „Pay 2 Rally Tokens for the Crying Seagulls.“ (nur wenn !IS(GULLS)(s) && RL.tokens(s) >= PRICE(s))
  - „Let Ashton haggle.“ (nur wenn !HAGGLE(s) && !IS(GULLS)(s))
  - „Offer your trade card.“ (nur wenn !!ITEM(s) && !FREE(s, ITEM(s)))
  - „"Not right now."“
- `rl_tr_tamsin` Auswahl [wenn !!ITEM(s) && !FREE(s, ITEM(s)) › Option „Offer your trade card.“ › wenn !!ITEM(s) &&…]
  - „Open the rally deck.“
  - „Leave it for now.“
- `rl_tr_tamsin` Auswahl [wenn !!ITEM(s) && !FREE(s, ITEM(s))]
  - „Offer your trade card.“ (nur wenn !!ITEM(s) && !FREE(s, ITEM(s)))
  - „"Never mind."“
- `rl_tr_tamsin` Auswahl [wenn IS(n)(s) && FREE(s, n)]
  - „Trade the Crying Seagulls for the Admiral's card.“
  - „Keep the gulls for now.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** merrick (20), ines (14), hob (12), greta (11), tamsin (11), victoria (9), ashton (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
