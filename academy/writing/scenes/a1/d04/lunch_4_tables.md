---
id: lunch_4_tables
title: Die Mittagstische am Donnerstag
day: 4
time: "11:15"
block: Mittag
strand: frame
duty: branch
thread: weekday
covers: [lt4_nathan, lt4_love, lt4_love_fiona, lt4_love_inya, lt4_love_marit, lt4_love_pippa, lt4_love_none, lt4_commons, lt4_far]
status: ok
---

# Die Mittagstische am Donnerstag

## Kurzfassung
Bei Nathan und Baylee wird die Feuerregel geprüft: Hat Rowan am Vortag „alles“ versprochen, fordert Nathan es ein. Bei der Kandidatin aus Truth or Dare (oder ohne Frage bei Bungalow 4) geht es um Santángels Hauptbuch; am Ende steht die Mixer-Frage. Bei Freya, Hedda und Trixie ist es Heddas Curry-Petition. Am Tower-Ende zählt Anni zwei Spätheimkehrer, und Georgie fragt nach der Flasche.

## Festgelegt
- **`lt4_nathan`:**
  - Mit `tod_attended`: Hat er `lt3_nathan_promise` gesetzt, fordert Nathan das Versprechen ein. Wahl: „What's said at the fire stays at the fire.“ (`rowan_x_kept_fire_rule`, Baylee +1, Nathan +1), nur die lauten Teile erzählen (Nathan +1) oder alles samt Fionas Geheimnis (Flag `lt4_spilled_fire`, Baylee −1; Nathan verspricht zu schweigen).
  - Ohne `tod_attended`: Nathan („You didn't go either!“) will „sein eigenes Feuer“ am Donnerstag.
  - Beide: Baylee erklärt, dass Hühnchen ein Theropode ist (`baylee_x_theropods`; Baylee +1 bei „eating a dinosaur“).
- **`lt4_love`** wählt je nach Kandidatin (`tod_route`):
  - **Fiona:** Hauptbuch mit zwei Spalten („what was spent, what was owed“), Maisie will eine Feder; Fiona geht „to take some air“, Rowan folgt zur Tür; Fiona +1 bei der ersten Antwort.
  - **Inya:** Livvie bekommt „einen Grund“, alles aufzuschreiben; Inya zeigt ihre Verlustliste (`inya_3`); Rowan fragt nach der ersten Zeile (Inya +1) oder rät, heute vorn einzutragen; dann schickt Inya Livvie und Rana mit den Tabletts weg.
  - **Marit:** „Tempo and Resource: A Tragedy in Three Currencies“; Rowan gibt der ersten Partie einen Titel (Marit +1) oder rät zur echten Zeile (Marit +1); Marit bringt ihr Tablett über die ganze Mess zurück.
  - **Pippa:** Victoria beobachtet, dass Pippa die Kamera viermal abgesetzt hat; Rowan fragt nach ihrer ersten Zeile oder erinnert an Golden Hour um 17:40 (Pippa +1); Pippa legt die Kamera hin.
  - **Alle vier:** Danach `{ scene: "mixer_ask" }` (42b-romance-route.js). Annehmen setzt `romance_route` und `mixer_date`, Ablehnen `romance_none`; beides setzt `mixer_asked`.
  - **Ohne Kandidatin (`lt4_love_none`, Bungalow 4):** Fionas Hauptbuch, Leonas „Kerze im Fenster“ (nur mit `tod_attended`), Wahl des Hauptbuchs (`lt4_ledger_fiona` / `lt4_ledger_leona` / `lt4_ledger_maisie`, je +1), Fionas Ring-Theorie (`fiona_x_ring_theory`).
- **`lt4_commons`** (Bungalow 2): Heddas Curry-Petition (unterschreiben: Hedda +1, `hedda_x_curry_petition`; probieren: Freya +1; Koch fragen), Freyas Urteil („Tuesday's fish“, `freya_x_curry_verdict`), mit `tod_attended` Freya über ihren Sprung („I know colder.“, `freya_x_january_bay`, Freya +1). Trixie fragt „Are you all right, though? Properly?“ (Trixie +1 bei der ehrlichen Antwort).
- **`lt4_far`** (Tower-Ende):
  - Anni zählt zwei, die um zehn nach Mitternacht durch das Tor kamen („I am not noting it. I am telling you.“, `anni_x_midnight_count`).
  - Jessica und Ashton; mit `tod_attended`: „The bottle … is the only guest who has kept quiet about it.“, mit `tod_bottle_named` stattdessen „Bertrand … is a terrible gossip.“
  - Georgie fragt, ob eine Flasche auf Sand fair zieht (`georgie_x_bottle_odds`; Georgie +1) oder Rowan beruft sich auf die Feuerregel.
  - Branden fordert in einer Notiz Revanche von Baylee: „I'll tell Baylee.“ → Flag `lt4_branden_message`, Branden +1; oder „Maybe eat something first.“

## Ton
Alle Tische haben eine Pointe und eine leise Stelle (Nathans Schweigen, Fionas Kerze, Inyas Verlustliste, Georgies Frage).

## Offene Fäden
- `lt4_branden_message` wird in `lt5_nathan` aufgegriffen (Baylee: „Branden left a note again.“).
- `lt4_spilled_fire`: Rowan hat Fionas Geheimnis an Nathan weitergegeben. Folgen in späteren Szenen offen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (9, zusammen ~3404 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lt4_nathan` — 46g-lunch.js:197 · ~638 Wörter
- `lt4_love` — 46g-lunch.js:227 · ~0 Wörter
- `lt4_love_fiona` — 46g-lunch.js:235 · ~319 Wörter
- `lt4_love_inya` — 46g-lunch.js:251 · ~329 Wörter
- `lt4_love_marit` — 46g-lunch.js:266 · ~307 Wörter
- `lt4_love_pippa` — 46g-lunch.js:282 · ~378 Wörter
- `lt4_love_none` — 46g-lunch.js:297 · ~293 Wörter
- `lt4_commons` — 46g-lunch.js:311 · ~518 Wörter
- `lt4_far` — 46g-lunch.js:333 · ~622 Wörter

**Auslöser:**
- aufgerufen von `lunch_4` in `lunch_4` (Tag 4, „Mittagessen in der Mess (Donnerstag)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf4_fiona_blurted` ← `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) [wenn !!tod_attended › Option „"So you miss home. Anyone else ever tol…]
- `lt3_nathan_promise` ← `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) [Option „"Every word. Tomorrow at lunch."“]
- `tod_pippa_golden_hour` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Pippa.“ › wenn !tod_asked_pippa && !tod_dared_pippa › …]
- `tod_bottle_named` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jess…]

