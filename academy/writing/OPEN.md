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
<<<<<<< HEAD
- **O-130** [ausbau] {lilia_recruit} Freshman Cup ist nicht geschrieben; freshman_cup_won wird nirgends gesetzt, die Cup-Fassung der Rekrutierung läuft daher nie
- **O-135** [ausbau] {pippa, inya, sunny} Akt-2-Laufzeit: `hostWho` (Host-Figur in who-Listen ergänzen) und `cluesMoved` aus plot.HOSTS sind noch in keinem Code umgesetzt; Hinweise mit who=[host] (c_m8_pays, c_m3_shark_note, prerelease/scrimmage) brauchen im Host-Lauf einen anderen Träger
- **O-136** [ausbau] {sunny} bday_sunny (Tag 189, nach der Enthüllung) hat im Sunny-Lauf noch keinen Zweig
- **O-137** [ausbau] {inya, chuck} Inya-Lauf: chuck_down (Tage 166–185), v_inya_table und das Ende brauchen Zweige passend zum Chuck-Strang (HOSTS.inya.victims)
=======
- **O-128** [ausbau] {pippa, inya, marit, georgie} Host-Läufe brauchen eigene Zweige für Stellen, die die Figur als sich selbst voraussetzen: Pippas Beweisfotos (secret, c_m1_pippa_dawn), bday_pippa (Tag 28), bday_georgie (Tag 32), Top Deck Tag 27; inya_e3, marit_e3, Marits Night of Masks, bday_marit (Tag 56)
- **O-133** [ausbau] {inya_gid_bday, inya} Inyas Geburtstagskuchen um sieben in Mamas Küche (Tag 18, Inya-Route) ist angekündigt, aber ohne Szene
- **O-134** [ausbau] {pippa_darkroom, pippa} Pippas eigene Dunkelkammer im alten Zählerraum der Tunnel (Bibel, Durchsuchung um Tag 70) hat noch keine Einrichtungs-Szene; bis dahin nutzt sie die Klubkammer in der Student Lounge

>>>>>>> worktree-agent-ae4ae50ea9e9fb868
- **O-138** [ausbau] {cup_roster, inya} `inya_e2`: Nach der Cup-Liste versteckt sich Inya an der Bucht und spielt eine Woche schlechter; wer sie behandelt wie vorher, wird ihr dauerhaft wichtig (Bibel) – noch ohne Szene
- **O-139** [ausbau] {cup_signup} Agenda 16 `cp_test`/`cp_book` (Decks testen mit Freunden, Tomis Wettbuch am Practice-Abend) noch ohne eigene Szene
