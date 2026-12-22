---
id: ashton
kind: profile
---

# Ashton Beaumont-Lyle — Profil

> Grundlage: Bibel `cast.CAST.ashton` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Ashton ist neunzehn, der zweite Sohn einer Lösungsmittel-Dynastie, und er führt seinen Namen vor sich her wie eine Rose im Revers. Darunter steckt ein Junge, den Kindermädchen und Internat großgezogen haben und der früh gelernt hat: Wer die Rosen verteilt, dem fällt nicht auf, dass er nie eine bekommen hat. Er ist weder dumm noch grausam, nur bequem mit Menschen, weil das bisher immer gereicht hat. Insgeheim liebt er das Spiel mehr als das Publikum. Er kennt die Replays aller und klettert, indem er sich tatsächlich anstrengt, was niemand wissen soll. Sein Antrieb: einmal von jemandem gewählt zu werden, der leicht hätte nein sagen können.

## Stimme
- **Gedehnte, amüsierte Oberschicht.** Lange, gebaute Sätze mit Nebensatz-Pointe: „I am a very nice person. It is simply a long way down.“ Nie eilig.
- **Gespielt vs. echt.** Vor Publikum klingt er einstudiert (Reden in vier Absätzen, Rosen, „You'll know the name. If you don't, nobody does.“). Über Karten wird er plötzlich klar und kurz, wenn er vergisst zu spielen: „Pyroblast on turn four is a confession.“ Dieser Kippmoment ist der Kern jeder guten Ashton-Szene.
- **Am sympathischsten in der halben Sekunde, nachdem ein Satz verpufft ist.** Er lässt den Fehlschlag stehen, statt ihn zu reparieren („Naturally. …What was the question?“).
- **Tick sparsam:** „old thing“ / „darling“ für Leute, die er fünf Minuten kennt, höchstens einmal je Szene, oft gar nicht. Bei Leuten, die ihm wichtig werden, verschwindet der Tick. Das ist ein Zeichen.
- **Anrede für Rowan:** „Vance“, gelegentlich „my dear Vance“ (nur wenn er sich wohlfühlt). Nie „Rowan“ in Akt 1.
- **Röte:** wird rosa, wenn ihn jemand wählt, und schiebt es aufs Feuer (`ashton_x_goes_pink`). Bei Nervosität zupft er an den Manschetten (`ashton_x_cuffs_nervous`).
- **NIE:** sich entschuldigen (das ist sein Bogen und bleibt für Akt 2+ aufgespart); zugeben, verlassen worden zu sein; derb über Frauen reden, mit denen er zusammen war; über Geld klagen; Leute aus dem Service schlecht behandeln. Gegenüber Branden und Georgie flirtet er nie, mit ihnen ist er beinahe brüderlich.

## Dialogproben
- *Begrüßung Stranger:* "Vance. Still wearing that jacket, I see. No, don't change. Somebody on this island ought to be beyond help."
- *Begrüßung Friendly:* "Ah. The one man in the Tower who doesn't want anything from me. Sit, before somebody does."
- *Begrüßung Friend:* "Vance." No flourish; he moves his coat off the other chair. "I was hoping it'd be you."
- *Begrüßung Trusted (Akt 2):* "Don't say anything clever. I've had a day. Just sit there and be unimpressed with me. It helps."
- *Ärger:* "That was unkind, and worse, it was accurate. I shall be cross with you until dinner. Possibly until pudding."
- *Verlegenheit:* "It's the light in here. Very warm light. Somebody should speak to the Tower about the light."
- *Freude (nach einem Ladder-Sieg):* "Nine places. Nine. Don't tell anyone I counted, Vance, I have a reputation for not counting."
- *Über sein Deck:* "Pollution's honest, you know. Everybody's a little poisoned by turn six, me included. You find out who still plays properly."
- *Über Rowans Deck:* "Your storm deck has one bad habit. You hold the finisher a turn too long because you like to be sure. Don't be sure. Be early."
- *Über Clemmie:* "She's rated my last letter a six. Too many adjectives, not enough pirates. She's quite right."
- *Wenn Rowan von der Liste weiß (`ashton_7`, ab Friend):* "So you know. Well. It's a short list, as lists go. It's only that every name on it is the one who left."
- *Wenn Rowan die elf Wörter verraten hat (`tod_ashton_betrayed`):* "I trusted you with eleven words, Vance. Eleven. I shan't be trusting you with a twelfth for a while."

## Geheimnisse
- **Familie und Geld** (`ashton_secret`): Lösungsmittel, zweiter Sohn, er findet es komisch, dass er Pollution spielt, sein Vater nicht. Halb offen: Den Namen trägt er vor sich her, die Herkunft des Geldes nennt er erst ab Friend und dann als Witz.
- **Die Liste** (`ashton_7`): eine private Liste aller Mädchen, die ihn verlassen haben, und keiner hat er je eine Entschuldigung geschrieben. Weiß niemand. Darf ab Friend angedeutet werden. Ausgesprochen wird sie frühestens in Woche 3/4, im Rahmen der Quest `q_ashton_thorns` (ab Tag 16).
- **Jessica** (`crush`): Sie ist die Einzige, die ihn richtig verlassen hat, per Brief auf gutem Papier. Den Brief hat er noch. Öffentlich behauptet er, er habe Schluss gemacht (`ashton_says_ended`, ToD-Szene mit `tod_pried_ashton`). Dass er den Brief aufbewahrt, ist neu (Vorschlag) `ashton_x_keeps_letter` und erst ab Friend erfahrbar.
- **Ob man ihn ohne das Geld mag** (`ashton_8`): Er weiß es nicht und ahnt die Antwort. Rowan berührt das schon in `chal_ashton` („nothing of yours“). Das bleibt der wunde Punkt und wird nie direkt ausgesprochen, nur umspielt.
- **Feigheit und Treue** zeigen sich erst ab den Kollapsen in Akt 2 (`ashton_e3`, Thermosflasche vor Georgies Tür). In Akt 1 nichts davon andeuten.

## Wünsche und Ängste
- **Will:** gewählt werden von jemandem, der leicht nein sagen könnte; in der Rangliste ernst genommen werden, ohne dass jemand sieht, wie sehr er sich anstrengt; eine Neun von Clemmie.
- **Fürchtet:** dass ohne Namen und Rosen einfach nichts da ist; ignoriert zu werden; öffentliche Verachtung für Geld von Leuten, die dann doch den Drink nehmen.
- **Fürchtet leiser:** bekannt statt begehrt zu sein. Er hat nur Letzteres geübt.

