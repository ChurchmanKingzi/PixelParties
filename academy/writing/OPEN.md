# Offene Punkte der Kampagne

Bekannte Widersprüche, Fragen an den Spielgestalter und Entscheidungen ohne Folge. Stand: Nachprüfung vom 9.12.2026.
`brief.js` zeigt jedem Briefing die Punkte zu seinen Szenen und Figuren (Abschnitt 6); `sync.js --check` prüft die Kennzeichen.

**Format** (eine Zeile je Punkt, Folgezeilen mit zwei Leerzeichen eingerückt):
`- **O-123** [fix|entscheidung|ausbau] {szene_id, figur_id, …} Beschreibung`

- `fix`: ohne Spielgestalter lösbar; wer die Stelle berührt, behebt den Punkt gleich mit und löscht ihn hier.
- `entscheidung`: braucht den Spielgestalter. Bis dahin nicht selbst entscheiden und nichts darauf aufbauen.
- `ausbau`: Entscheidung oder Flag ohne Folge, fehlende Szene. Wer in der Nähe schreibt, knüpft hier an.

Neue Punkte bekommen die nächste freie Nummer. Erledigte Punkte werden gelöscht (nicht abgehakt).

## Fragen an den Spielgestalter

- **O-009** [entscheidung] {umb_lamp, silas, chuck} Silas' Logbuch 'eleven weeks ashore by his count' vs CANON: Chuck lebte JAHRE in der anderen Welt (Zeit läuft gleich)
  Fundstellen: src/57-arc1-rope.js:499, pa-data.json plot.CANON.chuck
  Rückfrage des Gestalters (9.12.2026): „gab es nicht eine Zeit-Diskrepanz?“ — Kanon (`plot.CANON`): „time passes the same on both sides“; Chuck lebte JAHRE drüben. Antwort steht aus.
  Frage/Optionen: Frage: Ist 'by his count' Chucks Deckgeschichte (passt zur öffentlichen Legende 'eleven weeks alone') oder ein Fehler? Optionen: (a) so lassen, Lesart 'Chucks Zahl, nicht Silas'' – Empfehlung; ggf. Silas' Zusatz im Logbuch: 'Wreck was logged three winters back.' als stille Spur; (b) 'eleven weeks' streichen: 'Took off one man, N shore. Would not say how long.'
- **O-015** [entscheidung] {sunny} sunny_e3 ('Where do I stand', Frage nach Gefühlen, um den Freshman Cup = Tag 19/20, Akt 1) vs romanceLater/keine Romanze in Akt 1
  Fundstellen: pa-data.json:16361-16369, writing/characters/sunny/profile.md:81
  Frage/Optionen: Optionen: (a) Zeitpunkt in Akt 2 schieben ('around the Battle Team trials' o. ä.) – Empfehlung; (b) e3 in Akt 1 als Freundschaftsfrage ohne Romanze lesen und Text der Bibel anpassen. Kein Code betroffen.
- **O-016** [entscheidung] {meet_marit, marit} Marit: Rolle für Rowan 'Second Storm Cloud' (Bibel-Event/Trait) vs 'BROODING STRANGER' (Code, auch Bibel-Flirttext)
  Fundstellen: pa-data.json:14405, pa-data.json:14487, src/36-stern-b.js:737, src/36-stern-b.js:743
  Frage/Optionen: Optionen: (a) Bibel an Code anpassen (Trait-'how' und e1-Titel 'Brooding Stranger') – Empfehlung, da auch der Bibel-Flirttext 'brooding stranger' sagt; (b) Second Storm Cloud als spätere zweite Rolle in der Revue einführen.
- **O-018** [entscheidung] {isle_rafa, talk_rafa_post_placement, talk_cas_evening1, rafa, odalys} Rafa in Mamas Küche schon Tag 1 (Code) vs Bibel Tag 4 (Bindung odalys ab 4)
  Fundstellen: writing/characters/rafa/profile.md:81, pa-data.json cast.CAST.rafa.bonds.odalys (from 4)
  Frage/Optionen: Empfehlung: Bibel an Code anpassen (Bindung odalys ab Tag 1, 'washes up from the first night'); Alternative: Tag-1-Szenen auf 'hilft ausnahmsweise' umschreiben.
