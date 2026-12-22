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
- Die Fähre heißt „The Second Chance“ (Schornstein mit Macke, Rettungsboot in zwei Blautönen, Wäscheleine am Heck); die Überfahrt dauerte eine Nacht und einen Morgen (ab 22:30, an 10:40). Kapitän Abel Stroud (Melone, Messing-Zähler) zählt 38 Personen von Bord und ist pensionierter Postbote.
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
- Bungalow 7: der letzte bewohnte der Reihe (danach nur noch die Waschküche, Nr. 8), Stufe, quietschende Tür in Petrol. Links an der Wand zwei Eisenbetten (dunkelblaue Decke = Baylee, ziegelrote daneben unter einem Turnierposter mit goldenem Pokal), rechts allein das Bett mit petrolfarbener Decke unter dem Fenster mit Meerblick und Schreibtisch. Deckenventilator tickt jede vierte Umdrehung. Obenauf in Rowans Duffel liegt ein Brief von Tante Dee, den er nicht eingepackt hat (noch ungeöffnet). Nathan kündigt sein Schnarchen an („LOUD!“; das Mutter-Zitat mit der Kettensäge kommt erst beim Abendessen). Baylee packt genau vier Dinge aus: Decke, gerahmtes Foto, Dose Einreibemittel, Lasso.

**Nur auf manchen Pfaden:**
- `has_snapper`: Stroud warnt Rowan vor der losen Planke oben an der Bungalow-Reihe (+2 Abel). Bringt Rowan Odalys den Fisch (`snapper_delivered`, `odalys_snapper`, +5): Stroud schickt ihr seit sechs Jahren den besten Fang, ohne je ein Wort zu sagen. Sonst trägt Rowan den Fisch weiter.
- `freddie_jumped`: Freddie und Sunny klettern am Steg aus dem Wasser („EIGHT AND A HALF MINUTES“ – „Seven and a half, you absolute liar“); Stroud zählt „Thirty-six, and two in the harbor“.
- Nachspiel des Fährtischs: `ferry_table_lost` → Rowan muss Gideons vier Koffer zum Spectral Tower tragen: zwei Gänge (`carried_two_trips`, danach Inya: „Rude. Accurate. Thank you.“ +3), alle auf einmal (`carried_all_four`), mit Nathan (`nathan_carried`, +3) oder Baylee (`baylee_carried`, +3; Gideon verliert je −1 zur Figur); danach geht Rowan vom Tower den Hügel hinunter (nicht noch einmal durchs Tor) und schlüpft verschwitzt hinten in die Menge, als die Kanzlerin gerade auf die Stufen tritt. `ferry_table_won` → Gideon stellt seine Reisetasche persönlich auf die Stufe von Bungalow 7 („A wager is a debt“), Hedda: „A Tower boot on the Commons boards. It does not happen.“ `ferry_inya_won`/`ferry_inya_lost`/`ferry_table_settled`/`ferry_table_denied` färben nur, wie Inya und Gideon über den Steg gehen.
- Ehrliche oder respektvolle Antwort an Vicar: +2 bzw. +1 Zuneigung, Nicken: nichts.
- Bettenwahl (`bed_rowan`): Rowan überlässt Nathan das Meer → Bett unter dem Poster neben Baylee (`right`, Nathan +1). Duell um das Bett (Rowan sieht hier Nathans Deck, die War Counselors): Sieg → Fensterbett (`left`, Nathan +2), Nathan bietet einen Booster aus Moms „Freunde-finden“-Vorrat an (`nathan_gave_booster` oder `nathan_gift_refused`); Niederlage → Posterbett. „Egal“ → Posterbett.
- Bettduell (`bed_duel`): Nathan nennt es Revanche für das Spiel auf den Rettungswesten; hatte Rowan eine verlangt (`ferry_nathan_rematch`), „something that isn't a box“. Hat Rowan schon auf der Fähre gewonnen, heißt es „AGAIN! TWICE!“.

## Ton
Zügige Abfolge vieler kleiner Ankünfte: Staunen, nervöse Komik, Verwaltung mit Würde (Vicar, Octavia), dann Wärme bei Odalys und im leeren Zimmer. Getragen von Rowans Beobachtung und Nathans Lautstärke.

