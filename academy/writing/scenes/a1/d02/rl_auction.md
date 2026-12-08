---
id: rl_auction
title: TODO
day: 2
time: 
block: 
strand: spine
duty: mandatory
covers: [rl_auction]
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

**Code-Szenen** (1, zusammen ~766 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_auction` — 97k-rally-auction.js:153 · ~766 Wörter

**Auslöser:**
- Ereignis `rl_auction_call` → `rl_auction`, Tag 2

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- „The crate“
  - „Bid one more.“ (nur wenn { const a = AU(s); return a.lead !== "rowan" && RL.tokens(s) >= (a.p || 0) + k; })
  - „Jump: bid two more.“ (nur wenn { const a = AU(s); return a.lead !== "rowan" && RL.tokens(s) >= (a.p || 0) + k; })
  - „Wait.“
  - „Ask Ashton about the room.“
  - „Ask Victoria what she sees.“
- „First card from the crate.“ [wenn AU(s).lot1 === "rowan" && CC_(s, st.when)]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- „Second card from the crate.“ [wenn AU(s).lot1 === "rowan" && CC_(s, st.when)]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- „The marble“
  - „Bid one more.“ (nur wenn { const a = AU(s); return a.lead !== "rowan" && RL.tokens(s) >= (a.p || 0) + k; })
  - „Jump: bid two more.“ (nur wenn { const a = AU(s); return a.lead !== "rowan" && RL.tokens(s) >= (a.p || 0) + k; })
  - „Wait.“
  - „Ask Ashton about the room.“
  - „Ask Victoria what she sees.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt tomasz kennen (Tomasz "Ox" Wierzbicki) — wenn !met(s, "tomasz")

**Figuren (Anzahl Redezeilen):** tomasz (25), ashton (4), victoria (4), inya (1), magnus (1), freya (0), jessica (0), livvie (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
