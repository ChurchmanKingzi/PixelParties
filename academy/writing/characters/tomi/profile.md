---
id: tomi
kind: profile
---

# Tomás "Tomi" Reyes — Profil

> Grundlage: Bibel `cast.CAST.tomi` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Tomi ist der Buchmacher und Händler der Commons: Er sitzt auf der Stufe von Bungalow 5 (oder auf einer Banklehne, nie auf dem Sitz), führt den Tauschordner, das Wettbuch und inzwischen ein drittes Heft für Pilars Event-Crew. Geld ist für ihn Wetter, das man liest und nicht bekämpft; sein Ehrgefühl ist strenger als jede Schulregel: nie einen Commons-Kid betrügen, Schulden zuerst begleichen, Information ist Ware. Unter dem Geplapper steckt ein Junge, der mit zwölf zugesehen hat, wie zwei Männer den Stand seines Onkels leerräumten, und der seitdem dafür sorgt, dass er derjenige ist, der unterschreibt. Alles, was er verdient, läuft auf eine Erdgeschosswohnung für seine Großmutter zu. In Akt 1 ist er Komik und Wärme der Reihe; seine Wunde (Brants „Steuer“) und seine Angst sind Stoff ab Woche 2 und nur gegatet.

**Spielt nicht (Spielgestalter 9.12.2026):** Tomi spielt keine Duelle; er hält Wetten. **Einzige Ausnahme ist der Friday Night Draft:** dort draftet er mit, aber für den Wiederverkauf — er schnappt sich Rares und Foils, statt ein starkes Deck zu bauen, und spielt dann, was übrig bleibt (Pick-Profil `resale` in `src/fnd.js`; Siegerzeile „I drafted for resale and still beat you“ ist die Ausnahme, nicht die Regel).

## Stimme
- **Tempo und Form:** schnelle, freundliche Händlerrede in kurzen Sätzen, oft drei Schläge mit Dreh: "Sleeves. Singles. Odds." (`ferry_tomi`), "Smart. Or poor. Same thing, on a boat." Preise immer auf die Münze, Quoten als Zahlwort ("evens", "twelve to one", "three to one").
- **Körper zum Satz:** der Bleistift ("He holds the pencil like a cigar", "He licks the pencil"), Münzen in Fünferstapeln ohne Hinsehen, das Binder-Zuklappen als Satzende. Pro Szene ein solcher Begleitsatz, nicht mehr.
- **Der Bruch:** Wenn jemand betrogen wird oder man ihn Gauner nennt, stoppt das Geplapper; übrig bleibt ruhig und eben: "Crooked is when the house doesn't pay." (`talk_tomi_post_placement`), "Crooks don't write it down." (`mn_dark_tomi`). Der Erzähler markiert das fast immer mit „Flat and quick, no patter in it“ oder „The patter stops dead“. Diese Formel nicht in jeder Szene wiederholen; ein Mal je Szene, gern nur „Level.“
- **Anrede:** "Wildcard" (fast immer); in Gruppen und gegenüber Viktor/Ed "my friend" (`umb_ed_two`, `umb_pawn`); "Rowan" nur einmal (Rallye, `rl_tomi`). Ab Friend darf er "Rowan" sagen, wenn es ernst wird; das ist dann ein Signal.
- **Tic (selten):** "Friend price. Which is the same as the price." Höchstens einmal je Szene, in den meisten gar nicht; er ist in Woche 1 schon oft gefallen (sicher bekannt: `tomi_habit`). Ab Woche 2 lieber Varianten, die ihn umdrehen ("Partner price is the same as the price." gehört Livvie).
- **Wortfeld:** book, line, odds, market, futures, escrow, handling fee, inventory, ledger, column, OWED. Er macht aus allem Buchhaltung ("A hedge with feelings").
- **NIE:** sagt glatt „no“ zu einem Geschäft (er sagt „Offer stands“, „Come back with something to trade“) – außer wenn jemand betrogen werden soll, dann sofort und einsilbig ("No."); erzählt etwas weiter, das ihm im Vertrauen gesagt wurde; macht Bücher auf Geheimnisse, Truth or Dare oder auf einen Commons-Kid in einem schlechten Jahr; prahlt mit Gewalt oder lässt jemanden „für ihn“ zuschlagen; nennt Brant beim Namen, bevor Rowan es weiß.
- **Britische Wendungen vermeiden:** Der Code hat Ausreißer ("Don't hand it me for free", "I'd not know where to start"); neue Zeilen amerikanisch ("Don't hand it to me").

## Dialogproben
- Begrüßung Stranger: "Wildcard. You're early, which means you want something, which means I'm listening."
- Begrüßung Friendly: "Pull up a step, Wildcard. I saved you the one without splinters. No charge. Yet."
- Begrüßung Friend: "There he is. I had you down for Thursday. You've cost me a page."
- Ärger (jemand wird übers Ohr gehauen): "Put it back on the table. All of it." A beat. "Thank you. Now we can talk about a price."
- Verlegenheit (Rowan bedankt sich ernst): "Don't. That goes in the wrong column, and I have to do the whole page again."
- Freude: "Sold out by four. I'm going to go and lie down on the takings. Figuratively. Mostly."
- Über Karten/Deck: "I don't keep a deck, Wildcard. I keep a list of people who'll lend me one. That's a better deck."
- Über Rowans Deck: "Seventy-four Commons and every one of them is worth a coin. Put them in your hands and they're worth a seat. I can't price that. I've tried."
- Über Viktor (Woche 2, ohne Wissen): "My roommate bought four batteries off me last night. I don't ask what for. Not asking is the one thing I don't charge him for."
- Wenn Rowan `tomi_x_ground_floor` kennt: "It's a post Friday. Don't ask how much. Enough for a step. One step less is still a step less."
- Wenn Rowan `tomi_7` kennt (neu, ab Friend): "It's priced in, Wildcard." Quiet. "Priced in isn't the same as fine. I know that. I'm the one who wrote it down."
- Nach dem Freshman Cup (Woche 3, Freund): "I signed for the prize table. Four hundred, counted twice, locked once. Nobody took a thing off it. Nobody even tried."

## Geheimnisse
- **Großmutter und Wohnung** (`tomi_x_ground_floor`, `tomi_6`, `tomi_want`): Er wuchs bei der Großmutter auf (Name Corazon, Bibel; im Spiel noch nie genannt), die Mutter arbeitet in Übersee. Wohnung „ohne Treppen“ ist in `chat_tomi` angedeutet, die Geldanweisung jeden zweiten Freitag in `mn_dark_tomi`. Den Namen Corazon und die Mutter erst ab Friend, nur auf Rowans Frage. Was er Rowan im Dunkeln sagt, ist „not public“ (`mn_walk_tomi`); wer es einem Dritten erzählt, verliert ihn (−2, siehe Wissenstore).
- **Brants Steuer** (`tomi_7`, Bibel `bonds.brant` ab Tag 9, Ereignis `tomi_e2`): Brant Kessler nimmt wöchentlich Rares aus dem Ordner; Tomi zahlt, hasst sich und hat es „eingepreist“. Ab Tag 9 darf Rowan eine fehlende Seite bemerken; Tomi weicht aus ("So who takes your cut" ist schon die verbotene Frage, `tomi_dislike_5`). Den Namen sagt er frühestens ab Friend und nur, wenn Rowan ihn schon kennt oder es selbst gesehen hat. Lösung (Charter-Duell, Teobalt, Willas) gehört in eine Story-Szene, nicht in Freetime.
- **Nathans Einsatz** (Bibel: „in week two“): Nathan hat sich laut für ihn gegen Brant gestellt und den Ärger abbekommen; Tomi hat sich das nicht verziehen. Noch nicht erzählt; braucht eine Szene in Woche 2, danach erst Freetime-Nachhall.
- **Die Wunde** (`tomi_8`, `tomi_fear`): mit zwölf zugesehen, wie zwei Männer den Stand des Onkels nahmen, und nichts getan. Nur Trusted, nie beiläufig. In Akt 1 nach heutigem Code nicht erreichbar (Höchstwert 54).
- **Viktor:** Er verkauft das Gerücht, Viktor sei Schatzsucher, und glaubt es nicht (Vorrat, ab Tag 8). Er weiß nichts von Umbra-Nächten im Einzelnen und will es nicht wissen; er fragt nie nach.
- **Pfandhaus:** Er weiß, was unter dem Tuch liegt (alte Treasure Chest, Fährschein; `umb_pawn`: "I know what's under that cloth, my friend"). Die Herkunft deutet er nie an.
- **Akt 2 (NICHT andeuten):** sein mögliches Fallen, das Schließen des Buchs auf den Gast, die Schuldenlehre. Kein Vorzeichen, keine besondere Zärtlichkeit (RULES 9).

