---
id: meet_tomi
title: Tomi und sein Buch
day: 1
time: 
block: Fähre (Lounge) / Insel vor den Placements
strand: character
duty: optional
thread: ferry-table
covers: [ferry_tomi, deck_tomi, chat_tomi, isle_tomi, chal_tomi]
status: ok
---

# Tomi und sein Buch

## Kurzfassung
Auf der Lehne einer Lounge-Bank führt Tomi das Wettbuch des Schiffs – auch auf Rowan. Rowan kann auf den Tisch wetten, für drei Smug Coins Gideons Spielweise kaufen, in den Bindern blättern, sein Deck schätzen lassen und über Tomis Herkunft reden; dazwischen notiert Anni die Wetten und Livvie prüft Tomis Summen. An Land sitzt Tomi mit einem „TRADES — ASK TOMI“-Schild vor Bungalow 5 und lehnt ein Spiel ab, weil er das Buch hält.

## Festgelegt
- Tomás Reyes, „Tomi“: klein und flink, gelbes Bandana über stacheligem blauschwarzem Haar, Leinentasche voller Binder an der Hüfte, Bleistift hinter dem Ohr, grauer Kragen (Commons). Sitzt auf der Rückenlehne, um den ganzen Saal zu sehen. Floskeln: „Friend price. Everybody's a friend, the price is the price.“; „Smug Coins only … Mainland money is wallpaper out here.“ Nennt Rowan „Wildcard“.
- Er weiß, dass Rowan der Wildcard ohne Jacke ist (aus dem Gerede des Schiffs oder er schließt es selbst: „the ink name“).
- Erste Wahl: Wer hält das Buch ehrlich? („Written down, both sides, paid at the dock. Cheating's bad business.“ – `tomi_honest`); Quote, ob Rowan sich setzt (even money; Tomi hat zehn eigene Münzen „both ways up“ gesetzt, `tomi_quoted_odds`); oder „not ready to be a market“ – Tomis Regel: er preist nur Öffentliches; was Rowan ihm selbst erzählt, ist Inventar und wird nicht verschenkt (+2).
- Anni (schwarze Jacke, roter Stift) notiert das Wettbuch „aboard a school vessel“; Tomi bietet vier zu eins, in welchem Absatz er landet (`tomi_anni_odds`). Livvie (Klemmbrett) rechnet im Vorbeigehen nach: die Seite ergibt 106 – „house, six“; sie prüft Summen für eine Münze pro Seite. Tomi bewundert sie und bittet Rowan, ihren Namen herauszufinden.
- Geldfrage: Wer spart, ist für Tomi „a saver“; wer fragt, was an Bord wirklich etwas wert ist, erfährt: nur Kaffee, alles andere ist bis Freitag auf der Insel billiger.
- Ist Nathan dabei: „He's got a BINDER!“, Baylee: „He's also got a book on us.“
- Wetten auf den Tisch (nur solange offen, eine Wette pro Kopf, zehn Smug Coins): auf Gideon (`bet_gideon`) oder auf wen auch immer ihn schlägt (`bet_inya`). Auf die Longshot-Seite setzen vier Leute, drei aus Abneigung gegen Gideon, der vierte ist Tomi selbst (zwei Münzen, außerhalb des Buchs, „Gray collar. I can't not.“). Auszahlung danach je nach Ausgang; bei `ferry_table_settled`/`ferry_table_denied` sind alle Wetten nichtig.
- Tipp für drei Smug Coins: Gideon greift nie zuerst an, baut eine Wand und kontert, drei von drei Spielen; man muss ihn auswarten (`saw_counter`).
- Rowans Sitzen-Wette: hat Rowan am Tisch gespielt, gewinnt Tomi zehn; sonst verliert er zehn („I don't hold it against the horse“).
- Binder: Preise in Bleistift, ständig neu geschrieben („a price isn't a thing that *is*. It's a thing that happened.“). Zu Rowans Deck: lauter Commons, Qualifier-Druck (die Siegerliste wird in Commons gedruckt, damit niemand den Preis verkauft); im Binder nichts wert, am Tisch einen Platz an dieser Schule (`tomi_saw_print`, `rowan_commons_seen`).
- Deck (`deck_tomi`): Free Port – Diebstahl auf allen drei Heroes, Mimics, Deepsea Pirate, Dirty Smuggler, Golden Abomination, Key, Smuggler's Pier, Thieving Strikes; drei Gold Traps. Tomi weiß nun, dass Rowan Decks liest.
- Langes Gespräch (`chat_tomi`, auch später in der Freizeit): lernte mit acht am Flohmarktstand seines Onkels an den East Docks; drei Regeln (nie über Zustand lügen, nie über Preis lügen, über nichts lügen und aussehen, als lüge man über alles). Commons-Kinder bekommen den besten Preis und einen schlechten Tausch zurück – „Investment“, nicht Charity; Gideon zahlt doppelt, weil er einen grauen Kragen abwies. Tomis Linie aufs Jahr: Spectral gewinnt die erste Woche, Rare den ersten Monat, Commons das Jahr; Rowan Top acht zu 12:1 (vorher 20:1, wenn Rowan nach dem Outing blieb). Bestes Geschäft: eine Müsli-Promokarte gegen ein Fahrrad, das Rad gegen den ersten Binder; Ziel der Kette: „Ground floor. A flat … No stairs. For somebody who's done enough of them.“ Wunde Punkte: Anteil des Onkels, Leihgaben „when I've got one“, „steal“.
- An Land (`isle_tomi`): Bungalow 5, Schild „TRADES — ASK TOMI“, Inselkarte am Geländer mit allen verbotenen Orten rot eingekreist (von einem Mitbewohner); der andere Mitbewohner machte sein Bett, legte eine Seilrolle darauf und ging. Tomi hat ein Buch darauf eröffnet, welches Glied sich der Mitbewohner zuerst bricht („Left arm's the favorite“). Bei der Ankunft wurde Rowan als Letzter verlesen und als Einziger beklatscht. Auf der Insel gibt es einen Laden; Tomis Preise sind „by lunch“ ruiniert. Mama Odalys fragte, ob er lizenziert sei – „supervised … by you“. Tomi leiht, borgt aber nie. Hat zehn darauf gesetzt, dass Rowan bei den Placements nicht erbricht.
- `chal_tomi`: Tomi spielt nicht – „You can't hold the book and sit at the table“; bietet stattdessen Quoten.
- Zum Duell auf der Kiste Rettungswesten (`ferry_nathan_won/lost`): Tomi hat davon gehört; nach einer Niederlage hat er Rowans Quote kaum verschoben („I don't price boxes“). Hat Rowan Herausforderungen ausrufen lassen (`ferry_nathan_boast`), gibt es dafür schon eine Spalte im Buch.

## Ton
Schnelle Händler-Patter, warm und komisch, mit kurzen Momenten, in denen das Grinsen ausfällt und etwas Ernstes durchscheint (Onkel, Fahrrad, Erdgeschoss). Tomi trägt die Szene; Anni und Livvie sind trockene Kontrapunkte.

## Offene Fäden
- Tomi möchte Livvies Namen wissen („I'll owe you one“).
- Das „Ground floor“-Ziel (für wen die Wohnung ohne Treppen ist, bleibt offen).
- Wettbuch auf den Mitbewohner mit dem Seil; Rowans offener „one bad trade back“.
- Widerspruch zu klären: Tomi beschreibt ein eigenes Deck (Free Port), sagt aber in `chal_tomi`, er spiele nicht (Bibel: „does not play; he only trades“).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~3992 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_tomi` — 33-lounge-a.js:1062 · ~2000 Wörter
- `deck_tomi` — 33-lounge-a.js:1451 · ~241 Wörter
- `chat_tomi` — 33-lounge-a.js:1299 · ~1052 Wörter
- `isle_tomi` — 33-lounge-a.js:3058 · ~605 Wörter
- `chal_tomi` — 46-isle-challenge.js:310 · ~94 Wörter

**Auslöser:**
- Platz `ferry_lounge` (tomi) → `ferry_tomi`
- aufgerufen von `talkw_tomi_post_placement` in Freetime tomi
- aufgerufen von `talkw_tomi_evening1` in Freetime tomi
- aufgerufen von `talkw_tomi_day2` in Freetime tomi
- aufgerufen von `talkw_tomi_day2@quad` in Freetime tomi
- aufgerufen von `talkw_tomi_day2@cafeteria` in Freetime tomi
- aufgerufen von `talkw_tomi_day2@gym` in Freetime tomi
- aufgerufen von `talkw_tomi_day2@pool` in Freetime tomi
- aufgerufen von `talkw_tomi_day2@arcade` in Freetime tomi
- aufgerufen von `talkw_tomi_classes` in Freetime tomi
- aufgerufen von `talkw_tomi_club_fair` in Freetime tomi
- aufgerufen von `talkw_tomi_bonfire` in Freetime tomi
- aufgerufen von `talkw_tomi_town` in Freetime tomi
- aufgerufen von `talkw_tomi_beach` in Freetime tomi
- aufgerufen von `talkw_tomi_week2` in Freetime tomi
- aufgerufen von `talkw_tomi_tod` in Freetime tomi
- aufgerufen von `talkw_eve_tomi_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_tomi_evening1` in Freetime eve
- aufgerufen von `talkw_eve_tomi_day2` in Freetime eve
- aufgerufen von `talkw_eve_tomi_classes` in Freetime eve
- aufgerufen von `talkw_eve_tomi_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_tomi_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_tomi_town` in Freetime eve
- aufgerufen von `talkw_eve_tomi_beach` in Freetime eve
- aufgerufen von `talkw_eve_tomi_week2` in Freetime eve
- … und 1 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ferry_inya_lost` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn !(inya_has_tip)]
- `ferry_inya_won` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn nicht !(inya_has_tip)]
- `ferry_nathan_boast` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Sieg › Option „"Tell them I'm taking challenges."“]
- `ferry_nathan_lost` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Niederlage]
- `ferry_nathan_won` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Sieg]
- `ferry_table_denied` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_default` (Tag 1, „Gideon schließt den Tisch“) [wenn !(table_resolved)]
- `ferry_table_lost` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Niederlage]
- `ferry_table_settled` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]
- `ferry_table_won` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_livvie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [wenn nicht met_livvie]; `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [wenn nicht isle_livvie_done › wenn nicht met_livvie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +6
- `met_tomi` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); `mn_tomi` (Tag 11, „Neben Tomi im Kino“) [wenn nicht !!mn_tomi_seen]; +4
- `rowan_beat_inya` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg]
- `rowan_commons_seen` ← `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) [Option „Play her.“]; `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"All right. Let's play."“ › wenn !flag_magnus_played]; `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [wenn nicht chat_livvie_1 && chat_livvie_2 && chat_livvie_3 && chat_li…]; +2
- `rowan_lost_to_inya` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Niederlage]
- `rowan_singled_out` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `saw_beasts` ← `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“) [wenn !(table_resolved) › wenn !(saw_counter)]
- `saw_counter` ← `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“) [wenn !(table_resolved) › wenn !(saw_counter)]; `lounge_binder` (Tag 1, „Tomis Tauschordner und das Notizbuch“); `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [Option „"You said you lost at the lounge table. What happened down th…]
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `table_resolved` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; +3
- `placement_lost` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) < 2]
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `ferry_tomi` Auswahl [wenn nicht met_tomi]
  - „"You opened a book on me before I'd reached the bottom of the stairs."“ (nur wenn rowan_singled_out) → Rowan erfährt tomi_x_honest_book („He keeps his book honest: written down, both sides, paid at the dock.“); Affection tomi +1 (Asked who keeps it honest); +tomi_honest
  - „"What are the odds I sit down, out of curiosity?"“ (nur wenn !table_resolved) → +tomi_quoted_odds; Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“); Affection tomi +1 (Played along)
  - „"I'm not sure I'm ready to be a market."“ → Rowan erfährt tomi_x_public_only („He only prices what is public; what you tell him yourself is inventory he will not trade …“); Affection tomi +2 (Was straight about it)
