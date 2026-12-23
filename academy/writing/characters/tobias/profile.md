---
id: tobias
kind: profile
---

# Tobias Crowe — Profil

> Grundlage: Bibel `cast.CAST.tobias` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Tobias Crowe, 20, Competitive Player, Bungalow 6, ist ein Dieb mit Regeln und ein Boxer mit Manieren. Er ist in Saltgate im Heim aufgewachsen, von seiner Schwester Keeley getrennt, und schickt ihr jeden Monat Geld. Die Akademie hält er für einen „club for fat cats“, und er ist gekommen, um sie auszurauben: Von denen, die es nicht merken, für die, die nichts haben. Gegenüber Armen, Kleinen und Gehänselten ist er tadellos anständig; gegenüber Reichtum, der sich für ein Recht hält, still frech. Sein erster Monat ist der Anfang eines Risses in seiner Theorie über die Reichen (Jessica, ab Tag 14), noch nicht der Bruch (Brant, Akt 2).

## Stimme
- **Kurz, ruhig, eben.** Er hebt nie die Stimme; die Ruhe ist die Warnung. Beleg: "Learnt prices." Perfectly level, and the level is the warning. "That's the answer, Vance. You get it once, yeah?" (`talk_tobias_town`).
- **Ökonomie als Moral.** Er redet über Nehmen wie über Preise. Beleg: "Watch in the window. Forty. Worth ninety, dead easy." A pause. "Somebody needed the forty." (`talk_tobias_town`).
- **Tic:** ein Gegenstand wird laut geschätzt, höchstens einmal je Szene, oft gar nicht. Inselpreise als Zahl ohne Währung („Forty.“) oder in SC; „quid“ nur für Geld vom Festland (Saltgate, die Fähre).
- **Trockener Humor ohne Lächeln**, selten ein „crooked half-smile“: "Sitting." Absolutely deadpan. "It's full-time graft, round Freya." (`talk_tobias_tod`).
- **Anrede:** „Vance.“, immer, auch als Freund; „ma'am“ nur zu Mama Odalys (Bibel). Er sagt nie „Rowan“ in Akt 1 (neu (Vorschlag): das erste „Rowan“ als Zeichen für Akt 2).
- **Britische Ausnahme, deutlich anders als Maisie** (Spielgestalter 8.12.2026). Tobias ist neben Maisie die zweite Figur, deren Rede britisch bleibt: britische Schreibweise in seiner Rede („colour“, „grey“, „favour“, „harbour“, „realise“, „offence“, „learnt“), Erzähltext über ihn bleibt amerikanisch. Seine Mundart ist **Saltgate**: hart, städtisch, Heim, Straße, Boxhalle. Maisies Mundart ist warm, ländlich und redselig. Die beiden dürfen sich nie ein Merkmal teilen.
  - **Grammatik (sein Hauptmerkmal, hört man in jeder Szene):** „was“ für „were“ („You was watching Andras.“, „We was kids.“, „Was you there?“); „never“ für „didn't“ („Never touched it.“, „He never saw.“); „ain't“ für isn't/aren't/hasn't/haven't („Ain't mine.“, „Ain't for sale.“); „them“ als Demonstrativ („them cards“, „them lot“); Subjekt weglassen („Took it off a Spectral kid.“). Ganze Wörter, keine Apostroph-Mundart („nothing“, nie „nothin'“; „and“, nie „an'“).
  - **Wörter:** „graft“/„grafting“ für Arbeit und für sein Nehmen („It's graft.“, nie „steal“); „grass“ für Petze („Nobody likes a grass.“); „skint“; „mug“ für Dummkopf/Opfer („Only a mug pays full.“); „bent“ für unehrlich; „dodgy“; „posh“; „bloke“; „mate“ (nie als Anrede an Rowan); „the law“ für Polizei; „mither“ für belästigen („Nobody mithers him.“); „dead“ als Verstärker („dead easy“, „dead heavy“); „cheers“ statt Danke; „son“ als kalte Anrede an reiche Jungen („Easy, son.“); „our Keeley“ (erst ab Friend, wie der Name); „yeah?“ als leise Herausforderung am Satzende („Board's that way, yeah?“); Uhrzeiten „half nine“; Geld vom Festland „quid“, auf der Insel Zahlen ohne Währung („Forty.“) oder SC.
  - **Dichte:** Jeder ganze Satz von ihm (ab etwa sechs Wörtern) trägt **mindestens ein** Merkmal, **höchstens zwei**; Einwortantworten („Fair.“, „Vance.“, „Cheers.“) dürfen ohne. Grammatik vor Wortschatz: lieber „You was“ als drei Slangwörter.
  - **Nie (das ist Maisie):** „love“, „ta“, „aye“, „owt/nowt/summat“, „champion“, „sound“ (als Lob), „an' all“, „mind“ als Anhängsel, „I were“, „me dad/me mum“, „lad/lass“, „eh?“, Mundart-Apostrophe. **Nie (amerikanisch):** „guy(s)“, „cop(s)“, „gonna/wanna/gotta“, „kinda“, „buddy“, „pal“, „dude“, „okay“, „mom“, „candy“, „trash“.
  - **Prüfen:** `python3 academy/tools/dialect.py tobias` (meldet Maisie-Wörter, amerikanische Schreibung und Sätze ohne Merkmal); `python3 academy/tools/us_spelling.py` lässt seine Rede britisch.
  - Rowan hört den Akzent und kann ihn nicht einordnen („I can't place the accent.“, `row_b6`).
- **Er sagt NIE:** „sorry“ für etwas, das er nicht falsch fand; „steal“ über etwas, das er getan hat (er „takes“ oder „works“); den Namen seiner Schwester vor Friend; ein Wort über die Liste, das Brecheisen oder das Brett; „thank you“ für Mitleid.

## Dialogproben
- Stranger, Begrüßung: "Vance." A nod, hands in pockets. "Board's that way, yeah? You knew that."
- Friendly, Begrüßung: "Vance." He shifts over on the step without being asked. "Tea's on. Three sugars, or you can do without. Ain't a café."
- Friend, Begrüßung: "Vance." He's already looking at your shoes. "Lace is going on the left one. Fix it before it fixes you, yeah?"
- Ärger (jemand verspottet Sammy): "Say it again." Quiet. Nobody does.
- Ärger (Rowan schlägt Personal vor): "Staff write it down. Then everybody knows who grassed."
- Verlegenheit (bei Klassik ertappt): "Radio was on in the home. One station, no adverts. We was all raised on it." A pause. "Don't."
- Freude (beim Boxsack, Rowan hält ihn): "Good. Again. Don't flinch, it's a bag." A crooked half-smile. "Bags ain't never hit back. That's their whole problem."
- Karten/Deck: "Andras hits it till it stops. Sid takes what's worth taking while you was watching Andras." A level look. "Honest graft."
- Karten/Deck, nach einem Sieg gegen einen Reichen, der höflich verliert: "He shook my hand." Disgusted. "Posh, all manners. Never played right after that. Couldn't help it."
- Tic: "That pen. Eighty, if it's the real nib." A pause. "It's the real nib. Mug'll leave it on a bench by Friday."
- Geheimnis bekannt (Rowan hat das Foto gesehen, `tobias_x_kid_photo`): "You saw the photo." Not a question. "Then you know what I'm saving for. That's as far as it goes, yeah?"
- Geheimnis bekannt (Rowan hat Brants Karten zurückgehen sehen, `tobias_6`, ab Tag 9): "Pillows are a good place for things." Level. "People look at their pillow. They never look at who put it there."

## Geheimnisse
- **Keeley und das Heim** (`tobias_7`, `tobias_8`, `tobias_x_sister_sixteen`, `tobias_x_kid_photo`): Rowan kann früh hören, dass es eine Schwester gibt und ein Foto (`row_b6`, `tod_night`). Den Namen und das Geld frühestens ab Friend, unter vier Augen; die Trennung durch das System erst Akt 2.
- **Was er hier vorhat** (`tobias_5` Brett, `tobias_9` Brecheisen und Liste): Bibel-Stoff für `tobias_e3` nach Brants Zusammenbruch, also nicht Akt 1. In Akt 1 darf Rowan höchstens merken, dass ein Brett neben seinem Bett nicht flach liegt (`tobias_5`), nie, was darunter ist. Kein Freetime-Text nennt Brecheisen, Dietriche, Liste oder Archiv.
- **Brants Karten** (`tobias_6`, ab Tag 9): Erpresste Karten tauchen auf den Kopfkissen ihrer Besitzer auf. Rowan kann es ab Woche 2 sehen und schweigen (`tobias_e2`); Tobias bestätigt es nie mit einem Ja.
- **Jessica** (ab Tag 14, Bibel-Bindung, nicht öffentlich): Er sah sie mit Pfandschein aus der Pfandleihe kommen, hat sie von der Liste gestrichen und sagt es niemandem. In Akt 1 nur als Wirkung: Er redet über Jessica plötzlich nicht mehr spöttisch.
- **Was er weiß und nicht sagt:** wer Fiona die Blumen bringt (`tobias_x_knows_flowers`, offen in der Bibel), dass Leona geht wie jemand, der Türen zählt (ab Tag 12), wer bei Livvie die vierzig SC gelassen hat (er selbst, ab Tag 10).
- **Jugendhaft und zweiter Nasenbruch** („Second one never had a ring round it.“): Bibel-Geheimnis, in Akt 1 nicht erzählen („Ask me at Christmas.“).

## Wünsche und Ängste
- **Wunsch** (`tobias_want`): genug, um Keeley rauszuholen und aufzustellen, genommen von Leuten, die es nicht merken. Kleiner: ein Boxsack, der ihm gehört, und Tee mit drei Zucker.
- **Angst** (`tobias_fear`, offen): ein Dieb zu werden, der von jemandem nimmt, der nichts hat; und dass Keeley erfährt, was er tut. Darum die Regel, darum die Wut auf Brant.
- Unausgesprochen: dass die Reichen nicht alle so sind, wie seine Rechnung sie braucht (Jessica, Livvie, die Höflichen beim Duell).

## Stärken und Schwächen
- **Stärken:** Beobachtung (Ausgänge zuerst, dann was es wert ist; `tobias_x_counts_exits`); schnelle Hände (`tobias_x_fast_hands`); Treue zu den Kleinen (Sammy, Commons); Geduld („I'm patient.“); Fairness als einzige Eitelkeit; im Duell direkt und klüger, als es aussieht (Skill 4).
- **Schwächen:** Er vertraut keinem Amt und keinem Dank; er hält jede Frage nach Herkunft für eine Anklage (`tobias_dislike_6`); er würde für einen Coup alles setzen (Bibel); er spielt schlechter gegen Reiche, die nett verlieren (Bibel `duel.tilt`).

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Er schätzt Rowan ab: was er bei sich hat, ob er Personal holt, ob er mitleidig ist. Wenige Sätze, Hinweise auf Zeiten und Orte. Optionen: gerade antworten, nicht bemitleiden, mitschweigen.
- **Friendly (26–50):** Rowan ist „one of ours“. Tobias teilt Tee, den Platz bei den Taschen, Gym-Zeiten; er erzählt vom Boxen und von Saltgate als Ort. Optionen: etwas teilen (`tobias_like_2`), ihm etwas Wertvolles anvertrauen (`tobias_like_6`), den Boxsack halten.
- **Friend (51–75, ab Tag 2):** Er lässt Rowan sehen, was er tut (Wäsche, Taschen, später Kopfkissen) und verlässt sich darauf, dass Rowan schweigt. Er nennt Keeley beim Namen, einmal. Optionen: schweigen, wenn es zählt (`tobias_e2`), gegen einen Bully einstehen (`tobias_like_4`), am Inspektionstag auf dem Brett stehen.
- **Trusted:** in Akt 1 nicht erreichbar (Höchstwert 65). Brett, Liste und Keeleys Geschichte gehören zu `tobias_e3` in Akt 2.

## Wissenstore
- **`tobias_x_kid_photo` / `tobias_x_sister_sixteen`:** Mit: Rowan darf „How's your sister?“ fragen, ohne Namen; Tobias antwortet mit einer Tatsache („Sharper than me. Writes every other Sunday.“; neu (Vorschlag) `tobias_x_keeley_letters`). Ohne: kein Wort über Familie.
- **`tobias_x_thief_rule`:** Mit: Tobias redet offen über „never from anyone who'd miss it“ und darf Rowan prüfen („Would they miss it, Vance?“). Ohne: er schätzt Dinge nur laut.
- **`tobias_6` (Kopfkissen):** Mit: ein Blick, nie ein Ja. Rowan, der es weitererzählt, fällt tief (−2, `tobias_dislike_4`). Ohne: Tobias erwähnt Brant nur als „the white-tower kid with the hands“.
- **`tobias_10` (Klassik):** Mit: Rowan kann ein Stück summen; Tobias nennt es, bevor er sich bremsen kann. Ohne: er tut, als höre er nichts.
- **`tobias_x_protects_sammy`:** Mit: Rowan kann ihn bitten, nicht zu viel zu beschützen; ohne: Tobias sagt nur „Nobody's to mither him.“

## Kontinuität
- **Tag 1:** silberne Deckbox auf der Fähre (`tobias_ferry_met`), „Plate, that. Not solid.“; „No jacket. So you ain't one of his lot“; Nase zweimal gebrochen („Dean“ an einem Kirchen-Boxclub; Fähre und Freetime einheitlich); Saltgate (Fähre und Freetime: Mühlenstadt, „Greyer than this, and wetter.“); ein Holdall („Two zips. One of them works.“); Sammy „the bravest thing on this deck“; Wette auf der Insel (`wager_isle_tobias_won`/`_lost`, `tobias_owes_favor`/`rowan_owes_tobias`, alle ungelesen); Placements 2–1, schlug Ed.
- **Woche 1:** drei Zucker; „Nobody's to mither him. I've said.“; Mamas vierte Portion ohne Rede; „Club for fat cats“ zum Mann im Rollkragen („noted“); Boxsack in der Gym-Ecke 11–14 Uhr; keine Clubs; Lagerfeuer mit dem Rücken zur Düne, Marshmallow verbrannt; Bach bei Jessica („Radio. In the home.“, `tobias_x_names_bach`); Pfandleihen-Uhr (vierzig, wert neunzig); Taschen am Strand; Truth or Dare: Regel, Holdall-Preise, Foto, „working“ bei Freya, Speck vor Hedda.
- **Woche 2 (Code):** sechs Plätze hoch gegen einen Spectral; faltet Bungalow 5s Wäsche.
- **Ungelesene Flags als Anknüpfung:** `tobias_owes_favor` (er schuldet Rowan einen Gefallen, „Don't spend it like a mug“), `rowan_owes_tobias` (Rowan schuldet ihm einen: „Something you'd do anyway, for a mate“), `tobias_knows_laundromat`, `rel_freya_tobias`, `rel_sammy_tobias`, `rel_tobias_dmitri`, `chal_tobias_no`, `t8_mar_tobias`.
- Gefallen aus der Verandapartie: erinnert am ersten Abend daran; Rowans Schuld löst er in der Stufe classes ein: mit Sammy beim Essen sitzen.

**Nach der Cup-Liste (`cupwk_row`, Tag 21/22):** „Name's on every box of them cards. Mine never got on nothing but a list at the docks.“ (`tobias_x_felt_lied_to`).
- **Quest „Two Columns“ (Livvie):** Setzt seinen Namen für Livvies Postanweisung („Her coins, my name. Ain't nothing to it.“) und will nicht, dass es jemand erfährt („And you never asked me, Vance. Yeah?“).
- **`tobias_e2` „The whole rule“ (gebaut in 71-q-tobias.js, Tag 9–39, nachts auf der Bungalowreihe, ab Zuneigung 30):** kommt hinter Bungalow 5 hervor, Karte in der Hülle, zeigt zuerst die leeren Hände; „People look at their pillow, yeah? Never at who put it there.“ Rowan schweigt oder legt einmal selbst eine Karte aufs Kissen; Drohung mit Teobalt = `tobias_dislike_4`, die Quest kommt nie. Danach Boxsack halten im Gym („Bags ain't never hit back. That's their whole problem.“).
- **Eigene Quest „Keeley“ (gebaut 15.12.2026):** Keeleys Brief über Cati (Klassenfahrt nach Harlow, 45 Bucks, „not bothered anyway“); „Clean. Right. Then it's graft, ain't it.“ / „I never took charity off nobody, and I ain't starting with you.“ / Manschettenknöpfe zurück auf Ashtons Kissen („I never. Couldn't. Her name's on everything I nick, ain't it.“). Schichten mit Abel, Ox, den Kalloways; Leo Ruiz' Deck in Enzos Glaskasten; die Spur zu Nell Fairweather; nachts im Schuppen am Zollhof nichts genommen („A thief leaves you yourself.“), jedes „N.“ gestrichen; Postanweisung „For the trip. Go on. — T.“; der Rest geht in Nells Dose. Form: der Schlüssel zu Enzos Kassette in Rowans Tasche. Pryor-Weg: „I never snitched on a kid in my life.“, er geht, eine Woche nur ein Nicken. Nicht wiederholen: Keeleys Brief, „not bothered“, die drei Zeilen.
- **Quest „The Thing That Can't Be Scheduled“ (Teobalt):** Beim Rohrbruch in Bungalow 2 hilft er ab Zuneigung 35 (wischen, tragen, nicht das Rohr selbst), sonst: „Ain't my pipe, Vance.“ (`q_teobalt_h_tobias`). Jede Zeile mit seinem Merkmal.

## Beziehungen
- **Sammy:** schützt ihn, ohne dass Sammy es merken soll; sieht auf, wenn Sammy reinkommt (`tobias_x_watches_for_sammy`). Sammys Mantel ist für ihn Mut, kein Witz.
- **Dmitri:** der Mitbewohner, der sieht, wann und durch welches Fenster Tobias heimkommt, und nichts sagt. Gegenseitiger Respekt ohne Worte.
- **Freya:** „working“, rote Ohren; er hat sie einmal heimgetragen und ihre Tür von außen abgeschlossen (Bibel). Rowan, der darüber Witze macht, verliert.
- **Gideon, Ashton, Brant:** Gideon steht oben auf der Liste (ab Tag 6), Ashtons Manschettenknöpfe liegen auf der Terrassenmauer (ab 3), Brant ist das Niedrigste, was lebt (ab 9). Freetime zeigt das als Blick und Preis, nie als Plan.
- **Tomi** (ab 4): Tobias bringt ihm nichts Heißes, Tomi wiegt ehrlich.
- **Livvie** (ab 10): vierzig SC in ihrer Strickjacke, zurückgegeben mit einem Blick, den er nicht vergisst.
- **Odalys:** „ma'am“. Aus ihrer Küche fehlt nie etwas.
- **Silas** (ab Tag 20): „not that one, lad“ am Vorhängeschloss (Silas' Zeile, nicht Tobias') des versiegelten Hauses (Bibel). Das berührt Umbra House; in Akt 1 nur als Satz, den Tobias Rowan nicht erklärt, und nie verbunden mit Viktors Suche.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 20 J. · **männlich (he/him)** · CP · commons B6 · Deck „Smash and Grab (Andras, with Sid)“ · nicht romanceable

### Auftritte in erzählten Szenen (41)

- Tag 1 08:00 · `meet_tobias` (character/optional, 58 Zeilen) — Auf der mittleren Bank des Vordecks sitzt ein schwarzhaariger Junge mit gebrochener Nase, Hände in den Taschen, neben einer silbernen Deckbox, die nicht ihm ge…
- Tag 1 11:20 · `row_b6` (character/optional, 29 Zeilen) — Auf der Veranda von Bungalow 6, gleich neben Rowans eigenem, halten drei Jungen sorgfältig Abstand voneinander: Sammy brütet im schwarzen Mantel am Rand des Sc…
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 6 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:29 · `placement_r2` (spine/mandatory, 3 Zeilen) — Zweite Runde am selben Feature-Tisch. Je nach Ergebnis gegen Rana spielt Rowan gegen eine von neun festgelegten Gegnerinnen bzw. Gegnern; danach ist er mit 0, …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 3 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 3 07:10 · `bf_3` (frame/mandatory, 3 Zeilen) — Der Morgen nach der Rallye: Mama Odalys füttert fast alle Commons, die Rallye-Tafel hängt an der Schranktür, Tomi und Nathan rechnen ab, Freddie kommt als Besu…
- Tag 3 11:15 · `lunch_3_tables` (frame/branch, 5 Zeilen) — Je nach Platz erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan und Baylee gibt es ein Gericht-Turnier und das Versprechen, alles vom Feuer zu erzählen. A…
- Tag 3 21:45 · `tod_night` (side/mandatory, 26 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Tag 5 20:05 · `bf_dance` (spine/skippable, 3 Zeilen) — Nach dem Singen tragen Rafa und Baylee ein Bankett auf ausgehängten Bungalowtüren heran, Ed spielt seine drei Akkorde, Jessica holt ihre Geige, Tobias erkennt …
- Tag 9–39 22:00 · `q_tobias_e2` (side/skippable, 12 Zeilen) — Spät auf der Bungalowreihe kommt Tobias hinter Bungalow 5 hervor, eine Karte in der Hülle, die Hände zuerst leer gezeigt. Rowan schweigt („Saw what?“), hilft e…
- Tag 10–60 14:00 · `q_tobias_start` (side/skippable, 28 Zeilen) — Cati bringt Tobias einen weitergeleiteten Brief. Keeley schreibt von allem und fragt um nichts; zwischen den Zeilen eine Klassenfahrt nach Harlow für 45 Bucks,…
- Tag 12–66 07:00 · `q_tobias_ferry` (side/skippable, 7 Zeilen) — Rowan und Tobias entladen mit Abel die Samstagsfähre (30 SC je Kopf) und stapeln danach für Ox Kisten auf den Räucherkarren (20 SC). Tobias schätzt jede Ladung…
- Tag 13–67 08:00 · `q_tobias_nets` (side/skippable, 12 Zeilen) — Netze für die Kalloway-Schwestern. Auf der Kaimauer sitzen Leo und Luz Ruiz mit einer leeren Box, auf der LEO steht: Das Deck lag gestern um halb zehn auf der …
- Tag 16–70 19:00 · `q_tobias_stand` (side/skippable, 10 Zeilen) — Im Glaskasten an Enzos Stand liegen King Trex, Qinglong und Great Vanguard Demon, auf einer Hülle ein kleines L. Enzo verkauft zwischen den Märkten per Katalog…
- Tag 19 09:00 · `cup_r1` (main/optional, 3 Zeilen) — Einchecken bei Lucas und Anni am Richtertisch, Pilars Armbinden und Tomis Wettbuch (eine Wette, 5/10/20 SC; Georgie hat keine Linie). Dann Spielerbesprechung u…
- Tag 19–76 09:00 · `q_tobias_trail` (side/skippable, 28 Zeilen) — Tobias geht mit Rowan (Begleiter) den Weg des Decks: Bonbonpapier von De Wit's in der Kaimauer, Bram erinnert sich an das Fairweather-Mädchen mit Münzen, an de…
- Tag 19 11:50 · `cup_r2` (main/optional, 3 Zeilen) — Runde 2 nach Bilanz. Gideon spielt Ed an Tisch eins herablassend weg; danach Baylees neun Wörter am Geländer, die Scouts oder Gideons Tisch. Mittagessen mit Ta…
- Tag 19 13:20 · `cup_r3` (main/optional, 3 Zeilen) — Rowans dritte Runde, dann die Szene des Tages an einem anderen Tisch: Rana, die das Jahr wiederholt, hat gegen Freya Matchball, und ihre Hände stocken. Ein Bli…
- Tag 19 14:10 · `cup_r4` (main/optional, 3 Zeilen) — Letzte Runde, die Bubble: Kann Rowan noch in die Top 8, ist das sein Spiel. Um drei liest Zeynep die Ergebnisse von unten nach oben vor; die Setzkarte.
- Tag 19–77 19:00 · `q_tobias_nell` (side/skippable, 11 Zeilen) — Nell sitzt auf dem Dach der Netzloft und zählt Münzen in eine Dose mit Fährfahrplan. Sie hat das Deck „gefunden“ und Enzo für drei Münzen gebracht, ohne hinzus…
- Tag 19–77 22:15 · `q_tobias_yard` (side/skippable, 14 Zeilen) — Nachts im Schuppen am Zollhof: Kassette finden, Tobias öffnet das Schloss, Rowan schreibt Seiten des Ankaufsbuchs ab, bevor der Hofwächter um halb zwölf vorbei…
- Tag 21–22 09:00 · `cupwk_row` (side/optional, 4 Zeilen) — Am Sonntag nach dem Cup liegt Gebäck „FOR MISS KABOOM“ auf Inyas Stufe; Hedda und Tobias fühlen sich belogen, Nathan zählt ihre Ranked-Niederlagen. Rowan bezie…
- Tag 21–80 14:00 · `q_tobias_post` (side/skippable, 20 Zeilen) — An Catis Schalter füllt Tobias die Postanweisung über fünfzig Bucks aus. Rowan hilft bei drei Zeilen, die nichts darüber sagen, woher das Geld kommt. Den Rest …
- Tag 22–93 · `q_tobias_form` (side/skippable, 6 Zeilen) — Sind Post und Leo erledigt, findet Rowan in der Jackentasche neben seinen Münzen einen kleinen Messingschlüssel: den zu Enzos Kassette. Ende der Quest. Daneben…
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `pl_r1_watch`, `supper_call`, `day2_walk`, `or_hall`, `or_tour_stations`, `or_lunch_tables`, `or_tour_commons_talks`, `rl_teammates`, `lore1_frame`, `bf_4`, `bf_5`, `date_fiona`, `bf_embers`, `q_tobias_hand_dex`, `q_tobias_leo_back`, `q_teobalt_pipe`

### Kennenlernen (`met_tobias`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“). Ab dann stellt sich Tobias Crowe **nie wieder vor**.
- Möglich auch in: `placement_r2` (Tag 1, „Placement Runde 2“), `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“), `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“), `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“), `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“), `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“), Freetime tobias

### Was Rowan über Tobias Crowe erfahren kann (71 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `tobias_habit` [habit] pricing an object aloud as he looks at it — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn nicht !met_tobias]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_tobias]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn ni…]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › Option „"Loser…]; +3
- `tobias_x_anime` [hobby] His boxing club had the old anime tapes; Tomorrow's Joe is the only thing he has ever called beautiful. — **offen**
- `tobias_x_back_to_wall` [habit] He sits with his hood up and his back to the wall. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_tobias_seen]; Freetime tobias [wenn nicht !!s.flags[k] › Option „"Come and sit by the fire."“ › wenn f.every(g…]
- `tobias_x_boxing` [history] He learned to box at a church club back home; his broken nose was a boy called Dean, who had a good left. — *möglich*: Freetime tobias [wenn nicht !!s.flags[k] › Option „"How'd you break your nose?"“ › wenn !f(s)]; Freetime tobias [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"You box?"“ ›…]
- `tobias_x_church_boxing` [hobby] He learned to box at a church boxing club. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]
- `tobias_x_counts_exits` [habit] He sits with his back to a wall and counts the ways out of a place. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Leona.“ › wenn !tod_asked_leona && !tod_dared_leona › wenn nicht…]; Freetime tobias [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"About that f…]
- `tobias_x_counts_meals` [habit] He eats like someone who has learned to count meals. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `day2_morning` (Tag 2, „Aufwachen und Pflichtfrühstück bei Mama“); *möglich*: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „At the quiet end.“]
- `tobias_x_dorm` [history] He lives in Bungalow 6 in the Commons, with Sammy and Dmitri. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn !!s.flags[P + "_done"]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_tobias_seen › wenn !s.flags["met_" + id]]; Freetime sammy [wenn nicht !!s.flags[k]]; +1
- `tobias_x_fast_hands` [skill] He deals with a speed that has nothing to do with card games. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]
- `tobias_x_folds_laundry` [habit] He folds other people's forgotten laundry (bungalow five's shirts) and won't admit to it. — *möglich*: Freetime tobias [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"It's you, is…]
- `tobias_x_from_saltgate` [history] He comes from Saltgate, a wet brick mill town nobody has heard of. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › Option „"Where are you from, Tobias? I can't place the acce…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]
- `tobias_x_kid_photo` [history, tief] The most valuable thing he owns is a school photo of a kid; he will not say whose. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn ni…]
- `tobias_x_knows_flowers` [relation, tief] He knows who has been leaving unsigned flowers on Fiona's porch, and will not say. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tobias_x_minds_lost_property` [habit] He keeps an eye on things people leave lying about and coughs when the owner walks past. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn met_tobias › Option „"Anybody else leave their silver lying about?"“ › wen…]
- `tobias_x_nose_broken_twice` [body] His nose has been broken twice: once fairly, in a boxing ring, and once not in a ring. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]
- `tobias_x_one_holdall` [history] Everything he owns is in one holdall; unlike the rich students, he has no house to go back to if this goes wrong. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]
- `tobias_x_protects_sammy` [relation] He has quietly let it be known that nobody is to bother Sammy. — *möglich*: Freetime tobias [wenn nicht !!s.flags[k] › wenn !!s.flags[k]]
- `tobias_x_q_graft` [habit] He works like the job has insulted him: whatever pays down at the harbor of a weekend, nets, crates, the ferry, and gym floors in the week. — *möglich*: `q_tobias_ferry` (Tag 12–66, „Keeley II – Fähre und Fischmarkt“); `q_tobias_nets` (Tag 13–67, „Keeley III – Netze und ein leerer Deckkasten“) [über q_tobias_nets › wenn !!D(s, "sun")]
- `tobias_x_q_keeley` [family] His sister is called Keeley. She writes every other Sunday about everything except what she can't have, and says she's not bothered. — *möglich*: `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“)
- `tobias_x_quiet_favors` [habit] He does people quiet favors and doesn't want them to know it was him. — *möglich*: Freetime tobias [wenn nicht !s.flags["met_" + id] › wenn at(id, s) === k]
- `tobias_x_saltgate` [history] He is from Saltgate, and that is all he says about it. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: Freetime tobias [wenn nicht !!s.flags[k] › Option „"Where are you from, Tobias?"“ › wenn !s.flag…]
- `tobias_x_scarred_knuckles` [body] He has scarred knuckles and surprisingly careful hands. — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]
- `tobias_x_sister_sixteen` [family] His sister is sixteen, still in Saltgate, and sharper than he is. — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]; `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“)
- `tobias_x_watches_bags` [habit] He keeps watch over the bags the rich students leave lying about, for their sake. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_tobias_seen]; Freetime tomi [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Do you ever …]; Freetime tobias [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s…]; Freetime tobias [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn !f(s)]
- `tobias_x_watches_for_sammy` [relation] He looks up when Sammy comes into a room, though he pretends to be looking at the door. — *möglich*: `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- `tobias_x_working` [relation] Whenever anyone asks what he was doing near Freya, he says he was 'working'; his ears go red. — *möglich*: Freetime tobias [wenn nicht !!s.flags[k]]
- `tobias_1` [trait] He has a way of looking a room over that makes people check their pockets. — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn $placement_r2 === id]; `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sam…]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias › Option „"Somebody could walk off with that."“]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn nicht !met_tobias]; +2
- `tobias_2` [trait] He is unfailingly decent to anyone poor, small or picked on, and has never taken so much as a sleeve from the Commons. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias]; `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmitri_ferry_1 && chat_…]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [über chat_row_b6 › wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_do…]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Join the crowd at th…]; +5
- `tobias_3` [trait] His deck batters you with one fighter while a thief lifts the best card out of your deck. — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn $placement_r2 === id]
- `tobias_4` [trait] He calls the Academy 'a club for fat cats' and says so in class. — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]; Freetime tobias [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"What do you …]
- `tobias_5` [trait] There is a floorboard by his bed that does not sit flat. — **offen**
- `tobias_6` [trait] Things that went missing from the bully of Rare Hall have a way of turning up back on their owners' pillows. — *möglich*: `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) [Option „"Nathan says you went red. Is it dangerous?"“]; `q_tobias_e2` (Tag 9–39, „Keeley 0 – The whole rule (tobias_e2)“)
- `tobias_7` [trait] He grew up in care in Saltgate and learned to box at a church club. — **offen**
- `tobias_8` [trait] He sends money every month to a younger sister who is still in the system. — *möglich*: `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“)
- `tobias_9` [trait] He has brought a crowbar to a card school, and has a list of doors. — **offen**
- `tobias_10` [trait] Classical music is his guilty pleasure: he can name most pieces within a few bars, from the one radio station in the care home that had no adverts, and would much rather nobody knew. — *möglich*: `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `tobias_x_names_bach` [event] At the Bonfire Mixer he named Jessica's Bach from his rock before he could stop himself ('Radio. In the home.'); she let him choose the next piece. — *möglich*: `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `tobias_x_placement` [event] He went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; Freetime tobias [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]; Freetime tobias [wenn nicht !!s.flags[k] › wenn !f(s)]
- `tobias_x_placement_r1` [event] He beat Ed in his first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_ed_seen › Option „"How did your game go?"“]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_tobias_seen › Option „"How did your first go?"“]
- `tobias_x_q_cufflinks` [event, tief] He went up for the cufflinks off the terrace wall for Keeley's school trip and put them back on their owner's pillow: her name is on everything he takes. — *möglich*: `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“)
- `tobias_x_q_key` [event] After Enzo's ledger was handed in, the key to Enzo's cash box turned up in Rowan's pocket, next to coins that were all still there. — *möglich*: `q_tobias_form` (Tag 22–93, „Keeley XI – Ein Schlüssel in der Tasche“)
- `tobias_x_q_post` [event] He sent Keeley fifty Bucks for her school trip with three lines on the money order: FOR THE TRIP. GO ON. — T. — *möglich*: `q_tobias_post` (Tag 21–80, „Keeley X – For the trip. Go on. — T.“)
- `tobias_x_week1_rise` [event] On the first weekly sheet he went up six, taking the place off a Spectral boy. — *möglich*: Freetime tobias [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s))]
- `tobias_x_expects_suspicion` [opinion] He knows how rich students see a bungalow boy holding their silver, and plans around it. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias › Option „"Why not take it back to him?"“]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias › Option „"He counted them. In front of you."“]
- `tobias_x_felt_lied_to` [opinion] He took the roster personally: 'Name's on every box of them cards. Mine never got on nothing but a list at the docks.' — *möglich*: `cupwk_row` (Tag 21–22, „Die Reihe am Sonntag“)
- `tobias_x_keeps_reasons` [opinion] He believes you should never tell people your reasons, because they will learn how to use them. — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]
- `tobias_x_no_clubs` [opinion] He signed no clubs: clubs are for people with spare evenings, and there is no boxing club. — *möglich*: Freetime tobias [wenn nicht !!s.flags[k]]
- `tobias_x_no_money_row` [opinion] He will not play the Commons for money; the Tower, he says, he would happily take a week of pocket money off. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › Option „"Ten a…]; `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › Option „"Nothi…]
- `tobias_x_q_clean` [opinion, tief] Money for Keeley has to be clean, so that she can ask where it came from; for her he works instead of taking. — *möglich*: `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) [Option „"It has to be clean."“]; `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) [Option „"I've got some coins. Let me help."“]
- `tobias_x_q_leaves_yourself` [opinion, tief] 'A thief leaves you yourself': he counted the money in Enzo's cash box out of habit and never touched it. — *möglich*: `q_tobias_yard` (Tag 19–77, „Keeley VII – Ein Dieb lässt dich dir selbst“) [Option „"There was money in that box."“ › wenn !!(LK.last(s) || {}).opened || (…]; `q_tobias_yard` (Tag 19–77, „Keeley VII – Ein Dieb lässt dich dir selbst“) [Option „"You didn't even look at the money."“ › wenn !!(LK.last(s) || {}).opene…]
- `tobias_x_q_never_snitched` [opinion] He has never snitched on a kid in his life, and walks away from anyone who takes one to the law. — *möglich*: `q_tobias_nell` (Tag 19–77, „Keeley VI – Das Mädchen auf dem Dach“) [über q_tobias_nell › Option „"We should take this to the constable."“]
- `tobias_x_respects_sammy` [opinion] He thinks Sammy, skint and spending all he had on turning up as somebody, is the bravest person on the deck. — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]
- `tobias_x_thief_rule` [opinion, tief] He admits he has stolen, but never from anybody who would miss it; that, he says, is the whole rule. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn ni…]
- `tobias_want` [want, tief] Enough to get his sister out and set up — and to take it from people who will not feel the loss. — *möglich*: `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]
- `tobias_fear` [fear, tief] Being the kind of thief who takes from someone with nothing; and Keeley learning what he does. — **offen**
- `tobias_like_1` [like] Straight dealing — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]
- `tobias_like_2` [like] People who share what little they have — **offen**
- `tobias_like_3` [like] A lock worth the trouble — *möglich*: Freetime tobias [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn at(id, s) …]
- `tobias_like_4` [like] Standing up to bullies — **offen**
- `tobias_like_5` [like] Boxing, done properly — *möglich*: `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn $t…]; `q_tobias_e2` (Tag 9–39, „Keeley 0 – The whole rule (tobias_e2)“); Freetime tobias [wenn nicht !!s.flags[k] › Option „"How'd you break your nose?"“ › wenn !f(s)]; Freetime tobias [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"You box?"“ ›…]
- `tobias_like_6` [like] Being trusted with something valuable (he will not take it) — **offen**
- `tobias_like_7` [like] Tea with three sugars — *möglich*: Freetime tobias [wenn nicht !!s.flags[k] › wenn !!s.flags[k]]
- `tobias_x_bacon` [like] He eats bacon every morning, three rashers, and says so to Hedda's face. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › wenn $tod_…]
- `tobias_dislike_1` [dislike] Wealth worn as a right — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_tobias_seen]; Freetime tobias [wenn nicht !!s.flags[k] › Option „"You're definitely looking."“ › Option „"Well…]
- `tobias_dislike_2` [dislike] Bullies who pick down — **offen**
- `tobias_dislike_3` [dislike] Being watched by staff — *möglich*: Freetime tobias [wenn nicht !!s.flags[k] › Option „"How'd you break your nose?"“ › wenn !f(s) › …]
- `tobias_dislike_4` [dislike] Snitches — *möglich*: `q_tobias_e2` (Tag 9–39, „Keeley 0 – The whole rule (tobias_e2)“) [Option „"Whose card is that?"“ › Option „"Maybe I should mention it to Teobalt.…]; Freetime tobias [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"If anyone bothers Sammy,…]
- `tobias_dislike_5` [dislike] Charity with a speech attached — *möglich*: Freetime tobias [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"What did you make of sup…]; Freetime tobias [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Don't you wa…]
- `tobias_dislike_6` [dislike] Questions about where something came from — *möglich*: Freetime tobias [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"The talking'…]; Freetime tobias [wenn nicht !!s.flags[k] › Option „"Where'd you learn prices like that? Did you …]
- `tobias_secret` [secret, tief] Tobias Crowe went into care in Saltgate at seven with his sister Keeley, then three, and came out of it at eighteen alone, because the system separated them at her second placement. He boxed, he thieved, he did four months in a young offenders' unit for a warehouse job, and he has a code as rigid as Eberhart's regimen: never from the weak, never with violence against someone who cannot hit back, and a share always goes to somebody worse off — beginning, he says with a straight face, with himself, since he is poor. He sees himself as a modern Robin Hood and is honest enough to grin at the description. He qualified at an open regional with a deck built entirely from stolen cards and regards the Academy as the richest building he has ever been let into by the front door: 'a club for fat cats', with a founder who keeps sixty cards worth a street of houses in a sea-chest. He is here to rob it. He has smuggled in a crowbar (under the floorboard, with a roll of coins, a set of picks and Keeley's school photograph), and he has a list: Ashton Beaumont-Lyle's cufflinks and cravat pins; Jessica Montclair's three caskets; the campus store's cash box; and, as the season's real prize, the Card Archive.
Complications, in the order he meets them. Jessica: he cases her suite within a fortnight, follows her into town, and sees her come out of the pawn shop with a ticket — and understands at once, as only someone who has pawned things can, that the caskets are all she has. He crosses her off the list and tells no one; it is the first crack in his theory about the rich. Brant Kessler: a bully who robs the poor is, to Tobias, the lowest thing alive; from about Day 9 the cards Brant extorts start reappearing on their owners' pillows, and Brant never works out how. Leona Helical: he knows a professional's walk when he sees one and has kept quiet about hers. Fiona Blackwood: he knows who leaves flowers lifted from the Spectral terrace planters on her porch, and will not say (who it is: OPEN). Marrow: from Day 61 a man in a gray suit is exactly the fat cat Tobias came to rob, and Tobias is exactly the kind of tool such a man would try to hire (what Marrow wants on the island is OPEN); he would enjoy robbing Marrow more.
After Brant's collapse: he took Brant's hoard back from him card by card, and then saw what was done to him in a single night — everything taken, by the rules, with the owner's consent. It is the purest robbery he has ever heard of, and it turns his stomach. 'That ain't thieving. A thief leaves you yourself.' He is at risk because he would stake anything on a job, and an asset because the Card Archive, Chuck's sea-chest and Umbra House are all doors, and he opens doors. Arc: from robbing the school to robbing FOR it. — **offen**
- `tobias_deck` [deck] Plays Smash and Grab (Andras, with Sid). — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn $placement_r2 === id]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn !R2W(s)]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; +2

### Was Tobias Crowe über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn nicht !met_tobias › wenn !tobias_ferry_met]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_tobias]; +1
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan Vance. Seven. I'm — happy to be here."“]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn row_b6_names]
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]
- `rowan_deck` Plays Gather That Storm!. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn $placement_r2 === id]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; +2
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn $placement_r2 === id]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn $placement_r2 === id]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn !R2W(s)]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan. I fold sheets. Aunt Dee's laundromat."“]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › wen…]; +1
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
- `rowan_x_fixed_dryer` He once broke a dryer at his aunt's laundromat, then fixed it himself (the belt). — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]
- `rowan_x_threw_mouse` He once threw a computer mouse at a wall after a bad ranked game. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A mouse. I threw it at a wall after a ba…]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"No. Not with everyone watching."“]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn s.duels["placement_r2"] === "won"]; Freetime tobias [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_door` After Freya's First Friday he let a very drunk Freya pull him to her door, past her own rule; Hedda and her f… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime tobias [wenn nicht !!s.flags[k]]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("tobias", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (113):
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn $placement_r2 === id › Sieg]
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn $placement_r2 === id › Niederlage]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Saw what he was doing“ [wenn nicht met_tobias › Option „"And you've been guarding it ever since."“]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Looked at him first“ [wenn nicht met_tobias › Option „"Somebody could walk off with that."“]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Saw the insult“ [wenn nicht met_tobias › Option „"He counted them. In front of you."“]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Wanted better for him“ [wenn nicht met_tobias › Option „"You could have said something."“]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Sat and said nothing“ [wenn nicht met_tobias › Option „Say nothing. Sit down where the box was.“]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Straight answer“ [wenn nicht met_tobias › Option „"A deck and a phone with a cracked screen."“]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Nothing to hide“ [wenn nicht met_tobias › Option „"Nothing. I checked before I left."“]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Asked about the boxing“ [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Took no for an answer“ [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „No pity, one joke“ [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Took it seriously“ [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]
  - -1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Pitied him“ [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]
  - +2 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Spoke up for the kid“ [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_…]
  - +3 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Plain question“ [wenn !row_b6_seen › Option „"Where are you from, Tobias? I can't place the acce…]
  - +3 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Remembered Saltgate“ [wenn !row_b6_seen › Option „"Is the row anything like Saltgate, Tobias?"“ › wen…]
  - +2 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Asked his opinion“ [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]
  - +2 `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) „Heard his reason“ [wenn !(chat_sammy_done && chat_tobias_done && chat_dmitri_done) || ["sammy", "t…]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Played him straight“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]
  - +1 `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) „Didn't sulk“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]
  - +1 `or_hall` (Tag 2, „Orientation in der Monia Hall“) „Let Dmitri sleep“ [wenn s.vars.or_seat === k › Option „"Should we wake him?"“]
  - +1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Let him say it“ [Option „Glance at Tobias.“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Let the kid be“ [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn $tod_…]
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Leaned on the kid“ [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn $tod_…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Took the answer, left it“ [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn ni…]
  - -2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Fished for more“ [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn ni…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Didn't ask whose“ [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn ni…]
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked whose“ [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn ni…]
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked again what I'd passed on“ [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn ni…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Fair dare“ [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn $t…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Good sport“ [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › wenn $t…]
  - +1 `bf_embers` (Tag 5, „Glut“) „Raked the ash with me“ [Option „Help Tobias rake the ash over the embers.“]
  - +2 `q_tobias_e2` (Tag 9–39, „Keeley 0 – The whole rule (tobias_e2)“) „Kept his mouth shut“ [Option „"Saw what?"“]
  - +3 `q_tobias_e2` (Tag 9–39, „Keeley 0 – The whole rule (tobias_e2)“) „Lent a hand, once“ [Option „"Next time, take me."“]
  - +1 `q_tobias_e2` (Tag 9–39, „Keeley 0 – The whole rule (tobias_e2)“) „Let it go“ [Option „"Whose card is that?"“ › Option „"Fair."“]
  - -3 `q_tobias_e2` (Tag 9–39, „Keeley 0 – The whole rule (tobias_e2)“) „Threatened to grass“ [Option „"Whose card is that?"“ › Option „"Maybe I should mention it to Teobalt.…]
  - +1 `q_tobias_e2` (Tag 9–39, „Keeley 0 – The whole rule (tobias_e2)“) „Held the bag“
  - +2 `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) „Said it has to be clean“ [Option „"It has to be clean."“]
  - +1 `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) „A loan without a speech“ [Option „"I've got some coins. Let me help."“ › Option „"A loan, then. Ten. You …]
  - +2 `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) „Told you her name“
  - +1 `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) „Said he'd come“ [Option „"Seven, Saturday. I'll be there."“ › wenn !f(s)]
  - +1 `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) „Said he'd come“ [Option „"Eight, Sunday. I'll be there."“ › wenn !!D(s, "sun")]
  - +2 `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) „Heard about the cufflinks“
  - +1 `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) „Said he'd come“ [wenn nicht STG(s) > 0 › Option „"Seven, Saturday. I'll be there."“ › wenn !f(s)]
  - +1 `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) „Said he'd come“ [wenn nicht STG(s) > 0 › Option „"Eight, Sunday. I'll be there."“ › wenn !!D(s, …]
  - +1 `q_tobias_ferry` (Tag 12–66, „Keeley II – Fähre und Fischmarkt“) „Worked the ferry with him“
  - +1 `q_tobias_nets` (Tag 13–67, „Keeley III – Netze und ein leerer Deckkasten“) „Hauled nets with him“
  - +1 `q_tobias_nets` (Tag 13–67, „Keeley III – Netze und ein leerer Deckkasten“) „Mended nets with him“ [über q_tobias_nets › wenn !!D(s, "sun")]
  - +1 `q_tobias_stand` (Tag 16–70, „Keeley IV – Zwei Sekunden am Glaskasten“) „Went to look with him“
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +2 `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) „Worked it out“ [wenn CAN_GUESS(s) && NF("q_tobias_deduced")(s) › Option „"The girl who lives ov…]
  - +2 `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) „Worked it out“ [wenn CAN_GUESS(s) && NF("q_tobias_deduced")(s) › Option „"The girl who lives ov…]
  - +2 `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) „Worked it out“ [wenn CAN_GUESS(s) && NF("q_tobias_deduced")(s) › Option „"The girl who lives ov…]
  - +2 `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) „Worked it out“ [wenn CAN_GUESS(s) && NF("q_tobias_deduced")(s) › Option „"The girl who lives ov…]
  - +3 `q_tobias_nell` (Tag 19–77, „Keeley VI – Das Mädchen auf dem Dach“) „Let the kid go, went after the dealer“ [Option „"Let her be. It's the dealer we want."“]
  - +3 `q_tobias_nell` (Tag 19–77, „Keeley VI – Das Mädchen auf dem Dach“) „Asked the kid in, not out“ [Option „"Help us instead. You know where he keeps things."“]
  - -6 `q_tobias_nell` (Tag 19–77, „Keeley VI – Das Mädchen auf dem Dach“) „Took a kid to the law“ [über q_tobias_nell › Option „"We should take this to the constable."“]
  - +2 `q_tobias_yard` (Tag 19–77, „Keeley VII – Ein Dieb lässt dich dir selbst“) „Asked, and listened“ [Option „"There was money in that box."“ › wenn !!(LK.last(s) || {}).opened || (…]
  - +2 `q_tobias_yard` (Tag 19–77, „Keeley VII – Ein Dieb lässt dich dir selbst“) „Noticed“ [Option „"You didn't even look at the money."“ › wenn !!(LK.last(s) || {}).opene…]
  - +1 `q_tobias_hand_dex` (Tag 20–84, „Keeley VIII – Die Abschrift“) „Took it where it counts“
  - +1 `q_tobias_hand_dex` (Tag 20–84, „Keeley VIII – Die Abschrift“) „Took it where it counts“
  - +1 `q_tobias_hand_dex` (Tag 20–84, „Keeley VIII – Die Abschrift“) „Took it where it counts“
  - … und 43 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- ashton>tobias -2 ab Tag 3 „distrusts“: The fellow from the bungalows looks at one's cravat pin as though reading its hallmark. Ashton now counts them.
- jessica>tobias -2 ab Tag 14 „distrusts“: He looks at her jewelry as a valuer would. She does not know that he knows, or that he is the reason nobody else does.
- livvie>tobias +2 ab Tag 10 „friends“: He means well, and she takes what he offers with a plain thank-you. He carries her boxes as well, which she allows.
- tomi>tobias +1 ab Tag 4 „teammates“: Never asks where Tobias was. Never buys what he would not want traced. They understand each other.
- gideon>tobias -3 ab Tag 6 „enemies“: A thug in a hood who has been seen on the Spectral stairs. Gideon has reported it and been ignored.
- brant>tobias -3 ab Tag 9 „enemies“: Someone is getting into his room. He suspects the Commons kid with the nose and cannot prove it.
- silas>tobias -2 ab Tag 20 „distrusts“: The boy has a bar under his coat and a list in his head. Silas is waiting to see which doors.
- odalys>tobias +2 ab Tag 2 „friends“: Hands like a boxer, manners like an altar boy at her table. She has told him she knows a rascal and to mind himself.
- sammy>tobias +1 ab Tag 1 „roommates“: Bungalow 6. Tobias terrifies him and has twice quietly dealt with people who laughed at the coat.
- leona>tobias -2 ab Tag 12 „distrusts“: He saw how she moves through a building, understood, and said nothing. That makes him the one classmate she has to watch.
- fiona>tobias +2 ab Tag 6 „friends“: He leaves flowers on the porch and then has nothing to say. She would like him better if he said it.
- freya>tobias +2 ab Tag 5 „friends“: He turned down a drink because he was 'working', which no man has ever said to her. She flirts with him on principle and he never takes the…
- tobias>sammy +1 ab Tag 1 „roommates“: The kid with the stare is harmless and trying too hard. Nobody touches him while Tobias is about.
- tobias>dmitri +1 ab Tag 1 „roommates“: Bungalow 6. The one roommate who sees what time he comes in and through which window, and has never said a word.
- tobias>leona +2 ab Tag 12 „friends“: She walks like someone counting doors. Not his business; he has kept it that way.
- tobias>fiona +2 ab Tag 6 „friends“: She talks about death the way the boxing coach did: plainly. He respects that more than he can say.
- tobias>freya +2 ab Tag 5 „friends“: Good laugh, hollow legs, no questions. He has carried her home once and locked her door from the outside.
- tobias>ashton -2 ab Tag 3 „distrusts“: Cufflinks worth a term's stipend, and he leaves them on the terrace wall.
- tobias>jessica +2 ab Tag 14 „friends“: He cased her suite, followed her to the pawn shop and understood. She is off the list, and he has told nobody what he saw.
- tobias>brant -3 ab Tag 9 „enemies“: A bully who robs the poor is the lowest thing alive. What Brant takes has been reappearing on its owners' pillows.
- tobias>tomi +1 ab Tag 4 „teammates“: The row's honest dealer. Tobias brings him nothing hot and expects fair weight; he gets it.
- tobias>livvie +2 ab Tag 10 „friends“: He left forty SC in her cardigan pocket once. She worked out whose they were and gave them back with a look he has not forgotten.
- tobias>gideon -3 ab Tag 6 „enemies“: White gloves. Says 'the cove'. Top of the list.
- tobias>silas -2 ab Tag 20 „distrusts“: The old man caught him looking at the padlock on the sealed house and only said 'not that one, lad'.
- tobias>odalys +2 ab Tag 2 „friends“: The only person on the island he calls 'ma'am'. Nothing has ever gone missing from her kitchen and nothing will.
- dmitri>tobias +1 ab Tag 1 „roommates“: Tobias keeps odd hours too, and nothing on the row has ever gone missing. Dmitri notes the times only.

Änderungen in Szenen:
- Haltung sammy→tobias +1 (Looked at the coat and didn't laugh) — `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy…]
- Haltung tobias→nathan -1 (Gawped at his broken nose) — `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias › wenn follow_nathan]
- Haltung tobias→baylee +1 (Apologized for Nathan) — `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias › wenn follow_baylee]
- Haltung tobias→sammy +1 (Spent all he had on turning up as somebody) — `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tob…]
- Haltung dmitri→tobias +1 (Carried an old woman's bag and wanted no coin) — `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [über ferry_dmitri › wenn nicht met_dmitri › wenn !(chat_dmi…]
- Haltung tobias→sammy +1 (Offered him a mint) — `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn chat_sammy_ferry_3]
- Haltung sammy→tobias +1 (Put out a jug of water for him) — `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [über chat_row_b6 › wenn !(chat_sammy_done && chat_tobias_do…]
- Haltung sammy→tobias +1 (Caught him when he tripped) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung sammy→tobias +1 (Stood up for him about the coat) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dare…]
- Haltung tobias→leona +1 (Saw how much she notices) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Leona.“ › wenn !tod_asked_leona && !tod_dare…]
- Haltung tobias→leona +1 (Watched her lift the cufflink, a fellow professional) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Leona.“ › wenn !tod_asked_leona && !tod_dare…]
- Haltung leona→tobias +1 (Kept quiet about her sleight of hand) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Leona.“ › wenn !tod_asked_leona && !tod_dare…]
- Haltung ashton→tobias +1 (Said something true and kind about him) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_da…]
- Haltung tobias→freya +1 (Beat him fairly at arm-wrestling) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Tobias.“ › wenn !tod_asked_tobias && !tod_da…]

