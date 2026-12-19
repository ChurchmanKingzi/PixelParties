---
id: freddie
kind: profile
---

# Freddie — Profil

> Grundlage: Bibel `cast.CAST.freddie` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Freddie Camara ist das Mädchen, das kopfüber über der Heckreling hängt und einen Rochen bestimmen will, bevor jemand sie bittet, herunterzukommen. Das Meer war zu Hause ihr einziger eigener Ort: ein Haus mit fünf Brüdern, ein Bad, kein Plan, nur Gedränge. Im Wasser war sie die, die schwimmen konnte, und niemand kam hinterher. Auf der Insel zeichnet sie jedes Meerestier als Karte, schwimmt lieber, als dass sie geht, und erzählt allen alles, sodass es nichts mehr zu wagen gibt. Antrieb: entscheiden, was ein Tier *tut*, statt aufzuschreiben, was es getan hat. Darunter, leise: dass einmal jemand am Strand auf sie wartet.

> **Bibel fehlt.** `cast.CAST.freddie` existiert nicht. Ein vollständiger Entwurf in Bibelform liegt außerhalb des Repos (Scratchpad `chars/freddie_cast.json`). Bis er übernommen ist, gelten diese Datei, die `freddie_x_*`-Fakten und der Spieltext.

## Stimme
- **Laut, schnell, mit Ausrufen.** Lautstärke schreibt der Code in GROSSBUCHSTABEN („THREE.“, „NOBODY times me!“, „I can draw UNDERWATER now“), Betonung kursiv („a *ray*“, „a *scrum*“). Höchstens ein Großwort je Box, sonst schreit der Text nur noch.
- **Sie korrigiert sich selbst, fröhlich und sofort.** „I'm going to swim round. It's quicker.“ A pause. „It isn't quicker. I'm going anyway.“ Das Muster ist dreimal verwendet (post_placement, bonfire, Woche 2: „I swam here! Partly!“). Nicht noch einmal wörtlich.
- **Meeresfakten als Beweismittel.** Seestern ohne Gehirn, Knallkrebs, Oktopus mit drei Herzen. Im Teobalt-Strang wird daraus „FACT:“. **Tic (Vorschlag für die Bibel: höchstens einmal je Szene):** ein Meeresfakt mit „FACT:“ davor. Der Oktopus ist verbraucht (Fähre, evening1, bonfire, town); neue Tiere nehmen (Sepia, Seegurke, Krake mit Kokosnuss, Fangschreckenkrebs, Lippfisch).
- **Leute werden zu Meerestieren**, als Kompliment: Rowan ist ein Oktopus, die R3-Gegnerin ein Aal. Neue Zuordnungen sind willkommen, aber nie gemein gemeint.
- **„Five brothers.“** ist ihre Allzweck-Erklärung für Schamlosigkeit und Lautstärke (Fähre zweimal). Sparsam, höchstens einmal je Woche.
- **Anrede für Rowan:** „Jacket man“, wenn er ihre Jacke gehalten hat (`freddie_held_jacket`, `FR_NAME`), sonst „Jacketless!“ (nur Fähre und Insel) und danach „Rowan“. „Wildcard! Vance!“ war einmalig (post_placement). Ab Friend darf „Octopus“ als Kosename kommen.
- **Sie sagt NIE:** „Winifred“ über sich (außer zur Vorstellung, um es zu verbieten); „I'm scared“; etwas Abfälliges über die Commons oder über jemanden, der nicht schwimmen kann; „sorry“ ohne Grund (sie entschuldigt sich selten und dann richtig). Sie erzählt keine fremden Geheimnisse, nur eigene.
- **Leise wird sie nur zweimal:** wenn jemand sie stoppt oder wartet („Nobody ever waited on the beach for me“, `tf_beach`) und wenn jemand gekränkt ist („Not loud, for once“, `tf_race`). Das ist der Kern und darf selten vorkommen.

## Dialogproben
- Begrüßung Stranger: "Hi! Hello! Don't move, there's a goby on your shoe. Gone. You can move."
- Begrüßung Friendly: "Jacket man! I've been underwater since lunch and I've got news. Some of it's about fish."
- Begrüßung Friend: "There you are! I saved you the good rock. It's the flat one. I had to sit on it for an hour, and a crab tried to take it twice."
- Begrüßung Trusted (Akt 1 möglich ab Woche 2): "I looked for you at the water's edge this morning. Not to swim. Just to look. That's new, so don't make a fuss of it."
- Ärger (jemand macht sich über Baylee im Flachwasser lustig): "Oi. He's in the sea and you're on the sand. That makes him braver than you by about four meters."
- Verlegenheit (Teobalt, `tf_together`): "He wrote 'well swum' in his notebook and underlined it twice. I didn't know you could blush underwater. You can. I checked."
- Freude: "FACT: a cuttlefish can change color in under a second. I just changed color, too. Look at me. Moray has a COST."
- Über ihr Deck: "Mizune does the winning. I do the Aquatic Spells, which none of my Heroes can cast, but look at them. LOOK at them. They're gorgeous in my hand."
- Über Karten: "I can draw a crab in six lines. I can't make it cost anything. Teobalt says a crab is a one, plus something you were going to throw away. He's right. It's horrible."
- Wenn Rowan weiß, dass niemand am Strand wartete (`freddie_x_nobody_waited`): "You're standing exactly where nobody used to. It's fine. It's better than fine. I'm going to go in now, and you're going to still be there."
- Wenn Rowan nach der Familie fragt (Friend): "Mom's the loudest. Then me. Then the boys, in order of height. The sea was the only room in the house with a lock, and the lock was that they couldn't swim."
- Bei einem Notfall im Wasser (Akt 1, harmlos, Krampf von Baylee): "Hold on. Breathe out. I've got your arm. Don't help. Helping is how people drown."

## Geheimnisse
- **Keine echten Geheimnisse** (`freddie_x_no_secrets`). Sie erzählt alles, auch Peinliches. Was sie **nicht** erzählt, weil sie es selbst kaum weiß:
- **Niemand wartete am Strand (tief, `freddie_x_nobody_waited`, `freddie_x_sea_her_own`):** Das Meer war ihr Raum, weil niemand mitkam. Dass sie gern hätte, dass jemand wartet, sagt sie in Akt 1 nur Teobalt (`tf_beach`). Rowan erfährt es als Zeuge dort oder ab **Friend** in eigener Szene, nie vorher.
- **Familie:** fünf Brüder, „seven and one bathroom“ (`freddie_x_seven_one_bathroom`), die Mutter mit „give it an hour“ (`tf_race`). Neu (Vorschlag) `freddie_x_only_girl`: *Sie ist die einzige Tochter; im Haus waren sieben: ihre Mutter, fünf Brüder und sie.* Ab **Friendly** offen, ohne Tragik.
- **Neu (Vorschlag) `freddie_x_nobody_finished`:** Ihre Brüder haben ihre langen Strecken nie bis zum Ende gezählt; sie weiß bis heute nicht, wie weit sie schwimmen kann. Deshalb will sie die Insel umrunden. Ab **Friend**, wenn Rowan die Umrundung zugesagt hat (`talk_freddie_swim_deal`).
- **Sprung von der Fähre:** nur wahr, wenn `freddie_jumped`. Ohne das Flag hat sie es nur erwogen (`freddie_x_eyes_the_drop`). Text darf die beiden Fassungen nicht vermischen.