## Offene Fäden
- Die Charta wird „morgen“ ausgegeben; Placements um 13:30.
- Tante Dees Brief aus dem Duffel (`room_letter`).
- Die lose Planke oben an der Reihe (nur mit `has_snapper` bekannt).
- Stroud und Odalys: 22 Jahre Fisch ohne ein Wort.
- Nathans Booster-Vorrat von Mom (zwei weitere Packs).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (9, zusammen ~5412 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_docks` — 13-13-ferry-docks.js:3 · ~1275 Wörter
- `dock_consequences` — 13-13-ferry-docks.js:265 · ~442 Wörter
- `dock_cases_lost` — 13-13-ferry-docks.js:332 · ~508 Wörter
- `dock_to_quad` — 13-13-ferry-docks.js:434 · ~152 Wörter
- `quad_address` — 13-13-ferry-docks.js:451 · ~1177 Wörter
- `quad_jacket` — 13-13-ferry-docks.js:644 · ~249 Wörter
- `commons_march` — 13-13-ferry-docks.js:706 · ~337 Wörter
- `commons_arrival` — 13-13-ferry-docks.js:795 · ~350 Wörter
- `bungalow_seven_first` — 13-13-ferry-docks.js:849 · ~922 Wörter

**Auslöser:**
- aufgerufen von `ferry_arrival` in `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `chat_jessica_offered` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]
- `ferry_inya_lost` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn !(inya_has_tip)]
- `ferry_inya_won` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn nicht !(inya_has_tip)]
- `flag_inya_played` ← `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“) [wenn !(!met_inya) › wenn !(flag_inya_played)]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `freddie_jumped` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `has_snapper` ← `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“) [wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && has_snappe…]
- `met_cati` ← `q_georgie_wire` (Tag 11–96, „Ember's Wing IV – Fünfzehn Wörter“); Freetime cati [wenn !s.flags["met_" + id]]
- `met_ed` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [wenn nicht met_ed]; `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [wenn nicht isle_ed_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Join the c…]; +3
- `met_georgie` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn pg_from_pippa]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +12
- `met_gideon` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_talked › wenn nicht met_gideon]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved)]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved)]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Hold on. I'm not anybody's hu…]; +22
- `met_inya` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › Option „"Then I'll play her, the way you said."“ ›…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn table_resolved]; +15
- `met_jessica` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; +7
- `met_marit` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › wenn !met_marit]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +6
- `rowan_beat_inya` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg]
- `rowan_lost_to_inya` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Niederlage]
- `ferry_table_denied` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_default` (Tag 1, „Gideon schließt den Tisch“) [wenn !(table_resolved)]
- `ferry_table_lost` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Niederlage]
- `ferry_table_settled` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]
- `ferry_table_won` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]
- `lounge_seen` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn table_resolved]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn inya_waits_nerves]
- `told_inya_patience` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › Option „"Take your time, Inya. Don't hurry h…]
- `flag_prologue_done` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `met_branden` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht met_branden]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht isle_branden_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); +4
- `met_freddie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; +10
- `met_livvie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [wenn nicht met_livvie]; `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [wenn nicht isle_livvie_done › wenn nicht met_livvie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +6
- `met_sunny` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done › wenn !met_sunny]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_sunny]; +5
- `met_tomi` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]; `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht isle_tomi_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +6
- `met_odalys` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); Freetime odalys [wenn nicht !!s.flags[k]]
- `ferry_nathan_played` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `ferry_nathan_rematch` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Niederlage › Option „"I want a rematch. On something that isn't a box…]
- `ferry_nathan_won` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Sieg]
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]

**Entscheidungen des Spielers:**
- `dock_cases_lost` Auswahl [über dock_consequences › wenn nicht !(ferry_table_lost)]
  - „Take two and come back for the rest.“
  - „Try to carry all four at once.“
  - „Accept Nathan's offer of help.“ (nur wenn flag_prologue_done)
  - „Accept Baylee's quiet help.“ (nur wenn flag_prologue_done)
- `quad_jacket` Auswahl
  - „"Yes, ma'am. I'll try to leave by the front, and I'll try not to be late."“
  - „"I'll do my best, Chancellor. I'm not sure it will be enough, but it is what I have."“
  - „Say nothing and nod.“
- `commons_march` Auswahl [wenn nicht !((has_snapper&&!snapper_delivered))]
  - „"Mrs. Fuentes? Captain Stroud asked me to bring you this. He said you would know what it is."“
  - „Keep quiet about it and carry on.“
- `bungalow_seven_first` „The sea bed, or the one by Baylee?“
  - „"Take the sea, Nathan. I'll have the one by the poster. A wall at my back suits me."“
  - „"I'd like the sea too. Let's duel for it: the winner gets the window bed, the loser gets the one by Baylee."“
  - „"I don't mind. I'll take whatever is left."“
