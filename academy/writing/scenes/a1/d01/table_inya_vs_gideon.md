---
id: table_inya_vs_gideon
title: Inya gegen Gideon
day: 1
time: 
block: Fähre (Lounge)
strand: spine
duty: branch
thread: ferry-table
covers: [table_inya_vs_gideon]
status: ok
---

# Inya gegen Gideon

## Kurzfassung
Inya hat sich ihren Platz verdient (durch einen Sieg über Rowan oder durch seine Fürsprache) und spielt Gideon um die vier Koffer, Rowan zwei Bänke entfernt. Kennt sie Gideons Geheimnis – nie zuerst angreifen –, wartet sie ihn aus und gewinnt mit einer Kette von Bunny Bombs; sonst greift sie in Zug eins an, läuft in seinen Konter und verliert.

## Festgelegt
- Erreichbar nach Rowans Niederlage gegen Inya (`table_rowan_vs_inya`) oder nach erfolgreicher Fürsprache (`table_vouch`, `inya_qualified`).
- Inya quadriert ihr Deck zweimal, „as if she had learned that from watching him“.
- Rowans Wahl vorher: Gideons Spielweise verraten (nur mit `saw_counter` oder wenn er es ihr schon gesagt hat: „He never attacks first … Make him come to you.“; Inya erfährt Gideons Stil, `inya_has_tip`, Inya +3), zu Geduld raten (`told_inya_patience`, +1) oder Glück wünschen („I don't need luck. …Thanks.“, +1).
- Der Ausgang hängt allein an `inya_has_tip`:
  - Mit Tipp (`ferry_inya_won`, Inya +5): Inya baut eine Wand aus Hasen und greift nicht an, bis Gideon in Zug neun ungeduldig zuerst angreift; ihr Konter mit Bunny Bombs lässt die Lichter flackern. Gideon: „…How interesting.“ und sieht dabei Rowan an – er vermutet, dass Rowan ihr den Tipp gab. Inya: „Rude. Accurate.“ / „Four cases, Pryce.“ Gideon zieht ohne Aufhebens die Jacke aus und sucht sein Gepäck; er muss Inyas Gepäck tragen. Gideon hält Inya seither für jemanden, der ihn am eigenen Tisch ausgewartet hat (+1). Nathan: „THE LITTLE ONE!“
  - Ohne Tipp (`ferry_inya_lost`): Inya greift in Zug eins an, Gideons Konter in Zug drei und fünf; Rowan lernt Gideons Stil durch Zusehen. „Four cases. The Spectral Tower. Do try to keep up.“ Inya weint nicht, verlässt wortlos den Salon Richtung Vorderdeck; sie muss Gideons vier Koffer tragen und grollt ihm (−1). Hat Rowan zuvor gegen sie verloren, denkt er, dass sie sich den Platz fair verdient und vor allen verloren hat.
- Zeugen: Rowan, Gideon, Inya, Tomi, Anni, Magnus, Junho, Eloise, Noor, Livvie (bei Sieg auch Nathan). `table_resolved` → `table_payout`; ~25 Minuten.
- `told_inya_patience` ändert den Spielausgang nicht (wird erst in `ferry_docks` gelesen).

## Ton
Rowan als Zuschauer mit Herzklopfen; langsame, zählende Prosa (Zug drei, vier, fünf) bis zum Umschlag. Sieg laut und zittrig, Niederlage still und würdevoll.

## Offene Fäden
- Bei `ferry_inya_won` trägt Gideon Inyas Duffel (mit Hase am Reißverschluss) durch die Cove (Rückgriff `isle_gideon`); Gideon ahnt, dass Rowan geholfen hat (`rowan_x_tipped_inya`).
- Bei `ferry_inya_lost` trägt Inya die vier Koffer allein zum Tower und lässt keinen Träger helfen (`isle_gideon`); laut Bibel Folgen ab Tag 3 (Inya meidet weiße Kragen).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~419 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_inya_vs_gideon` — 33-lounge-a.js:2070 · ~419 Wörter

**Auslöser:**
- aufgerufen von `table_rowan_vs_inya` in `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“)
- aufgerufen von `table_vouch` in `table_vouch` (Tag 1, „Rowan bürgt für Inya“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `deck_known_gideon` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- `inya_has_tip` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"He never attacks first. If you ever get your game, make him …]
- `rowan_lost_to_inya` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Niederlage]
- `saw_counter` ← `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“); `lounge_binder` (Tag 1, „Tomis Tauschordner und das Notizbuch“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"You write down every game at that table. What have you got o…]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [Option „"You said you lost at the lounge table. What happened down th…]
- `table_resolved` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Niederlage]; `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“); +1

**Entscheidungen des Spielers:**
- Auswahl
  - „Tell her how Gideon plays.“ (nur wenn (saw_counter||inya_has_tip))
  - „"Take your time, Inya. Don't hurry him, and don't hurry yourself."“
  - „Wish her luck and step back.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- inya erfährt von Rowan gideon_5 („His deck is a row of guardians that punish whoever attacks first; he never attacks first.“)
- +inya_has_tip
- $aff_inya += 3
- +told_inya_patience
- $aff_inya += 1
- gideon erfährt von Rowan rowan_x_tipped_inya („He told Inya how to beat Gideon at the ferry table: make him attack first.“)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“)
- +ferry_inya_won
- Rowan und 10 Anwesende bezeugen inya_x_ferry_gideon („How her game against Gideon at the ferry lounge table went, and who c…“)
- Haltung gideon→inya +1 (Out-waited him at his own table)
- $aff_inya += 5
- Rowan erfährt gideon_5 („His deck is a row of guardians that punish whoever attacks first; he never attacks first.“)
- +ferry_inya_lost
- Rowan und 9 Anwesende bezeugen inya_x_ferry_gideon („How her game against Gideon at the ferry lounge table went, and who c…“)
- Haltung inya→gideon -1 (Beat her at his table and sent her up the hill with his cas…)
- +table_resolved

**Figuren (Anzahl Redezeilen):** inya (6), gideon (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_has_tip` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `told_inya_patience` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `ferry_inya_won` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), +3
- `ferry_inya_lost` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_default` (Tag 1, „Gideon schließt den Tisch“), `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), +3
- `table_resolved` → `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_magnus` (Tag 1, „Magnus, Nummer sechs“), +11
<!-- GEN:END -->