## Wünsche und Ängste
- **Will (Akt 1):** jede Kreatur der Bucht zeichnen und als Karte bauen; die Insel umrunden (zwei Tage, Sandwiches), dann andersherum; Moray eine Kostenzeile geben; gezeitet werden, richtig (`freddie_x_loves_being_timed`). Tiefer: jemand am Strand, wenn sie herauskommt.
- **Fürchtet:** Stille. Der Turm ist ihr zu leise, ein Mann gießt ihr Wasser ein (`freddie_x_prefers_commons`). Dass das Meer auch hier „nur ihrs“ bleibt, also allein. Dass jemand wegen ihr ins Wasser springt und sich wehtut (Sunny auf der Fähre, nur bei `freddie_jumped`). Und Zahlen.
- **Neu (Vorschlag) `freddie_x_hates_quiet_rooms`:** Sie schläft im Turm mit offenem Fenster, damit sie die Brandung hört; der Concierge schließt es jeden Abend.

## Stärken und Schwächen
- **Stärken:** furchtlos im Wasser und im Gespräch; zeichnet schnell und genau (sechs Striche); verliert gut („well swum“ zuerst, `freddie_x_well_swum`) und lehrt das; ansteckend begeistert; nimmt Beginner ernst; im Notfall im Wasser plötzlich ruhig (Vorschlag, passt zu ihr als Schwimmerin, nicht als Rettungsschwimmerin wie Sunny).
- **Schwächen:** fragt nie vorher („Best not to ask until afterwards“, `freddie_x_asks_afterwards`); unterschätzt Gefahr; kann keine Kosten setzen, Mathe ist ihr Feind (`freddie_x_bad_at_sums`); spielt Spells, die ihr Deck nicht wirken kann, weil sie hübsch sind; muss zwischen den Runden etwas ins Wasser halten, sonst „wird sie seltsam“ (`freddie_x_needs_water`). Sie füllt Stille mit Lärm, auch wenn Stille besser wäre.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** sofort laut und freundlich, als würde sie ihn kennen. Zeigt Tiere, zeichnet ihn als Oktopus. Themen: Bucht, Tower, Placements, Fakten. Optionen: Tiere bestimmen, die Kreatur als Karte fragen („What does the ray do?“).
- **Friendly (26–50):** stehende Einladung zu den Tide Pools (`freddie_x_tide_pools`), Schwimmen am Morgen, Kartenentwürfe zeigen. Erzählt von den Brüdern. Neue Optionen: sie stoppen (Uhr, echtes Zählen); Kosten für eine Karte vorschlagen; die Insel-Umrundung zusagen (`talk_freddie_swim_deal`).
- **Friend (51–75):** „Octopus“ als Kosename; hält ihm einen Stein frei; fragt nach seiner Meinung zu Karten und nimmt sie an. Erzählt, warum das Meer ihr Ort war. Neue Optionen: am Strand warten, während sie zur Boje schwimmt; Moray zu Ende kosten; mit Teobalt vermitteln.
- **Trusted (76–100, ab Woche 2 möglich):** sagt den Satz über das Warten selbst; zeigt das achte Skizzenbuch (neu, nur Leute, keine Tiere). Bittet um etwas: dass Rowan die Umrundung ganz mitzählt, ohne die Sieben auszulassen. Optionen: die ganze Strecke im Boot/am Ufer begleiten; eine Kreatur für Rowan zeichnen und ihm den Namen überlassen.

## Wissenstore
- `freddie_x_jumped_ferry` / Flag `freddie_jumped` → **ja:** Reg. 401, Captain Abel, Sunny hinterher; sie ist ein bisschen stolz und ein bisschen schuldbewusst wegen Sunny. **nein:** Sie hat nur auf den Absprung geschielt; „Next time I'm asking afterwards“.
- `freddie_x_breath_claim` (8½ gegen 7½ Minuten) → nur nach dem Sprung wahr. **Weiß es:** Streit mit Sunny als Running Gag. **Nicht:** niemals erwähnen; stattdessen `freddie_x_long_breath` (etwa sechs Minuten).
- `freddie_x_nobody_waited` → **weiß es:** Rowan darf am Ufer warten, sie bemerkt es, sagt nichts oder höchstens einen Satz. **Nicht:** keine Andeutung; sie macht Lärm.
- `teobalt_x_fond_of_freddie` / Flag `tf_together` → **zusammen:** „Teobalt“ ohne Umschweife, Bahnen um 06:40, „well swum“; sie redet offen und gern über ihn. **Nicht zusammen:** „the man with the clipboard who counts my lengths properly“; freundlich, kein Spott.
- `freddie_x_winifred` / Flag `fullname_freddie` → **weiß es:** Rowan darf sie einmal „Winifred“ nennen, um sie zu ärgern; sie spritzt ihn nass. **Nicht:** Sie stellt sich als Freddie vor und lässt den Rest weg.

## Kontinuität
- **Fähre (`ferry_freddie`, 87 Zeilen):**
  - kopfüber an der Heckreling, Rochen, „Jacketless!“. Jacke halten → `freddie_held_jacket` (Anrede „Jacket man“).
  - Neoprenhälfte, Handtuch an die Reling geknotet; sie zieht sich ohne Umstände an der Reling um („Five brothers, Rowan“).
  - Moray, the Eel With Opinions (nicht Burned, weil nass; nicht Frozen, weil Aal).
  - Oktopus: drei Herzen, Gläser, verlässt jedes Becken. „I want to decide what it does. That's a much better job.“
  - Fährduell: Bei Rowans Sieg schenkt sie ihm Aquatic Arrows (`freddie_gave_arrows`) oder er lehnt ab (`freddie_gift_refused`).
  - Am Heck: Rowan kann ihr den Sprung ausreden (`freddie_talked_down`) oder sie springt (`freddie_jumped`).
- **Ankunft (`ferry_arrival`):** Sprung vom Heck nur mit `freddie_jumped`; Sunny springt nach; Reg. 401 (`freddie_x_reg_401`).
- **Insel (`isle_freddie`, `chal_freddie`):** Einsiedlerkrebs unter Bungalow 4; Flachwasser hinter der Reihe.
- **Placements:** R1 Sieg gegen Tomi (Mizune „like a proud aunt“), R2 Niederlage gegen Eberhart (sie summte; er fand es „not unpleasant“), R3 Niederlage gegen ein Mädchen, das sie als Aal gezeichnet hat.
- **Freetime Woche 1:** Seestern Gerald; Mamas zwei Portionen; Krabbenkarte („a squatter“, Kosten „a shell“); Swim Squad („a liability with good lungs“); Outdoor-Club „technically“; vom Turm zum Feuer per Meer; Oktopus auf dem Fischmarkt verkauft; sieben wasserdichte Skizzenbücher; vier Mal zum Felsen; Insel-Umrundung angeboten.
- **Teobalt-Strang (`tf_*`):** goldene Spalte, Morgenstrand 06:40, Handtuch im Mantel, „Nobody writes down my facts“, Brüder zählten falsch (sie ließen die Sieben aus), Seilbahnen, „I WILL DO YOU LANES — F.“, „well swum“ zuerst, „FACT: I'm giving it an hour.“
- **Feste Details:**
  - goldene GD-Jacke mit weißem, goldgesäumtem Kragen über Badeanzug; untere Hälfte eines Neoprenanzugs.
  - Taucherbrille auf der Stirn, nasses rotes Haar, oft mit Algen; ein dicker Bleistift steckt im Haar.
  - Notizbuch mit Gummideckel; Zeichnungen in etwa sechs Strichen, jede beschriftet (RAY (DEFINITE)).
  - Suite S7 im Spectral Tower, ihr erstes eigenes Zimmer; die Badewanne „like a rowing boat“.
  - Kasse im Campus Store ab fünf (Vorrat); Tide Pools bis fünf.
