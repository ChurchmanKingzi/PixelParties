---
id: or_magnus
title: Magnus fordert das erste Ranked-Duell
day: 2
time: "08:10"
block: Ladder-Tafel
strand: spine
duty: mandatory
thread: ladder
covers: [or_magnus]
status: ok
---

# Magnus fordert das erste Ranked-Duell

## Kurzfassung
Nach der Rede kommt Magnus mit dem Tablet und fordert Rowan, wenn dieser in Reichweite ist, zum ersten Ranked-Duell der Saison auf den Terraces heraus. Rowan spielt sofort (Zeynep stempelt, bei einem Sieg der niedrigeren Zeile wird getauscht), vertagt auf „this week“ oder lehnt ab. Steht Rowan auf 143 und damit außer Reichweite, rechnet Magnus beleidigt nach. Kennt Rowan Magnus nicht, geht nur ein fremder Junge mit Tablet zweimal vorbei.

## Festgelegt
**Auf jedem Pfad:**
- Ereignis von 08:10 bis 08:45 auf dem Quad oder den Terraces. Flag `or_magnus_asked` wird immer gesetzt.

**Nur wenn Rowan Magnus kennt und in Reichweite ist:**
- Magnus: „Two years online, Vance. Forty-one to you. None of them counted.“ Rowan hat online also 41 Mal gegen Magnus gewonnen (`magnus_x_rival_rowan`). Auf den Terraces ist ein Tisch bis halb neun frei, und Zeynep sitzt oben an der Treppe (Kartentisch, Register, Thermoskanne).
- „Now. Ranked.“ → `or_magnus_now` und Duell `or_magnus_ranked`:
  - Getauscht wird nur, wenn die niedrigere Zeile gewinnt. Dann gilt `vars.or_swap` = [neuer Rang Rowan, neuer Rang Magnus] und `vars.ladder`, und die Tafel klappert zwei Zeilen.
  - Sieg: Notiz „Lost the first ranked game of the season to you on the Terraces, on the opening morning.“ Magnus: „Within the model. … Again. Not today. Again.“
  - Niederlage: Notiz „Beat you in the first ranked game of the season on the opening morning; he listened for the board.“ Bei einem Tausch: „That was the noise. That one was me.“
  - Flag `or_magnus_ranked`; Magnus und Zeynep bezeugen `magnus_x_first_ranked`. `or_terraces` gilt danach als erledigt.
  - Das Duell kostet 25 Minuten. Deshalb kann Rowan später zu spät zur Orientation kommen (`or_late`).
  - Vor dem Duell kann Rowan noch zurücktreten (`dprize_magnus`); dann geht Magnus wortlos.
- „Not before Orientation. This week, though. On the board.“ → `or_magnus_later` und Notiz „Wants a ranked game against you on the official board, 'this week'. No date set.“
- „Not today, Magnus.“ → Magnus −1 („In my numbers that's a draw. You'd hate my numbers.“).

**Nur bei Rowan auf 143:** „Twenty-two places. … Climb two, Vance. I'll be waiting at twenty.“ (`magnus_x_rival_rowan`).

## Ton
Trocken und kompetitiv. Magnus spricht mit dem Tablet statt mit Rowan, Zahlen ersetzen ihm die Gefühle.

## Offene Fäden
- `or_magnus_later`: Magnus will das Ranked-Spiel noch „this week“; bisher liest keine spätere Szene das Flag.
- Die Rivalität Rowan–Magnus (Online-Bilanz 41). `or_swap` wirkt in `50l-ladder.js` und `93-talk-g4.js` weiter.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~443 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_magnus` — 50-orientation.js:432 · ~443 Wörter

**Auslöser:**
- Ereignis `or_magnus` → `or_magnus`, Tag 2 08:10–08:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- $duelw_day_magnus ← (Motor/Hülle oder nie gesetzt)
- $duelw_n_magnus ← (Motor/Hülle oder nie gesetzt)
- $duelw_w_magnus ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht !f(s) › wenn nicht !INRANGE(s)]
  - „"Now. Ranked."“ → +or_magnus_now
  - „"Not before Orientation. This week, though. On the board."“ → +or_magnus_later; Notiz magnus: „Wants a ranked game against you on the official board, 'this week'. No date set.“
  - „"Not today, Magnus."“ → Affection magnus -1 (Turned down his first ranked challenge)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +or_magnus_asked
- Rowan erfährt magnus_x_rival_rowan („He means to beat Rowan on the official ladder board, never off the record.“) — wenn nicht !f(s) › wenn nicht !INRANGE(s)
- +or_magnus_ranked — wenn nicht !f(s) › wenn nicht !INRANGE(s) › wenn nicht !s.flags[k] › wenn nicht s.vars.dp_back === 1 › Sieg
- Notiz magnus: „Lost the first ranked game of the season to you on the Terraces, on the opening morning.“ — wenn nicht !f(s) › wenn nicht !INRANGE(s) › wenn nicht !s.flags[k] › wenn nicht s.vars.dp_back === 1 › Sieg
- +or_magnus_ranked — wenn nicht !f(s) › wenn nicht !INRANGE(s) › wenn nicht !s.flags[k] › wenn nicht s.vars.dp_back === 1 › Nieder…
- Notiz magnus: „Beat you in the first ranked game of the season on the opening morning; he listened for t…“ — wenn nicht !f(s) › wenn nicht !INRANGE(s) › wenn nicht !s.flags[k] › wenn nicht s.vars.dp_back === 1 › Nieder…
- magnus, zeynep bezeugen magnus_x_first_ranked („He challenged Rowan to the first ranked game of Season 1 on the openi…“) — wenn nicht !f(s) › wenn nicht !INRANGE(s) › wenn nicht !s.flags[k] › wenn nicht s.vars.dp_back === 1
- Rowan erfährt magnus_x_first_ranked („He challenged Rowan to the first ranked game of Season 1 on the opening morning and playe…“) — wenn nicht !f(s) › wenn nicht !INRANGE(s) › wenn nicht !s.flags[k] › wenn nicht s.vars.dp_back === 1
- Rowan erfährt magnus_x_rival_rowan („He means to beat Rowan on the official ladder board, never off the record.“) — wenn nicht !f(s) › wenn !INRANGE(s)

**Figuren (Anzahl Redezeilen):** magnus (14), zeynep (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `or_magnus_later` → `bt_fetch` (Tag 2, „Abholung zum ersten Battle-Team-Training“)
- `or_magnus_ranked` → `bt_fetch` (Tag 2, „Abholung zum ersten Battle-Team-Training“), Freetime magnus, `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)
<!-- GEN:END -->
