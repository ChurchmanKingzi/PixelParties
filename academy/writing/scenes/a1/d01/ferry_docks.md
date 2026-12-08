---
id: ferry_docks
title: Anlegen, Quad und Einzug in Bungalow 7
day: 1
time: "10:40"
block: Ankunft
strand: spine
duty: mandatory
covers: [ferry_docks, dock_consequences, dock_cases_lost, dock_to_quad, quad_address, quad_jacket, commons_march, commons_arrival, bungalow_seven_first]
status: ok
---

# Anlegen, Quad und Einzug in Bungalow 7

## Kurzfassung
Kapitän Stroud zählt alle von Bord, Rowan betritt den Steg und lernt Cati von der Post kennen. Auf dem Quad begrüßt Kanzlerin Vicar den Jahrgang, Octavia Sterling verliest die Wohnheime, Rowan wird als Letzter und als „Wildcard“ den Commons zugeteilt und bekommt seine rote Jacke. Mama Odalys führt die achtzehn Commons zur Bungalow-Reihe; in Bungalow 7 verteilen Rowan, Nathan und Baylee die Betten.

## Festgelegt
**Auf jedem Pfad:**
- Die Fähre heißt „The Second Chance“ (Schornstein mit Macke, Rettungsboot in zwei Blautönen, Wäscheleine am Heck); die Überfahrt dauerte zweieinhalb Stunden. Kapitän Abel Stroud (Melone, Messing-Zähler) zählt 38 Personen von Bord und ist pensionierter Postbote.
- Steg: Holz auf Pfählen, blauer Bogen mit Goldschrift „WELCOME, DUELISTS“ und Edelstein. Ältere Schüler in roten, goldenen und schwarzen Jacken rufen die Wohnheime aus: Spectral (weiß-goldene Kragen), Rare Hall (blaue Kragen), Commons (graue Kragen, Bungalows am Strand).
- Rowan lernt Cati kennen (Campus-Post, dichte braune Locken, `met_cati`).
- Hinter dem Bogen gilt nur die Inselwährung: „Smug Coins only, sir. Mainland paper's no good past the arch.“ (Gideon blamiert sich mit Festlandscheinen.)
- Haupttor: zwei Ziegelpfeiler mit Lampen, Messingschild, Eisenbogen wie ein Kartenfächer mit farbigen Edelsteinen.
- Quad: Rasen mit Palmen, weiße Arkaden mit roten Ziegeldächern, Uhrturm mit blauem Dach, darunter die Split-Flap-Rangliste (unteres Viertel leer), Brunnen mit Bronzefigur, die Karten wirft.
- Dr. Marguerite Vicar, Kanzlerin: 2.114 Bewerber, 210 Tage, „Every conflict here may be settled at a table“; die Charta gibt es morgen; Placements heute um 13:30 in den Trial Domes, drei Spiele.
- Octavia Sterling (silberblond, Ratsschärpe über goldener Jacke) verliest in Rangfolge. **Spectral Tower (8):** Georgie Santa, Jessica Montclair, Anneliese Brandt, Ashton Beaumont-Lyle, Gideon Pryce, Magnus Prospero, Winifred Camara, Branden Sunflower. **Rare Hall (12):** Eberhart von Düsterwald, Mikoto Yamaguchi, Park Jun-ho, Teobalt Fullington, Caspian Abernathy, Rafael Okonjo, Eloise Lafayette, Marit Solberg, Noor Al-Sayed, Sunniva Aldane, Pippa Lund, Victoria Capulet. **Commons (18), Bungalows:** 2 Freya Nordlicht, Hedda Njord, Beatrix Hollis · 3 Inya Bell, Olivia Thana, Rana Marika · 4 Maisie Voltage, Fiona Blackwood, Leona Helical · 5 Ed Venture, Tomás Reyes, Viktor Hale · 6 Samuel Counts, Tobias Crowe, Dmitri Volkov · 7 Baylee Halvorsen, Nathan Whisper und als Letzter „Vance, Rowan. Late admission. The Wildcard entrant.“ Das wissen alle Anwesenden.
- Branden ruft „So she's FIRST again?“ über Georgie; Sammy zuckt bei „Samuel“ zusammen. Nathan flüstert lautstark über Rowans letzten Platz. `heard_lists`, `rel_nathan_baylee`.
- Jacke: rot, steif, schlichter grauer Kragen, Größe Medium (`jacket_issued`). Vicar: „You arrived by the back door. See that you leave by the front.“ Rowan kennt sie jetzt (`met_vicar`).
- Mama Odalys (Mrs Fuentes; Blümchenschürze, rotes Kopftuch, Goldcreolen, Holzlöffel) und ihre vier Regeln: niemand isst allein, niemand lässt das Frühstück aus, Ruhe ab zehn, wer traurig ist, sagt es jemandem, ihr oder dem Löffel. Alle Commons kennen sie ab hier (`met_odalys`).
- Die Commons: Bungalows auf Stelzen in Lachs, Mint und Blau, Schild „THE COMMONS — EVERYBODY STARTS SOMEWHERE“, rote Hängematte; Nr. 1 ist die Küche, Nr. 8 die Waschküche, Abendessen um sechs.
- Bungalow 7: letzter der Reihe, Stufe, quietschende Tür in Petrol. Links an der Wand zwei Eisenbetten (dunkelblaue Decke = Baylee, ziegelrote daneben unter einem Turnierposter mit goldenem Pokal), rechts allein das Bett mit petrolfarbener Decke unter dem Fenster mit Meerblick und Schreibtisch. Deckenventilator tickt jede vierte Umdrehung. In Rowans Truhe liegt ein Brief von Tante Dee (noch ungeöffnet). Nathan schnarcht „like a chainsaw. A friendly chainsaw“. Baylee packt genau vier Dinge aus: Decke, gerahmtes Foto, Dose Einreibemittel, Lasso.