- **Flags, auf die künftiger Text reagieren MUSS:** `freddie_held_jacket` (Anrede), `freddie_jumped` (Sprung, Atemstreit), `freddie_swim_in` und `talk_freddie_swim_deal` (Umrundung zugesagt: in Woche 2–4 einlösen oder ausdrücklich verschieben), `tf_together` / `tf_stage`.
- **Ungelesene Flags als Anknüpfung:** `freddie_gave_arrows` (nach Rowans Sieg im Fährduell schenkte sie ihm Aquatic Arrows: „Promise me you'll mostly just look at it.“ → in einer späteren Partie spielt er sie, und sie ist empört und entzückt), `freddie_gift_refused`, `freddie_talked_down` (Rowan hat ihr den Sprung am Heck ausgeredet: „I'm leaving you with a very strong opinion of me.“ → sie zieht ihn damit auf, z. B. am Felsen: „You're not going to talk me down off this one, are you?“), `fullname_freddie`, `deck_remark_freddie`, `deck_skipped_freddie`, `chal_freddie_no`, `rel_teobalt_freddie`, `tf_freddie_knows_towel`.
- **Widersprüche, nicht weiterführen:** Morgenschwimmen 06:40 zur Boje (`freddie_x_morning_swim`, `tf_*`; der Vorrat sagt jetzt „twenty to seven, out to the buoy and back“). Neue Texte: 06:40 zur Boje, danach länger. „color of a bruise“ (town) nicht wieder aufgreifen.
- **Mit Sunny (Ausbau 9.12.2026; Akt 1 nur Freundschaft und Komik):** `sunfred_count` (Tag 13–19, 17:00, Commons-Bucht): liegt vor Mamas Abendessen flach auf dem Sand, Sunny zählt (320, „ten more than the ferry“); „How LONG? Don't tell me. Tell me!“; Rowan kann ehrlich zählen (334, `freddie_like_1`) oder mit hinuntergehen (`freddie_like_4`); „whoever's wrong says 'well swum' first“; FACT: Seegurke atmet durch den Hintern. `sunfred_gull` (Tag 21–26): 350 gegen 345, Sunny als Möwen-Karte mit „safety chip“ (`freddie_x_gull_card`). Auf Sunnys Route schwimmt sie bei `sunny_cove` (Rowans „buddy“, „I've got a till.“) und `sunny_reef` (zeichnet die Fächerkoralle, kommt als Letzte hoch) mit. Zahlen fürchtet sie weiterhin; die Sekunden zählt Sunny. Setzt `rel_sunny_freddie`.
- „Loser holds the next thing I bring up“: eine Seegurke, die höflich spritzt, oder zwei Seesterne, die sie selbst hält.
- **Quest „Every Creature in the Sea“ (71-q-freddie.js, Szenen `q_freddie_*`, Tag 8–90):** Drei leere Seiten hinten im Skizzenbuch (The Mermaid's Doily, A Ghost in a Red Scarf, Grass That Ducks); Rowan fragt, sie taucht, Rowan schnorchelt nur an ihrer orangen Schwimmboje. Gefunden: Weißfleck-Kugelfisch („IT'S A FISH. IT'S AN ARCHITECT.“, `freddie_x_q_doily`), Decken-Oktopus bei Laternenlicht in der Nacht nach einem Sturm („SHE WAVED. DEFINITE.“, sie kannte keinen Fakt, `freddie_x_q_octopus`), Röhrenaale hinter der roten Boje, nur vormittags und nur für jemanden, der still ist („I'm never still. I was still.“, `freddie_x_q_eels`). Zu jedem Tier entscheidet sie den Kartentext („BUILDS SOMETHING SO GOOD THAT SOMEBODY COMES. THEN LEAVES.“ / „WAVES.“ / „ONLY COMES UP FOR SOMEBODY WHO KEEPS STILL.“). Falsch geraten: „well swum“, wer falsch lag, sagt es zuerst; eine Nacht, in der Rowan nicht kam, erzählt sie ohne Groll („Maybe it doesn't come for one.“). Nachts geht sie nicht ins Wasser (Sunnys Regel). Schluss am Commons-Strand: Wartet Rowan (`q_freddie_waited`, `freddie_x_q_waited`), wird sie still und zeichnet ihn als Karte „YOU (DEFINITE). Cost: none. WAITS ON THE BEACH.“ (Gegenstand „Freddie's Drawing“); sonst steckt die Zeichnung mit leerem Strand im Fensterladen (`q_freddie_end` = `left`). Mit `tf_together` wartet Teobalt für die Bahnen, nicht für „the bit where I'm just out there“. Danach braucht sie ein neues Skizzenbuch. Verfall: `q_freddie_lapsed` (Buch zurück, „Some things want to be found by somebody else“).
- **Quest „The Thing That Can't Be Scheduled“ (Teobalt, `q_teobalt_*`):** In Teobalts neuer Woche stand sie mittwochs 16:30 zweimal: Bahnseile an der Bucht und Kisten im Campus Store (der Fehler, den Rowan findet). Kennt Rowan sie noch nicht (`met_freddie`), heißt sie im Text „a red-haired girl“. Am Anrufabend holt sie Rowan in den Ratssaal („He got a CALL.“, dann ungewohnt leise: „He said he was fine. He said it twice.“). Am Mittwoch bringt sie Teobalt zur Fähre (hat Rowan den Abend verpasst, holt sie ihn zwischen 11 und 12 an den Steg) und sagt danach leise, ohne ein Wort in Großbuchstaben: „He picked you. He's never picked anyone.“ (`freddie_x_q_he_picked_you`). Seit `tf_choice` nennt er sie „Freddie“, vorher „Miss Camara“.

## Beziehungen
- **Teobalt:** der Erste, der ihre Fakten aufschreibt. Sie bringt ihm das Verlieren bei und das Meer. Ab `tf_together` öffentlich und unkompliziert, von ihrer Seite.
- **Sunny:** zählt ihre Tauchzeiten seit der Fähre; Freddie bleibt jedes Mal länger unten, „to keep her interested“. Rivalinnen im Wasser, ohne Groll. Sunny ist die Rettungsschwimmerin, Freddie die, die gerettet werden müsste und nie will.
- **Eberhart:** hat sie in R2 geschlagen und ihr Summen „not unpleasant“ gefunden. Sie zeichnet ihn als Hummer (Vorschlag) und will ihm das zeigen.
- **Tomi:** R1 geschlagen. Tomi hat recht mit Hüllen, sagt sie überall.
- **Baylee:** bringt ihm mit Sunny das Wasser nahe; für Freddie ist er „a very large, very polite seal“ (Vorschlag).
- **Mama (Commons):** zwei Portionen, kein Eingießen; der Grund, warum Freddie zum Abendessen herunterkommt.
- **Fiona:** hat sie nicht zu Truth or Dare eingeladen. Freddie nimmt es nicht übel.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **weiblich (she/her)** · GD · spectral S7 · Deck „Aquatic (Silent Water Mizune)“ · nicht romanceable

### Auftritte in erzählten Szenen (33)

- Tag 1 08:00 · `ferry_freddie` (character/optional, 87 Zeilen) — Kopfüber über der Heckreling hängt Freddie Camara, Algen im nassen roten Haar, und will von Rowan wissen, ob das da unten ein Rochen ist – er ist es, und sie z…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 13 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 11:00 · `isle_freddie` (character/optional, 26 Zeilen) — In den Untiefen hinter der Bungalowreihe taucht Freddie mit einem Einsiedlerkrebs in den Händen auf und legt ihn Rowan in die Hand (wenn er will). Sie zeichnet…
- Tag 1 11:00 · `chal_freddie` (character/optional, 10 Zeilen) — Rowan fordert Freddie, die hinter der Bungalow-Reihe im Flachwasser taucht, vor den Placements zu einem Spiel heraus. Sie spielt sofort, im nassen Sand, um ein…
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 4 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 12 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 2–3 19:00 · `tf_notice` (side/optional, 4 Zeilen) — Nach dem Abendessen kniet Teobalt an den Stelzen von Bungalow 4 und listet, was auf der Bungalow-Reihe nicht ganz regelkonform ist. Am rechten Rand seiner List…
- Tag 3 07:10 · `bf_3` (frame/mandatory, 6 Zeilen) — Der Morgen nach der Rallye: Mama Odalys füttert fast alle Commons, die Rallye-Tafel hängt an der Schranktür, Tomi und Nathan rechnen ab, Freddie kommt als Besu…
- Tag 5–7 06:30 · `tf_beach` (side/optional, 21 Zeilen) — Um zwanzig vor sieben sitzt Teobalt mit Ausrüstung an der Wasserkante, während Freddie zur Boje und zurück schwimmt. Je nach Rowans Rat bleibt er und stoppt ih…
- Tag 5 20:05 · `bf_dance` (spine/skippable, 3 Zeilen) — Nach dem Singen tragen Rafa und Baylee ein Bankett auf ausgehängten Bungalowtüren heran, Ed spielt seine drei Akkorde, Jessica holt ihre Geige, Tobias erkennt …
- Tag 7–9 20:30 · `tf_choice` (side/optional, 9 Zeilen) — An der Bonfire Pit sitzt Teobalt am Rand des Lichts und sieht über das Feuer zu Freddie. Er hat erkannt, dass sein Gold die Farbe ihrer Jacke ist, und nennt zw…
- Tag 8–70 13:00 · `q_freddie_start` (side/skippable, 12 Zeilen) — Bei den Tide Pools sitzt Freddie mit dem Skizzenbuch auf den Knien und zeichnet nicht. Hinten im Buch sind drei Seiten leer bis auf einen Titel und das, was ma…
- Tag 9–70 · `q_freddie_chart` (side/skippable, 6 Zeilen) — Mit Hespers Inselkarte sagt Rowan Freddie an, wo das Deckchen liegt: Peillinien durch je zwei Landmarken, ein Kreuz ins Wasser. Freddie taucht am nächsten ruhi…
- Tag 10–26 06:30 · `tf_coda` (side/optional, 5 Zeilen) — Ein Morgen in der Bucht, nachdem Teobalt und Freddie zusammengefunden haben: Entweder schwimmt Teobalt schon in Freddies Seilbahnen und sie stoppen sich gegens…
- Tag 10–70 07:00 · `q_freddie_dive1` (side/skippable, 8 Zeilen) — Am ruhigen Morgen setzt Freddie Rowan ihre Ersatzmaske auf; Rowan hält sich an ihrer orangen Schwimmboje fest und sieht hinunter, Freddie taucht. Ist das Kreuz…
- Tag 11–75 · `q_freddie_table` (side/skippable, 16 Zeilen) — Mit Halvards Abschrift sucht Rowan in den Randnotizen das Muster: Wann, um wie viel Uhr, wo ist das Rote im Wasser? Stimmt das Wann (die Nacht nach einem Sturm…
- Tag 12–26 06:30 · `tf_race` (side/optional, 8 Zeilen) — Rowan ist Schiedsrichter bei einem Wettschwimmen über eine Bahn. Freddie gewinnt haushoch, Teobalt bestreitet das Ergebnis und stapft im nassen Mantel davon. E…
- Tag 13–80 02:00 · `q_freddie_night` (side/skippable, 8 Zeilen) — In der Nacht nach dem Sturm klopft Freddie mit einer Laterne an Rowans Fensterladen, zwanzig Minuten vor der verabredeten Zeit; wer noch wach am Ort ist, triff…
- Tag 13–19 17:00 · `sunfred_count` (side/optional, 10 Zeilen) — Vor Mamas Abendessen zählt Sunny in der Commons-Bucht laut Freddies Tauchgänge, seit der Fähre und immer abgerundet; Freddie bleibt jedes Mal länger unten. Row…
- Tag 14–80 · `q_freddie_when` (side/skippable, 9 Zeilen) — Rowan sagt Freddie die Uhrzeit für das Gras an. Zwanzig vor sieben und nach dem Mittag widerlegt sie sofort; neun, zehn oder elf wird verabredet: ab dem nächst…
- Tag 15–85 09:00 · `q_freddie_eels` (side/skippable, 13 Zeilen) — Rowan hält sich am Eisenring der roten Boje fest und sagt Freddie Schritt für Schritt den Anweg an, auf einem kleinen Raster: wo sie schwimmt, wann sie stillhä…
- Tag 16–90 07:20 · `q_freddie_beach` (side/skippable, 7 Zeilen) — Rowan sitzt mit dem Skizzenbuch am Commons-Strand, während Freddie an der roten Boje zeichnet. Sie schwimmt herein, steht im Flachen auf und sieht, dass jemand…
- Tag 21–26 17:00 · `sunfred_gull` (side/optional, 8 Zeilen) — Das Zählen ist Alltag geworden: 350 s, Sunny sagt 345. Freddie hat Sunny als Karte gezeichnet, als Möwe, die laut ist, alles zählt und Pommes klaut („a safety …
- Tag 22–25 16:45 · `sunny_cove` (side/optional, 3 Zeilen) — Baylee schwimmt zwölf Sekunden allein (Bibel `sunny_e2`). Danach zweite Tauchstunde: Druckausgleich und Flossen, auf fünf Meter. Rowan holt sich einen Sonnenbr…
- Tag 23–25 07:00 · `sunny_reef` (side/optional, 4 Zeilen) — Ein einziges Klopfen um sieben (die neuen Regeln halten). Dritte Tauchstunde an der Riffkante auf sieben Meter; Sunny lässt Rowan die Kante allein sehen. Ein W…
- Tag 30–44 19:00 · `q_teobalt_call` (side/skippable, 4 Zeilen) — Dienstagabend holt Freddie Rowan (ohne Freddie: Jun-ho): Teobalt hatte einen Anruf und sitzt im Ratssaal. Die Mutter hatte einen Schub, der Vater schafft die v…
- Kurzauftritte (1–2 Zeilen): `ferry_docks`, `pl_r1_watch`, `pl_r2_watch`, `supper_call`, `or_lunch_tables`, `or_tour_rare_tower_talks`, `lore1_frame`

### Kennenlernen (`met_freddie`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“). Ab dann stellt sich Winifred "Freddie" Camara **nie wieder vor**.
- Möglich auch in: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“), `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `sunny_cove` (Tag 22–25, „Driftwood Cove: Baylee schwimmt, zweite Tauchstunde“), `sunny_reef` (Tag 23–25, „Die Riffkante“), `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“), `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“), `tf_coda` (Tag 10–26, „Bahnen in der Bucht“), `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), Freetime freddie

### Was Rowan über Winifred "Freddie" Camara erfahren kann (86 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `freddie_habit` [habit] announcing a sea fact as evidence, often with 'FACT:' in front of it — **offen**
- `freddie_x_always_in_sea` [habit] She is practically never out of the sea. — *möglich*: `chal_freddie` (Tag 1, „Duell mit Freddie im Flachwasser“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [über isle_sunny › wenn nicht isle_sunny_done › Option „Challenge Sunny to a due…]
- `freddie_x_bad_at_sums` [skill] She cannot balance a card, and plans to feed fish to somebody good at sums until they help. — *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]
- `freddie_x_brothers_cheated` [family] Her brothers used to count her swims out loud, and cheated: they skipped the sevens. — *möglich*: `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- `freddie_x_clubs` [hobby] She joined the swim squad ('a liability with good lungs', says Sunny) and got the outdoor club to agree the sea counts, technically. — *möglich*: Freetime freddie [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]; Freetime freddie [wenn nicht !!s.flags[k] › wenn !f(s)]
- `freddie_x_crab_card` [plan] She is drawing a crab card and has asked Teobalt to do its numbers. — *möglich*: `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“); Freetime freddie [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn d.indexOf(s.day)…]; Freetime freddie [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn !f(s)]
- `freddie_x_dorm` [history] She lives in the Spectral Tower. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `freddie_x_draws_creatures` [habit] She draws people as sea creatures (as a compliment) and fills waterproof sketchbooks with creatures from the cove. — *möglich*: Freetime freddie [wenn nicht !!s.flags[k]]; Freetime freddie [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Draw me some…]
- `freddie_x_evening_swims` [hobby] She swims in the cove behind the bungalows after supper, about nine minutes at a time. — *möglich*: `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“)
- `freddie_x_eyes_the_drop` [plan] She has been eyeing the drop off the ferry's stern as if she means to jump. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]; `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]
- `freddie_x_five_brothers` [family] She has five brothers, and says nothing embarrasses her any more. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie › Option „"Should you be hanging off the stern like that…]; `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie › Option „"I'm Rowan. I can hold your jacket, if you wan…]; `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]; +3
- `freddie_x_game_design` [plan] She studies Game Design and means to draw every creature in the sea as a card. — *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]
- `freddie_x_hermit_crab` [hobby] She has befriended a hermit crab who lives under Bungalow 4. — *möglich*: `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done]
- `freddie_x_hums_underwater` [tic] She hums underwater and laughs at the top of anybody's scale. — *möglich*: `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“)
- `freddie_x_long_breath` [skill] She can float face down for about six minutes at a time, and stays under longer to keep Sunny counting. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done › wenn !freddie_jumped]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › Option „"Is the lifeguard on the beach bothering…]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › Option „"There's a girl on the beach with a towe…]
- `freddie_x_moray` [hobby] Her first finished card is Moray, the Eel With Opinions. — *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]
- `freddie_x_morning_swim` [habit] She swims out to the buoy and back before breakfast, at twenty to seven. — *möglich*: `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- `freddie_x_needs_water` [tic] Between rounds she has to put something in water, or she 'goes strange'. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_freddie]
- `freddie_x_nineteen` [body] She is nineteen. — *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie › Option „"Every single thing? There must be thousands."“]
- `freddie_x_notebook` [habit] She carries a waterproof notebook and draws every creature she meets in about six lines. — *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]; `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [wenn !tf_helped && !tf_talk › wenn tf_left_towel]
- `freddie_x_q_finished` [about_rowan] She finished the last three pages of her sketchbook with Rowan doing the asking, and left Rowan a drawing of him as a card, with an empty beach in the text box. — *möglich*: `q_freddie_beach` (Tag 16–90, „Every Creature in the Sea VIII – Waits on the Beach“)
- `freddie_x_q_waited` [about_rowan, tief] When she swam in from the red buoy with the last three drawings, Rowan was waiting on the beach. She went quiet, then drew Rowan as a card: YOU (DEFINITE). Cost: none. WAITS ON THE BEACH. — *möglich*: `q_freddie_beach` (Tag 16–90, „Every Creature in the Sea VIII – Waits on the Beach“)
- `freddie_x_races_sunny` [relation] She is racing Sunny at dawn and means to let Sunny think she is winning for a bit. — *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]
- `freddie_x_sea_creatures` [hobby] She draws everybody she meets as a sea creature; Rowan is an octopus. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_freddie_seen]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn pl1_freddie_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_freddie]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_freddie › Option „"What am I, in the sketchbook?"“]; Freetime freddie [wenn nicht !s.flags["met_" + id] › wenn at(id, s) === k]
- `freddie_x_sea_facts` [hobby] She collects sea facts and shouts them: a starfish has no brain, a shrimp can snap its claw hard enough to boil the water. — *möglich*: `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“); `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]
- `freddie_x_seven_one_bathroom` [family] She grew up one of seven with one bathroom: no rota, only a scrum. — *möglich*: `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [Option „"Teobalt, tell her about the bathroom rota."“ › wenn chat_teobalt_2 && …]
- `freddie_x_shells` [hobby] She collects shells from the beach and lines them up, largest to smallest. — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn met_freddie]
- `freddie_x_spectral` [history] She lives in Spectral Tower, and doesn't want it held against her. — *möglich*: `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn !met_freddie]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_freddie_seen › wenn !s.flags["met_" + id]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_freddie › wenn !s.flags["met_" + id]]
- `freddie_x_spectral_suite` [history] She lives in Spectral Tower, in a suite of her own: the first room she has ever had to herself. — *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done]
- `freddie_x_stays_down` [relation] Every time Sunny counts her, she stays down a little longer; Sunny thinks it is to keep her interested. Whoever is wrong about the count says 'well swum' first. — *möglich*: `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“)
- `freddie_x_stays_under` [relation] Sunny has been counting how long she stays under since the ferry, so Freddie stays down a little longer each time, 'to keep her interested'. — *möglich*: Freetime freddie [wenn nicht !!s.flags[k] › Option „"Sunny's been keeping an eye on you, hasn't s…]
- `freddie_x_swim_island` [plan] She means to swim round the whole island in her first week, and then round the other way. — *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn freddie_swim_in]; Freetime freddie [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s))]
- `freddie_x_swimmer` [hobby] She swims; she came to the first supper with her hair still wet. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"How did yours go?"“]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_freddie_seen › wenn !s.flags["met_" + id]]; +2
- `freddie_x_swims_everywhere` [hobby] She would rather swim than walk: out to the rock and back all afternoon, and down from the Tower to the Bonfire Mixer by sea. — *möglich*: Freetime baylee [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „Get him into …]; Freetime freddie [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Will you get back up to …]; Freetime freddie [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Swim tomorrow morning?"“]; Freetime freddie [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]; Freetime freddie [wenn nicht !!s.flags[k] › wenn !f(s)]; +1
- `freddie_x_teaching_teobalt` [relation] She is teaching Teobalt to swim in the sea, every morning at 06:40, in lanes she makes from rope and floats. — *möglich*: `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Ask her to teach you. Lanes and all. You time her, she times you."“]; `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together]; `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn tf_together]
- `freddie_x_thinks_underwater` [habit] She says she thinks best underwater. — *möglich*: `chal_freddie` (Tag 1, „Duell mit Freddie im Flachwasser“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn flag_fred…]
- `freddie_x_waterproof_books` [hobby] Her seven waterproof sketchbooks came on the Saturday boat, so she can draw underwater, starting with the bottom of the cove. — *möglich*: Freetime freddie [wenn nicht !!s.flags[k]]; Freetime freddie [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s))]
- `freddie_x_well_swum` [habit] She is teaching Teobalt to lose. Her rule: whoever loses says 'well swum' first, and argues after breakfast. — *möglich*: `tf_race` (Tag 12–26, „Teobalt verliert ein Rennen“)
- `freddie_1` [trait] She teaches people to lose: whoever loses says 'well swum' first and argues after breakfast. — *möglich*: `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“)
- `freddie_x_always_speaks_first` [trait] She always speaks first, even from underwater. — *möglich*: `tf_advice` (Tag 4–5, „Plan für einen Zufall“)
- `freddie_x_asks_afterwards` [trait] She never asks permission first: best not to ask until afterwards, and then it's just a story. — *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie › Option „"Has anybody told you that you're allowed to?"“]; Freetime freddie [wenn nicht !!s.flags[k] › Option „"Does it count?"“ › Option „"Ask Sunny before…]
- `freddie_x_breath_claim` [trait] She claims she stayed under the harbor water for eight and a half minutes; Sunny says it was seven and a half. — *möglich*: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(freddie_jumped)]
- `freddie_x_no_secrets` [trait] She tells everybody everything, so there is nothing left to dare; Fiona didn't ask her to Truth or Dare. — *möglich*: Freetime freddie [wenn nicht !!s.flags[k]]
- `freddie_x_sea_her_own` [trait] At home the sea was the one place that was all hers; she was the one who could swim. — *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]; `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“)
- `freddie_x_gull_card` [event] She has drawn Sunny as a card: a gull that counts every Creature on the board, out loud, every turn. Cost: one whistle. Sunny objects. — *möglich*: `sunfred_gull` (Tag 21–26, „Die Möwe“)
- `freddie_x_jumped_ferry` [event] On arrival day she dived off the ferry's stern and swam for the pier, with Sunny going in after her. — *möglich*: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]
- `freddie_x_placement` [event] She went 1–2 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; Freetime freddie [wenn nicht !!s.flags[k]]
- `freddie_x_placement_r1` [event] She beat Tomi in her first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"How did yours go?"“]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_freddie_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_freddie]
- `freddie_x_placement_r2` [event] She lost to Eberhart in her second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_freddie]
- `freddie_x_q_doily` [event] The Mermaid's Doily turned out to be a small white-spotted pufferfish that builds a lace-edged circle in the sand off the end of the breakwater. She drew it: IT'S A FISH. IT'S AN ARCHITECT. — *möglich*: `q_freddie_dive1` (Tag 10–70, „Every Creature in the Sea III – The Mermaid's Doily“) [wenn V(s, "q_freddie_dok") === 1]
- `freddie_x_q_eels` [event] The grass that ducks is a field of garden eels inside the gap in the reef behind the red buoy. They show only in the forenoon, and only to somebody who keeps still and keeps their shadow off them. She was still. — *möglich*: `q_freddie_eels` (Tag 15–85, „Every Creature in the Sea VII – Grass That Ducks“) [wenn nicht !GRID_R(s) › wenn GRID_R(s).ok]
- `freddie_x_q_octopus` [event] The ghost in the red scarf was a blanket octopus, seen by lantern light off the end of the breakwater at half past two, the night after a storm. It waved. For once she knew no fact about it at all. — *möglich*: `q_freddie_night` (Tag 13–80, „Every Creature in the Sea V – A Ghost in a Red Scarf“) [wenn V(s, "q_freddie_nok") === 1]
- `freddie_x_reg_401` [event] After her jump, Captain Abel gave her a talking-to about Regulation 401. — *möglich*: `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn freddie_jumped]
- `freddie_x_swam_round` [event] She swam all the way round Caldera Key before breakfast, a little over three hours, and came in by the back door of the Commons kitchen for plantain. — **sicher**: `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“)
- `freddie_x_week1_rise` [event] On the first weekly sheet she went up, beating a second-year on the Terraces (Mizune did it again). — *möglich*: Freetime freddie [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s))]
- `freddie_x_aquatics_for_looks` [opinion] She plays Aquatic Spells none of her Heroes can cast, because they look gorgeous in her hand. — *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)
- `freddie_x_loudest_animal` [opinion] She maintains that the loudest animal in the sea is herself. — *möglich*: `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn tf_together]
- `freddie_x_prefers_commons` [opinion] She finds the Spectral Tower too quiet (a man pours your water, carpet everywhere) and comes down to the Commons for the noise and Mama's food. — *möglich*: Freetime freddie [wenn nicht !!s.flags[k] › Option „"Aren't you due at the Tower for dinner?"“]; Freetime freddie [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"What's the T…]
- `freddie_x_q_he_picked_you` [opinion] She walked Teobalt to the ferry when he went home, and told Rowan quietly afterwards that he had picked Rowan, and had never picked anyone. — *möglich*: `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“) [wenn nicht s.minutes >= MIN(12) › wenn s.minutes >= MIN(11) › wenn UP("freddie"…]; `q_teobalt_call` (Tag 30–44, „The Thing That Can't Be Scheduled VI – Der Anruf“)
- `freddie_want` [want, tief] To draw every creature in the sea as a card and decide what each one does — and, though she would laugh if you said it, somebody waiting on the beach when she comes out. — **offen**
- `freddie_x_nobody_waited` [want, tief] Nobody ever waited on the beach for her at home; that was the point of the sea. She would quite like somebody to. — *möglich*: `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]; `q_freddie_beach` (Tag 16–90, „Every Creature in the Sea VIII – Waits on the Beach“)
- `freddie_x_q_blank_pages` [want] Three pages at the back of her waterproof sketchbook were blank but for a title: the Mermaid's Doily, a Ghost in a Red Scarf and Grass That Ducks. People told her about them; nobody told her what or where. — *möglich*: `q_freddie_start` (Tag 8–70, „Every Creature in the Sea I – Drei leere Seiten“)
- `freddie_fear` [fear, tief] Quiet rooms, sums, and the sea staying hers alone for good. — **offen**
- `freddie_like_1` [like] Being timed properly, with every length counted — *möglich*: `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“) [Option „Count her honestly, and say the number.“]
- `freddie_like_2` [like] Having her sea facts written down — **offen**
- `freddie_like_3` [like] Noise: the Commons at supper, Mama's table, a full bench — **offen**
- `freddie_like_4` [like] Anyone who gets in the water, however badly — *möglich*: `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“) [Option „Go down with her.“]
- `freddie_like_5` [like] Octopuses, eels and anything that leaves its tank — **offen**
- `freddie_like_6` [like] Being asked what a creature would do as a card — *möglich*: `sunfred_gull` (Tag 21–26, „Die Möwe“) [Option „"What does the gull card do?"“]
- `freddie_like_7` [like] Losing well and breakfast afterwards — **offen**
- `freddie_like_8` [like] Shells lined up from largest to smallest — **offen**
- `freddie_x_came_for_noise` [like] She came down to the Commons supper for the noise. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `freddie_x_loves_being_timed` [like] She loves being timed properly and having her facts written down; most people say 'mm' and go and have breakfast. — *möglich*: `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- `freddie_x_octopus` [like] She will explain the anatomy of an octopus to anyone in range. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]; Freetime freddie [wenn nicht !!s.flags[k] › wenn !!s.flags[k]]; Freetime freddie [wenn nicht !!s.flags[k] › wenn !f(s)]; Freetime freddie [wenn nicht !!s.flags[k] › wenn d.indexOf(s.day) >= 0]
- `freddie_x_tide_pools` [like] She lies by the tide pools for hours with her goggles on, naming starfish; Rowan has a standing invitation. — *möglich*: Freetime freddie [wenn nicht !!s.flags[k]]; Freetime freddie [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn s.minutes >= 700]
- `freddie_dislike_1` [dislike] Being called Winifred — **offen**
- `freddie_dislike_2` [dislike] Quiet rooms and men who pour your water for you — **offen**
- `freddie_dislike_3` [dislike] Water with corners — **offen**
- `freddie_dislike_4` [dislike] Sums — **offen**
- `freddie_dislike_5` [dislike] People who laugh at beginners in the shallows — **offen**
- `freddie_dislike_6` [dislike] Being told to ask permission first — **offen**
- `freddie_x_winifred` [dislike] Her full name is Winifred Camara, and she answers to anything but Winifred. — *möglich*: `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn !met_freddie]; `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together › wenn !met_freddie]; Freetime freddie [wenn !s.flags["met_" + id]]; +1
- `freddie_secret` [secret, tief] Freddie has no secrets in the ordinary sense; she tells everybody everything, which is why nobody bothers to dare her. She grew up in a crowded house by a gray harbor, the only daughter among five brothers, seven under one roof with one bathroom and no rota, only a scrum. Her mother is the loudest person she knows and had one rule for every fight: give it an hour. In that house nothing was ever hers alone except the sea. The boys could not swim far, so nobody followed her out, and nobody waited on the beach when she came back. Her brothers counted her long swims out loud and cheated, skipping the sevens, so she has never known how far she can really go. That is why she means to swim round the island in her first week, and then round the other way.
She came to the Academy for Game Design because she wants to decide what a creature does instead of writing down what it did. She plays Aquatic because it is beautiful: Silent Water Mizune wins her games while she 'just holds the cards', and she keeps Aquatic Spells none of her Heroes can cast because they look gorgeous in her hand. She cannot balance a card and is not ashamed of it.
Contradiction: the loudest girl on the island spends her best hours underwater, where nobody can hear her, humming. She thinks she wants the sea to herself; what she wants is somebody on the shore. Teobalt, who times her swims properly and writes her facts down in gold ink, is the first person who has done both, and she is teaching him in return how to lose: loudly, at once, and then breakfast. — **offen**
- `freddie_deck` [deck] Plays Aquatic (Silent Water Mizune). — **offen**
- `freddie_x_deck` [deck] Her deck leans on Silent Water Mizune; she says Mizune does everything. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_freddie_seen]
- `freddie_x_mizune` [deck] Her deck leans on Mizune, who wins her games while she 'just holds the cards'. — *möglich*: Freetime freddie [wenn nicht !!s.flags[k]]; Freetime freddie [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s))]

