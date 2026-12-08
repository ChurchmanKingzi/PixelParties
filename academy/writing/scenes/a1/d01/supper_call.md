---
id: supper_call
title: Willkommensessen bei Mama Odalys
day: 1
time: "18:00"
block: Abend
strand: spine
duty: mandatory
covers: [supper_call, welcome_supper]
status: ok
---

# Willkommensessen bei Mama Odalys

## Kurzfassung
Um sechs ruft Mama Odalys die Commons zum ersten Abendessen. Alle stellen sich mit Bungalow, Namen und „one true thing“ vor, Freddie kommt aus dem Tower dazu, Rowan wählt seine Vorstellung und seinen Platz, Viktor kommt zu spät und findet in Leona eine Gesprächspartnerin. Zum Schluss verkündet Odalys den Plan für Tag 2 und die Campus-Regel.

## Festgelegt
- `supper_call`: Geruch (Kreuzkümmel, Knoblauch, Kochbanane, Bohnen), dann die Glocke, „SUPPER!“; weiter in `welcome_supper` in Bungalow 1 (Küche), Musik „friends“. Löst `follow_nathan`/`follow_baylee`.
- Odalys: „Eighteen of you, one bench each“; mit Freddie („Not a bungalow, the tower … I came down for the noise.“) „Then nineteen!“. Livvie schlichtet zwei Streitigkeiten für je eine Münze.
- Vorstellungen (verbindliche Namen und Bungalows): Freya Nordlicht (2), Hedda Njord (2), Beatrix „Trixie“ Hollis (2), Inya Bell (3), Olivia „Livvie“ Thana (3), Rana (3, „That's all you get.“), Maisie Voltage (4), Winifred „Freddie“ Camara (Tower; fünf Brüder), Fiona Blackwood (4), Leona Helical (4), Ed Venture (5, Lazy V Ranch), Tomás „Tomi“ Reyes (5), Sammy Counts (6), Tobias Crowe (6, Saltgate), Dmitri Volkov (6), Nathan Whisper (7, „WAR COUNSELORS! I SNORE!“), Baylee Halvorsen (7). Setzt alle `met_*`, `fullname_*` und `rel_*` der Bungalow-Paare.
- Odalys schickt Livvie näher an den Topf; Tomi signalisiert Livvie „later“. Livvie isst drei Portionen, Odalys stellt ihr wortlos eine vierte hin.
- Rowans Vorstellung: „happy to be here“ (Nathan +1) / Waschsalon von Tante Dee (`told_row_laundromat`, Odalys +2) / „Best_Tarleinn“ (`row_knows_handle`; Tomi: Ladder Nummer fünf; Rana: „…The Storm deck. That was you.“; Inya hat seine Replays gesehen: „You better not be a fraud.“; Tomi +2, Rana +2, Inya +1). Setzt `met_odalys`.
- Sitzplatz: Mitbewohner (`supper_with_roommates`), Inya und Livvie (`supper_with_inya`; Livvie schiebt ihm ihr letztes Stück Kochbanane hin), Rana (`supper_with_rana`, +3; „Nineteen. I counted.“) oder die stille Ecke von Bungalow 6 (`supper_quiet_end`).
- Hausregeln: „Nobody eats alone! Nobody skips breakfast! Quiet from ten! And if you are sad, you tell somebody!“ – „TELL THE SPOON.“
- Viktor Hale kommt verschlammt zu spät (Weg hinter dem Wasserfall, nicht auf der Karte), setzt sich neben Leona; Thornrigg-Edge-Fall (drei Wanderer, zwei kamen herunter), Leona: Knox' zehnte Regel. `supper_leona_viktor`; zwischen beiden wandert das Salz ungefragt hin und her. Setzt `met_viktor`.
- Nathan verkündet, dass er schnarcht („a friendly chainsaw“). Ed fragt nach dem verbotenen Teil der Insel; Odalys antwortet nicht.
- Tag-2-Plan (`heard_day2_plan`): Frühstück ab sechs, 07:45 die große Tafel auf dem Quad, 09:00 Orientation in der Lecture Hall, 11:00 Campus-Touren ab dem Brunnen (mit den Commons), 12:30 Mittagessen in der Mess, um zwei frei. Zonen-Regel (`heard_zone_rule`): bis nach der Orientation nur Campus (Arena, Quad, Workshops, Pool, Commons, Tor, Rare Hall, Spectral Tower); nach den Touren darf man in die Stadt. Setzt `supper_done`, zwei Stunden.

## Ton
Laut, warm, chaotisch-gemütlich; ein Ensemble-Abend, an dem „nothing remotely important happens“. Odalys als Dirigentin mit Kochlöffel.

## Offene Fäden
- Der verbotene Teil der Insel (Ed).
- Leona und Viktor.
- Livvies Hunger und Tomis „later“.
- Rowans Online-Identität, sofern er sie preisgegeben hat (Rana, Inya).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~2131 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `supper_call` — 14-14-day1-commons.js:969 · ~74 Wörter
- `welcome_supper` — 14-14-day1-commons.js:983 · ~2057 Wörter

**Auslöser:**
- Ereignis `supper_call` → `supper_call`, Tag 1 18:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `met_dmitri` ← `row_b6` (Tag 1, „Die Veranda von Bungalow 6“); `placement_r3` (Tag 1, „Placement Runde 3“); `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; +2
- `met_ed` ← `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); Freetime ed
- `met_fiona` ← `row_b4` (Tag 1, „Die Veranda von Bungalow 4“); `placement_r2` (Tag 1, „Placement Runde 2“); `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“); `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); +4
- `met_freddie` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“); `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“); +4
- `met_freya` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !b2_knew_freya && !supper_done]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“); `placement_r2` (Tag 1, „Placement Runde 2“); `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“); +5
- `met_hedda` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“); `placement_r2` (Tag 1, „Placement Runde 2“); `placement_r3` (Tag 1, „Placement Runde 3“); `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“); +5
- `met_inya` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [Option „"Then I'll play her, the way you said."“ › wenn !table_resolv…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"I'm Rowan. I don't want to be anyone's hurdle. But I'd like …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"He says you have to beat me first. Fine. Sit down, I'll play…]; +15
- `met_leona` ← `row_b4` (Tag 1, „Die Veranda von Bungalow 4“); `placement_r3` (Tag 1, „Placement Runde 3“); `meet_leona` (Tag 1, „Leona am Musterplan“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +4
- `met_livvie` ← `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime livvie; +2
- `met_maisie` ← `row_b4` (Tag 1, „Die Veranda von Bungalow 4“); `placement_r3` (Tag 1, „Placement Runde 3“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +4
- `met_odalys` ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); Freetime odalys
- `met_rana` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"I'm Rowan. I don't mean to bother you. What's your name?"“]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [Option „"Why are you sitting all the way out here by yourself?"“ › Op…]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“); `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); +2
- `met_sammy` ← `row_b6` (Tag 1, „Die Veranda von Bungalow 6“); `placement_r2` (Tag 1, „Placement Runde 2“); `placement_r3` (Tag 1, „Placement Runde 3“); `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“); +5
- `met_tobias` ← `row_b6` (Tag 1, „Die Veranda von Bungalow 6“); `placement_r2` (Tag 1, „Placement Runde 2“); `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +3
- `met_tomi` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); `mn_tomi` (Tag 11, „Neben Tomi im Kino“); +3
- `met_trixie` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“); `placement_r2` (Tag 1, „Placement Runde 2“); `placement_r3` (Tag 1, „Placement Runde 3“); `meet_trixie` (Tag 1, „Trixie und die Biene Belinda an der Reling“); +3
- `met_viktor` ← `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“); `umb_rope` (Tag 7–8, „Wer hält ein Seil?“); `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“); `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“); +1
- weiß `fiona_4` („Her deck throws its own demons away and brings them back, and it is f…“) ← `placement_r2` (Tag 1, „Placement Runde 2“) [Sieg]; `placement_r2` (Tag 1, „Placement Runde 2“) [Niederlage]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn X2(s) === "fiona" && R2W(s)]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn X2(s) === "fiona" && !R2W(s)]; +2

