---
id: inya_rematch
title: Bankspiel gegen Inya um Zimtschnecken
day: 1
time: 
block: Fähre (Lounge)
strand: spine
duty: skippable
covers: [inya_rematch]
status: ok
---

# Bankspiel gegen Inya um Zimtschnecken

## Kurzfassung
Auf Rowans Angebot („Loser buys the rolls“) spielt Inya mit ihm auf einer Bank bei der Kombüse, Einsatz zwei Zimtschnecken für sechs Smug Coins. Gewinnt Rowan, schmollt sie vier Sekunden und fordert eine Revanche an einem echten Tisch; verliert er, triumphiert sie.

## Festgelegt
- Wird nur aus Inyas Fährgespräch (`ferry_inya`) angeboten, wenn Rowan mindestens 6 Smug Coins hat und noch nicht mit ihr gespielt hat; einmalig (`flag_inya_played`; danach: „We did that. I remember. I'm still thinking about it.“). Ohne `met_inya` läuft nichts.
- Trotz des Namens ist es das erste Spiel zwischen Rowan und Inya. Einsatz: der Verlierer zahlt zwei Zimtschnecken, 6 Smug Coins. Inya: „Don't let me win.“ (sie hasst es, geschont zu werden, `inya_dislike_1`).
- Beide kennen danach das Deck des anderen: Inya spielt Hop & Pop (Hasen, `inya_deck`), Inya kennt Rowans Gather That Storm (`rowan_deck`).
- Rowan gewinnt: Inya sagt „Rude.“ (`inya_habit`), will eine Revanche „On a real table. You owe me a real table.“ (`inya_like_1`), zahlt ihre Schuld (`inya_x_pays_debts`, `inya_paid_rolls`), Inya +3.
- Rowan verliert: „HA.“, dann „Good game. Accurate.“; Rowan zahlt (`rowan_paid_rolls`), Inya +4.
- Direkt danach folgt `inya_rolls` (gemeinsames Zimtschnecken-Essen) und `post_inya`.
- Mit Nathan: Er hält die „NOT-bets“; Baylee: „He means he'll watch.“

## Ton
Schnell, kampflustig, Inya trägt die Szene mit knappen, trotzigen Sätzen; Ehrgeiz und Fairness statt Bitterkeit.

## Offene Fäden
- Inyas Forderung nach einer Revanche „on a real table“ (bei Rowans Sieg); `inya_rematch_offered` taucht bei der Ankunft wieder auf.
- Unstimmigkeit im Code: Bei Rowans Niederlage sagt Inya „Your storm was wrong for my bunnies and I told you so“, ohne dass sie es in der Szene gesagt hätte.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~129 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `inya_rematch` — 11-11-ferry-lounge.js:415 · ~129 Wörter

**Auslöser:**
- aufgerufen von `ferry_inya` in `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_inya` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › Option „"Then I'll play her, the way you said."“ ›…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn table_resolved]; +15

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_dislike_1 („Being let win, or 'going easy'“) — wenn !(!met_inya) › wenn !(flag_inya_played)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“) — wenn !(!met_inya) › wenn !(flag_inya_played) › Sieg
- Rowan erfährt inya_like_1 („Being beaten honestly, and rematched immediately“) — wenn !(!met_inya) › wenn !(flag_inya_played) › Sieg
- Rowan erfährt inya_x_pays_debts („She always pays what she owes, bets included.“) — wenn !(!met_inya) › wenn !(flag_inya_played) › Sieg
- $aff_inya += 3 — wenn !(!met_inya) › wenn !(flag_inya_played) › Sieg
- +inya_paid_rolls — wenn !(!met_inya) › wenn !(flag_inya_played) › Sieg
- $aff_inya += 4 — wenn !(!met_inya) › wenn !(flag_inya_played) › Niederlage
- +rowan_paid_rolls — wenn !(!met_inya) › wenn !(flag_inya_played) › Niederlage
- Rowan erfährt inya_deck („Plays Hop & Pop (bunnies).“) — wenn !(!met_inya) › wenn !(flag_inya_played)
- inya erfährt von Rowan rowan_deck („Plays Gather That Storm!.“) — wenn !(!met_inya) › wenn !(flag_inya_played)
- +flag_inya_played — wenn !(!met_inya) › wenn !(flag_inya_played)

**Figuren (Anzahl Redezeilen):** inya (8), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `inya_dislike_1` („Being let win, or 'going easy'“) → `date_inya` (Tag 5, „Das Date mit Inya“)
- `inya_paid_rolls` → `inya_rolls` (Tag 1, „Zimtschnecken mit Inya“)
- `flag_inya_played` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
<!-- GEN:END -->
