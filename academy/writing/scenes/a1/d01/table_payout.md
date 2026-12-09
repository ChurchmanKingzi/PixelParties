---
id: table_payout
title: Tomi zahlt die Wetten aus
day: 1
time: 
block: Fähre (Lounge)
strand: spine
duty: branch
thread: ferry-table
covers: [table_payout]
status: ok
---

# Tomi zahlt die Wetten aus

## Kurzfassung
Nach der Entscheidung am Lounge-Tisch rechnet Tomi Rowans Wette ab: Gewinn, Rückzahlung bei ungültiger Wette oder ein mitleidiges Achselzucken.

## Festgelegt
- Wird am Ende jeder Tischauflösung aufgerufen (`table_rowan_vs_inya`, `table_challenge_gideon`, `table_inya_vs_gideon`, `table_settle`, `table_default`); Text nur, wenn Rowan bei Tomi gewettet hat (`bet_gideon` oder `bet_inya`, Einsatz 10 Smug Coins, gerade Quote).
- Auf Gideon gewettet und Gideon gewinnt (`ferry_table_lost` oder `ferry_inya_lost`): +20 Smug Coins, „Gideon came in. As written.“
- Gegen Gideon gewettet (`bet_inya`) und Inya oder Rowan schlagen ihn (`ferry_inya_won` oder `ferry_table_won`): +20, „You and four other optimists. I'm a poorer man, but a happier one.“
- Bei `ferry_table_settled` (Behelfstisch) oder `ferry_table_denied` (kein Spiel um den Tisch): alle Wetten ungültig, Rowan bekommt seine 10 zurück („No result, no money.“).
- Verlorene Wette: Tomi (gelbes Bandana) tippt auf seinen Ordner, zuckt mitfühlend und geht weiter.
- Rowan weiß: Tomi nimmt auf alles Wetten an (`tomi_2`).

## Ton
Kurze, trockene Abrechnung; Tomi geschäftsmäßig-charmant.

## Offene Fäden
- Unstimmigkeit: Im `table_settle`-Pfad gewinnt Gideon das Spiel gegen Inya sehr wohl, Tomi nennt es trotzdem „No result“ (gemeint ist wohl: kein Spiel um den Koffer-Einsatz).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~129 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_payout` — 11-11-ferry-lounge.js:479 · ~129 Wörter

**Auslöser:**
- aufgerufen von `table_settle` in `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“)
- aufgerufen von `table_rowan_vs_inya` in `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“)
- aufgerufen von `table_challenge_gideon` in `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- aufgerufen von `table_inya_vs_gideon` in `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- aufgerufen von `table_default` in `table_default` (Tag 1, „Gideon schließt den Tisch“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bet_gideon` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"What's the book on the table?"“ › wenn !table_resolved › Opt…]
- `bet_inya` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"What's the book on the table?"“ › wenn !table_resolved › Opt…]
- `ferry_inya_lost` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn !(inya_has_tip)]
- `ferry_inya_won` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn nicht !(inya_has_tip)]
- `ferry_table_denied` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_default` (Tag 1, „Gideon schließt den Tisch“) [wenn !(table_resolved)]
- `ferry_table_lost` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Niederlage]
- `ferry_table_settled` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]
- `ferry_table_won` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) — wenn nicht !((bet_gideon&&(ferry_table_lost||ferry_inya_lost)))
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) — wenn !((bet_gideon&&(ferry_table_lost||ferry_inya_lost))) › wenn nicht !((bet_inya&&(ferry_inya_won||ferry_ta…
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) — wenn !((bet_gideon&&(ferry_table_lost||ferry_inya_lost))) › wenn !((bet_inya&&(ferry_inya_won||ferry_table_wo…

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