**Entscheidungen des Spielers:**
- `welcome_supper` Auswahl
  - „"Rowan Vance. Seven. I'm — happy to be here."“
  - „"Rowan. I fold sheets. Aunt Dee's laundromat."“
  - „"Best_Tarleinn."“
- `welcome_supper` „Where do you sit?“
  - „Between Nathan and Baylee.“
  - „At the end by the mint-green hair.“
  - „At the far end, by the scowl.“
  - „At the quiet end.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan und 17 Anwesende bezeugen freya_x_dorm („She lives in Bungalow 2 in the Commons, with Hedda and Trixie.“), freya_x_polar_night („Where she comes from, the sun goes away for three months, and you lea…“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen hedda_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Trixie.“), hedda_2 („She eats nothing from an animal and regards people who do as morally …“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen trixie_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Hedda.“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen inya_x_dorm („She lives in Bungalow 3 in the Commons, with Livvie and Rana.“), inya_2 („She has kept rabbits since she was five and can list every breed by e…“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen livvie_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Rana.“), livvie_11 („She asks nearly everyone she meets whether they have any work for her.“), livvie_x_pale_thin („She is very pale and thin.“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen rana_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Livvie.“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen maisie_x_dorm („She lives in Bungalow 4 in the Commons, with Fiona and Leona.“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen freddie_x_dorm („She lives in the Spectral Tower.“), freddie_x_came_for_noise („She came down to the Commons supper for the noise.“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen freddie_x_five_brothers („She has five brothers, and says nothing embarrasses her any more.“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen fiona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Leona.“), fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and do…“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen leona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Fiona.“), leona_1 („Nobody remembers seeing her at any qualifier, and she changes the sub…“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen ed_x_dorm („He lives in Bungalow 5 in the Commons, with Tomi and Viktor.“), ed_5 („He grew up on a ranch up on the high plains, and broke his first bone…“), ed_habit („asking, with real hope, whether something is dangerous“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen tomi_x_dorm („He lives in Bungalow 5 in the Commons, with Ed and Viktor.“), tomi_habit („'Friend price' — which is the same as the price“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen sammy_x_dorm („He lives in Bungalow 6 in the Commons, with Tobias and Dmitri.“), sammy_habit („a rehearsed dark pronouncement, perhaps one line in five, which he of…“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen tobias_x_dorm („He lives in Bungalow 6 in the Commons, with Sammy and Dmitri.“), tobias_x_saltgate („He is from Saltgate, and that is all he says about it.“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen dmitri_x_dorm („He lives in Bungalow 6 in the Commons, with Sammy and Tobias.“), dmitri_x_no_mornings („He claims never to have seen a morning: "Morning is a rumor."“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen nathan_x_dorm („He lives in Bungalow 7 in the Commons, with Baylee and Rowan.“), nathan_deck („Plays War Room (War Counselors).“), nathan_x_snores („He snores like a chainsaw, "a friendly chainsaw", as his mom puts it,…“) (`welcome_supper`)
- Rowan und 17 Anwesende bezeugen baylee_x_dorm („He lives in Bungalow 7 in the Commons, with Nathan and Rowan.“) (`welcome_supper`)
- +met_freya (`welcome_supper`)
- +met_hedda (`welcome_supper`)
- +met_trixie (`welcome_supper`)
- +met_inya (`welcome_supper`)
- +met_livvie (`welcome_supper`)
- +met_rana (`welcome_supper`)
- +met_maisie (`welcome_supper`)
- +met_freddie (`welcome_supper`)
- +met_fiona (`welcome_supper`)
- +met_leona (`welcome_supper`)
- +met_ed (`welcome_supper`)
- +met_tomi (`welcome_supper`)
- +met_sammy (`welcome_supper`)
- +met_tobias (`welcome_supper`)
- +met_dmitri (`welcome_supper`)
- +fullname_livvie (`welcome_supper`)
- +fullname_tomi (`welcome_supper`)
- +fullname_trixie (`welcome_supper`)
- +fullname_freddie (`welcome_supper`)
- +rel_freya_hedda (`welcome_supper`)
- +rel_freya_trixie (`welcome_supper`)
- +rel_hedda_trixie (`welcome_supper`)
- +rel_inya_livvie (`welcome_supper`)
- +rel_inya_rana (`welcome_supper`)
- +rel_livvie_rana (`welcome_supper`)
- +rel_maisie_fiona (`welcome_supper`)
- +rel_maisie_leona (`welcome_supper`)
- +rel_fiona_leona (`welcome_supper`)
- +rel_sammy_tobias (`welcome_supper`)
- +rel_sammy_dmitri (`welcome_supper`)
- +rel_tobias_dmitri (`welcome_supper`)
- Rowan erfährt odalys_habit („'mijo' or 'mija' for whoever is in front of her“) (`welcome_supper`)
- 17 Anwesende bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“) (`welcome_supper`)
- 18 Anwesende bezeugen rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) (`welcome_supper`)
- $aff_nathan += 1 (`welcome_supper`)
- 18 Anwesende bezeugen rowan_x_laundromat_work („He folds sheets at his Aunt Dee's laundromat.“) (`welcome_supper`)
- $aff_odalys += 2 (`welcome_supper`)
- +told_row_laundromat (`welcome_supper`)
- 18 Anwesende bezeugen rowan_x_online_handle („Online he plays as Best_Tarleinn and sits in the top ten of the ladde…“) (`welcome_supper`)
- 17 Anwesende bezeugen rowan_deck („Plays Gather That Storm!.“) (`welcome_supper`)
- Rowan erfährt rana_x_knew_storm_deck („She knew Best_Tarleinn's Storm deck from the online ladder before she knew his face.“) (`welcome_supper`)
- Rowan erfährt inya_x_watched_replays („She has watched Best_Tarleinn's replays online.“) (`welcome_supper`)
- … und 46 weitere

**Figuren (Anzahl Redezeilen):** odalys (17), nathan (7), rana (6), inya (5), viktor (5), baylee (3), fiona (3), leona (3), tomi (3), dmitri (2), ed (2), freddie (2), livvie (2), sammy (2), tobias (2), freya (1), hedda (1), maisie (1), trixie (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `met_freya` → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“), `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“), +1
- `met_hedda` → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), System 96-outer.js, Logik in 93-talk-g1.js, +2
- `met_trixie` → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_trixie` (Tag 1, „Trixie und die Biene Belinda an der Reling“), Freetime mikoto, System 96-outer.js, Logik in 93-talk-g1.js
- `met_inya` → `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“), +8
- `met_livvie` → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), Logik in 00-world.js, +2
- `met_rana` → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“), `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“), Logik in 00-world.js, Logik in 93-talk-g1.js
- `met_maisie` → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“), `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“), `meet_leona` (Tag 1, „Leona am Musterplan“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
- `met_freddie` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `meet_sunny` (Tag 1, „Sunny auf der Reling“), `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“), +3
- `met_fiona` → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“), `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“), `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“), `tod_invite_found` (Tag 3, „Fiona findet Rowan doch noch“), +3
- `met_leona` → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_leona` (Tag 1, „Leona am Musterplan“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“)
- `met_ed` → `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“), `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“), Logik in 00-world.js, +2
- `met_tomi` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), +4
- `met_sammy` → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“), `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), +2
- `met_tobias` → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“), `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“), Logik in 94-town-c.js
- `met_dmitri` → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“), `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- $aff_nathan → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `told_row_laundromat` → Freetime freya, Freetime hedda, Freetime trixie, Freetime fiona, Freetime nathan
- $aff_rana → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `row_knows_handle` → Freetime freya, Freetime hedda, Freetime inya, Freetime rana, Freetime fiona, Freetime nathan, +1
- `met_odalys` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), Logik in 96-mail.js
- $aff_baylee → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `supper_with_roommates` → Freetime nathan
- `supper_with_inya` → Freetime inya, Freetime livvie
- `supper_with_rana` → Freetime rana
- `supper_quiet_end` → Freetime sammy
- weiß `fiona_x_says_grace` („She says grace at Mama's table, because somebody has to thank the bea…“) → Freetime fiona
- weiß `leona_x_seat_by_door` („She always takes the seat by the door, the best one for watching who …“) → Freetime leona
- weiß `odalys_x_house_rules` („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet f…“) → `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“)
- `met_viktor` → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“), `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“), `umb_rope` (Tag 7–8, „Wer hält ein Seil?“), Freetime leona, Logik in 93-talk-g2.js
- `supper_leona_viktor` → Freetime leona, Freetime viktor
- `supper_done` → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `first_night` (Tag 1, „Die erste Nacht in Bungalow 7“), Freetime inya, Logik in 49-card-gifts.js, Logik in 91-ambient.js, Logik in 93-talk-g1.js, +2
<!-- GEN:END -->
