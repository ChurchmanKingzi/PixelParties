<script>/* 05-helpers.js */
// SCHREIBWEISE (Autor): Alle Texte in amerikanischer Schreibweise (color, apologize, center, gray, traveling, defense …),
// außer in der Rede der zwei britischen Ausnahmen Maisie („broad and northern“, „Me dad“) und Tobias (Saltgate: „you was“, „ain't“,
// „graft“; nie Maisies Wörter). Dritte Ausnahme: Inselmundart (Silas, Abel, Hob, Jory, Finnian) nur in Satzbau und Wortwahl
// („I'll not“, „I've a …“), Schreibweise amerikanisch. Mundart prüfen: python3 tools/dialect.py tobias|maisie|insel.
// Nachziehen bzw. prüfen: python3 tools/us_spelling.py --dry (Kartennamen bleiben wörtlich).
// Kurzformen für Schritte, die in fast jeder Szene vorkommen. Jede liefert EINEN Schritt (ein Objekt für die steps-Liste).
// AFF(id, n, why)     Zuneigung ändern + Popup          MET(id, fullName)  kennengelernt: Name merken, Popup, Flag met_<id>
// DECK(id)            Deck gelernt: Popup + Flag        NOTE(id, text)     Notiz im People-Fenster ("What you know")
// REL(a, b)           Rowan weiß von der Beziehung a–b (People-Fenster)
// PHOTO(id, subject, o)  Pippa hat ein Foto gemacht (Liste s.photos, im People-Fenster bei Pippa). id: eindeutig, damit ein
//                      erneut gespieltes Stück nichts doppelt einträgt; subject: kurz, englisch, was auf dem Bild ist;
//                      o.who: Figuren-Ids im Bild ('rowan' für den Spieler); o.off: true, wenn der Spieler das Foto nicht
//                      entstehen sah (sie erzählt davon oder macht es nebenbei). Jedes Foto, das Pippa macht, wird vermerkt.
//                      ZUKUNFT (Plan des Autors, noch nicht umgesetzt): Pippa wird einer der ersten Romance-Charaktere;
//                      ideal dafür ist eine Szene, in der Rowan und sie gemeinsam ihre Filme entwickeln — aus dieser Liste.
//                      Sie fotografiert analog: niemand sieht ein Bild, bevor es entwickelt ist (laut ihr „in a week“).
//
// VORGEMERKTE SZENEN (Pläne des Autors, noch nicht ausgeschrieben; vor dem Schreiben mit dem Autor abstimmen):
//   Freya — abends besuchbar (Bungalow 2, nach dem Abendessen). Sie ist dann ausgesprochen flirty: neckend, selbstsicher,
//     spielt mit Rowans Verlegenheit; das Flirten steht im Vordergrund, kein Ero-Spiel. Nach zwei, drei Besuchen kann es zu
//     Sex kommen: einvernehmlich, beiläufig, nicht explizit (Andeutung, Abblende, der Morgen danach). Casual, ohne Folgen für
//     eine Romanze; vorerst nicht romanceable (data: romance false). Freya und Rowan sind erwachsen (siehe ALTER unten).
//     Danach sind weitere Nächte möglich, nichts Festes: Sie sagt ihm sinngemäß, dass ihr Bett für ihn immer offen ist. Je
//     länger es geht, desto offener und forscher flirtet sie mit ihm (auch vor anderen), nicht weil sie mit ihm zusammen sein
//     will, sondern weil es ihr Spaß macht und er so gut darauf reagiert. Entwurf im Playtest (41-freya-evenings.js), noch nicht im Repo.
//     Nathan hält es geheim (darf aber anspielen), bis es auf Pfaden mit vielen Nächten durch Freyas offenes Flirten und Rowans
//     immer positivere Reaktionen ein offenes Geheimnis wird (freya_open_secret). Das birgt großes Konfliktpotenzial, falls Rowan
//     eine Romanze mit einer romanceable Figur (Pippa, Fiona …) eingeht: deren Stränge sollen freya_nights/freya_open_secret lesen.
//   Fiona — organisiert „to uncover the darkest secrets of everyone on the island“ eine große Runde Truth or Dare. Teilnahme
//     ganz freiwillig; Rowan kann jede teilnehmende Figur fragen (Truth) oder herausfordern (Dare), und wird selbst gefragt.
//     Verschiedene Verläufe geben Zuneigung oder kosten sie (zu weit gebohrt, Geheimnis verraten, Mut bewiesen …).
//     Fiona plant (oder erwartet zumindest), dass es explizit wird: Georgie und Branden (minderjährig) dürfen in-universe
//     ausdrücklich NICHT mitmachen; Fiona schließt sie selbst aus, und jemand (Baylee) passt den Abend über aktiv auf Branden
//     auf, damit er sich nicht hineinschleicht.
//   Sammy — läuft Fiona hinterher wie ein Fan und will von ihr lernen (Auftreten, Düsternis, Mantel). Über die Kampagne
//     werden die beiden nach und nach sehr gute Freunde (Daten: sammy → fiona „admirer“, fiona → sammy „protégé“, ab sf_stage 3
//     beide „friends“). Entwurf im Playtest (43-sammy-fiona.js), noch nicht im Repo. Fiona soll langfristig romanceable sein (für Rowan).
//   Teobalt — verliebt sich im Lauf der Kampagne SICHTLICH in Freddie (er führt eine Liste, die er niemandem zeigt; er
//     plant Zufälle; er ist in ihrer Nähe noch genauer als sonst). Optionale Szenen und Entscheidungen, in denen Rowan die
//     beiden zusammenbringen kann (oder es lässt). Daten: teobalt → freddie „crush“ (ersetzt den früheren stillen Schwarm für
//     Noor, der gestrichen ist). Entwurf im Playtest (44-teobalt-freddie.js), noch nicht im Repo.
//   LEONA — vernarrt in klassische Kriminalromane: Agatha Christie, S. S. van Dine, Dorothy L. Sayers (echte Autorennamen
//     ausdrücklich erlaubt; Buchtitel nur ohne reale Orte; van Dines Detektiv nie beim Namen nennen, er heißt wie der Platzhalter).
//     Wenn es passt, sagt sie Knox' zehn Regeln für einen fairen Kriminalroman auf (Ronald Knox, „Decalogue“), ganz oder einzeln,
//     kurz und sinngemäß; die fünfte lässt sie aus („a prejudice, not a rule“). Einziges Thema, bei dem sie von sich aus erzählt.
//     Tag 1: ferry_leona (Rettungsboote, leona_said_novels), leona_books_ferry (Hub-Thema 4 der Fähre, leona_said_knox),
//     chat_row_b4 (Geheimgang-Regel), welcome_supper. Bibel: CAST.leona (Trait leona_13, voice, lines, likes).
//   VIKTOR — True-Crime-Fan: erwähnt gern rätselhafte, in der Spielwelt „echte“ Mordfälle, flach wie ein Wetterbericht, um zu
//     unterstreichen, dass ein Ort oder ein Vorhaben gefährlich ist; höchstens ein Fall je Szene. Fälle immer ERFUNDEN (Name,
//     Ort, Jahr; keine echten Verbrechen, keine realen Orte) und nie in der Nähe seines Geheimnisses (keine Höhlen, keine
//     verschwundenen Väter). Bisher: Saltwren-Überfahrt (ferry_viktor, viktor_case_ferry), Kettlemoor Crater (chat_viktor,
//     viktor_case_crater), Pennick Strand (isle_viktor, viktor_case_strand), Thornrigg Edge (welcome_supper), Vessmark-Konvoi und Garrow Light (Zuschau-Szenen
//     der Placements, 47-placement-afternoon.js). Bibel: Trait viktor_12.
//   LEONA & VIKTOR — merken beim ersten Abendessen in zwei Sätzen, dass sich ihre Interessen decken (welcome_supper: er sitzt
//     zu spät neben ihr an der Tür; sie kennt den Roman zu seinem Fall und die Knox-Regel, gegen die er verstößt; Flag
//     supper_leona_viktor, REL leona–viktor). Bonds ab Tag 1 „fellow sleuths“ (tauschen Fälle und Regeln, reden sonst wenig);
//     die tiefere, unausgesprochene Freundschaft (beide sind wegen eines Elternteils hier) bleibt ab etwa Tag 30 („later“).
//     Hook h_case_table: nach dem Abendessen am Ende der Küchentafel, Rowan kann sich dazusetzen.
//   CHUCK — kann als Gegner duelliert werden, aber NICHT an Tag 1 (weder auf der Fähre noch in der Reihe). Erste geeignete
//     Stelle: The Founder's Story Hour in seiner Werkstatt (Tag 15, danach fast jeden Montag 15:00–16:45, „games against the
//     Founder“), später auch auf Einladung (chuck_e2). Nur zum Spaß oder um einen albernen Einsatz, nie um etwas Echtes.
//     Deck „Kaboom's Toy Box“ (decks.DECKS.chuck; bis 29.12.2026 „Cute Biseria“ mit Barker): mittlerer Hero ist er selbst, Chuck, the Crazy Veteran.
//   BRANDEN & GEORGIE — einseitige Rivalität (Nebenstrang vom Autor freigegeben; NUR mit Georgie, nie mit Rowan — Rowans Rivale
//     ist Magnus; Rowan ist Zeuge und Freund in Brandens Ecke): Branden (zehn, Spectral) war zweimal
//     nationaler Meister „ten and under“; ab nächstem Jahr muss er in der U16 spielen, der Kategorie, die Georgie (vierzehn) komplett
//     dominiert. Er fordert sie bei jedem Turnier heraus (bisher neun „friendlies“, „friendlies don't count“), und sie besiegt ihn IMMER.
//     Er nennt sie seine Nemesis. Georgie ist schüchtern und merkt die Rivalität kaum: Sie glaubt, er mag ihre Drachen, freut sich, ihn
//     nächstes Jahr in ihrer Kategorie zu haben, und sagt nach jedem Sieg „sorry“, was ihn rasend macht. Tag 1: chat_branden (Themen 1
//     und 4), chat_georgie (Thema 4), Anspielungen in ferry_branden/ferry_georgie (Wiedersehen) und beim Appell auf dem Quad. Flaggen:
//     branden_said_u16, branden_nemesis, branden_asked_georgie, georgie_said_after. Bibel: CAST.branden, Bonds beider, plot.HOOKS
//     h_branden_rival. Branden gewinnt nie gegen sie; niemand schenkt ihm einen Sieg.
//   FIONA trägt als einzige Figur den Namen eines Heroes: „Fiona, the Princess of Blackport“ und die aufgestiegene, besessene
//     „Fiona, the Empty Vessel of a Forgotten Sorceress“. Das ist ein Thema: auf der Fähre (Hub,
//     Flag fiona_blackport), in Truth or Dare, und es berührt ihre Angst, nur noch die Rolle zu sein (das leere Gefäß).
//   KARTENSTATUS: Ob eine Karte „forbidden“/gebannt ist, spielt in der Kampagne keine Rolle (das gilt erst für ein viel später
//     erfundenes Custom-Format). Niemand bezieht sich darauf, weder im Text noch in Notizen.
//   DOWNTIME-PREISE (Regel des Autors, gilt für JEDES freiwillige Spiel in der Downtime, nicht für Pflichtduelle wie die
//     Placements): Ein Spiel, zu dem Rowan herausfordern kann, KANN um etwas gehen — nicht jedes, sondern je nach Figur,
//     Stimmung, Affinität (s.vars["aff_<id>"]), Flags und Lage. Die Figur bietet etwas an, verlangt einen Einsatz, oder Rowan
//     schlägt etwas vor, und sie nimmt an, lehnt ab oder macht ein Gegenangebot. Formen: Smug Coins (beidseitig oder einseitig),
//     eine seltenere Kopie einer Karte aus IHREM Deck (exakter Name aus cards.json; uncommon für Kleinigkeiten, prismatic nur
//     gegen Gleichwertiges), ein Gegenstand, ein Booster Pack, ein Gefallen oder eine Information (Flag + Notiz).
//     NEUE REGEL (Autor): „Gewertete Duelle sollten außerdem immer um einen Preis, SC, Karten, Packs... gespielt werden, damit
//     sie sich für den Spieler auch lohnen!“ Darum gibt es zu jedem freiwilligen Duell (CHAL vor den Placements, duelw_* danach)
//     einen TISCHPREIS (unten, Mechanik in 49-card-gifts.js), sobald keine vereinbarte Wette Rowan schon etwas Greifbares
//     (Münzen, Karte, Gegenstand, Pack) verspricht; „nur um die Ehre“ gibt es nicht mehr. Einsätze bleiben klein und charaktertypisch,
//     keine Glücksspiel-Exzesse: höchstens etwa zwanzig Münzen; Rowan zahlt nie, was er nicht hat (Münzen nie unter 0), und
//     verliert eine Karte nur, wenn er diese Kopie besitzt UND es ausdrücklich so vereinbart hat. Mit Georgie und Branden
//     (minderjährig) nie Einsätze und nie Geld; Georgie darf um einen Kartenpreis spielen, den sie selbst festlegt, mit ausdrücklicher
//     Begründung im Text (DP_ANNOUNCE, Spielgestalter 9.12.2026). Branden spielt ebenfalls um einen Kartenpreis: offiziell darf er
//     das nicht, er pfeift auf die Regel (Spielgestalter 22.12.2026). Tomi hält Wetten, spielt aber selbst nicht — außer beim Friday
//     Night Draft (er draftet für den Wiederverkauf, schnappt Rares statt ein starkes Deck zu bauen). Technik: CHAL-Felder
//     prize/stake/haggle (unten), außerhalb von CHAL WAGER(id, key, …). Bisher: Inselduelle 46-isle-challenge.js (Livvie,
//     Gideon, Tobias, Leona, Ashton, Ed, Trixie, Fiona, Rafa; Hedda um die Unterschrift), Fähre ferry_magnus. Ältere Fähren-
//     Einsätze ohne Helfer: Livvie (zehn a side), Inya (Zimtschnecken), Sunny (Liegestütze), Gideons Tisch (Koffer).
//   LADDER & STANDING: EINE Ladder für die ganze Schule (alle Fächer, alle Jahrgänge, jeder darf jeden fordern, ±20 Plätze);
//     sie entscheidet Events, Ruf, Battle Team. Den KRAGEN (Wohnheim) entscheidet nur die Bestenliste („Standing“) des eigenen
//     Fachs je Jahrgang: CP = feste Standing Matches gegen CP-Leute (alle zwei Wochen, Practicum) + Promotion Duels;
//     GD = Set Reviews (Jury) + Design Trials; Aux = benotete Praktika je Track + Crew Assessment (sie führen die Promotion-Woche).
//     Aufstieg ist immer ein Tausch innerhalb des Fachs. Ein roter Kragen, der nach dem ersten Term unten in der Ladder hängt,
//     gilt als Versager (Rana letztes Jahr); Elitäre (Gideon, Ashton, Jessica) und Ehrgeizige (Inya) urteilen, die meisten nicht.
//     Details: curriculum.STANDING in der Bibel.
//     TAG 1: Die Tafel auf dem Quad zeigt nur die oberen Jahrgänge (106 Namen, unten leere Reihen). Die 38 First-Years spielen
//     die Placements: DREI Runden im Schweizer System am Nachmittag, ALLE 38 gleichzeitig an den zwanzig Tischen der beiden Domes, über
//     alle Wohnheime hinweg (jeder kann jeden bekommen). Rowans Deck ist schnell: Er ist jede Runde früh fertig und wartet, bis alle Tische
//     fertig sind (daher die Pausen). Runde 1 gegen Rana, dann gegen Gegner gleicher Bilanz (Tabelle PL_TABLE unten, Kopf von
//     47-placement-afternoon.js). Daraus ein VORLÄUFIGER Rang im Block 107–144 auf einer Karte
//     („PROVISIONAL — RANK n OF 144“, 3–0 oben, 0–3 unten), dazu eine Belohnung je Bilanz. Ms. Kirishima registriert dabei das
//     gespielte Deck als Ladder-Liste; Änderungen am Council-Schalter (nachmittags), gültig ab dem nächsten Morgen.
//     AB TAG 2, 07:45: Die First-Years stehen auf der Tafel (144 Namen), Ranked zählt (±20 Plätze, Sieg = Platztausch).
//     Die Tafel klappert bei jedem gestempelten Ergebnis und morgens um 07:45 einmal ganz durch (neue Listen, Strafen).
//     Montags gibt es das gedruckte Blatt (erstes: Tag 8). Tag 10: Frist zum Gegenzeichnen der Liste beim Council-Clerk.
//   ANNI: extrem dünn, isst fast nichts (Grund vorerst offen; nicht Eitelkeit, keine Diät). Höfliche Ausreden („I ate earlier“).
//     Nie als Witz, nie als attraktiv, keine Zahlen; niemand „heilt“ es mit einer Rede. Wer es bemerkt und bleibt, ohne den Teller
//     zu kommentieren, gewinnt ihr Vertrauen. Ernste Krise → Krankenstation/Erwachsene, nicht Rowans Privatheldentum.
//   WOHNEN (First-Years, je Bungalow genau drei): B1 Mama Odalys' Küche · B2 Freya, Hedda, Trixie · B3 Inya, Livvie, Rana ·
//     B4 Maisie, Fiona, Leona · B5 Viktor, Tomi, Ed · B6 Sammy, Tobias, Dmitri · B7 Rowan, Nathan, Baylee · B8 Wäscherei.
//     Rare Hall (Zweibettzimmer): 101 Eberhart+Mikoto · 102 Teobalt+Jun-ho · 103 Cas+Rafa · 201 Marit+Eloise · 202 Noor+Sunny ·
//     203 Pippa+Victoria. Spectral Tower (Einzelsuiten): Georgie, Jessica, Anni, Ashton, Gideon, Magnus, Freddie, Branden.
//     Freddie hat als einzige der Fähre eine Suite für sich (ihr erstes eigenes Zimmer), schwimmt aber hinter der Commons-Reihe.
//     Kragen-Zählung auf der Fähre: 8 weiß, 12 blau, 17 grau, plus Rowan ohne Jacke.
//   STUDIENGÄNGE (Jacke = Studiengang, Kragen = Wohnheim), grob gleich groß, Competitive Play etwas größer. First-Years:
//     rot (Competitive Play): Rowan, Nathan, Baylee, Ed, Inya, Rana, Freya, Fiona, Tobias, Eberhart, Sunny, Georgie, Gideon,
//       Magnus, Ashton, Branden · gold (Game Design): Livvie, Hedda, Freddie, Jun-ho, Eloise, Teobalt (eigener langer roter
//       Mantel über der goldenen Jacke), Leona, Dmitri, Trixie, Mikoto, Viktor · schwarz (Auxiliary): Maisie, Pippa, Victoria,
//       Cas, Marit, Anni, Jessica, Noor (Schiedsrichter), Tomi, Sammy, Rafa (alle drei Event-Team).
//     Trixie will viele neue Insekten-Archetypes erfinden. Viktor zeichnet (Karten, Illustration) und wird eng mit Eloise
//     befreundet (Daten: viktor und eloise „friends“). Sammy will epische, düstere Events gestalten.
//   SAMMYS TURNIER (Woche 2 oder später, längerer Nebenstrang): Sammy plant ein großes Turnier mit Sonderregeln und besonderen
//     Preisen. Rowan kann ihm auf verschiedene Weise helfen und Leute für ihn gewinnen: Teobalt für die Regeln, Tomi für die
//     Preise, Rafa fürs Catering usw., dazu interessierte Spieler. Wen Rowan gewinnt und wie, prägt das Turnier.
//   ROMANZEN: Vorerst sind NUR Inya, Marit, Fiona und Pippa romanceable (data: romance true), dazu Sunny als späte fünfte Option
//     (Tag 20/21, nicht in Truth or Dare; 42c-sunny-route.js). Alle anderen stehen auf
//     romance false (Bibel: romanceLater true, falls sie früher als Kandidatinnen geführt waren) und können später dazukommen.
//     Die Akt-1-Route entscheidet sich bei Truth or Dare (42-truth-or-dare.js, 42b-romance-route.js). Marit (Rare Hall, Kommentatorin, spricht für die letzte
//     Reihe, die echte leise Stimme rutscht nur selten durch; Angst: Stille) ist auf ihre bombastische Art gern dabei und soll in
//     Szenen mit vielen Leuten oft als Randfigur auftauchen.
//   CLUBS: Clubs gehören zur Academy. Die Club Fair ist an Tag 3 auf dem Quad (Stände um den Brunnen). Rowan wird Mitglied im
//     Battle Team, das die Academy bei offiziellen Events vertritt; Kapitänin: Lilia Mann. Weitere Clubs dürfen frei erfunden
//     und mit NPCs besetzt werden. Ein „Freshman Cup“ um Tag 18 ist gesetzt.
//   LILIA MANN (4. Jahr, Spectral, CP): seit zwei vollen Jahren Nr. 1 der Ladder, Kapitänin des Battle Teams, eine RICHTIG große
//     Nummer. Spielt an Wochenenden und in den Ferien schon in der echten Pro-Liga und macht das Studium nur noch pro forma
//     fertig. Sie wird OFT erwähnt (Gesprächsstoff, Anzeigetafel, Stream, Gerüchte, Poster), tritt aber LANGE NICHT auf: keine
//     Zufallsbegegnung, keine Nebenrolle, kein Gesicht in der Menge. Ihr erster Auftritt ist ein Ereignis — sie kommt selbst,
//     um Rowan fürs Battle Team zu holen, sobald er sich einen Namen gemacht hat. Bis dahin höchstens von Weitem (eine Gestalt
//     auf der Klippe, ein leerer Platz in der ersten Reihe, ihr Name auf der Tafel).
//     Rekrutierung = „Captain's Pick“ (vom Autor abgesegnet): Teamplatz ohne Tryouts, den nur die Kapitänin vergibt; sie kommt
//     dafür an einem Abend Mo–Do selbst zur Commons-Reihe (Details: Bibel, lilia_e1). Wochenenden: Kaboom Pro League, vom Campus weg.
//     DREI GESICHTER (Autor, 8.12.2026; Bibel lilia.faces, lilia_10–13): (1) das IDOL in der Öffentlichkeit — perfekte,
//     unantastbare Dame, immer lächelnd, freundlich, makellos, medientrainiert (Name, Dank, Team, keine Ergebnisse); das Lächeln
//     erreicht fast nie die Augen. So kennen sie Insel, Stream und Liga (Poster, Interviews, Bex' Standbilder). (2) das ECHTE
//     Gesicht — gelangweilt, melancholisch, sprunghaft und emotional, auf der Suche nach dem Kick durch einen wirklich starken
//     Gegner; nie vor Kamera oder Menge, nur vor Willas, Saoirse, später Rowan. (3) das IN DIE ENGE GETRIEBENE Gesicht — erst ab
//     lilia_e3 (oder wenn Willas bedroht ist): maßlos ehrgeizig, aggressiv, rücksichtslos, will um jeden Preis gewinnen, von der
//     höflichen Form bleibt nichts. Vorgemerkt: (a) Rekrutierung (lilia_e1): die Reihe bekommt das Idol, Rowan für EINEN Satz
//     (die Frage) das echte Gesicht; (b) lilia_e2 „Seventy per cent“: ganze Szenen im echten Gesicht, inkl. einer Imitation
//     ihres eigenen Interviews (lilia_13), die nicht ganz ein Witz ist; (c) lilia_e3: Rowan nimmt ihr einen echten
//     Entscheidungspunkt — das dritte Gesicht, kurz, kalt, schnell; danach wieder Lächeln, aber Rowan hat es gesehen
//     (lilia_like „A game that makes her stop smiling“); (d) eine Pressekonferenz nach einem Pro-League-Sieg im Stream (Bex),
//     makellos, und hinterher am Steg das echte Gesicht für Rowan; (e) wenn Willas vom Visitor genommen wurde (offener Beat) ist das dritte Gesicht
//     ohne Spiel, das es beendet, die „kalte“ Lilia. Duell-Zeilen (academy-lines.json, lilia) zeigen schon Idol und Ecke.
//   MAGNUS — wechselt WIRKLICH alle ein bis zwei Wochen sein Deck (Autor, 8.12.2026; 09-magnus-decks.js, Bibel magnus.deckPool):
//     Pool = alle Starter-/Structure-Decks, die kein anderer NPC spielt (wechselnde Stadt-Herausforderer ausgenommen), 18 Stück,
//     unverändert aus der Schachtel. Schlägt Rowan ihn, fliegt das Deck ab dem nächsten Morgen raus. Texte: MG_DECK(s).name/.wr/.why,
//     MG_FRESH(s). Vorgemerkt: (a) Magnus wechselt einmal auf „Gather That Storm“ — Rowans eigene Basisliste —, um Rowan zu
//     studieren (bewusst NICHT im Pool; eigene Szene, eine Woche, danach nie wieder: „It plays like you. I didn't like it.“);
//     (b) jemand (Bex? Jun-ho?) führt Buch über seine Rotation und wettet auf das nächste Deck; (c) Georgie spielt einmal gegen
//     jedes seiner Decks und gewinnt jedes Mal (sein Lieblingsärgernis); (d) die einzige Ausnahme vom Wechsel wäre ein Deck, das
//     ihm etwas bedeutet — er hat keins (magnus_7), und genau das ist eine spätere, stille Szene.
//   TEOBALT — RICHTIG schlechter Verlierer (Autor, 8.12.2026; Bibel teobalt_9–11, secret „WORST TRAIT“): verliert er irgendwas,
//     kommen prozedurale Ausreden (Licht, Uhr, Tisch, Reihenfolge, Seil), es „zählt nicht“, er ist schnell gekränkt; er hört
//     sich selbst und kann nicht aufhören. Später, wenn es vorbei ist, sehr kleinlaut, lange nummerierte Entschuldigung.
//     Umgesetzt: Platzierung gegen Jun-ho (wackelnder Tisch, Entschuldigung am Morgen danach, von Jun-ho gestoppt: 19 Minuten),
//     Inselduell (die Sonne), freie Duelle (49-card-gifts.js), tf_race = Stufe 1 (44-teobalt-freddie.js). FREDDIE hilft ihm über
//     die Kampagne; noch zu schreiben: Stufe 2 — er verliert etwas Kleines öffentlich (Münzwurf um die Kochrota, Quiz in Mulligan's)
//     und schafft „well swum“, bevor die Ausreden kommen, die kürzer ausfallen; Stufe 3 — er verliert etwas, das zählt (eine Abstimmung
//     in Octavias Rat, ein Spiel im Freshman Cup, ein nötiger Ladder-Platz; die Rep-Wahl gewinnt er, Bibel) und fängt sich mitten in der Ausrede, vor
//     Leuten; Stufe 4 — spät verliert er etwas Echtes, gibt dem Sieger zuerst die Hand und geht dann Freddie suchen. Nie ganz
//     geheilt: er wird nur schneller mit der Entschuldigung. Duelle nach Stufe 2/3 können s.flags.tf_lose2/tf_lose3 lesen.
//   GEORGIE & BEX — „Maskottchen“ für die Top Deck (Autor, 16.12.2026; Bibel georgie_10–11, bex_12, Stimmen und secrets beider,
//     Bonds ab Tag 10, plot.HOOKS h_bex_georgie_stream). NOCH NICHT AUSGESCHRIEBEN; bestehende Szenen der ersten zwei Wochen
//     bleiben, wie sie sind. Anker, die schon live sind: Georgie mag nicht „mascot“ genannt werden (talk_georgie_day2, „Mascots
//     don't play. They only get held up at the side.“), Bex nennt sie am Strand „off-limits“ (bex_x_protects_georgie), die
//     Premiere an Tag 9 nennt sie unter „ones to watch“ (nur Kalender). BEX' KODEX GILT DURCHGEHEND: nie eine Kamera auf Georgie
//     ohne ihr Ja, nie Klatsch über sie, Pippa ist im Raum, ein stummes Abbruchzeichen (Georgie legt Ember mit dem Gesicht nach unten auf den Tisch → Testbild; kein Wort,
//     weil sie „Ember“ ständig sagt und weil sie, wenn sie erstarrt, oft gar nichts herausbringt), keine Bezahlung und keine
//     Einsätze für eine Minderjährige (sie lässt sich in Pudding bezahlen, ihre Idee). „Off-limits“ hieß nie „nie im Stream“,
//     sondern „nur mit Ja“; um dieses Ja geht die ganze Belagerung.
//     (1) KENNENLERNEN, Woche 2 (Vorschlag Tag 10, Mi, ~17:00–18:15 im broadcast_studio, vor Trixies Geburtstag): Pippa bringt ihre
//         Premiere-Fotos vorbei und Georgie mit (sie geht nach Dunkelheit nie allein). Auf dem Monitor läuft die Wiederholung
//         „ones to watch“ mit Georgies eigener Ladder-Partie, Vivienne kommentiert flott und falsch. Georgie, das Gesicht zum
//         Bildschirm, korrigiert leise und haargenau („She had the response in hand. That's why I waited.“) und hört nicht auf.
//         Bex dreht sich langsam um. Sie fragt zuerst nach Embers Namen (Georgie merkt es), und dann vergeigt sie es mit dem
//         schlechtesten möglichen Wort: „mascot“. Georgie: „Mascots don't play.“ Ab. Bex an der Tafel: „GEORGIE 1 — BEX 0“.
//         Rowan kann dabei sein (Crew-Schicht, Pippa besuchen), muss aber nicht; ohne ihn erzählt es Pippa später („Bex has
//         decided something. That's never good.“).
//     (2) BELAGERUNG, Tag 11 bis etwa 21, kurze Beats verstreut (Gesprächszeilen, Mini-Szenen, Pippa zählt mit):
//         schlecht: „chat is asking for you“ (Schuld), „you'd be famous“ (ist sie, hasst es), Ashton als Vermittler (peinlich),
//           Tomi macht ein Buch auf den Tag des Ja auf (Bex' Buchmacher; Georgie selbst darf nicht wetten), Vivienne will „the cute
//           prodigy“ als Segment (Bex lehnt ab: der Anfang ihres Wegs vom Entertainment zum Journalismus);
//         Bestechung: drei Puddings in der Bibliothek zu Mittag (Georgie bewertet sie in Embers Stimme, off-mic, sagt nein, behält
//           sie), ein drachenförmiger Mikrofonschutz vom Markt für Ember (Tag 13; „…Ember would like that.“ Trotzdem nein),
//           Embers eigenes Namensschild, eine Karte (landet in der Kiste, Antwort bleibt nein);
//         besser: „You'd call the plays. Nobody holds you up at the side.“ (Antwort auf ihren Maskottchen-Satz) und „You never have
//           to look at anyone. It's you, Ember and one little red light.“ (der Same für die Entdeckung);
//         zu weit: „your dad could hear it“ (Sendung über Schiffsfunk an die Nordrouten). Georgie: „Don't.“ Bex merkt, dass sie eine
//           Linie überschritten hat, entschuldigt sich off-mic (die sanfte Bex) und verspricht das Abbruchzeichen (Ember mit dem Gesicht nach unten).
//         Rowan: Bex will ihn als Fürsprecher (Crew-Schicht). Er kann drängen (Georgie −1: „You too?“), ablehnen („Ask her
//         yourself, and take no for an answer.“; Georgie erfährt es später, +1) oder Bex das bessere Argument verraten.
//         FRESHMAN CUP (Tag 19/20): Bex überträgt und hält jede Kamera von Georgies Gesicht fern, nur Brett-Feed. Georgie merkt es:
//         der Wendepunkt (Bex hält ihre Abmachungen).
//     (3) DAS JA, Woche 3 (Vorschlag Tag 21/22, Bibliothek): Pitch Nummer zwölf oder so, und Georgie sagt „Yes. Once. So you'll
//         stop.“ Bedingungen: Ember sitzt neben ihr, Pippa im Raum, kein Studiopublikum, Bex sitzt neben ihr statt ihr gegenüber.
//         Unter-16-Regel der Schule: Miss Thandi (grünes Buch) braucht die Erlaubnis des Vaters; sein Telegramm kommt in einem Satz
//         (Wortlaut offen, gern in Spielsprache).
//     (4) DER ERSTE STREAM (Vorschlag Di Tag 23, Top Deck 19:00, draußen zieht storm_1 auf): „Ember's Corner“, Georgie
//         kommentiert mit Bex eine Partie aus dem Cup (nicht ihre eigene), am Ende Puddingnoten in Embers Stimme. Vor dem Objektiv
//         spricht sie frei, ganze Sätze, trocken witzig; sie vergisst die Zuschauerzahl. Danach, off-mic: „It's the eyes. People's
//         eyes. The red light doesn't look back.“ Und ganz leise, ob sie wiederkommen darf. Bex: „Every Tuesday, kid. Chair's
//         yours. Ember's too.“ Ab da Bonds beider „friends“ (Bex „mentor“), Georgie spricht manchmal zu einem Punkt neben Rowans
//         Schulter, als stünde dort eine Kamera.
//     SPÄTER (offen): Nach den Zusammenbrüchen geht sie abends nicht mehr hinaus; Begleitung zum Studio. Was sie ab Tag 35 an
//     „{H}“ bemerkt, könnte ihr auf Sendung fast herausrutschen, und Bex schaltet für sie aufs Testbild, noch bevor sie Ember umlegt. Vorher mit dem Autor abstimmen.
//   GIDEON darf frei eingesetzt werden, solange er konsistent bleibt: sein verborgener Schwarm für Fiona zeigt sich nur darin,
//     dass er sie nie ansieht und über ihre Bewunderer (Sammy) spottet.
//   STRÄNGE werden konsequent fortgeführt: was eine Szene anstößt (z. B. Pippas „golden hour“ aus Truth or Dare, Pippa soll
//     romanceable werden), bekommt später eine Fortsetzung.
//   ALTER: Pixel Academy ist höhere Bildung; alle Studierenden sind volljährig (18+), außer Georgie und Branden (Branden etwa
//     zehn). Flirt, Romanze und Sex nur zwischen Erwachsenen; Georgie und Branden bleiben davon ganz ausgenommen.
// [[id|Beschreibung]] Figur in Text oder Antwort: zeigt den Vornamen (Staff: Titel + Nachname), sobald Rowan sie kennt (met_id),
//                      sonst die Beschreibung. Beispiel: "You've made [[gideon|the boy in gloves]] the same white as the wall."
// DECKCOUNT(s)         Rowans AKTUELLES Deck gezählt (er kann es umbauen): { heroes, abilities, main, potions, total, allCommon }.
//                      Für Texte, die Karten zählen: { text: (s) => "…" + WORDS(DECKCOUNT(s).main) + "…" } (Texte dürfen Funktionen sein).
// WORDS(n)             Zahl als englisches Wort ("sixty"), ab 100 als Ziffern.
// ALPHA(s)             Rowans Platz in der alphabetischen Liste der 38 First-Years nach Nachnamen. Der Nachname ist frei
//                      wählbar (s.vars.pl, Standard Vance): { pos, of, letter, where: 'first'|'front'|'middle'|'end'|'last' }.
//                      Für Teobalts Abfahrtsliste usw. — nie fest „near the end“ schreiben. NICHT für die Placements: die laufen nach
//                      Bilanz (Schweizer System über alle Wohnheime), es gibt dort keine alphabetische Reihenfolge.
// Belohnungen: { card: "Kartenname", rarity: "rare" } (eine Kopie in dieser Seltenheit, Standard common),
//              { item: "Booster Pack" } (im Cards-Fenster zu öffnen), { coins: 10 } (Smug Coins).
//              Kommt die Karte von einer Figur (Geschenk, Preis, Wette), gehört from: "<id>" dazu: der Schritt merkt sich die Kopie in
//              s.cardFrom[id] = ["Karte|seltenheit", …], und Rowan kann genau diese Karte in dieser Seltenheit der Figur nicht
//              zurückschenken (49-card-gifts.js). GESCHENKE von Figuren an Rowan sind immer Common (Wunsch des Autors: „so kann man
//              diese Geschenke nicht einfach zurückgeben, um Affection zu bekommen“); Rowan selbst verschenkt nur ab Uncommon.
//              Preise aus Duellen und Wetten (Placements, WAGER, Tischpreis) dürfen seltener sein.
const AFF = (id, n, why) => ({ add: { ['aff_' + id]: n }, run: (s, io) => { if (io && io.popup) io.popup({ type: 'aff', id, n, why }); }, _h: ['aff', id, n, why] });
// TALKING(id): Läuft gerade ein Gespräch mit dieser Person (Sprite-ID)? Für Ereignisse, die mitten in ein Gespräch fallen (Szene mit keepTalk).
// convWith setzt die Laufzeit (_tail.html); im Prüflauf gibt es sie nicht.
const TALKING = (id) => typeof convWith !== 'undefined' && convWith === id;
// Ruf (ui/profile-ui.js, deeds): die Punkte hängen an Flags; REP zeigt sie im Augenblick der Tat kurz an.
const REP = (n, why) => ({ run: (s, io) => { if (io && io.popup) io.popup({ type: 'rep', n, why }); } });
const MET = (id, full) => ({ run: (s, io) => { s.names = s.names || {}; if (full && !s.names[id]) s.names[id] = full; if (io && io.popup && !s.flags['met_' + id]) io.popup({ type: 'met', id, name: full }); s.flags['met_' + id] = true; }, _h: ['met', id, full] });
const DECK = (id) => ({ run: (s, io) => { if (io && io.popup && !s.flags['deck_known_' + id]) io.popup({ type: 'deck', id }); s.flags['deck_known_' + id] = true; s.know = s.know || { r: {}, n: {} }; s.know.r = s.know.r || {}; if (s.know.r[id + '_deck'] == null) s.know.r[id + '_deck'] = s.day; }, _h: ['deck', id] });
const NOTE = (id, text) => ({ run: (s) => { s.notes = s.notes || {}; const a = (s.notes[id] = s.notes[id] || []); if (a.indexOf(text) < 0) a.push(text); }, _h: ['note', id, text] });
const REL = (a, b) => ({ flag: 'rel_' + a + '_' + b, _h: ['rel', a, b] });
// WISSEN UND HALTUNGEN — Katalog: 07-knowledge.js (erzeugt von tools/knowledge.py aus Bibel + data/knowledge/*.json);
// Übersicht für Schreibende: python3 tools/knowledge_report.py [--char id] [--day N]. Schlüssel: Bibel-Trait-Ids (leona_13),
// <id>_like_N, <id>_dislike_N, <id>_fear, <id>_want, <id>_habit, <id>_deck, dazu neue aus den Fragmenten (<id>_x_<kurz>), über Rowan rowan_*.
//   LEARN(key, …)           Rowan erfährt diese Fakten (über wen, steht im Katalog); erscheinen im People-Fenster unter „What you know“
//   TELL(npc, key, …)       eine Figur erfährt Fakten (über Rowan: rowan_*; über andere Figuren: deren Schlüssel)
//   WITNESS([ids], key, …)  mehrere Figuren bekommen es mit (zuhören, zusehen, mithören); Rowan zählt nur, wenn 'rowan' dabei ist
//   FEEL(a, b, n, why)      Haltung von Figur a gegenüber Figur b ändert sich um n (-3…+3 je Ereignis); zu Rowan weiter AFF
// Bedingungen: KNOWS(s, key) – Rowan weiß es; HEARD(s, npc, key) – die Figur weiß es; OPINION(s, a, b) – Zahl aus Grundhaltung
// (Bibel-Bonds ab ihrem Tag: friends +2, distrusts −2 …) plus allen FEEL-Änderungen. Gespeichert in s.know = { r: {key: Tag}, n: {npc: {key: Tag}} },
// s.rel = { "a>b": Summe }, s.relLog = [[a, b, n, why, Tag], …] (die letzten 300).
// NEUE SZENEN SCHREIBEN (Pflicht, damit optionale Szenen ineinandergreifen können):
//   1. Vorher lesen, was Rowan und die Figur bis zum Tag der Szene übereinander wissen KÖNNEN und wo es vorkommt:
//      python3 tools/knowledge_report.py --char <id> --day <N>   (bzw. --rowan --day N; --open --char <id> = noch nie thematisiert, Stoff für Neues)
//   2. Gesprächsoptionen auf Gewusstes stützen: { when: (s) => KNOWS(s, 'leona_like_3'), text: "…" }; was die Figur über Rowan weiß: HEARD(s, 'leona', 'rowan_x_hands_shake');
//      Verhalten zwischen Figuren: OPINION(s, 'rana', 'nathan') < 0 → sie meidet ihn.
//   3. Jede Enthüllung direkt nach der Zeile markieren (gleiches when): LEARN / TELL / WITNESS; jede Kränkung, Hilfe, Bloßstellung zwischen Figuren,
//      die der Betroffene mitbekommt: FEEL. Nicht wiederholen, was die Bibel-Bonds schon festlegen.
//   GESPRÄCHE AB TAG 2 (Stufen-Szenen talk_*): vor allem situativ – Lage, dezente Tipps (nächster Termin, wo jemand ist), Smalltalk.
//      Persönliche Inhalte dürfen weiter vorkommen; bevorzugt aus vorhandenen, noch offenen Fakten (knowledge_report.py --open --char <id>),
//      statt ständig neue Fakten zu erfinden, die dann alle konsistent gehalten werden müssen.
//   4. Neue Fakten in ein Fragment data/knowledge/<thema>.json (facts/sources/rel, Schema in tools/knowledge.py; Schlüssel <id>_x_<kurz>,
//      vorher mit knowledge_report prüfen, ob es den Fakt schon gibt), dann python3 tools/knowledge.py und python3 tools/knowledge_check.py.
// Fakten, deren Text vom Spielverlauf abhängt (People-Fenster zeigt dann diesen Text statt des Katalogtexts; null = Katalogtext)
STORY.factText = {
  rowan_x_ferry_table: (s) => s.flags.ferry_table_won ? "He beat Gideon at the ferry lounge table, in front of the whole room." : s.flags.ferry_table_lost ? "He lost to Gideon at the ferry lounge table and carried his cases." : s.flags.ferry_inya_won ? "He told Inya how to beat Gideon at the ferry table, and she did." : "He sat in on the games at the ferry lounge table.",
  inya_x_ferry_gideon: (s) => s.flags.ferry_inya_won ? "She beat Gideon at the ferry lounge table." : s.flags.ferry_inya_lost ? "She lost to Gideon at the ferry lounge table and carried his four cases." : "She spent the crossing trying to get a game out of Gideon.",
  rowan_x_placement_r1: (s) => s.duels && s.duels.placement_rana === "won" ? "He beat Rana Marika in his first placement game." : s.duels && s.duels.placement_rana ? "He lost his first placement game, to Rana Marika." : "His first placement game was against Rana Marika.",
  rowan_x_placement_r2: (s) => s.duels && s.duels.placement_r2 === "won" ? "He won his second placement game." : s.duels && s.duels.placement_r2 ? "He lost his second placement game." : null,
  inya_x_volleyball: (s) => s.flags.beach_vb_won ? "On Beach Day she played volleyball as if somebody owed her money; the Commons won fifteen to eleven, and a Tower boy in a silk shirt carried her drink." : s.flags.beach_vb_lost || s.day > 7 || (s.day === 7 && s.minutes >= 900) ? "On Beach Day she played volleyball as if somebody owed her money, and the Commons still lost; she carried a Tower boy's lemonade and will remember his face." : null,
  rowan_x_beach_volleyball: (s) => s.flags.vb_played ? (s.flags.beach_vb_won ? "He played volleyball for the Commons on Beach Day; they won fifteen to eleven." : "He played volleyball for the Commons on Beach Day; they lost.") : null,
  rowan_x_placement_record: (s) => { const d = s.duels || {}, k = ["placement_rana", "placement_r2", "placement_r3"]; if (!d.placement_r3) return null; const w = k.filter(x => d[x] === "won").length; return "He went " + w + "–" + (3 - w) + " in the placements."; },
};
const FACT_TEXT = (s, key) => { const f = STORY.factText && STORY.factText[key], t = f ? f(s) : null; return t || (STORY.facts && STORY.facts[key] ? STORY.facts[key][2] : ''); };
const KNOW_ = (s) => (s.know = s.know || { r: {}, n: {} }, s.know.r = s.know.r || {}, s.know.n = s.know.n || {}, s.know);
const LEARN = (...keys) => ({ run: (s) => { const k = KNOW_(s); for (const key of keys) if (k.r[key] == null) k.r[key] = s.day; }, _h: ['learn'].concat(keys) });
const TELL = (npc, ...keys) => ({ run: (s) => { const k = KNOW_(s), m = (k.n[npc] = k.n[npc] || {}); for (const key of keys) if (m[key] == null) m[key] = s.day; }, _h: ['tell', npc].concat(keys) });
const WITNESS = (ids, ...keys) => ({ run: (s) => { const k = KNOW_(s); for (const id of [].concat(ids)) { const m = id === 'rowan' ? k.r : (k.n[id] = k.n[id] || {}); for (const key of keys) if (m[key] == null) m[key] = s.day; } }, _h: ['witness', [].concat(ids).join(',')].concat(keys) });
// FEEL wirkt je (a, b, why) nur EINMAL (wiederholbare Gesprächsszenen zählen sonst bei jedem Besuch erneut); s.relDone merkt sich das.
const FEEL = (a, b, n, why) => ({ run: (s) => { const once = a + '>' + b + '|' + (why || ''); s.relDone = s.relDone || {}; if (s.relDone[once]) return; s.relDone[once] = s.day || 1; s.rel = s.rel || {}; s.rel[a + '>' + b] = (s.rel[a + '>' + b] || 0) + n; s.relLog = s.relLog || []; s.relLog.push([a, b, n, why || '', s.day]); if (s.relLog.length > 300) s.relLog.splice(0, s.relLog.length - 300); }, _h: ['feel', a, b, n, why] });
const KNOWS = (s, key) => !!(s.know && s.know.r && s.know.r[key] != null);
const HEARD = (s, npc, key) => !!(s.know && s.know.n && s.know.n[npc] && s.know.n[npc][key] != null);
const OPINION = (s, a, b) => { const base = (typeof STORY !== 'undefined' && STORY.relBase && STORY.relBase[a + '>' + b]) || null; return (base && s.day >= (base[1] || 0) ? base[0] : 0) + ((s.rel && s.rel[a + '>' + b]) || 0); };
const DECKCOUNT = (s) => {
  const d = s.deck || {}, R = (typeof DATA !== 'undefined' && DATA.rowan) || {}, sum = (o) => Object.values(o || {}).reduce((a, n) => a + n, 0);
  const heroes = d.heroes ? d.heroes.length : (R.heroes || []).length;
  const abilities = d.heroes ? d.heroes.length * 2 : (R.heroes || []).reduce((a, h) => a + (h.abilities || []).length, 0);
  const main = d.main ? sum(d.main) : (R.main || []).reduce((a, c) => a + c.n, 0), potions = d.potions ? sum(d.potions) : (R.potions || []).reduce((a, c) => a + c.n, 0);
  const own = s.owned || {}; let allCommon = true;
  for (const n of Object.keys(Object.assign({}, d.main, d.potions))) { const r = own[n] || {}; if (Object.keys(r).some(k => k !== 'common' && r[k] > 0) && !(r.common >= ((d.main || {})[n] || 0) + ((d.potions || {})[n] || 0))) allCommon = false; }
  return { heroes, abilities, main, potions, total: heroes + abilities + main + potions, allCommon, name: d.name || R.name || '' };
};
const ALPHA = (s) => {
  // Nachnamen der übrigen 37 (Sortierschlüssel; „von Düsterwald“ unter D, „Park Jun-ho“ unter P)
  const others = ['Whisper', 'Halvorsen', 'Venture', 'Santa', 'Hale', 'Lund', 'Yamaguchi', 'Sunflower', 'Düsterwald', 'Pryce', 'Bell', 'Reyes', 'Brandt',
    'Prospero', 'Al-Sayed', 'Thana', 'Park', 'Lafayette', 'Montclair', 'Beaumont-Lyle', 'Capulet', 'Abernathy', 'Aldane', 'Solberg', 'Camara', 'Okonjo',
    'Marika', 'Fullington', 'Njord', 'Nordlicht', 'Hollis', 'Voltage', 'Blackwood', 'Helical', 'Counts', 'Crowe', 'Volkov'];
  const me = String((s && s.vars && s.vars.pl) || 'Firstdraw').trim() || 'Firstdraw';
  const pos = 1 + others.filter(n => n.localeCompare(me, 'en', { sensitivity: 'base' }) < 0).length, of = others.length + 1;
  const where = pos === 1 ? 'first' : pos === of ? 'last' : pos <= 10 ? 'front' : pos <= 28 ? 'middle' : 'end';
  return { pos, of, letter: me.charAt(0).toUpperCase(), where };
};
// SPIELERNAME (Spielgestalter 9.12.2026): Vor- und Nachname wählt der Spieler (s.vars.pn / s.vars.pl). Texte schreiben „Rowan“ und
//   „Vance“ wörtlich — die Anzeige ersetzt genau diese Wörter (auch ROWAN/VANCE, „Row-Row“, „Vance, R.“; sub() in _tail.html).
//   NIE fest verdrahten: Initialen, Buchstabieren, Namensraten, Reime oder Spitznamen aus dem Namen. Dafür diese Helfer:
//   PNAME(s) / LNAME(s) Vor-/Nachname (ohne gewählten Namen der Standardname Dexter Firstdraw wie W.player.def, PN/LN in _tail.html,
//   save-ui.js, game-bridge.js und server.js; O-232), INIT(s) Initiale des Vornamens ("R"), NAMEGUESS(s) drei Vornamen mit derselben Initiale.
//   Antwort-Optionen sind feste Strings: dort keine Ableitung. Prüfen: node tools/names.js
const PNAME = (s) => String((s && s.vars && s.vars.pn) || 'Dexter').trim() || 'Dexter';
const LNAME = (s) => String((s && s.vars && s.vars.pl) || 'Firstdraw').trim() || 'Firstdraw';
const INIT = (s) => PNAME(s).charAt(0).toUpperCase();
const NAMEGUESS = (s) => {
  const t = { A: ['Arthur', 'Alice', 'Ambrose'], B: ['Bernard', 'Bella', 'Barnaby'], C: ['Charles', 'Clara', 'Cuthbert'], D: ['David', 'Dora', 'Desmond'],
    E: ['Edward', 'Edith', 'Ebenezer'], F: ['Frank', 'Fiona', 'Fitzgerald'], G: ['George', 'Grace', 'Gilbert'], H: ['Henry', 'Hannah', 'Horace'],
    I: ['Ian', 'Iris', 'Ignatius'], J: ['James', 'Julia', 'Jedediah'], K: ['Kevin', 'Kate', 'Kingsley'], L: ['Luke', 'Lucy', 'Leopold'],
    M: ['Michael', 'Mary', 'Mortimer'], N: ['Neil', 'Nora', 'Nathaniel'], O: ['Oscar', 'Olive', 'Octavius'], P: ['Peter', 'Polly', 'Percival'],
    Q: ['Quentin', 'Queenie', 'Quincy'], R: ['Robert', 'Rachel', 'Reginald'], S: ['Simon', 'Sarah', 'Sebastian'], T: ['Thomas', 'Tessa', 'Thaddeus'],
    U: ['Ulysses', 'Una', 'Upton'], V: ['Victor', 'Vera', 'Valentine'], W: ['William', 'Wendy', 'Wilberforce'], X: ['Xavier', 'Xena', 'Xerxes'],
    Y: ['Yusuf', 'Yvonne', 'Yorick'], Z: ['Zachary', 'Zoe', 'Zebedee'] };
  const own = PNAME(s).toLowerCase();
  return (t[INIT(s)] || ['Somebody', 'Anybody', 'Nobody']).filter(n => n.toLowerCase() !== own).concat(['Anybody']).slice(0, 3);
};
const WORDS = (n) => { const a = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'], t = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety']; if (n < 20) return a[n]; if (n < 100) return t[Math.floor(n / 10)] + (n % 10 ? '-' + a[n % 10] : ''); return String(n); };
const PHOTO = (id, subject, o) => ({ run: (s) => { o = o || {}; s.photos = s.photos || []; if (s.photos.some(p => p.id === id)) return; s.photos.push({ id, subject, who: o.who || [], off: !!o.off, day: s.day, minutes: s.minutes, place: s.location, developed: false }); }, _h: ['photo', id, subject, (o && o.off) ? 'off' : 'seen'] });
// PLACEMENT(s)         Ergebnis der Placements (Tag 1, placement_duel in 14-14-day1-commons.js): { done, wins (0–3), rec ("2–1"),
//                      words ("two wins in three"), rana ('won'|'lost'|null: Runde 1), r2, r3 (Gegner-Ids), rank, of (144) }.
//                      Flags: placement_won (2–1/3–0), placement_lost (1–2/0–3), placement_rana_won, placement_unbeaten (3–0),
//                      placement_winless (0–3), placement_done. Rang: s.vars.ladder; Duelle placement_rana, placement_r2, placement_r3.
const PL_UPPER = 106;   // obere Jahrgänge auf der Tafel; mit den 38 First-Years (ALPHA(s).of) sind es 144
const PLACEMENT = (s) => {
  const d = (s && s.duels) || {}, v = (s && s.vars) || {};
  const wins = typeof v.placement_wins === 'number' ? v.placement_wins : ['placement_rana', 'placement_r2', 'placement_r3'].filter(k => d[k] === 'won').length;
  return { done: !!(s && s.flags && s.flags.placement_done), wins, rec: wins + '–' + (3 - wins),
    words: ['no wins in three', 'one win in three', 'two wins in three', 'three wins in three'][wins] || '',
    rana: d.placement_rana || null, r2: v.placement_r2 || null, r3: v.placement_r3 || null, rank: v.ladder || null, of: PL_UPPER + ALPHA(s).of };
};
// ── Placement-Nachmittag (Tag 1): Etappen, Aufrufe, Pausen ── Szenen: placement_call/_duel/_r2/_r3 (14-14), Pausen und Schluss
//   47-placement-afternoon.js, Figuren 90-people.js (Abschnitt „Placement-Nachmittag“). Um 13:30 werden ALLE 38 First-Years aufgerufen;
//   jede Runde spielen alle 19 Paare gleichzeitig an 19 der zwanzig Tische der Domes (einer bleibt frei, Spielgestalter 9.12.2026) (Dome 2, Tisch (15,7) auf dem Teppich: Rowans
//   Feature-Tisch). Rowans Deck ist kanonisch sehr schnell: Er ist jede Runde als Erster fertig (pl_end<r>), die übrigen Tische werden
//   nach und nach frei (PL_FIN: Minuten nach Rowans Ende), der letzte nach PL_LAST Minuten. Erst dann stehen alle Ergebnisse fest:
//   Zeynep hängt die neuen Paarungen aus (PL_POSTED), fünf Minuten später läutet sie zur nächsten Runde (PL_CALL). Nach Runde 3 wartet
//   Rowan ebenso, bis alle fertig sind; dann gibt es die Rangkarten (Ereignis pl_final, 47). Gegen 16:10 ist alles vorbei.
//   KEINE alphabetische Reihenfolge, nirgends; keine Trennung nach Wohnheimen (Schweizer System über alle).
//   s.vars.pl_phase: "r1" (Aufruf, Runde 1) · "p1" (Pause 1: die übrigen spielen Runde 1) · "r2" · "p2" · "r3" · "p3" (Rowan ist fertig,
//   die übrigen spielen Runde 3) · "done" (Karten verteilt). s.vars.pl_end1/2/3: Minute, zu der Rowans Runde 1/2/3 endete.
//   PL_READY(s, r)  ab dann beginnt Runde r, wenn Rowan Zeynep fragt oder sich an den Tisch setzt (= alle Tische fertig, Paarungen hängen)
//   PL_CALL(s, r)   Aufruf (Ereignis pl_call<r>, 47-placement-afternoon.js); wer „In a minute“ sagt (Flag pl_r<r>_called), den holt
//                   Zeynep 12 Minuten später (pl_fetch<r>, Flag pl_r<r>_late: Ms. Kirishima notiert es)
//   PL_HERE(s)      Rowan ist bei den Domes (Karte campus_west*, sonst Ort trial_dome/trial_dome_2/great_arena/duel_terraces)
//   PL_IN(x, y)     EIN Schritt: Rowan steht nach dem Gespräch IN Dome 2 (Kachel x, y). Setzt den Ort trial_dome_2 (ohne Kartenplatz),
//                   damit die Karte ihn nach dem Gespräch nicht wieder vor die Tür an den Platz „trial_dome“ stellt.
//
// PL_TABLE(o) / PL_TAB(s): die vollständige Paarungstabelle aller 38 (Runde 1–3) für Rowans Ast o = { r1, x, r2, y, r3 } (r = 'W'/'L'/null
//   aus Rowans Sicht, x/y = seine Gegner in Runde 2/3). Spiel = [a, b, Sieger] (Sieger null, solange Rowans Spiel offen ist). Kommentar mit
//   der Tabelle: Kopf von 47-placement-afternoon.js; geprüft für alle 92 Äste (feste Bilanzen der Gruppen-Dateien 93-talk-g1…g4, keine
//   Wiederholungen, Rangblöcke passend zu PL_RANK). Abfragen: PL_GAME(s, id, r) → { opp, won, key } · PL_WINS(s, id, n) → Siege in den
//   ersten n Runden · PL_OVER(s, id, r) → das Spiel von id in Runde r ist vorbei (nach Rowans Ende + PL_FIN) · PL_POSTED(s, r).
const PL_PH = (s) => (s && s.vars && s.vars.pl_phase) || "";
const PL_E = (s, r) => (s && s.vars && s.vars["pl_end" + r]) || 0;
const PL_LAST = 28;                                                   // der letzte Tisch einer Runde ist so viele Minuten nach Rowan fertig
const PL_READY = (s, r) => PL_E(s, r - 1) + PL_LAST;
const PL_CALL = (s, r) => PL_E(s, r - 1) + PL_LAST + 5;
const PL_POSTED = (s, r) => !!PL_E(s, r - 1) && s.minutes >= PL_READY(s, r);
const PL_HERE = (s) => { try { if (typeof CMAP !== "undefined" && CMAP && CMAP.A && CMAP.A.id) return /^campus_west/.test(CMAP.A.id); } catch (e) {}
  return ["trial_dome", "trial_dome_2", "great_arena", "duel_terraces"].indexOf(s.location) >= 0; };