**Nur auf manchen Pfaden:**
- `has_snapper`: Stroud warnt Rowan vor der losen Planke oben an der Bungalow-Reihe (+2 Abel). Bringt Rowan Odalys den Fisch (`snapper_delivered`, `odalys_snapper`, +5): Stroud schickt ihr seit 22 Jahren den besten Fang, ohne je ein Wort zu sagen. Sonst trägt Rowan den Fisch weiter.
- `freddie_jumped`: Freddie und Sunny klettern am Steg aus dem Wasser („EIGHT AND A HALF MINUTES“ – „Seven and a half, you absolute liar“); Stroud zählt „Thirty-six, and two in the harbor“.
- Nachspiel des Fährtischs: `ferry_table_lost` → Rowan muss Gideons vier Koffer zum Spectral Tower tragen: zwei Gänge (`carried_two_trips`, danach Inya: „Rude. Accurate. Thank you.“ +3), alle auf einmal (`carried_all_four`), mit Nathan (`nathan_carried`, +3) oder Baylee (`baylee_carried`, +3; Gideon verliert je −1 zur Figur); Rowan kommt verschwitzt zu spät zur Rede. `ferry_table_won` → Gideon stellt seine Reisetasche persönlich auf die Stufe von Bungalow 7 („A wager is a debt“), Hedda: „A Tower boot on the Commons boards. It does not happen.“ `ferry_inya_won`/`ferry_inya_lost`/`ferry_table_settled`/`ferry_table_denied` färben nur, wie Inya und Gideon über den Steg gehen.
- Ehrliche oder respektvolle Antwort an Vicar: +2 bzw. +1 Zuneigung, Nicken: nichts.
- Bettenwahl (`bed_rowan`): Rowan überlässt Nathan das Meer → Bett unter dem Poster neben Baylee (`right`, Nathan +1). Duell um das Bett (Rowan sieht hier Nathans Deck, die War Counselors): Sieg → Fensterbett (`left`, Nathan +2), Nathan bietet einen Booster aus Moms „Freunde-finden“-Vorrat an (`nathan_gave_booster` oder `nathan_gift_refused`); Niederlage → Posterbett. „Egal“ → Posterbett.

## Ton
Zügige Abfolge vieler kleiner Ankünfte: Staunen, nervöse Komik, Verwaltung mit Würde (Vicar, Octavia), dann Wärme bei Odalys und im leeren Zimmer. Getragen von Rowans Beobachtung und Nathans Lautstärke.

