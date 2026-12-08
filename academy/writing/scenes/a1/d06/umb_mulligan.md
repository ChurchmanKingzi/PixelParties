---
id: umb_mulligan
title: Viktor in der Mulligan
day: 6-20
time: "18:00"
block: Bewegung I „Closed“
strand: main
duty: optional
thread: umbra
covers: [umb_mulligan]
status: ok
---

# Viktor in der Mulligan

## Kurzfassung
Samstagabend in der Hafenbar The Mulligan: Über der Tür innen „J. HART · LICENSEE“, am Tresenende Viktor mit doppeltem Kaffee und Karte. Josie zerreißt seinen mit „V. HALE“ unterschriebenen Zettel, „On the house, compass.“ Hinter den Flaschen hängt eine rote Jacke mit schwarzem Kragen. Rowan fragt nach den Freigetränken, nach der Jacke (Josies „eine Frage“) – oder setzt sich schweigend zu Viktor.

## Festgelegt
Auf jedem Pfad (wenn die Szene läuft):
- Viktor sitzt samstags in der Mulligan: Tag 6 18:00–18:30 (vor dem Night Market), Tag 13 und 20 18:00–21:30. Doppelter schwarzer Kaffee, Karte, signiert den Zettel "V. HALE"; Josie zerreißt ihn: "On the house, compass." Viktor: "You said that on Thursday." / "You said that last week."
- Schild innen über der Tür: "J. HART · LICENSEE" → `umb_mulligan_sign` (Schlüssel für `umb_scullery`).
- Josie stellt sich vor (falls nötig): "Josie. It's my bar. … You're from up the hill, so it's ginger beer. I'll call it a mule if it helps." → `met_josie`. Studenten bekommen Ginger Beer.
- Hinter den Flaschen an einem Nagel: rote Competitive-Play-Jacke, alt und gut, mit schwarzem Kragen → `umb_josie_jacket_seen`.

Je nach Wahl:
- „Why does he drink free?“ → "Because I say so, uphill kid. … Next question." → `josie_x_doubles_viktor`.
- Jacke ansehen → Josies Regel: man hat eine Frage zum Kamm (`josie_dislike_6`). „Whose jacket is that?“ → "Mine. It was a good jacket. The house it went with closed. … They can paint it all they like." → `umb_josie_question`. „Did you know Professor Hale?“ (nur mit `umb_yearbook_seen`) → Josie läutet die Glocke zur letzten Runde, josie −2, `umb_josie_barred` (+`vars.umb_josie_barred_day`; die Bibel sieht einen Monat Sperre vor); Viktor −1, mit `viktor_trust` stattdessen −2 und "You don't ask her. Ever."; Viktor geht für den Abend. „Don't ask.“ → "Smart kid." josie +1.
- Neben Viktor setzen (nur wenn bekannt) → "The harbor wall's eleven meters longer than the chart says." viktor +1.

Nicht aufgeklärt: warum Josie Viktor freihält und wessen Haus die Jacke war (Josie war Umbra-Schülerin: erst über den Küchenplan in `umb_scullery` ableitbar; ihre eigene Geschichte gehört späteren Akten).

## Ton
Hafenbar-Atmosphäre mit Shanties; Josie trägt mit trockener Härte, Viktor mit Einsilbigkeit. Witzig, aber jede Frage kostet etwas.

## Offene Fäden
- J. Hart = Josie, ehemalige Umbra-Schülerin (`umb_scullery`, `josie_x_umbra_first_year`).
- Ihre Sperre bei der Hale-Frage (Folgen in späteren Mulligan-Szenen beachten).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~629 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_mulligan` — 56-arc1-closed.js:609 · ~629 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_yearbook_seen` ← `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“)

**Entscheidungen des Spielers:**
- Auswahl [Option „Look at the jacket behind the bottles.“]
  - „"Whose jacket is that?"“ → +umb_josie_question
  - „"Did you know Professor Hale?"“ (nur wenn !!(s.flags || {})[k]) → Affection josie -2 (Asked about Hale); +umb_josie_barred
  - „Don't ask.“ → Affection josie +1 (Didn't ask)
- Auswahl
  - „"Why does he drink free?"“ → Rowan erfährt josie_x_doubles_viktor („She pours Viktor Hale's drinks on the house and tears up his tabs, and will not say why.“)
  - „Look at the jacket behind the bottles.“ → Rowan erfährt josie_dislike_6 („Anyone reaching for the jacket behind the bottles“)
  - „Take your drink down the bar and sit by Viktor.“ (nur wenn !!(s.flags || {})["met_" + id]) → Affection viktor +1 (Sat with me without talking much)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_mulligan_done
- +umb_mulligan_sign
- lernt josie kennen (Josie)
- +umb_josie_jacket_seen

**Figuren (Anzahl Redezeilen):** josie (11), viktor (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_mulligan_done` → `umb_mulligan_again` (Tag 6–20, „Wieder an Viktors Tresenende“)
- `umb_mulligan_sign` → `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“)
- `umb_josie_barred` → `umb_mulligan_again` (Tag 6–20, „Wieder an Viktors Tresenende“), Logik in 56-arc1-closed.js
<!-- GEN:END -->