const PL_IN = (x, y) => ({ run: (s) => { s.location = "trial_dome_2"; }, mapTo: ["campus_west__2", x, y] });
// ── Die Paarungstabelle (Schweizer System über alle Wohnheime; Erklärung oben, ausgeschrieben im Kopf von 47) ──
const PL_IDS = ["rowan", "nathan", "baylee", "ed", "inya", "rana", "freya", "fiona", "tobias", "livvie", "hedda", "trixie", "leona", "dmitri", "maisie",
  "viktor", "tomi", "sammy", "eberhart", "mikoto", "teobalt", "junho", "cas", "rafa", "marit", "eloise", "noor", "sunny", "pippa", "victoria",
  "georgie", "jessica", "anni", "ashton", "gideon", "magnus", "freddie", "branden"];
const PL_POOL2 = { W: ["freya", "tobias", "fiona", "jessica", "noor"], L: ["hedda", "trixie", "sammy", "anni"] };   // Rowans Gegner in Runde 2
const PL_POOL3 = (x, w) => w === 2 ? ["nathan", "baylee"] : w === 1 ? ["leona", "dmitri", "maisie"] : ["hedda", "trixie", "sammy"].filter(id => id !== x);
function PL_TABLE(o) {
  const G = (a, b) => [a, b, a], RW = (opp, res) => ["rowan", opp, res === "W" ? "rowan" : res === "L" ? opp : null];
  const r1 = [G("eberhart", "junho"), G("sunny", "rafa"), G("noor", "marit"), G("teobalt", "cas"), G("pippa", "victoria"), G("eloise", "mikoto"),
    G("georgie", "magnus"), G("jessica", "ashton"), G("nathan", "hedda"), G("fiona", "sammy"), G("tobias", "ed"), G("freya", "viktor"),
    G("branden", "maisie"), G("gideon", "livvie"), G("inya", "anni"), G("freddie", "tomi"), G("baylee", "trixie"), G("leona", "dmitri"), RW("rana", o.r1)];
  if (!o.r1 || !o.x) return [r1];
  const W1 = o.r1 === "W", x = o.x;
  const r2 = [G("georgie", "gideon"), G("eberhart", "freddie"), G("sunny", "leona"), G("nathan", "pippa"), G("baylee", "eloise"), G("inya", "rana"),
    G("cas", "victoria"), G("mikoto", "marit"), G("junho", "rafa"), G("dmitri", "tomi"), G("magnus", "ashton"), RW(x, o.r2)];
  if (W1) r2.push(...({ freya: [G("fiona", "tobias"), G("branden", "jessica"), G("teobalt", "noor")],
      tobias: [G("freya", "fiona"), G("branden", "jessica"), G("teobalt", "noor")], fiona: [G("freya", "tobias"), G("branden", "jessica"), G("teobalt", "noor")],
      jessica: [G("freya", "tobias"), G("branden", "fiona"), G("teobalt", "noor")], noor: [G("freya", "tobias"), G("branden", "jessica"), G("teobalt", "fiona")] }[x] || []),
    G("livvie", "hedda"), G("ed", "sammy"), G("maisie", "anni"), G("viktor", "trixie"));
  else r2.push(G("freya", "tobias"), G("branden", "jessica"), G("teobalt", "noor"), G("fiona", "viktor"),
    ...({ hedda: [G("livvie", "trixie"), G("ed", "sammy"), G("maisie", "anni")], trixie: [G("livvie", "hedda"), G("ed", "sammy"), G("maisie", "anni")],
      sammy: [G("livvie", "hedda"), G("ed", "trixie"), G("maisie", "anni")], anni: [G("livvie", "hedda"), G("ed", "sammy"), G("maisie", "trixie")] }[x] || []));
  if (!o.r2 || !o.y) return [r1, r2];
  const W2 = o.r2 === "W", y = o.y;
  const r3 = [G("georgie", "branden"), G("eberhart", "sunny"), G("junho", "teobalt"), G("cas", "ed"), G("gideon", "mikoto"), G("victoria", "eloise"),
    G("rafa", "marit"), G("ashton", "viktor"), G("rana", "tomi"), RW(y, o.r3)];
  if (y !== "nathan") r3.push(G("inya", "nathan"));
  if (W1 && W2) {                                    // Rowan 2–0 (gegen Nathan oder Baylee); x ist 1–1
    const P1 = x === "freya" ? "fiona" : "freya";
    if (y === "nathan") r3.push(G("inya", P1), G("leona", "baylee")); else r3.push(G("leona", P1));
    const third = { freya: "freya", tobias: "fiona", fiona: "fiona", jessica: "fiona", noor: "fiona" }[x];
    r3.push(G("noor", "pippa"), G("magnus", "dmitri"), G("jessica", "freddie"), G("tobias", "livvie"), G(third, "maisie"));
  } else if (W1) {                                   // Rowan 1–1 (verlor gegen x), x ist 2–0 und verliert jetzt
    const D = x === "freya" ? "fiona" : x, lo = { freya: ["tobias", "jessica"], tobias: ["fiona", "jessica"], fiona: ["tobias", "jessica"],
      jessica: ["tobias", "fiona"], noor: ["tobias", "jessica", "fiona"] }[x] || [];
    if (y === "leona") r3.push(G("freya", "baylee"), G("maisie", D)); else r3.push(G("freya", D), G("leona", "baylee"));
    const P = new Set(["freddie", "livvie", "dmitri", "maisie", "magnus"].concat(lo, x === "noor" ? ["pippa"] : []).filter(id => id !== y && !(y === "leona" && id === "maisie")));
    const take = (a, b) => { if (P.has(a) && P.has(b)) { r3.push(G(a, b)); P.delete(a); P.delete(b); return true; } return false; };
    if (x === "noor") { take("jessica", "pippa"); take("fiona", "freddie"); } else r3.push(G("noor", "pippa"));
    take("magnus", "dmitri") || take("magnus", "maisie");
    take("jessica", "freddie") || take("fiona", "freddie");
    take("tobias", "livvie") || take("fiona", "livvie");
  } else if (W2) {                                   // Rowan 1–1 (schlug x), x bleibt 0–2
    if (y === "leona") r3.push(G("freya", "baylee"), G("maisie", "fiona")); else r3.push(G("freya", "fiona"), G("leona", "baylee"));
    r3.push(G("noor", "pippa"), G("tobias", "livvie"), G("jessica", "freddie"), y === "dmitri" ? G("magnus", "maisie") : G("magnus", "dmitri"),
      G("anni", "hedda"), G("sammy", "trixie"));
  } else {                                           // Rowan 0–2 gegen y; x ist 1–1 und verliert gegen Maisie
    r3.push(G("freya", "fiona"), G("leona", "baylee"), G("noor", "pippa"), G("tobias", "livvie"), G("jessica", "freddie"), G("magnus", "dmitri"), G("maisie", x));
    const z = ["hedda", "trixie", "sammy", "anni"].filter(id => id !== x && id !== y);
    r3.push(z.indexOf("anni") >= 0 ? G("anni", z.find(id => id !== "anni")) : z.indexOf("sammy") >= 0 ? G("sammy", z.find(id => id !== "sammy")) : G("trixie", "hedda"));
  }
  if (W1) r3.push(G("anni", "hedda"), G("sammy", "trixie"));
  return [r1, r2, r3];
}
const PL_OF = (s) => { const d = (s && s.duels) || {}, v = (s && s.vars) || {}, r = (k) => d[k] === "won" ? "W" : d[k] === "lost" ? "L" : null;
  return { r1: r("placement_rana"), x: v.placement_r2 || null, r2: r("placement_r2"), y: v.placement_r3 || null, r3: r("placement_r3") }; };
