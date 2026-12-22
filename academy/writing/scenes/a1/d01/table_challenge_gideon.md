---
id: table_challenge_gideon
title: Rowan fordert Gideon
day: 1
time: 
block: Fähre (Lounge)
strand: spine
duty: branch
thread: ferry-table
covers: [table_challenge_gideon]
status: ok
---

# Rowan fordert Gideon

## Kurzfassung
Rowan setzt sich selbst Gideon gegenüber, um das Gepäck: vier Koffer gegen einen Duffel. Gewinnt er, räumt er Gideons ganze Wächterbestien-Reihe auf einmal ab und der Salon explodiert; verliert er, trägt er Gideons vier Koffer zum Spectral Tower. Läuft die Zeit über 10:10, unterbricht das Auftauchen der Insel das Nachspiel und Nathan zieht Rowan an Deck.

## Festgelegt
- Erreichbar aus `lounge_first`, `meet_gideon`, `meet_inya` oder nach einem Sieg über Inya (`table_rowan_vs_inya`). Hat Rowan Inya zuvor beiseitegeschoben (`stepped_past_inya`), sieht sie ihn stumm an, als er sich setzt.
- Einsatz: Der Verlierer trägt das Gepäck des Siegers vom Anleger bis zu dessen Tür. Gideon hat vier Koffer, Rowan einen Duffel; Gideon stellt sich vor, falls noch nicht geschehen. Tomi schreibt die Quoten mit.
- Rowans Hände zittern; er versteckt sie unter dem Tisch und denkt an vierhundert Spiele im Waschsalon. Kennt er Gideons Konterstil (`saw_counter`), denkt er: „Don't attack first.“
- Gideon, Inya, Tomi und Magnus sehen Rowans Deck; `gideon_scouts_rowan`.
- Sieg (`ferry_table_won`, `table_resolved`; Gideon +2, Inya +2): Gideons Seite ist leer, alle Guardian Beasts liegen in seinem eigenen Ablagestapel. Gideon: „most irregular“, „Well played, Vance. Your duffel will be at your door.“ Er zieht die Handschuhe wieder an. Nathan brüllt „THE WILDCARD!“; Tomi starrt in den Binder „like a man reading his own will“ (sein Buch steht offenbar schlecht); Magnus loggt alles. Inya nickt Rowan einmal zu – außer sie ist noch gekränkt (`inya_shut_out` ohne `inya_forgave`), dann sieht sie weg. Rowans Hände, die im Spiel aufgehört hatten, zittern danach wieder; diesmal lässt er sie auf dem Tisch.
- Niederlage (`ferry_table_lost`, `table_resolved`; Gideon +1, Inya +1): Gideons Brett voller geduldiger Kreaturen, die nie angegriffen haben. „Four cases. The Spectral Tower, Vance. I will go first. Do try to keep up.“ Nathan: „He's going to CARRY them?“, Baylee: „I heard.“
- Das ganze Lounge-Publikum samt Nathan (bei Niederlage auch Baylee) hat das Spiel gesehen.
- Ab 10:10 nach dem Spiel: Motor drosselt, Insel in allen Fenstern, Ruf „Island's up!“; der Salon leert sich nach oben, Nathan zieht Rowan an Deck (Uhr springt auf mindestens 10:25). Sonst: Gideon quadriert sein Deck, die Insel ist noch Dunst, „There is time yet.“
- Anschließend Abrechnung der Wetten (`table_payout`).

## Ton
Stilles Duell vor lautem Publikum; Gideons trockene Diagnosen („I should call that incredible, if I were the sort of man who used the word“) gegen Rowans innere Atemübungen. Beim Sieg kippt die Spannung in Lärm und Nathan-Komik, bei der Niederlage in würdevolle Selbstironie.