## Offene Fäden
- Die Charta wird „morgen“ ausgegeben; Placements um 13:30.
- Tante Dees Brief in der Truhe (`room_letter`).
- Die lose Planke oben an der Reihe (nur mit `has_snapper` bekannt).
- Stroud und Odalys: 22 Jahre Fisch ohne ein Wort.
- Nathans Booster-Vorrat von Mom (zwei weitere Packs).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (9, zusammen ~5229 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_docks` — 13-13-ferry-docks.js:3 · ~1248 Wörter
- `dock_consequences` — 13-13-ferry-docks.js:260 · ~411 Wörter
- `dock_cases_lost` — 13-13-ferry-docks.js:320 · ~506 Wörter
- `dock_to_quad` — 13-13-ferry-docks.js:422 · ~110 Wörter
- `quad_address` — 13-13-ferry-docks.js:434 · ~1163 Wörter
- `quad_jacket` — 13-13-ferry-docks.js:627 · ~249 Wörter
- `commons_march` — 13-13-ferry-docks.js:689 · ~337 Wörter
- `commons_arrival` — 13-13-ferry-docks.js:778 · ~349 Wörter
- `bungalow_seven_first` — 13-13-ferry-docks.js:832 · ~856 Wörter

**Auslöser:**
- aufgerufen von `ferry_arrival` in `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ferry_inya_lost` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- `ferry_inya_won` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `freddie_jumped` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `has_snapper` ← `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“) [Option „"That crate under the tarpaulin, Captain. Is it going ashore?…]; `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“) [Option „"About that snapper, Captain. I'll carry it up to the Commons…]
- `met_cati` ← Freetime cati
- `met_ed` ← `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); +1
- `met_georgie` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“); `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“); `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); +2
- `met_gideon` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“); `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“); `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“); +5
- `met_inya` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [Option „"Then I'll play her, the way you said."“ › wenn !table_resolv…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"I'm Rowan. I don't want to be anyone's hurdle. But I'd like …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"He says you have to beat me first. Fine. Sit down, I'll play…]; +16
- `met_jessica` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“); `placement_r2` (Tag 1, „Placement Runde 2“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +4
- `met_marit` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“); +4
- `ferry_table_denied` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]; `table_default` (Tag 1, „Gideon schließt den Tisch“)
- `ferry_table_lost` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Niederlage]
- `ferry_table_settled` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“)
- `ferry_table_won` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Sieg]
- `lounge_seen` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn table_resolved]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
- `told_inya_patience` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- `flag_prologue_done` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `met_branden` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); +2
- `met_freddie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“); +5
- `met_livvie` ← `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); +3
- `met_sunny` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `ff_talks` (Tag 12, „Gespräche an der Cove“); Freetime sunny; +1
- `met_tomi` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); +4
- `met_odalys` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); Freetime odalys
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- $bed_rowan ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `dock_cases_lost` Auswahl
  - „Take two and come back for the rest.“
  - „Try to carry all four at once.“
  - „Accept Nathan's offer of help.“ (nur wenn flag_prologue_done)
  - „Accept Baylee's quiet help.“ (nur wenn flag_prologue_done)
- `quad_jacket` Auswahl
  - „"Yes, ma'am. I'll try to leave by the front, and I'll try not to be late."“
  - „"I'll do my best, Chancellor. I'm not sure it will be enough, but it is what I have."“
  - „Say nothing and nod.“
- `commons_march` Auswahl
  - „"Mrs Fuentes? Captain Stroud asked me to bring you this. He said you would know what it is."“
  - „Keep quiet about it and carry on.“
- `bungalow_seven_first` „The sea bed, or the one by Baylee?“
  - „"Take the sea, Nathan. I'll have the one by the poster. A wall at my back suits me."“
  - „"I'd like the sea too. Let's duel for it: the winner gets the window bed, the loser gets the one by Baylee."“
  - „"I don't mind. I'll take whatever is left."“
- `bungalow_seven_first` Auswahl [Sieg]
  - „"Thanks, Nathan. Tell her it worked."“ → +nathan_gave_booster
  - „"Keep it. You've already lost a window to me today."“ → +nathan_gift_refused

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt abel_1 („He has captained the ferry for twenty-two years and counts every student on and off.“) (`ferry_docks`)
- Pippa-Foto „Captain Stroud at the head of the gangway, counting everyon…“ (`ferry_docks`)
- Rowan erfährt odalys_x_loose_step („She says she has fixed the loose board on the step at the top of the bungalow row. She ha…“) (`ferry_docks`)
- $aff_abel += 2 (`ferry_docks`)
- Rowan erfährt georgie_2 („Her dragon plush is called Ember and sits on the table edge at every match.“), georgie_x_only_hotels („Before the island she had only ever traveled to hotels.“) (`ferry_docks`)
- Rowan erfährt jessica_1 („She brought three caskets to the island and wears a different piece of jewelry every day.“) (`ferry_docks`)
- Rowan erfährt marit_x_declaims („She recites and declaims aloud to anything, gulls and ferries included.“) (`ferry_docks`)
- Rowan erfährt ed_habit („asking, with real hope, whether something is dangerous“) (`ferry_docks`)
- Rowan erfährt inya_x_beat_gideon_ferry („She beat Gideon at the ferry table, and he had to carry her rucksack ashore.“) (`ferry_docks`)
- Rowan erfährt inya_x_dorm („She lives in Bungalow 3 in the Commons, with Livvie and Rana.“) (`ferry_docks`)
- Rowan erfährt abel_habit („a head count in the middle of a sentence“) (`ferry_docks`)
- Rowan erfährt cati_3 („She works the ferry's lines and gangway for Captain Stroud and can say who came off the b…“) (`ferry_docks`)
- Rowan erfährt abel_x_retired_postman („He is, by his own account, a retired postman.“) (`ferry_docks`)
- Rowan erfährt cati_1 („She runs the mail window at the back of the Campus Store and carries the sack up from eve…“) (`ferry_docks`)
- +met_cati (`ferry_docks`)
- Rowan erfährt freddie_x_breath_claim („She claims she stayed under the harbor water for eight and a half minutes; Sunny says it …“) (`ferry_docks`)
- Rowan erfährt gideon_x_mainland_money („He tried to tip a deckhand with a thick fold of mainland notes and was told they are wort…“) (`ferry_docks`)
- +arrived_dock (`ferry_docks`)
- Rowan erfährt inya_x_beat_gideon_ferry („She beat Gideon at the ferry table, and he had to carry her rucksack ashore.“) (`dock_consequences`)
- Rowan erfährt inya_x_lost_gideon_ferry („She lost to Gideon at the ferry table and carried his four cases herself, letting nobody …“) (`dock_consequences`)
- Rowan erfährt gideon_x_dorm („He lives in the Spectral Tower.“) (`dock_cases_lost`)
- 37 Anwesende bezeugen rowan_x_carried_gideon_cases („He lost to Gideon at the ferry table and carried his four cases up to…“) (`dock_cases_lost`)
- +carried_two_trips (`dock_cases_lost`)
- +carried_all_four (`dock_cases_lost`)
- Haltung gideon→nathan -1 (Nathan barged in as an uninvited second carrier, shouting.) (`dock_cases_lost`)
- $aff_nathan += 3 (`dock_cases_lost`)
- +nathan_carried (`dock_cases_lost`)
- Rowan erfährt baylee_x_very_strong („He picks up a heavy leather case one-handed, like a loaf of bread.“) (`dock_cases_lost`)
- Haltung gideon→baylee -1 (Baylee faced him down over the carrying terms.) (`dock_cases_lost`)
- $aff_baylee += 3 (`dock_cases_lost`)
- +baylee_carried (`dock_cases_lost`)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“) (`dock_cases_lost`)
- $aff_inya += 3 (`dock_cases_lost`)
- Rowan erfährt vicar_1 („She has been Chancellor for ten of the Academy's twelve years.“) (`quad_address`)
- Pippa-Foto „The whole year looking at the Chancellor (a roll of everybo…“ (`quad_address`)
- Pippa-Foto „Rowan at the Chancellor's address, looking at his shoes“ (`quad_address`)
- Rowan erfährt vicar_habit („'The position is —'“) (`quad_address`)
- Rowan erfährt octavia_1 („She has been student council president for two years and nothing in student life happens …“) (`quad_address`)
- Rowan und 37 Anwesende bezeugen georgie_x_dorm („She lives in the Spectral Tower.“), jessica_x_dorm („She lives in the Spectral Tower.“), anni_x_dorm („She lives in the Spectral Tower.“), ashton_x_dorm („He lives in the Spectral Tower.“), gideon_x_dorm („He lives in the Spectral Tower.“), magnus_x_dorm („He lives in the Spectral Tower.“), freddie_x_dorm („She lives in the Spectral Tower.“), branden_x_dorm („He lives in the Spectral Tower.“) (`quad_address`)
- Rowan erfährt branden_x_too_small („He is so small that he complains everybody always looks too high for him.“) (`quad_address`)
- Rowan erfährt branden_x_minds_georgie_first („He grumbles, not quietly enough, that Georgie is always first.“) (`quad_address`)
- Rowan erfährt georgie_x_counts_steps („She counts her steps under her breath when she is nervous.“) (`quad_address`)
- Rowan und 37 Anwesende bezeugen eberhart_x_dorm („He lives in Rare Hall.“), mikoto_x_dorm („He lives in Rare Hall.“), junho_x_dorm („He lives in Rare Hall.“), teobalt_x_dorm („He lives in Rare Hall.“), cas_x_dorm („He lives in Rare Hall.“), rafa_x_dorm („He lives in Rare Hall.“), eloise_x_dorm („She lives in Rare Hall.“), marit_x_dorm („She lives in Rare Hall.“), noor_x_dorm („She lives in Rare Hall.“), sunny_x_dorm („She lives in Rare Hall.“), pippa_x_dorm („She lives in Rare Hall.“), victoria_x_dorm („She lives in Rare Hall.“) (`quad_address`)
- +fullname_sunny (`quad_address`)
- Rowan und 37 Anwesende bezeugen freya_x_dorm („She lives in Bungalow 2 in the Commons, with Hedda and Trixie.“), hedda_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Trixie.“), trixie_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Hedda.“) (`quad_address`)
- Rowan und 37 Anwesende bezeugen inya_x_dorm („She lives in Bungalow 3 in the Commons, with Livvie and Rana.“), livvie_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Rana.“), rana_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Livvie.“) (`quad_address`)
- Rowan und 37 Anwesende bezeugen maisie_x_dorm („She lives in Bungalow 4 in the Commons, with Fiona and Leona.“), fiona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Leona.“), leona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Fiona.“) (`quad_address`)
- Rowan und 37 Anwesende bezeugen ed_x_dorm („He lives in Bungalow 5 in the Commons, with Tomi and Viktor.“), tomi_x_dorm („He lives in Bungalow 5 in the Commons, with Ed and Viktor.“), viktor_x_dorm („He lives in Bungalow 5 in the Commons, with Ed and Tomi.“) (`quad_address`)
- Rowan und 37 Anwesende bezeugen sammy_x_dorm („He lives in Bungalow 6 in the Commons, with Tobias and Dmitri.“), tobias_x_dorm („He lives in Bungalow 6 in the Commons, with Sammy and Dmitri.“), dmitri_x_dorm („He lives in Bungalow 6 in the Commons, with Sammy and Tobias.“) (`quad_address`)
- Rowan erfährt sammy_x_hates_samuel („He flinches at his full name, Samuel.“) (`quad_address`)
- +fullname_livvie (`quad_address`)
- +fullname_tomi (`quad_address`)
- +fullname_freddie (`quad_address`)
- Rowan und 37 Anwesende bezeugen baylee_x_dorm („He lives in Bungalow 7 in the Commons, with Nathan and Rowan.“), nathan_x_dorm („He lives in Bungalow 7 in the Commons, with Baylee and Rowan.“) (`quad_address`)
- +rel_nathan_baylee (`quad_address`)
- 37 Anwesende bezeugen rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“), rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“) (`quad_address`)
- 17 Anwesende bezeugen rowan_x_beat_gideon_ferry („He beat Gideon at the ferry table; Gideon carried his duffel down to …“) (`quad_address`)
- +heard_lists (`quad_address`)
- +jacket_issued (`quad_jacket`)
- $aff_vicar += 2 (`quad_jacket`)
- … und 30 weitere

**Figuren (Anzahl Redezeilen):** nathan (23), vicar (15), abel (11), baylee (11), octavia (11), gideon (8), inya (7), odalys (7), jessica (3), marit (3), cati (2), ed (1), freddie (1), georgie (1), sunny (1), hedda (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `met_cati` → Logik in 96-mail.js
- $aff_nathan → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- $aff_baylee → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `met_vicar` → `umb_vicar_walk` (Tag 3–26, „Der Morgenrundgang der Kanzlerin“)
- `met_odalys` → `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), Logik in 96-mail.js
- `unpacked_started` → Logik in 90-people.js
<!-- GEN:END -->