- `bungalow_seven_first` Auswahl [Option „"I'd like the sea too. Let's duel for it: the winner gets the window bed, the los…]
  - „"Thanks, Nathan. Tell her it worked."“ → +nathan_gave_booster
  - „"Keep it. You've already lost a window to me today."“ → +nathan_gift_refused

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt abel_1 („He has captained the ferry for twenty-two years and counts every student on and off.“) (`ferry_docks`)
- Pippa-Foto „Captain Stroud at the head of the gangway, counting everyon…“ (`ferry_docks`)
- Rowan erfährt odalys_x_loose_step („She says she has fixed the loose board on the step at the top of the bungalow row. She ha…“) — wenn nicht !(has_snapper) (`ferry_docks`)
- $aff_abel += 2 — wenn nicht !(has_snapper) (`ferry_docks`)
- Rowan erfährt georgie_2 („Her dragon plush is called Ember and sits on the table edge at every match.“), georgie_x_only_hotels („Before the island she had only ever traveled to hotels.“) — wenn nicht !(met_georgie) (`ferry_docks`)
- Rowan erfährt jessica_1 („She brought three caskets to the island and wears a different piece of jewelry every day.“) — wenn nicht !(met_jessica) (`ferry_docks`)
- Rowan erfährt marit_x_declaims („She recites and declaims aloud to anything, gulls and ferries included.“) — wenn nicht !(met_marit) (`ferry_docks`)
- Rowan erfährt ed_habit („asking, with real hope, whether something is dangerous“) — wenn nicht !(met_ed) (`ferry_docks`)
- Rowan erfährt inya_x_beat_gideon_ferry („She beat Gideon at the ferry table, and he had to carry her rucksack ashore.“) — wenn nicht !(met_inya) › wenn nicht !(ferry_inya_won) (`ferry_docks`)
- Rowan erfährt inya_x_dorm („She lives in Bungalow 3 in the Commons, with Livvie and Rana.“) — wenn nicht !(met_inya) › wenn !(ferry_inya_won) › wenn !(ferry_inya_lost) (`ferry_docks`)
- Rowan erfährt abel_habit („a head count in the middle of a sentence“) (`ferry_docks`)
- Rowan erfährt cati_3 („She works the ferry's lines and gangway for Captain Stroud and can say who came off the b…“) (`ferry_docks`)
- Rowan erfährt abel_x_retired_postman („He is, by his own account, a retired postman.“) (`ferry_docks`)
- Rowan erfährt cati_1 („She runs the mail window at the back of the Campus Store and carries the sack up from eve…“) (`ferry_docks`)
- +met_cati (`ferry_docks`)
- Rowan erfährt freddie_x_breath_claim („She claims she stayed under the harbor water for eight and a half minutes; Sunny says it …“) — wenn nicht !(freddie_jumped) (`ferry_docks`)
- Rowan erfährt gideon_x_mainland_money („He tried to tip a deckhand with a thick fold of mainland notes and was told they are wort…“) (`ferry_docks`)
- +arrived_dock (`ferry_docks`)
- Rowan erfährt inya_x_beat_gideon_ferry („She beat Gideon at the ferry table, and he had to carry her rucksack ashore.“) — wenn !(ferry_table_lost) › wenn nicht !(ferry_inya_won) (`dock_consequences`)
- Rowan erfährt inya_x_lost_gideon_ferry („She lost to Gideon at the ferry table and carried his four cases herself, letting nobody …“) — wenn !(ferry_table_lost) › wenn !(ferry_inya_won) › wenn !(ferry_table_won) › wenn !(ferry_table_settled) › w… (`dock_consequences`)
- Rowan erfährt gideon_x_dorm („He lives in the Spectral Tower.“) — über dock_consequences › wenn nicht !(ferry_table_lost) (`dock_cases_lost`)
- 37 Anwesende bezeugen rowan_x_carried_gideon_cases („He lost to Gideon at the ferry table and carried his four cases up to…“) — über dock_consequences › wenn nicht !(ferry_table_lost) (`dock_cases_lost`)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“) — über dock_consequences › wenn nicht !(ferry_table_lost) › wenn nicht !(!carried_all_four) › wenn nicht !((!na… (`dock_cases_lost`)
- $aff_inya += 3 — über dock_consequences › wenn nicht !(ferry_table_lost) › wenn nicht !(!carried_all_four) › wenn nicht !((!na… (`dock_cases_lost`)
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
- +fullname_sunny — wenn nicht !(met_sunny) (`quad_address`)
- Rowan und 37 Anwesende bezeugen freya_x_dorm („She lives in Bungalow 2 in the Commons, with Hedda and Trixie.“), hedda_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Trixie.“), trixie_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Hedda.“) (`quad_address`)
- Rowan und 37 Anwesende bezeugen inya_x_dorm („She lives in Bungalow 3 in the Commons, with Livvie and Rana.“), livvie_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Rana.“), rana_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Livvie.“) (`quad_address`)
- Rowan und 37 Anwesende bezeugen maisie_x_dorm („She lives in Bungalow 4 in the Commons, with Fiona and Leona.“), fiona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Leona.“), leona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Fiona.“) (`quad_address`)
- Rowan und 37 Anwesende bezeugen ed_x_dorm („He lives in Bungalow 5 in the Commons, with Tomi and Viktor.“), tomi_x_dorm („He lives in Bungalow 5 in the Commons, with Ed and Viktor.“), viktor_x_dorm („He lives in Bungalow 5 in the Commons, with Ed and Tomi.“) (`quad_address`)
- Rowan und 37 Anwesende bezeugen sammy_x_dorm („He lives in Bungalow 6 in the Commons, with Tobias and Dmitri.“), tobias_x_dorm („He lives in Bungalow 6 in the Commons, with Sammy and Dmitri.“), dmitri_x_dorm („He lives in Bungalow 6 in the Commons, with Sammy and Tobias.“) (`quad_address`)
- Rowan erfährt sammy_x_hates_samuel („He flinches at his full name, Samuel.“) (`quad_address`)
- +fullname_livvie — wenn nicht !(met_livvie) (`quad_address`)
- +fullname_tomi — wenn nicht !(met_tomi) (`quad_address`)
- +fullname_freddie — wenn nicht !(met_freddie) (`quad_address`)
- Rowan und 37 Anwesende bezeugen baylee_x_dorm („He lives in Bungalow 7 in the Commons, with Nathan and Rowan.“), nathan_x_dorm („He lives in Bungalow 7 in the Commons, with Baylee and Rowan.“) (`quad_address`)
- +rel_nathan_baylee (`quad_address`)
- 37 Anwesende bezeugen rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“), rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“) (`quad_address`)
- 17 Anwesende bezeugen rowan_x_beat_gideon_ferry („He beat Gideon at the ferry table; Gideon carried his duffel down to …“) — wenn nicht !(ferry_table_won) (`quad_address`)
- +heard_lists (`quad_address`)
- +jacket_issued (`quad_jacket`)
- +met_vicar (`quad_jacket`)
- Rowan und 17 Anwesende bezeugen odalys_3 („The wooden spoon is for stirring, pointing and, in theory, discipline.“) (`commons_march`)
- Rowan und 17 Anwesende bezeugen odalys_1 („She cooks for the whole Commons on half the budget of the other dorms…“) (`commons_march`)
- Rowan und 17 Anwesende bezeugen odalys_x_house_rules („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet f…“) (`commons_march`)
- +met_odalys (`commons_march`)
- Rowan erfährt nathan_like_2 („Food, any food, shared“) (`commons_march`)
- 17 Anwesende bezeugen rowan_x_beat_gideon_ferry („He beat Gideon at the ferry table; Gideon carried his duffel down to …“) — wenn nicht !(ferry_table_won) (`commons_arrival`)
- Rowan und 17 Anwesende bezeugen gideon_x_pays_debts („He pays his wagers in person, even when the creditor lives in the Com…“) — wenn nicht !(ferry_table_won) (`commons_arrival`)
- Rowan und 16 Anwesende bezeugen gideon_2 („He refers to the Commons as 'the cove' and never sets foot in it of h…“) — wenn nicht !(ferry_table_won) (`commons_arrival`)
- Rowan erfährt gideon_4 („He asks a great many questions about other students and remembers every answer.“) — wenn nicht !(ferry_table_won) (`commons_arrival`)
- … und 4 weitere

**Figuren (Anzahl Redezeilen):** nathan (26), vicar (15), abel (11), baylee (11), octavia (11), inya (9), gideon (8), odalys (7), jessica (5), marit (3), cati (2), ed (1), freddie (1), georgie (1), sunny (1), hedda (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `georgie_2` („Her dragon plush is called Ember and sits on the table edge at every …“) → `q_georgie_start` (Tag 8–75, „Ember's Wing I – „She's resting.““)
- `met_cati` → `q_georgie_wire` (Tag 11–96, „Ember's Wing IV – Fünfzehn Wörter“), Logik in 71-q-livvie.js, Logik in 96-mail.js
- $aff_nathan → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- $aff_baylee → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `met_vicar` → `umb_vicar_walk` (Tag 3–26, „Der Morgenrundgang der Kanzlerin“)
- `met_odalys` → `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), Logik in 96-mail.js
- `nathan_gave_booster` → Logik in 93-talk-g2.js
- `nathan_gift_refused` → Logik in 93-talk-g2.js
- `unpacked_started` → Logik in 90-people.js
<!-- GEN:END -->