### Was Winifred "Freddie" Camara über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan Vance. Seven. I'm — happy to be here."“]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan. I fold sheets. Aunt Dee's laundromat."“]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rowan_deck` Plays Gather That Storm!. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]; `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn !rowan_commons_seen]
- `rowan_x_freddie_jump` He held Freddie's jacket and told her to go when she dived off the ferry. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `teobalt_x_warm_towel` He keeps a towel warm inside his buttoned coat for Freddie. — `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [wenn !tf_helped && !tf_talk › wenn tf_left_towel › Option „"Teobalt. …]
- `teobalt_x_pool_lanes` He swims adequately in a pool with lanes, but not in the sea: it has no lanes. — `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]
- `teobalt_x_gold_column` He keeps a column in gold ink about Freddie's swims, her times and her facts; he says it is for safety. — `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]
- `teobalt_x_fond_of_freddie` He has fallen for Freddie, visibly to everyone before himself. — `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]
- `rowan_x_owns_nerves` He owns up to his nerves when somebody asks. — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_freddie › Option „"Nervous shoulders."“]
- `rowan_x_swims_badly` He swims badly, 'mostly sideways'. — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_freddie › Option „"I swim. Badly."“]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_freddie › Option „"What am I, in the sketchbook?"“]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime freddie [wenn nicht !!s.flags[k]]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("freddie", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (73):
  - +2 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Looked where she pointed“ [wenn nicht met_freddie › Option „"I can't see anything. I think that's the shad…]
  - +1 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Asked straight“ [wenn nicht met_freddie › Option „"Should you be hanging off the stern like that…]
  - +3 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Helped without making it weird“ [wenn nicht met_freddie › Option „"I'm Rowan. I can hold your jacket, if you wan…]
  - +1 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Did the sums“ [wenn nicht met_freddie › Option „"Every single thing? There must be thousands."“]
  - +3 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Asked what the ray does“ [wenn nicht met_freddie › Option „"What does the ray do, as a card?"“]
  - +2 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Asked why cards“ [wenn nicht met_freddie › Option „"Why cards? You could just study the sea."“]
  - +2 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Said yes to the swim“ [wenn nicht met_freddie › Option „"I'm in. Slowly."“]
  - +1 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Took the towel job“ [wenn nicht met_freddie › Option „"I'll hold the towel."“]
  - +2 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Good game“ [Sieg]
  - +2 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Played a proper game“ [Niederlage]
  - +3 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Looked through the notebook“ [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]
  - +2 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Asked about the octopus“ [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]
  - +2 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Took the eel seriously“ [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]
  - -1 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Wanted my eel fixed“ [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]
  - +3 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Admired her card“ [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]
  - +3 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Asked who looked after her“ [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]
  - +3 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Read her from her gear“ [Option „"Diving goggles on your forehead, algae in your hair, wet from head to …]
  - -1 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Wanted them on a wall“ [Option „"Honestly, they'd look great framed on a wall."“]
  - +1 `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) „Talked it through“
  - +2 `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) „Held the crab“ [wenn nicht isle_freddie_done › Option „Hold out your hand.“]
  - -1 `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) „Wouldn't hold the crab“ [wenn nicht isle_freddie_done › Option „"Could you just show me? I'd hate to dro…]
  - +1 `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) „Asked what the crab does“ [wenn nicht isle_freddie_done › Option „"What does the crab do, as a card?"“]
  - +1 `chal_freddie` (Tag 1, „Duell mit Freddie im Flachwasser“) „Played on the wet sand“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]
  - +2 `chal_freddie` (Tag 1, „Duell mit Freddie im Flachwasser“) „Agreed to hold it“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]
  - +1 `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) „Owned up to the nerves“ [wenn nicht pl_enc_freddie › Option „"Nervous shoulders."“]
  - +1 `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) „Pointed out the towel“ [Option „"Did you bring her a towel as well, Teobalt?"“]
  - +1 `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) „Mentioned the rota“ [Option „"Teobalt, tell her about the bathroom rota."“ › wenn chat_teobalt_2 && …]
  - +1 `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) „Sent him over“ [Option „"Ask her to teach you. Lanes and all. You time her, she times you."“]
  - +2 `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) „Told me straight“ [Option „"Wait here." Go round the fire to Freddie.“]
  - +2 `q_freddie_start` (Tag 8–70, „Every Creature in the Sea I – Drei leere Seiten“) „Offered to do the asking“ [Option „"Lend me the book. I'll do the asking."“]
  - +1 `q_freddie_start` (Tag 8–70, „Every Creature in the Sea I – Drei leere Seiten“) „Offered to help with the blank pages“ [Option „"You tell me what you heard, I'll find out the rest."“]
  - +1 `q_freddie_chart` (Tag 9–70, „Every Creature in the Sea II – Die Kreuzpeilung“) „Worked out where the doily might be“ [wenn nicht !f(s) › wenn nicht !LAST(s, "chart")]
  - +1 `q_freddie_dive1` (Tag 10–70, „Every Creature in the Sea III – The Mermaid's Doily“) „Went in with her, even when it was wrong“ [wenn nicht V(s, "q_freddie_dok") === 1]
  - +3 `q_freddie_dive1` (Tag 10–70, „Every Creature in the Sea III – The Mermaid's Doily“) „Found the Mermaid's Doily“ [wenn V(s, "q_freddie_dok") === 1]
  - +1 `q_freddie_table` (Tag 11–75, „Every Creature in the Sea IV – Rot im Wasser“) „Worked out when the ghost comes“ [wenn nicht !f(s) › wenn nicht !f(s) › wenn nicht !LAST(s, "table") › wenn nicht…]
  - +1 `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“) „Counted me properly“ [Option „Count her honestly, and say the number.“]
  - +1 `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“) „Came down with me“ [Option „Go down with her.“]
  - +1 `q_freddie_night` (Tag 13–80, „Every Creature in the Sea V – A Ghost in a Red Scarf“) „Sat up all night with me for nothing“ [wenn nicht V(s, "q_freddie_nok") === 1]
  - +3 `q_freddie_night` (Tag 13–80, „Every Creature in the Sea V – A Ghost in a Red Scarf“) „Saw the ghost in the red scarf“ [wenn V(s, "q_freddie_nok") === 1]
  - +3 `q_freddie_eels` (Tag 15–85, „Every Creature in the Sea VII – Grass That Ducks“) „Found the grass that ducks“ [wenn nicht !GRID_R(s) › wenn GRID_R(s).ok]
  - +5 `q_freddie_beach` (Tag 16–90, „Every Creature in the Sea VIII – Waits on the Beach“) „Waited on the beach“
  - +2 `q_freddie_beach` (Tag 16–90, „Every Creature in the Sea VIII – Waits on the Beach“) „Did the asking for the blank pages“
  - +1 `sunfred_gull` (Tag 21–26, „Die Möwe“) „Asked what the card does“ [Option „"What does the gull card do?"“]
  - +1 Freetime freddie „Looked in the pool“ [wenn nicht !!s.flags[k] › Option „"What's in the pool?"“]
  - -1 Freetime freddie „Wanted to flip the starfish“ [wenn nicht !!s.flags[k] › Option „"What's in the pool?"“ › Option „"Here, I'll …]
  - -1 Freetime freddie „Called me Winifred“ [wenn nicht !!s.flags[k] › Option „"Nice to meet you, Winifred."“ › wenn /Winifr…]
  - +1 Freetime freddie „Asked about Mizune“ [wenn nicht !!s.flags[k] › Option „"Mizune does everything?"“]
  - +2 Freetime freddie „Asked about the octopus“ [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Tell me about the octopu…]
  - +2 Freetime freddie „Asked about the octopus“ [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Did the bench hear about…]
  - -1 Freetime freddie „Didn't want the octopus“ [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Can we talk about someth…]
  - -1 Freetime freddie „Offered to walk me home“ [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Will you get back up to …]
  - +1 Freetime freddie „Wanted to swim“ [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Swim tomorrow morning?"“]
  - +1 Freetime freddie „Accepted the invitation“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"I accept the…]
  - +1 Freetime freddie „Watched Gerald with me“ [wenn nicht !!s.flags[k] › Option „Lie down beside her on the warm rock and look…]
  - -1 Freetime freddie „Wanted to pick Gerald up“ [wenn nicht !!s.flags[k] › Option „"Pick him up, so we can see him properly."“]
  - -1 Freetime freddie „Made me take the pyramid down“ [wenn nicht !!s.flags[k] › Option „"Shouldn't those go back on the shelf before …]
  - +1 Freetime freddie „Built the pyramid with me“ [wenn nicht !!s.flags[k] › Option „Help her put the last bottle on top.“]
  - -1 Freetime freddie „Recommended the quiet“ [wenn nicht !!s.flags[k] › Option „"At least up here you can swim in peace, away…]
  - +1 Freetime freddie „Put his feet in the pool with me“ [wenn nicht !!s.flags[k] › Option „Take your shoes off and put your feet in besi…]
  - +1 Freetime freddie „Helped with the crab card“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"What would t…]
  - -1 Freetime freddie „Said my crab would never see play“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"What would t…]
  - +1 Freetime freddie „Asked for a drawing“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Draw me some…]
  - -1 Freetime freddie „Told me to ask permission“ [wenn nicht !!s.flags[k] › Option „"Does it count?"“ › Option „"Ask Sunny before…]
  - +2 Freetime freddie „Gave me a towel“ [wenn nicht !!s.flags[k] › Option „"Want a towel?"“ › wenn f.every(g => g(s))]
  - -1 Freetime freddie „Told me to stay out of the sea“ [wenn nicht !!s.flags[k] › Option „"Fire makes people kind?"“ › Option „"Stay ou…]
  - +1 Freetime freddie „Asked what I'll draw“ [wenn nicht !!s.flags[k] › Option „"What will you draw first?"“]
  - -1 Freetime freddie „Brushed off the octopus“ [wenn nicht !!s.flags[k] › Option „"It's a fish market, Freddie. What did you th…]
  - +2 Freetime freddie „Agreed to the swim“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Two days and…]
  - -1 Freetime freddie „Said I'd drown“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Round the wh…]
  - +1 Freetime freddie „Looked at the drawings“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Show me the …]
  - … und 3 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- teobalt>freddie +3 ab Tag 4 „crush“: He times her swims, keeps a column on her in four colors of ink and calls it logistics. Everybody can see it before he can. She is also, wi…
- freddie>teobalt +2 ab Tag 5 „friends“: The first person delighted to write her facts down and time her properly; she teaches him to swim in rope lanes at 06:40 and to lose. With …
- freddie>sunny -1 ab Tag 1 „rivals“: Counts Freddie's dives since the ferry; Freddie stays under a little longer each time to keep her interested. Swim squad, races at dawn, no…
- freddie>eberhart -1 ab Tag 1 „rivals“: Beat her in the second placement round. She hummed across the table; he found it 'not unpleasant'. She has drawn him as a lobster and means…
- freddie>tomi -1 ab Tag 1 „rivals“: She beat him in the first placement round, and says everywhere that he is right about sleeves.
- freddie>baylee +2 ab Tag 8 „friends“: Helps Sunny get him used to the shallows; to Freddie he is a very large, very polite seal.
- freddie>odalys +2 ab Tag 1 „friends“: Two helpings and nobody pours anything: the reason she comes down from the Tower for supper.

Änderungen in Szenen:
- Haltung sunny→freddie +1 (Liked that Freddie is scheming to beat her) — `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 …]
- Haltung freddie→baylee +1 (Said the seaweed suits her) — `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie › wenn follow_nathan && follow_baylee]
- Haltung freddie→sunny +1 (Jumped in after her) — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „…]
- Haltung sunny→freddie +1 (Stays down longer every time I count) — `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“)
- Haltung freddie→sunny +1 (Counts me every day, nearly properly) — `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“)
- Haltung freddie→teobalt +1 (Times her swims properly) — `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- Haltung freddie→teobalt +1 (Wrote her sea facts down) — `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- Haltung freddie→teobalt +1 (Kept a towel warm for her in his coat) — `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [Option „"Did you bring her a towel as well, Teobalt?"“]
- Haltung freddie→teobalt +1 (Left her a warm towel with her times) — `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [wenn !tf_helped && !tf_talk › wenn tf_left_towel › Option „…]
- Haltung freddie→teobalt +2 (Asked her to teach him to swim, every day) — `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Ask her to teach you. Lanes and all. You time her,…]
- Haltung teobalt→freddie +2 (Said yes to lanes and no end date) — `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Ask her to teach you. Lanes and all. You time her,…]
- Haltung freddie→teobalt +2 (Learned he keeps a gold column about her) — `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]
- Haltung teobalt→freddie +2 (She wrote in his format: lanes, tomorrow) — `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]
- Haltung teobalt→freddie +2 (She counted his mornings and told him to get in) — `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together]
- Haltung freddie→teobalt +2 (He sat on the beach nine mornings timing her) — `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together]
- Haltung freddie→teobalt +1 (He came back and apologized in four numbered items) — `tf_race` (Tag 12–26, „Teobalt verliert ein Rennen“)
- Haltung freddie→tomi +1 (He was gracious about losing to her) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_freddie_seen]
- Haltung bex→freddie +1 (Caught one of her references) — Freetime bex [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn…]