- **O-021** [entscheidung] {nathan, baylee} Nathans Spitznamen 'Laundry' (Rowan) / 'Big Guy' (Baylee) aus der Bibel kommen im Code nie vor; Code nutzt 'Wildcard'
  Fundstellen: pa-data.json cast.CAST.nathan.bonds.rowan/.baylee, writing/STYLE.md:86, writing/characters/nathan/profile.md:19,110
  Frage/Optionen: Frage: A) Bibel an Code anpassen (Wildcard; Big Guy streichen); B) 'Laundry' einmal als Ereignis einführen (nach Rowans Waschküchen-Herkunft bekannt) und dann gelegentlich. Empfehlung A (Wildcard ist überall etabliert).
- **O-023** [entscheidung] {amb_leona, leona} Leona: Bibel-Tagesplan (design_lab, card_archive) vs. Code-Orte (Café Cantrip, Leuchtturm, Bibliothek)
  Fundstellen: pa-data.json cast.CAST.leona.schedule, src/91-ambient.js (amb_leona ROUTE cafe/light/lib)
  Frage/Optionen: Frage: A) Bibel-Plan an den Code anpassen; B) Code um design_lab-/card_archive-Plätze ergänzen. Empfehlung A für Akt 1 (Café/Leuchtturm sind erzählt), design_lab ab dem Design Contest (Tag 61) ergänzen.
- **O-027** [entscheidung] {or_board, victoria, marit} Victoria: Bibel 'rank 144 of 144' vs. Code (Marit 144, Victoria unten in ihrer 1–2-Gruppe)
  Fundstellen: pa-data.json cast.CAST.victoria.secret, src/50-orientation.js:43-45, src/47-placement-afternoon.js:60
  Frage/Optionen: Empfehlung: Bibel an Code anpassen ("near the bottom of the board, and it does not trouble her"); Marit 144 ist in mehreren Szenen erzählt.


## Ausbau: Entscheidungen ohne Folge, fehlende Szenen

- **O-029** [ausbau] {fd_eve_nathan, fd_sign, fd_walk, nathan} fd_eve_nathan/fd_walk reagieren nur auf fd_railed: Rowans Antworten am Vorabend (short/find it), sein eigenes Ergebnis (S.fnd.history: record/top/dropped) und ein Duell gegen Nathan werden nicht aufgegriffen
  Fundstellen: src/55b-friday-draft.js:82-102, src/55b-friday-draft.js:160-196, src/fnd.js:392
  Vorschlag: In fd_walk nach Nathans Fischer-Zeile je eine Zeile nach S.fnd.history (Tag 26): top -> "\"You WON the POD. I was in the pod you won. That's basically half mine.\""; 0-3/dropped -> "\"Zero and three is a record too. Ask the fisherman.\"". fd_eve-Antworten ("I'll find it somehow") als Flag setzen und in fd_sign aufgreifen ("You found it? You found it!"). Anknuepfung: fd_walk vor "I won one".
- **O-030** [ausbau] {mn_p_tomi, mn_film, mn_p_inya, tomi, inya} mn_tomi/mn_inya ignorieren nm_bet_inya/nm_rings
  Fundstellen: src/54-movie-night.js:464, src/54-movie-night.js:250, src/54-movie-night.js:312-318
  Vorschlag: In mn_p_tomi nach der Buch-Frage: WH(s=>!!s.flags.nm_bet_inya, SAY("tomi", "\"You took Bell at evens at the rings and walked off with twenty. I remember who's lucky. I adjust.\"")).
