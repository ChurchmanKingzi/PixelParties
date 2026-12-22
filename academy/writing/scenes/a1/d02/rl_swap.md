---
id: rl_swap
title: Rallye-Station Deck-Tausch bei Josie
day: 2
time: 
block: Rallye
strand: spine
duty: optional
thread: rally
covers: [rl_swap]
status: ok
---

# Rallye-Station Deck-Tausch bei Josie

## Kurzfassung
Vor der geschlossenen Mulligan (dienstags Ruhetag) sitzt Josie auf einer Kiste. Sie spielt Rowans Rallye-Deck, Rowan ihr Kneipen-Deck. Schlägt er sein eigenes Deck, bekommt er die orange Murmel.

## Festgelegt
- Josie (`met_josie`) nennt Rowan „uphill kid“. Versuche sind unbegrenzt, jeder Fehlversuch kostet +15 Minuten.
- Bei Sieg: orange Murmel und eine Karte aus Josies Schuhkarton.
- Victoria: „There is a great deal of beer in them.“

## Ton
Heitere Stadt-Komödie mit vielen kurzen Gastauftritten. Victoria (wörtlich, ernst, „with purpose“) und Ashton (Charme, Selbstironie, „old thing“) kommentieren jede Station als Doppelpack.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~519 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_swap` — 97a-rally-shop.js:422 · ~519 Wörter

**Auslöser:**
- Platz `bar` (josie) → `rl_swap`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- „Josie plays your rally deck, you play hers. You can come back after a loss, but every loss adds 15 minutes to your rally time.“ [wenn nicht RL.has(s, "swap") › wenn nicht !RL.open(s, "swap")]
  - „Swap decks and play.“
  - „Later.“
- „One card from Josie's shoebox goes into your rally box.“ [wenn nicht RL.has(s, "swap") › wenn nicht !RL.open(s, "swap") › Sieg › wenn (st(s).offer …]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt josie kennen (Josie) — wenn nicht RL.has(s, "swap") › wenn nicht !RL.open(s, "swap") › wenn !RL.sst(s, "swap").seen › wenn !f(s)

**Figuren (Anzahl Redezeilen):** josie (16), ashton (4), victoria (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