## Wünsche und Ängste
- Will: nie wieder derjenige sein, dem etwas genommen wird; die Erdgeschosswohnung für die Großmutter; den Preistisch eines großen Turniers führen (`tomi_11`: "nobody takes things from the person who signs for them"), später ein eigenes Geschäft mit ihrem Namen über der Tür.
- Fürchtet: danebenzustehen, wenn jemand Größeres Freunden etwas nimmt (`tomi_fear`). Darum duldet er keine Fäuste auf seiner Reihe ("That's just a tax with extra steps.", `talk_tomi_evening1`) und schämt sich doppelt, wenn andere für ihn einstehen.
- Kleiner Wunsch: dass jemand fragt, was etwas *wirklich* wert ist (`tomi_like_8`). Darauf reagiert er jedes Mal sichtbar.

## Stärken und Schwächen
- Stark: Zahlen, Gesichter, Gedächtnis für Schulden; beschafft alles bis Freitag zu fairem Preis mit Quittung (`tomi_9`); schützt die Ärmsten still (beste Preise für Commons, ein schlechter Tausch zurück); erkennt Betrug sofort.
- Schwach: macht aus Menschen Posten ("he prices people in favors", Rowans Zahl steigt); kann nichts unbewertet lassen, auch wo es wehtut; schweigt aus Angst, wo er handeln müsste (Brant); spielt selbst nicht ("I'm retired"), weil er am Tisch der „Junge auf der falschen Seite“ wäre; bei echten Einsätzen verkrampft (Bibel `duel.tilt`).
- Deck: keins. Wenn er muss, leiht er eins und gibt es mit frischen Sleeves zurück (`tomi_deck`, Placements 0–3 mit geliehenem Free-Port-Deck).

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Rowan ist ein Markt ("You're a market this morning"). Freundlich, schnell, verkauft Tipps und Sleeves, erklärt Regeln seines Buchs. Angebote: Quoten, Preistipps, Hinweise auf Orte und Zeiten. Optionen: wetten, Rat einholen, nach dem „wirklichen Wert“ fragen (+1/+2), Fehlgriffe „crooked“ (−2) oder „sell to the Tower“ (−1).
- **Friendly (26–50):** Rowan steht im Heft unter OWED oder als „investment“. Tomi teilt Insider (wer was unterschrieben hat), lässt ihn beim Handeln zusehen, gibt ihm den größeren Keks. Themen: Livvie, Pilar, Ed und Viktor als Mitbewohner, die Reihe. Neue Optionen: Gefallen erbitten (Gegenwert nennen), ihm beim Tragen helfen, ihm eine echte Information bringen (`tomi_e1`).
- **Friend (51–75):** Er wartet auf Rowan, hebt ihm Dinge auf und sagt einmal „Rowan“. Persönliches: Großmutter, der Onkel, die Wohnung, der Preistisch. Bitten: bei Beschaffung helfen (`tomi_e4`), eine Quittung gegenzeichnen. Optionen: nach der fehlenden Ordnerseite fragen (gegatet), nach Corazon fragen, ihm die Wahrheit über einen Preis sagen. Ab Tag 12 erreichbar.
- **Trusted (76–100):** Lässt den Schutz fallen: die Szene mit dem Stand des Onkels, die Angst, klein zu sein. Bittet Rowan nie um Schutz, aber um einen Zeugen. In Akt 1 nach heutigem Code nicht erreichbar; neue Freetime-Quellen sollen das nicht künstlich erzwingen.

## Wissenstore
- `tomi_x_ground_floor` (Wohnung ohne Treppen) → kennt Rowan es: Tomi nickt nur, fragt nie, woher; ab Friend nennt er „Gran“ beim Namen (neu: `tomi_x_corazon`). Kennt er es nicht: die Kette (Fahrrad → Ordner) bleibt ein Witz, keine Andeutung.
- `tomi_6` / Flag `mn_tomi_gran` (Geldanweisung jeden zweiten Freitag, Hafenschalter, halb neun) → an post Fridays (Tag 12, 26) kurzer Hinweis, dass er früh weg muss; ohne Wissen nur "Harbor run. Back by ten."
- `tomi_7` (jemand nimmt Anteil am Ordner; offen) → mit Wissen: der Satz über „priced in“; ohne Wissen: ab Tag 9 fehlt eine Seite, Tomi blättert schneller darüber. Nie Brants Namen, solange Rowan ihn nicht hat.
- `tomi_x_no_book_on_secrets` (kein Buch auf Truth or Dare) → mit Wissen darf er Rowan beim Geisterwache-Buch (Tag 22) aufziehen: "Ghosts are public. Fires aren't." Ohne: kein Bezug.
- Rowan-Fakt `rowan_x_held_tomis_tin` (Flag `mn_tomi_tin`) → Tomi gibt ihm ab Tag 12 Dinge zum Halten, ohne zu zählen; mit `mn_tomi_crook` (Rowan nannte ihn Gauner) bleibt er bis Woche 3 eine Spur förmlicher und zählt vor ihm demonstrativ nach.