const PL_TAB = (s) => PL_TABLE(PL_OF(s));
const PL_GAME = (s, id, r) => { const R = PL_TAB(s)[r - 1]; if (!R) return null; const g = R.find(q => q[0] === id || q[1] === id); if (!g) return null;
  return { opp: g[0] === id ? g[1] : g[0], won: g[2] == null ? null : g[2] === id, key: g[0] + "-" + g[1] }; };
const PL_WINS = (s, id, n) => PL_TAB(s).slice(0, n || 3).filter(R => R.some(g => g[2] === id)).length;
// Wann die Tische frei werden: Minuten nach Rowans Ende der Runde (Schlüssel „Sieger-Verlierer“ bzw. Reihenfolge aus PL_TABLE).
// Nicht genannte Spiele enden irgendwo dazwischen (fest aus dem Schlüssel berechnet); der letzte Tisch jeder Runde bei PL_LAST.
const PL_FIN = [{ "nathan-hedda": 3, "branden-maisie": 6, "baylee-trixie": 8, "freddie-tomi": 9, "inya-anni": 10, "tobias-ed": 11, "jessica-ashton": 12,
    "fiona-sammy": 14, "gideon-livvie": 15, "leona-dmitri": 17, "freya-viktor": 18, "sunny-rafa": 19, "eberhart-junho": 20, "noor-marit": 21,
    "pippa-victoria": 22, "eloise-mikoto": 24, "georgie-magnus": 25, "teobalt-cas": 28 },
  { "inya-rana": 4, "nathan-pippa": 6, "baylee-eloise": 9, "eberhart-freddie": 11, "dmitri-tomi": 12, "sunny-leona": 14, "junho-rafa": 16,
    "georgie-gideon": 18, "mikoto-marit": 20, "magnus-ashton": 22, "cas-victoria": 28 },
  { "inya-nathan": 5, "rana-tomi": 6, "rafa-marit": 8, "cas-ed": 10, "georgie-branden": 12, "gideon-mikoto": 14, "eberhart-sunny": 16, "ashton-viktor": 18,
    "victoria-eloise": 20, "noor-pippa": 22, "junho-teobalt": 26 }];