**Entscheidungen des Spielers:**
- `lt4_nathan` Auswahl [wenn !!F(s, "tod_attended")]
  - „"What's said at the fire stays at the fire."“ → nathan erfährt von Rowan rowan_x_kept_fire_rule („At Thursday lunch he told Nathan that what is said at the fire stays at the fire.“); Affection baylee +1 (Kept the rule); Affection nathan +1 (Kept the rule, kindly)
  - „Tell him the loud, public parts: the bottle, the sea, the megaphone.“ → Affection nathan +1 (Told the funny parts and kept the rest)
  - „Tell him everything. Including Fiona's secret.“ → +lt4_spilled_fire; Affection baylee -1 (Passed on what was said at the fire)
- `lt4_nathan` Auswahl
  - „"So we're eating a dinosaur."“ → Affection baylee +1 (Took the dinosaur seriously)
  - „"Does it taste like a dinosaur?"“
- `lt4_love_fiona` Auswahl [über lt4_love › wenn ASK(s) === id]
  - „"Two columns, then. That's already better than Santángel's."“ → Affection fiona +1 (Liked her ledger)
  - „Say nothing. Pass her the salt.“
- `lt4_love_inya` Auswahl [über lt4_love › wenn ASK(s) === id]
  - „"What's the first line say?"“ → Affection inya +1 (Asked about the first line)
  - „"Put today in the front, not the back."“
- `lt4_love_marit` Auswahl [über lt4_love › wenn ASK(s) === id]
  - „"Put the first one down as 'Debut.'"“ → Affection marit +1 (Gave her the title)
  - „"Your first line should be the real one."“ → Affection marit +1 (Asked for the real one)
