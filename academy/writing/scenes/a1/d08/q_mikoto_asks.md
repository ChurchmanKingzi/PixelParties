---
id: q_mikoto_asks
title: Name a Set II – Zehn Antworten
day: 8-78
time: "08:00"
block: frei
strand: side
duty: optional
thread: quest-mikoto
covers: [q_mikoto_a_marit, q_mikoto_a_magnus, q_mikoto_a_noor, q_mikoto_a_trixie, q_mikoto_a_nathan, q_mikoto_a_eberhart, q_mikoto_a_livvie, q_mikoto_a_wren, q_mikoto_a_hedda, q_mikoto_a_junho, q_mikoto_a_georgie, q_mikoto_a_baylee, q_mikoto_a_dex, q_mikoto_bring, q_mikoto_check]
status: neu
---

# Name a Set II – Zehn Antworten

## Kurzfassung
Solange Stufe 1 läuft, kann Rowan dreizehn Leute fragen, jeweils als Gesprächsoption bei der Figur („Two questions, for Mikoto“): welche Karte sie lieben und wie ein Set heißen soll, das allen dankt. Die Spalte hat nur zehn Zeilen, und jedes Gespräch kostet ausdrücklich 15 Minuten: Rowan wählt. Bei Mikoto bringt er die Antworten („I've got answers for you.“), Mikoto schreibt sie ein und reagiert auf die ersten drei; sonst erinnert „How's the column?“ an den Stand, schlägt jemanden vor (mit Ort) und nennt den Vortragstag.

## Festgelegt
- Antworten (Karte aus dem eigenen Deck, die zum Community-Set MBS/MBS1 gehört; Vorschlag; Fakt):
  - Marit: Harpyformer Choir, „BEHOLD: EVERYONE.“ (`marit_x_set_choir`). Magnus: Sacred Hammer of the Volcano, Statistik (drei Wörter oder weniger verkaufen 9,2 % besser, ein Ding schlägt ein Gefühl; `magnus_x_set_hammer`).
  - Noor: Doom Clock, Regel „höchstens drei Wörter, kein Doppelpunkt“ (`noor_x_set_rules`). Trixie: Golden Ankh, „Hive“ (`trixie_x_set_hive`). Nathan: Harpyformer Choir, hält sie fälschlich für Karten aus dem ersten Set, „CARDS TWO“ (`nathan_x_set_choir`).
  - Eberhart: ein Satz, Shield of Death, „true, and short enough to say before one sits down“ (`eberhart_x_set_shield`). Livvie: Potion of Greed, Preis, „People buy 'all'“ (`livvie_x_set_greed`). Wren: Create Illusion, Gegenfrage „Where are they sitting?“ (`wren_x_set_question`).
  - Hedda: Elven Druid, „after the people, not the product“ auf einem Klemmbrett-Streifen (`hedda_x_set_druid`). Junho: Inconspicuous Lawn Gnome, „the specification is: everyone's“ (`junho_x_set_gnome`). Georgie: Shimmering Dragonegg, kein Name, Ember will Feuer (`georgie_x_set_egg`). Baylee: Gigantisaur Triceras, „Herd“ (`baylee_x_set_herd`). Dex: Steam Dwarf Miner, „kitchen table“ (`dex_x_set_kitchen`).
- Jede Befragte +1 Zuneigung. Der Wirt des Laufs (ab Tag 27) und Gefallene (`<id>_hollowed`) werden nicht gefragt (`UP`).
- Beim Bringen erfährt Mikoto die Antworten (`TELL`); mit der zehnten Zeile folgt sofort q_mikoto_column. Ab fünf Zeilen bietet „How's the column?“ an, aufzuhören.

## Ton
Kleine Porträts: jede Figur in ihrer eigenen Stimme, kurz. Mikotos Reaktionen zärtlich und komisch; er liest Listen nie laut vor.

## Offene Fäden
- Mikotos Entdeckung in q_mikoto_column.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (15, zusammen ~1638 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_mikoto_a_marit` — 71-q-mikoto.js · ~88 Wörter
- `q_mikoto_a_magnus` — 71-q-mikoto.js · ~104 Wörter
- `q_mikoto_a_noor` — 71-q-mikoto.js · ~104 Wörter
- `q_mikoto_a_trixie` — 71-q-mikoto.js · ~95 Wörter
- `q_mikoto_a_nathan` — 71-q-mikoto.js · ~78 Wörter
- `q_mikoto_a_eberhart` — 71-q-mikoto.js · ~57 Wörter
- `q_mikoto_a_livvie` — 71-q-mikoto.js · ~78 Wörter
- `q_mikoto_a_wren` — 71-q-mikoto.js · ~108 Wörter
- `q_mikoto_a_hedda` — 71-q-mikoto.js · ~99 Wörter
- `q_mikoto_a_junho` — 71-q-mikoto.js · ~87 Wörter
- `q_mikoto_a_georgie` — 71-q-mikoto.js · ~89 Wörter
- `q_mikoto_a_baylee` — 71-q-mikoto.js · ~62 Wörter
- `q_mikoto_a_dex` — 71-q-mikoto.js · ~89 Wörter
- `q_mikoto_bring` — 71-q-mikoto.js:265 · ~423 Wörter
- `q_mikoto_check` — 71-q-mikoto.js:278 · ~77 Wörter

**Auslöser:**
- aufgerufen von `talkw_marit_post_placement` in Freetime marit
- aufgerufen von `talkw_marit_evening1` in Freetime marit
- aufgerufen von `talkw_marit_day2` in Freetime marit
- aufgerufen von `talkw_marit_day2@main_gate` in Freetime marit
- aufgerufen von `talkw_marit_day2@cafeteria` in Freetime marit
- aufgerufen von `talkw_marit_day2@broadcast_studio` in Freetime marit
- aufgerufen von `talkw_marit_classes` in Freetime marit
- aufgerufen von `talkw_marit_club_fair` in Freetime marit
- aufgerufen von `talkw_marit_bonfire` in Freetime marit
- aufgerufen von `talkw_marit_town` in Freetime marit
- aufgerufen von `talkw_marit_beach` in Freetime marit
- aufgerufen von `talkw_marit_week2` in Freetime marit
- aufgerufen von `talkw_marit_tod` in Freetime marit
- aufgerufen von `talkw_eve_marit_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_marit_evening1` in Freetime eve
- aufgerufen von `talkw_eve_marit_day2` in Freetime eve
- aufgerufen von `talkw_eve_marit_classes` in Freetime eve
- aufgerufen von `talkw_eve_marit_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_marit_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_marit_town` in Freetime eve
- aufgerufen von `talkw_eve_marit_beach` in Freetime eve
- aufgerufen von `talkw_eve_marit_week2` in Freetime eve
- aufgerufen von `talkw_eve_marit_tod` in Freetime eve
- aufgerufen von `talkw_magnus_post_placement` in Freetime magnus
- aufgerufen von `talkw_magnus_evening1` in Freetime magnus
- … und 284 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_mikoto_check` Auswahl
  - „"I think that's enough, Mikoto. Look what you've got."“
  - „"A few more first."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- setname_ask marit (`q_mikoto_a_marit`)
- Rowan erfährt marit_x_set_choir („Her favorite card is Harpyformer Choir, 'a chorus: nobody in it is the lead'. Her name fo…“) (`q_mikoto_a_marit`)
- Affection marit +1 (Played along with the set name) (`q_mikoto_a_marit`)
- setname_ask magnus (`q_mikoto_a_magnus`)
- Rowan erfährt magnus_x_set_hammer („Favorite card: Sacred Hammer of the Volcano. He has a sheet on set names: three words or …“) (`q_mikoto_a_magnus`)
- Affection magnus +1 (Asked for the sheet) (`q_mikoto_a_magnus`)
- setname_ask noor (`q_mikoto_a_noor`)
- Rowan erfährt noor_x_set_rules („Her rules for a set name: three words at most and no colon ('a colon is a name that could…“) (`q_mikoto_a_noor`)
- Affection noor +1 (Asked for the rules) (`q_mikoto_a_noor`)
- setname_ask trixie (`q_mikoto_a_trixie`)
- Rowan erfährt trixie_x_set_hive („Favorite card: Golden Ankh ('like a bee coming home last thing'). Her name for a set that…“) (`q_mikoto_a_trixie`)
- Affection trixie +1 (Asked about her card for Mikoto) (`q_mikoto_a_trixie`)
- setname_ask nathan (`q_mikoto_a_nathan`)
- Rowan erfährt nathan_x_set_choir („He has four Harpyformer Choirs and was sure they came from the very first boxed set; they…“) (`q_mikoto_a_nathan`)
- Affection nathan +1 (Asked for his name for the set) (`q_mikoto_a_nathan`)
- setname_ask eberhart (`q_mikoto_a_eberhart`)
- Rowan erfährt eberhart_x_set_shield („Favorite card: Shield of Death. In one sentence: the set name should be true, and short e…“) (`q_mikoto_a_eberhart`)
- Affection eberhart +1 (Asked one exact question) (`q_mikoto_a_eberhart`)
- setname_ask livvie (`q_mikoto_a_livvie`)
- Rowan erfährt livvie_x_set_greed („Favorite card: Potion of Greed, about four SC a copy at Dex's. On set names: easy to say …“) (`q_mikoto_a_livvie`)
- Affection livvie +1 (Asked her the price of it) (`q_mikoto_a_livvie`)
- setname_ask wren (`q_mikoto_a_wren`)
- Rowan erfährt wren_x_set_question („Favorite card: Create Illusion ('honest about being borrowed'). Her advice on the set nam…“) (`q_mikoto_a_wren`)
- Affection wren +1 (Brought her a good question) (`q_mikoto_a_wren`)
- setname_ask hedda (`q_mikoto_a_hedda`)
- Rowan erfährt hedda_x_set_druid („Favorite card: Elven Druid ('nobody gets left in the box'). The set should be named after…“) (`q_mikoto_a_hedda`)
- Affection hedda +1 (Asked who the set is for) (`q_mikoto_a_hedda`)
- setname_ask junho (`q_mikoto_a_junho`)
- Rowan erfährt junho_x_set_gnome („Favorite card: Inconspicuous Lawn Gnome, 'a very small card that fits every gap'. A set n…“) (`q_mikoto_a_junho`)
- Affection junho +1 (Asked for the specification) (`q_mikoto_a_junho`)
- setname_ask georgie (`q_mikoto_a_georgie`)
- Rowan erfährt georgie_x_set_egg („Favorite card: Shimmering Dragonegg, 'what you play when you have nothing. Then you have …“) (`q_mikoto_a_georgie`)
- Affection georgie +1 (Asked about her card) (`q_mikoto_a_georgie`)
- setname_ask baylee (`q_mikoto_a_baylee`)
- Rowan erfährt baylee_x_set_herd („Favorite card: Gigantisaur Triceras ('Frill's wrong on the art. Good animal, though.'). H…“) (`q_mikoto_a_baylee`)
- Affection baylee +1 (Waited for the answer) (`q_mikoto_a_baylee`)
- setname_ask dex (`q_mikoto_a_dex`)
- Rowan erfährt dex_x_set_kitchen („Favorite card: Steam Dwarf Miner ('nothing goes to waste'). Half the cards in his glass c…“) (`q_mikoto_a_dex`)
- Affection dex +1 (Asked for the kid) (`q_mikoto_a_dex`)
- setname_bring  (`q_mikoto_bring`)
- mikoto erfährt von Rowan marit_x_set_choir („Her favorite card is Harpyformer Choir, 'a chorus: nobody in it is the lead'. Her name fo…“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)
- mikoto erfährt von Rowan magnus_x_set_hammer („Favorite card: Sacred Hammer of the Volcano. He has a sheet on set names: three words or …“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)
- mikoto erfährt von Rowan noor_x_set_rules („Her rules for a set name: three words at most and no colon ('a colon is a name that could…“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)
- mikoto erfährt von Rowan trixie_x_set_hive („Favorite card: Golden Ankh ('like a bee coming home last thing'). Her name for a set that…“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)
- mikoto erfährt von Rowan nathan_x_set_choir („He has four Harpyformer Choirs and was sure they came from the very first boxed set; they…“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)
- mikoto erfährt von Rowan eberhart_x_set_shield („Favorite card: Shield of Death. In one sentence: the set name should be true, and short e…“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)
- mikoto erfährt von Rowan livvie_x_set_greed („Favorite card: Potion of Greed, about four SC a copy at Dex's. On set names: easy to say …“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)
- mikoto erfährt von Rowan wren_x_set_question („Favorite card: Create Illusion ('honest about being borrowed'). Her advice on the set nam…“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)
- mikoto erfährt von Rowan hedda_x_set_druid („Favorite card: Elven Druid ('nobody gets left in the box'). The set should be named after…“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)
- mikoto erfährt von Rowan junho_x_set_gnome („Favorite card: Inconspicuous Lawn Gnome, 'a very small card that fits every gap'. A set n…“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)
- mikoto erfährt von Rowan georgie_x_set_egg („Favorite card: Shimmering Dragonegg, 'what you play when you have nothing. Then you have …“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)
- mikoto erfährt von Rowan baylee_x_set_herd („Favorite card: Gigantisaur Triceras ('Frill's wrong on the art. Good animal, though.'). H…“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)
- mikoto erfährt von Rowan dex_x_set_kitchen („Favorite card: Steam Dwarf Miner ('nothing goes to waste'). Half the cards in his glass c…“) — wenn SN.brought(s).indexOf(id) >= 0 (`q_mikoto_bring`)

**Figuren (Anzahl Redezeilen):** mikoto (23), marit (3), magnus (3), noor (3), trixie (3), nathan (3), wren (3), hedda (3), junho (3), dex (3), livvie (2), georgie (2), baylee (2), eberhart (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