- **O-031** [ausbau] {bf_wall, nathan, hedda} bf_stayed_away wird nie gelesen
  Fundstellen: src/52-bonfire.js:533
  Vorschlag: Folge am Tag 6 (Fruehstueck/Commons-Gespraech): Nathan "You missed the MIXER. On purpose? You can't miss a mixer on purpose, it's on the BEACH."; oder Hedda knapp "You stayed in. Sensible. Somebody had to.". Anknuepfung: Tag-6-Talk Nathan in 93-talk-g*.js.
- **O-032** [ausbau] {tod_turn, talk_pippa_tod, date_pippa, pippa} tod_pippa_golden_hour laeuft ins Leere: ToD verabredet 'Tomorrow, golden hour' (Tag 4, 18:00), Pippa erinnert an Tag 4 ('Six o'clock. You said yes.'), aber es gibt keine Szene; date_pippa (Tag 5) nur mit Route
  Fundstellen: src/42-truth-or-dare.js:2039-2043, src/93-talk-g3.js:3274-3275, src/52b-mixer-dance.js:220
  Vorschlag: Kurze Szene Tag 4, 17:45-18:30 am Strand/Tide Pools (Pippa als Figur, Flag pippa_gh_done): Foto von Rowan im Gegenlicht, Variante 'nicht gekommen' (pippa_gh_missed, kleine AFF-Delle). date_pippa Zeile 220 danach auf pippa_gh_done/missed umstellen.
- **O-033** [ausbau] {isle_jessica, chal_jessica, jessica} Nie gelesen: jessica_game_after_docks/jessica_game_promised – Jessicas versprochene schriftliche Einladung kommt nie
  Fundstellen: src/35-stern-a.js:1677, src/35-stern-a.js:1680, src/46-isle-challenge.js:693
  Vorschlag: Ausbau: Karte/Zettel von Jessica an Tag 2–4 (z. B. unter der Tür von Bungalow 7 oder über Pippas „tomorrow's card“), mit Termin für ein Duell (Tower-Terrasse); dort jessica_game_promised einlösen.
- **O-034** [ausbau] {isle_jessica, isle_ashton, jessica, ashton} Nie gelesen: jessica_got_hello (Ashtons Gruß überbracht)
  Fundstellen: src/35-stern-a.js:183
  Vorschlag: Ausbau: in Ashtons nächstem Gespräch (talk_ashton_*/post_placement) [if jessica_got_hello] Rowan kann berichten; Ashton: "She said nothing? Then she heard it. Nothing is what she says when she has heard something."
- **O-035** [ausbau] {chal_ashton, chal_leona, chal_fiona, chal_tobias, chal_hedda, ashton, leona, fiona, tobias, hedda} Nie gelesen: ashton_owed_word, leona_book, leona_book_owed, fiona_burial_card, tobias_owes_favor, rowan_owes_tobias, hedda_bet_lost
  Fundstellen: src/46-isle-challenge.js:679, src/46-isle-challenge.js:88, src/46-isle-challenge.js:152, src/46-isle-challenge.js:124, src/46-isle-challenge.js:202, src/46-isle-challenge.js:204
  Vorschlag: Je eine Folgezeile in den Tag-2+-Gesprächen (93-talk-g*.js): Leona fragt nach Ackroyd (leona_book_owed: "Where did you guess wrong?"), Tobias fordert/gewährt den Gefallen, Hedda löst die verlorene Wette ein, Fiona und Ashton wie zugesagt. Mindestens als NOTE-Bezug im ersten Folgegespräch.
- **O-036** [ausbau] {chal_freddie, freddie} chal_freddie: "Loser holds the next thing I bring up" ohne Folge
  Fundstellen: src/46-isle-challenge.js:360, src/46-isle-challenge.js:362
  Vorschlag: An lose anhängen: { text: "She is under for a long minute by your count. When she comes up she drops something into your palm: a sea cucumber, warm from the shallows, which squirts politely at you before she puts it back." }, LEARN(…) optional; oder Flag freddie_owes_thing für eine spätere Strandszene.
- **O-037** [ausbau] {or_s_arena, or_s_terraces, rl_start, inya} Inya "after two at the Terraces": Zusage wird nicht gespeichert, rl_start/rl_pickup prüft sie nicht
  Fundstellen: src/51-orientation-tours.js:892, src/51-orientation-tours.js:811, src/97t-rally-teams.js:235
  Vorschlag: In or_s_terraces Flag or_inya_after_two setzen; in rl_start (Zweige nicht-Terraces) eine Zeile: when or_inya_after_two && !inya-Duell heute: INYA("\"You said after two. It's ten to four. I counted.\""); auf den Terraces Dank/kurzer Nachklang.
- **O-038** [ausbau] {or_s_arena, bt_fetch, rl_finale, gideon, inya} Gideon/Inya-Clash an der Arena wird von bt_fetch und rl_finale ignoriert
  Fundstellen: src/51-orientation-tours.js:808, src/51c-bt-practice.js:60, src/97t-rally-teams.js:686
  Vorschlag: In or_s_arena je Option ein Flag (or_arena_answered / or_arena_left_inya / or_arena_tobias). bt_fetch: bei or_arena_answered Gideon kühler ("\"Vance. The upper tier is that way, I believe. Nearer the weather.\""); rl_finale (Gideon-Gauntlet): bei or_arena_answered Zusatzsatz "\"You answered for her this morning. Let us see whether you can answer for yourself.\""
- **O-039** [ausbau] {or_hall, santangel} or_asked_santangel wird nirgends gelesen
  Fundstellen: src/50-orientation.js:411
  Vorschlag: In Santángels erster Stunde (Tag 3) eine Zeile: when or_asked_santangel: "\"Mr. Vance asked me something new yesterday. It has been bothering me since. Good.\""
- **O-040** [ausbau] {or_hall, or_lt_rare, noor, anni} or_saw_misprint wird nicht gelesen (Noor/Anni erzählen vom Fehldruck, als wüsste Rowan nichts)
  Fundstellen: src/50-orientation.js:690, src/51-orientation-tours.js:988, src/93-talk-g4.js:941
  Vorschlag: or_lt_rare: bei or_saw_misprint Rowan-Antwort "\"'Shall' for 'may'. I saw it too.\"" + Noor: "\"Then there are three of us.\"" (AFF noor +1); Anni in 93-talk-g4: bei or_saw_misprint statt Erklärung "\"You noticed. Nobody notices.\""
- **O-041** [ausbau] {or_s_arena, viktor} or_viktor_keeper wird nicht gelesen
  Fundstellen: src/51-orientation-tours.js:792
  Vorschlag: An den Leuchtturm-Termin im Umbra-Strang (umb_sunday, 59-arc1-door.js) anknüpfen: Viktor: "\"After nine-thirty. The keeper's on the Quad. You worked that out on the first day.\""
- **O-042** [ausbau] {or_s_gate, umb_door, viktor} or_viktor_ridgepath wird nicht gelesen (59-arc1-door.js nennt es nur im Kopfkommentar als gelesen)
  Fundstellen: src/51-orientation-tours.js:1230, src/59-arc1-door.js:35
  Vorschlag: Entweder in 59-arc1-door.js eine Zeile mit F("or_viktor_ridgepath") ergänzen (z. B. Rowan denkt an Viktors Frage nach dem Pfad am Tor) oder den Eintrag aus dem Kopfkommentar streichen.
- **O-043** [ausbau] {umb_gorge, tavita, odalys} Tavita-Flags umb_tavita_wrote, umb_lied_tavita, umb_tavita_tea werden gesetzt, aber nirgends gelesen; der angekündigte Tee mit Mama am Donnerstag findet nie statt
  Fundstellen: src/57-arc1-rope.js:351, src/57-arc1-rope.js:356, src/57-arc1-rope.js:362
  Vorschlag: Fehlend: (1) umb_tavita_tea → kurze Szene am nächsten Donnerstag 19:30 in der Commons-Küche (Tavita, Odalys, Rowan; Kekse, keine Strafe, nur die Frage 'Where were you, bro?'). (2) umb_lied_tavita → Tavitas nächste Freetime-Begrüßung kühler ('Bro.' und nichts weiter) bis Rowan sich entschuldigt; in umb_stargazing bei 'Tell Tavita' ein Satz von Viktor ('He'd believe you? After the beach?'). (3) umb_tavita_wrote → in umb_field (Tag 13, Brücke) Tavita/Proktor-Zeile 'Daylight. Good. You're on my list as a daylight man now.' Anknüpfung: 57-arc1-rope.js S13/S19, 59-arc1-door.js umb_stargazing.
- **O-044** [ausbau] {umb_locks, umb_islet, silas, saoirse, viktor} umb_silas_rows wird gesetzt, aber nie gelesen; umb_islet (S33) lässt Saoirse rudern, obwohl 57-Kopf 'Silas rudert nach Gull Rock, S33' sagt
  Fundstellen: src/57-arc1-rope.js:51, src/57-arc1-rope.js:585-587, src/59-arc1-door.js:22-23
  Vorschlag: In umb_islet mit umb_silas_rows eine Fassung: Silas rudert an einem ruhigen Sonntag (statt/zusätzlich zu Saoirse), schweigt an der Hütte bei den Initialen 'A.H.' einen Atemzug zu lang. Ohne Ausbau: 57-Kopf korrigieren ('Silas bietet die Bootsfahrt an; S33 nutzt sie noch nicht').
- **O-045** [ausbau] {viktor} Viktors Freetime ignoriert Seil, Handgelenk, Vertrauen, Tagebuch (Themen enden mit week2/tod)
  Fundstellen: src/93-talk-g2.js:1882-2260, writing/characters/viktor/freetime.md:94
  Vorschlag: Fehlend: Freetime-Fassungen ab Tag 9: mit umb_viktor_wrist eine Zeile zum Arm ('Fell out of bed.' A pause. 'Left side.'); mit umb_rope_held 'You held the rope. You don't talk about it. Good.'; mit viktor_trust kurze Begrüßung ohne Pause; mit viktor_journal_seen eine leise Zeile über den Vater; viktor_cut_off: einsilbig. Anknüpfung: neuer TALK-Block 'week3' (Tag 15–26) in 93-talk-g2.js.
- **O-046** [ausbau] {eberhart, hedda} Eberhart verliebt sich ab Tag 3 in Hedda (Bibel) – fehlt im Code
  Fundstellen: writing/characters/eberhart/profile.md:41, writing/characters/eberhart/profile.md:63
  Vorschlag: Fehlend: ab Tag 3 sichtbare Taten (Kiste von Miss Njord zur Küche tragen, Verbeugung in Richtung Bungalow 2, beim Picket Tag 22 hält er ihr Plakat), Freetime-Zeile aus profile.md:29; Fakt eberhart_x_smitten_hedda. Anknüpfung: 93-talk-g3.js Eberhart week2, Picket hedda_picket Tag 22.
- **O-047** [ausbau] {umb_teobalt_list, talk_pilar_classes, teobalt, gideon, pilar, octavia} Delegiertenwahl (Teobalt 'first-year rep', Bibel: gewinnt gegen Gideon mit elf Stimmen) ohne Kalenderereignis; Pilar nennt ihn an Tag 3 schon 'a first-year rep'
  Fundstellen: pa-data.json calendar.EVENTS (keine Wahl), src/93-talk-g5.js:2275, src/93-talk-g5.js:2473, src/93-talk-g4.js:1449, src/58-arc1-inside.js:242
  Vorschlag: Kalenderereignis 'First-Year Representative Ballot' Tag 12 (Fr), Council Chamber 11:00–16:00, Ergebnis 16:30 (Teobalt vor Gideon, elf Stimmen) anlegen; Pilar 2275 'a first-year rep' → 'a first-year who isn\'t even on the council yet'. Optional kurze Szene/Aushang am Quad Tag 12.
- **O-048** [ausbau] {talk_trixie_week2, trixie, odalys} Trixies Geburtstagsversprechen setzt kein Flag; es gibt keine Kuchen-Szene, der Nachher-Satz reagiert nicht auf Zusage/Fernbleiben
  Fundstellen: src/93-talk-g1.js:2017-2030, src/93-talk-g1.js:2015, src/93-talk-g3.js:115
  Vorschlag: Flag trixie_cake_promised (bzw. trixie_cake_maybe) setzen; Tag 10 19:00 eine kurze Kuchen-Szene in Mamas Küche (Kalender EVX steht schon) mit Flag trixie_cake_came; die Tag>10-Zeile in zwei Fassungen: gekommen ("You came! You ate the bee's wing.") / versprochen und nicht gekommen (leiser, kein Vorwurf, AFF −1).
- **O-049** [ausbau] {sf_lesson, fiona, pippa, marit, inya} Romance-Route-Flags nach Tag 5 ungelesen
  Fundstellen: src/54-movie-night.js:46, src/43-sammy-fiona.js:50,237, src/42b-romance-route.js:36-37
  Vorschlag: Je Kandidatin in talk_<id>_week2 (und town/beach ab Tag 6) eine Route-Zeile (committed) und eine Zeile nach abgelehnter Einladung (romance_declined_<id>); date_kiss_* in der ersten Begegnung danach aufgreifen.
- **O-050** [ausbau] {nathan, brant, tomi} Brant Kessler (Bibel: Nathan stellt sich ihm in Woche 2) – Konflikt fehlt im Code
  Fundstellen: pa-data.json cast.CAST.nathan.secret / events nathan_e2, src/50l-ladder-lines.js:28, src/93-talk-g5.js:202,462
  Vorschlag: Woche 2 (Tag 8–14) Szene auf den Terraces/Cafeteria: Brant drückt Tomis Kunden Karten ab, Nathan geht laut dazwischen, verliert eigene Rares; Rowan kann ihn stützen (nathan_e2). Anknüpfen an brant_x_bad_trades.
- **O-051** [ausbau] {leona, baylee, ed} Bibel-Stufe-1-Ereignisse ohne Szene: leona_e1, baylee_e1, ed_e1
  Fundstellen: pa-data.json cast.CAST.leona/baylee/ed events *_e1
  Vorschlag: leona_e1: Zähler 'mit Namen gegrüßt' in amb_leona/Freetime (3×) + Echo-Option; baylee_e1: Frühmorgen-Platz Commons-Strand 04:30–06:00 Tag 2–14 (Reparatur/stilles Sitzen); ed_e1: Ausflug Klippenweg/Gezeitentümpel mit Ed (Kalender Tag 10 'expedition to the blowhole' bietet sich an).
- **O-052** [ausbau] {ed, nathan, baylee, branden, ashton} Ungelesene Flags: Geschenke, chal_*_no, umb_ed_* Ausgänge
  Fundstellen: src/05-helpers.js:458, src/58-arc1-inside.js:554-565, src/56-arc1-closed.js:276-279
  Vorschlag: Ed-Ausgänge in talk_ed_week2 bzw. nächstem Ed-Gespräch mit je einer Zeile aufgreifen (z. B. umb_ed_kept_out: "You kept me OUT. I've decided it was a rescue."); Geschenk-Flags: eine Dankes-/Verweigerungs-Echozeile im nächsten Gespräch der Figur.
- **O-053** [ausbau] {isle_gideon, georgie, gideon} gideon_has_georgie_egg / georgie_gave_egg: Georgie reagiert nie
  Fundstellen: src/31-deck-a.js:1267,1272, src/46-isle-challenge.js:615-623, src/93-talk-g4.js:1465-1467
  Vorschlag: Georgie-Freetime (week2): mit georgie_gave_egg und OWNS(Ei) kleine Zeile ("Is the egg still in your box? Eggs like dark."); mit gideon_has_georgie_egg: sie hat es gesehen, sagt leise "He keeps it in its own sleeve. I don't know if that's nice or sad.".
- **O-054** [ausbau] {gideon, teobalt} gideon_3 (Wahl um elf Stimmen verloren) nie erzählt
  Fundstellen: writing/characters/gideon/profile.md:85,151
  Vorschlag: Woche 2 (um Tag 12) kurze Szene/Aushang: Teobalt gewinnt die Rep-Wahl, Gideon gratuliert makellos; mit gideon_x_runs_for_rep ein ehrlicher Satz ("Eleven. I'd counted on nine.").
- **O-055** [ausbau] {isle_gideon, chat_magnus, ashton, gideon, magnus} Ungelesene Flags (ashton_tip_refused, tod_ashton_betrayed, gideon_owed_answer, gideon_invited, or_magnus_later, magnus_recalled, beat_branden, branden_marshmallow_pact)
  Fundstellen: src/35-stern-a.js:917, src/46-isle-challenge.js:632, src/34-lounge-b.js:84
  Vorschlag: gideon_owed_answer: in talk_gideon_week2 löst er die Schuld ein (eine Frage aus dem Notizbuch); magnus_recalled: Magnus-Zeile "You remembered the game. The fourteenth. I'd stopped thinking anyone had."; ashton_tip_refused: Ashton-Echo im nächsten Gespräch.
- **O-056** [ausbau] {branden} Bibel-Lücke: Branden ohne events
  Fundstellen: pa-data.json cast.CAST.branden (events fehlen)
  Vorschlag: Drei Stufen in der Bibel anlegen (kindgerecht, ohne Einsätze; z. B. e1 Marshmallow-Pakt halten, e2 einmal verlieren ohne Wutanfall, e3 Georgie-Rivalität entschärfen).
- **O-057** [ausbau] {gideon} Bibel-Lücke: Gideons Geige ohne Hintergrund
  Fundstellen: pa-data.json cast.CAST.gideon.traits gideon_9
  Vorschlag: Im Geheimnis ergänzen, warum (Bezug zum Vater/Firma), damit gideon_9-Szenen (Trusted) Stoff haben.
- **O-058** [ausbau] {anni} Bibel-Lücke: Annis Hunde ohne Namen
  Fundstellen: pa-data.json cast.CAST.anni ('each named after a famous jurist'), src/33-lounge-a.js:1754
  Vorschlag: Vier bis fünf Kartenhunde mit Juristennamen in der Bibel festlegen (offene Fakten für spätere Szenen).

- **O-061** [ausbau] {nm_fig_teobalt, nm_figures, teobalt} Teobalts „You came back on foot“-Fassung trifft nur, wer vor 21:31 zu Fuß aus der Stadt zurück ist; wer den Karren verpasst (nm_missed, 22:04), ist nach Teobalts Fenster da. Fenster verlängern oder eigene Zeile beim Ankommen
  Fundstellen: src/53-night-market.js:303
- **O-062** [ausbau] {ff_door_fail, ff_dawn, hedda, freya} First Friday, Pfad mit `freya_slept`: Heddas und Freyas Freetime lesen `ff_door_hedda`/`ff_door_argued` noch nicht
  Vorschlag: Hedda einmal knapp „One door. One turn-round. I wrote down both.“, nach Widerspruch ein paar Tage kurz angebunden; Freya kann `freya_x_remember_yes` später als Insider wieder aufgreifen.
- **O-063** [fix] {tod_night, welcome_supper, leona, hedda, inya, freya, dmitri} welcome_supper setzt `met_` für 16 Figuren fest; die Zweige `!met_leona`, `!met_hedda`, `!met_inya`, `!met_freya`, `!met_dmitri` in tod_night (samt Aliassen) sind damit sicher tot und können weg
- **O-064** [ausbau] {tod_night, maisie, fiona} Maisie verspricht Fiona am Truth-or-Dare-Feuer einen Toaster, der nur im Dunkeln toastet („Done, love. It'll catch fire, mind.“) — noch nicht eingelöst
- **O-065** [ausbau] {tod_turn, ashton, sammy} Ashton und Sammy wollen „words“ über die zweite Staffel ihrer Serie wechseln — greift noch keine Szene auf
