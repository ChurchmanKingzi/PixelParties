---
id: lunch_3_tables
title: Die vier Mittagstische am Mittwoch
day: 3
time: "11:15"
block: Mittag
strand: frame
duty: branch
thread: weekday
covers: [lt3_nathan, lt3_love, lt3_commons, lt3_far]
status: ok
---

# Die vier Mittagstische am Mittwoch

## Kurzfassung
Je nach Platz erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan und Baylee gibt es ein Gericht-Turnier und das Versprechen, alles vom Feuer zu erzählen. Am Fenstertisch von Bungalow 3 schneidet Livvie Sitzmatten für die Bonfire Pit zu und Rana lehnt Kreise ab. Bei Sammy, Tobias und Dmitri geht es um Sammys Eröffnungssatz, den Mantel und Dmitris Tee. Am Rare-Hall-Tisch füttert Rafa, Cas sagt seinen Namensaufruf nach, und Mikoto schreibt zwei Listen.

## Festgelegt
- **`lt3_nathan`:**
  - Nathans „Mess Bracket“ (acht Gerichte, drei Runden). Rowan wählt Fish Pie, Chef's Gamble oder „Whichever one doesn't need a bracket“ (Nathan +1 bei den ersten beiden; Baylee: „Pie's fine.“).
  - Nathan hat keine Geheimnisse mehr („I've told every one I ever had to somebody inside an hour.“, `nathan_x_no_secrets_left`) und ist nicht zu Truth or Dare eingeladen (er hat die Karte von Tobias abgeschrieben und tut fast gleichgültig). Er lässt sich versprechen: „Every word. Tomorrow at lunch.“ → Flag `lt3_nathan_promise` (Nathan +1); Gegenwahl „Depends what's said.“
  - Baylee wickelt die Hälfte seines Essens für Branden ein (`baylee_x_saves_lunch`; Baylee +1, wenn Rowan fragt oder sein Brötchen dazulegt).
- **`lt3_love`** (Tag 3 noch keine Kandidatin; Bungalow 3):
  - Livvie schneidet vierzehn nummerierte Sitzmatten aus Wachstuch (dreizehn nach Fionas Zahl und eine Reserve; `livvie_x_sit_upon`), verleiht sie gratis („Repeat business.“). Rowan bekommt Nummer sieben.
  - Inya geht hin; Rana geht nicht („I don't do circles.“). Wahl: „Come anyway.“ (`lt3_rana_pushed`) oder „Fair enough.“ (Rana +1). Beide setzen `rana_x_no_circles`.
- **`lt3_commons`** (Bungalow 6):
  - Sammy übt Satz Nr. 41 („The fire remembers what the mouth forgets.“, `sammy_x_fire_line`; Sammy +1 bei „Keep it“) und fragt, ob der Mantel zu viel ist („The coat's part of the fire.“, Sammy +1).
  - Tobias (Saltgate) wacht über die Ausgänge; Dmitri schiebt Rowan einen Tee zu (trinken: Dmitri +1, `dmitri_x_nine_minute_tea`); zum Schluss: „Ten to midnight. Be on your porch.“ (`dmitri_x_porch_after_fire`).
- **`lt3_far`** (Rare Hall):
  - Rafa stellt einen zweiten Teller hin („You counted the coins in your pocket.“). Annehmen → Flag `lt3_rafa_plate`, Rafa +1; ablehnen → er sagt „You can wash up Friday.“ (`rafa_x_second_plate`).
  - Cas kommentiert den Namensaufruf, mit dem leisen „…here“; wer Lore besucht hat (`umb_lore_attended`), kann es loben (Cas +1, `cas_x_quiet_here`).
  - Junho: „A proposed adjustment: salt.“ Mikotos Liste der Pannen am Feuer und seine kleine Liste der netten Dinge; Rowan ergänzt eine (Mikoto +1, `mikoto_x_nice_list`). Eloise: Mittwoch ist „a gray-yellow“.
- Alle vier enden ohne Ortswechsel; `lunch_3` führt die gemeinsame Ausleitung.

## Ton
Vier Tischszenen mit je einem eigenen Witz und einer stilleren Stelle (Branden-Parcel, Rana, Sammys Mantel, Cas' „here“).

## Offene Fäden
- `lt3_nathan_promise` wird in `lt4_nathan` eingelöst (Rowan hält die Feuerregel oder bricht sie).
- Rafas „wash up Friday“ ist nur eine Redewendung; kein Folgetermin.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~1933 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lt3_nathan` — 46g-lunch.js:69 · ~533 Wörter
- `lt3_love` — 46g-lunch.js:93 · ~368 Wörter
- `lt3_commons` — 46g-lunch.js:116 · ~450 Wörter
- `lt3_far` — 46g-lunch.js:141 · ~582 Wörter

**Auslöser:**
- aufgerufen von `lunch_3` in `lunch_3` (Tag 3, „Mittagessen in der Mess (Mittwoch)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_lore_attended` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“)

**Entscheidungen des Spielers:**
- `lt3_nathan` Auswahl
  - „Vote for the fish pie.“ → Affection nathan +1 (Cast the deciding vote)
  - „Vote for the Chef's Gamble.“ → Affection nathan +1 (Cast the deciding vote)
  - „"Whichever one doesn't need a bracket."“
- `lt3_nathan` Auswahl
  - „"Every word. Tomorrow at lunch."“ → +lt3_nathan_promise; Affection nathan +1 (Promised him the whole story)
  - „"Depends what's said."“
- `lt3_nathan` Auswahl
  - „Ask who it's for.“ → Rowan erfährt baylee_x_saves_lunch („He wraps half his lunch in a napkin for Branden, who skips meals to play cards.“); Affection baylee +1 (Asked, and meant it)
  - „Slide him your own roll for the parcel.“ → Rowan erfährt baylee_x_saves_lunch („He wraps half his lunch in a napkin for Branden, who skips meals to play cards.“); Affection baylee +1 (Added to the parcel)
  - „Say nothing and let him.“
- `lt3_love` Auswahl
  - „"I'm going."“
  - „"I'm thinking about it."“
- `lt3_love` Auswahl
  - „"Come anyway. Nobody has to say a word."“ → +lt3_rana_pushed; Rowan erfährt rana_x_no_circles („She does not go to circles, 'people looking at each other in a ring on purpose', and said…“)
  - „"Fair enough."“ → Affection rana +1 (Took her no as an answer); Rowan erfährt rana_x_no_circles („She does not go to circles, 'people looking at each other in a ring on purpose', and said…“)
- `lt3_commons` Auswahl
  - „"Keep it. It's a good opener."“ → Affection sammy +1 (Said the line landed); Rowan erfährt sammy_x_fire_line („He rehearsed an opening line for Truth or Dare at lunch, number forty-one, and asked Rowa…“)
  - „"Maybe save it for when somebody's actually scared."“ → Rowan erfährt sammy_x_fire_line („He rehearsed an opening line for Truth or Dare at lunch, number forty-one, and asked Rowa…“)
- `lt3_commons` Auswahl
  - „"The coat's part of the fire."“ → Affection sammy +1 (Stood up for the coat)
  - „"You'll cook in it. Take it off for an hour."“
- `lt3_commons` Auswahl
  - „Drink it.“ → Affection dmitri +1 (Drank the tea); Rowan erfährt dmitri_x_nine_minute_tea („His thermos tea is brewed for nine minutes and strong enough to stand a spoon in; he slid…“)
  - „Push it back politely.“
- `lt3_far` Auswahl
  - „Take both.“ → +lt3_rafa_plate; Affection rafa +1 (Let him feed him); Rowan erfährt rafa_x_second_plate („He puts a second plate in front of anyone he has seen counting coins on the way to the ti…“)
  - „"I'm fine. Honestly."“ → Rowan erfährt rafa_x_second_plate („He puts a second plate in front of anyone he has seen counting coins on the way to the ti…“)
- `lt3_far` Auswahl [wenn F(s, "umb_lore_attended")]
  - „"Both halves sounded good."“ → Rowan erfährt cas_x_quiet_here („After his announcer's roll-call answer in Lore he adds a small, quiet 'here', and he know…“); Affection cas +1 (Liked the quiet half)
  - „Keep your head in your tray.“
- `lt3_far` Auswahl
  - „Add a third nice thing.“ → Rowan erfährt mikoto_x_nice_list („The back of his notebook is a 'nice list' of things that went well, in ink, with a page f…“); Affection mikoto +1 (Added to the nice list)
  - „"Nineteen's wrong. Nineteen's the nice list."“ → Rowan erfährt mikoto_x_nice_list („The back of his notebook is a 'nice list' of things that went well, in ink, with a page f…“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt nathan_x_no_secrets_left („He says he has no secrets left, because he has told each one to somebody within the hour,…“) (`lt3_nathan`)
- Rowan erfährt livvie_x_sit_upon („She cut fourteen numbered oilcloth sit-upons for the Bonfire Pit, thirteen for the circle…“) (`lt3_love`)
- Rowan erfährt dmitri_x_porch_after_fire („On the night of Fiona's Truth or Dare he told Rowan he would be on his own porch at about…“) (`lt3_commons`)

**Figuren (Anzahl Redezeilen):** nathan (11), sammy (8), inya (6), rana (6), dmitri (6), tobias (5), baylee (4), livvie (4), cas (3), mikoto (3), rafa (3), eloise (2), junho (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `lt3_nathan_promise` → `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“)
- weiß `mikoto_x_nice_list` („The back of his notebook is a 'nice list' of things that went well, i…“) → Freetime mikoto
<!-- GEN:END -->