- `lt4_love_pippa` Auswahl [über lt4_love › wenn ASK(s) === id]
  - „"What would you put in your first line?"“ → Affection pippa +1 (Asked about her first frame)
  - „Hand Victoria the salt, and let Pippa get to the end of a sentence.“ (nur wenn !F(s, "tod_pippa_golden_hour")) → Affection pippa +1 (Let her finish)
  - „"You've got golden hour at six, haven't you?"“ (nur wenn F(s, "tod_pippa_golden_hour")) → Affection pippa +1 (Remembered golden hour)
- `lt4_love_none` Auswahl [über lt4_love › wenn !ASK(s)]
  - „Pick Fiona's two-column ledger.“ → +lt4_ledger_fiona; Affection fiona +1 (Chose her ledger)
  - „Pick Leona's: date, time, place, who saw.“ → +lt4_ledger_leona; Affection leona +1 (Chose her ledger)
  - „Pick Maisie's: a spring.“ → +lt4_ledger_maisie; Affection maisie +1 (Chose her ledger)
- `lt4_commons` Auswahl
  - „Sign the petition.“ → Affection hedda +1 (Signed on the first ask); Rowan erfährt hedda_x_curry_petition („Her petition of the week asks the Mess to label the Curry of the Day; Rowan signed it as …“)
  - „Taste the curry and report.“ → Affection freya +1 (Confirmed her verdict)
  - „"Why not just ask the cook?"“
- `lt4_commons` Auswahl [wenn !!F(s, "tod_attended")]
  - „"What's colder?"“ → Affection freya +1 (Asked about the cold); Rowan erfährt freya_x_january_bay („The cold she knows is a bay at home in January with the lamp out: four minutes, and then …“)
  - „"Thanks for jumping in. It was the best bit."“
- `lt4_commons` Auswahl
  - „"Tired. But good tired."“ → Affection trixie +1 (Told her honestly)
  - „"Fine."“
- `lt4_far` Auswahl
  - „"It felt fair. It picked who it picked."“ → Rowan erfährt georgie_x_bottle_odds („She worked out that a bottle spun on sand does not land evenly, so a game of Truth or Dar…“); Affection georgie +1 (Answered her question seriously)
  - „"You'd have spotted the favorite in two spins."“ → Rowan erfährt georgie_x_bottle_odds („She worked out that a bottle spun on sand does not land evenly, so a game of Truth or Dar…“); Affection georgie +1 (Believed she'd have solved it)
  - „"What's said at the fire stays at the fire, sorry."“
- `lt4_far` Auswahl
  - „"I'll tell Baylee."“ → +lt4_branden_message; Affection branden +1 (Carried the rematch note)
  - „"Maybe eat something first."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt baylee_x_theropods („He explained at the Mess table that chicken is a theropod, with hollow bones and a wishbo…“) (`lt4_nathan`)
- Rowan erfährt inya_3 („She keeps a tally of every loss in the back of a notebook, with one line on what she shou…“) — über lt4_love › wenn ASK(s) === id (`lt4_love_inya`)
- Rowan erfährt fiona_x_ring_theory („She thinks Professor Santángel turns his finalist's ring when he talks about the second c…“) — über lt4_love › wenn !ASK(s) (`lt4_love_none`)
- Rowan erfährt freya_x_curry_verdict („Her verdict on the Thursday mystery curry: it is Tuesday's fish, which has been to the Or…“) (`lt4_commons`)
- Rowan erfährt anni_x_midnight_count („After the Truth or Dare fire she counted two Tower first-years back through the gate at t…“) (`lt4_far`)

**Figuren (Anzahl Redezeilen):** nathan (16), baylee (9), fiona (7), leona (6), inya (6), marit (6), pippa (6), freya (6), hedda (6), trixie (5), georgie (5), maisie (4), victoria (4), branden (4), rana (3), anni (3), jessica (3), livvie (2), eloise (1), noor (1), ashton (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `inya_3` („She keeps a tally of every loss in the back of a notebook, with one l…“) → `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“), Freetime inya
- `lt4_branden_message` → `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“)
<!-- GEN:END -->