## Offene Fäden
- Gideon schuldet bei Sieg den Duffel bis zur Tür (eingelöst in `isle_gideon`: „I carried it down myself“); bei Niederlage trägt Rowan die vier Koffer den Hügel hinauf (Rückgriff `isle_gideon`, `ferry_docks`).
- Gideon hat Rowans Deck gesehen und spielt das Spiel im Kopf nach (`gideon_x_replays_games`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~896 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_challenge_gideon` — 33-lounge-a.js:1940 · ~896 Wörter

**Auslöser:**
- aufgerufen von `ferry_gideon` in `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- aufgerufen von `ferry_inya` in `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- aufgerufen von `table_rowan_vs_inya` in `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“)
- aufgerufen von `lounge_first` in `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `deck_known_gideon` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“); `cup_practice` (Tag 16, „Practice Night“) [Option „Watch Gideon's appointment.“ › wenn !!(s.flags || {})["met_" …]
- `gideon_challenge_said` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › Option „"I'll play you myself, instead."“ › wenn !…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „"Then play me, Gideon. You wa…]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Gideon. I'll play you myself.…]
- `inya_forgave` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn met_inya › wenn nicht !(inya_shut_out && !iny…]
- `inya_shut_out` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Step aside. You're shaking. I…]
- `met_gideon` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_talked › wenn nicht met_gideon]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved)]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Hold on. I'm not anybody's hu…]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"All right. If she's willing, …]; +21
- `met_inya` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › Option „"Then I'll play her, the way you said."“ ›…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn table_resolved]; +15
- `met_magnus` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [wenn nicht met_magnus]; `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [wenn nicht isle_magnus_done › wenn nicht met_magnus]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; +8
- `met_tomi` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]; `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht isle_tomi_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +6
- `saw_counter` ← `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“) [wenn !(table_resolved) › wenn !(saw_counter)]; `lounge_binder` (Tag 1, „Tomis Tauschordner und das Notizbuch“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"You write down every game at that table. What have you got o…]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [Option „"You said you lost at the lounge table. What happened down th…]
- `stepped_past_inya` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Step aside. You're shaking. I…]
- `table_resolved` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved)]; +1

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt gideon kennen (Gideon Pryce) — wenn !(table_resolved)
- +gideon_scouts_rowan — wenn !(table_resolved)
- gideon, inya, tomi, magnus bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn !(table_resolved)
- Rowan erfährt gideon_1 („He wears white gloves at all times except when shuffling.“) — wenn !(table_resolved) › Sieg
- +ferry_table_won — wenn !(table_resolved) › Sieg
- 10 Anwesende bezeugen rowan_x_ferry_table („How his game at the ferry lounge table went (against Inya or Gideon, …“) — wenn !(table_resolved) › Sieg
- +table_resolved — wenn !(table_resolved) › Sieg
- $aff_gideon += 2 — wenn !(table_resolved) › Sieg
- $aff_inya += 2 — wenn !(table_resolved) › Sieg
- +ferry_table_lost — wenn !(table_resolved) › Niederlage
- 11 Anwesende bezeugen rowan_x_ferry_table („How his game at the ferry lounge table went (against Inya or Gideon, …“) — wenn !(table_resolved) › Niederlage
- +table_resolved — wenn !(table_resolved) › Niederlage
- $aff_gideon += 1 — wenn !(table_resolved) › Niederlage
- $aff_inya += 1 — wenn !(table_resolved) › Niederlage
- Rowan erfährt gideon_x_squares_deck („He squares his deck against the felt, once or twice, to close a subject.“) — wenn !(table_resolved) › wenn nicht s.minutes >= 610

**Figuren (Anzahl Redezeilen):** gideon (10), nathan (2), baylee (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ferry_table_won` → `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `inya_rolls` (Tag 1, „Zimtschnecken mit Inya“), +6
- `table_resolved` → `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“), `table_vouch` (Tag 1, „Rowan bürgt für Inya“), `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“), `bridge_overlook` (Tag 1, „Von der Brückennock über das Schiff“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), +11
- `ferry_table_lost` → `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `inya_rolls` (Tag 1, „Zimtschnecken mit Inya“), +4
<!-- GEN:END -->
