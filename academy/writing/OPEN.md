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

- **O-072** [ausbau] {sunny_dawn, sunny_springs, sunny} Sunny-Route: Liegt das Nachtschwimmen spät (Tag 23–25), sieht Rowan in Akt 1 nur die ersten Schritte (Ereignisse hart bis Tag 25); die übrigen Schritte in Akt 2 nachlaufen lassen
- **O-076** [entscheidung] {branden} Bibel-Ereignis `branden_e3` (h_branden_rival, neu angelegt) braucht die Freigabe des Spielgestalters
- **O-077** [ausbau] {teobalt, rep_ballot} Bibel `teobalt_e1` (Flugblätter verteilen vor der Wahl) hat noch keine Szene