const PL_FINISH = (r, key) => { const f = PL_FIN[r - 1] && PL_FIN[r - 1][key]; if (f != null) return f; let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) % 997; return 5 + h % 21; };
const PL_OVER = (s, id, r) => { const e = PL_E(s, r); if (!e) return false; const g = PL_GAME(s, id, r); if (!g) return false;
  return g.opp === "rowan" || id === "rowan" || s.minutes >= e + PL_FINISH(r, g.key); };
// ── Herausfordern beim freien Erkunden (Tag 1, Insel, zwischen Ankunft und Placement-Aufruf um 13:30) ──
// Nach dem ersten Text einer Figur (isle_<id>, Veranden row_b2/4/6) bietet ihre Auswahl „Challenge <Name> to a duel.“ an.
// Die Antwort steht in der Szene chal_<id> (46-isle-challenge.js), gebaut mit CHAL(id, cfg). Ob die Figur annimmt, ablehnt
// oder eine Bedingung stellt, entscheidet die erste passende Regel in cfg.rules (Flags, Affinität, Fähren-Duelle s.duels).
//   CHALLENGE(id, text)   Auswahl-Option (für eine vorhandene choice); nur sichtbar, solange CHAL_OPEN(id) gilt
//   CHAL_ASK(id, leave)   eigener Auswahl-Schritt: „Challenge …“ / leave (Standard „Leave it there.“), für Szenen-Enden
//   CHAL_PORCH(ids, text) eine Option für eine Veranda: öffnet die Auswahl unter den dreien, die noch offen sind
//   CHAL_OPEN(id)         Bedingung: Tag 1, vor den Placements (vor 13:30, placement_done/placement_call noch nicht),
//                         Name bekannt (met_<id>), und die Figur hat nicht endgültig abgesagt (chal_<id>_no)
// Flags: chal_<id>_done (Inselduell gespielt; Ergebnis in s.duels["isle_<id>"]: "won" = Rowan hat gewonnen),
//        chal_<id>_no (endgültige Absage für heute; die Option verschwindet). Ein zweites Mal sagt jede Figur freundlich ab.
// Zeit: ein Duell kostet 30 Minuten; ab 13:01 reicht es nicht mehr bis zum Aufruf, dann sagt die Figur aus Zeitgründen ab.
// cfg: { name: "Voller Name" (Duell-Anzeige), ask: Rowans Frage, table: Erzählzeile vor dem Duell,
//        rules: [ { when, steps, duel: true | {table, win, lose, noteWin, noteLose, prize}, bet: {take, leave, yes, no, win, lose,
//                   table, noteWin, noteLose, prize, stake, plain, plainYes, terms}, haggle: [...], plain, plainYes,
//                   no: true (endgültig) } ],  — Strings in steps/win/lose/again/late sind Zeilen der Figur
//        win/lose: Reaktion auf Rowans Sieg bzw. Niederlage, affWin/affLose: [n, "why"], noteWin/noteLose, again, late,
//        stakes: Tischpreis-Einstellung (siehe TISCHPREIS unten; auch je Regel als r.stakes) }
//
// ── Preise und Einsätze (gilt für jedes freiwillige Spiel in der Downtime; Regel: Autorennotiz DOWNTIME-PREISE oben) ──
// Ein Spiel KANN um etwas gehen; die meisten gehen um nichts. Drei Wege, alle in einer Regel mit duel oder bet:
//   duel.prize        Angebot der Figur, EINSEITIG zu Rowans Gunsten (sie nennt es in steps); gilt ohne Rückfrage.
//                     Einen Einsatz Rowans gibt es so nie: der braucht seine ausdrückliche Zusage (bet, haggle, counter).
//   bet.prize/.stake  Die Figur spielt nur um diesen Einsatz: take (spielen) / leave (kein Spiel); bet.plain + plainYes
//                     erlauben zusätzlich „ohne Einsatz“. Ohne prize/stake bleibt bet eine bloße Bedingung (Maisie).
//                     bet.terms: Bedingung, die zur Wette gehört, ganz gleich um wie viel (Rafa: erst schnippeln); läuft
//                     nach take UND nach „Make that double!“. yes läuft nur nach take (darf den Einsatz nennen).
//   haggle: [ask…]    Rowan schlägt selbst etwas vor. ask = { text: Rowans Option, when: sichtbar wenn …, answers: [ … ] }
//                     (ohne answers ist ask selbst die einzige Antwort). Die erste Antwort, deren when gilt, entscheidet:
//                       { steps, prize, stake }  → angenommen (steps = Zeilen der Figur)
//                       { steps, counter: { steps, take, leave, yes, no, prize, stake, walk, back } } → Gegenangebot;
//                                                    take nimmt an, leave verwirft es (danach wie bei einer Ablehnung;
//                                                    walk: kein Spiel; back: Rowans leave-Text stimmt dem bet-Angebot zu)
//                       { steps }                → abgelehnt: bei duel wird ohne Einsatz gespielt, bei bet steht das
//                                                    ursprüngliche Angebot wieder zur Wahl; { steps, walk: true } → kein Spiel
//                     Neben den Vorschlägen steht bei duel-Regeln plain (Standard „Just play.“) mit plainYes-Zeilen.
// prize (für Rowan bei Sieg) / stake (Rowans Einsatz bei Niederlage), Felder frei kombinierbar:
//   coins: n · card: "Exakter Kartenname", rarity (Standard uncommon; alle Commons hat jeder unbegrenzt, darum ist ein
//   Kartenpreis immer eine seltenere Kopie aus dem Deck der Figur) · item: "Name", n · pack: n (Booster Packs) ·
//   flag: "…" (Gefallen, Information, Versprechen) · note: Eintrag im People-Fenster · text: Erzählzeile der Übergabe
//   (ersetzt die Standardzeile) · say: [Zeilen der Figur danach].
//   Sicherungen: Ein stake ist nur wählbar, wenn Rowan ihn hat (WAGER_OK: s.coins ≥ coins; Karte nur, wenn er eine Kopie
//   GENAU dieser Seltenheit besitzt, s.owned, nie eine Common; item nur, wenn vorhanden). Münzen fallen nie unter 0.
// Flags/Vars je Spiel (key = Duell-Id, z. B. "isle_livvie"): wager_<key> (um etwas gespielt), wager_<key>_won (Rowan hat den
//   Preis bekommen), wager_<key>_lost (Rowan hat seinen Einsatz bezahlt), wager_<key>_done (abgerechnet);
//   s.vars["wager_<key>"] = Nummer der vereinbarten Wette (-1 = kein Spiel, leer = ohne Einsatz).
//   noteWin/noteLose einer Wette (neben prize/stake) ersetzen die Notiz des Duells; prize.note/stake.note kommen hinzu.
// Außerhalb von CHAL (Fähre, spätere Tage): const W = WAGER(id, key, { haggle, plain, plainYes, bet, prize }) liefert
//   { ask: [Schritte vor dem Duell], win: [für onWin], lose: [für onLose] }; die Wette wird genau einmal abgerechnet.
//   Rückgabe zusätzlich L (Liste der möglichen Wetten, für den Tischpreis).
// Kurzbedingungen: COINS(n), OWNS(s, card, rarity), AFFV(id, n) (Affinität s.vars["aff_<id>"] ≥ n), WAGER_OK(w).
//   OWNS ohne Seltenheit prüft eine Uncommon-Kopie; eine Common-Kopie zählt nur, wenn "common" ausdrücklich genannt ist (etwa
//   ein Geschenk, das Rowan noch hat, wie Georgies Ei).
//
// ── TISCHPREIS (jedes freiwillige Duell geht um etwas; Daten und Szenen dprize_<id> in 49-card-gifts.js) ──
// CHAL (hier) und duelw_<id> (49-card-gifts.js) spielen vor dem Duell DP_ASK und in onWin/onLose DP_PAY. Der Tischpreis gilt,
// wenn KEINE vereinbarte Wette Rowan Greifbares verspricht (prize mit coins/card/item/pack); eine Wette um einen Gefallen,
// eine Unterschrift oder eine Information bekommt ihn obendrauf („On top of that …“). Vor dem Duell nennt der Erzähltext (bzw.
// stakes.say die Figur) die Bedingungen. Preis (deterministisch aus Figur, Tag und Duell):
//   MASSSTAB (Wunsch des Autors): Ein Booster kostet später 20 SC (rarities.js PACK_PRICE); Geld-Einsätze bei Duellen liegen um 10 SC.
//   Münzen   DP_COINS = 2,5 × Bibel cast.CAST.<id>.duel.skill, gerundet, 8 bis 25 (Skill 1–3 → 8, 4 → 10, 6 → 15, 8 → 20, 10 → 25)
//   Karte    eine Uncommon-Kopie aus dem Deck der Figur (Main/Potions ohne Helden, Schlüssel- und Lieblingskarten), from: id
//   Pack     ein Booster Pack
//   Verteilung: 60 % Münzen, 30 % Karte, 10 % Pack.
// Rowans Einsatz: DP_STAKE = 6 + Skill, 8 bis 15 Smug Coins (Skill 4 → 10), nur wenn er sie hat; hat er sie nicht,
//   setzt er nichts, und der Preis wird kleiner (DP_SMALL = 60 % der Münzen, mindestens 6; Karte nur Common; statt Pack Münzen). Kein Einsatz bei
//   Wetten, die selbst einen Einsatz Rowans festlegen, bei Kindern (Georgie, Branden: nur Karten, nie Geld) und bei stakes.stake
//   false. cfg.stakes (CHAL-Konfiguration, Regel r.stakes oder STORY.duelTalk.lines[id].stakes):
//   { kind: "coins" | "card" | "pack" (fester Preis), stake: false (Rowan setzt nie etwas), say: [Zeilen der Figur davor] }.
// Vars während des Duells: dp_mode, dp_id, dp_on, dp_top, dp_kind, dp_n, dp_card, dp_rar, dp_stake (danach gelöscht);
//   s.vars["dpw_<id>"] zählt gewonnene Tischpreise je Figur.
// ZURÜCKZIEHEN (Wunsch des Autors): Nach der Ansage wählt Rowan „You're on.“ oder „Actually... I'll sit this one out.“; Zurückziehen
//   kostet je nach Figur 0 bis 3 Zuneigung (Wiederholung mehr), bringt eine Zeile der Figur und sagt das Duell für heute ab
//   (chal_<id>_no, vars.duelw_no_<id>). Werte, Zeilen und Ablauf: 49-card-gifts.js, ZURÜCKZIEHEN; CHAL springt danach zu "back".
const CHAL_NAMES = { junho: "Jun-ho", odalys: "Mama Odalys", laszlo: "László" };
const CHAL_NAME = (id) => CHAL_NAMES[id] || (id.charAt(0).toUpperCase() + id.slice(1));
const CHAL_PRE = (s) => s.day === 1 && s.minutes < 810 && !s.flags["placement_done"] && !(s.eventsDone && s.eventsDone["placement_call"]);
const CHAL_OPEN = (id) => (s) => CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"];
const CHAL_LATE = (s) => s.minutes > 780;
const CHALLENGE = (id, text) => ({ text: text || ("Challenge " + CHAL_NAME(id) + " to a duel."), hint: "Duel", when: CHAL_OPEN(id), steps: [{ scene: "chal_" + id }] });
const CHAL_ASK = (id, leave) => ({ when: CHAL_OPEN(id), choice: [CHALLENGE(id), { text: leave || "Leave it there." }] });
const CHAL_PORCH = (ids, text) => ({ text: text || "Ask the porch for a game.", hint: "Duel", when: (s) => ids.some(id => CHAL_OPEN(id)(s)),
  steps: [{ choice: ids.map(id => CHALLENGE(id)).concat([{ text: "Not just now." }]) }] });
