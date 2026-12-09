---
id: or_lunch_tables
title: Die fünf Mittagstische
day: 2
time: "12:30"
block: Campus-Tour
strand: spine
duty: branch
thread: orientation
covers: [or_lt_nathan, or_lt_bungalows, or_lt_b4, or_lt_rare, or_lt_tower]
status: ok
---

# Die fünf Mittagstische

## Kurzfassung
Je nach Tischwahl erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan geht es um Tavita und Eds Umbra-Plan. Bei den Bungalows legt Hedda eine Petition gegen die Kragen-Sitzordnung vor. Bei Fiona, Leona und Maisie erklärt Maisie mit einer Erbse die Technik, und Tavita erzählt, warum er bei den Commons blieb. Bei Rare Hall setzt Teobalt Rowan auf seine Mittagsliste. Am Tower ist man kühl, und Georgie fragt, ob sie sitzen bleiben darf.

## Festgelegt
- **`or_lt_nathan`:**
  - Nathan liebt Tavita („He's a DOOR!“); Rowan stimmt zu (Nathan +1) oder bremst ihn.
  - Ed: „That house on the ridge … You could get up there in an hour.“ Tobias: „He said keep off.“ Ed: „He said it like he meant it. That's different from a reason.“
  - Baylee will Rowans Fisch: Rowan gibt ihn ab (Baylee +1) oder nicht („Fair.“).
- **`or_lt_bungalows`:**
  - Livvie rechnet: 38 × 4 SC = 152 SC. Inya, Rana und Livvie finden Mamas Essen besser.
  - Heddas Petition „End seating by collar“: Rowan unterschreibt (Hedda +1, `hedda_4`, er ist der elfte nach Trixie) oder widerspricht (Freya +1).
  - Inya bestellt Rowan und Rana für „after two“ auf die Terraces.
- **`or_lt_b4`:**
  - Maisie und die Erbse. Leona: elf Ausgänge.
  - Fiona: „I like a building with more ways out than it admits to.“
  - Tavita isst seit vier Jahren bei Mama (`tavita_x_lunch_on_council`, `tavita_4`).
  - Wahl: Tavita fragen („somebody has to be the big brother of the Row“, Tavita +1), Fiona fragen („We bury people. Beautifully.“ Blackwood & Daughters, dritte Generation; `fiona_5`, `fiona_x_voice_act`, Fiona +1) oder bei der Erbse helfen (Maisie +1).
- **`or_lt_rare`:**
  - Teobalts Mittagsliste „For people who forget lunch“ (`teobalt_x_rotas`, Teobalt +1).
  - Noor über den Druckfehler auf Charter-Seite neun: Anni hat ihn gefunden und schriftlich gemeldet. Hat Rowan Seite neun im Saal selbst gelesen (`or_saw_misprint`), kann er sagen „'Shall' for 'may'. I saw it too.“ → Noor: „Then there are three of us.“ (Noor +1). Marit stellt sich vor (`met_marit`).
  - Sunny geht zu Ashton, sagt etwas Kurzes, er wird rot (`sunny_x_eyes_ashton`).
  - Pippa fotografiert Rowan: Foto `or_rare_table` (Pippa +1) oder `or_rare_hand`.
- **`or_lt_tower`:**
  - Sebastian macht Platz. Gideon: „Today.“ → Gideon −1.
  - Georgie fragt um Erlaubnis (`georgie_3`, `georgie_x_asks_permission`). Rowan sagt, sie müsse nicht fragen (Georgie +1), oder fragt nach ihrem Sandwich (`georgie_x_after_handshake`, Georgie +1).
  - Freddie zählt Sebastians „by invitation“.

## Ton
Warm und komisch an den Commons-Tischen, höflich-reserviert am Tower. Jede Tischszene ist ein kleines Charakterporträt.

## Offene Fäden
- Eds Umbra-Plan („an hour“).
- Heddas Petition gegen die Kragen-Sitzordnung.
- Sunny und Ashton (Einladung im Rally-Strang, `ashton_x_asked_sunny`).
- Pippas Fotos „in a week“.
- Inyas Terraces-Verabredung um zwei.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~1206 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_lt_nathan` — 51-orientation-tours.js:942 · ~218 Wörter
- `or_lt_bungalows` — 51-orientation-tours.js:958 · ~215 Wörter
- `or_lt_b4` — 51-orientation-tours.js:972 · ~258 Wörter
- `or_lt_rare` — 51-orientation-tours.js:988 · ~326 Wörter
- `or_lt_tower` — 51-orientation-tours.js:1012 · ~189 Wörter

**Auslöser:**
- aufgerufen von `or_lunch` in `or_lunch` (Tag 2, „Orientierungsmittag in der Mess“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_marit` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › wenn !met_marit]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +5
- `met_pippa` ← `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“) [wenn nicht isle_pippa_done]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn pg_from_pippa]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +9
- `or_charter_signed` ← `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“)
- `or_saw_misprint` ← `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [Option „Read the booklet first. All of it.“ › wenn !or_hall_partial ›…]

**Entscheidungen des Spielers:**
- `or_lt_nathan` Auswahl
  - „"He's a door I'd want on my side."“ → Affection nathan +1 (Agreed about Tavita)
  - „"Keep it down, he's right there."“
- `or_lt_nathan` Auswahl
  - „Push the rest of your fish across.“ → Affection baylee +1 (Shared his lunch)
  - „"Get your own."“
- `or_lt_bungalows` Auswahl
  - „Sign it.“ → Affection hedda +1 (Signed the petition); Rowan erfährt hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“)
  - „"I'm sitting where I like already. Isn't that the point?"“ → Affection freya +1 (Made her laugh)
- `or_lt_b4` Auswahl
  - „"Why did you stay in the Commons four years?"“ → Affection tavita +1 (Asked about him)
  - „Ask Fiona what her family's firm does.“ → Rowan erfährt fiona_5 („Her family are undertakers in Hollowcliff, and she talks about death the way a baker talk…“), fiona_x_voice_act („Her low, eerie voice is put on; for a second at a time it slips into an ordinary one.“); Affection fiona +1 (Asked proper…
  - „Help Maisie with the pea diagram.“ → Affection maisie +1 (Got the pea)
- `or_lt_rare` Auswahl [wenn F(s, "or_saw_misprint")]
  - „"'Shall' for 'may'. I saw it too."“ → Affection noor +1 (Read page nine himself)
  - „Keep it to yourself.“
- `or_lt_rare` Auswahl
  - „"Go on, then."“ → Pippa-Foto „Rowan at the Rare Hall lunch table, Teobalt's rota in front…“; Affection pippa +1 (Let her take the picture)
  - „Put a hand up in front of your face.“ → Pippa-Foto „A hand in front of Rowan's face at the Rare Hall lunch table“
- `or_lt_tower` Auswahl
  - „"You don't need to ask. Sit wherever you like."“ → Affection georgie +1 (Told her she needn't ask)
  - „Ask her what she's eating.“ → Rowan erfährt georgie_x_after_handshake („Her favorite part of a tournament is after the last handshake, when everyone shares sandw…“); Affection georgie +1 (Talked sandwiches)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt tavita_x_lunch_on_council („He told the Commons first-years that the orientation lunch was on the council; after that…“), tavita_4 („He is a fourth-year who has lived in the Commons all four years, and says the food is the…“) (`or_lt_b4`)
- Rowan erfährt teobalt_x_rotas („He draws up rotas for everything: lunch for people who forget it, the bonfire firewood, t…“) (`or_lt_rare`)
- Affection teobalt +1 (Sat at his table) (`or_lt_rare`)
- lernt marit kennen (Marit Solberg) (`or_lt_rare`)
- Rowan erfährt sunny_x_eyes_ashton („She likes the look of Ashton ('great jaw, knows it') and means to tell him so by lunch.“) (`or_lt_rare`)
- Affection gideon -1 (Sat at the Tower end) (`or_lt_tower`)
- Rowan erfährt georgie_3 („She eats lunch in the library because the cafeteria is too loud.“), georgie_x_asks_permission („She asks permission for the smallest things, even to sit on a coil of rope.“) (`or_lt_tower`)

**Figuren (Anzahl Redezeilen):** ed (4), hedda (4), noor (4), nathan (3), georgie (3), baylee (2), tobias (2), freya (2), inya (2), rana (2), fiona (2), maisie (2), tavita (2), marit (2), pippa (2), sebastian (2), livvie (1), leona (1), sunny (1), teobalt (1), freddie (1), gideon (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `hedda_4` („She starts a new petition roughly every week and actually collects th…“) → Freetime teobalt
<!-- GEN:END -->