- `ferry_tomi` Auswahl [wenn nicht met_tomi]
  - „"Keep it shut, mostly."“
  - „"Depends what you're selling."“ → Affection tomi +1 (Talked business)
  - „"You tell me. What's actually worth buying on a boat?"“ → Rowan erfährt tomi_like_8 („Being asked what something is 'really' worth“); Affection tomi +2 (Asked what it's really worth)
- `ferry_tomi` Auswahl [Option „"What's the book on the table?"“ › wenn !table_resolved]
  - „Put ten Smug Coins on Gideon.“ (nur wenn ((s.coins||0)>=10) && !bet_gideon && !bet_inya) → +bet_gideon
  - „Put ten Smug Coins on whoever beats Gideon.“ (nur wenn ((s.coins||0)>=10) && !bet_gideon && !bet_inya) → +bet_inya
  - „"Who's actually betting on her?"“ (nur wenn !tomi_asked_longshot) → +tomi_asked_longshot; Rowan erfährt tomi_x_backs_inya („He put two coins of his own on Inya against Gideon, off the book, because she is a gray c…“); Affection tomi +1 (Asked who backs her)
  - „Leave the book alone.“ (nur wenn !bet_gideon && !bet_inya)
  - „"Fair enough. Let it ride."“ (nur wenn bet_gideon || bet_inya)
- `ferry_tomi` Auswahl [Option „"You write down every game at that table. What have you got on him?"“ › wenn !saw…]
  - „Pay him three Smug Coins.“ (nur wenn ((s.coins||0)>=3)) → Rowan erfährt gideon_5 („His deck is a row of guardians that punish whoever attacks first; he never attacks first.“); +saw_counter; Affection tomi +2 (Paid fair)
  - „Say no thanks.“
- `ferry_tomi` Auswahl [Option „"Could I look through one of those binders?"“ › Option „"Where would mine go in h…]
  - „"Then I'll keep it out of your binder."“
  - „"You'd have bought the seat, though. If it was for sale."“ → Affection tomi +1 (Asked what he'd want)
- `ferry_tomi` Auswahl [Option „"Could I look through one of those binders?"“]
  - „"Why is every price crossed out and written again?"“ → Rowan erfährt tomi_x_prices_happen („To him a price is not a thing that is but a thing that happened; he keeps his prices in p…“)
  - „Point at one. "What's that really worth?"“ → Rowan erfährt tomi_like_8 („Being asked what something is 'really' worth“); +tomi_binder_aff
  - „"Where would mine go in here?" Take out your deck.“ (nur wenn !tomi_saw_print) → tomi erfährt von Rowan rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and un…“); Notiz tomi: „Says your all-Commons prize print is worth nothing in a binder and a seat at the Academy …“; +tomi_saw_print…
  - „Close it again. Only looking.“
- `ferry_tomi` Auswahl
  - „"What's the book on the table?"“ (nur wenn !table_resolved) → +tomi_quoted_odds; +tomi_book_asked
  - „"You write down every game at that table. What have you got on him?"“ (nur wenn !saw_counter && !table_resolved)
  - „"How did the book go?"“ (nur wenn table_resolved && !tomi_book_closed) → +tomi_book_closed
  - „"Could I look through one of those binders?"“
  - „Sit down on the bench and talk a while.“ (nur wenn !chat_tomi_done)
  - „Leave him to it.“
- `deck_tomi` Auswahl
  - „"Something sneaky, I bet. It'd suit you — you're sharp."“
  - „"A bag of binders on your hip and prices in your head. You count what everyone's holding. Gold? Wealth, Treasure Chests…“ → Affection tomi +1 (Nearly had it)
  - „"Is your deck as much of a business as you are? What do you run?"“ → Affection tomi +1 (Asked about his deck)
  - „Let the cards wait for now.“ → +deck_skipped_tomi
- `chat_tomi` Auswahl [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_tomi || de…]
  - „"So does your uncle still get a share of what you make? Family business and all that."“ → +chat_tomi_cold_1
  - „"Does the third rule work?"“
  - „"Age eight. What does an eight-year-old do on a stall?"“ → Affection tomi +1 (Asked about the kid)
  - „"So the odds you quoted me were true. You just looked as if they weren't."“ (nur wenn tomi_quoted_odds)
- `chat_tomi` Auswahl [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_tomi || de…]
  - „"That's really decent of you. Like a bit of charity for the Commons."“
  - „"I'm for the Commons myself."“ (nur wenn !isle_tomi_done) → tomi erfährt von Rowan rowan_x_commons („He is housed in the Commons, the gray-collar dorm on the beach.“)
  - „"And the tower?"“ → Rowan erfährt tomi_x_gideon_double („He charges Gideon double for turning a gray collar away from a public table.“); Notiz tomi: „The tower pays tower prices, and the one in the white gloves pays double.“
  - „"Investment in what?"“
- `chat_tomi` Auswahl [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_tomi || de…]
  - „"And the line on me? Past the first table."“
  - „"Put me down for a coin on the Commons, then. I'll pay you when I've got one."“ → +chat_tomi_cold_3
  - „"You'd bet against your own collar for the first week?"“
- `chat_tomi` Auswahl [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_tomi || de…]
  - „"A bike for a cereal card? That's a steal!"“ → +chat_tomi_cold_x
  - „"Do you miss the bike?"“
  - „"Where does the chain end?"“ → Rowan erfährt tomi_x_ground_floor („He is working toward a ground-floor flat for somebody who has climbed enough stairs.“); Affection tomi +1 (Asked where it ends)
- `chat_tomi` Auswahl [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_tomi || de…]
  - „"'The price is the price.' Who taught you that?"“ (nur wenn !chat_tomi_1) → Rowan erfährt tomi_4 („He learned to deal at his uncle's stall in a big-city flea market from the age of eight.“), tomi_x_three_rules („His uncle's three rules: never lie about the condition, never lie about the price, and lo…“); +chat_tomi_1; Notiz tomi: „Le…
  - „"'Friend price.' Does everybody get that one?"“ (nur wenn !chat_tomi_2) → Rowan erfährt tomi_3 („He never cheats a Commons kid and gives first-timers one free bad trade back.“); +chat_tomi_2; Notiz tomi: „Commons kids get the best price and one bad trade back.“
  - „"You've a line on everything. What's your line on the year?"“ (nur wenn !chat_tomi_3) → Rowan erfährt tomi_x_commons_wins („His long line: Spectral wins the first week, Rare the first month, and the Commons the ye…“); +chat_tomi_3; Notiz tomi: „Thinks the Commons wins the long game.“
  - „"From a flea-market stall to a bag of binders. What was the best trade on the way?"“ (nur wenn !chat_tomi_x && chat_tomi_1) → Rowan erfährt tomi_x_bike_trade („His best trade was a cereal-box promo for a bike; the bike became his first binder.“); +chat_tomi_x; Notiz tomi: „Traded a promo card from a cereal box for a bike, and the bike for his first binder.“
  - „Steer the talk to cards.“ (nur wenn !deck_known_tomi)
  - „"I'll let you get back to business."“
- `isle_tomi` Auswahl [wenn nicht isle_tomi_done]
  - „"If you're ruined, I could lend you a few coins till the weekend. No rush paying it back."“
  - „"What's the book on?"“ → Affection tomi +1 (Asked about the book)
  - „"Has the sign brought anybody in?"“
  - „"Ruined by lunch. What do you do now?"“ → Affection tomi +2 (Asked what he'd do)
- `isle_tomi` Auswahl [wenn nicht isle_tomi_done]
  - „Sit down on the step and talk a while.“ (nur wenn !chat_tomi_done)
  - „Ask Tomi for a game.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the counter.“ → Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“)
- `isle_tomi` Auswahl [wenn isle_tomi_done]
  - „Sit down and talk a while.“ (nur wenn !chat_tomi_done)
  - „Ask Tomi for a game.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Wave and walk on.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt tomi_1 („He runs the unofficial Commons trade binder and knows every price on the island.“) — wenn nicht met_tomi (`ferry_tomi`)
- tomi erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“), rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_tomi (`ferry_tomi`)
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) — wenn nicht met_tomi (`ferry_tomi`)
- lernt tomi kennen (Tomás Reyes) — wenn nicht met_tomi (`ferry_tomi`)
- Notiz tomi: „Runs the betting book on the ship. Everything has a friend price.“ — wenn nicht met_tomi (`ferry_tomi`)
- Rowan erfährt anni_2 („She carries a red pen and writes people up, legibly, with the paragraph number — though s…“) — wenn nicht met_tomi (`ferry_tomi`)
- anni erfährt von Rowan tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) — wenn nicht met_tomi (`ferry_tomi`)
- Rowan erfährt anni_habit („citing the paragraph number of whatever has just been broken“) — wenn nicht met_tomi (`ferry_tomi`)
- +tomi_anni_odds — wenn nicht met_tomi (`ferry_tomi`)
- Rowan erfährt livvie_x_checks_tomi („She read Tomi's betting book upside down on the ferry, found the house's cut, and now che…“) — wenn nicht met_tomi (`ferry_tomi`)
- Rowan erfährt tomi_habit („'Friend price' — which is the same as the price“) — wenn nicht met_tomi (`ferry_tomi`)
- $ferry_talked += 1 — wenn nicht met_tomi (`ferry_tomi`)
- tomi erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`deck_tomi`)
- Affection tomi +1 (Understood his plan) (`deck_tomi`)
- kennt Deck von tomi (`deck_tomi`)
- +deck_known_tomi (`deck_tomi`)
- +chat_tomi_done — wenn nicht !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_tomi || deck_skipped_tom… (`chat_tomi`)
- Rowan erfährt tomi_x_bungalow5 („He lives in Bungalow 5 of the Commons and trades from its step.“), tomi_1 („He runs the unofficial Commons trade binder and knows every price on the island.“) — wenn nicht isle_tomi_done (`isle_tomi`)
- Rowan erfährt tomi_habit („'Friend price' — which is the same as the price“), tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) — wenn nicht isle_tomi_done › wenn !met_tomi (`isle_tomi`)
- lernt tomi kennen (Tomás Reyes) — wenn nicht isle_tomi_done (`isle_tomi`)
- tomi erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_tomi_done › wenn placement_won || placement_lost (`isle_tomi`)
- Rowan erfährt ed_2 („There is a hand-drawn map over his bunk with red crosses on everything marked DANGER, and…“), viktor_1 („He is almost never in bungalow 5; his bed is made and unslept in, with a rope coiled on i…“), tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) — wenn nicht isle_tomi_done (`isle_tomi`)
- Notiz tomi: „Trades from the step of bungalow 5, and has opened a book on which limb his roommate brea…“ — wenn nicht isle_tomi_done (`isle_tomi`)
- +isle_tomi_done — wenn nicht isle_tomi_done (`isle_tomi`)

**Figuren (Anzahl Redezeilen):** tomi (131), livvie (4), anni (1), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tomi_anni_odds` → `meet_anni` (Tag 1, „Anni und das rote Register“)
- weiß `livvie_x_checks_tomi` („She read Tomi's betting book upside down on the ferry, found the hous…“) → System 96-livvie-work.js
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `bet_gideon` → `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“)
- `bet_inya` → `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“)
- `saw_counter` → `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“), Logik in 00-world.js
- `rowan_commons_seen` → `georgie_game` (Tag 1, „Fährspiel gegen Georgie“), `meet_magnus` (Tag 1, „Magnus, Nummer sechs“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)
- weiß `tomi_x_ground_floor` („He is working toward a ground-floor flat for somebody who has climbed…“) → `mn_tomi` (Tag 11, „Neben Tomi im Kino“)
<!-- GEN:END -->