## Kontinuität
- **Eds Quest „The Last Red Cross“ (Akt 2):** Tomi hat mit Ed fünf Coins gewettet, dass er die zweite warme Stelle der Black Flow nie findet (Viktor hat sie Tomi gezeigt); Rowan bekommt den Hinweis umsonst, „because he's been at it since the first week“ (`tomi_x_warm_rock`). Findet Ed sie, schuldet Tomi ihm fünf („TOMI OWES ME 5“ auf der Karte); ob Tomi zahlt, ist offen (OPEN O-201).
- **Quest „The Evidence“ (Nathan):** Brant nimmt jeden Freitag mittags die beste Seite seines Binders; die Stummel hängen noch in den Ringen (`tomi_x_binder_gaps`). Er nennt keinen Namen („I'm saying a chain“), verrät aber, dass die Kette oben im Tower Schulden hat. Nathans Schuld (erst sechs, inzwischen neun) kann Rowan bezahlt haben (`q_nathan_tomi_paid`). Sammys „Tausch“ in Woche zwei hat er zwei Tische weiter gesehen und nichts gesagt; das gibt er Rowan gegenüber zu (`q_nathan_tomi_saw`). Pool-Zeilen „Binder's a page lighter again“ / nach der Rückgabe „got its pages back“ (93-talk-g2.js).
- **Feste Daten:** Tomás „Tomi“ Reyes, 18, Auxiliary (Event-Staff-Track), schwarze Jacke, grauer Kragen, Bungalow 5 mit Ed und Viktor; gelbes Bandana, Bleistift hinter dem Ohr. Placements 0–3 mit geliehenem Deck (R1 gegen Freddie, R2 gegen Dmitri), Deck mit Dankeszettel und frischen Sleeves zurück. Erster Wochenzettel: „the floor“ (`talk_tomi_week2`).
- **Bereits erzählt, nie wiederholen** (nur weiterführen, „like I told you …“):
  - Fähre (`ferry_tomi`, `chat_tomi`): Rowan als „market“; Buch „honest, both sides, paid at the dock“; „I price what's public“; Livvie „a coin a page“ und HOUSE, 6; Anni „four to one on which paragraph“; Kaffee ist das Einzige, was sich an Bord zu kaufen lohnt; Rowans Deck „Commons, so new they squeak“, im Ordner nichts, am Tisch ein Platz an der Schule.
  - Herkunft (`chat_tomi`): Onkelstand an den East Docks ab acht, drei Regeln (condition, price, „look like you're lying about everything“); „Nobody walks off with a thing while a kid is saying its price out loud“; Fahrrad gegen Cereal-Promo, Fahrrad gegen ersten Ordner; „Ground floor“.
  - Meinungen (`chat_tomi`): „Spectral wins the first week, Rare the first month, Commons the year“; Rowan „top eight, twelve to one“; Gideon zahlt doppelt (grauer Kragen vom Tisch geschickt); Charity vs. „investment“.
  - Tag 1–2 (Freetime): Placements 0–3, „I'm retired“; Nathan schuldet sechs und darf anschreiben; Pudding-„futures“ in der Mess, Lounger am Pool („Damp people trade more“), Claw-Machine („left prong goes soft on the third shake“), Planks-Wette vor der Turnhalle.
  - Woche 1: Ms. Laurent „the art of nobody noticing you“; dreißig Tische und „a guy“; Eis vom Fischmarkt; Trestle neun, OWED-Seite; Nathans Socke „in escrow“; Ringwurf-Buch auf Inya am Night Market; Harbor Market am 13.; Sleeve & Binder „the glass is where money goes to be admired“; Cordial 2 SC „cheaper than drowning“; „bag committee“ mit Tobias; Baylee-Sonnenbrand-Buch geschlossen; kein Buch auf Truth or Dare.
  - Woche 2: „the floor“ auf dem ersten Zettel; Livvie prüft das dritte Heft („Partner price“); Rechnung an das Meer (Blowhole Tag 10); Movie Night: Popcorn 31 Tüten, „the Mess man gets a third“, Kasse im Dunkeln, „forty-percent chest“.
- **Arc-Auftritte** (Tomi weiß vom Hauptplot nur, was er dabei sah):
  - `umb_wrist` (Tag 9–14, nur ohne Seilnacht): zehn Münzen von Viktor fürs einhändige Mischen; Viktor zahlt wortlos, Tomi mag ihn dafür.
  - `umb_pawn`: steht in der Tür, „I know what's under that cloth, my friend“, rät ab; mehr sagt er nie.
  - `umb_ed_two` (Tag 16–18): „neutral party“, „Ed through the fence, evens“, „Through is through“, „Less the handling fee“; Zeuge, dass jemand den Zaun schneidet (`ed_x_expedition_two`).
  - `umb_ghost_watch` (Tag 22): Seite GHOST · EVENS; Zeuge von Tavitas „Ghosts don't need matches“.
  - `umb_last_evening` (Tag 26): 18:20–21:40 beim Friday Night Draft, davor/danach auf der Kiste vor 5; gewinnt eine Hand gegen Viktor, Bezahlung in Jerky.
- **Running Gags (sparsam):** Wettbuch auf alles; „friend price“; Bleistift wie Zigarre; Livvie findet seine verlorenen Münzen.
- **Entscheidungs-Flags, auf die Text reagieren muss:**
  - `mn_tomi_crook` (Rowan nannte ihn Gauner) → förmlicher, zählt vor ihm nach; `mn_tomi_tin` / `rowan_x_held_tomis_tin` → Vertrauen.
  - `mn_tomi_gran` → Rowan kennt den post Friday; `tomi_honest` → Rowan fragte, wer das Buch ehrlich hält.
  - `bet_gideon`/`bet_inya`, `bf_bet_inya`, `mn_bet` → Rowan hat bei ihm gewettet und bezahlt (`tomi_e1` angestoßen); `talk_tomi_haggle` → Rowan ließ ihn handeln.
  - `umb_ed_steered`/`umb_ed_belt`/`umb_ed_silas`/`umb_ed_ledge` → Ausgang von Eds Expedition, Tomi war Zeuge.
- **Gesetzt, aber nirgends gelesen (Anknüpfungspunkte):** `mn_tomi_tin`, `chal_tomi_no` (Rowan forderte ihn nicht heraus), `deck_remark_tomi`, `fullname_tomi`, `t8_wynn_tomi` (Wynn weiß von einem gemeinsamen Geschäft).
- Movie Night: erinnert sich an Rowans Wette auf Inya an den Ringen („I adjust.“).

**Practice Night (Tag 16, `cup_practice`):** Buch auf den Cup schon am Dienstag, dieselben Linien und Variablen wie am Cup-Morgen; eine Wette je Kunde (am Freitag nur noch „You're in the book already“). Geerbte stehende Linie auf der Rückseite des Binders: welche Erstsemester die Kapitänin als Erste aus der Nähe sieht, 10:1, 5 SC (`tomi_x_captain_line`, `vars.cup_cap_bet`); zahlt nach der Rekrutierung (`cup_cap_pays`, `cup_cap_paid`).
- **Quest „The File“ (Gideon):** Verkaufte Gideon, was Rowan mit der Post bekommt („I sold him the truth; it's policy“), und Rowan dann, dass er es verkauft hat, zum selben Preis: drei SC oder ein Gefallen (`q_gideon_tomi_favor`, noch nicht eingelöst). Verkauft auch Leona, dass Gideon über Rowan gekauft hat (`tomi_x_q_sold_gideon`).
- **Quest „Two Columns“ (Livvie):** Liest Rowan die Schalterregel vor, wie er sie liest: „A hundred a head, a month, and they look at your face.“ Jeder Kopf, nicht der, der es braucht (`tomi_x_q_heads`); er schickt jeden zweiten Freitag Geld an seine Gran. Bietet seinen eigenen Namen an (Gran wartet einen Monat) oder behält ihn, wenn Rowan ablehnt (`q_livvie_tomi_kept`). Zahlt für Livvies Crystal Well auf Rowans Drängen den Buchpreis, hundertzehn statt sechzig („Sixty was what was in my pocket.“).
- **Quest „Ordinary Light“ (Maisie, `71-q-maisie.js`):** Kennt jedes Teil, das Maisie fehlt, und sagt es Rowan als „friend price“-Hinweis (Merricks Kinoprojektor, Lötzinn im Store, Dex' Scanner, Silas' Kiste, Wren). Will die Hälfte von Bex' Honorar („That's not a price. That's tradition.“); Maisie zählt nach der Sendung vierzig Coins in zwei Haufen, „Tomi's“. Fällt die Sendung auf seinen Geburtstag (Tag 65), verpasst Maisie seine Tombola, nennt das Geld „Birthday money and all“ und schickt Rowan danach zu ihm auf die Stufen von Bungalow 5.

## Beziehungen
- **Livvie:** Partnerin im Rechnen; sie prüft seine Bücher für eine Münze die Seite und macht ihm Preise, die er nie herunterhandelt ("Partner price is the same as the price"). Er würde jeden plattmachen, der sie betrügt; Rowans „Livvie gibt mir Freundespreis“ trifft ihn (`tomi_dislike_6`).
- **Ed und Viktor (B5):** Ed bewundert ihn; Tomi führt ein Buch, welches Glied Ed zuerst bricht, und schämt sich für die kurzen Quoten. Viktor ist der Mitbewohner, bei dem er absichtlich nichts weiß; ihr Verhältnis ist Respekt in Münzen und Batterien.
- **Nathan:** lässt ihn anschreiben, weil „somebody should“ an ihn glauben. Nach Nathans Einsatz gegen Brant (Woche 2, noch ungeschrieben) Schuldgefühl.
- **Tobias:** versteht sich wortlos mit ihm; kauft nichts, was sich zurückverfolgen ließe. Beide bewachen am Strand die Taschen.
- **Sammy:** "Kid's all right. Tell him I said so and I'll deny it." (`talk_tomi_tod`). Für Sammys Turnier (Bibel, ab Woche 2, ungeschrieben) liefert Tomi die Preise zum Selbstkostenpreis.
- **Mika (Schwarm):** Preiskrieg, unterbietet sie um eine Münze und bringt dann Snacks; nie ausgesprochen.
- **Imara, Shirin, Zeynep:** Imara will ihm ein Quittungsbuch aufnötigen; Shirin will „ein Wort wegen der alten Prüfungen“; Zeynep verweigert ihm Ergebnisse vor dem Stempel. Gute Reibung für Woche 2–4.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 18 J. · **männlich (he/him)** · CM · commons B5 · Deck „(does not play; he only trades)“ · nicht romanceable

### Auftritte in erzählten Szenen (48)

- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 5 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 13:30 · `placement_call` (spine/mandatory, 6 Zeilen) — Um halb zwei werden alle 38 First-Years gleichzeitig zu den Placements gerufen: drei Runden Schweizer System an zwanzig Tischen in zwei Domes. Rowan spielt am …
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 10 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 9 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 15:13 · `pl_call3` (spine/skippable, 3 Zeilen) — Der Aufruf zur letzten Runde, wie in Runde 2: Glocke bei den Domes oder Tomi, der „not running back a third time“ will.
- Tag 1 18:00 · `supper_call` (spine/mandatory, 3 Zeilen) — Um sechs ruft Mama Odalys die Commons zum ersten Abendessen. Alle stellen sich mit Bungalow, Namen und „one true thing“ vor, Freddie kommt aus dem Tower dazu, …
- Tag 1 · `meet_tomi` (character/optional, 128 Zeilen) — Auf der Lehne einer Lounge-Bank führt Tomi das Wettbuch des Schiffs – auch auf Rowan. Rowan kann auf den Tisch wetten, für drei Smug Coins Gideons Spielweise k…
- Tag 2 07:00 · `day2_morning` (spine/mandatory, 4 Zeilen) — Rowan wacht im Bungalow neben Nathan und Baylee auf; Nathan bittet ihn, auf der Ladder-Tafel nach seiner Zeile zu sehen, weil er es selbst nicht kann. Mamas Gl…
- Tag 2 11:00 · `or_tour_stations` (spine/mandatory, 7 Zeilen) — Am Brunnen teilen sich die drei Häuser auf; die Commons bekommen Tavita Leota, der jeden Namen aufruft („Seventeen of eighteen“, Hale fehlt). Die Quad-Runde en…
- Tag 2 11:10 · `or_umbra` (main/mandatory, 5 Zeilen) — Letzte Station der Quad-Runde: Tavita dreht die Commons-Gruppe nach Norden. Auf dem Grat steht Umbra House, halb eingerüstet. Tavita nennt es „Building site. K…
- Tag 2 15:50 · `rl_start` (spine/mandatory, 3 Zeilen) — Um 15:50 holt Inya Rowan ab, von den Terraces, vom Campus oder aus der Stadt, denn sie will die Rallye gewinnen. Auf dem Market Square erklären Bürgermeister P…
- Tag 2 16:00 · `rl_tomi` (spine/optional, 4 Zeilen) — Tomi steht an der Tafel auf dem Market Square, meldet den Stand der Herrings und verrät seine Quoten.
- Tag 2 19:20 · `rl_finale` (spine/mandatory, 4 Zeilen) — Mit der fünften Murmel laufen die Herrings auf dem Market Square ein, und Petra stempelt die Zeit. Im Gauntlet verliert Ashton gegen Georgie, Victoria schlägt …
- Tag 3 07:10 · `bf_3` (frame/mandatory, 4 Zeilen) — Der Morgen nach der Rallye: Mama Odalys füttert fast alle Commons, die Rallye-Tafel hängt an der Schranktür, Tomi und Nathan rechnen ab, Freddie kommt als Besu…
- Tag 5 11:15 · `lunch_5_tables` (frame/branch, 6 Zeilen) — Bei Nathan und Baylee geht es um die Hausaufgabe (eine Karte fragen, warum man sie liebt) und um Baylees Unbehagen am Wasser. Bei der Partnerin des Mixers (ode…
- Tag 5 20:15 · `bf_duels` (spine/skippable, 7 Zeilen) — Teobalt läutet die Feuerschein-Duelle ein: keine Hologramme, keine Uhr, keine Rangliste, „Winner stays“. Inya hält die große Planke sechs Spiele lang, bis Gide…
- Tag 11 19:05 · `mn_tomi` (character/branch, 19 Zeilen) — Tomi verkauft an der Tür Popcorn „friend price“ und macht ein Buch darauf, wann Marit zum Schweigen gebracht wird. Sitzt Rowan bei ihm, drückt Tomi ihm die Gel…
- Tag 11 20:00 · `mn_film` (spine/skippable, 5 Zeilen) — Licht aus: ein schwarz-weißer Piratenfilm mit Modellschiff. Marit kommentiert, bis ein Kissen sie trifft (von Rowan oder von Inya), die Rolle springt und Bex b…
- Tag 13–25 08:00 · `q_nathan_leads` (side/optional, 10 Zeilen) — Solange der Fall offen ist, kann Rowan acht Leute fragen, jeweils als Gesprächsoption bei der Figur, wo immer sie gerade steht. Wer leise und mit Respekt fragt…
- Tag 16–18 14:30 · `umb_ed_two` (main/skippable, 5 Zeilen) — Ed (mit geborgtem Seil), Tomi (neutral, aber mit Wettbuch) und Trixie (mit Einmachglas) ziehen mit Rowan bei Tag zu Umbra House. Ed findet die mit Gartendraht …
- Tag 16 19:00 · `cup_practice` (side/optional, 14 Zeilen) — Nach der Anmeldung testet die ganze Klasse auf den Terraces: Rowan spielt ein echtes Testduell gegen Inya, Baylee, Noor, Sunny oder Ashton und schaut danach je…
- Tag 19 09:00 · `cup_r1` (main/optional, 13 Zeilen) — Einchecken bei Lucas und Anni am Richtertisch, Pilars Armbinden und Tomis Wettbuch (eine Wette, 5/10/20 SC; Georgie hat keine Linie). Dann Spielerbesprechung u…
- Tag 19 10:40 · `cup_watch` (main/optional, 16 Zeilen) — Ohne Anmeldung sieht Rowan den Cup von außen: Pilars Läuferjob (20 SC), Tomis Buch, die zweite Desk, Rana am Geländer, der Cut.
- Tag 19 14:10 · `cup_r4` (main/optional, 3 Zeilen) — Letzte Runde, die Bubble: Kann Rowan noch in die Top 8, ist das sein Spiel. Um drei liest Zeynep die Ergebnisse von unten nach oben vor; die Setzkarte.
- Tag 20 16:40 · `cup_f8_c` (main/optional, 7 Zeilen) — Finale: Spiel 1 in Zug sechs verloren, weil Rowan den Counter hielt; Spiel 2 gewonnen; das Duell ist Spiel 3. Preisverleihung um 17:30. Gideon zerbricht im Gan…
- Tag 23–26 07:30 · `lilia_gossip` (main/skippable, 5 Zeilen) — Am Morgen nach der Rekrutierung redet die Insel von nichts anderem; Tomis Fassung ist an drei Stellen falsch. Daneben sendet Cas die Geschichte als Reportage f…
- Kurzauftritte (1–2 Zeilen): `pl_r1_watch`, `pl_call2`, `pl_r2_watch`, `pl_r3_watch`, `pl_r3_opponents`, `pl_final`, `lounge_first`, `day2_walk`, `or_tour_commons_talks`, `bf_4`, `lunch_4`, `bf_dance`, `umb_pawn`, `nm_lanterns`, `nm_band`, `nm_far_end`, `nm_last_cart`, `freya_open`, `umb_wrist`, `ed_exped1`, `lilia_recruit`, `q_livvie_well`

### Kennenlernen (`met_tomi`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“). Ab dann stellt sich Tomás "Tomi" Reyes **nie wieder vor**.
- Möglich auch in: `meet_tomi` (Tag 1, „Tomi und sein Buch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), `mn_tomi` (Tag 11, „Neben Tomi im Kino“), `mn_film` (Tag 11, „Der Piratenfilm“), Freetime tomi, `rl_start` (Tag 2, „Auslosung der Rallye-Teams auf dem Market Square“)

### Was Rowan über Tomás "Tomi" Reyes erfahren kann (66 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `tomi_habit` [habit] 'Friend price' — which is the same as the price — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]; `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht isle_tomi_done › wenn !met_tomi]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the foot of th…]; `mn_tomi` (Tag 11, „Neben Tomi im Kino“) [Option „Buy a bag of popcorn. (2 coins)“ › wenn !mn_popcorn && (s.coins || 0) >…]; +1
- `tomi_x_anime` [hobby] He studies the gambling anime for tells and rates Kaiji as a business course. — *möglich*: Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"] === i › wenn nicht …]; Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k] › wenn nicht !!s.va…]
- `tomi_x_backs_inya` [relation] He put two coins of his own on Inya against Gideon, off the book, because she is a gray collar. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"What's the book on the table?"“ › wenn !table_resolved › Option „"Who'…]
- `tomi_x_bike_trade` [history] His best trade was a cereal-box promo for a bike; the bike became his first binder. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_…]
- `tomi_x_bungalow5` [history] He lives in Bungalow 5 of the Commons and trades from its step. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht isle_tomi_done]; `laundry_fold` (Tag 1, „Fremde Wäsche falten“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn !s.flags["met_" + id]]
- `tomi_x_captain_line` [habit] He keeps a standing line he inherited from older students, written on the back of his binder: which first-year the captain stops for first, up close. Ten to one, five a ticket; no takers in two years. — *möglich*: `cup_practice` (Tag 16, „Practice Night“)
- `tomi_x_dorm` [history] He lives in Bungalow 5 in the Commons, with Ed and Viktor. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: Freetime ed [wenn nicht !!s.flags[k]]; Freetime tomi [wenn nicht !!s.flags[k]]
- `tomi_x_harbor_market` [plan] He says the harbor market on the thirteenth has tables of second-hand cards from people who don't know what they're selling. — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › Option „"Where's the good stuff?"“]
- `tomi_x_no_minors` [habit] His book has no line on anyone under sixteen: 'Under sixteen. No line.' The Charter says no stakes on a minor, and he says it louder. — *möglich*: `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht !!V(s).cup_stake › Option „"What about Georgie?"“]; `cup_watch` (Tag 19, „Cup von außen“) [wenn nicht !!V(s).cup_stake › Option „"What about Georgie?"“]; `cup_practice` (Tag 16, „Practice Night“) [Option „"What's Georgie's price?"“]
- `tomi_x_plank_book` [hobby] He keeps a book on how many games in a row the plank holder wins at the mixer, on wins and never on anybody's feelings. — *möglich*: `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) [Option „Put your name on a line, not money.“]; `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) [Option „"Take the book off the plank. Games should just be games."“]
- `tomi_x_scouting_notes` [habit] He keeps a notebook in the back of his binder with every player's record and how they play. — *möglich*: `lounge_binder` (Tag 1, „Tomis Tauschordner und das Notizbuch“)
- `tomi_x_warm_rock` [lore] The Black Flow has two warm places: the glowing crack behind the DANGER sign, and one that doesn't glow, under the overhang on the far side, warm as a radiator. Viktor showed him. — **offen**
- `tomi_x_wynn_venture` [plan] He and Wynn from the arcade prize counter have a 'venture' going. It involves plush; there is an agreement, in a spreadsheet. — *möglich*: Freetime tomi [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn nicht at(i…]
- `tomi_1` [trait] He runs the unofficial Commons trade binder and knows every price on the island. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `lounge_binder` (Tag 1, „Tomis Tauschordner und das Notizbuch“); `row_boardwalk` (Tag 1, „Spaziergang über die Bungalow-Reihe“); `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › Option „"H…]; `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]; +10
- `tomi_2` [trait] He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday. — **sicher**: `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); *möglich*: `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons as well, …]; `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“) [wenn nicht !((bet_gideon&&(ferry_table_lost||ferry_inya_lost)))]; `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“) [wenn !((bet_gideon&&(ferry_table_lost||ferry_inya_lost))) › wenn nicht !((bet_i…]; `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“) [wenn !((bet_gideon&&(ferry_table_lost||ferry_inya_lost))) › wenn !((bet_inya&&(…]; +24
- `tomi_3` [trait] He never cheats a Commons kid and gives first-timers one free bad trade back. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"Anybody betting against Rana?"“]; Freetime tomi [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn at(id, s) …]; Freetime tomi [wenn nicht !!s.flags[k] › Option „"Who lost the most?"“]; Freetime tomi [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › wenn !row_knows_handle]; +1
- `tomi_4` [trait] He learned to deal at his uncle's stall in a big-city flea market from the age of eight. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_…]; Freetime tomi [wenn nicht !!s.flags[k] › Option „"How did yours go?"“ › Option „"Retired from …]
- `tomi_5` [trait] He keeps two ledgers: what he is owed, and what he owes, and settles the second one first. — *möglich*: `bf_duels` (Tag 5, „Duelle im Feuerschein“); Freetime tomi [wenn nicht !!s.flags[k] › Option „"Need a hand with the trestles?"“ › wenn f.ev…]
- `tomi_6` [trait] He sends a money order to his grandmother every second Friday. — *möglich*: `mn_tomi` (Tag 11, „Neben Tomi im Kino“) [Option „"Who's all this for, Tomi? The tin."“ › wenn AF(s, "tomi") >= 4 || KNOW…]
- `tomi_7` [trait] Somebody is taking a cut of his binder, and he will not say who. — **offen**
- `tomi_8` [trait] He is afraid of being small in a place where big people take things. — **offen**
- `tomi_9` [trait] On the event-staff track he is already the first-year Pilar sends when a tournament is short of sleeves, tables, prize support or ice: he gets it by Friday, at a fair price, with a receipt. — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s))]
- `tomi_10` [trait] He keeps a third ledger now — prize pools, supplier prices, who on the island owns a folding table — and calls it 'procurement'. — **offen**
- `tomi_11` [trait] He wants to run the prize table at a big tournament one day, because nobody takes things from the person who signs for them. — **offen**
- `tomi_x_honest_book` [trait] He keeps his book honest: written down, both sides, paid at the dock. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi › Option „"You opened a book on me before I'd reached the b…]; `mn_tomi` (Tag 11, „Neben Tomi im Kino“) [Option „"What are you running a book on tonight?"“ › wenn s.vars.mn_bet == null…]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht !!V(s).cup_stake › wenn !!V(s).cup_stake]; `cup_watch` (Tag 19, „Cup von außen“) [wenn nicht !!V(s).cup_stake › wenn !!V(s).cup_stake]; `cup_practice` (Tag 16, „Practice Night“) [wenn !!V(s).cup_stake]; +1
- `tomi_x_public_only` [trait] He only prices what is public; what you tell him yourself is inventory he will not trade for free. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi › Option „"I'm not sure I'm ready to be a market."“]; `mn_tomi` (Tag 11, „Neben Tomi im Kino“) [wenn !!mn_tomi_gran]
- `tomi_x_q_heads` [trait] He reads the money-order rule as "a hundred a head, a month, and they look at your face": any head will do, so a friend can send money home in their own name. — **offen**
- `tomi_x_beach_cooler` [event] On Beach Day he sold iced cordial from a cooler, 'cheaper than drowning', at Commons price for Commons kids, and sold out twice. — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s…]; Freetime tomi [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn !f(s)]
- `tomi_x_billed_the_sea` [event] When Ed's blowhole soaked his receipts, he wrote the sea an invoice and threw it in at high tide. — *möglich*: Freetime ed [wenn nicht !!s.flags[k] › wenn s.day > 10 || (s.day === 10 && s.minutes >= 1005…]; Freetime tomi [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn s.day > 10 || (s…]
- `tomi_x_binder_gaps` [event] Brant takes one page out of his trade binder every Friday at lunch on the Terraces, always that week's best. The torn stubs are still on the rings. Tomi won't say the name: 'I'm saying a chain.' — *möglich*: `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“)
- `tomi_x_movie_popcorn` [event] He sells popcorn at movie night that he did not make, at friend price, and counts the takings by feel in the dark. — *möglich*: `mn_tomi` (Tag 11, „Neben Tomi im Kino“) [wenn nicht !!mn_tomi_seen]
- `tomi_x_placement` [event] He went 0–3 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); Freetime tomi [wenn nicht !!s.flags[k] › Option „"How did yours go?"“]
- `tomi_x_placement_r1` [event] He lost to Freddie in his first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"How did yours go?"“]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_freddie_seen]
- `tomi_x_placement_r2` [event] He lost to Dmitri in his second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `tomi_x_q_sold_gideon` [event] He sold Gideon what Rowan gets in the post, then sold Rowan the fact that he had sold it, at the same price. 'You're not my only customer this week.' — **offen**
- `tomi_x_the_lava_marble` [event] One of the forty Rally marbles stayed in his breast pocket; Viktor worked it out at breakfast from the clicking, and Tomi put it on the table. — **sicher**: `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“)
- `tomi_x_tour_book` [event] On the orientation tour he ran a book on whether somebody from the Commons would go missing before lunch, knowing Ed. — *möglich*: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) [Option „"Ten on 'somebody'."“ › wenn (s.coins || 0) >= 10]; `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) [Option „"Ten on 'nobody'."“ › wenn (s.coins || 0) >= 10]
- `tomi_x_umbra_book` [event] He opened a book on which first-year would be first through the Umbra House fence: Ed at evens. — **sicher**: `or_umbra` (Tag 2, „Der Blick auf Umbra House am Ende der Quad-Runde“)
- `tomi_x_week1_floor` [event] On the first printed sheet he is the floor, the very last place, and says the floor holds everybody up. — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s))]
- `tomi_x_commons_wins` [opinion] His long line: Spectral wins the first week, Rare the first month, and the Commons the year. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_…]
- `tomi_x_gideon_double` [opinion] He charges Gideon double for turning a gray collar away from a public table. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_…]
- `tomi_x_lets_nathan_ride` [opinion] He lets Nathan's debt ride: 'A guy believes in himself that hard, somebody should.' — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Nathan owes …]
- `tomi_x_no_bets_on_rana` [opinion] He won't take bets against Rana: 'You don't make book on a Commons kid having a bad year.' — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"Anybody betting against Rana?"“]
- `tomi_x_no_book_on_secrets` [opinion] He won't make book on a night like Truth or Dare: what people say at a fire, they should get to keep. — *möglich*: Freetime tomi [wenn nicht !!s.flags[k]]
- `tomi_x_prices_happen` [opinion] To him a price is not a thing that is but a thing that happened; he keeps his prices in pencil. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"Could I look through one of those binders?"“ › Option „"Why is every p…]; `mn_tomi` (Tag 11, „Neben Tomi im Kino“) [Option „"What's it really worth, then?"“]
- `tomi_x_respects_rana` [opinion] He thinks Rana is simply good, and would not say so to her face. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „"Is Rana all right?"“]
- `tomi_x_three_rules` [opinion] His uncle's three rules: never lie about the condition, never lie about the price, and look as if you are lying about everything. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_…]; `mn_film` (Tag 11, „Der Piratenfilm“) [wenn !!mn_bet_void]
- `tomi_want` [want, tief] To never again be the one things get taken from — and to get his grandmother a ground-floor flat. On the way: to be the one who holds the prize table. — **offen**
- `tomi_x_ground_floor` [want, tief] He is working toward a ground-floor flat for somebody who has climbed enough stairs. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_…]
- `tomi_fear` [fear, tief] Standing by while someone bigger takes what is his friends'. — **offen**
- `tomi_like_1` [like] A fair trade haggled properly — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › Option „"Will you haggle for me?"“ › wenn !s.flags[k]]
- `tomi_like_2` [like] Tips, rumors, information of any kind — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › Option „"So who joined what?"“]
- `tomi_like_3` [like] Debts paid on time — **offen**
- `tomi_like_4` [like] People who stick up for Commons kids — **offen**
- `tomi_like_5` [like] A crew list with his name on the procurement line — **offen**
- `tomi_like_6` [like] Being trusted with something valuable — **offen**
- `tomi_like_7` [like] Snacks — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Do you ever stop working…]
- `tomi_like_8` [like] Being asked what something is 'really' worth — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi › Option „"You tell me. What's actually worth buying on a b…]; `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"Could I look through one of those binders?"“ › Option „Point at one. "…]; `mn_tomi` (Tag 11, „Neben Tomi im Kino“) [Option „"What's it really worth, then?"“]
- `tomi_dislike_1` [dislike] Being called a crook — *möglich*: `mn_tomi` (Tag 11, „Neben Tomi im Kino“) [Option „"Friend price, crook price. Same thing?"“]; Freetime tomi [wenn nicht !!s.flags[k] › Option „"A book on first-years? Isn't that a bit croo…]
- `tomi_dislike_2` [dislike] Welching on bets — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › Option „"Put me down for a skewer on Inya."“ › wenn f…]
- `tomi_dislike_3` [dislike] Bullies and their 'taxes' — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Do you ever stop working…]
- `tomi_dislike_4` [dislike] Spectral kids slumming for cheap cards — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › Option „"So who joined what?"“ › Option „"Sell that l…]
- `tomi_dislike_5` [dislike] Questions about who takes his cut — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"So who takes your cut, T…]
- `tomi_dislike_6` [dislike] Anyone cheating Livvie — *möglich*: Freetime tomi [wenn nicht !!s.flags[k] › Option „"What shouldn't I buy in town?"“ › Option „"I…]
- `tomi_secret` [secret, tief] Tomi was raised mostly by his grandmother, Corazon, in a crowded borough of a very big city after his mother went back across the ocean for work; he has been earning since he was eight and regards money as weather — you read it, you do not fight it. He is scrupulously honest inside his own code (never cheat your own, always pay debts, information is inventory) and entirely flexible outside it. The binder and the pool are the Commons' real economy and he knows it gives him a kind of power, which he uses mostly to see that the poorest kids get playable decks. Wound: at twelve he watched two men take his uncle's whole stall and do nothing because doing something gets you hurt. Brant Kessler takes a 'tax' from the binder — rares, weekly — and Tomi pays, hates himself, and has it priced in. Nathan's loud defense of him in week two mortified and moved him; he has not forgiven himself for letting Nathan take the heat. Contradiction: the island's best-informed person makes a point of not knowing why his roommate Viktor Hale comes home with mud to the knees — he sells the rumor that Hale is a treasure hunter, and privately does not believe it. Private joke: he prices people in 'favors' and Rowan's number keeps going up.
After Day 27 he notices, as a bookmaker would, that '{H}' cannot lose: he closes the book on {H:him} by Day 31 and starts quietly logging every result — a ledger that later shows the exact curve of the Visitor's improvement. He is also the conduit through which the Visitor learns how debts work in everyday life: it paid its debt to the pool on Day 27, to the coin, with interest nobody had asked for, and said 'What is owed is paid. Is that the rule?' Tomi said yes. He thinks about that a lot. After Brant is taken Tomi feels sick relief and then guilt for the relief. He knows what is under the cloth in the pawn shop's covered cabinet (an old first-print Treasure Chest, pawned nine years ago with a ferry-ticket stub: 2,500 SC, or a wager). POSSIBLE FALL (no fixed day; the order follows conflicts in play and is OPEN in detail): Tomi is an obvious early candidate and would be the first of the Commons' own after Brant. He lent Nathan the torch on the night of the bang; he cannot leave the Visitor's Cosmic Depths cards alone, because no shop has ever stocked them and he cannot bear not knowing what a thing is worth; he presses it once too often, calls its deck marked, and the quarrel ends in a formal duel for his memories. If it happens, Livvie finds him in the morning in the student lounge when she comes to open up for her cleaning shift: binder open, loupe in hand, eyes open, knowing nothing. Mama Odalys sets his place at breakfast anyway, and '{H}' lays a small stack of cards beside the plate: 'He asked about these. He may have them now. I lost nothing, but he asked.' Preventable if he has been talked out of taking bets on Charter Duels, out of pricing what should not be priced and out of any quarrel with it. His memories can be won back. His arc, if he is saved: from 'information is inventory' to giving it away because people need it.
Why the Auxiliary. He signed up for the event-staff track the day he read what it was: procurement, prize support and logistics, the whole invisible economy that turns a room full of tables into a tournament. It is the binder made respectable. Somebody has to find three hundred sleeves and forty playmats by Friday, haggle the ferry freight down, keep the prize pool counted and locked, and know which shop on Main Street will lend tables against a favor — and Tomi has done all of that since he was eight. Within a fortnight Pilar Estévez sends him every shortage on her crew lists, Imara makes him use a receipt book, and he is the first-year who can get anything, honestly priced. His wound is in it too: the prize table is the one place at a tournament where nobody takes things from you, because you are the person who signs for them. He would like to run prize support at the Interschool Cup before he graduates, and after that a business of his own with his grandmother's name over the door and a ground-floor flat for her behind it. If Rowan helps Sammy Counts stage his tournament, Tomi is the one who can get the prizes, and he will do it at cost. — **offen**
- `tomi_deck` [deck] Keeps no deck of his own; plays a borrowed Free Port deck. — *möglich*: `meet_tomi` (Tag 1, „Tomi und sein Buch“) [über isle_tomi › wenn nicht isle_tomi_done › Option „Ask Tomi for a game.“ › we…]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"How did yours go?"“]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); +1

