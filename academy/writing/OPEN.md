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

## Ausbau: Entscheidungen ohne Folge, fehlende Szenen

- **O-045** [ausbau] {viktor} Viktors Freetime ignoriert Seil, Handgelenk, Vertrauen, Tagebuch (Themen enden mit week2/tod)
  Fundstellen: src/93-talk-g2.js:1882-2260, writing/characters/viktor/freetime.md:94
  Vorschlag: Fehlend: Freetime-Fassungen ab Tag 9: mit umb_viktor_wrist eine Zeile zum Arm ('Fell out of bed.' A pause. 'Left side.'); mit umb_rope_held 'You held the rope. You don't talk about it. Good.'; mit viktor_trust kurze Begrüßung ohne Pause; mit viktor_journal_seen eine leise Zeile über den Vater; viktor_cut_off: einsilbig. Anknüpfung: neuer TALK-Block 'week3' (Tag 15–26) in 93-talk-g2.js.
- **O-046** [ausbau] {eberhart, hedda} Eberhart verliebt sich ab Tag 3 in Hedda (Bibel) – fehlt im Code
  Fundstellen: writing/characters/eberhart/profile.md:41, writing/characters/eberhart/profile.md:63
  Vorschlag: Fehlend: ab Tag 3 sichtbare Taten (Kiste von Miss Njord zur Küche tragen, Verbeugung in Richtung Bungalow 2, beim Picket Tag 22 hält er ihr Plakat), Freetime-Zeile aus profile.md:29; Fakt eberhart_x_smitten_hedda. Anknüpfung: 93-talk-g3.js Eberhart week2, Picket hedda_picket Tag 22.
- **O-047** [ausbau] {umb_teobalt_list, talk_pilar_classes, teobalt, gideon, pilar, octavia} Delegiertenwahl (Teobalt 'first-year rep', Bibel: gewinnt gegen Gideon mit elf Stimmen) ohne Kalenderereignis; Pilar nennt ihn an Tag 3 schon 'a first-year rep'
  Fundstellen: pa-data.json calendar.EVENTS (keine Wahl), src/93-talk-g5.js:2275, src/93-talk-g5.js:2473, src/93-talk-g4.js:1449, src/58-arc1-inside.js:242
  Vorschlag: Kalenderereignis 'First-Year Representative Ballot' Tag 12 (Fr), Council Chamber 11:00–16:00, Ergebnis 16:30 (Teobalt vor Gideon, elf Stimmen) anlegen; Pilar 2275 'a first-year rep' → 'a first-year who isn\'t even on the council yet'. Optional kurze Szene/Aushang am Quad Tag 12.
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

- **O-070** [ausbau] {odalys} Mama Odalys hat noch keine Figurenakte (writing/characters/odalys/profile.md)
- **O-072** [ausbau] {sunny_dawn, sunny_springs, sunny} Sunny-Route: Liegt das Nachtschwimmen spät (Tag 23–25), sieht Rowan in Akt 1 nur die ersten Schritte (Ereignisse hart bis Tag 25); die übrigen Schritte in Akt 2 nachlaufen lassen
- **O-073** [ausbau] {pippa_golden_hour, pippa} Nach „Another day“ gibt es keinen Nachholtermin für die Golden Hour
- **O-074** [ausbau] {chal_tobias, tobias} Rowan kann den Gefallen, den Tobias ihm schuldet (`tobias_owes_favor`), noch nicht einlösen; Tobias bestätigt ihn nur
- **O-075** [ausbau] {umb_gorge, tavita} `umb_lied_tavita` hat keine Folge in Tavitas Freetime (93-talk-g6.js)