const CHAL_LINES = (id, a) => (a || []).map(x => typeof x === "string" ? { say: id, text: x } : x);
const CHAL_ME = (t) => (t && t.charAt(0) === "\"") ? [{ say: "rowan", text: t }] : [];   // gesprochene Option: Rowan wiederholt sie
const COINS = (n) => (s) => (s.coins || 0) >= n;
const OWNS = (s, card, rar) => { rar = rar || "uncommon"; const o = (s.owned || {})[card] || {}; return (o[rar] || 0) > 0; };
const AFFV = (id, n) => (s) => ((s.vars && s.vars["aff_" + id]) || 0) >= n;
// Affection-STUFE einer Figur (wie das People-Fenster, _tail.html stageOf): 0 Stranger (≤25), 1 Friendly (≤50), 2 Friend (≤75), 3 Trusted.
// Für Freetime-Zeilen je Stufe (academy/writing/FREETIME.md): { when: BONDV("nathan", 2), t: "…" } oder text: (s) => BOND(s, "nathan") >= 2 ? … : ….
const BOND = (s, id) => { const A = (typeof DATA !== "undefined" && DATA && DATA.startAff) || {}; const v = (A[id] != null ? A[id] : A["default"] != null ? A["default"] : 8) + ((s && s.vars || {})["aff_" + id] || 0); return v <= 25 ? 0 : v <= 50 ? 1 : v <= 75 ? 2 : 3; };
const BONDV = (id, n) => (s) => BOND(s, id) >= n;
// JESSICAS ANREDE (Spielgestalter 9.12.2026): Jessica nennt Rowan KONSTANT „Mr. Vance“ (ihre Erziehung, ihr Abstand). Erst wenn er sie
// bittet, ihn beim Vornamen zu nennen (talk_jessica_name in 93-talk-g4.js: ab Tag 10 und Stufe Friend), sagt sie „Rowan“ (Flag
// jessica_calls_rowan). Zeilen, die danach noch laufen können: text: (s) => `"… ` + JV(s) + ` …"`. JVFIX(id, t) macht allgemeine
// Zeilen, die jede Figur sprechen kann (Geschenk-Reaktionen mit „Thanks, Rowan.“), in Jessicas Mund passend.
const JV = (s) => (s && s.flags && s.flags.jessica_calls_rowan) ? "Rowan" : "Mr. Vance";
// ADDRFIX(id, t): allgemeine Zeilen, die jede Figur sprechen kann (Geschenk-Reaktionen mit „Thanks, Rowan.“), bekommen die feste
// Anrede der Figur: Gideon, Anni und Ms. Kirishima immer „Mr. Vance“, Magnus und Tobias „Vance“, Jessica JV(s). Weitere Figuren mit fester Anrede hier eintragen.
const ADDR = { gideon: () => "Mr. Vance", anni: () => "Mr. Vance", hana: () => "Mr. Vance", magnus: () => "Vance", tobias: () => "Vance", jessica: JV };
const ADDRFIX = (id, t) => (ADDR[id] && typeof t === "string" && /\bRowan\b/.test(t)) ? (s) => t.replace(/\bRowan\b/g, ADDR[id](s)) : t;
const JVFIX = ADDRFIX;
// Rowans Bett in Bungalow 7, gewählt beim Auspacken (room_unpack, 13-13-ferry-docks.js) und danach FEST: "window" = das Bett unter dem
// Fenster an der rechten Wand (teal, Meerblick, Schreibtisch daneben), "wall" = das Bett an der linken Wand neben Baylees, unter dem
// Poster mit dem goldenen Pokal (brick-red). Nathan hat jeweils das andere, Baylee das mittlere. Texte über Rowans Bett, „Go to bed“
// und Gegenstände an seinem Bett richten sich danach: { when: (s) => ROWAN_BED(s) === "window", … }. Alte Spielstände: "left" = Fenster.
const ROWAN_BED = (s) => { const v = ((s && s.vars) || {}).bed_rowan; return v === "window" || v === "left" ? "window" : "wall"; };
// Feld neben Rowans Bett auf der Zimmerkarte commons__6 (beide Felder sind in tools/mapgen/data/room_cells.json frei gehalten)
const ROWAN_BED_SPOT = (s) => ROWAN_BED(s) === "window" ? [10, 5] : [3, 4];
const WAGER_OK = (w) => (s) => { const k = w && w.stake; if (!k) return true;
  if (k.coins && (s.coins || 0) < k.coins) return false;
  if (k.card && !OWNS(s, k.card, k.rarity)) return false;
  if (k.item && !((s.items || {})[k.item] > 0)) return false;
  return true; };
