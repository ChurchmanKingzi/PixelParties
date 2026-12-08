---
id: rl_auction
title: Ox' Fischauktion um sechs
day: 2
time: "18:00"
block: Rallye
strand: spine
duty: mandatory
thread: rally
covers: [rl_auction]
status: ok
---

# Ox' Fischauktion um sechs

## Kurzfassung
Um 18 Uhr, nach der dritten Murmel, ruft die Glocke alle Teams in die Fischhalle. Tomasz „Ox“ Wierzbicki versteigert zwei Lose, die nur mit Rally Tokens bezahlt werden: eine Kiste mit zwei Karten für die Rallye-Box und die rote Lavaglas-Murmel. Rowan bietet gegen Freya, Magnus, Inya, Livvie und Jessica. Victoria und Ashton deuten auf Wunsch den Saal.

## Festgelegt
- Festes Ereignis mit einer einzigen Chance; Tokens gibt es nur hier aus. Ox (`met_tomasz`): „Rally Tokens only, no money, no favors, no grandmothers.“
- Wahlen pro Runde: +1 bieten, +2 springen, warten, Ashton oder Victoria nach dem Saal fragen.
- Die Bieter folgen festen Mustern:
  - Freya nennt einmal ihre Zahl (für die Kiste drei);
  - Magnus bietet bis zu seinem Erwartungswert;
  - Livvie hat den Preis der Murmel berechnet (acht);
  - Jessica bietet erst bei „going twice“;
  - Inya bietet nur gegen Rowan.
- Los 1 gewonnen: zwei Karten. Los 2 gewonnen: rote Murmel, die Victoria in die Hand gelegt bekommt.
- Los 2 verloren: Die Station ist gestrichen, +15 Minuten. Ashton: „Clemmie must never know.“
- Ohne Tokens bleibt nur Zuschauen („look rich“).

## Ton
Laut, nass, komisch: eine echte Fischauktion mit Kinderspielgeld.

## Offene Fäden
- Clemmie, Ashtons Bezugsperson.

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
- „First card from the crate.“ [wenn nicht !AU(s).sold › wenn AU(s).lot1 === "rowan" && CC_(s, st.when)]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- „Second card from the crate.“ [wenn nicht !AU(s).sold › wenn AU(s).lot1 === "rowan" && CC_(s, st.when)]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- „The marble“ [wenn nicht !AU(s).sold]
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