### Was Tomás "Tomi" Reyes über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]; +3
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan Vance. Seven. I'm — happy to be here."“]; `nm_far_end` (Tag 6, „Madame Orus violettes Zelt“) [Option „Sit down at Madame Oru's table.“ › wenn !!(s.flags || {})[k]]
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan. I fold sheets. Aunt Dee's laundromat."“]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]; Freetime tomi [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › wenn row_knows_handle]
- `rowan_deck` Plays Gather That Storm!. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved)]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved)]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"Could I look through one of those binders?"“ › Option „"Wher…]
- `rowan_x_commons` He is housed in the Commons, the gray-collar dorm on the beach. — `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (d…]
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `meet_tomi` (Tag 1, „Tomi und sein Buch“)
- `rowan_x_ferry_table` How his game at the ferry lounge table went (against Inya or Gideon, won or lost). — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Niederlage]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Niederlage]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht isle_tomi_done › wenn placement_won || placement_lost]; Freetime tomi [wenn nicht !!s.flags[k]]
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“) [wenn met_tomi]
- `rowan_x_placement_r1` How his first placement game, against Rana Marika, went. — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"What's the book saying?"“ › wenn s.duels["placement_rana"] =…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"What's the book saying?"“ › wenn !R1W(s)]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `rowan_x_placement_r2` How his second placement game went. — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `rowan_x_firelight_duel` He played a firelight duel on plank two at the Bonfire Mixer. — `bf_duels` (Tag 5, „Duelle im Feuerschein“) [wenn !!(s.duels || {}).bf_nathan || !!(s.duels || {}).bf_sunny]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_movie_night` He came to the first Movie Night in the Student Lounge. — `mn_film` (Tag 11, „Der Piratenfilm“) [wenn SEAT(s) === id]
- `rowan_x_held_tomis_tin` He held Tomi's cash tin in the dark at movie night and gave it back untouched. — `mn_tomi` (Tag 11, „Neben Tomi im Kino“)
- `rowan_x_called_tomi_crook` He joked at movie night that Tomi's friend price was a crook's price. — `mn_tomi` (Tag 11, „Neben Tomi im Kino“) [Option „"Friend price, crook price. Same thing?"“]
- `rowan_x_ff_door` After Freya's First Friday he let a very drunk Freya pull him to her door, past her own rule; Hedda and her f… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_lilia_offer` The captain came to him herself, alone and on foot, on a weekday evening, and offered him her Captain's Choic… — **sicher** `lilia_recruit` (Tag 22–25, „Captain's Choice: Lilia kommt zur Reihe“)
- `rowan_x_cup_top8` Rowan made the Freshman Cup's top eight and played on the arena stage. — `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) [wenn SEED(s) > 0]
- `rowan_x_cup_final` Rowan reached the final of the Freshman Cup. — `cup_f8_b` (Tag 20, „Halbfinale“) [wenn nicht !f(s) › wenn DU(s, "cup_sf")]
- `rowan_x_cup_won` Rowan won the Freshman Cup; his name is to be painted on the arena wall. — `cup_f8_c` (Tag 20, „Finale und Preis“) [wenn CHAMP(s) === "rowan"]
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]
- `rowan_x_at_truth_or_dare` He was at Fiona's Truth or Dare by the fire at the east end of the cove. — Freetime tomi [wenn nicht !!s.flags[k]]
- `sammy_x_fell_over_log` At Fiona's Truth or Dare he fell over a log; he says it was planned. It wasn't, and his ankle is purple. — Freetime tomi [wenn nicht !!s.flags[k] › Option „"Sammy fell over a log."“]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("tomi", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (62):
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Asked who keeps it honest“ [wenn nicht met_tomi › Option „"You opened a book on me before I'd reached the b…]
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Played along“ [wenn nicht met_tomi › Option „"What are the odds I sit down, out of curiosity?"…]
  - +2 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Was straight about it“ [wenn nicht met_tomi › Option „"I'm not sure I'm ready to be a market."“]
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Talked business“ [wenn nicht met_tomi › Option „"Depends what you're selling."“]
  - +2 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Asked what it's really worth“ [wenn nicht met_tomi › Option „"You tell me. What's actually worth buying on a b…]
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Asked who backs her“ [Option „"What's the book on the table?"“ › wenn !table_resolved › Option „"Who'…]
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Did business“ [Option „"What's the book on the table?"“ › wenn !table_resolved › wenn !tomi_bo…]
  - +2 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Paid fair“ [Option „"You write down every game at that table. What have you got on him?"“ ›…]
  - +2 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Asked the real price“ [Option „"Could I look through one of those binders?"“ › Option „Point at one. "…]
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Asked what he'd want“ [Option „"Could I look through one of those binders?"“ › Option „"Where would mi…]
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Asked about the kid“ [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_…]
  - +2 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Asked how he started“ [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_…]
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Played the odds with him“ [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_…]
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Asked where it ends“ [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_…]
  - +2 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Heard about the bike“ [wenn !(chat_tomi_1 && chat_tomi_2 && chat_tomi_3 && chat_tomi_x && (deck_known_…]
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Nearly had it“ [Option „"A bag of binders on your hip and prices in your head. You count what e…]
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Asked about his deck“ [Option „"Is your deck as much of a business as you are? What do you run?"“]
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Understood his plan“
  - +1 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Asked about the book“ [wenn nicht isle_tomi_done › Option „"What's the book on?"“]
  - +2 `meet_tomi` (Tag 1, „Tomi und sein Buch“) „Asked what he'd do“ [wenn nicht isle_tomi_done › Option „"Ruined by lunch. What do you do now?"“]
  - +1 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Asked the right question“ [Option „"Anybody betting against Rana?"“]
  - +1 `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) „Took the friend price“ [Option „Put your name on a line, not money.“]
  - +1 `bf_duels` (Tag 5, „Duelle im Feuerschein“) „Good business“ [Option „Put ten Smug Coins on Inya to hold the plank until the shell.“ › wenn (…]
  - +1 `nm_lanterns` (Tag 6, „Laternen auf dem alten Zollhof“) „Bought sensibly“ [Option „Buy a Fire Bomb printed in the knitting script. (6 Smug Coins)“ › wenn …]
  - -1 `mn_film` (Tag 11, „Der Piratenfilm“) „Tried to fix his book“ [wenn !!mn_bet_void]
  - +1 `mn_tomi` (Tag 11, „Neben Tomi im Kino“) „Held the tin“
  - +1 `mn_tomi` (Tag 11, „Neben Tomi im Kino“) „Asked what it was really worth“ [Option „"What's it really worth, then?"“]
  - +2 `mn_tomi` (Tag 11, „Neben Tomi im Kino“) „Asked, and listened“ [Option „"Who's all this for, Tomi? The tin."“ › wenn AF(s, "tomi") >= 4 || KNOW…]
  - -1 `mn_tomi` (Tag 11, „Neben Tomi im Kino“) „Called him a crook“ [Option „"Friend price, crook price. Same thing?"“]
  - +1 `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) „Paid Nathan's tab“ [wenn !!(s.flags || {})[k]]
  - +1 `cup_practice` (Tag 16, „Practice Night“) „Asked, and took the answer“ [Option „"What's Georgie's price?"“]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „Asked, and took the answer“ [wenn nicht !!V(s).cup_stake › Option „"What about Georgie?"“]
  - +1 `cup_watch` (Tag 19, „Cup von außen“) „Asked, and took the answer“ [wenn nicht !!V(s).cup_stake › Option „"What about Georgie?"“]
  - +1 `lilia_gossip` (Tag 23–26, „Die Insel redet über Lilia“) „Corrected me to my face, all three“ [Option „"She walked. It's a pick, not a jacket. And she didn't laugh."“]
  - +1 `q_livvie_well` (Tag 27–61, „Two Columns IV – Der Crystal Well“) „Paid her the book price“ [Option „"Let's go and find Tomi. Sixty isn't the price."“ › wenn !(s.flags || {…]
  - -1 Freetime tomi „Pushed me back to the table“ [wenn nicht !!s.flags[k] › Option „"How did yours go?"“ › Option „"Retired from …]
  - +1 Freetime tomi „Noticed the sleeves“ [wenn nicht !!s.flags[k] › Option „"How did yours go?"“ › Option „"Fresh sleeves…]
  - -1 Freetime tomi „Wanted me to fix the odds“ [wenn nicht !!s.flags[k] › Option „"What's the book on tomorrow?"“ › Option „"Pu…]
  - -2 Freetime tomi „Called the book crooked“ [wenn nicht !!s.flags[k] › Option „"A book on first-years? Isn't that a bit croo…]
  - -1 Freetime tomi „Asked who takes my cut“ [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"So who takes your cut, T…]
  - -1 Freetime tomi „Offered to rough somebody up for me“ [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Do you ever stop working…]
  - -1 Freetime tomi „Asked if the book was allowed“ [wenn nicht !!s.flags[k] › Option „"Is any of this actually allowed?"“]
  - +1 Freetime tomi „Asked what it's really worth“ [wenn nicht !!s.flags[k] › Option „"So what's the order on that board really wor…]
  - -1 Freetime tomi „Called my puddings sharp“ [wenn nicht !!s.flags[k] › Option „"Bit sharp, isn't it? Selling free food?"“]
  - +1 Freetime tomi „Bought into the friend price“ [wenn nicht !!s.flags[k] › Option „"Sell me one. Friend price."“]
  - +1 Freetime tomi „Backed the brave money“ [wenn nicht !!s.flags[k] › Option „"Put me down for the full minute. I believe i…]
  - -1 Freetime tomi „Spooked my book“ [wenn nicht !!s.flags[k] › Option „"Careful, Coach Delgado's right behind that d…]
  - -1 Freetime tomi „Tried to get me in the pool“ [wenn nicht !!s.flags[k] › Option „"Come on. One length. I'll race you."“]
  - +1 Freetime tomi „Sat in on the market“ [wenn nicht !!s.flags[k] › Option „Take the next lounger and watch the market wi…]
  - +1 Freetime tomi „Asked me to teach him the machine“ [wenn nicht !!s.flags[k] › Option „"Show me how to read it."“]
  - -1 Freetime tomi „Wanted to report the machine“ [wenn nicht !!s.flags[k] › Option „"Shouldn't somebody tell the owner it's rigge…]
  - -1 Freetime tomi „Wanted to sell Commons news to the Tower“ [wenn nicht !!s.flags[k] › Option „"So who joined what?"“ › Option „"Sell that l…]
  - +2 Freetime tomi „Carried the trestles“ [wenn nicht !!s.flags[k] › Option „"Need a hand with the trestles?"“ › wenn f.ev…]
  - -1 Freetime tomi „Tried to take back a bet“ [wenn nicht !!s.flags[k] › Option „"Put me down for a skewer on Inya."“ › wenn f…]
  - +1 Freetime tomi „Asked for advice“ [wenn nicht !!s.flags[k] › Option „"What shouldn't I buy in town?"“]
  - -1 Freetime tomi „Wanted Livvie to sell cheap“ [wenn nicht !!s.flags[k] › Option „"What shouldn't I buy in town?"“ › Option „"I…]
  - +1 Freetime tomi „Asked me to haggle“ [wenn nicht !!s.flags[k] › Option „"Will you haggle for me?"“ › wenn !s.flags[k]]
  - -1 Freetime tomi „Thought I'd fleece the sellers“ [wenn nicht !!s.flags[k] › Option „"Where's the good stuff?"“ › Option „"Let's g…]
  - -1 Freetime tomi „Called my prices a rip-off“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Two coins fo…]
  - +1 Freetime tomi „Asked if I mind“ [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Do you mind …]
  - +1 Freetime tomi „Agreed with me“ [wenn nicht !!s.flags[k] › Option „"Good."“]
  - -1 Freetime tomi „Started gossiping about the fire“ [wenn nicht !!s.flags[k] › Option „"Well, since you ask, Marit and Freya were—"“]

### Grundhaltungen (Wissenskatalog `relBase`)

- livvie>tomi +1 ab Tag 4 „teammates“: The island's two best hustlers. He fronts the deals, she does the sums; she checks his odds, he sends her work; and they argue about each o…
- nathan>tomi +1 ab Tag 5 „owes“: Owes the betting pool and keeps betting on himself.
- viktor>tomi +1 ab Tag 1 „roommates“: The trader asks no questions and tells the row he is a treasure hunter, which is convenient cover.
- freddie>tomi -1 ab Tag 1 „rivals“: She beat him in the first placement round, and says everywhere that he is right about sleeves.
- tomi>viktor +1 ab Tag 1 „roommates“: Bungalow 5. His roommate's bed is made and never slept in, with a rope coiled on it; Tomi sells him batteries and makes a point of not aski…
- tomi>livvie +1 ab Tag 4 „teammates“: The only person he lets see both ledgers. They size each other up on the ferry (she finds the house's cut in his odds); by the first weeken…
- tomi>nathan +2 ab Tag 5 „friends“: Nathan stood up for him against Brant, loudly, and took the heat. Tomi has not forgiven himself.
- tomi>dex +2 ab Tag 6 „protégé“: Dex taught him to grade a card and to name a price once.
- tomi>mika +2 ab Tag 6 „friends“: A running price war that both of them enjoy.
- tomi>brant -3 ab Tag 9 „enemies“: Brant takes a page from the binder every week. Tomi pays and hates himself.
- tomi>bex +1 ab Tag 12 „teammates“: Supplies the odds for her stream.
- tomi>ed +1 ab Tag 1 „roommates“: Bungalow 5. Tomi has opened a book on which limb Ed breaks first and feels bad about how short the odds are.
- tomi>leona +2 ab Tag 8 „friends“: Best customer on the row for rumors, and the only one he cannot price. Nobody saw her qualify.
- tomi>maisie +1 ab Tag 5 „teammates“: Anything with a wire in it goes to Maisie. She has never once padded a repair bill.
- tomi>tobias +1 ab Tag 4 „teammates“: Never asks where Tobias was. Never buys what he would not want traced. They understand each other.
- tomi>imara +2 ab Tag 8 „friends“: The treasurer is the only person on campus who can out-count him. He has offered her odds and she has offered him a receipt book.
- tomi>cati +2 ab Tag 3 „friends“: Knows who gets parcels and will only ever tell him about socks.
- tomi>shirin -3 ab Tag 10 „enemies“: The tutor desk wants a word about 'last year's papers'. He is unavailable.
- tomi>pilar +1 ab Tag 9 „colleagues“: The events secretary sends him every shortage on her crew lists. He gets it by Friday; she never asks where from, and he never pads the bil…
- brant>tomi -3 ab Tag 9 „enemies“: A walking card shop with no lock on the door.
- bex>tomi +1 ab Tag 12 „teammates“: Her bookmaker and second-best source.
- dex>tomi +2 ab Tag 6 „mentor“: The kid in the bandana: the best natural dealer he has seen, and honest with it.
- mika>tomi +2 ab Tag 6 „friends“: Undercuts her by a credit and brings her snacks to make up for it.
- leona>tomi +1 ab Tag 8 „owes“: Buys information from him — who has keys, who works where — and pays on the nail.
- maisie>tomi +1 ab Tag 5 „teammates“: He finds parts; she fixes what he sells. They split it straight down the middle.
- tobias>tomi +1 ab Tag 4 „teammates“: The row's honest dealer. Tobias brings him nothing hot and expects fair weight; he gets it.
- ed>tomi +1 ab Tag 1 „roommates“: Tomi knows what everything costs, including rope. Ed thinks he is the smartest person he has ever met.
- imara>tomi -2 ab Tag 8 „distrusts“: An unlicensed betting pool is a ledger nobody audits. She has asked him, pleasantly, to show her his.
- zeynep>tomi -2 ab Tag 12 „distrusts“: His betting pool wants the results before they are stamped. He has tried coffee, flattery and a cousin.
- shirin>tomi -3 ab Tag 10 „enemies“: He sells 'last year's papers' on the terraces. Two of them were hers, with her corrections still on them.
- cati>tomi +2 ab Tag 3 „friends“: He wants to know who is getting money from home. She tells him who got socks.

Änderungen in Szenen:
- Haltung anni→tomi -1 (Offered odds on which paragraph she would cite) — `meet_anni` (Tag 1, „Anni und das rote Register“) [wenn nicht met_anni › Option „"He's offering four to one on…]
- Haltung tomi→gideon -1 (Turned a gray collar away from a public table) — `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- Haltung freddie→tomi +1 (He was gracious about losing to her) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_freddie_seen]
- Haltung tomi→viktor +1 (Paid up without complaint) — `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“)
- Haltung bex→tomi +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→tomi +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→tomi +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→tomi +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→tomi +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→tomi +1 (Caught one of her references) — Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k]…]
- Haltung bex→tomi +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]

### Flags rund um Tomás "Tomi" Reyes (gesetzt → gelesen)

- `chal_tomi_no` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → nirgends gelesen
- `deck_remark_tomi` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → nirgends gelesen
- `deck_skipped_tomi` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“)
- `fullname_tomi` ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `fw_tomi_cup8` ← Freetime tomi → Logik in 93-talk-g2.js
- `fw_tomi_cupout` ← Freetime tomi → Logik in 93-talk-g2.js
- `fw_tomi_cupwon` ← Freetime tomi → Logik in 93-talk-g2.js
- `fw_tomi_route` ← Freetime tomi → Logik in 93-talk-g2.js
- `lw_q_tomi` ← System 96-livvie-work.js → System 96-livvie-work.js, Logik in 96-livvie-work.js
- `mn_tomi_crook` ← `mn_tomi` (Tag 11, „Neben Tomi im Kino“) → `mn_tomi` (Tag 11, „Neben Tomi im Kino“)
- `mn_tomi_gran` ← `mn_tomi` (Tag 11, „Neben Tomi im Kino“) → `mn_tomi` (Tag 11, „Neben Tomi im Kino“)
- `mn_tomi_tin` ← `mn_tomi` (Tag 11, „Neben Tomi im Kino“) → nirgends gelesen
- `pl_tomi_put2` ← `pl_call2` (Tag 1, „Aufruf zu Runde 2“) → `pl_call3` (Tag 1, „Aufruf zu Runde 3“)
- `q_nathan_tomi_open` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) → nirgends gelesen
- `q_nathan_tomi_paid` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) → nirgends gelesen
- `q_nathan_tomi_saw` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) → nirgends gelesen
- `t8_wynn_tomi` ← System 94-town-d.js → nirgends gelesen
- `tomi_anni_odds` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → `meet_anni` (Tag 1, „Anni und das rote Register“)
- `tomi_asked_longshot` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“)
- `tomi_binder_aff` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“)
- `tomi_book_asked` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“)
- `tomi_book_closed` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“)
- `tomi_honest` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“)
- `tomi_quoted_odds` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“)
- `tomi_saw_print` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“)

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