const WAGER_EV = (f, s) => typeof f === "function" ? !!f(s) : (typeof cmpCond === "function" ? cmpCond(s, f) : !!f);
const WAGER_AND = (a, b) => !a ? b : !b ? a : (s) => WAGER_EV(a, s) && WAGER_EV(b, s);
// Übergabe-Schritte (ohne Bedingung): Preis an Rowan bzw. Rowans Einsatz an die Figur
const WAGER_STEPS = (id, x, won) => { if (!x) return []; const nm = CHAL_NAME(id), parts = [], n = x.n || 1;
  if (won) {
    if (x.coins) parts.push([{ coins: x.coins }, nm + " counts " + WORDS(x.coins) + " Smug Coin" + (x.coins === 1 ? "" : "s") + " into your hand."]);
    if (x.card) parts.push([{ card: x.card, rarity: x.rarity || "uncommon", n, from: id }, nm + " hands you " + (n > 1 ? WORDS(n) + " copies" : "a copy") + " of " + x.card + "."]);
    if (x.item) parts.push([{ item: x.item, n }, nm + " hands it over: " + x.item + "."]);
    if (x.pack) parts.push([{ item: "Booster Pack", n: x.pack }, nm + " hands you " + (x.pack > 1 ? WORDS(x.pack) + " Booster Packs" : "a Booster Pack") + ", still sealed."]);
  } else {
    if (x.coins) parts.push([{ coins: -x.coins }, "You pay " + nm + " " + WORDS(x.coins) + " Smug Coin" + (x.coins === 1 ? "" : "s") + "."]);
    if (x.card) parts.push([{ when: (s) => OWNS(s, x.card, x.rarity), card: x.card, rarity: x.rarity || "uncommon", n: -1 }, "You hand " + nm + " your " + x.card + "."]);
    if (x.item) parts.push([{ when: (s) => ((s.items || {})[x.item] || 0) > 0, item: x.item, n: -n }, "You hand over " + x.item + "."]);
  }
  if (x.flag) parts.push([{ flag: x.flag }, null]);
  const out = parts.map(([st, d], i) => Object.assign(st, (i === 0 && x.text) ? { text: x.text } : (!x.text && d) ? { text: d } : {}));
  if (x.note) out.push(NOTE(id, x.note));
  return out.concat(CHAL_LINES(id, x.say));
};
// Abrechnung aller möglichen Wetten L eines Spiels: nur die vereinbarte (s.vars), genau einmal
const WAGER_RES = (id, key, L, won) => { const V = "wager_" + key, out = [];
  L.forEach((w, i) => {
    const c = (s) => s.vars[V] === i && !s.flags[V + "_done"], x = won ? w.prize : w.stake;
    WAGER_STEPS(id, x, won).forEach(st => out.push(Object.assign({}, st, { when: WAGER_AND(c, st.when) })));
    if (x) out.push({ when: c, flag: V + (won ? "_won" : "_lost") });
    out.push({ when: c, flag: V + "_done" });
  });
  return out; };
