---
id: rl_trade
title: Rallye-Station Tauschkette für Merricks Ratte
day: 2
time: 
block: Rallye
strand: spine
duty: optional
thread: rally
covers: [rl_trade, rl_tr_ines, rl_tr_greta, rl_tr_hob, rl_tr_tamsin]
status: ok
---

# Rallye-Station Tauschkette für Merricks Ratte

## Kurzfassung
Merrick, der Marktschreier, will Guardian Beast Shu, die Ratte, für sein Tierkreis-Deck. Rowan beginnt mit Cute Cheese und tauscht sich durch die Stadt: bei Inês gegen Coffee, bei Hob gegen Crying Seagulls, bei Tamsins Möwe Admiral gegen die Ratte. Dafür gibt es die grüne Murmel.

## Festgelegt
- Merrick Sloane (`met_merrick`): Marktschreier, Kartonhändler, „honest man“. Er spielt den Ochsen nie, aus Prinzip. Sein Gerücht: Tamsins Möwe hat eine Karte mit einer Ratte.
- Die Kette:
  - Inês (Café Cantrip) tauscht Cheese gegen Coffee oder Tea; Tea will niemand.
  - Greta Holm (Holm Photographic, alle Klassenfotos der Academy) tauscht gegen Cute Camera, eine Sackgasse.
  - Hob Penhallow, mit Glasauge „Nelson“: Der Arzt hat ihm den Kaffee verboten. Er nimmt Coffee oder zwei Tokens; lässt Rowan Ashton verhandeln, reicht einer.
  - Old Tamsin und ihre Möwe Admiral: Crying Seagulls gegen die Ratte. Der Admiral pickt Ashton an den Kragen.
- Fehlversuche werden nicht gezählt. Wer eine Karte tauschen will, die im Rallye-Deck steckt, muss sie vorher herausnehmen.
- Bei Erfolg: grüne Murmel und eine Karte aus der Komiteekiste.

## Ton
Heitere Stadt-Komödie mit vielen kurzen Gastauftritten. Victoria (wörtlich, ernst, „with purpose“) und Ashton (Charme, Selbstironie, „old thing“) kommentieren jede Station als Doppelpack.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~1845 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_trade` — 97h-rally-trade.js:59 · ~617 Wörter
- `rl_tr_ines` — 97h-rally-trade.js:106 · ~334 Wörter
- `rl_tr_greta` — 97h-rally-trade.js:137 · ~230 Wörter
- `rl_tr_hob` — 97h-rally-trade.js:166 · ~334 Wörter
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
- `rl_trade` „Merrick fans out three cards from the committee's box. Pick one for your rally box.“ [wenn IS(n)(s) && FREE(s, n) › wenn (st(s).offer || []).length > 0]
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
