---
id: lunch_5_tables
title: Die Mittagstische am Freitag
day: 5
time: "11:15"
block: Mittag
strand: frame
duty: branch
thread: weekday
covers: [lt5_nathan, lt5_love, lt5_love_inya, lt5_love_fiona, lt5_love_marit, lt5_love_pippa, lt5_love_ask, lt5_love_none, lt5_commons, lt5_far]
status: ok
---

# Die Mittagstische am Freitag

## Kurzfassung
Bei Nathan und Baylee geht es um die Hausaufgabe (eine Karte fragen, warum man sie liebt) und um Baylees Unbehagen am Wasser. Bei der Partnerin des Mixers (oder ohne Route bei der Girlande von Bungalow 3) bekommt Rowan eine kleine Vorschau auf das Date. Bei Tomi, Ed und Viktor geht es um die Planke. Der Ausschuss aus Rare und Tower bastelt an den Regeln des Abends.

## Festgelegt
- **`lt5_nathan`:** Nathans lauteste Karte, Baylees Gigantisaur mit den „richtigen“ Armen (`baylee_x_card_arms`). Rowan antwortet auf die Frage, warum er eine Karte liebt (Baylee +1 für „one small thing, exactly“, Nathan +1 für „nearly lost me a game“). Mit `lt4_branden_message`: Baylee berichtet von Brandens Notiz. Baylee: „Fire's near the water.“ Mit `KNOWS(baylee_5)` kann Rowan anbieten, zwischen ihm und dem Wasser zu stehen (Baylee +1, `baylee_x_water_at_night`).
- **`lt5_commons`** (Bungalow 5): Tomi führt ein Buch auf die Planke („number of wins in a row“, `tomi_x_plank_book`; Tomi +1 bei „friend price“). Viktor zeichnet die Wasserfälle (`viktor_x_falls_measure`, Viktor +1, nur wenn Rowan fragt); mit `umb_design_attended` kennt Rowan den Rahmen. Ed zeigt die Karte mit roten und blauen Stellen (`ed_x_map_colours`, Ed +1). Tomi: „Bring a log. Mama says everybody carries one.“
- **`lt5_far`** (Mixer-Ausschuss): Teobalts Liste (drei Klafter Treibholz, eine Planke, einundvierzig Holzscheite; `teobalt_x_wood_count`). Noors Klausel zur Planke: Rowan wählt fünf (Noor +1, `vars.lt5_noor_clause = 5`), sieben (7) oder gar keine Grenze (0). Flag `lt5_noor_clause` bei fünf und sieben. `noor_x_plank_clause`. Victoria über Lagerfeuer in Romanen, Sunny über die Wasserregel („Knee-deep and no further after dark“), Jun-hos Tanzzählung.
- **`lt5_love_inya`:** Die Serviette mit der Liste; Rana: „Item four's a carrot.“ Livvie legt ein Budget fest. Inya: „After Practicum. Free time starts at two.“ Mit `inya_cocoa_owed`: „You owe me cocoa.“ Wahl „What do I get to pick?“ (die Antwort: der Snack; Inya +1) oder „I'll be there at two.“ (`rana_x_inya_practice`).
- **`lt5_love_fiona`:** Maisie hat die Streichhölzer versteckt, Leona nennt die Dämmerung um 18:49. Rowan: „My shirt will survive smoke.“ oder „I'm looking forward to it.“ (Fiona +1 bei beidem).
- **`lt5_love_marit`:** Marit probt am Teller; Rafa füttert sie (`rafa_x_feeds_marit`). Rowan verspricht 14:30 im Little Theater (Marit +1) oder fragt nach seiner Zeile (Marit +1).
- **`lt5_love_pippa`:** Pippa ist ruhig, Victoria nervös: Sie zeichnet auf eine Serviette ihren eigenen Weg ans Feuer (`victoria_x_gave_map`); auf der Rückseite steht Pippas Weg zu den Tide Pools. Rowan: „Quarter past four. I'll carry the reflector.“ oder „Is it the light, or the pictures?“ (Pippa +1 bei beidem).
- **`lt5_love_ask`:** Falls die Kandidatin noch gar nicht gefragt hat, trifft sie Rowan hier; danach `{ scene: "mixer_ask" }`.
- **`lt5_love_none`** (Bungalow 3): Livvies Girlande (einundachtzig Streifen, `livvie_x_garland_strips`); Rowan lädt Rana ans Feuer ein (Rana +1) oder lässt es offen.

