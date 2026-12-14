---
id: sunny
kind: profile
---

# Sunniva "Sunny" Aldane — Profil

> Grundlage: Bibel `cast.CAST.sunny` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Sunny ist genau so fröhlich, wie sie wirkt, und das ist auch eine Disziplin: Sie hat beschlossen, nicht bitter zu werden, so wie sie früher beschloss, um fünf aufzustehen. In Coralhaven hieß es, sie fahre zu den Spielen. Dann kamen das gerissene Labrum mit siebzehn und zwei Operationen, und die Zeiten kamen nicht wieder. Das Spiel lernte sie in Physio-Wartezimmern, das Stipendium hat das Loch gefüllt („they wanted a lifeguard and a face for the brochure“). Unter dem Tempo liegt eine Stoppuhr: Mit sechzehn erreichte sie einen ertrinkenden Jungen vierzig Sekunden zu spät. Seitdem sagt sie alles sofort, mag sofort, handelt sofort, und sie sieht im Wasser nie weg. Was sie nicht erwartet und was sie am meisten trifft: dass jemand fragt, was sie *denkt*, und es dann benutzt.

## Stimme
- **Laut, direkt, in der Mitte des Satzes lachend.** Kurze Hauptsätze, Ausrufe, Sport als Bild für alles: „"I play fast, I lose fast, I win faster."“ (`talk_sunny_week2`). Komplimente kommen in der ersten Minute: „"Nice shoulders, by the way. That's a compliment, don't make it weird."“ (`meet`).
- **Sonnenküsten-Ton:** „mate“, „bloke“, „literally the job“, „you right?“, „Ha!“, „Fair's fair.“ Rechtschreibung amerikanisch, kein britischer Akzent (gilt nur für Maisie).
- **Kippt bei Wasser und Anfängern sofort ins Kurze und Ruhige.** „"No, it won't." Short and calm. "Nobody laughs at anybody in my water."“ (`talk_sunny_club_fair`), „"Past the rocks at night?" The grin is gone in one go.“ (`talk_sunny_evening1`). Ohne Übergang, ohne Predigt, danach kommt das Grinsen langsamer zurück.
- **Das Grinsen „wird dünner“**, wenn man sie als „the fun one“ oder „just the lifeguard“ abtut. Sie widerspricht mit einem Satz, nicht mit Gekränktheit: „"I do the fun bit so people are near me when it stops being fun."“ (`talk_sunny_post_placement`).
- **Zählen:** Köpfe, Bahnen, Pfiffe, Sekunden („Whistle count: fourteen.“, „If you lose count, I'm adding two.“). Zahlen sind bei ihr Zuneigung und Kontrolle zugleich.
- **Anrede für Rowan:** „Wildcard“ (Standard), „Vance“ beim ersten Mal, „mate“ wenn sie ihn ermahnt, „Rowan“ erst, wenn es ernst wird oder sie ihn wirklich mag („Weak, Rowan. Weak.“). Noor ist „Noor“ oder „my roommate“, nie „the judge“ als Spott.
- **Tic:** „No dramas“. Laut Bibel höchstens einmal je Szene und in den meisten nicht. Der Code nutzt es oft (evening1, club_fair, town, Vorrat). In neuen Szenen sparen, am besten dort, wo eben doch ein kleines Drama war.
- **Was sie NIE sagt:** „too late“ über sich, „later“ als Ausrede, „maybe“ als Antwort, etwas Spöttisches über einen Anfänger, „relax“ über Wasser. Kein Wort über den Jungen am Strand (in Akt 1 überhaupt nicht ausgesprochen). Sie schmollt nicht und redet nicht hintenrum; Klatsch über Noor nur als stolze Medaillentabelle. Romanze nur als späte fünfte Option (`42c-sunny-route.js`, Spielgestalter 9.12.2026): Sie flirtet von Anfang an offen, aber außer `sunny_stand` eröffnet keine Zeile eine Route.

## Dialogproben
- Stranger, Begrüßung: "Hey, Wildcard! You look like a man who's never been in the sea before eight. Fixable."
- Friendly, Begrüßung: "There he is! Wet high five, no refunds. What's the board say? Don't tell me, I'll guess. Up."
- Friend, Begrüßung: "Rowan!" She stops a whole meter early, for once, and grins. "I've been saving you a lane. Don't make a face. It's a nice thing."
- Trusted, Begrüßung: "You right?" Not a greeting. She waits for the real answer, hands flat on the rail where you can see them.
- Ärger (Wasser): "Out. Now. You can argue on the sand. I'll even let you win."
- Ärger (abgetan): "'Just.' That's the word, isn't it. Say the sentence again without it and see if it's still true."
- Verlegenheit: "You asked what I *think*." She laughs, too loud, and then doesn't. "Nobody asks that. Give me a sec. I've got loads."
- Freude: "Baylee floated! Three whole seconds, face up, like a big happy log! I cried. Don't tell him. Tell him."
- Über ihr Deck: "Nothing stays where you put it. Your big Creature? Slid. Your plan? Slid. Me? Laughing."
- Nach einer Niederlage: "Ugh! Good! Again! No, wait, I overcommitted. I always overcommit when it's slow. Write that down for me."
- Rat zum Matchup (wenn Rowan fragt, `sunny_like_3`): "Your Storm deck waits. Against waiters, you go first and you go hard. Against me, you wait. I hate that. Use it."
- Wenn Rowan die Schulter kennt (`sunny_x_shoulder`): "Shoulder's fine for this. It's fine for everything except the thing it was for. No dramas. Mostly."

## Geheimnisse
- **Die vierzig Sekunden** (Bibel `secret`, `sunny_8`, `sunny_fear`, tief): Mit sechzehn, freiwillig bei einer Surf-Patrouille, erreichte sie einen ertrinkenden Jungen vierzig Sekunden zu spät.
  - Weiß es: niemand auf der Insel (Baraka ahnt etwas: er misst ihre Bahnen und sagt die Zahl nie).
  - Freigabe: in Akt 1 **nicht erzählt**. Höchstens ab Trusted die Andeutung „I don't do 'later'. Long story. Not today's.“ Die Geschichte gehört `sunny_e4` (Akt 2, nach einem Fund an den Duel Terraces).
  - Sichtbar ab Woche 1 nur als Verhalten: nie wegsehen, Köpfe zählen, nicht vom Stuhl gehen, das jähe Ende des Grinsens bei Leichtsinn.
- **Die Schulter und die Spiele:** gerissenes Labrum, zwei Operationen, Zweite über 200 m Schmetterling bei den nationalen Junioren um eine Handbreite. Möglich schon in `chat_sunny`.
  - Sie erzählt es als lustige Geschichte. „Next time“ kränkt sie (es gibt keins).
  - Die Narbe darf ab Friendly sichtbar sein und von Rowan bemerkt werden (Bibel `sunny_6` „Notice the surgical scar“).
- **Fröhlichkeit als Entscheidung:** „I decided not to be bitter. Same as deciding to get up at five.“ Nur Friend/Trusted, nur einmal. Neuer Schlüssel (Vorschlag): `sunny_x_decided_cheerful`.
- **Das Broschürengesicht:** Das Stipendium wollte eine Rettungsschwimmerin und ein Gesicht für die Broschüre. Sie weiß es und lacht darüber, solange niemand es ausspricht. Erzählt in `talk_sunny_brochure` (ab Tag 12, ab Friend, Schlüssel `sunny_x_brochure`): „Page four, in the pool, laughing at nothing.“ Fragt Rowan, was *sie* wollte (`sunny_asked_want`): „A pool that wasn't home. Long story. Not a brochure one.“ Das ist die einzige Andeutung der Spiele in Akt 1; die Spiele selbst bleiben zu.
- **Die Angst, die Lustige zu sein, die keiner ernst nimmt** (`sunny_9`, offen): Bibel nennt Dating-Stufe nach einer Abwertung. In Akt 1 nur Trusted und nur als Satz nach einer konkreten Kränkung (Ashton, Coach), nicht als Bekenntnis.
- **Akt-2-Material, in Akt 1 tabu:** der Fund an den Duel Terraces, die Herzdruckmassage an jemandem, der atmet, Station B und Camille. Ebenso ihr Wunsch, „{H}“ herauszufordern, und alles aus `guest` (Ersatzfigur ab Tag 27).

## Wünsche und Ängste
- **Will:** schnell genug sein, diesmal, und dabei ernst genommen werden (`sunny_want`).
  - Konkret in Akt 1: ein Rennen finden, für das sich das Tempo lohnt (Rox: „an engine and no race“), Eberhart im Rückspiel schlagen, Baylee zum Schwimmen bringen, das Swim Meet (Tag 17) für Rare Hall gewinnen.
  - Und einmal „correct and on time“ sein statt „correct and early“.
- **Mag:** Direktheit; gemeinsame Bewegung (Schwimmen, Laufen, Tragen); um ihre Meinung gefragt werden und sie benutzt sehen (`sunny_like_3`, offen); Leute, die etwas versuchen, worin sie schlecht sind.
  - Außerdem: erwiderte Komplimente ohne Verlegenheit (`sunny_like_5`, offen), frühe Morgen, kaltes Wasser, große Frühstücke, Freundlichkeit zu Baylee (`sunny_like_7`, offen), herausgefordert werden.
- **Angst:** wieder vierzig Sekunden zu spät zu sein (`sunny_fear`, offen); daneben, nur die Lustige zu sein.
- **Mag nicht:** „just“ the lifeguard, Zaudern und gemischte Signale, Spott über Anfänger, Leichtsinn am Wasser, vom gefährlichen Teil ausgeschlossen werden (`sunny_dislike_5`, offen), Schmollen (`sunny_dislike_6`, offen).

## Stärken und Schwächen
- **Stärken:**
  - Liest Körper, wie Noor Regeln liest: zitternde Hände, kalte Lippen, wer zu lange unten ist.
  - In echter Gefahr kurz, ruhig und praktisch.
  - Geduldig mit Anfängern, ehrlich in beide Richtungen („tells them just as plainly when she has stopped“), großzügig (Pengu als Trophäe), eine geborene Mannschaftsfrau („That's teamwork. That's roommates.“).
- **Schwächen:**
  - Kann nicht warten. Im Spiel überzieht sie gegen langsame, zähe Gegner (Bibel `duel.tilt`), im Unterricht steht sie hinten.
  - Plant nicht („no race“). Antwortet vor dem Ende der Frage.
  - Steht Leuten zu nah, bevor sie gefragt hat; nimmt ein Nein gut, aber erst nach dem Schritt.
  - Kann den Stuhl nicht verlassen, auch nicht, wenn es ihr guttäte.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** „Wildcard“. Mag ihn laut und sofort oder vergisst ihn bis zum nächsten Rennen. Bietet Wettrennen, Termine (sechs Uhr, Swim Squad mittwochs), den Rat mit den Armen unter dem Tisch.
  - Sinnvolle Optionen: ja oder nein ohne Zaudern, mitschwimmen, mitzählen, zugeben, dass er langsam ist.
  - Fehlgriffe: „the fun one“, „just watching“, „relax“ am Wasser, Spott über Baylee, Nachtschwimmen hinter den Felsen.
- **Friendly (26–50):** Wet high fives, „I'll keep you“. Nimmt ihn zum Morgenschwimmen mit, erzählt von Noor (Medaillentabelle, Berufungen), Ashton (fünf Tage) und Coach Delgado.
  - Neue Optionen: sie um Rat zu einem Matchup fragen und ihn befolgen (`sunny_like_3`, Vorstufe `sunny_e2`). Bei Baylees Stunde helfen. Ein Rennen bis zum Ende durchziehen (`sunny_e1`). Ein Kompliment zurückgeben, ohne rot zu werden (`sunny_like_5`).
- **Friend (51–75):** Bleibt einen Meter früher stehen, „saving you a lane“. Erzählt die Schulter ohne Pointe zu Ende, Coralhaven, das Broschürengesicht.
  - Neue Optionen: sie zum Swim Meet anfeuern oder für Commons mitschwimmen. Sie ernsthaft fragen, wofür sie schnell sein will. Ihr einen Platz im „gefährlichen Teil“ lassen (Sturm Tag 23: Läden sichern, Boote, nicht zurückhalten).
  - „Where do I stand?“ (Bibel `sunny_e3`, `sunny_stand`, Tag 20 nach dem Cup-Finale oder Tag 21, ab Friend): Sie sagt zuerst ihr Warum (er geht ins Wasser und zieht durch; mit `sunny_advice_taken`: er hat sie „in den Plan“ geholt; mit `sunny_asked_want`: er fragte, was sie wollte), dann fragt sie. Jede klare Antwort ist richtig, Gemurmel ist falsch (−1). Die Romanze („The same kind. I like you too.“) gibt es nur ohne Route und ohne aktuelle Nächte mit Freya (`STORY.romance.lateOpen`); sonst antwortet Rowan ehrlich mit dem Namen der Partnerin bzw. „There's Freya“, und sie nimmt es sportlich.
- **Trusted (76–100):** „You right?“ und wartet. Lässt ihn sehen, dass die Fröhlichkeit eine Entscheidung ist. Sagt einmal „I don't do 'later'“, ohne die Geschichte.
  - Neue Optionen: bleiben, ohne zu trösten. Ihr sagen, dass er sie ernst nimmt, und es mit einer Frage beweisen.
  - Romanze nur über `sunny_stand` (späte fünfte Option, nicht in der 42b-Liste `CANDS`). Davor ist ihre Wärme körperlich, aber unverbindlich. Mit Route (`romance_sunny`): Nachtschwimmen an der Driftwood Cove (`sunny_swim`), innerhalb der Felsen, bis zu einem Kuss; „You right?“ ist ihre Einwilligungsfrage, ein Nein nimmt sie sofort an. Danach steht sie so nah, wie sie will („That's the right distance now. I've measured.“).
  - **Als Partnerin anhänglich (clingy)** — ihr Unterscheidungsmerkmal unter den Routen, weil sie ihn selbst erobert hat: Sie taucht überall auf, „zählt“ ihn („One.“), klopft um Viertel vor sechs, pinnt Zettel an Bungalow 7, hängt sich an seine Flosse. Liebevoll und komisch, nie eifersüchtig, nie kontrollierend; jede klare Grenze nimmt sie sofort an und mag ihn dafür (+1). Rowan kann es genießen, sanft begrenzen oder necken (`vars.sunny_cling`). Einmal wird es zu viel (`sunny_hold`), und sie sagt, warum sie festhält; danach gelten „neue Regeln“: morgens und abends zählen, dazwischen „allowed out of my sight. Allowed. Not encouraged.“

## Wissenstore
- `sunny_x_shoulder` / `sunny_x_second_nationals`: **weiß er es**, spricht sie von „the thing it was for“ ohne Erklärung. Bei „You must have won loads of medals“ (`talk_sunny_day2`) sollte die Zeile dann anders klingen („You know about the hand.“). **Nicht:** Medaillenfrage kränkt (−1), wie im Code.
- `sunny_invited_swim` / sechs Uhr (`sunny_x_evening_swim`): **ist er gekommen**, rechnet sie mit ihm („Your lane. I checked.“). **Nicht gekommen:** fragt einmal, nie vorwurfsvoll, dann nicht mehr.
- `rowan_x_ff_swam_out` (Tag 12, `ff_reckless`): **ist er in der Nacht hinausgeschwommen**, ist sie bis Woche 3 eine Spur kühler am Wasser und sagt es einmal klar: "You scared me. I don't say that. I'm saying it." **Nicht:** nichts.
- `rowan_x_ff_drunk` / `ff_sunny_walked`: **hat sie ihn heimgebracht**, ein trockener Rückbezug ohne Moral („Glass of water on the step. Did you drink it? Don't lie, I counted the glasses.“).
- `sunny_x_medal_table`: **weiß er es**, darf er neue Einträge vorschlagen. Sie nimmt nur, was Noor wirklich gebogen hat; Klatsch lehnt sie ab („Medals are earned, mate.“).
- `sunny_x_brochure`: **weiß er es**, vertraut sie ihm Ernstes an (Swim Meet, Cup-Taktik). **Nicht:** Grinsen und Themenwechsel.
- `sunny_advice_taken` (`talk_sunny_advice`, ab Tag 9, ab Friendly): **hat er ihren Rat angenommen**, fragt sie nach, ob er „first and hard“ gespielt hat (Vorrat), und nennt es in `sunny_stand` als Grund. **Nicht:** nichts.
- `sunny_x_no_later` (`sunny_hold`, nur Route): „I don't do 'later'. If I've got something good, I hold on to it now.“ Kennt er die Schulter (`sunny_x_shoulder`), nennt sie sie als „one thing that was there one day and gone the next. There's another one. It's not today's.“ Die Spiele und der Junge am Strand bleiben zu (Akt 2, `sunny_e4`).
- `sunny_x_likes_rowan` (`sunny_stand`): Sie hat es gesagt, „the other kind“. Danach nie wieder so tun, als sei es nur Flirt; ohne Route bleibt sie freundlich und hält die Tür offen („Six a.m. I'm not hard to find.“).
- `sunny_x_swam_crossing_alone` / `sunny_x_forty_seconds` (Quest „Forty Seconds“, `q_sunny_start`): **weiß er es**, hat sie ihn als einzigen ins Boot geholt, weil er nicht abrundet; „Everyone else rounds down.“ Der Junge am Strand bleibt auch hier zu (Akt 2, `sunny_e4`).
- `q_sunny_lied` (Lüge bei zwei Dritteln, Quest gescheitert): Sie spricht es nie an. Spätere Zeiten, um die es ihr ernst ist, fragt sie nicht mehr bei ihm ab. **Nicht:** Vorwurf oder Drama.
- `q_sunny_ruin` (Schulter im Rennen aufgegeben): für `sunny_e4` eine Zeile mehr; sie hat ihn „right there“ gehabt, als es nicht ging.

## Kontinuität
- **Schon erzählt, nie wiederholen** (Tag 1):
  - Reling barfuß, Kartenstapel blind gefangen; Eimer Meerwasser („Second time I asked“); „I like you. There, said it.“
  - Liegestütze-Spiel (`flag_sunny_game`), Pengu als Trophäe (`sunny_gave_pengu`) oder abgelehnt (`sunny_gift_refused`).
  - Storm „doesn't slide. It just waits.“ Rowan las ihr Deck vor (`rowan_x_reads_decks`).
  - Butterfly, Coralhaven, Labrum, Physio-Wartezimmer, Zweite um eine Handbreite; Ashton „Great jaw. Knows it.“; Rennen mit Freddie bei Tagesanbruch; Freddies 310 Sekunden; Herausforderung immer abgelehnt („I don't look away from somebody in the water.“).
- **Placements:** 2–1 (Rafa, Leona geschlagen; gegen Eberhart verloren, „The fourth was afraid“). Stühle zu niedrig.
- **Freetime Woche 1:**
  - Arme unter dem Tisch schütteln; „Your kick's lazy“; fünf Bahnen um sechs in der Commons-Bucht; „Never past the rocks at night“.
  - „Engine, no race“; Ashton mit Rose am Beckenrand (Tag 2), Abendessen (Tag 3), Schluss mitten im Schwimmen (Tag 6).
  - „Correct, and early“; Hände flach auf dem Tisch; Rettungsstuhl auf dem Quad; vierzehn Namen.
  - Dampfend am Feuer, Medaillentabelle (drei Einträge, Feuer = Gold); Teig in Inselform; „I like knowing exactly where it is. The sea.“; Strand 14 Pfiffe, „Nobody watches the water but me.“
- **Woche 2:** elf Plätze hoch; Baylee lernt schwimmen (Gesicht im Wasser); Swim Meet am 17. („Commons need a fourth“); „Dear Whoever“, der Wecker „excessive“.
- **Story:** `bf_duels` (Planke, zwanzig Liegestütze im Meer); `bf_dance`; Tag 12 Freya's First Friday als Gast („No whistle“, leere Hände), zählt Köpfe, holt Leichtsinnige zurück, bringt Freya oder Rowan heim.
- **Aufbau der späten Route (Tag 9–18, `42c-sunny-route.js`):** Rat zum Matchup („Storm waits. Against waiters, you go first and you go hard.“, `talk_sunny_advice`); Broschüre (`talk_sunny_brochure`); ab Friend bleibt sie einen Meter früher stehen (`talk_sunny_week2`) und sagt „Rowan! Lane four's yours. I don't save lanes. So.“ (Vorrat ab Tag 10); vor dem Swim Meet: „Shout my name, specifically. The others have people.“ Priya (ab Tag 13): Sunny fragt im Gym, ob Rowan trainiert, zweimal anders. Ashton (ab Tag 13): „The lifeguard says your name now. I was 'mate', for five days running.“
- **Tag 20/21:** `sunny_stand` (siehe Haltung, Friend); mit Route `sunny_swim` (Driftwood Cove, neun Uhr, „One! … Easiest count I've ever done.“).
- **Route nach dem Date (Tag 21–25, `42c-sunny-route.js`, je ein Schritt pro Tag, `vars.sunny_step`):** `sunny_dawn` (Klopfen um 05:45, Becken um sechs, Tauchstunde 1: Atem anhalten am Beckenrand, 34 → 58 Sekunden, „Rule one, forever: never alone.“); `sunny_notes` (vier Zettel an der Tür, „Not worried. Counting.“, Nathan legt eine ROMANCE-Seite an); `sunny_cove` (Baylee schwimmt zwölf Sekunden allein, „Nobody tell him I cried.“; Tauchstunde 2: Druckausgleich „early and often“, Flossen, fünf Meter; Sonnenbrand); `sunny_hold` (zu viel, „I don't do 'later'“, neue Regeln); `sunny_reef` (ein einziges Klopfen um sieben; Tauchstunde 3 an der Riffkante, sieben Meter, Regeln „daylight, flat sea, the float, and me“, sie lässt ihm die Kante; Wadenkrampf); `sunny_springs` (Cliff Path, aufgeschürftes Knie, Hot Springs, Beine auf seinem Schoß; Rowan zählt sie: „Two. You forgot yourself.“ → kommt auf die Medaillentabelle). Hat Rowan es mit Freya beendet (`freya_ended`), sagt sie es in `sunny_stand` („I waited, so it wouldn't look like pouncing.“).
- **Freddie (Ausbau 9.12.2026, engste Person der Partnerin; Akt 1 nur Freundschaft und Komik):** **`sunfred_count`** (Tag 13–19, 17:00, Commons-Bucht, nach `met_sunny`, auch ohne Route): Sunny zählt Freddies Tauchgang vor Mamas Abendessen laut („I've counted her since the ferry. I think she does it to keep me interested.“), 320 Sekunden, rundet ab; mit `tf_together` misst Teobalt nach („Three hundred and twenty-six. And a fraction.“); Abmachung „whoever's wrong says 'well swum' first“ (`sunny_x_counts_freddie`, `freddie_x_stays_down`). **`sunfred_gull`** (Tag 21–26, nach `sunfred_count`): 350 gegen 345, Freddie hat Sunny als Möwen-Karte gezeichnet („safety chip“, `freddie_x_gull_card`). Auf der Route: Freddie in `sunny_cove` (Buddy, „Nobody dives alone. Not even you.“) und `sunny_reef` („Four things and a Freddie“; „Don't help, Rowan. Let her tow you.“), in `sunny_dawn` „five minutes and change“. Setzt `rel_sunny_freddie`. Vorrat in `POOL.sunny` (Graph „out of spite“, Hai-Luftmatratze).
- **Feste Details:** R202 mit Noor. Roter Blazer mit blauem Kragen über Badeanzug, Handtuch als Schal, nasser Pferdeschwanz, Brillenringe. Morgens zwei Kilometer, abends sechs Uhr Commons-Bucht.
  - Rettungsstuhl im Becken, Swim Squad mittwochs. Becken (laut `talk_sunny_day2`) bis halb zehn abends; Lifeguard unter Barakas Zertifikat.
- **Flags, auf die Text reagieren MUSS:** `sunny_invited_swim`, `flag_sunny_game`, `sunny_gave_pengu`/`sunny_gift_refused`, `talk_sunny_squad`, `ff_reckless`, `ff_rowan_drunk`/`ff_sunny_walked`, `sunny_advice_taken`, `sunny_asked_want`, `sunny_stand_asked`, `romance_sunny`/`sunny_swim_done`; Variablen `sunny_step` (Fortschritt der Route), `sunny_cling` (+1 genießen, −1 Grenze; gelesen in `sunny_hold`, `sunny_springs`).
- **Gesetzt, aber nirgends gelesen:**
  - `bf_danced_sunny`, `chal_sunny_no`, `deck_skipped_sunny`, `fullname_sunny`.
  - `rel_ashton_sunny`, `sunny_gave_pengu`, `sunny_gift_refused`, `talk_sunny_squad` (außer club_fair).
  - Alle `ff_*`-Folgen außerhalb von `55-first-friday.js`.
- **Quest „Forty Seconds“ (`71-q-sunny.js`, Tafel-Modul `71-q-sunny-board.js` / `STORY.crossing`; Start Tag 9–66 nach Bibel sunny_e2):**
  - Vorher Baylees Schwimmstunde (dienstags und donnerstags um vier, flaches Becken; „Stand in the shallow end and be boring“; Sunny lässt das Brett auf halber Strecke los, Baylee schafft die erste Breite allein, `q_sunny_lesson_done`).
  - Start um 05:45 in Mamas Küche: Baylee brät um sechs Eier für alle, die im Wasser waren. Sunny nass, Salz auf der Schulter: „Pool. Two k.“ Sie ist die Bay Crossing (Lighthouse Rock zum Bootshaus-Slip) allein geschwommen, gegen ihre eigene Regel; alte Zeit umgerechnet 23:40, allein 24:20. „Forty seconds. That's all it is. Forty seconds.“
  - Sonntag um sechs im Hafen: Abels Beiboot und seine vier Regeln. Danach bis zu sechs Trainingsmorgen um halb sechs am Slip (Mo/Di/Do/Fr), Rowan mit ihrer Stoppuhr („Mine since I was twelve.“). Der Haken in der rechten Schulter: sagt Rowan, was er sieht, steigt sie wütend aus und ist am nächsten Morgen „Clean.“; „weiter“ und bloße Sorge machen es schlimmer. Baylee am Slip: „Fast.“ (4:58, „First time since the shoulder.“).
  - Rennen an einem Samstag rund zwei Wochen nach der Bootsstunde (frühestens Tag 34, Gewitter am Donnerstag- oder Freitagabend: eine Woche später, O-155). Bei zwei Dritteln „Time?“. Unter 23:40: Noor schreibt an und zeichnet als Zeugin; darüber: Sunny schreibt selbst „S. ALDANE, Zeit, + R.“, „N seconds. Ask me again in spring.“ Form: nasser Kuss auf die Wange an der Boje, die Stoppuhr für Rowan („Keep it. You're better at it than me.“). Lüge: sie merkt es am Ziel, sagt nichts, nimmt die Uhr zurück. Schulter kaputt: sie hört auf, Rowan zieht sie ins Boot, Schlinge für zwei Wochen.
  - Visitor-Fassung (Sunny ist Wirt, ab Tag 27 bis `memories_back_sunny`): gute, menschliche Zeiten, je Morgen höchstens eine Kleinigkeit (wartet auf die Zeit / lacht erst am Satzende / will das Boot näher); im Rennen fragt sie nicht, sieht ihn erst an, dann die Tafel; der Kuss eine Spur zu lang. Nichts Übernatürliches (kein trockenes Haar, keine gleichen Zeiten). Danach: die echte Sunny erinnert sich wie an einen Traum, ohne Kälte; „just to feel it“ schwimmt sie die Strecke noch einmal (23:51, `q_sunny_feel`).
  - Verpasst Rowan zweimal einen festen Termin (Bootsstunde oder Rennen), endet die Quest ohne ihn (`q_sunny_lapsed`): Abel rudert sie vor der Fähre, 24:03, „It didn't feel like mine.“, sie nimmt die Uhr zurück (O-156). Nach dem ersten verpassten Sonntag entschuldigt sich Rowan („Sorry about Sunday.“): sie macht keinen Witz daraus, was schlimmer ist.

## Beziehungen
- **Noor** (R202): anderer Takt, andere Lautstärke, „absurdly well“. Sunny führt die Medaillentabelle, legt Berufung bei „Dear Whoever“ ein, pfeift Noor am Strand an und schickt alle Swim-Squad-Leute an den Judge-Circle-Tisch.
  - Sie ist stolz auf Noor und darf es ihr nie sagen („She'll make a ruling about it.“).
  - Noors Bibel-Satz „she reads people's bodies the way Noor reads rules“ ist das Paar in einem Satz.
- **Baylee:** ihr stolzester Schüler, „six foot seven and scared of the shallow end“; wer über ihn lacht, verliert sie (−2).
- **Ashton:** fünf Tage in Woche 1, „all fun, then all foreground“, Schluss mitten im Schwimmen. Keine Bitterkeit; eine Entschuldigung würde sie mit verschränkten Armen anhören.
- **Rox Delgado** (Coach, Mentorin): „engine and no race“. Die einzige, die mit ihr wie mit einer Athletin redet; Rox will ihr ein neues Rennen finden.
- **Baraka** (Zertifikat): misst ihre Bahnen, sagt die Zahl nie; sie schwimmt ihm schon davon (`sunny_x_outswims_baraka`).
- **Saoirse** (Surflehrerin, „favorite bad influence“), **Priya** (Morgen-Rivalin, Bogen gegen Schwimmen), **Trixie** (Klippenpfad im Volltempo, Streit über Bienen), **Ed** (hat sie zweimal aus dem Wasser geholt, sorgt sich mehr, als sie zeigt).
- **Selene** (Spa-Flur, Schichttausch), **Pippa** (Fotos am Becken, Lakritz), **Freddie** (Rennen bei Tagesanbruch; Sunny „rundet ab“ beim Zeitnehmen; engste Freundin: zählt sie jeden Tag vor dem Abendessen in der Commons-Bucht, `sunfred_count`/`sunfred_gull`, und lässt sie bei den Tauchstunden mitschwimmen).
- **Eberhart** (Rückspiel offen), **Senna** (Rivalin, Becken gegen Wellenbrecher, einmal im Monat), **Hedda** (Mittelbahn, „like she's handing out leaflets“).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **weiblich (she/her)** · CP · rare R202 · Deck „Slip 'n Slide“ · romanceable

### Auftritte in erzählten Szenen (36)

- Tag 1 08:00 · `meet_sunny` (character/optional, 120 Zeilen) — Auf der unteren Relingstange über dem Kielwasser sitzt Sunny Aldane barfuß, fängt einen halben Kartenstapel blind hinterm Rücken, macht Rowan ein Kompliment üb…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 12 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 13:56 · `pl_r1_watch` (spine/optional, 3 Zeilen) — Während Rowan wartet, spielen an den anderen neunzehn Tischen noch alle Paarungen der Runde 1. Er kann jedem Tisch zusehen (plw1) und, sobald ein Spiel vorbei …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 4 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 2 · `rl_teammates` (spine/optional, 4 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 5 20:05 · `bf_dance` (spine/skippable, 3 Zeilen) — Nach dem Singen tragen Rafa und Baylee ein Bankett auf ausgehängten Bungalowtüren heran, Ed spielt seine drei Akkorde, Jessica holt ihre Geige, Tobias erkennt …
- Tag 5 20:15 · `bf_duels` (spine/skippable, 5 Zeilen) — Teobalt läutet die Feuerschein-Duelle ein: keine Hologramme, keine Uhr, keine Rangliste, „Winner stays“. Inya hält die große Planke sechs Spiele lang, bis Gide…
- Tag 9–66 05:45 · `q_sunny_start` (side/skippable, 16 Zeilen) — Rowan wacht um Viertel vor sechs auf und folgt Sunnys Lachen in Mamas Küche, wo Baylee für alle, die im Wasser waren, Eier brät. Sunny sitzt tropfnass mit Salz…
- Tag 9–66 16:00 · `q_sunny_lesson` (side/skippable, 4 Zeilen) — Dienstags oder donnerstags um vier im flachen Becken: Rowan hilft bei Baylees Schwimmstunde, wie Sunny es will („Stand in the shallow end and be boring“). Mit …
- Tag 9 · `talk_sunny_advice` (side/optional, 7 Zeilen) — Rowan fragt Sunny ernsthaft um Rat zu einem Matchup. Sie rät „Storm waits; go first, go hard“ – und merkt erst danach, dass sie jemand gefragt hat, was sie *de…
- Tag 12 20:25 · `ff_talks` (character/optional, 7 Zeilen) — An der Cove kann Rowan sieben Figuren ansprechen: Freya (vor dem Trinken oder schon laut), Trixie am leuchtenden Wasser, Hedda mit dem Wasserkrug, die Rettungs…
- Tag 12 21:15 · `ff_swim` (spine/skippable, 5 Zeilen) — Um Viertel nach neun rennen alle ins schwarze, grün leuchtende Wasser. Geht Rowan hinein, hört er eine Stimme im Dunkeln (Freya, Saoirse oder Sunny) und rät, w…
- Tag 12 22:50 · `ff_late` (side/skippable, 4 Zeilen) — Die Party dünnt aus: Cas (und ggf. Sammy) gehen, Freya tanzt barfuß am Feuer, Rowan sitzt mit Saoirse, Trixie oder Sunny, bis gegen eins Freyas Glanz plötzlich…
- Tag 12 · `talk_sunny_brochure` (side/optional, 6 Zeilen) — Rowan fragt, warum die Akademie Sunny wollte. Offizielle Antwort: Stipendium; echte: „a lifeguard and a face for the brochure“. Die zweite Frage – was *sie* wo…
- Tag 13–19 17:00 · `sunfred_count` (side/optional, 11 Zeilen) — Vor Mamas Abendessen zählt Sunny in der Commons-Bucht laut Freddies Tauchgänge, seit der Fähre und immer abgerundet; Freddie bleibt jedes Mal länger unten. Row…
- Tag 14–73 06:00 · `q_sunny_abel` (side/skippable, 6 Zeilen) — Sonntag um sechs im Hafen: Captain Stroud leiht an seinem freien Tag das Beiboot der Second Chance („I'll not lend her to a man who can't hold a line.“), lässt…
- Tag 15–80 05:30 · `q_sunny_train` (side/skippable, 44 Zeilen) — Bis zu sechs Morgen (Mo/Di/Do/Fr zwischen Bootsstunde und Rennen) um halb sechs am Bootshaus-Slip: Sunny schwimmt Längen (Slip-Boje zu den Moorings und zurück)…
- Tag 16 19:00 · `cup_practice` (side/optional, 3 Zeilen) — Nach der Anmeldung testet die ganze Klasse auf den Terraces: Rowan spielt ein echtes Testduell gegen Inya, Baylee, Noor, Sunny oder Ashton und schaut danach je…
- Tag 20 17:45 · `sunny_stand` (side/skippable, 32 Zeilen) — Nach dem Freshman Cup fragt Sunny Rowan geradeheraus, wo sie bei ihm steht – und sagt zuerst selbst, dass sie ihn mag und warum. Rowan antwortet: dieselbe Art,…
- Tag 20–25 · `sunny_swim` (side/optional, 9 Zeilen) — Das erste Date der Sunny-Route: Nachtschwimmen innerhalb der Felsen, ein Wettrennen zur Boje oder gemeinsames Treiben, und am Ende ihr ehrliches „You right?“.
- Tag 21–25 05:45 · `sunny_dawn` (side/optional, 16 Zeilen) — Am Morgen nach dem Nachtschwimmen klopft Sunny um Viertel vor sechs an Bungalow 7 und holt Rowan zum Pool. Erste Tauchstunde am Beckenrand: Atemanhalten von 34…
- Tag 21–25 12:30 · `sunny_notes` (side/optional, 6 Zeilen) — Vier Zettel von Sunny an der Tür von Bungalow 7 („Not worried. Counting.“, eine große Eins). Nathan liest sie alle vor und legt eine ROMANCE-Seite an.
- Tag 21–26 17:00 · `sunfred_gull` (side/optional, 7 Zeilen) — Das Zählen ist Alltag geworden: 350 s, Sunny sagt 345. Freddie hat Sunny als Karte gezeichnet, als Möwe, die laut ist, alles zählt und Pommes klaut („a safety …
- Tag 22–25 16:45 · `sunny_cove` (side/optional, 15 Zeilen) — Baylee schwimmt zwölf Sekunden allein (Bibel `sunny_e2`). Danach zweite Tauchstunde: Druckausgleich und Flossen, auf fünf Meter. Rowan holt sich einen Sonnenbr…
- Tag 23–25 07:00 · `sunny_reef` (side/optional, 20 Zeilen) — Ein einziges Klopfen um sieben (die neuen Regeln halten). Dritte Tauchstunde an der Riffkante auf sieben Meter; Sunny lässt Rowan die Kante allein sehen. Ein W…
- Tag 23–25 11:00 · `sunny_hold` (side/optional, 15 Zeilen) — Es wird zu viel: Sunny ist überall. Rowan spricht es an; sie sagt „I don't do ‚later‘“ und deutet an, warum sie festhält. Danach neue Regeln: morgens und abend…
- Tag 23–25 16:00 · `sunny_springs` (side/optional, 13 Zeilen) — Lauf auf dem Cliff Path mit aufgeschürftem Knie, dann die Hot Springs: ihre Beine auf seinem Schoß, höchstens ein Kuss. Rowan zählt sie zurück: „Two. You forgo…
- Tag 34–80 05:30 · `q_sunny_race` (side/skippable, 18 Zeilen) — Samstag früh: Noor mit der Startliste am Slip, Baylee mit dem Handtuch, Saoirse barfuß auf dem Dachfirst. Rowan rudert Sunny zum Lighthouse Rock; sie schwimmt …
- Tag 35–90 05:30 · `q_sunny_feel` (side/skippable, 5 Zeilen) — Nach der Rückkehr der echten Sunny (Visitor-Lauf, Sunny war Wirt) fragt Rowan, ob sie sich an die Überquerung erinnert. „Like something I dreamed.“ Am nächsten…
- Kurzauftritte (1–2 Zeilen): `ferry_docks`, `pl_r2_watch`, `pl_r3_watch`, `or_lunch_tables`, `rl_finale`, `or_tour_rare_tower_talks`, `lunch_5_tables`

### Kennenlernen (`met_sunny`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_sunny` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_sunny` (Tag 1, „Sunny auf der Reling“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `ff_talks` (Tag 12, „Gespräche an der Cove“), Freetime sunny, `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)

### Was Rowan über Sunniva "Sunny" Aldane erfahren kann (66 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `sunny_habit` [habit] 'No dramas' to wave off a problem — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Sieg]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `sunny_x_anime` [hobby] She only watches sports anime, and only to shout at the technique. — *möglich*: Freetime bex [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn !!s.vars && s…]
- `sunny_x_brochure` [history] She says the Academy wanted 'a lifeguard and a face for the brochure' when it gave her the sports scholarship; she is on page four, in the pool, laughing at nothing. — *möglich*: `talk_sunny_brochure` (Tag 12, „Das Gesicht für die Broschüre“)
- `sunny_x_card_tricks` [skill] She can flip half a deck into the air and catch every card behind her back without looking. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny]
- `sunny_x_counts_freddie` [relation] She has counted Freddie's dives since the ferry: every day before Mama's supper, in the Commons cove, out loud and rounded down. — *möglich*: `sunny_cove` (Tag 22–25, „Driftwood Cove: Baylee schwimmt, zweite Tauchstunde“) [wenn !(s.scenesDone || {})[id]]; `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“)
- `sunny_x_counts_heads` [habit] At a night swim she stands in the shallows and counts heads out loud, off duty or not. — *möglich*: `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_sunny]; `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) [wenn nicht s.vars.ff_voice === "freya" › wenn nicht s.vars.ff_voice === "saoirs…]
- `sunny_x_dorm` [history] She lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `sunny_x_evening_swim` [habit] She swims five lengths of the Commons cove at six every evening, two hundred meters point to point. — *möglich*: Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `sunny_x_eyes_ashton` [relation] She likes the look of Ashton ('great jaw, knows it') and means to tell him so by lunch. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]; `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“)
- `sunny_x_hands_visible` [habit] She keeps her hands flat where people can see them, as a lifeguard does with a swimmer. — *möglich*: `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_sunny]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_x_likes_rowan` [relation] She told Rowan straight out that she likes him, 'the other kind', because he gets in and finishes, and asked him where she stood. — *möglich*: `sunny_stand` (Tag 20, „Where do I stand“)
- `sunny_x_medal_table` [habit] She keeps a medal table of her roommate Noor's rare moments of rule-bending. — *möglich*: Freetime noor [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime noor [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_x_never_leaves_post` [habit] On shift she will not leave the lifeguard's chair, not even for five minutes: 'Nobody watches the water but me.' — *möglich*: `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [Option „[[sunny|The lifeguard]], who is still watching the water.“]; Freetime sunny [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]
- `sunny_x_no_later` [history] She doesn't do 'later': if she has something good, she holds on to it now, because things have gone before, from one day to the next. The long story is 'not today's'. — *möglich*: `sunny_hold` (Tag 23–25, „Zu viel“)
- `sunny_x_outswims_baraka` [skill] She already out-swims Baraka, who holds the certificate she lifeguards under; he will not tell her so. — *möglich*: Freetime baraka [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[F] › wenn k.indexOf(WHE…]
- `sunny_x_races_freddie` [relation] She is racing Freddie at dawn, and means to lend her the first race and take every one after. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]
- `sunny_x_rematch_eberhart` [plan] She wants a rematch with Eberhart, who beat her in the placements and told her that her fourth turn 'was afraid'. — *möglich*: Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_x_second_nationals` [history] She came second in the 200 meters butterfly at national juniors, by a hand's breadth, and still thinks about the hand. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]
- `sunny_x_shoulder` [history] Her shoulder went at seventeen: a torn labrum, two surgeries, and her times never came back. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]; `q_sunny_start` (Tag 9–66, „Forty Seconds I – Nass beim Frühstück“) [wenn !KNOWS(s, "sunny_x_shoulder")]
- `sunny_x_swim_lessons` [relation] She offered to teach Baylee to swim, and didn't laugh. — *möglich*: Freetime baylee [wenn nicht !!s.flags[k] › Option „"Sunny will teach you."“]
- `sunny_x_times_freddie` [habit] She times Freddie's swims, and, Freddie says, rounds down. — *möglich*: `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- `sunny_x_watches_freddie` [relation] She keeps a lifeguard's eye on Freddie and counts how long she stays under. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]; `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht !!(chat_freddie_1 && chat_freddie_2 && chat_freddie_3) && !chat_fred…]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done]
- `sunny_1` [trait] She is on a sports scholarship and lifeguards at the campus pool every afternoon. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done › wenn !met_sunny]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn freddie_jumped]; +8
- `sunny_2` [trait] She swims two kilometers before breakfast and thinks everyone should. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]; `sunny_dawn` (Tag 21–25, „Pool um sechs: erste Tauchstunde“); Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_3` [trait] She tells people she likes them the moment she decides it — and tells them just as plainly when she has stopped; she dated the rose-carrying Spectral boy for five days in week one. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `sunny_4` [trait] She picked up the game in physio waiting rooms and plays it like a sport. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]
- `sunny_5` [trait] She is teaching Baylee Halvorsen to swim and is fiercely proud of him. — *möglich*: Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_6` [trait] She grew up in Coralhaven, a reef town in the hot north, and was national-junior level in butterfly before her shoulder went. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]
- `sunny_7` [trait] She cannot sit still through a lecture and takes notes standing at the back. — *möglich*: `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn s.minutes > T_START]
- `sunny_8` [trait] She has pulled someone out of the water who did not make it, and never talks about that one. — **offen**
- `sunny_9` [trait] She is afraid of being the fun one nobody takes seriously. — **offen**
- `sunny_x_correct_early` [trait] She answers before the question is finished; Professor Santángel called her 'correct, and early', and she would like, once, to be correct and on time. — *möglich*: Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_x_hates_waiting` [trait, tief] She says waiting is what she is worst at: holding on to a thing she should have said until the moment has gone. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]
- `sunny_x_knows_where_sea` [trait, tief] She likes to know exactly where the sea is, even at night from the quay: 'Can't help it.' — *möglich*: Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_x_never_looks_away` [trait] She will not look away from anybody in the water, not for a game, not for anything. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [über isle_sunny › wenn nicht isle_sunny_done › Option „Challenge Sunny to a due…]; `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) [wenn nicht s.vars.ff_voice === "freya" › wenn nicht s.vars.ff_voice === "saoirs…]
- `sunny_x_sport` [trait] She treats every round like a race and warms up for it. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime sunny [wenn s.minutes >= 600 && ODD(s)]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `sunny_x_beach_lifeguard` [event] She lifeguarded the Beach Day at Driftwood Cove from the high chair, whistle ready for anyone. — *möglich*: Freetime cas [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]; Freetime marit [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime noor [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime sunny [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]; Freetime baraka [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[F]]; +1
- `sunny_x_crossing_shoulder` [event] Her shoulder went in the last third of the crossing; Rowan pulled her into the boat. A sling for a fortnight, no pool, and her name not on the board. — *möglich*: `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“) [wenn nicht STORM_EVE(s) > 0 › wenn !HOSTED(s) && SH(s) >= 3]
- `sunny_x_crossing_swum` [event] She swam the Bay Crossing from Lighthouse Rock to the boathouse slip with Rowan rowing beside her, and gave him her stopwatch: 'Keep it. You're better at it than me.' — *möglich*: `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“) [wenn nicht STORM_EVE(s) > 0 › wenn !(s.flags || {})[k]]
- `sunny_x_placement` [event] She went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime eberhart [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime rafa [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `sunny_x_placement_r1` [event] She beat Rafa in her first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id]]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `sunny_x_placement_r2` [event] She beat Leona in her second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id]]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `sunny_x_swim_squad` [event] She recruits for the swim squad from a lifeguard chair: early mornings, cold water, big breakfasts; the squad meets on Wednesday afternoons. — *möglich*: Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime baraka [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[F] › wenn k.indexOf(WHE…]
- `sunny_x_engine_no_race` [opinion] Coach Delgado says she has 'an engine and no race'; Sunny admits she does not always know what she is being quick for. — *möglich*: Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `sunny_want` [want, tief] To be quick enough, this time, and to be taken seriously while she is at it. — *möglich*: Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_x_forty_seconds` [want] She converted her best time from before the shoulder to the crossing: 23:40. Alone she swam 24:20. 'Forty seconds. That's all it is.' She wants it back, with Rowan in the boat and her stopwatch, because he does not round down. — *möglich*: `q_sunny_start` (Tag 9–66, „Forty Seconds I – Nass beim Frühstück“)
- `sunny_fear` [fear, tief] Being forty seconds late again. — **offen**
- `sunny_like_1` [like] Directness — say it or do it — *möglich*: `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) [wenn nicht s.vars.ff_voice === "freya" › wenn nicht s.vars.ff_voice === "saoirs…]
- `sunny_like_2` [like] Any physical activity shared: swimming, running, carrying — *möglich*: `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_sunny › Option „"Want company? I'll count the left side."“]
- `sunny_like_3` [like] Being asked her opinion and having it used — *möglich*: `talk_sunny_advice` (Tag 9, „Sunny gibt Rat“)
- `sunny_like_4` [like] People who try something they are bad at — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny › Option „"Badly. Mostly sideways."“]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_like_5` [like] Compliments returned without awkwardness — **offen**
- `sunny_like_6` [like] Early mornings, cold water, big breakfasts — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `sunny_like_7` [like] Kindness to Baylee — *möglich*: `sunny_cove` (Tag 22–25, „Driftwood Cove: Baylee schwimmt, zweite Tauchstunde“); `q_sunny_lesson` (Tag 9–66, „Forty Seconds 0 – Baylees Schwimmstunde“)
- `sunny_like_8` [like] Being raced — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_x_prefers_sea` [like] She would rather swim in the sea than in Rare Hall's fifty-meter pool, because the sea has weather. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `sunny_x_quiet_water` [like] She swims at six because the water is quiet then: just her and the line on the bottom of the pool. — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_dislike_1` [dislike] Being called 'just' the lifeguard or the fun one — *möglich*: `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [Option „"I love it. It's a really cute deck."“]; `talk_sunny_advice` (Tag 9, „Sunny gibt Rat“) [Option „"Bit much deck theory for a lifeguard."“]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_dislike_2` [dislike] Dithering and mixed signals — *möglich*: `sunny_stand` (Tag 20, „Where do I stand“) [Option „"I don't know. Maybe? I haven't really thought about it."“]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_dislike_3` [dislike] People who mock beginners — *möglich*: Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_dislike_4` [dislike] Recklessness around water — *möglich*: `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) [wenn nicht s.vars.ff_voice === "freya"]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `sunny_dislike_5` [dislike] Being left out of the dangerous part — **offen**
- `sunny_dislike_6` [dislike] Sulking — **offen**
- `sunny_secret` [secret, tief] Sunny was going to the Games; everybody in Coralhaven said so. A torn labrum at seventeen, two surgeries, and the times never came back. Pixel Parties filled the waiting rooms; the Academy's sports scholarship (they wanted a lifeguard and a face for the brochure) filled the hole. She is exactly as cheerful as she seems, and it is also a discipline: she decided not to be bitter, the way she used to decide to get up at five. Wound: at sixteen, volunteering on a surf patrol, she reached a drowning boy forty seconds too late. She does not do 'too late' any more — which is why she says what she feels at once, flirts at once, acts at once. Contradiction: the most carefree girl on campus is driven by a stopwatch. She is brighter than her grades; she reads people's bodies the way Noor reads rules. Private joke: she rates her roommate Noor's rare moments of rule-bending on a medal table.
She flirts first, fast and physically, enjoys it for its own sake, and is entirely fine with a no. What she does not expect is someone taking her seriously — asking what she thinks about a matchup, about the school, about anything — and that is the hook of her route. She is not jealous by temperament but she is honest: she will ask straight out where she stands.
{H=sunny?IN A SUNNY RUN (the Visitor wears her from Day 27, HOSTS.sunny) none of this is hers: Priya [priya], out on her own dawn run, finds the early victim on the terraces (e52_dawn); Baraka [baraka] takes her place as Camille's volunteer in ward B; 'Sunny' does lifeguard duty correctly, sits at no table where Rowan can see, and challenges nobody. Her 'too late' belongs to her return (sunny_e4/e5 rest, HOSTS._common.standing).|Dark turn: she is the pool's trained first-aider, and it is Sunny, out on her dawn run along the duel terraces, who finds one of the Visitor's early victims (by default the second; who and when depend on play): sitting at a top-terrace table on the duel terraces, a finished game in front of them, awake, breathing and knowing nothing. She does CPR on someone who is breathing perfectly, because she cannot make sense of it, and it shakes her badly — it is 'too late' with a pulse. Camille leans on her as an unofficial orderly in ward B, where the Assimilated lie. She cannot stand helplessness and will want to DO something: swim to the islet, hike to the crater, challenge '{H}' to anything at all. Keeping her from a reckless challenge without benching her is the task; she is the one who gets people physically out of places when it counts.} — **offen**
- `sunny_x_swam_crossing_alone` [secret] She swam the Bay Crossing alone at first light, with no boat and nobody watching, against her own rule never to swim alone, and told everyone at breakfast she had been in the pool. — *möglich*: `q_sunny_start` (Tag 9–66, „Forty Seconds I – Nass beim Frühstück“)
- `sunny_deck` [deck] Plays Slip 'n Slide. — **offen**

### Was Sunniva "Sunny" Aldane über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny › wenn ship_knows_wildcard]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done › wenn !met_sunny]; +4
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny › wenn !ship_knows_wildcard]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_built_table` He built a makeshift second table in the ferry lounge so that Gideon would finally play Inya. — `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht isle_noor_done › wenn met_noor › wenn ferry_table_settled]
- `rowan_x_swims_badly` He swims badly, 'mostly sideways'. — `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny › Option „"Badly. Mostly sideways."“]
- `freddie_x_races_sunny` She is racing Sunny at dawn and means to let Sunny think she is winning for a bit. — `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_su…]
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `rowan_deck` Plays Gather That Storm!. — `meet_sunny` (Tag 1, „Sunny auf der Reling“); `talk_sunny_advice` (Tag 9, „Sunny gibt Rat“)
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done › wenn placement_won]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done › wenn placement_lost]; Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]
- `rowan_x_freddie_jump` He held Freddie's jacket and told her to go when she dived off the ferry. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `sunny_stand` (Tag 20, „Where do I stand“) [Option „"There's Freya. It's not a love story, but it's not nothing."…]
- `teobalt_x_fond_of_freddie` He has fallen for Freddie, visibly to everyone before himself. — `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [wenn met_sunny]
- `rowan_x_firelight_duel` He played a firelight duel on plank two at the Bonfire Mixer. — `bf_duels` (Tag 5, „Duelle im Feuerschein“) [Option „Take plank two against the girl still steaming from the sea.“]; `bf_duels` (Tag 5, „Duelle im Feuerschein“) [wenn !!(s.duels || {}).bf_nathan || !!(s.duels || {}).bf_sunny]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_swam_out` At Freya's night swim he swam out past the rocks in the dark, and Sunny fetched him back. — `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) [wenn nicht s.vars.ff_voice === "freya"]
- `rowan_x_ff_drunk` He drank too much at Freya's First Friday, and Sunny walked him home. — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [wenn DR(s) >= 3]
- `eberhart_x_chairs_low` He thinks the chairs in the domes are too low, and told the floor judge so. — Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]
- `rowan_x_lazy_kick` He swims, but not fast; Sunny says his kick is lazy. — Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]
- `noor_x_bonfire_two_hours` She stayed at the Bonfire Mixer two hours instead of the one she had stated, and contests the gold medal Sunn… — Freetime sunny [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100 (Romanze: `system.ROMANCE_STAGES`). Im Code: `AFFV("sunny", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (138):
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Took the compliment“ [wenn nicht met_sunny › Option „"Thank you, I think. Nobody has ever complimente…]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Watched the trick“ [wenn nicht met_sunny › Option „"How did you catch all of those without looking?…]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Noticed the hair“ [wenn nicht met_sunny › Option „"Your hair is wet. It hasn't rained."“]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Made her list“ [wenn nicht met_sunny › Option „"Well enough that you won't have to fish me out.…]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Admitted he's bad at it“ [wenn nicht met_sunny › Option „"Badly. Mostly sideways."“]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Asked which Sunny“ [wenn nicht met_sunny › Option „"Is that the lifeguard asking, or you?"“]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Asked straight back“ [wenn nicht met_sunny › Option „"You've known me for about three minutes."“]
  - +3 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Said it back“ [wenn nicht met_sunny › Option „"I think I like you too. I'm just slower at it."“]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Played along“ [wenn nicht met_sunny › Option „"Race you where, exactly?"“]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Blushed“ [wenn nicht met_sunny › Option „Go red and say nothing.“]
  - +3 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Took the loss well“ [Sieg]
  - +4 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Did the push-ups“ [Niederlage]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Asked about her story“ [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]
  - -1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Said next time“ [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Took her seriously“ [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Took it in stride“ [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Asked about the early swim“ [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_sunny_x) && …]
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Close enough“ [Option „"Towel, goggle marks, wet ponytail. Water, then? Deepsea Idols, sharks,…]
  - -1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Called my deck cute“ [Option „"I love it. It's a really cute deck."“]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Talked it through“
  - +2 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Remembered six o'clock“ [wenn nicht isle_sunny_done › Option „"Is this where six o'clock happens?"“ › we…]
  - +1 `meet_sunny` (Tag 1, „Sunny auf der Reling“) „Got his feet wet“ [wenn nicht isle_sunny_done › Option „Stand in the water for a minute.“]
  - +1 `bf_duels` (Tag 5, „Duelle im Feuerschein“) „A good game by the fire“ [Option „Take plank two against the girl still steaming from the sea.“ › Sieg]
  - +1 `bf_duels` (Tag 5, „Duelle im Feuerschein“) „Did the push-ups without arguing“ [Option „Take plank two against the girl still steaming from the sea.“ › Niederl…]
  - +2 `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) „Raced me, badly“ [Option „Ask Sunny.“ › wenn !(s.flags || {})[k]]
  - +1 `talk_sunny_advice` (Tag 9, „Sunny gibt Rat“) „Asked what I think, and used it“ [Option „"Then I'll play it your way."“]
  - -1 `talk_sunny_advice` (Tag 9, „Sunny gibt Rat“) „Called me just the lifeguard“ [Option „"Bit much deck theory for a lifeguard."“]
  - -1 `q_sunny_lesson` (Tag 9–66, „Forty Seconds 0 – Baylees Schwimmstunde“) „Rushed my swimmer“ [Option „"Just let go of the wall. It's only a meter deep."“]
  - +2 `q_sunny_lesson` (Tag 9–66, „Forty Seconds 0 – Baylees Schwimmstunde“) „Helped with Baylee“
  - +1 `q_sunny_start` (Tag 9–66, „Forty Seconds I – Nass beim Frühstück“) „Caught me out straight“ [Option „"The pool doesn't have sand in it."“]
  - +1 `q_sunny_start` (Tag 9–66, „Forty Seconds I – Nass beim Frühstück“) „Saw it and said it“ [Option „"There's salt on your shoulder."“]
  - +1 `q_sunny_start` (Tag 9–66, „Forty Seconds I – Nass beim Frühstück“) „Made me promise“ [Option „"Deal. And no more swimming it alone."“]
  - +1 `q_sunny_start` (Tag 9–66, „Forty Seconds I – Nass beim Frühstück“) „Told me straight“ [Option „"I can't row."“]
  - +2 `talk_sunny_brochure` (Tag 12, „Das Gesicht für die Broschüre“) „Asked what I wanted“ [Option „"And what did you want?"“]
  - -1 `talk_sunny_brochure` (Tag 12, „Das Gesicht für die Broschüre“) „Talked about the face“ [Option „"Well, it's a good face for a brochure."“]
  - +1 `ff_talks` (Tag 12, „Gespräche an der Cove“) „Offered to watch the water with her“ [wenn nicht !!ff_t_sunny › Option „"Want company? I'll count the left side."“]
  - +1 `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) „Knew her voice in the dark“ [wenn nicht s.vars.ff_voice === "freya" › wenn nicht s.vars.ff_voice === "saoirs…]
  - +1 `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) „Stayed where she could see him“ [wenn nicht s.vars.ff_voice === "freya" › wenn nicht s.vars.ff_voice === "saoirs…]
  - -2 `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) „Swam out past the rocks in the dark“ [wenn nicht s.vars.ff_voice === "freya"]
  - +1 `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) „Kept her company on watch“ [Option „[[sunny|The lifeguard]], who is still watching the water.“]
  - +1 `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) „Trusted her with it“ [wenn nicht DR(s) >= 3 › Option „"Sunny, can you? I'll carry the cups."“]
  - +1 `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) „Got walked home“ [wenn DR(s) >= 3]
  - +1 `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“) „Rounded down with me“ [Option „Count her, and round down with Sunny.“]
  - +1 `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“) „Got in the water“ [Option „Go down with her.“]
  - +1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Told me the real number“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht…]
  - -1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Rounded me down“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht…]
  - -1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Took me out of the water“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht…]
  - +2 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Said what he saw“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht…]
  - +1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Showed me the numbers“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht…]
  - +1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Said it plain“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht…]
  - +1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Let me read it“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht…]
  - +1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Said it plain“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht…]
  - +1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Let me read it“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht…]
  - +1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Noticed the breathing“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht…]
  - +1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Gave me a real answer“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › Option „"Y…]
  - +1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Gave me a real answer“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › Option „"Y…]
  - +1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Gave me a real answer“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › Option „"N…]
  - -1 `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) „Told me it was easy“ [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › Option „"E…]
  - +1 `cup_practice` (Tag 16, „Practice Night“) „Tested with me at Practice Night“ [Option „Wave Sunny over.“ › wenn f.every(g => g(s))]
  - +2 `sunny_stand` (Tag 20, „Where do I stand“) „Said it straight back“ [Option „"The same kind. I like you too."“ › wenn R.lateOpen(s)]
  - +1 `sunny_stand` (Tag 20, „Where do I stand“) „Told me straight“ [Option „"I'm with Inya. I should have said."“ › wenn R.route(s) === id]
  - +1 `sunny_stand` (Tag 20, „Where do I stand“) „Told me straight“ [Option „"I'm with Pippa. I should have said."“ › wenn R.route(s) === id]
  - +1 `sunny_stand` (Tag 20, „Where do I stand“) „Told me straight“ [Option „"I'm with Marit. I should have said."“ › wenn R.route(s) === id]
  - +1 `sunny_stand` (Tag 20, „Where do I stand“) „Told me straight“ [Option „"I'm with Fiona. I should have said."“ › wenn R.route(s) === id]
  - +1 `sunny_stand` (Tag 20, „Where do I stand“) „Told me straight“ [Option „"There's Freya. It's not a love story, but it's not nothing."“ › wenn !…]
  - +2 `sunny_stand` (Tag 20, „Where do I stand“) „Gave me a straight answer“ [Option „"Friend. A real one."“]
  - -1 `sunny_stand` (Tag 20, „Where do I stand“) „Mumbled“ [Option „"I don't know. Maybe? I haven't really thought about it."“]
  - +1 `sunny_swim` (Tag 20–25, „Nachtschwimmen an der Driftwood Cove“) „Kissed me back“ [Option „"Yeah. I'm right."“]
  - +1 `sunny_swim` (Tag 20–25, „Nachtschwimmen an der Driftwood Cove“) „Said what he wanted“ [Option „"Can we just swim tonight?"“]
  - +1 `sunny_dawn` (Tag 21–25, „Pool um sechs: erste Tauchstunde“) „Came straight out“ [Option „"Give me two minutes."“]
  - … und 68 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- ashton>sunny -1 ab Tag 2 „exes“: Five days in the first week of term. She ended it on Day 6, mid-swim, with a laugh. He says they 'parted as equals'.
- baylee>sunny +2 ab Tag 9 „friends“: She is teaching him to swim and has never once laughed.
- noor>sunny +1 ab Tag 1 „roommates“: Her roommate is on a different timetable and a different volume. They get on absurdly well.
- pippa>sunny +2 ab Tag 7 „friends“: Pool-side photo shoots and a shared weakness for licorice.
- sunny>ashton -1 ab Tag 2 „exes“: Fun for five days, then all foreground. No hard feelings; she would still hear an apology out, with her arms crossed.
- sunny>priya +2 ab Tag 8 „friends“: Her favorite person to out-train, because Priya never lets her.
- sunny>saoirse +2 ab Tag 6 „friends“: Her surf teacher and favorite bad influence.
- sunny>baylee +2 ab Tag 9 „friends“: Her proudest pupil; six foot seven and scared of the shallow end.
- sunny>noor +1 ab Tag 1 „roommates“: Keeps a medal table of Noor's rare moments of rule-bending.
- sunny>pippa +2 ab Tag 7 „friends“: Keeps trying to get Pippa in front of the camera.
- sunny>rox +2 ab Tag 3 „protégé“: The one coach who talks to her like an athlete.
- sunny>selene +2 ab Tag 4 „friends“: Pool and spa share a corridor; they swap shifts and gossip about nothing.
- sunny>ed +2 ab Tag 3 „friends“: Says yes before she has finished the dare. She has pulled him out of the water twice and is more frightened for him than she lets on.
- sunny>trixie +2 ab Tag 6 „friends“: Finally somebody with the same engine. They do the cliff path flat out and argue about bees the whole way.
- sunny>baraka +2 ab Tag 3 „protégé“: She lifeguards under his certificate. He times her lengths and never says the number.
- freddie>sunny -1 ab Tag 1 „rivals“: Counts Freddie's dives since the ferry; Freddie stays under a little longer each time to keep her interested. Swim squad, races at dawn, no…
- saoirse>sunny +2 ab Tag 6 „friends“: Dawn water people; Saoirse is teaching her to surf.
- priya>sunny +2 ab Tag 8 „friends“: Dawn regulars at the gym; a friendly argument about whether swimming or archery is harder.
- rox>sunny +2 ab Tag 3 „mentor“: An ex-swimmer with a competitor's engine; Rox means to find it a new race.
- selene>sunny +2 ab Tag 4 „friends“: The loud one from the pool, whose company she finds restful anyway.
- ed>sunny +2 ab Tag 3 „friends“: Sunny's the best. She lets him race her and only wins by a lot.
- trixie>sunny +2 ab Tag 6 „friends“: Sunny runs with her in the mornings and never tells her to slow down.
- baraka>sunny +2 ab Tag 3 „mentor“: She lifeguards under his certificate and out-swims him now. He times her lengths and says nothing about it.
- senna>sunny -1 ab Tag 0 „rivals“: Sunny guards the Academy pool; Senna calls it 'the bath'. They race once a month and neither will say who wins.

Änderungen in Szenen:
- Haltung sunny→freddie +1 (Liked that Freddie is scheming to beat her) — `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 …]
- Haltung freddie→sunny +1 (Jumped in after her) — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „…]
- Haltung sunny→freddie +1 (Stays down longer every time I count) — `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“)
- Haltung freddie→sunny +1 (Counts me every day, nearly properly) — `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“)
- Haltung sunny→baylee +1 (Came to the slip and said fast) — `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_bac…]
- Haltung sunny→rowan -1 (Lied to me on the watch) — `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“) [wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s…]
- Haltung baylee→sunny +1 (Offered to teach him to swim and didn't laugh) — Freetime baylee [wenn nicht !!s.flags[k] › Option „"Sunny will teach you."“]
- Haltung bex→sunny +1 (Caught one of her references) — Freetime bex [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] …]

