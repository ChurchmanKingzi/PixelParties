---
id: ferry_arrival
title: Einlaufen vor Caldera Key
day: 1
time: "10:25"
block: Ankunft
strand: spine
duty: mandatory
covers: [ferry_arrival, arrival_hub, arrival_bow, arrival_stairs, arrival_stern, arrival_mid, arrival_finale]
status: ok
---

# Einlaufen vor Caldera Key

## Kurzfassung
Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis zu drei der vier Grüppchen besuchen (Bug, Salontreppe, Heck, Fotogruppe mittschiffs) oder einfach allein zusehen. Das Finale zeigt alle an der Reling; um 10:40 legt die Fähre an.

## Festgelegt
**Auf jedem Pfad:**
- Das Horn ertönt um 10:25, angelegt wird um 10:40 („Ten-forty on the nose“); der Kapitän sagt über Lautsprecher „Fifteen minutes, folks“.
- Die Insel von See aus: grauer Vulkankegel mit Rauchfaden, Dschungel bis zu einem hellen Sandstreifen, langer Holzsteg mit blauem Bogen am Ende, ein kleines rotes Seilbähnchen über dem Blätterdach, sehr klares Wasser. Rowan denkt: „That's it. That's where I live now.“
- An Bord sind 38 Erstsemester samt Rowan („Thirty-eight, counting you. Red, gold and black, and one rain jacket.“). Rowan trägt noch seine Regenjacke, keine Schuljacke.
- Im Finale sagt Freya „It is too warm, and it is not yet eleven. I intend to complain about this island for years.“; Trixie ruft, man solle langsam winken, weil „somebody very small“ an Bord sei (ihr Käfer). Dmitri setzt sich auf: „So. It is true. There is an island.“
- Am Bogen des Stegs steht in Goldbuchstaben „WELCOME, DUELISTS“ (Inya liest es vor, falls Rowan sie kennt).
- Der Rundgang ist freiwillig: „Stay where you are“ beendet ihn sofort; jedes besuchte Grüppchen setzt `arr_bow`/`arr_stairs`/`arr_stern`/`arr_mid` (höchstens drei, `arrival_visits`). Die Salontreppe gibt es nur mit `lounge_seen`.

**Nur am Bug (`arr_bow`):**
- Nathan zeigt Möwen (oder hat Rowan mit `follow_nathan` ein Stück Reling freigehalten); je nach Zuneigung: bei ≥17 gesteht er, dass er nur so laut ist, damit niemand merkt, dass alle vor ihm wegliefen (`nathan_x_loud_cover`); bei ≥11 nennt er Rowan „Wildcard“; sonst verspricht er, 15 % leiser zu werden.
- Baylee (Zuneigung ≥14) zeigt Rowan Bungalow 7: „the one that looks like it's trying not to be noticed“.
- Ed sieht einen Wasserfall an der Nordseite; ohne `met_ed` lernt Rowan ihn hier kennen: Ed Venture, Lazy V Ranch, Pferd Pickles (`met_ed`). Viktor peilt mit dem Kompass: „A little east of the cone. High up. The printed map has trees there.“ (mit `viktor_notch` ein Satz über Rowans Kerbe).
- Mikoto (ohne `met_mikoto` hier kennengelernt: Mikoto Yamaguchi, nennt Rowan „Row-Row“, +2). Tobias schiebt mit dem Stiefel Sammys Mantelsaum von der Klampe. Eberhart steht neben dem Koffer-Stapel, Dmitri liegt verkehrt herum auf der Bank.

