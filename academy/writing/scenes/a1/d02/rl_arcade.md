---
id: rl_arcade
title: Rallye-Station Marble Run in Coin-Op Cove
day: 2
time: 
block: Rallye
strand: spine
duty: optional
thread: rally
covers: [rl_arcade]
status: ok
---

# Rallye-Station Marble Run in Coin-Op Cove

## Kurzfassung
In Gus' Spielhalle steht ein neuer Automat, „MARBLE RUN“, mit drei Kartenrätseln hintereinander. Jedes muss in einem Zug gelöst werden. Sind alle drei geschafft, fällt die türkise Murmel aus dem Schlitz.

## Festgelegt
- Gus Pallino (`met_gus`) baut jedes Jahr eine neue Station. Wynn führt die Zeiten und Graphen.
- Geschaffte Rätsel bleiben geschafft; ein Fehler wiederholt nur das aktuelle Rätsel und kostet +15 Minuten.
- Belohnung: türkise Murmel, eine Karte aus Gus' Erstauflagen-Karton. Ohne Fehlversuch gibt es Bonus-Tokens.

## Ton
Heitere Stadt-Komödie mit vielen kurzen Gastauftritten. Victoria (wörtlich, ernst, „with purpose“) und Ashton (Charme, Selbstironie, „old thing“) kommentieren jede Station als Doppelpack.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~905 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_arcade` — 97c-rally-arcade.js:67 · ~905 Wörter

**Auslöser:**
- Platz `arcade` (gus) → `rl_arcade`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_gus` ← System 94-town-d.js [wenn nicht !!(s.flags || {})[k]]

**Entscheidungen des Spielers:**
- „Marble Run: three puzzles, one turn each.“ [wenn nicht RL.has(s, ID) › wenn nicht !RL.open(s, ID)]
  - „Step up to the cabinet.“
  - „Not yet.“
- „(The card game isn't connected here.)“ [wenn nicht RL.has(s, ID) › wenn nicht !RL.open(s, ID) › wenn LAST(s) === "" || LAST(s) ==…]
  - „Count this stage as solved.“
  - „Count it as missed.“
- Auswahl [wenn nicht RL.has(s, ID) › wenn nicht !RL.open(s, ID) › wenn nicht LAST(s) === "err" › we…]
  - „Try that stage again.“
  - „Leave it for now. There are other stations.“
- „Gus also has a shoebox of first-edition prizes behind the counter. One goes in your rally box.“ [wenn nicht RL.has(s, ID) › wenn nicht !RL.open(s, ID) › wenn nicht LAST(s) === "err" › we…]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt gus kennen (Gus Pallino) — wenn nicht RL.has(s, ID) › wenn nicht !RL.open(s, ID) › wenn !A(s).met › wenn !(s.flags || {}).met_gus

**Figuren (Anzahl Redezeilen):** gus (21), victoria (4), ashton (3), wynn (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