### Flags rund um Sunniva "Sunny" Aldane (gesetzt → gelesen)

- `bf_danced_sunny` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) → Logik in 42c-sunny-route.js
- `bf_duel_sunny` ← `bf_duels` (Tag 5, „Duelle im Feuerschein“) → `bf_duels` (Tag 5, „Duelle im Feuerschein“), Logik in 42c-sunny-route.js
- `chal_sunny_no` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → nirgends gelesen
- `deck_skipped_sunny` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → nirgends gelesen
- `ff_sunny_walked` ← `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) → `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `ff_t_sunny` ← `ff_talks` (Tag 12, „Gespräche an der Cove“) → `ff_talks` (Tag 12, „Gespräche an der Cove“), Logik in 55-first-friday.js
- `flag_sunny_game` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → `meet_sunny` (Tag 1, „Sunny auf der Reling“), Freetime sunny
- `fullname_sunny` ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) → nirgends gelesen
- `pl2_sunny` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), Logik in 47-placement-afternoon.js
- `q_sunny_clean` ← `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) → nirgends gelesen
- `q_sunny_clean2` ← `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“) → nirgends gelesen
- `q_sunny_felt` ← `q_sunny_feel` (Tag 35–90, „Forty Seconds V – Nur um es zu fühlen“) → Logik in 71-q-sunny.js
- `q_sunny_lied` ← `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“) → nirgends gelesen
- `q_sunny_line_good` ← `q_sunny_abel` (Tag 14–73, „Forty Seconds II – Abels Beiboot“) → nirgends gelesen
- `q_sunny_noor_asked` ← `q_sunny_noor` (Tag 9–80, „Forty Seconds – Noor rechnet die Strömung“) → Logik in 71-q-sunny.js
- `q_sunny_over` ← `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“) → nirgends gelesen
- `q_sunny_postponed` ← `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“) → Logik in 71-q-sunny.js
- `q_sunny_ruin` ← `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“) → nirgends gelesen
- `q_sunny_side_good` ← `q_sunny_abel` (Tag 14–73, „Forty Seconds II – Abels Beiboot“) → `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“)
- `q_sunny_swim` ← `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“) → nirgends gelesen
- `q_sunny_tide` ← `q_sunny_noor` (Tag 9–80, „Forty Seconds – Noor rechnet die Strömung“) → `q_sunny_train` (Tag 15–80, „Forty Seconds III – Trainingsmorgen“), `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“), Logik in 71-q-sunny.js
- `q_sunny_truth` ← `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“) → Logik in 71-q-sunny.js
- `q_sunny_under` ← `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“) → nirgends gelesen
- `q_sunny_v_race` ← `q_sunny_race` (Tag 34–80, „Forty Seconds IV – Die Bay Crossing“) → Logik in 71-q-sunny.js
- `rel_ashton_sunny` ← Freetime ashton → nirgends gelesen
- `rel_sunny_freddie` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“), `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“), `sunny_cove` (Tag 22–25, „Driftwood Cove: Baylee schwimmt, zweite Tauchstunde“), +2 → nirgends gelesen
- `sunny_advice_taken` ← `talk_sunny_advice` (Tag 9, „Sunny gibt Rat“) → `sunny_stand` (Tag 20, „Where do I stand“), `q_sunny_lesson` (Tag 9–66, „Forty Seconds 0 – Baylees Schwimmstunde“), Logik in 71-q-sunny.js, Logik in 93-talk-g3.js
- `sunny_asked_want` ← `talk_sunny_brochure` (Tag 12, „Das Gesicht für die Broschüre“) → `sunny_stand` (Tag 20, „Where do I stand“)
- `sunny_gave_pengu` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → nirgends gelesen
- `sunny_gift_refused` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → nirgends gelesen
- `sunny_go_game` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `sunny_invited_swim` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → `meet_sunny` (Tag 1, „Sunny auf der Reling“), Freetime sunny
- `sunny_rowan_sideways` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `sunny_said_likes` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → `meet_sunny` (Tag 1, „Sunny auf der Reling“), `sunny_stand` (Tag 20, „Where do I stand“)
- `sunny_said_two_k` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) → `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `sunny_stand_asked` ← `sunny_stand` (Tag 20, „Where do I stand“) → Logik in 42c-sunny-route.js

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