## Ton
Nervöse Zärtlichkeit an den Partnertischen, trockener Humor an den übrigen.

## Offene Fäden
- keine (`vars.lt5_noor_clause` liest der Abend: Noor sagt ihre Klausel an der Planke mit der gewählten Zahl, `CLAUSE()` in `52-bonfire.js`)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (10, zusammen ~2827 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lt5_nathan` — 46g-lunch.js:392 · ~421 Wörter
- `lt5_love` — 46g-lunch.js:453 · ~0 Wörter
- `lt5_love_inya` — 46g-lunch.js:462 · ~291 Wörter
- `lt5_love_fiona` — 46g-lunch.js:476 · ~245 Wörter
- `lt5_love_marit` — 46g-lunch.js:488 · ~245 Wörter
- `lt5_love_pippa` — 46g-lunch.js:500 · ~356 Wörter
- `lt5_love_ask` — 46g-lunch.js:513 · ~75 Wörter
- `lt5_love_none` — 46g-lunch.js:518 · ~265 Wörter
- `lt5_commons` — 46g-lunch.js:417 · ~477 Wörter
- `lt5_far` — 46g-lunch.js:433 · ~452 Wörter

**Auslöser:**
- aufgerufen von `lunch_5` in `lunch_5` (Tag 5, „Mittagessen in der Mess (Freitag)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `lt4_branden_message` ← `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) [Option „"I'll tell Baylee."“]
- weiß `baylee_5` („He cannot swim and has never seen the ocean before the ferry.“) ← `meet_baylee` (Tag 1, „Baylee – Gespräche an der Reling und im Bungalow“) [wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge" …]; Freetime baylee [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"First time see…]; Freetime baylee [wenn nicht !!s.flags[k] › Option „"You can't swim?"“ › wenn !f(s)]; Freetime baylee [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn f.ever…]; +2
- `inya_cocoa_owed` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"Go and put your hand in the sea. Out past…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"Pass. You win. I'll buy the cocoa."“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_na…]
- `umb_design_attended` ← `umb_design_class` (Tag 5, „Card Design mit Mr. Kaboom“)

**Entscheidungen des Spielers:**
- `lt5_nathan` Auswahl
  - „A card that does one small thing, exactly.“ → Affection baylee +1 (Gave an honest answer)
  - „The one that nearly lost me a game.“ → Affection nathan +1 (Told the truth about a hard card)
  - „"I haven't got one yet."“
- `lt5_nathan` Auswahl [wenn KNOWS(s, "baylee_5")]
  - „"I'll stay between you and the water."“ → Affection baylee +1 (Offered to stand by him); Rowan erfährt baylee_x_water_at_night („He is uneasy about the Commons bonfire because it is built near the water; fire does not …“)
  - „"You'll be fine. It's a beach."“
- `lt5_nathan` Auswahl [wenn !KNOWS(s, "baylee_5")]
  - „"Then we'll sit on the dry side."“
  - „"What about the fire?"“ → Rowan erfährt baylee_x_water_at_night („He is uneasy about the Commons bonfire because it is built near the water; fire does not …“)
- `lt5_love_inya` Auswahl [über lt5_love › wenn ROUTE(s) === id]
  - „"What do I get to pick?"“ → Affection inya +1 (Accepted the rules)
  - „"I'll be there at two."“
- `lt5_love_fiona` Auswahl [über lt5_love › wenn ROUTE(s) === id]
  - „"My shirt will survive smoke."“ → Affection fiona +1 (Took her smoke instruction seriously)
  - „"I'm looking forward to it. Really."“ → Affection fiona +1 (Said it plainly)