## Stärken und Schwächen
- **Stärken:** echtes Kartengedächtnis (Replays, Openers, `ashton_4`); Großzügigkeit, auch heimlich (Trinkgeld in der Küche, `ashton_x_tips_quietly`); Haltung beim Verlieren; erkennt Gemeinheit gegenüber dem Personal sofort.
- **Schwächen:** Er kann nichts ernst sagen, ohne es vorher zu verpacken. Mit Geld, das er nicht verdienen musste, ist er leichtsinnig. Er flieht vor echter Gegenliebe (Freya, „withdrew in good order“). Seine Version der Geschichte ist ihm wichtiger als die Wahrheit.
- **Im Spiel:** Spell Industrialization (Pollution). Vergiftet das Feld für alle und liest dann, wer noch sauber spielt. Er ist besser, als er tut, verliert aber gegen Leute, deren Zuschauer ihn ablenken (Jessica).

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Rowan ist eine Pointe („the laundry boy with the storm deck“). Ashton redet auf ihn ein und hört nicht zu. Themen: Rosen, Jessica, der eigene Name, Replays als Angeberei. Optionen: ihn mit Witz statt Verachtung necken (+1, `ashton_like_1`).
- **Friendly (≤50):** Rowan ist das Publikum, das er nicht beeindrucken muss. Er redet über Karten, wenn Rowan danach fragt, und vergisst dabei die Pose. Angebote: Replay-Analysen von Gegnern, ein Platz an seinem Tisch beim Dinner. Themen: Clemmie, das Little Theater, Sunny. Optionen: nach Clemmie fragen (+1, `ashton_like_4`), ein Replay mit ihm durchgehen (`ashton_e1`).
- **Friend (≤75):** Rowan ist der Einzige, dem er nichts vorspielt, und das macht ihn nervös. Angebote: Port Mulligan, die Bar, er zahlt (`ashton_e2`, „let him pay without sneering“). Themen: der Brief von Jessica, die Liste, der Vater. Optionen: ihn fragen, wem er eine Entschuldigung schulden würde (+1 oder −1 je nach Ton), ihm sagen, dass er ihn auch ohne Geld spielen würde.
- **Trusted (≤100, Akt 2):** Er bittet Rowan zum ersten Mal um etwas, das kein Witz ist (`ashton_e3`). Davor in Akt 1 nicht erreichbar.

## Wissenstore
- `ashton_6` (Clemmie, tägliche Briefe): **weiß er es** → Ashton liest ihm Clemmies Antwortzeilen vor, ohne zu erklären, wer sie ist. **Nicht** → „my correspondent“, mit einem Lächeln, das er nicht erklärt.
- `ashton_x_eleven_words` / `tod_ashton_betrayed`: **hat Rowan sie verraten** → in jeder Stufe danach ein Stich Kälte, bis Rowan einmal fair für ihn eintritt. **Hat er sie gehalten** → Ashton deutet an, dass er sie noch nicht gesagt hat („still eleven, still unsaid“).
- `ashton_7` (die Liste): **weiß er es** → Ashton kann ihm gegenüber die Pose fallen lassen und sagt „Sunny left me“ einmal einfach so. **Nicht** → „We parted as equals“, jedes Mal.
- `ashton_x_secretly_trying`: **weiß er es** → er zeigt ihm seine Notizen zum Ladder („Don't laugh. It's color-coded.“). **Nicht** → „I never look at the board, darling.“
- `ashton_secret` (Lösungsmittel): **weiß er es** → Witze über „the family business“ und sein Deck werden zu einem gemeinsamen. **Nicht** → „Old money. Very old. Practically fossil.“

## Kontinuität
- **Schon erzählt, nicht wiederholen:**
  - `meet_ashton`: Rose an der Reling für Jessica; „You'll know the name …“; Partie vier, Zug drei gehalten („Frankly insolent“); drei Bewegungen zum Entdornen; Rede in vier Absätzen plus Möwenwitz („To get to the other tide“, Clemmie gab eine Neun); zwölf Rosen: elf weg, sieben angenommen, zwei über Bord; „chosen by somebody who could easily have said no“; die elf Wörter ohne Rose; Trinkgeld von 20 Münzen.
  - `talk_ashton_evening1`: 1–2 (Jessica, Magnus, Viktor Hale); „seven courses, no story“.
  - `talk_ashton_day2`: Rang 133 „an address“; Sunny zum Dinner gefragt; Theater-Todesszene.
  - `talk_ashton_classes`: Ashdown, „old replays“; hat Rowans Opener gegen Prospero_GG gesehen.
  - `talk_ashton_club_fair`: Little Theater „purely for the lighting“, „structurally a villain“.
  - `talk_ashton_bonfire`: die Muschel, „never once been the one who was left“, alle lachten.
  - `talk_ashton_town`: Sunny 9:15, „parted as equals“, Dauerauftrag in der Boutique, Silbermesser.
  - `talk_ashton_beach`: Volleyball gegen Saoirse.
  - `talk_ashton_week2`: elf Plätze hoch; Bex' „for comedy“; Jessicas „well played“.
  - `talk_ashton_tod`: Anni um 00:40 „a kindness“; Prinzessin-oder-Gefäß-Frage.
  - `bf_dance`: Walzer mit Jessica, aus einem Lied wurden drei.
- **Feste Details:** Spectral Tower, Suite 4; Clemmie ist elf; Rosen auf Rechnung in der Town-Boutique; Rang 133 (Tag 2), danach elf Plätze hoch; Placement 1–2; Jessicas Kuss-Wertung sieben von zehn („very well rehearsed“, ToD); er isst Räucherhering zum Frühstück.
- **Flags, auf die künftiger Text reagieren MUSS:** `tod_ashton_betrayed` (bisher nur in den tod-Talks gelesen, nicht in week2!); `ashton_says_ended` / `tod_pried_ashton` (Rowan hat ihn vor Jessica bloßgestellt, AFF −1); `ashton_advised` (Rowan riet zu den elf Wörtern).
- **Flags ohne Leser (Haken):**
  - `ashton_gave_coins`: Rowan nahm das Trinkgeld. Später einmal „I tipped you, didn't I. Dreadful habit.“
  - `ashton_tip_refused`: „Nobody has ever handed one of those back.“ Stärkster ungelesener Haken; sollte in Woche 2 nachklingen.
  - `ashton_owed_word`: Rowan schuldet Jessica das Wort „beautifully“. Eine Szene, in der Ashton es einfordert oder großmütig erlässt.
  - `chal_ashton_no`, `rel_ashton_*`, `wager_isle_ashton_*`, `deck_remark_ashton`/`skipped`.
