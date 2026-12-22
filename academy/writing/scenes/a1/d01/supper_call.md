---
id: supper_call
title: Willkommensessen bei Mama Odalys
day: 1
time: "18:00"
block: Abend
strand: spine
duty: mandatory
covers: [supper_call, welcome_supper, supper_dishes]
status: ok
---

# Willkommensessen bei Mama Odalys

## Kurzfassung
Um sechs ruft Mama Odalys die Commons zum ersten Abendessen. Alle stellen sich mit Bungalow, Namen und „one true thing“ vor, Freddie kommt aus dem Tower dazu, Rowan wählt seine Vorstellung und seinen Platz, Viktor kommt zu spät und findet in Leona eine Gesprächspartnerin. Zum Schluss verkündet Odalys den Plan für Tag 2 und die Campus-Regel. Danach spült Rafa ungefragt; Mama prüft ihn mit drei Fragen und gibt ihm ihre Spüle.

## Festgelegt
- `supper_call`: Geruch (Kreuzkümmel, Knoblauch, Kochbanane, Bohnen), dann die Glocke, „SUPPER!“; weiter in `welcome_supper` in Bungalow 1 (Küche), Musik „friends“. Löst `follow_nathan`/`follow_baylee`.
- Odalys: „Eighteen of you, one bench each“; mit Freddie („Not a bungalow, the tower … I came down for the noise.“) „Then nineteen!“. Livvie schlichtet zwei Streitigkeiten für je eine Münze.
- Vorstellungen (verbindliche Namen und Bungalows): Freya Nordlicht (2), Hedda Njord (2), Beatrix „Trixie“ Hollis (2), Inya Bell (3), Olivia „Livvie“ Thana (3), Rana (3, „That's all you get.“), Maisie Voltage (4), Winifred „Freddie“ Camara (Tower; fünf Brüder), Fiona Blackwood (4), Leona Helical (4), Ed Venture (5, Lazy V Ranch), Tomás „Tomi“ Reyes (5), Sammy Counts (6), Tobias Crowe (6, Saltgate), Dmitri Volkov (6), Nathan Whisper (7, „WAR COUNSELORS! I SNORE!“), Baylee Halvorsen (7). Setzt alle `met_*`, `fullname_*` und `rel_*` der Bungalow-Paare.
- Odalys schickt Livvie näher an den Topf; Tomi signalisiert Livvie „later“. Livvie isst drei Portionen, Odalys stellt ihr wortlos eine vierte hin.
- Rowans Vorstellung: „happy to be here“ (Nathan +1) / Waschsalon von Tante Dee (`told_row_laundromat`, Odalys +2) / „Best_Tarleinn“ (`row_knows_handle`; Tomi: Ladder Nummer fünf; Rana: „…The Storm deck. That was you.“; Inya hat seine Replays gesehen: „You better not be a fraud.“; Tomi +2, Rana +2, Inya +1). Setzt `met_odalys`.
- Sitzplatz: Mitbewohner (`supper_with_roommates`), Inya und Livvie (`supper_with_inya`; Livvie schiebt ihm ihr letztes Stück Kochbanane hin), Rana (`supper_with_rana`, +3; „Nineteen. I counted.“) oder die stille Ecke von Bungalow 6 (`supper_quiet_end`).
- Hausregeln: „Nobody eats alone! Nobody skips breakfast! Quiet from ten! And if you are sad, you tell somebody!“ – „TELL THE SPOON.“
- Viktor Hale kommt verschlammt zu spät (Weg hinter dem Wasserfall, nicht auf der Karte), setzt sich neben Leona; Thornrigg-Edge-Fall (drei Wanderer, zwei kamen herunter), Leona: Knox' zehnte Regel. `supper_leona_viktor`; zwischen beiden wandert das Salz ungefragt hin und her. Setzt `met_viktor`.
- Nathan verkündet, dass er schnarcht („a friendly chainsaw“). Ed fragt nach dem verbotenen Teil der Insel; Odalys antwortet nicht. Saß Sammy Rowan im Placement gegenüber, sagt er statt „Nobody really knows me“: „You know my deck now.“ Kennt Rowan Leonas „There was a form.“ schon, bemerkt er die Wiederholung.
- Tag-2-Plan (`heard_day2_plan`): Frühstück ab sechs, 07:45 die große Tafel auf dem Quad, 09:00 Orientation in der Lecture Hall, 11:00 Campus-Touren ab dem Brunnen (mit den Commons), 12:30 Mittagessen in der Mess, um zwei frei. Zonen-Regel (`heard_zone_rule`): bis nach der Orientation nur Campus (Arena, Quad, Workshops, Pool, Commons, Tor, Rare Hall, Spectral Tower); nach den Touren darf man in die Stadt. Setzt `supper_done`, zwei Stunden.
- Abwasch (`supper_dishes`, Unterszene am Ende, Pflicht; O-018): Rafa, der das Essen über am Herd stand, spült ungefragt mit Ordnung (Gläser zuerst, Messer aufs Brett, Pfanne nie einweichen); Rowan kann Teller abkratzen und bringen (Rafa +1) oder zusehen. Mama hört auf zu summen und prüft ihn mit drei Fragen (Messer in der Lauge, Restschüssel, heißes Blech hinter ihr), dann die Pfanne. „After supper is my sink … Any night you want it, it is yours.“ – „Every night.“ – „Not ma'am. In my kitchen, everybody says Mama.“ Sie nennt ihn nicht beim Namen. `rafa_x_kitchen_offer` (Rowan, Odalys), Haltung Rafa↔Odalys je +1.

## Ton
Laut, warm, chaotisch-gemütlich; ein Ensemble-Abend, an dem „nothing remotely important happens“. Odalys als Dirigentin mit Kochlöffel.

## Offene Fäden
- Der verbotene Teil der Insel (Ed).
- Leona und Viktor.
- Livvies Hunger und Tomis „later“.
- Rowans Online-Identität, sofern er sie preisgegeben hat (Rana, Inya).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~2632 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `supper_call` — 14-14-day1-commons.js:688 · ~74 Wörter
- `welcome_supper` — 14-14-day1-commons.js:702 · ~2109 Wörter
- `supper_dishes` — 14-14-day1-commons.js:1157 · ~449 Wörter

**Auslöser:**
- Ereignis `supper_call` → `supper_call`, Tag 1 18:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_dmitri` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_dmitri]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; +3
- `met_ed` ← `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [wenn nicht met_ed]; `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [wenn nicht isle_ed_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Join the c…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_ed_seen]; +2
- `met_fiona` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_fiona]; `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); +8
- `met_freddie` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `sunny_cove` (Tag 22–25, „Driftwood Cove: Baylee schwimmt, zweite Tauchstunde“); +9
- `met_freya` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn $placement_r2 === id]; `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [wenn nicht met_freya]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen › wenn !b2_knew_freya && !supper_done]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen]; +5
- `met_hedda` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen]; +10
- `met_inya` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › Option „"Then I'll play her, the way you said."“ ›…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn table_resolved]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"At least tell me your name. I…]; +14
- `met_leona` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `meet_leona` (Tag 1, „Leona am Musterplan“) [wenn nicht met_leona]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_leona]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +9
- `met_livvie` ← `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [wenn nicht met_livvie]; `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [wenn nicht isle_livvie_done › wenn nicht met_livvie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); +5
- `met_maisie` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +5
- `met_odalys` ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); Freetime odalys [wenn nicht !!s.flags[k]]
- `met_rana` ← `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › Option „"I'm Rowan. I don't mean to bother you.…]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › Option „"Why are you sitting all the way out he…]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first]; +5
- `met_sammy` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_sammy]; +11
- `met_tobias` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn $placement_r2 === id]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_tobias]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +8
- `met_tomi` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]; `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht isle_tomi_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); +5
- `met_trixie` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `meet_trixie` (Tag 1, „Trixie und die Biene Belinda an der Reling“) [wenn nicht met_trixie]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen]; +8
- `met_viktor` ← `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done]; `umb_rope` (Tag 7–8, „Wer hält ein Seil?“) [wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") ===…]; `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“) [wenn nicht V(s, "umb_inq_day") === s.day › wenn nicht V(s, "umb_inq_n…]; +3
- weiß `fiona_4` („Her deck throws its own demons away and brings them back, and it is f…“) ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) === "fiona" && R2W(s)]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) === "fiona" && !R2W(s)]; `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“) [wenn nicht !f(s) › wenn nicht !f(s)]; +1
- weiß `leona_1` („Nobody remembers seeing her at any qualifier, and she changes the sub…“) ← `meet_leona` (Tag 1, „Leona am Musterplan“) [wenn nicht met_leona › Option „"How did you get in? Which qualifier?"“]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_leona]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Leona.“ › wenn !tod_asked_leona && !tod_dared_leona › …]
- $placement_r2 ← (Motor/Hülle oder nie gesetzt)
- $placement_r3 ← (Motor/Hülle oder nie gesetzt)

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
- `supper_dishes` Auswahl
  - „Scrape the next stack and carry it over.“ → Affection rafa +1 (Brought the plates scraped)
  - „Stay at the table and watch.“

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
- +met_odalys (`welcome_supper`)
- Rowan erfährt freya_1 („She seems aloof and mysterious on first meeting, for about as long as it takes to hand he…“), hedda_2 („She eats nothing from an animal and regards people who do as morally lost, at least until…“) (`welcome_supper`)
- Rowan erfährt trixie_1 („She talks to insects, by name, and expects to be answered.“) (`welcome_supper`)
- Rowan erfährt freddie_x_swimmer („She swims; she came to the first supper with her hair still wet.“), freddie_x_octopus („She will explain the anatomy of an octopus to anyone in range.“) (`welcome_supper`)
- Rowan erfährt maisie_2 („She fixes anything that is put down near her, including things that were not broken.“), fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“), fiona_x_says_grace („She says grace at Mama's table, because somebody has to thank the beans.“), leona_x_overlooked („People tend to overlook her, and she says so mildly: they generally have to look for her.“), leona_x_seat_by_door („She always takes the seat by the door, the best one for watching who comes in late.“) (`welcome_supper`)
- Rowan erfährt ed_4 („He cannot hear a warning without wanting to go and look.“), tomi_1 („He runs the unofficial Commons trade binder and knows every price on the island.“) (`welcome_supper`)
- Rowan erfährt tobias_x_counts_meals („He eats like someone who has learned to count meals.“), dmitri_1 („He sits on his bungalow porch every night with a blanket and a thermos, and seems never t…“) (`welcome_supper`)
- Rowan erfährt odalys_x_house_rules („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet from ten, and if you …“) (`welcome_supper`)
- Rowan und 18 Anwesende bezeugen viktor_x_off_map_paths („He goes exploring on paths that are not on the map, and came late and…“), viktor_habit („'Mm.' as a complete answer. He is a true-crime collector: he drops a …“) (`welcome_supper`)
- … und 20 weitere

**Figuren (Anzahl Redezeilen):** odalys (22), nathan (7), rana (6), rafa (6), inya (5), viktor (5), baylee (3), fiona (3), leona (3), sammy (3), tomi (3), dmitri (2), ed (2), freddie (2), livvie (2), tobias (2), freya (1), hedda (1), maisie (1), trixie (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `met_freya` → `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“), `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), Freetime saoirse
- `met_hedda` → `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“), `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), System 96-outer.js, Logik in 93-talk-g1.js, Logik in 94-town-c.js, +1
- `met_trixie` → `meet_trixie` (Tag 1, „Trixie und die Biene Belinda an der Reling“), `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), Freetime mikoto, System 96-outer.js, Logik in 43c-freetime-duos.js, +1
- `met_inya` → `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), +10
- `met_livvie` → `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), Logik in 00-world.js, +3
- `met_rana` → `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“), `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“), `meet_rana` (Tag 1, „Rana auf der Eisentreppe“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), Logik in 00-world.js, Logik in 93-talk-g1.js
- `met_maisie` → `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“), `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“), `meet_leona` (Tag 1, „Leona am Musterplan“), `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), +3
- `met_freddie` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_sunny` (Tag 1, „Sunny auf der Reling“), `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“), `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“), `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), +9
- `met_fiona` → `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“), `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“), `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“), Logik in 45-days.js, +1
- `met_leona` → `meet_leona` (Tag 1, „Leona am Musterplan“), `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“)
- `met_ed` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“), `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“), Logik in 00-world.js, +2
- `met_tomi` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), +4
- `met_sammy` → `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“), `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“), `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), +2
- `met_tobias` → `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“), `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“), `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), Logik in 94-town-c.js
- `met_dmitri` → `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“), `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“), `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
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
- `met_viktor` → `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“), `umb_rope` (Tag 7–8, „Wer hält ein Seil?“), Freetime leona, Logik in 71-q-viktor-likeness.js, +1
- `supper_leona_viktor` → Freetime leona, Freetime viktor
- `supper_done` → `first_night` (Tag 1, „Die erste Nacht in Bungalow 7“), `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), Freetime inya, Logik in 49-card-gifts.js, Logik in 91-ambient.js, Logik in 93-talk-g1.js, +2
<!-- GEN:END -->