// Notiz nach dem Spiel: die der vereinbarten Wette, sonst die allgemeine
const WAGER_NOTE = (id, key, L, won, dflt) => { const V = "wager_" + key, k = won ? "noteWin" : "noteLose", own = [];
  L.forEach((w, i) => { if (w[k]) own.push(Object.assign({}, NOTE(id, w[k]), { when: (s) => s.vars[V] === i })); });
  if (!dflt) return own;
  return own.concat([Object.assign({}, NOTE(id, dflt), { when: (s) => !L.some((w, i) => w[k] && s.vars[V] === i) })]); };
// Getränke (drinks.js): DRINK(s, id) – wirkt gerade dieses Getränk (das erste des Tages, bis Rowan schläft)?
const DRINK = (s, id) => !!(s && s.drink && s.drink.id === id && !s.drink.spent);
// Snacks (96-food.js, snacks.js): SNACK(s, id) – wirkt gerade dieser Snack (der erste des Tages, bis Rowan schläft)? ICE(s, k): Eis-Zutat heute
const SNACK = (s, id) => !!(s && s.snack && s.snack.id === id && !s.snack.spent);
const ICE = (s, k) => !!(s && s.ice && Array.isArray(s.ice.ings) && s.ice.ings.indexOf(k) >= 0);
// Double or Nothing: verdoppelte Wette (Münzen, Booster, Gegenstände, Kartenpreis), null bei Karte oder Gefallen als Einsatz
const WAGER_DOUBLE = (b) => { if (!b || !(b.prize || b.stake) || (b.stake && (b.stake.card || b.stake.flag))) return null;
  const two = (x) => { if (!x) return x; const y = Object.assign({}, x); if (y.coins) y.coins *= 2; if (y.pack) y.pack *= 2; if (y.item || y.card) y.n = (y.n || 1) * 2; delete y.text; delete y.note; return y; };
  return Object.assign({}, b, { prize: two(b.prize), stake: two(b.stake) }); };