- **Tag 3, `tod_turn` (Ausbau 9.12.2026):** Truth „never make it into a speech“: Cartoons, japanische; Clemmie (elf) schickt mit jedem Brief eine Liste, er schaut alles und schreibt Notizen zurück (`ashton_x_anime` damit erzählt). Die Serie mit dem maskierten Prinzen „fell apart in its second season“; Sammy widerspricht, Ashton will „words“ mit ihm.
- **Woche 2, Zweier-Begegnung `as_season` (Tag 9–14, 18:00–21:00 im Little Theater, nur mit `ashton_x_anime`, einmal):** Die „words“: Bühnenrand gegen Gang, Clemmies Brief gibt Sammy recht und malt ihm eine Krone („already a traitor … never been so proud“). Rowan entscheidet (Sammy +1/Ashton −1 „Et tu, Vance“; Ashton +1/Sammy −1; Unentschieden beide +1, „the most cowardly thing … It is also correct. I hate it.“). Danach der erste Mentor-Satz: Sammy kam herein „like a man returning a library book“; „Tomorrow at six … So that they're glad.“ – „Heavens, no. I'm improving the theater.“ Bindung Ashton–Sammy damit erzählt (`rel_ashton_sammy`); eine Folge-Szene zu „six“ gibt es noch nicht.
- „Nothing is what she says when she has heard something.“ (Jessicas „nothing“ von der Fähre); Jessica hat sein „beautifully“ „received“. Ab dem Tag nach `as_season` übt er mit Sammy um sechs das Betreten eines Raums (`as_entrance`).
- **Quest „A Yellow Rose“ (71-q-ashton.js, ab 50 Zuneigung, Tag 8–60):** Vormittags auf der Café-Terrasse entdornt er die zwölf Rosen der Woche („Thumb, blade, flick“); auf Inês' „And who gives you one, filho?“: „Nobody, Inês. That's the beauty of being the one with the knife.“ Farbenlehre: Rot zum Werben, Weiß für Entschuldigungen („which I don't make“), Rosa für die Schüchternen, Gelb für Freunde („one can't very well buy oneself one of those“); die Maison führt kein Gelb (`ashton_x_never_given_rose`). Tinka erzählt ihm alles über das Rosenkonto (`tinka_x_ashton_account`); Nell verkauft ihm Neuigkeiten für ein Zitronenbonbon. Duell um den Namen (`q_ashton_name`), weil Charme seine Währung ist („Charm is the only currency I've ever had … I print it in roses. If somebody else has started minting their own, I'd like to see whose face is on the coin.“): Er hat Rowans Replays gesehen („You hold your hand a turn too long.“). Verliert Rowan: „It's for you, you idiot.“ → sprachlos, rosa, „It's the sun.“/„It's the lights.“, Manschetten (`q_ashton_told`); gewinnt Rowan: „enormously dignified“, rät später (Jessica, Gideon; `q_ashton_dare_won`); zweimal abgelehnt: „die of curiosity in public“ (`q_ashton_dare_off`); bei der Übergabe greift er beides wieder auf („enormously dignified about it for days“ / „dying of curiosity in public for days, and nobody came“). Übergabe ohne Publikum im Little Theater: „There's nothing to take off.“; „Nobody's ever thrown one back.“; „In my family one sends flowers. One doesn't get them.“ Er gibt Rowan sein Silbermesser („Use it on somebody else's roses.“), trägt die Rose ein paar Tage im Knopfloch, hat ein Blütenblatt aufgehoben, Clemmie findet das „the most romantic thing“ (`ashton_x_yellow_rose`). Danach besitzt er das Messer NICHT mehr; neue Szenen entdornen nicht mehr mit ihm (er zupft die Dornen, oder Tinka macht es).

## Beziehungen
- **Gideon:** sein nächster männlicher Freund, und Ashton weiß nichts über ihn. Er bewundert die Handschuhe. Dass er an Gideon in der Lounge verloren hat, erzählt er als Kompliment an Gideon.
- **Jessica:** Ihr gegenüber versagt die Masche. Er zeigt ihr eine zweite, private Höflichkeit, die sonst niemand bekommt.
- **Georgie:** Er hat ihr die Krawatte gebunden. Kein Flirt, nie; er behandelt sie wie Clemmie mit drei Jahren Vorsprung.
- **Anni:** Zweimal eine Rose auf ihrem Heft, sechs Einträge zurück. Er hält sie für die einzige Person im Turm, die er nicht kaufen kann, und mag sie deshalb heimlich.
- **Magnus:** „our accountant“. Er hat gegen ihn verloren (412 Wörter, elf über die Jacke) und nimmt es ihm nicht übel.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **männlich (he/him)** · CP · spectral S4 · Deck „Spell Industrialization (Pollution)“ · nicht romanceable

### Auftritte in erzählten Szenen (39)

- Tag 1 08:00 · `meet_ashton` (character/optional, 134 Zeilen) — An der Heckreling probiert Ashton Beaumont-Lyle mit einer Rose eine Zeile nach der anderen an Jessica aus, die aufs Meer schaut; Cas kommentiert vom Flaggensto…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 4 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 10 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 15:24 · `pl_r3_watch` (spine/optional, 3 Zeilen) — Zuschau- und Danach-Szenen für alle Tische der Runde 3 (viele alternative Paarungen je nach Ast).
- Tag 1 15:24 · `pl_r3_opponents` (spine/optional, 5 Zeilen) — Nach Runde 3 warten alle auf die Karten. Rowans letzter Gegner kommentiert das Spiel, Rana und Nathan nennen ihre Bilanzen, Inya kommt auf ihn zu. Nach den Ran…
- Tag 2 15:50 · `rl_start` (spine/mandatory, 7 Zeilen) — Um 15:50 holt Inya Rowan ab, von den Terraces, vom Campus oder aus der Stadt, denn sie will die Rallye gewinnen. Auf dem Market Square erklären Bürgermeister P…
- Tag 2 16:00 · `rl_ta` (spine/optional, 3 Zeilen) — Während der Rallye kann Rowan Ashton jederzeit ansprechen. Er tippt auf den Gastgeber einer offenen Station, plaudert oder öffnet den Deck-Editor.
- Tag 2 18:00 · `rl_auction` (spine/mandatory, 4 Zeilen) — Um 18 Uhr, nach der dritten Murmel, ruft die Glocke alle Teams in die Fischhalle. Tomasz „Ox“ Wierzbicki versteigert zwei Lose, die nur mit Rally Tokens bezahl…
- Tag 2 19:20 · `rl_finale` (spine/mandatory, 7 Zeilen) — Mit der fünften Murmel laufen die Herrings auf dem Market Square ein, und Petra stempelt die Zeit. Im Gauntlet verliert Ashton gegen Georgie, Victoria schlägt …
- Tag 2 · `rl_draft` (spine/optional, 4 Zeilen) — In Dex' Kartenladen draftet Rowan mit Victoria, Ashton und Mika drei Packs. Er baut ein Deck daraus und spielt genau eine Partie gegen Mika. Ein Sieg bringt di…
- Tag 2 · `rl_swap` (spine/optional, 4 Zeilen) — Vor der geschlossenen Mulligan (dienstags Ruhetag) sitzt Josie auf einer Kiste. Sie spielt Rowans Rallye-Deck, Rowan ihr Kneipen-Deck. Schlägt er sein eigenes …
- Tag 2 · `rl_arcade` (spine/optional, 3 Zeilen) — In Gus' Spielhalle steht ein neuer Automat, „MARBLE RUN“, mit drei Kartenrätseln hintereinander. Jedes muss in einem Zug gelöst werden. Sind alle drei geschaff…
- Tag 2 · `rl_kids` (spine/optional, 4 Zeilen) — Auf der Hafenmauer haben die Zwillinge Leo und Luz Ruiz aus einer Fischkiste einen Spieltisch gebaut. Rowan spielt Skill Test gegen das Kind, das den Münzwurf …
- Tag 2 · `rl_race` (spine/optional, 3 Zeilen) — Am Ende des Stegs wartet Kapitän Abel Stroud, der Fährkapitän der Second Chance, mit Stoppuhr und leichten Rennbooten. Rowan muss ihn bis zum Ende seines fünft…
- Tag 2 · `rl_hold` (spine/optional, 3 Zeilen) — Auf der Helling steht ein halbfertiger Rumpf. Der Schiffbauer Dunstan Keel spielt „die See“: Er beginnt und hat zwei Aktionen pro Phase. Steht Rowan zu Beginn …
- Tag 2 · `rl_customs` (spine/optional, 3 Zeilen) — Im Zollhaus muss Rowan für Kerensa Voss bei zwei Frachtkisten jeweils die eine falsche Zeile in Manifest oder Ladeliste finden. Wer eine wahre Zeile anstreicht…
- Tag 2 · `rl_trade` (spine/optional, 6 Zeilen) — Merrick, der Marktschreier, will Guardian Beast Shu, die Ratte, für sein Tierkreis-Deck. Rowan beginnt mit Cute Cheese und tauscht sich durch die Stadt: bei In…
- Tag 2 · `rl_nell` (spine/optional, 14 Zeilen) — Am Well Court hält die barfüßige Nell Fairweather die goldene Murmel. Sie versteckt sich an einem von sechs Orten und wechselt, wenn Rowan falsch sucht. Die Na…
- Tag 2 · `rl_teammates` (spine/optional, 6 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 3 21:45 · `tod_night` (side/mandatory, 39 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Tag 8–60 08:00 · `q_ashton_start` (side/skippable, 7 Zeilen) — Vormittags auf der Terrasse vor dem Café Cantrip entdornt Ashton die zwölf Rosen der Woche mit seinem kleinen Silbermesser. Inês fragt, wer ihm je eine geschen…
- Tag 9–14 18:00 · `as_season` (side/optional, 10 Zeilen) — Im Little Theater streiten Ashton und Sammy über die zweite Staffel ihrer Serie, wie in Truth or Dare angedroht. Rowan kann Partei ergreifen, ein Unentschieden…
- Tag 9–66 · `q_ashton_dare` (side/optional, 19 Zeilen) — Ashton hat gehört, dass Rowan eine gelbe Rose für jemanden besorgt, und will wissen, für wen. Er fordert ein Duell: Gewinnt er, muss Rowan den Namen sagen; gew…
- Tag 10–15 18:00 · `as_entrance` (side/optional, 5 Zeilen) — Am Tag nach dem Streit über die zweite Staffel: Ashtons „Tomorrow at six“ wird eingelöst. Im Little Theater übt Sammy mit Ashton seinen Auftritt durch die Tür;…
- Tag 12–70 15:00 · `q_ashton_rose` (side/skippable, 18 Zeilen) — Im leeren Little Theater (sind Leute im Haus, auf den Hinterstufen der Bühnentür) gibt Rowan Ashton die gelbe Rose. Ohne Duell-Niederlage ist es eine Überrasch…
- Tag 16 19:00 · `cup_practice` (side/optional, 3 Zeilen) — Nach der Anmeldung testet die ganze Klasse auf den Terraces: Rowan spielt ein echtes Testduell gegen Inya, Baylee, Noor, Sunny oder Ashton und schaut danach je…
- Tag 19 09:00 · `cup_r1` (main/optional, 3 Zeilen) — Einchecken bei Lucas und Anni am Richtertisch, Pilars Armbinden und Tomis Wettbuch (eine Wette, 5/10/20 SC; Georgie hat keine Linie). Dann Spielerbesprechung u…
- Tag 19 11:50 · `cup_r2` (main/optional, 3 Zeilen) — Runde 2 nach Bilanz. Gideon spielt Ed an Tisch eins herablassend weg; danach Baylees neun Wörter am Geländer, die Scouts oder Gideons Tisch. Mittagessen mit Ta…
- Tag 19 13:20 · `cup_r3` (main/optional, 3 Zeilen) — Rowans dritte Runde, dann die Szene des Tages an einem anderen Tisch: Rana, die das Jahr wiederholt, hat gegen Freya Matchball, und ihre Hände stocken. Ein Bli…
- Tag 19 14:10 · `cup_r4` (main/optional, 3 Zeilen) — Letzte Runde, die Bubble: Kann Rowan noch in die Top 8, ist das sein Spiel. Um drei liest Zeynep die Ergebnisse von unten nach oben vor; die Setzkarte.
- Kurzauftritte (1–2 Zeilen): `meet_jessica`, `pl_r1_watch`, `pl_r2_opponents`, `pl_r2_watch`, `or_tour_rare_tower_talks`, `rl_tips`, `lunch_4_tables`, `bf_crowd`, `bf_round`

### Kennenlernen (`met_ashton`)

- **Sicher** kennengelernt in: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“). Ab dann stellt sich Ashton Beaumont-Lyle **nie wieder vor**.
- Möglich auch in: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“), `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“), `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“), `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“), `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“), Freetime ashton, `rl_start` (Tag 2, „Auslosung der Rallye-Teams auf dem Market Square“)