### Flags rund um Tobias Crowe (gesetzt → gelesen)

- `chal_tobias_no` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → nirgends gelesen
- `follow_tobias` ← `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) → `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“), Logik in 71-q-tobias.js
- `pl2_tobias` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → Freetime tobias, Logik in 47-placement-afternoon.js
- `q_teobalt_h_tobias` ← `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“) → `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“)
- `q_tobias_baylee` ← `q_tobias_leo_back` (Tag 21–92, „Keeley IX – LEO in Filzstift“) → nirgends gelesen
- `q_tobias_c_bram` ← `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) → Logik in 71-q-tobias.js
- `q_tobias_c_stair` ← `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) → `q_tobias_form` (Tag 22–93, „Keeley XI – Ein Schlüssel in der Tasche“), Logik in 71-q-tobias.js
- `q_tobias_c_wall` ← `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) → Logik in 71-q-tobias.js
- `q_tobias_cold_said` ← `q_tobias_form` (Tag 22–93, „Keeley XI – Ein Schlüssel in der Tasche“) → nirgends gelesen
- `q_tobias_cuff` ← `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) → `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“), Logik in 71-q-tobias.js
- `q_tobias_deduced` ← `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) → Logik in 71-q-tobias.js
- `q_tobias_form` ← `q_tobias_form` (Tag 22–93, „Keeley XI – Ein Schlüssel in der Tasche“) → `q_tobias_leo_back` (Tag 21–92, „Keeley IX – LEO in Filzstift“), `q_tobias_post` (Tag 21–80, „Keeley X – For the trip. Go on. — T.“), Logik in 71-q-tobias.js
- `q_tobias_found_told` ← `q_tobias_nell` (Tag 19–77, „Keeley VI – Das Mädchen auf dem Dach“) → `q_tobias_nell` (Tag 19–77, „Keeley VI – Das Mädchen auf dem Dach“), Logik in 71-q-tobias.js
- `q_tobias_handed` ← `q_tobias_hand_dex` (Tag 20–84, „Keeley VIII – Die Abschrift“) → nirgends gelesen
- `q_tobias_lapsed_told` ← `q_tobias_form` (Tag 22–93, „Keeley XI – Ein Schlüssel in der Tasche“) → `q_tobias_form` (Tag 22–93, „Keeley XI – Ein Schlüssel in der Tasche“)
- `q_tobias_leo_duel` ← `q_tobias_leo_back` (Tag 21–92, „Keeley IX – LEO in Filzstift“) → nirgends gelesen
- `q_tobias_leo_pryor` ← `q_tobias_form` (Tag 22–93, „Keeley XI – Ein Schlüssel in der Tasche“) → `q_tobias_leo_back` (Tag 21–92, „Keeley IX – LEO in Filzstift“)
- `q_tobias_leo_told` ← `q_tobias_nets` (Tag 13–67, „Keeley III – Netze und ein leerer Deckkasten“) → Logik in 71-q-tobias.js
- `q_tobias_loan_back` ← `q_tobias_post` (Tag 21–80, „Keeley X – For the trip. Go on. — T.“), `q_tobias_form` (Tag 22–93, „Keeley XI – Ein Schlüssel in der Tasche“) → Logik in 71-q-tobias.js
- `q_tobias_missed1_told` ← `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“), `q_tobias_nets` (Tag 13–67, „Keeley III – Netze und ein leerer Deckkasten“), `q_tobias_ferry` (Tag 12–66, „Keeley II – Fähre und Fischmarkt“) → `q_tobias_ferry` (Tag 12–66, „Keeley II – Fähre und Fischmarkt“)
- `q_tobias_nell_tin` ← `q_tobias_post` (Tag 21–80, „Keeley X – For the trip. Go on. — T.“) → Logik in 71-q-tobias.js
- `q_tobias_note` ← `q_tobias_stand` (Tag 16–70, „Keeley IV – Zwei Sekunden am Glaskasten“) → nirgends gelesen
- `q_tobias_pages` ← `q_tobias_yard` (Tag 19–77, „Keeley VII – Ein Dieb lässt dich dir selbst“) → `q_tobias_yard` (Tag 19–77, „Keeley VII – Ein Dieb lässt dich dir selbst“), Logik in 71-q-tobias.js
- `q_tobias_plan_told` ← `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) → nirgends gelesen
- `q_tobias_proof_again` ← `q_tobias_yard` (Tag 19–77, „Keeley VII – Ein Dieb lässt dich dir selbst“) → `q_tobias_yard` (Tag 19–77, „Keeley VII – Ein Dieb lässt dich dir selbst“), Logik in 71-q-tobias.js
- `q_tobias_spar` ← `q_tobias_e2` (Tag 9–39, „Keeley 0 – The whole rule (tobias_e2)“) → Logik in 71-q-tobias.js
- `q_tobias_stand_told` ← `q_tobias_stand` (Tag 16–70, „Keeley IV – Zwei Sekunden am Glaskasten“) → `q_tobias_stand` (Tag 16–70, „Keeley IV – Zwei Sekunden am Glaskasten“)
- `q_tobias_trail_on` ← `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) → `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“), Logik in 71-q-tobias.js
- `q_tobias_w1` ← `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) → Logik in 71-q-tobias.js
- `q_tobias_w2` ← `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) → Logik in 71-q-tobias.js
- `q_tobias_wrong` ← `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“) → nirgends gelesen
- `rel_freya_tobias` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_sammy_tobias` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_tobias_dmitri` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `rowan_owes_tobias` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → Freetime tobias
- `t8_mar_tobias` ← System 94-town-c.js → nirgends gelesen
- `tobias_favor_used` ← Freetime tobias → nirgends gelesen
- `tobias_ferry_met` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)
- `tobias_knows_laundromat` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → nirgends gelesen
- `tobias_owes_favor` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → Freetime tobias
- `tobias_said_saltgate` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“), `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), Freetime tobias → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), Freetime tobias, Logik in 42-truth-or-dare.js, Logik in 93-talk-g2.js
- `tod_asked_tobias` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime tobias
- `tod_dared_tobias` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime tobias
- `tod_pried_tobias` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime tobias
- `wager_isle_tobias_lost` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → nirgends gelesen
- `wager_isle_tobias_won` ← `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
