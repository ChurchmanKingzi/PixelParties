---
id: lounge_watch
title: Gideon gegen den Deckmatrosen
day: 1
time: 
block: Fähre (Lounge)
strand: spine
duty: optional
thread: ferry-table
covers: [lounge_watch]
status: ok
---

# Gideon gegen den Deckmatrosen

## Kurzfassung
Solange der Tisch noch offen ist und Rowan Gideons Muster noch nicht aus Tomis Notizbuch kennt, sieht er zu, wie Gideon einen Deckmatrosen in fünf Zügen auskontert. Gideon bemerkt den Beobachter und fragt, ob es lehrreich war.

## Festgelegt
- Läuft nur, wenn `table_resolved` nicht gesetzt ist und Rowan `saw_counter` noch nicht hat; sonst nur eine Abschlusszeile (Tisch erledigt bzw. „You have seen enough of how he plays.“).
- Gegner: ein sommersprossiger Deckmatrose in der Pause („I've got eleven minutes“), Tee in der Hand. Als Crew-Meister hat er einen Rang vorzuweisen, darum lässt Gideon ihn trotz seiner Tischregel spielen („Then you have a standing. Do sit.“). Er greift in Zug 1 und 2 an, Gideon baut nur auf: drei Guardian Beasts nebeneinander „like fence posts“; Gideon greift kein einziges Mal an, gewinnt im fünften Zug über den Konter.
- Rowan weiß danach: Gideon spielt Guardians of the Treasure Cave (`gideon_deck`), greift nie zuerst an und gewinnt über den Gegenschlag (`gideon_5`); einzige Chance: länger warten als er. Setzt `saw_beasts` und `saw_counter`.
- Gideon weiß, dass Rowan ihn genau beobachtet hat (`rowan_x_scouted_gideon`); er hat graue Augen.
- Antwort „Very. You build well.“ → Gideon: „How resourceful of you to notice.“ (Rowan kennt seine Floskel, `gideon_habit`). „Not especially. Nothing happened.“ → „A pity. It is the whole of the art.“
- Mit Nathan: feuert den Matrosen an; Baylee: „He's drinking tea, Nathan. He lost.“

## Ton
Gespannte Beobachtungsszene, kühl und präzise erzählt; Gideon seidig-überlegen, ein Moment echter Aufmerksamkeit hinter den grauen Augen.

## Offene Fäden
- Rowans Plan „wait longer than he can“ für ein eigenes Spiel gegen Gideon.
- Gideon hat Rowan als Beobachter registriert.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~324 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lounge_watch` — 11-11-ferry-lounge.js:31 · ~324 Wörter

**Auslöser:**
- Platz `ferry_lounge` → `lounge_watch`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `gideon_rule_stated` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn inya_waits_nerves]
- `saw_counter` ← `lounge_binder` (Tag 1, „Tomis Tauschordner und das Notizbuch“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"You write down every game at that table. What have you got o…]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [Option „"You said you lost at the lounge table. What happened down th…]
- `table_resolved` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; +3

**Entscheidungen des Spielers:**
- Auswahl [wenn !(table_resolved) › wenn !(saw_counter)]
  - „"Very. You build well."“
  - „"Not especially. Nothing happened."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt gideon_deck („Plays Guardians of the Treasure Cave (Guardian Beasts).“) — wenn !(table_resolved) › wenn !(saw_counter)
- Rowan erfährt gideon_5 („His deck is a row of guardians that punish whoever attacks first; he never attacks first.“) — wenn !(table_resolved) › wenn !(saw_counter)
- gideon erfährt von Rowan rowan_x_scouted_gideon („He watched Gideon's counter-game closely at the ferry table.“) — wenn !(table_resolved) › wenn !(saw_counter)
- +saw_beasts — wenn !(table_resolved) › wenn !(saw_counter)
- +saw_counter — wenn !(table_resolved) › wenn !(saw_counter)

**Figuren (Anzahl Redezeilen):** gideon (3), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `saw_beasts` → `lounge_binder` (Tag 1, „Tomis Tauschordner und das Notizbuch“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_tomi` (Tag 1, „Tomi und sein Buch“)
- `saw_counter` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“), Logik in 00-world.js
<!-- GEN:END -->