**Nur an der Salontreppe (`arr_stairs`):**
- Gideon je nach Ausgang des Fährtischs: `ferry_table_won` (gibt zu, sich beim Kragen geirrt zu haben, +3), `ferry_table_lost` (+1), `ferry_inya_won` (Augenringe, trägt Inyas Rucksack), `ferry_inya_lost` (Inya stehen seine vier Koffer zu Füßen), `ferry_table_settled` (Commons Table in Noors Charter), sonst „The table remains closed“.
- Inya: nach `ferry_inya_won` Triumph (+2); nach `ferry_inya_lost` bietet Rowan eine Revanche auf der Insel an, „Loser buys the rolls“ → `inya_rematch_offered` (+3, „Six Smug Coins“); sonst Bungalow-Vergleich (Inya 3, Rowan 7, „It was in the letter“) oder erstes Kennenlernen (Inya Bell, Commons, „Don't say anything about the bunny“).
- Tomi macht Wetten (ohne `met_tomi` Kennenlernen: Tomás Reyes, „I run the book“); Anni notiert Wetten als Verstoß („Section nine, paragraph two“); Noor (ohne `met_noor` Kennenlernen: Noor Al-Sayed, „the entrant in ink“) liest Artikel sieben der Charta (Ankunft).
- Livvie: mit `livvie_fed` zahlt sie in Information zurück, sonst Gratisprobe; beides setzt `livvie_tip_odalys` (Küche in Bungalow 1, Mama Odalys, Frühstück und Abendessen um sechs, „Do not say the word 'diet'“). Ohne `met_livvie` stellt sie sich vor (Livvie Thana, „I'm the clipboard“).
- Mit `eloise_time_promise` hält Rowan sein Versprechen an Eloise → `eloise_time_kept` (+2); sie dreht sich zur Insel um.

**Nur am Heck (`arr_stern`):**
- Cas kommentiert live. Marit deklamiert vom Poller (ohne `met_marit` Kennenlernen: Marit Solberg; bei Zuneigung ≥13 echte Stimme, `marit_x_real_voice`). Sunny (ohne `met_sunny`: Sunny Aldane, Rettungsschwimmerin, Sportstipendium).
- Freddie will die 400 m zum Steg schwimmen und drückt Rowan ihre Jacke in die Hand. Entscheidung: zurückreden → `freddie_talked_down` (Sunny +2, Freddie +1, sie erwähnt „five brothers“); Jacke halten → `freddie_jumped` (Freddie +4, Sunny +1; Freddie springt, Sunny springt hinterher, der Kapitän brüllt „THAT'S THIRTY-SEVEN“; viele sehen, dass Rowan sie ermutigt hat); nach der Schwimmbrille greifen → `freddie_talked_down` (+2). Ohne `met_freddie` lernt Rowan sie hier kennen (Winifred „Freddie“ Camara).
- Jessica (ohne `met_jessica`: Jessica Montclair, Schatullen, Schwalbenanhänger), Ashton macht ihr mit Rose und Vier-Absatz-Rede den Hof (`ashton_x_courting_jessica`), Rafa sammelt Becher ein, Victoria zählt 41 Palmen (ohne `met_victoria` Kennenlernen: Victoria Capulet).

**Nur mittschiffs (`arr_mid`):**
- Pippa fotografiert (ohne `met_pippa`: Pippa Lund, Fotografin, nur Film); Georgie mit Ember (ohne `met_georgie`: Georgie Santa). Branden hat den Rettungsring geklaut (ohne `met_branden`: Branden Sunflower, nationaler Meister U10, zwei Jahre in Folge); mit `branden_prank_buddy` deckt Rowan ihn („eleven seconds“, +2). Maisie repariert die Halterung.
- Rana auf der Treppe zum Steuerhaus: bei Zuneigung ≥11 verrät sie, dass sie die Insel letztes Jahr schon gesehen hat (`rana_x_seen_island_before`, +3), sonst Kennenlernen („Rana. That's all you get.“).
- Teobalt zählt Köpfe für eine alphabetische Ausstiegsliste; Leona wird von ihm übersehen.
- Gruppenfoto („island“). Entscheidung: Rowan nimmt die Kamera und fotografiert Pippa → `pippa_photographed` (+5; sie ist sonst nie auf ihren eigenen Fotos), oder er lächelt nur (+1).

## Ton
Großer, warmer Ensemble-Moment mit Kamerafahrt über das Deck: jede Gruppe ein kurzer Witz, viel Lärm, dazwischen Rowans stille Gedanken. Die Insel wird mit Staunen beschrieben, der Humor bleibt freundlich.

## Offene Fäden
- `inya_rematch_offered`: Revanche auf einer Bank, Verlierer zahlt die Brötchen.
- `freddie_jumped`: Kapitän Stroud will „a word“ mit Freddie und Sunny (Regel 401); die ganze Fähre weiß, dass Rowan die Jacke gehalten hat.
- `pippa_photographed`: Pippas einziges Foto von sich selbst stammt von Rowan.
- Ed will zum Wasserfall, Viktor kennt die Richtung (Pfad hinter dem Wasserfall, siehe Abendessen).
- `rana_x_seen_island_before`: warum Rana schon einmal hier war (Wiederholungsjahr).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (7, zusammen ~8494 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_arrival` — 39-arrival.js:3 · ~607 Wörter
- `arrival_hub` — 39-arrival.js:73 · ~196 Wörter
- `arrival_bow` — 39-arrival.js:213 · ~1452 Wörter
- `arrival_stairs` — 39-arrival.js:452 · ~2032 Wörter
- `arrival_stern` — 39-arrival.js:822 · ~1741 Wörter
- `arrival_mid` — 39-arrival.js:1188 · ~1850 Wörter
- `arrival_finale` — 39-arrival.js:1549 · ~616 Wörter

**Auslöser:**
- Ereignis `ferry_arrival` → `ferry_arrival`, Tag 1 10:25

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_freya` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !b2_knew_freya && !supper_done]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“); `placement_r2` (Tag 1, „Placement Runde 2“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); +6
- `met_hedda` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“); `placement_r2` (Tag 1, „Placement Runde 2“); `placement_r3` (Tag 1, „Placement Runde 3“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); +6
- `met_junho` ← `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“); `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn s.vars.or_seat === k]; `mn_background` (Tag 11, „Jun-ho, Mikoto, Fiona und Sammy im Publikum“); Freetime junho
- `met_maisie` ← `row_b4` (Tag 1, „Die Veranda von Bungalow 4“); `placement_r3` (Tag 1, „Placement Runde 3“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“); +5
- `met_viktor` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“); `umb_rope` (Tag 7–8, „Wer hält ein Seil?“); `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“); +2
- `eloise_time_promise` ← `meet_eloise` (Tag 1, „Eloise malt den Salon“) [Option „"Your room's written on your hand. Is that so it can't get lo…]
- `lounge_seen` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn table_resolved]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
- $arrival_visits ← (Motor/Hülle oder nie gesetzt)
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `met_dmitri` ← `row_b6` (Tag 1, „Die Veranda von Bungalow 6“); `placement_r3` (Tag 1, „Placement Runde 3“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“); +3
- `met_eberhart` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“); Freetime eberhart; `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“) [wenn FIRST("inya")(s) && !MT(s, "eberhart")]
- `met_ed` ← `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); Freetime ed
- `met_mikoto` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“); `mn_background` (Tag 11, „Jun-ho, Mikoto, Fiona und Sammy im Publikum“); Freetime mikoto
- `met_sammy` ← `row_b6` (Tag 1, „Die Veranda von Bungalow 6“); `placement_r2` (Tag 1, „Placement Runde 2“); `placement_r3` (Tag 1, „Placement Runde 3“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); +6
- `met_tobias` ← `row_b6` (Tag 1, „Die Veranda von Bungalow 6“); `placement_r2` (Tag 1, „Placement Runde 2“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“); +4
- `viktor_notch` ← `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „Look where the third line points. "What is that notch?"“ › we…]
- $aff_baylee ← `meet_baylee` (Tag 1, „Baylee – Gespräche an der Reling und im Bungalow“) [Option „"He's found a new audience. Is he always like this?"“]; `meet_baylee` (Tag 1, „Baylee – Gespräche an der Reling und im Bungalow“) [Option „"You're holding that rail as if it might leave without you."“]; `meet_baylee` (Tag 1, „Baylee – Gespräche an der Reling und im Bungalow“) [Option „"How does a cow tell you she's upset?"“]; `meet_baylee` (Tag 1, „Baylee – Gespräche an der Reling und im Bungalow“) [Option „"People are harder. I'm a bit nervous about today, to be hone…]; +61
- $aff_ed ← `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [Option „"I can see it. Would you mind coming back over the rail first…]; `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [Option „"That's a very long drop. Does that hand ever get tired?"“]; `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [Option „"A hole you can walk down into. Are they going to let you?"“]; `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [Option „"Rowan. And I'd rather you didn't fall in the sea. I've only …]; +57
- $aff_nathan ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"Nathan. What do you think the R stands for?"“]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"That's me, Nathan. Vance, R. Please don't announce it yet."“]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"What did the eleven say?"“]; +69
- `ferry_inya_lost` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- `ferry_inya_won` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- `ferry_table_lost` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Niederlage]
- `ferry_table_settled` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“)
- `ferry_table_won` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Sieg]
- `junho_v5` ← `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [Option „"'Whoever has waited longest.' Who decides that? Nobody queue…]
- `livvie_fed` ← `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [Option „"I'm getting one, and I can't manage a whole one this early. …]; `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [Option „"Let me buy you one. It's three coins."“ › wenn (s.coins||0)>…]
- `met_anni` ← `placement_r2` (Tag 1, „Placement Runde 2“); `meet_anni` (Tag 1, „Anni und das rote Register“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); +2
- `met_eloise` ← `meet_eloise` (Tag 1, „Eloise malt den Salon“); Freetime eloise
- `met_gideon` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“); `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“); `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“); +5
- `met_inya` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [Option „"Then I'll play her, the way you said."“ › wenn !table_resolv…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"I'm Rowan. I don't want to be anyone's hurdle. But I'd like …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"He says you have to beat me first. Fine. Sit down, I'll play…]; +15
- `met_livvie` ← `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime livvie; +2
- `met_noor` ← `meet_noor` (Tag 1, „Noor und Artikel sieben“); `placement_r2` (Tag 1, „Placement Runde 2“); `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“) [Option „Sit with Pippa and Noor on the wall.“]; +3
- `met_tomi` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); `mn_tomi` (Tag 11, „Neben Tomi im Kino“); +3
- `met_ashton` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); +2
- `met_cas` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“); `ff_talks` (Tag 12, „Gespräche an der Cove“); Freetime cas
- `met_freddie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“); `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“); `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“); +4
- `met_jessica` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“); `placement_r2` (Tag 1, „Placement Runde 2“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; +3
- `met_marit` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“); `mn_marit` (Tag 11, „Neben Marit im Kino“); +3
- `met_rafa` ← `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“); `bf_figures` (Tag 5, „Kurze Worte am Feuer“); Freetime rafa
- `met_sunny` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“); `ff_talks` (Tag 12, „Gespräche an der Cove“); Freetime sunny; `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“) [wenn FIRST("magnus")(s) && !MT(s, "sunny")]
- … und 18 weitere

**Entscheidungen des Spielers:**
- `arrival_hub` „Where do you go?“
  - „Join the crowd at the bow rail.“ (nur wenn !arr_bow)
  - „Go to the foot of the saloon stairs, where the table crowd is standing.“ (nur wenn (lounge_seen&&!arr_stairs))
  - „Go aft, to the stern rail.“ (nur wenn !arr_stern)
  - „Go to the middle of the deck, where somebody is organizing a photograph.“ (nur wenn !arr_mid)
  - „Stay where you are and watch the island come.“
- `arrival_stern` „What do you do?“
  - „"Freddie, the captain will have your head. Come back over."“
  - „"Go on, then. I'll hold the jacket."“
  - „Say nothing and hold out your hand for the goggles.“
- `arrival_mid` Auswahl
  - „"Wait. Give me the camera. You should be in one."“
  - „Smile for the picture and say nothing else.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- $arrival_visits = 0 (`ferry_arrival`)
- Pippa-Foto „Georgie coming up the gangway at the harbor, hands shaking …“ (`ferry_arrival`)
- Pippa-Foto „Georgie on the rope coil, feather to the light, looking at …“ (`ferry_arrival`)
- Pippa-Foto „Baylee moving a whole bench by himself, so somebody else's …“ (`ferry_arrival`)
- Pippa-Foto „Caldera Key from the bow, the volcano trailing its thread o…“ (`ferry_arrival`)
- Rowan erfährt hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“) (`ferry_arrival`)
- +arr_bow (`arrival_hub`)
- $arrival_visits += 1 (`arrival_hub`)
- +arr_stairs (`arrival_hub`)
- +arr_stern (`arrival_hub`)
- +arr_mid (`arrival_hub`)
- Rowan erfährt nathan_x_loud_cover („When people avoid him he gets louder, so that nobody notices it hurts.“) (`arrival_bow`)
- nathan erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) (`arrival_bow`)
- Rowan erfährt nathan_1 („He says whatever he is thinking, at full volume, and is honestly surprised when it lands …“) (`arrival_bow`)
- Rowan erfährt baylee_like_1 („Quiet company with no need to talk“) (`arrival_bow`)
- $aff_ed += 1 (`arrival_bow`)
- Rowan erfährt ed_x_lazy_v_ranch („He comes from the Lazy V Ranch up on the high plains: three thousand acres and one road.“) (`arrival_bow`)
- nathan erfährt von Rowan ed_x_lazy_v_ranch („He comes from the Lazy V Ranch up on the high plains: three thousand acres and one road.“) (`arrival_bow`)
- +met_ed (`arrival_bow`)
- Rowan erfährt ed_habit („asking, with real hope, whether something is dangerous“), ed_4 („He cannot hear a warning without wanting to go and look.“) (`arrival_bow`)
- Rowan erfährt viktor_2 („He is drawing his own map of the island and it is better than the official one.“) (`arrival_bow`)
- Haltung ed→viktor +1 (Knew where the waterfall comes from) (`arrival_bow`)
- ed erfährt von Rowan viktor_2 („He is drawing his own map of the island and it is better than the official one.“) (`arrival_bow`)
- Rowan erfährt mikoto_2 („He laughs when he is nervous, which is nearly always, and it is never at the right time.“) (`arrival_bow`)
- Rowan erfährt mikoto_3 („He keeps lists of everything that might go wrong today, and ticks off the ones that did n…“), mikoto_2 („He laughs when he is nervous, which is nearly always, and it is never at the right time.“) (`arrival_bow`)
- +met_mikoto (`arrival_bow`)
- Rowan erfährt mikoto_habit („a cutesy nickname for whoever he is talking to, coined on the spot and never abandoned“) (`arrival_bow`)
- $aff_mikoto += 2 (`arrival_bow`)
- Rowan erfährt tobias_2 („He is unfailingly decent to anyone poor, small or picked on, and has never taken so much …“) (`arrival_bow`)
- Rowan erfährt sammy_habit („a rehearsed dark pronouncement, perhaps one line in five, which he often spoils by checki…“) (`arrival_bow`)
- Rowan erfährt junho_5 („He cannot leave a thing that is ninety-nine per cent right alone.“) (`arrival_stairs`)
- $aff_gideon += 3 (`arrival_stairs`)
- $aff_gideon += 1 (`arrival_stairs`)
- Rowan erfährt gideon_5 („His deck is a row of guardians that punish whoever attacks first; he never attacks first.“) (`arrival_stairs`)
- $aff_inya += 2 (`arrival_stairs`)
- $aff_inya += 3 (`arrival_stairs`)
- +inya_rematch_offered (`arrival_stairs`)
- Rowan erfährt inya_x_bungalow3 („She has the bed by the door in Bungalow 3 of the Commons, under bunny bunting, and calls …“) (`arrival_stairs`)
- inya erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) (`arrival_stairs`)
- $aff_inya += 1 (`arrival_stairs`)
- inya erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) (`arrival_stairs`)
- Rowan erfährt inya_x_bunny_touchy („She does not want anybody to mention her bunny hairclip.“) (`arrival_stairs`)
- +met_inya (`arrival_stairs`)
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) (`arrival_stairs`)
- Rowan erfährt tomi_habit („'Friend price' — which is the same as the price“) (`arrival_stairs`)
- $aff_tomi += 1 (`arrival_stairs`)
- tomi erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) (`arrival_stairs`)
- +met_tomi (`arrival_stairs`)
- Rowan erfährt anni_2 („She carries a red pen and writes people up, legibly, with the paragraph number — though s…“), anni_habit („citing the paragraph number of whatever has just been broken“) (`arrival_stairs`)
- Rowan erfährt noor_1 („She knows the Academy Charter's nine articles by heart and runs a Thursday-evening readin…“) (`arrival_stairs`)
- $aff_noor += 1 (`arrival_stairs`)
- noor erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) (`arrival_stairs`)
- +met_noor (`arrival_stairs`)
- Rowan erfährt junho_4 („He announces changes to his own behavior as numbered patches, sincerely.“) — wenn junho_v5 (`arrival_stairs`)
- Rowan erfährt odalys_x_kitchen_rules („She runs the Commons kitchen in Bungalow 1: breakfast at six, supper at six; do not be la…“) (`arrival_stairs`)
- +livvie_tip_odalys (`arrival_stairs`)
- $aff_livvie += 2 (`arrival_stairs`)
- $aff_livvie += 1 (`arrival_stairs`)
- Rowan erfährt livvie_11 („She asks nearly everyone she meets whether they have any work for her.“) (`arrival_stairs`)
- +met_livvie (`arrival_stairs`)
- … und 83 weitere

**Figuren (Anzahl Redezeilen):** nathan (16), inya (15), pippa (15), teobalt (15), gideon (14), baylee (13), freddie (13), sunny (12), livvie (10), branden (9), ed (8), marit (8), mikoto (7), rana (7), georgie (6), noor (5), tomi (5), jessica (5), victoria (5), ashton (4), eloise (3), cas (3), rafa (3), dmitri (2), viktor (2), anni (2), hedda (2), sammy (1), tobias (1), junho (1), fiona (1), leona (1), maisie (1), freya (1), trixie (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `hedda_4` („She starts a new petition roughly every week and actually collects th…“) → Freetime teobalt
- `met_ed` → `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“), `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“), Logik in 00-world.js, +2
- weiß `viktor_2` („He is drawing his own map of the island and it is better than the off…“) → Freetime viktor
- `met_mikoto` → `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), Logik in 00-world.js
- `met_inya` → `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“), +8
- `met_tomi` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), +4
- `met_noor` → `meet_noor` (Tag 1, „Noor und Artikel sieben“), `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“), Logik in 00-world.js
- `met_livvie` → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), Logik in 00-world.js, +2
- `eloise_time_kept` → `meet_eloise` (Tag 1, „Eloise malt den Salon“)
- `met_marit` → `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_eloise` (Tag 1, „Eloise malt den Salon“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“), `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“), +5
- `met_sunny` → `meet_sunny` (Tag 1, „Sunny auf der Reling“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“), `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“), `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“), Logik in 00-world.js
- `met_freddie` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `meet_sunny` (Tag 1, „Sunny auf der Reling“), `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“), `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“), +3
- `freddie_jumped` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_sunny` (Tag 1, „Sunny auf der Reling“), `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“), `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“)
- `met_jessica` → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Logik in 00-world.js
- `met_ashton` → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `meet_sunny` (Tag 1, „Sunny auf der Reling“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), Logik in 00-world.js
- `met_victoria` → `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“), Logik in 00-world.js
- `met_pippa` → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“), Logik in 00-world.js, Logik in 94-town-c.js, Logik in 96-church.js
- `met_georgie` → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“), `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“), Logik in 00-world.js, +1
- `met_branden` → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“), `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), Logik in 00-world.js
- `met_rana` → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“), `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“), Logik in 00-world.js, Logik in 93-talk-g1.js
- `met_teobalt` → `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“), `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“), `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“), `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“), `tf_coda` (Tag 10–26, „Bahnen in der Bucht“), `bf_wood` (Tag 5, „Holz für das Feuer“), +8
- `pippa_photographed` → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“)
<!-- GEN:END -->
