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
- **O-130** [ausbau] {lilia_recruit} Freshman Cup ist nicht geschrieben; freshman_cup_won wird nirgends gesetzt, die Cup-Fassung der Rekrutierung läuft daher nie
- **O-135** [ausbau] {pippa, inya, sunny} Akt-2-Laufzeit: `hostWho` (Host-Figur in who-Listen ergänzen) und `cluesMoved` aus plot.HOSTS sind noch in keinem Code umgesetzt; Hinweise mit who=[host] (c_m8_pays, c_m3_shark_note, prerelease/scrimmage) brauchen im Host-Lauf einen anderen Träger
- **O-136** [ausbau] {sunny} bday_sunny (Tag 189, nach der Enthüllung) hat im Sunny-Lauf noch keinen Zweig
- **O-137** [ausbau] {inya, chuck} Inya-Lauf: chuck_down (Tage 166–185), v_inya_table und das Ende brauchen Zweige passend zum Chuck-Strang (HOSTS.inya.victims)
