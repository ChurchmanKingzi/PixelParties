---
id: inya_rolls
title: Zimtschnecken mit Inya
day: 1
time: 
block: Fähre (Lounge)
strand: character
duty: optional
covers: [inya_rolls]
status: ok
---

# Zimtschnecken mit Inya

## Kurzfassung
Nach dem Bankspiel um die Zimtschnecken (`inya_rematch`) zahlt der Verlierer an der Galley-Luke sechs Smug Coins, und Rowan und Inya essen unter dem Fenster mit der Insel darin. Rowan kann nach ihren Kaninchen fragen, nach ihrer Meinung über Gideon oder einfach schweigend essen; zum Schluss kündigt sie eine laute Revanche an.

## Festgelegt
- Folgt immer direkt auf `inya_rematch` (Einsatz: zwei Zimtschnecken, sechs Smug Coins, Verlierer zahlt).
- Hat Rowan gewonnen (`inya_paid_rolls`): Inya legt die sechs Münzen einzeln hin, „as though each of them had personally disappointed her“; sie sagt, sie habe verloren, sitze hier und sei glücklich – „Don't make it weird.“ Hat Inya gewonnen: Rowan zahlt sechs Smug Coins (Münzen −6), Inya macht einen Smug-Coin-Witz.
- Die Schnecken sind noch warm und etwas plattgedrückt. Inya sitzt im Schneidersitz am anderen Bankende, die Deckbox „like a chaperone“ zwischen ihnen.
- Inyas Regel: niemand sagt „rabbit“, solange Zuckerguss da ist. Sie isst in fester Reihenfolge: erst die äußere Spirale, dann die Mitte, den letzten Bissen langsam mit geschlossenen Augen.
- Wahl:
  - Nach Kaninchenrassen fragen: Inya hält seit ihrem fünften Lebensjahr Kaninchen und erklärt Mini Lop, Mini Rex, Flemish Giant („That was a rule for *you*.“); Inya +2.
  - Nach Gideon fragen (nur mit `lounge_seen`): „That he's scared. People who need a wall that tall are scared of something.“ Hat Rowan nicht selbst gegen Gideon gespielt, ergänzt sie: Gideon hätte Rowans Gepäck getragen, wenn Rowan gewonnen hätte – „It's the only fair thing about him.“
  - Schweigend essen: eine Stille, die man nicht reparieren muss.
- Ist Nathan dabei (`follow_nathan`), will er eine dritte Schnecke; Baylee: „You had one at six.“
- Inya zum Abschied: „Rematch. When I'm ready. You'll know. It'll be loud.“

## Ton
Kleine, warme Pause nach dem Lärm des Morgens; Inyas trockene Regeln und Fachvorträge als Komik, Rowan meist still. Inya trägt die Szene.

## Offene Fäden
- Inyas angekündigte laute Revanche („When I'm ready“).
- Inyas Einschätzung, Gideon habe vor etwas Angst (`inya_x_gideon_scared`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~446 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `inya_rolls` — 33-lounge-a.js:2726 · ~446 Wörter

**Auslöser:**
- aufgerufen von `inya_rematch` in `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ferry_table_lost` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Niederlage]
- `ferry_table_won` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `inya_paid_rolls` ← `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“) [wenn !(!met_inya) › wenn !(flag_inya_played) › Sieg]
- `lounge_seen` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn table_resolved]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn inya_waits_nerves]
- `rowan_singled_out` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]

**Entscheidungen des Spielers:**
- Auswahl
  - „"How do you tell one breed from another, anyway? Is it the ears?"“
  - „"What did you really think of [[gideon|the one in the gloves]]?"“ (nur wenn lounge_seen)
  - „Eat, and say nothing, and watch the island get bigger.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_x_eats_in_order („She eats a cinnamon roll in strict order: the outside spiral, then the middle, then the l…“)
- Rowan erfährt nathan_like_2 („Food, any food, shared“) — wenn nicht !(follow_nathan)

**Figuren (Anzahl Redezeilen):** inya (10), nathan (2), baylee (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