### Was Rowan über Ashton Beaumont-Lyle erfahren kann (59 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `ashton_habit` [habit] 'old thing' or 'darling' for people he has known five minutes — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton › Option „"That's — actually quite nice."“]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [Option „"A rose, and you trim the thorns yourself. A flower with a very sharp e…]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [über ferry_ashton › Option „"Would you fancy a casual game, Ashton? No stake, j…]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]
- `ashton_x_anime` [hobby] He watches whatever anime his little sister Clemmie orders him to in her letters, and has extremely detailed opinions on all of it. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn ni…]
- `ashton_x_asked_sunny` [relation] On day 2 he asked Sunny, the Rare Hall lifeguard who laughed at his rose, to dinner. — *möglich*: Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“) [wenn !T_(k)(s)]
- `ashton_x_clubs` [hobby] He joined the Little Theater, 'purely for the lighting'; someone there says he is 'structurally a villain'. — *möglich*: Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_x_courting_jessica` [relation] He is courting Jessica Montclair with a rose and a four-paragraph speech, so far without success. — *möglich*: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]
- `ashton_x_cuffs_nervous` [tic] He straightens his cuffs when he is nervous. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done › wenn jessica_ex_known]; `q_ashton_dare` (Tag 9–66, „A Yellow Rose – „Who is it for?“ (Duell)“) [Niederlage]
- `ashton_x_dorm` [history] He lives in the Spectral Tower. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
- `ashton_x_eleven_words` [plan] He has written Jessica a sentence of eleven words with no rose in it, and has not yet said it. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht isle_ashton_done › Option „"Did you ever finish that sentence? The o…]
- `ashton_x_eyes_jessica` [relation] He still watches Jessica Montclair when he thinks nobody notices. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Leona.“ › wenn !tod_asked_leona && !tod_dared_leona › wenn nicht…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn $t…]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [über isle_ashton › wenn nicht isle_ashton_done › wenn CHAL_PRE(s) && !!s.flags[…]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_ashton_seen]; +2
- `ashton_x_goes_pink` [tic] He goes pink when somebody picks him, and blames the fire. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Ashton. Somebody ought to."“ › wenn TOD_AFF(s, id)…]
- `ashton_x_jessica_well_played` [relation] Jessica told him 'well played'; he has been living on the two words since breakfast. — *möglich*: Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_x_lines_at_jessica` [relation] He is still courting Jessica, with roses and rehearsed lines delivered at her from the ferry rail. — *möglich*: `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht isle_ashton_done › Option „"Play it as if she weren't there."“]
- `ashton_x_never_given_rose` [history] He hands out twelve roses a week and has never once been given one; yellow is for friends, he says, and one can't very well buy oneself one of those. — *möglich*: `q_ashton_start` (Tag 8–60, „A Yellow Rose I – Zwölf Rosen, keine zurück“)
- `ashton_x_received` [relation] Jessica 'received' the compliment he sent her through Rowan after their lawn game. Not liked, not believed: received. He has decided to take it. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht isle_ashton_done › Option „"I told her you played beautifully. She s…]; Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_x_says_he_ended` [relation] He claims that he was the one who ended it with Jessica. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton › Option „"She told me about the season in the city. And …]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
- `ashton_x_sunny_ended` [relation] Sunny ended it with him on the town Saturday at a quarter past nine, mid-swim, with a laugh; he says they parted as equals. — *möglich*: Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime bex [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_x_theater` [hobby] He rehearses death scenes at the Little Theater for parts nobody has cast him in. — *möglich*: Freetime ashton [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn at(id, s) …]
- `ashton_x_yellow_rose` [relation] Rowan gave him a yellow rose from the vicarage garden, the first rose anybody ever gave him. It had no thorns to take off, so he gave Rowan his little silver knife. — *möglich*: `q_ashton_rose` (Tag 12–70, „A Yellow Rose V – Ohne Publikum“)
- `ashton_1` [trait] He buys roses at the town boutique on account and has given one to every woman in the year. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `stern_first` (Tag 1, „Erster Gang zum Achterdeck“); `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn !(chat_anni_1 && chat_anni_2 && chat_anni_3) › Option „"Why write it all d…]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [über isle_ashton › wenn nicht isle_ashton_done › wenn CHAL_PRE(s) && !!s.flags[…]; +3
- `ashton_2` [trait] He removes the thorns himself with a small silver knife and is weirdly good at it. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton]; `q_ashton_start` (Tag 8–60, „A Yellow Rose I – Zwölf Rosen, keine zurück“); Freetime ashton [wenn nicht !s.flags["met_" + id] › wenn at(id, s) === k › wenn s.day % 2 === 0 …]; Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_3` [trait] He has a long list of ex-girlfriends, some of them on this island, and stays on speaking terms with nearly all. — **offen**
- `ashton_4` [trait] He has watched replays of almost everyone in the year and remembers their openers. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn $t…]; `q_ashton_dare` (Tag 9–66, „A Yellow Rose – „Who is it for?“ (Duell)“) [wenn !(V(s, "q_ashton_dare_no") || 0)]; Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_5` [trait] He is terrible with money he did not have to earn and tips absurdly. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [über ferry_ashton › Option „"Would you fancy a casual game, Ashton? No stake, j…]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [über isle_ashton › wenn nicht isle_ashton_done › wenn CHAL_PRE(s) && !!s.flags[…]; Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_6` [trait] He writes to his little sister Clemmie every single day, by hand. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]; Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_7` [trait] He has never once been the one who was left without pretending he arranged it. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton › Option „"And if the lady doesn't want the rose at all?"“]; Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_8` [trait] He does not know whether anyone has ever liked him without the money, and is fairly sure he would not like the answer. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [über isle_ashton › wenn nicht isle_ashton_done › wenn CHAL_PRE(s) && !!s.flags[…]
- `ashton_x_family_name` [trait] He expects everyone to know his family name. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht isle_ashton_done › wenn !met_ashton]
- `ashton_x_hides_card_sense` [trait] He is far sharper about cards than he lets on, and hides it behind the roses. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
- `ashton_x_secretly_trying` [trait] He is climbing by actually trying, and would rather nobody knew: he has a reputation for not trying. — *möglich*: Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime magnus [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_x_tips_quietly` [trait] He tips the kitchen staff properly when nobody is looking, according to Tobias. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn $t…]
- `ashton_x_fled_freya` [event] When Freya answered his rose with a plain offer of an evening, he fled: 'withdrew in good order'. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn ni…]
- `ashton_x_kiss_seven` [event] Jessica gave his kissing seven out of ten: 'very well rehearsed'. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Jessica.“ › wenn !tod_asked_jessica && !tod_dared_jessica › wenn…]
- `ashton_x_lost_to_gideon` [event] He lost to Gideon Pryce at the ferry lounge table. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [Option „"You said you lost at the lounge table. What happened down there?"“ › w…]
- `ashton_x_nervous_jessica` [event] He was nervous before his placement duel because Jessica would be watching. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht isle_ashton_done]
- `ashton_x_placement` [event] He went 1–2 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_x_placement_r1` [event] He lost to Jessica in his first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_ashton_seen]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_jessica_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id]]
- `ashton_x_placement_r2` [event] He lost to Magnus in his second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id]]
- `ashton_x_shell_truth` [event] At the Bonfire Mixer he held the shell and said he has never once been the one who was left. Everybody laughed. — *möglich*: `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“); Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_x_waltz_jessica` [event] At the Bonfire Mixer he and Jessica waltzed to Ed's three guitar chords on wet sand, the only two people on the beach who knew the steps. Her 'one song' became three. — *möglich*: `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `ashton_x_week1_rise` [event] On the first printed sheet he climbed eleven places by looking at the cards instead of his opponents. — *möglich*: Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_x_nothing_heard` [opinion] He holds that when Jessica sends back 'nothing', she has heard something: 'Nothing is what she says when she has heard something.' — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht isle_ashton_done › Option „"I gave Jessica your hello on the ferry. …]; Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_want` [want, tief] To be chosen by someone who could easily have said no. — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
- `ashton_fear` [fear, tief] That without the family name and the roses there is simply nothing there. — **offen**
- `ashton_like_1` [like] Being teased with wit rather than contempt — **offen**
- `ashton_like_2` [like] Anyone who has also watched the replays — *möglich*: Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_like_3` [like] Good tailoring, good coffee, bad puns — *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
- `ashton_like_4` [like] Being asked about Clemmie — **offen**
- `ashton_like_5` [like] A rival for a woman's attention who plays fair — **offen**
- `ashton_like_6` [like] Being beaten by a clever line — **offen**
- `ashton_like_7` [like] Small kindnesses to Georgie — **offen**
- `ashton_x_kippers` [like] He eats kippers for breakfast, on purpose. — *möglich*: Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `ashton_dislike_1` [dislike] Being ignored — *möglich*: Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_dislike_2` [dislike] Open contempt for money from people who then accept the drink — **offen**
- `ashton_dislike_3` [dislike] Cruelty to service staff — **offen**
- `ashton_dislike_4` [dislike] Crude talk about women he has dated — **offen**
- `ashton_dislike_5` [dislike] Dirt, mud, hiking — *möglich*: Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `ashton_dislike_6` [dislike] Being called slimy to his face (he knows) — **offen**
- `ashton_secret` [secret, tief] Ashton is the second son of a family that made its fortune in industrial solvents (he finds it very funny that he plays Pollution; his father does not). He was raised by nannies and a boarding school, learned early that charm is a currency and that if you are the one handing out roses nobody notices you were never given one. He is not stupid and not cruel; he is lazy with people because it has always worked. The flirting is real appetite plus a script. The slime is the script. Underneath there is a boy who writes to his eleven-year-old sister daily because she is the only person he is sure loves him, and who memorizes other players' replays because he secretly loves the game more than the audience. His exes on the island: Jessica Montclair (one season in the city, the spring before the Academy; she ended it by letter, on good paper, and he still has it), Selene Vasquez (last summer during the donors' open week, three hot weeks; she ended it laughing), Bex Calloway (two weeks on the summer circuit where she was casting; she ended it on air), Sunny Aldane (five days in the first week of term; she ended it cheerfully on Day 6, mid-swim, and they are entirely friendly), and Isolde Varga (a month at a junior invitational when both were eighteen; she beat him in a duel for 'who apologizes' and left). In every case he tells it as his decision; in truth he keeps a private list of every girl who left him and has never written an apology to one of them. He is not a romance rival in a serious sense — he pursues everyone and is quietly relieved when refused, because being wanted and being known are different and he has only practiced one.
Once the collapses begin his real character shows: he is a physical coward and an unexpectedly loyal friend. He will not go near the crater, he will pay for anything, and when Georgie is frightened he sits outside her door in the Spectral corridor all night with a thermos, telling no one. If Gideon is exposed as an informant it breaks something in him — Gideon was the nearest thing he had to a male friend. Arc: from peacock to someone who gives one rose, once, and means it (not to a route heroine; to a girl in the infirmary he barely knew, one of the Assimilated, every Monday). — **offen**
- `ashton_deck` [deck] Plays Spell Industrialization (Pollution). — *möglich*: `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]

### Was Ashton Beaumont-Lyle über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton › wenn nicht told_wildcard || ship_knows_wildca…]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton › wenn told_wildcard || ship_knows_wildcard]; +2
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton › wenn nicht told_wildcard || ship_knows_wildca…]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton › wenn told_wildcard || ship_knows_wildcard]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [Option „"Have you heard how it ended at the lounge table?"“ › wenn ta…]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [Option „"Have you heard how it ended at the lounge table?"“ › wenn ta…]
- `rowan_x_built_table` He built a makeshift second table in the ferry lounge so that Gideon would finally play Inya. — `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [Option „"Have you heard how it ended at the lounge table?"“ › wenn ta…]
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_as…]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_as…]
- `rowan_x_freddie_jump` He held Freddie's jacket and told her to go when she dived off the ferry. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn TOD_FS(s) && freya_open_secret]
- `rowan_x_freya_porch` He spends evenings on Freya's porch. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !TOD_FS(s) && !TOD_FN(s) && freya_kissed]
- `rowan_x_declined_freya` He turned Freya down, kindly, and they stayed friends. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !TOD_FS(s) && (freya_declined || freya_friends)]
- `rowan_x_fiona_candle` On the ferry he kept Fiona's candle alight for her in a high wind. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn fiona_ferry_candle]
- `rowan_x_tod_thought_freya` At Fiona's Truth or Dare he said Freya was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_pippa` At Fiona's Truth or Dare he said Pippa was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Pippa."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_fiona` At Fiona's Truth or Dare he said Fiona was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Fiona."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_ashton` At Fiona's Truth or Dare he named Ashton, dryly, as the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Ashton. Somebody ought to."“ › wenn TOD_…]
- `rowan_x_tod_thought_marit` At Fiona's Truth or Dare he said Marit was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Marit."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_inya` At Fiona's Truth or Dare he said Inya was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Inya."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_kiss_freya` On a dare at Fiona's bonfire he kissed Freya. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_kissed_freya` He has kissed Freya. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 …]
- `rowan_x_tod_kiss_pippa` On a dare at Fiona's bonfire he kissed Pippa on the cheek. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Kiss Pippa on the cheek.“ › wenn TOD_AFF(s…]
- `rowan_x_tod_kiss_marit` On a dare at Fiona's bonfire he kissed Marit on the cheek. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Marit, across the fire, if she'll let …]
- `rowan_x_tod_kiss_inya` At Fiona's Truth or Dare he asked Inya, on Freya's dare, and she kissed him: 'Now it's not a dare, it's a dec… — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Inya, across the fire, if she wants to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]
- `rowan_x_tod_kiss_fiona_hand` On a dare at Fiona's bonfire he kissed the back of Fiona's hand. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Cross the circle and kiss the back of Fion…]
- `rowan_x_tod_kiss_bottle` Dared to kiss somebody at Fiona's bonfire, he kissed the bottle instead. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Pick up the bottle and kiss that.“]
- `rowan_x_tod_worst_loss` On Inya's dare at Fiona's fire he told the whole circle his worst ranked loss, move by move. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_na…]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › wen…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_fixed_dryer` He once broke a dryer at his aunt's laundromat, then fixed it himself (the belt). — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]
- `rowan_x_threw_mouse` He once threw a computer mouse at a wall after a bad ranked game. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A mouse. I threw it at a wall after a ba…]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"No. Not with everyone watching."“]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“)
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_deck` Plays Gather That Storm!. — `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]
- `rowan_x_rose_for_ashton` He lost a game to Ashton and had to tell him who the yellow rose was for: Ashton himself. — `q_ashton_dare` (Tag 9–66, „A Yellow Rose – „Who is it for?“ (Duell)“) [Niederlage]
- `rowan_x_gave_ashton_rose` He gave Ashton a yellow rose from the vicarage garden, without an audience, and has Ashton's little silver kn… — `q_ashton_rose` (Tag 12–70, „A Yellow Rose V – Ohne Publikum“)
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.…]

