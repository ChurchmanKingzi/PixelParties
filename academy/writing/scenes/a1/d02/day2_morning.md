---
id: day2_morning
title: Aufwachen und Pflichtfrühstück bei Mama
day: 2
time: "07:00"
block: Frühstück
strand: spine
duty: mandatory
covers: [day2_morning, day2_breakfast]
status: ok
---

# Aufwachen und Pflichtfrühstück bei Mama

## Kurzfassung
Rowan wacht im Bungalow neben Nathan und Baylee auf; Nathan bittet ihn, auf der Ladder-Tafel nach seiner Zeile zu sehen, weil er es selbst nicht kann. Mamas Glocke holt alle Commons zum Pflichtfrühstück in Bungalow 1. Dort beruhigt Rowan den panischen Nathan auf eine von drei Arten. Danach gehen die Commons gemeinsam den South Walk hinauf zum Quad (Überblendung direkt in `or_board`).

## Festgelegt
**Auf jedem Pfad:**
- Tag 2 ist ein Dienstag. Im Bungalow tickt der Deckenventilator bei jeder vierten Umdrehung. Nathans Bett ist „a landslide of blanket“, Baylees ist schon gemacht: Baylee steht jeden Morgen um halb fünf auf (`baylee_1`).
- Nathan kann seine eigene Ladder-Zeile nicht ansehen und schickt Rowan vor (`nathan_x_cant_look`). Den Tagesplan hat er von Mama: 07:45 die Tafel („It counts from today!“), 09:00 Orientation in der Lecture Hall, 11:00 Touren ab dem Brunnen.
- Mamas Glocke: einmal, aus Messing, „with twelve years of authority behind it“, also ist Odalys seit zwölf Jahren Hausmutter. Frühstück ist Hausregel und Pflicht („BREAKFAST! Nobody skips it!“). Ort ist die Küche in Bungalow 1 (`commons_kitchen`).
- Essen: Kaffee, gebratene Kochbananen, schwarze Bohnen, Rührei aus einer Pfanne „the size of a car tire“, warmes Brot, Honig („Old bees. They don't do names.“).
- Am Tisch sitzen alle Commons-First-Years außer Viktor und Dmitri. Freddie ist nicht da, sie gehört zum Tower. Viktor ist „out before the sun, again. Up a mountain“; für ihn steht ein Teller unter dem Geschirrtuch. Nathan: „He said there's a path past the waterfall!“
- Dmitris Becher steht umgedreht. Er kommt um 07:20 in seiner gestreiften Decke („I've come to investigate the rumor.“ … „Confirmed. It's bright, and everyone's loud.“). Alle am Tisch bezeugen `dmitri_x_no_mornings`.
- Figurenmomente:
  - Hedda fragt, ob die Eier vom Hof oder aus der Fabrik kommen, und isst dann alle.
  - Trixie will wissen, wie die Bienen heißen.
  - Ed fragt, was im schlimmsten Fall bei einer niedrigen Zeile passiert. Odalys: „He climbs.“ Ed schreibt es auf und unterstreicht es doppelt.
  - Inya baut eine Mauer aus Toast, ihr Knie wippt („Rabbits don't get nervous. They get ready.“).
  - Livvie behauptet, schon gegessen zu haben. Mama legt ihr zwei Eier hin, und der Teller ist leer (`livvie_7`).
  - Maisie sucht ihren Schraubenschlüssel; Tomi gibt ihn zurück, „free of charge, this once“.
  - Fiona: „Today something ends. … Breakfast, mostly.“
  - Leona liest einen Krimi (der Täter steht auf Seite vierzig), Sammy beugt sich vor und gibt vor, das Buch zu kennen.
  - Tobias isst seinen Teller von links nach rechts und dann Freyas Kruste (`tobias_x_counts_meals`).
  - Freya: Frühstück bei Tageslicht ist bei ihr daheim ein Feiertag.
  - Rana sitzt mit einem Notizzettel am Ende der Bank („Some of us want to see it before it sees us.“) und geht allein voraus.
- Tomi verkauft Nathan die erste Hälfte eines Gerüchts über „that old house up on the ridge, behind the library“: seit Jahren zu, jetzt eingerüstet, „a whole class went up there one night and never came down“. Die zweite Hälfte kostet eine Münze; Nathan zahlt, versteht aber hinterher nichts. Odalys: „Tomi. Not at my table.“
- Baylee schiebt Rowan wortlos einen Becher Kaffee hin, Henkel zu ihm gedreht (`baylee_x_leaves_coffee`).
- Hausregel um 07:26 (`odalys_x_house_rules`): „Up the hill, all of you, together, as one house! Nobody wanders off, and nobody looks at that board alone.“
- Der Weg führt über den South Walk an den Werkstätten vorbei. Rana ist weit vorn, Dmitri weit hinten („I'll follow at the speed of coffee“). Vor der Tafel gibt es kein freies Laufen. Flags `pp_day2_note`, `d2_breakfast_done`.

**Wahl** bei Nathans Angst („What if I'm a hundred and forty-FOUR“), ohne Flags:
- „Then the only way is up.“ → Nathan +1. Ed hat „ONLY UP“ schon mitgeschrieben.
- „Eat your eggs. The board can wait ten minutes.“ → Odalys +1 („This one listens.“).
- Schweigend Kaffee trinken → Baylee +1 („Good coffee.“ / „Yup.“).

## Ton
Ein warmer, lauter Morgen am langen Tisch, als Ensemble-Komödie: Jede Figur bekommt einen kurzen Charakter-Beat. Odalys trägt die Szene im Kommandoton, Nathans Nervosität vor der Tafel ist der rote Faden.

## Offene Fäden
- Tomis Umbra-Gerücht: Die zweite Hälfte bleibt ungesagt. Nathan greift es auf der Tour wieder auf (`or_umbra`), es führt in Arc 1.
- Viktors frühe Ausflüge und der Pfad hinter dem Wasserfall.
- Baylees Kaffeebecher als wiederkehrende Geste.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1071 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `day2_morning` — 46-day2-breakfast.js:31 · ~169 Wörter
- `day2_breakfast` — 46-day2-breakfast.js:52 · ~902 Wörter

**Auslöser:**
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `day2_breakfast` Auswahl
  - „"Then the only way is up."“ → Affection nathan +1 (Cheered him up before the board)
  - „"Eat your eggs. The board can wait ten minutes."“ → Affection odalys +1 (Backed up the house rule)
  - „Say nothing. Drink the coffee.“ → Affection baylee +1 (Shared a quiet coffee)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +pp_day2_note (`day2_morning`)
- Rowan erfährt baylee_1 („He gets up at half past four every morning because he never learned how not to.“) (`day2_morning`)
- Rowan erfährt nathan_x_cant_look („He cannot bear to look at his own ladder position and sends Rowan to look for him.“) (`day2_morning`)
- +d2_breakfast_done (`day2_breakfast`)
- Rowan erfährt livvie_7 („She says she has already eaten far more often than she has.“) (`day2_breakfast`)
- Rowan erfährt tobias_x_counts_meals („He eats like someone who has learned to count meals.“) (`day2_breakfast`)
- Rowan und 17 Anwesende bezeugen dmitri_x_no_mornings („He claims never to have seen a morning: "Morning is a rumor."“) (`day2_breakfast`)
- Rowan erfährt baylee_x_leaves_coffee („Some mornings he leaves a mug of coffee on Rowan's trunk, never by accident.“) (`day2_breakfast`)
- Rowan erfährt odalys_x_house_rules („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet from ten, and if you …“) (`day2_breakfast`)

**Figuren (Anzahl Redezeilen):** odalys (11), nathan (8), tomi (4), dmitri (3), baylee (2), hedda (2), maisie (2), trixie (2), ed (1), fiona (1), freya (1), inya (1), leona (1), rana (1), sammy (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `pp_day2_note` → `sleep` (täglich, „Schlafen und Aufwachen“), `night_rest` (täglich, „Das Nachtstück (Schlaf, Traum, halbes Aufwachen)“), Logik in 46d-wake.js, Logik in 60-hookup-haunting.js
- weiß `baylee_1` („He gets up at half past four every morning because he never learned h…“) → Freetime baylee
- weiß `odalys_x_house_rules` („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet f…“) → `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“)
<!-- GEN:END -->