### Flags rund um Winifred "Freddie" Camara (gesetzt → gelesen)

- `chal_freddie_no` ← `chal_freddie` (Tag 1, „Duell mit Freddie im Flachwasser“) → nirgends gelesen
- `deck_remark_freddie` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) → nirgends gelesen
- `deck_skipped_freddie` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) → nirgends gelesen
- `flag_freddie_game` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) → `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“), `chal_freddie` (Tag 1, „Duell mit Freddie im Flachwasser“)
- `freddie_gave_arrows` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) → nirgends gelesen
- `freddie_gift_refused` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) → nirgends gelesen
- `freddie_go_game` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) → `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)
- `freddie_held_jacket` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) → `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“), `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“), Logik in 71-q-freddie.js, Logik in 93-talk-g2.js, +2
- `freddie_jumped` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_sunny` (Tag 1, „Sunny auf der Reling“), `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), +1
- `freddie_said_brothers` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“), `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) → `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)
- `freddie_said_design` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) → `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)
- `freddie_swim_in` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) → `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“)
- `freddie_talked_down` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) → nirgends gelesen
- `fullname_freddie` ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `pl_enc_freddie` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `q_freddie_nmiss` ← `q_freddie_night` (Tag 13–80, „Every Creature in the Sea V – A Ghost in a Red Scarf“) → Logik in 71-q-freddie.js
- `q_freddie_waited` ← `q_freddie_beach` (Tag 16–90, „Every Creature in the Sea VIII – Waits on the Beach“) → Logik in 71-q-freddie.js
- `rel_sunny_freddie` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“), `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“), `sunny_cove` (Tag 22–25, „Driftwood Cove: Baylee schwimmt, zweite Tauchstunde“), +2 → nirgends gelesen
- `rel_teobalt_freddie` ← `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“), `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) → nirgends gelesen
- `tf_freddie_knows_towel` ← `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