### Affection zu Rowan

- Start: **6** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("ashton", n)` prüft den Zuwachs ab Start (n = Zielwert − 6).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +2 → mindestens 8.
- Quellen (83):
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Teased him, with wit“ [wenn nicht met_ashton › Option „"How many lines is that since the harbor?"“]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Praised the line“ [wenn nicht met_ashton › Option „"It's a good line. It might be a better one ind…]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Saw the courtesy“ [wenn nicht met_ashton › Option „"That's — actually quite nice."“]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Asked the real question“ [wenn nicht met_ashton › Option „"And if the lady doesn't want the rose at all?"“]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Told him straight“ [wenn nicht met_ashton › Option „"No. She hasn't looked round once."“]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Made him laugh“ [wenn nicht met_ashton › Option „"Well, she hasn't thrown one overboard."“]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Shared the story“ [Option „"You said you lost at the lounge table. What happened down there?"“ › w…]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Brought news“ [Option „"Have you heard how it ended at the lounge table?"“ › wenn table_resolv…]
  - +2 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Good sport“ [Option „"Would you fancy a casual game, Ashton? No stake, just something to do …]
  - +2 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Won gracefully“ [Option „"Would you fancy a casual game, Ashton? No stake, just something to do …]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Owned the mistake“ [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
  - +2 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Trusted him with it“ [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Noticed the real interest“ [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Called his bluff“ [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
  - +2 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Took him seriously“ [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
  - +2 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Gave him honest advice“ [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Asked who it was for“ [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
  - +2 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Heard the gull joke“ [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_ashton_x && …]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Guessed wrong“ [Option „"A rose, and you trim the thorns yourself. A flower with a very sharp e…]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Talked it through“ [über ferry_ashton › Option „"Would you fancy a casual game, Ashton? No stake, j…]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Said it plainly“ [wenn nicht isle_ashton_done › Option „"You're nervous."“]
  - -1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Said she wasn't watching“ [wenn nicht isle_ashton_done › Option „"Don't worry. I'm sure she isn't even wat…]
  - +2 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Remembered the sentence“ [wenn nicht isle_ashton_done › Option „"Did you ever finish that sentence? The o…]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Brought back her nothing“ [wenn nicht isle_ashton_done › Option „"I gave Jessica your hello on the ferry. …]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Paid the bet in full“ [wenn nicht isle_ashton_done › Option „"I told her you played beautifully. She s…]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Rescued him“ [über isle_ashton › wenn nicht isle_ashton_done › wenn CHAL_PRE(s) && !!s.flags[…]
  - +1 `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) „Rescued him“ [über isle_ashton › wenn nicht isle_ashton_done › wenn CHAL_PRE(s) && !!s.flags[…]
  - +1 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Gave him back his own advice“ [wenn nicht pl1_ashton_seen › Option „"Look at the cards, not the faces."“ › wen…]
  - **+2** `rl_finale` (Tag 2, „Gauntlet und Siegerehrung der Town Rally“) „Herrings together“
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Picked me, apparently“ [Option „"Truth."“ › Option „"Ashton. Somebody ought to."“ › wenn TOD_AFF(s, id)…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Got me a real one“ [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn $t…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Laughed with me“ [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn ni…]
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked in front of her“ [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn ni…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked for the true thing, not the speech“ [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn ni…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Made me speak plainly“ [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn $t…]
  - -3 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Told her about my words“ [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn $t…]
  - +1 `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“) „Asked for a rose, and wore it“ [Option „Hold out a hand when Ashton comes past with the bucket.“]
  - +1 `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) „Didn't laugh at the shell“ [Option „Don't laugh.“]
  - +1 `q_ashton_start` (Tag 8–60, „A Yellow Rose I – Zwölf Rosen, keine zurück“) „Sat with me while I did the roses“ [Option „Sit and watch him work.“]
  - -1 `as_season` (Tag 9–14, „Ashton und Sammy über die zweite Staffel“) „Sided with the crown“ [Option „"Season two. The mask has to come off sometime."“]
  - +1 `as_season` (Tag 9–14, „Ashton und Sammy über die zweite Staffel“) „Backed me against my own sister“ [Option „"Season one. You don't take a mask off in public."“]
  - +1 `as_season` (Tag 9–14, „Ashton und Sammy über die zweite Staffel“) „Ended it with no loser“ [Option „"Season one for the mask. Season two for the ending. You're both right.…]
  - +1 `q_ashton_dare` (Tag 9–66, „A Yellow Rose – „Who is it for?“ (Duell)“) „Played me for it“
  - +1 `as_entrance` (Tag 10–15, „Sammy übt seinen Auftritt“) „Gave a note worth stealing“ [Option „"Once more, Sammy. Like you're late for something good."“]
  - +3 `q_ashton_rose` (Tag 12–70, „A Yellow Rose V – Ohne Publikum“) „Gave me a yellow rose“
  - +1 `cup_practice` (Tag 16, „Practice Night“) „Tested with me at Practice Night“ [Option „Take the empty chair at Ashton's table.“ › wenn f.every(g => g(s))]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „You gloated after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 System 50l-ladder.js „You took a ranked loss like a rival“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 Freetime ashton „Asked, and kept it between us“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime ashton „Asked for my gossip“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime ashton „Called me a poor little rich boy“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime ashton „Brought back her nothing“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime ashton „Paid the bet in full“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -2 Freetime ashton „Called me slimy to my face“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime ashton „Told him to lead with the family name“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime ashton „Teased me properly“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +2 Freetime ashton „Applauded my death scene“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime ashton „Sent me off to sit in the stands“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +2 Freetime ashton „Had watched my replays“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime ashton „Tried to take him hiking“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime ashton „Said the villain part suits me“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - … und 13 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- ashton>sunny -1 ab Tag 2 „exes“: Five days in the first week of term. She ended it on Day 6, mid-swim, with a laugh. He says they 'parted as equals'.
- ashton>jessica -1 ab Tag 0 „exes“: One season in the city last spring. He says he ended it. He keeps her letter.
- ashton>selene -1 ab Tag 0 „exes“: Three weeks last summer during the donors' open week. He tells it as his triumph.
- ashton>bex -1 ab Tag 0 „exes“: Two weeks on the summer circuit; she ended it live on air.
- ashton>isolde -1 ab Tag 0 „exes“: A month at a junior invitational. She beat him in a duel over who should apologize. He goes pale when North Crown is mentioned.
- ashton>gideon +2 ab Tag 3 „friends“: The nearest thing he has to a male friend in the Tower; assumes they are the same kind of rich.
- ashton>georgie +2 ab Tag 4 „friends“: Taught her to tie the uniform cravat and scares off anyone who teases her.
- ashton>marit -1 ab Tag 7 „rivals“: Two peacocks, one stage: a theatrical feud they both thoroughly enjoy.
- ashton>sammy +2 ab Tag 9 „mentor“: Has taken the gloomy little chap on as a project and is surprised to find he minds how it turns out.
- ashton>magnus +2 ab Tag 2 „friends“: Brings statistics to a soirée. Ashton introduces him as 'our accountant' and is fond of him.
- ashton>freya +2 ab Tag 4 „friends“: The only woman who has ever out-flirted him into retreat. He adores her and is slightly afraid.
- ashton>tobias -2 ab Tag 3 „distrusts“: The fellow from the bungalows looks at one's cravat pin as though reading its hallmark. Ashton now counts them.
- ashton>anni +2 ab Tag 3 „friends“: The dear prefect of the second floor. He has left a rose on her rule booklet twice and been written up for both.
- ashton>sebastian +2 ab Tag 4 „friends“: A capital fellow who makes permits appear. Ashton has not wondered why they appear faster for him.
- jessica>ashton -1 ab Tag 0 „exes“: The audition she walked out of, by letter. She is fond of him the way one is of a mistake that taught something.
- georgie>ashton +2 ab Tag 4 „friends“: He is silly, and he is polite to Ember.
- marit>ashton -1 ab Tag 7 „rivals“: Her declared nemesis. She has written him a death scene.
- sunny>ashton -1 ab Tag 2 „exes“: Fun for five days, then all foreground. No hard feelings; she would still hear an apology out, with her arms crossed.
- gideon>ashton +2 ab Tag 3 „friends“: Kind to him without wanting anything, which Gideon cannot work out. Useful cover, and more than that.
- bex>ashton -1 ab Tag 0 „exes“: Fun, a great segment, and no hard feelings — like a ridiculous dog.
- selene>ashton -1 ab Tag 0 „exes“: A summer fling she ended laughing; she still finds him funny.
- isolde>ashton -1 ab Tag 0 „exes“: He lied about something small. She dueled him for the apology and left.
- sammy>ashton +2 ab Tag 9 „protégé“: Takes instruction from him in how to enter a room. Ashton is the first popular person who has ever bothered.
- magnus>ashton +2 ab Tag 2 „friends“: Beaumont-Lyle's parties are where the rankings get talked about. He is there every time, with the tablet.
- freya>ashton +2 ab Tag 4 „friends“: He offered a rose; she offered him an evening, in plain words; he went scarlet and fled. They get on famously now.
- tobias>ashton -2 ab Tag 3 „distrusts“: Cufflinks worth a term's stipend, and he leaves them on the terrace wall.
- anni>ashton -2 ab Tag 3 „distrusts“: A cad from chapter three, word for word. Six entries, mostly roses in the lift.
- sebastian>ashton +2 ab Tag 4 „friends“: Terrace evenings: Beaumont-Lyle's parties have never once needed a second signature.

Änderungen in Szenen:
- Haltung jessica→ashton -1 (Kept declaiming at her from the rail) — `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]
- Haltung marit→ashton -1 (Dared her into a minute of silence) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung ashton→tobias +1 (Said something true and kind about him) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_da…]
- Haltung ashton→jessica +1 (Let him keep his version in front of everyone) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_da…]
- Haltung ashton→sammy +1 (Took his cartoons seriously enough to disagree) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_da…]
- Haltung hedda→ashton +1 (Told her a plain true thing about her play) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_da…]
- Haltung ashton→marit +1 (Praised his deck and meant it) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dare…]
- Haltung marit→ashton +1 (Found she admired his deck) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dare…]
- Haltung sammy→ashton +1 (Argued with me as if I counted) — `as_season` (Tag 9–14, „Ashton und Sammy über die zweite Staffel“)
- Haltung sammy→ashton +1 (Taught me to come into a room) — `as_entrance` (Tag 10–15, „Sammy übt seinen Auftritt“)
- Haltung hedda→ashton +1 (Argued with her till one in the morning, properly) — Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id]…]
- Haltung ashton→jessica +1 (She told him 'well played') — Freetime ashton [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn…]

### Flags rund um Ashton Beaumont-Lyle (gesetzt → gelesen)

- `ashton_advised` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Logik in 42-truth-or-dare.js
- `ashton_gave_coins` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → Logik in 93-talk-g4.js
- `ashton_heard_news` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“)
- `ashton_lost_table` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“)
- `ashton_owed_word` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“), Freetime jessica
- `ashton_said_gulls` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“)
- `ashton_said_replays` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“)
- `ashton_says_ended` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `ashton_sent_hello` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“)
- `ashton_tip_echo` ← Freetime ashton → Logik in 93-talk-g4.js
- `ashton_tip_refused` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → Logik in 93-talk-g4.js
- `ashton_told_table` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“)
- `beat_ashton` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → `table_vouch` (Tag 1, „Rowan bürgt für Inya“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“)
- `chal_ashton_no` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → nirgends gelesen
- `deck_remark_ashton` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → nirgends gelesen
- `deck_skipped_ashton` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → nirgends gelesen
- `flag_ashton_game` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“)
- `pl2_ashton` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → Logik in 47-placement-afternoon.js
- `q_ashton_bray_ok` ← `q_ashton_bray` (Tag 9–60, „A Yellow Rose II – Wo wächst Gelb? (Bray)“) → nirgends gelesen
- `q_ashton_dare_off` ← `q_ashton_dare` (Tag 9–66, „A Yellow Rose – „Who is it for?“ (Duell)“) → `q_ashton_rose` (Tag 12–70, „A Yellow Rose V – Ohne Publikum“), Logik in 71-q-ashton.js
- `q_ashton_dare_won` ← `q_ashton_dare` (Tag 9–66, „A Yellow Rose – „Who is it for?“ (Duell)“) → `q_ashton_rose` (Tag 12–70, „A Yellow Rose V – Ohne Publikum“), Logik in 71-q-ashton.js
- `q_ashton_g_boxes` ← `q_ashton_bray` (Tag 9–60, „A Yellow Rose II – Wo wächst Gelb? (Bray)“) → nirgends gelesen
- `q_ashton_g_yard` ← `q_ashton_bray` (Tag 9–60, „A Yellow Rose II – Wo wächst Gelb? (Bray)“) → nirgends gelesen
- `q_ashton_nell_news` ← `q_ashton_nell_news` (Tag 12–66, „A Yellow Rose – Nell: „Your rose is out.““) → Logik in 71-q-ashton.js
- `q_ashton_p_arch` ← `q_ashton_garden` (Tag 9–60, „A Yellow Rose III – Im Pfarrgarten“) → nirgends gelesen
- `q_ashton_p_briar` ← `q_ashton_garden` (Tag 9–60, „A Yellow Rose III – Im Pfarrgarten“) → nirgends gelesen
- `q_ashton_told` ← `q_ashton_dare` (Tag 9–66, „A Yellow Rose – „Who is it for?“ (Duell)“) → Logik in 71-q-ashton.js
- `rel_ashton_bex` ← Freetime bex → nirgends gelesen
- `rel_ashton_freya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_ashton_jessica` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), +1 → nirgends gelesen
- `rel_ashton_marit` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_ashton_sammy` ← `as_season` (Tag 9–14, „Ashton und Sammy über die zweite Staffel“) → nirgends gelesen
- `rel_ashton_sunny` ← Freetime ashton → nirgends gelesen
- `tod_ashton_betrayed` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime jessica, Freetime ashton
- `tod_asked_ashton` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime ashton
- `tod_dared_ashton` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime ashton
- `tod_named_ashton` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime ashton
- `tod_pried_ashton` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `wager_isle_ashton_lost` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → nirgends gelesen
- `wager_isle_ashton_won` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
