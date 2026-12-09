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
- **O-125** [entscheidung] {freya} Visitor-Lauf Freya: Der Aquavit-Moment am Geburtstag (Tag 36) liegt in Phase 1, ist aber nicht wegzuerklären. Dort lassen oder nach Phase 2 (ab Tag 40) schieben?
- **O-126** [entscheidung] {inya, chuck} Visitor-Lauf Inya: Chuck weiß vom Portal, und der Visitor fragt ihn nach der verschlossenen Schublade. Wird das ein fester Strang?

## Ausbau: Entscheidungen ohne Folge, fehlende Szenen
- **O-128** [ausbau] {pippa, inya, marit, georgie} Host-Läufe brauchen eigene Zweige für Stellen, die die Figur als sich selbst voraussetzen: Pippas Beweisfotos (secret, c_m1_pippa_dawn), bday_pippa (Tag 28), bday_georgie (Tag 32), Top Deck Tag 27; inya_e3, marit_e3, Marits Night of Masks, bday_marit (Tag 56)
- **O-129** [ausbau] {pippa, inya, marit} Decks guest_early_pippa / guest_early_inya / guest_early_marit (HOSTS.*.deckEarly) fehlen in decks.DECKS
- **O-130** [ausbau] {lilia_recruit} Freshman Cup ist nicht geschrieben; freshman_cup_won wird nirgends gesetzt, die Cup-Fassung der Rekrutierung läuft daher nie
- **O-131** [ausbau] {bt_induction, sunny} Rekrutierung/Aufnahme an Tag 24/25 können Schritte der Sunny-Route verdrängen (sunny_cove, sunny_springs)
- **O-132** [ausbau] {bt_induction, fd_walk} Freetime-Zeilen BTNEXT/BTON (93-talk-g4.js) und fd_walk (Tag 26) berücksichtigen team_pick noch nicht (Rowan ist dann im Team)
- **O-133** [ausbau] {inya_gid_bday, inya} Inyas Geburtstagskuchen um sieben in Mamas Küche (Tag 18, Inya-Route) ist angekündigt, aber ohne Szene
- **O-134** [ausbau] {pippa_darkroom, pippa} Pippas eigene Dunkelkammer im alten Zählerraum der Tunnel (Bibel, Durchsuchung um Tag 70) hat noch keine Einrichtungs-Szene; bis dahin nutzt sie die Klubkammer in der Student Lounge

