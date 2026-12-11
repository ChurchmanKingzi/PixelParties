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
- **O-138** [entscheidung] {q_nathan_return, brant, trixie, sammy} Nathans Quest kann Brants Erpressungen vor Akt 2 beenden (Karten zurück; leise Fassung: Brant „spielt nicht“, `brant_5`). Dann fehlt dem Wirt der Kanon-Anlass für Brants Fall (TIMELINE: Brant presst Trixie um ihr Foil aus) und Sammys Schritt „Days 34–39, Brant working the row“. Vorschlag aus QUESTS.md: Der Streit kommt trotzdem, nur umgekehrt (Brant stellt sich zwischen Wirt und Erstsemesterin). Offen auch: Zählt `q_nathan_won`/`q_nathan_quiet` als PREVENTION `brant_saved` („shakedowns beendet“)? Lesbar über `STORY.casebook.isReturned(s)` und die Flags.
- **O-140** [entscheidung] {q_nathan_start, nathan} Startfenster der Quest „The Evidence“ als Annahme Tag 13–25 (Auftrag: nur `s.day < 26`). Untergrenze, weil der Fall Nathans in Woche zwei verlorene Rares (`w2_brant`, Tag 8–12) und mehrere Freitagsseiten Tomis voraussetzt; Gideons Spur zusätzlich erst ab Tag 15 (Bibel-Bond). Bitte bestätigen oder Untergrenze streichen.

## Ausbau: Entscheidungen ohne Folge, fehlende Szenen
- **O-137** [ausbau] {q_nathan_fallen, nathan, brant} Fassung „Brant fällt“ der Quest „The Evidence“ ist gebaut (`q_nathan_fallen`, `q_nathan_ward`, `q_nathan_closed_sad` in 71-q-nathan.js), aber ruhend: Sie wartet auf das Bibel-Flag `brant_hollowed`, das der Akt-2-Bau setzen muss. Der Akt-2-Bau muss außerdem: Nathans Fall verschieben, solange `STORY.quest.protects(s, "nathan")`; Brants Tisch (CLUES `c_m3_brant_table`, „nine small stacks“) an `STORY.casebook.isReturned(s)` knüpfen (zurückgegeben → nur die verlorene Partie, keine „collection“, die Zeile über den Anhang im Pfandhaus/Kartenladen entfällt); `nathan_e3` (Komaseite) als nächste Heftseite. Brants zwei Anhängsel sind unbenannt (seit `w2_brant` nur Erzähltext); sprechen sie je, brauchen sie Namen (Rahmen „Keine erfundenen Randfiguren“).
- **O-141** [ausbau] {q_nathan_charter, nathan} Spielt Nathan selbst gegen Brant (Rowan auf der Bank), ist das Ergebnis heute erzählt (Sieg nur mit Rowans Rat „Don't talk your hand through“, `q_nathan_coached`), weil der Duell-Typ `playAs` (Story-Duell als andere Figur, QUESTS.md Rahmen) noch fehlt. Mit `playAs` dort Nathans „War Room“ spielbar machen (Matchup-Test 10× Pflicht).
- **O-142** [entscheidung] {q_nathan_stall, q_nathan_air_heard, q_nathan_challenge, nathan} Annahmen des Gegenlesens zu „The Evidence“, damit die Quest (die alle anderen Quests sperrt und Nathan schützt) nie hängt: Wer einen Weg wählt und nicht hingeht, dem bringt Nathan das Heft nach drei Tagen selbst zu Tavita (`q_nathan_stall`, Nathan −1; ebenso ein verpasster Charter-Termin); eine verpasste Sendung erzählt Nathan nach (`q_nathan_air_heard`, gilt als gesendet). Bitte bestätigen oder andere Frist/Folge nennen. Sammys Spur folgt jetzt der Bibel (Brants „Tausch“ in Woche zwei, `sammy_x_traded_out`), nicht mehr einer verlorenen Wette.
- **O-136** [ausbau] {sunny} bday_sunny (Tag 189, nach der Enthüllung) hat im Sunny-Lauf noch keinen Zweig (für später vorgemerkt, Spielgestalter 9.12.2026; liegt nach dem jetzt bearbeiteten Zeitraum)