- `lt5_love_marit` Auswahl [über lt5_love › wenn ROUTE(s) === id]
  - „"I'll be on time."“ → Affection marit +1 (Promised to be on time)
  - „"What do I say, in the scene?"“ → Affection marit +1 (Asked about the line)
- `lt5_love_pippa` Auswahl [über lt5_love › wenn ROUTE(s) === id]
  - „"Quarter past four. I'll carry the reflector."“ → Affection pippa +1 (Said yes to the reflector)
  - „"Is it the light, or the pictures?"“ → Affection pippa +1 (Asked the real question)
- `lt5_love_none` Auswahl [über lt5_love › wenn !ROUTE(s) && !ASK(s)]
  - „"I'm going. I'd like you to come."“ → Affection rana +1 (Asked her to the fire)
  - „"Probably. Depends how the day goes."“
- `lt5_commons` Auswahl
  - „Put your name on a line, not money.“ → Affection tomi +1 (Took the friend price); Rowan erfährt tomi_x_plank_book („He keeps a book on how many games in a row the plank holder wins at the mixer, on wins an…“)
  - „"Take the book off the plank. Games should just be games."“ → Rowan erfährt tomi_x_plank_book („He keeps a book on how many games in a row the plank holder wins at the mixer, on wins an…“)
- `lt5_commons` Auswahl
  - „Ask Viktor about the drawing.“ → Rowan erfährt viktor_x_falls_measure („He drew the waterfall three hundred meters from where Mr. Kaboom put it and says the fall…“); Affection viktor +1 (Asked about the drawing)
  - „Ask Ed about the map.“ → Rowan erfährt ed_x_map_colours („On his hand-drawn island map red marks a fence, blue a place he has been, and purple a pl…“); Affection ed +1 (Looked at the map)
  - „Eat. Let them get on with it.“
- `lt5_far` Auswahl
  - „"Five."“ → +lt5_noor_clause; Affection noor +1 (Helped with the plank clause); Rowan erfährt noor_x_plank_clause („She is drafting a clause for the mixer's winner-stays plank that caps consecutive wins; R…“)
  - „"Seven. Let people have a run."“ → +lt5_noor_clause; Rowan erfährt noor_x_plank_clause („She is drafting a clause for the mixer's winner-stays plank that caps consecutive wins; R…“)
  - „"No cap. Goodwill's the whole point."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt baylee_x_card_arms („His favorite card is a Gigantisaur whose arms are drawn nearly right, which is why he lik…“) (`lt5_nathan`)
- Rowan erfährt rana_x_inya_practice („She knows Inya has been in the Practicum rooms at six every morning since Tuesday, and sa…“) — über lt5_love › wenn ROUTE(s) === id (`lt5_love_inya`)
- Rowan erfährt rafa_x_feeds_marit („He sits across from Marit before a performance and does not leave until she has eaten.“) — über lt5_love › wenn ROUTE(s) === id (`lt5_love_marit`)
- Rowan erfährt victoria_x_gave_map („She drew her own way to the bonfire on a napkin, and Pippa's way to the Tide Pools on the…“) — über lt5_love › wenn ROUTE(s) === id (`lt5_love_pippa`)
- Rowan erfährt livvie_x_garland_strips („She cut the crepe-paper garland for the Friday bonfire herself, in eighty-one strips, and…“) — über lt5_love › wenn !ROUTE(s) && !ASK(s) (`lt5_love_none`)
- Rowan erfährt teobalt_x_wood_count („His list for the Friday bonfire: three cords of driftwood, one plank and forty-one logs, …“) (`lt5_far`)

**Figuren (Anzahl Redezeilen):** baylee (11), nathan (10), inya (10), rana (7), marit (6), victoria (6), tomi (6), noor (6), pippa (5), livvie (4), fiona (4), rafa (4), ed (4), leona (2), maisie (2), viktor (2), sunny (2), teobalt (2), eloise (1), junho (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `lt5_noor_clause` → Logik in 52-bonfire.js
<!-- GEN:END -->