// Wer verdoppelt mit? Spielernaturen immer, Vorsichtige nie, alle anderen je nach Tag (fest für Figur und Tag).
const DOUBLE_ALWAYS = ["laszlo", "freya", "rex", "kenji", "branden", "gideon", "brant", "josie", "mika", "gani", "saoirse", "wynn"];
const DOUBLE_NEVER = ["noor", "sebastian", "teobalt", "imara", "leona", "victoria", "mikoto", "georgie", "dom", "zeynep", "tomi", "livvie"];
const DOUBLE_TAKES = (s, id) => DOUBLE_ALWAYS.indexOf(id) >= 0 ? true : DOUBLE_NEVER.indexOf(id) >= 0 ? false
  : ((String(id).split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7) + (s.day || 0) * 13) >>> 0) % 2 === 0;
// Gespräch vor dem Spiel: setzt s.vars["wager_<key>"] (Nummer in L, -1 = kein Spiel, leer = ohne Einsatz)
const WAGER_TALK = (id, key, o, L) => {
  const V = "wager_" + key, many = (a) => CHAL_LINES(id, a), me = CHAL_ME;
  const reg = (w) => { L.push(w); return L.length - 1; };
  const set = (i) => ({ run: (s) => { s.vars[V] = i; if (i >= 0) s.flags[V] = true; } });
  const out = [{ run: (s) => { delete s.vars[V]; } }];
  if (o.prize) { const pi = reg({ prize: o.prize }); out.push(Object.assign(set(pi), o.prize.when ? { when: o.prize.when } : {})); }
  const b = o.bet, bi = (b && (b.prize || b.stake)) ? reg(b) : -2;
  const take = () => ({ text: b.take, when: WAGER_OK(b), steps: [...me(b.take), ...many(b.yes), ...many(b.terms), ...(bi >= 0 ? [set(bi)] : [])] });
  // Double or Nothing (Getränk, drinks.js): „Make that double!“ verdoppelt Preis und Einsatz; ob die Figur mitgeht, entscheidet
  // ihre Art (DOUBLE_TAKES). Lehnt sie ab, gilt die ursprüngliche Wette. Nicht bei Karten oder Gefallen als Einsatz.
  const dbl = () => { const d = WAGER_DOUBLE(b); if (!d || bi < 0) return null; const di = reg(d), nm = CHAL_NAME(id), acc = (s) => DOUBLE_TAKES(s, id);
    return { text: "\"Make that double!\"", when: WAGER_AND((s) => DRINK(s, "double_or_nothing"), WAGER_OK(d)), steps: [...me("\"Make that double!\""),
      { when: acc, text: nm + " looks at you, then at the stakes, and the corner of a smile arrives. \"Double it is.\"" }, Object.assign(set(di), { when: acc }),
      { when: (s) => !acc(s), text: nm + " does not even blink. \"No. Same stakes, or none.\" The original bet stands." }, Object.assign(set(bi), { when: (s) => !acc(s) }), ...many(b.terms)] }; };
  const plain = () => ({ text: b.plain, steps: [...me(b.plain), ...many(b.plainYes), { run: (s) => { delete s.vars[V]; } }] });
  const leave = () => ({ text: b.leave, steps: [...me(b.leave), ...many(b.no), set(-1)] });
  const fallback = () => b ? [{ choice: [take(), ...(b.plain ? [plain()] : []), leave()] }] : [];
  const back = () => [Object.assign(set(bi), { when: WAGER_OK(b) }), Object.assign(set(-1), { when: (s) => !WAGER_OK(b)(s) })];
  const ask = (a) => {
    const ans = a.answers || [a], st = [...me(a.text)];
    ans.forEach((x, j) => st.push(x.when ? { when: x.when, jump: "a" + j } : { jump: "a" + j }));
    st.push({ jump: "a_fb" });
    ans.forEach((x, j) => {
      st.push({ label: "a" + j }, ...many(x.steps));
      if (x.prize || x.stake) st.push(set(reg(x)), { jump: "a_end" });
      else if (x.counter) { const k = x.counter, ki = reg(k);
        st.push(...many(k.steps), { choice: [
          { text: k.take, when: WAGER_OK(k), steps: [...me(k.take), ...many(k.yes), set(ki)] },
          { text: k.leave, steps: [...me(k.leave), ...many(k.no), ...(k.walk ? [set(-1)] : (k.back && bi >= 0) ? back() : fallback())] } ] }, { jump: "a_end" }); }
      else if (x.walk) st.push(set(-1), { jump: "a_end" });
      else st.push({ jump: "a_fb" });
    });
    st.push({ label: "a_fb" }, ...fallback(), { label: "a_end" });
    return { text: a.text, when: WAGER_AND(a.when, a.answers ? null : WAGER_OK(a)), steps: st };
  };
  const opts = [];
  if (b) opts.push(take());
  if (b) { const d = dbl(); if (d) opts.push(d); }
  (o.haggle || []).forEach(a => opts.push(ask(a)));
  if (b && b.plain) opts.push(plain());
  if (b) opts.push(leave());
  else if (o.haggle) opts.push({ text: o.plain || "Just play.", steps: [...me(o.plain), ...many(o.plainYes)] });
  if (opts.length) out.push({ choice: opts });
  return out;
};
// Für Duelle außerhalb von CHAL: Schritte vor dem Duell (ask) und die Abrechnung für onWin/onLose
const WAGER = (id, key, o) => { const L = [], ask = WAGER_TALK(id, key, o || {}, L);
  return { ask, L, win: WAGER_RES(id, key, L, true).concat(WAGER_NOTE(id, key, L, true)), lose: WAGER_RES(id, key, L, false).concat(WAGER_NOTE(id, key, L, false)) }; };
// Tischpreis: Schritte vor dem Duell (Festlegen und Ansage) bzw. in onWin/onLose (Abrechnung); Mechanik in 49-card-gifts.js
const DP_ASK = (id, key, L, o) => [{ run: (s) => { if (STORY.duelPrize) STORY.duelPrize.prep(s, id, key, L || [], o || {}); } }, { scene: "dprize_" + id }];
const DP_PAY = (id, won) => [{ run: (s) => { s.vars.dp_mode = won ? "win" : "lose"; } }, { scene: "dprize_" + id }];
const CHAL = (id, c) => {
  const P = "chal_" + id, K = "isle_" + id, V = "wager_" + K, out = [];
  const many = (a) => CHAL_LINES(id, a), me = CHAL_ME;
  const aff = (a) => (a && a[0]) ? [AFF(id, a[0], a[1])] : [];
  const fight = (x, L, r) => { x = x || {}; return [
    ...DP_ASK(id, K, L, Object.assign({}, c.stakes || {}, (r && r.stakes) || {})),
    { when: (s) => s.vars.dp_back === 1, jump: "back" },
    ...((x.table || c.table) ? [{ text: x.table || c.table }] : []),
    { duel: K, opponent: id, opponentName: c.name, mustWin: false,
      onWin: [...many(x.win), ...many(c.win), ...WAGER_RES(id, K, L, true), ...DP_PAY(id, true), ...aff(c.affWin),
        ...WAGER_NOTE(id, K, L, true, x.noteWin || c.noteWin || "Lost a game to you on the island, before the placements.")],
      onLose: [...many(x.lose), ...many(c.lose), ...WAGER_RES(id, K, L, false), ...DP_PAY(id, false), ...aff(c.affLose),
        ...WAGER_NOTE(id, K, L, false, x.noteLose || c.noteLose || "Beat you in a game on the island, before the placements.")] },
    { flag: P + "_done" },
    { time: c.time || 30 } ]; };
  out.push(...me(c.ask || "\"Have you got time for a game before they call us?\""));
  out.push({ when: (s) => !!s.flags[P + "_done"], jump: "again" });
  c.rules.forEach((r, i) => out.push(r.when ? { when: r.when, jump: "r" + i } : { jump: "r" + i }));
  c.rules.forEach((r, i) => {
    out.push({ label: "r" + i });
    if (r.duel || r.bet) out.push({ when: CHAL_LATE, jump: "late" });
    out.push(...many(r.steps));
    if (r.duel || r.bet) {
      const L = [], x = r.bet || (r.duel === true ? null : r.duel);
      out.push(...WAGER_TALK(id, K, { bet: r.bet, haggle: r.haggle, plain: r.plain, plainYes: r.plainYes, prize: (!r.bet && x) ? x.prize : null }, L));
      out.push({ when: (s) => s.vars[V] === -1, jump: "r" + i + "x" });
      out.push(...fight(x, L, r), { end: true }, { label: "r" + i + "x" }, { run: (s) => { delete s.vars[V]; } });
    }
    if (r.no) out.push({ flag: P + "_no" });
    if (!r.duel && !r.bet) out.push({ time: 2 });
    out.push({ end: true });
  });
  out.push({ label: "again" }, ...many(c.again || ["\"Once is plenty before the domes. Ask me another day.\""]), { flag: P + "_no" }, { talk: true, time: 2 }, { end: true });
  out.push({ label: "late" }, ...many(c.late || ["\"Not now. They call all of us at half past one, and a proper game won't fit in before it.\""]), { talk: true, time: 1 }, { end: true });
  // Nach der Ansage des Tischpreises zurückgezogen (dprize_<id>, 49-card-gifts.js ZURÜCKZIEHEN: Malus, chal_<id>_no schon gesetzt)
  out.push({ label: "back" }, { run: (s) => { delete s.vars.dp_back; delete s.vars[V]; delete s.flags[V]; } }, { talk: true, time: 2 }, { end: true });
  return out;
};
</script>
